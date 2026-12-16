/**
 * 飞书文档「路径对账」：处理文档在飞书里被 移动 / 改名 / 删除 之后，本地与线上不一致的问题。
 *
 * 背景：elog 的增量只看 `updated`（obj_edit_time）。文档被移动（换目录）或改名时，
 * `updated` 可能不变 → elog 跳过 → 旧路径的文件还在、新路径没人生成。
 * 另外文档被删后 elog 默认也不删本地文件（只有 --force 才删）。
 *
 * 本脚本以 cache 里最新的顶层 catalog（每次同步由 elog 写入，含每篇的目录链 doc_id + name）为准：
 *   1) 为每篇算出「应该在的」md 路径（与 elog 的拼路径规则一致：catalog 的 title 逐级 + title.md）
 *   2) 磁盘上存在、但不在 expected 集合里的 md → 删除（文档已删 / 已改名 / 已搬走留下的旧文件）
 *   3) 文档存在但新路径没有文件、旧路径有文件 → 直接把旧文件移到新路径（rename），
 *      并同步修正它引用的附件路径（public/feishu-files 也一起搬）
 *   4) 顺便：孤儿附件（public/feishu-files 下没人引用）由 sync-feishu-files.js 清理
 *
 * 幂等：重复运行无副作用。
 */
const fs = require('fs');
const path = require('path');

// elog 用 filenamify 生成文件名（如 B/S架构 -> B!S架构）。这里用同一库，避免对不上。
// filenamify 是 elog 的传递依赖，不在根 node_modules，去 .pnpm 里找。
let filenamify;
try {
  filenamify = require('filenamify');
} catch {
  try {
    const pdir = path.join(__dirname, '..', 'node_modules', '.pnpm');
    const hit = fs.readdirSync(pdir).find((n) => n.startsWith('filenamify@'));
    if (hit) filenamify = require(path.join(pdir, hit, 'node_modules', 'filenamify'));
  } catch {}
  if (!filenamify) filenamify = (s) => s.replace(/[\/\\?%*:|"<>]/g, '!');
}

const rootDir = path.join(__dirname, '..');
const OUT_DIR = path.join(rootDir, 'src', 'feishu');
const CACHE = path.join(rootDir, 'elog.feishu.cache.json');
const PUBLIC_FILES = path.join(rootDir, 'src', '.vuepress', 'public', 'feishu-files');

function walk(dir, arr = []) {
  if (!fs.existsSync(dir)) return arr;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, arr);
    else if (e.name.endsWith('.md')) arr.push(p);
  }
  return arr;
}

function main() {
  if (!fs.existsSync(CACHE)) { console.log('[reconcile] 没有 elog.feishu.cache.json，跳过'); return; }
  const cache = JSON.parse(fs.readFileSync(CACHE, 'utf8'));
  const docs = cache.docs || [];
  const cat = cache.catalog || [];
  if (!docs.length) { console.log('[reconcile] cache 无 docs，跳过'); return; }

  // ---- 1) 用顶层 catalog 建立 doc_id -> 期望路径 ----
  const expected = new Map(); // doc_id -> 绝对路径
  for (const item of cat) {
    if (!item || !item.doc_id || !item.title) continue;
    const chain = (item.catalog || []).map((x) => x.title).filter(Boolean);
    const dir = path.join(OUT_DIR, ...chain);
    // elog 用 filenamify(title) 作文件名（会把 / ? : 等替换成 !）。
    // 注意不要 trim：飞书标题本身可能带前导/尾随空格（如 " 调研" → 文件名就叫 " 调研.md"）。
    expected.set(item.doc_id, path.join(dir, filenamify(item.title) + '.md'));
  }
  // 也用 cache docs 的 relativePath 做辅助（相对 src/feishu）
  for (const d of docs) {
    const id = d.doc_id || d.id;
    if (!id || !d.relativePath) continue;
    const p = path.join(OUT_DIR, d.relativePath.replace(/^[\\/]+/, '').replace(/\\/g, path.sep));
    if (!expected.has(id)) expected.set(id, p);
  }

  const expectedSet = new Set([...expected.values()].map((p) => path.resolve(p)));
  const disk = walk(OUT_DIR).map((p) => path.resolve(p));

  // ---- 2) 删除：磁盘上有但不在 expected 的 md ----
  let removed = 0;
  for (const p of disk) {
    if (!expectedSet.has(p)) { fs.unlinkSync(p); removed++; console.log(`  🗑 删除过期 md: ${path.relative(rootDir, p)}`); }
  }
  // 清空目录
  (function cleanEmpty(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) {
        const sub = path.join(d, e.name);
        cleanEmpty(sub);
        if (fs.readdirSync(sub).length === 0) fs.rmdirSync(sub);
      }
    }
  })(OUT_DIR);

  // ---- 3) 移动：文档存在但期望路径没有文件、而 docs 里的旧 relativePath 还有文件 ----
  let moved = 0;
  for (const d of docs) {
    const id = d.doc_id || d.id;
    const target = expected.get(id);
    if (!target) continue;
    if (fs.existsSync(target)) continue;
    if (!d.relativePath) continue;
    const oldPath = path.resolve(OUT_DIR, d.relativePath.replace(/^[\\/]+/, '').replace(/\\/g, path.sep));
    if (!fs.existsSync(oldPath)) continue;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.renameSync(oldPath, target);
    moved++;
    console.log(`  ↗ 移动 md: ${path.relative(rootDir, oldPath)} -> ${path.relative(rootDir, target)}`);
    // 附件跟着搬：old md 的 attachment 目录 → new
    // 附件目录 = public/feishu-files/<relative md path without .md>（每段去掉尾随空白，与 sync-feishu-files 保持一致）
    const relOld = path
      .relative(OUT_DIR, oldPath)
      .replace(/\.md$/, '')
      .split(path.sep)
      .map((s) => s.replace(/\s+$/, ''))
      .join(path.sep);
    const relNew = path
      .relative(OUT_DIR, target)
      .replace(/\.md$/, '')
      .split(path.sep)
      .map((s) => s.replace(/\s+$/, ''))
      .join(path.sep);
    const attOld = path.join(PUBLIC_FILES, relOld);
    const attNew = path.join(PUBLIC_FILES, relNew);
    if (fs.existsSync(attOld) && !fs.existsSync(attNew)) {
      fs.mkdirSync(path.dirname(attNew), { recursive: true });
      const _mv = (from, to) => {
        fs.mkdirSync(to, { recursive: true });
        for (const e of fs.readdirSync(from, { withFileTypes: true })) {
          const f = path.join(from, e.name);
          if (e.isDirectory()) _mv(f, path.join(to, e.name));
          else fs.renameSync(f, path.join(to, e.name));
        }
        fs.rmdirSync(from);
      };
      _mv(attOld, attNew);
    }
    // 修正 md 里的附件链接（旧目录 -> 新目录）
    const mdContent = fs.readFileSync(target, 'utf8');
    const fix = mdContent
      .split('/feishu-files/' + relOld.split(path.sep).join('/')).join('/feishu-files/' + relNew.split(path.sep).join('/'))
      .split('/feishu-files/' + encodeURI(relOld.split(path.sep).join('/'))).join('/feishu-files/' + encodeURI(relNew.split(path.sep).join('/')));
    if (fix !== mdContent) fs.writeFileSync(target, fix, 'utf8');
  }

  console.log(`[reconcile] 完成：删除 ${removed}，移动 ${moved}`);
}

main();
