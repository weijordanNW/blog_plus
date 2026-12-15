/**
 * 飞书同步后的「收尾修复」：把 elog/updateFrontMatter 产生的一些会让 vuepress build 挂掉的小问题修掉。
 * 这些都是之前手工做过、重跑 sync 又会回来（因为 --disable-cache 全量重下）的问题，所以固化成脚本。
 *
 *  1) front matter 生成失败（文件以 --- 开头直接跟正文，yaml 解析失败）
 *  2) category 被 YAML 当数字（如 `  - 2026` → number → plugin-blog slugify 报 name.replace is not a function）→ 加引号
 *  3) 文件名带 % → Vite/URL 解析 URIError → 改用全角 ％（沿用之前 v2.7.4 的做法）
 *  4) 目录名带尾随空格（如 "HTML+CSS " / "MySQL "）→ git 报错 + 构建路径问题 → 去掉尾随空格并同步 frontmatter 的 category 值
 *
 * 与 updateFrontMatter 的调用顺序：updateFrontMatter 之后、build 之前。
 * 幂等：重复跑无副作用。
 */
const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '..');
const OUT = path.join(rootDir, 'src', 'feishu');

function walk(dir, arr = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, arr);
    else if (e.name.endsWith('.md')) arr.push(p);
  }
  return arr;
}

let n1 = 0, n2 = 0, n3 = 0, n4 = 0;

// ---- 1) 坏 frontmatter（与 fix-feishu-frontmatter.js 同逻辑，内联一份避免重复依赖）----
function isHealthyFrontmatter(content) {
  const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  return !!m && /^title:/m.test(m[1]);
}
for (const f of walk(OUT)) {
  const c = fs.readFileSync(f, 'utf8');
  if (!c.startsWith('---') || isHealthyFrontmatter(c)) continue;
  let body = c.replace(/^---\r?\n/, '').replace(/^(\r?\n)+/, '');
  const rel = path.relative(OUT, f).split(path.sep); rel.pop();
  const fm = ['---',
    'title: ' + path.basename(f, '.md').trim(),
    'date: ' + new Date().toISOString().split('T')[0],
    'icon: bokeyuan', 'star: false', 'isOriginal: false',
    'category:', '  - ' + (rel.join('/') || '飞书知识库'),
    'tag:', '  - feishu', '---', ''].join('\n');
  fs.writeFileSync(f, fm + body, 'utf8');
  n1++;
}

// ---- 2) 数字 category 加引号 ----
for (const f of walk(OUT)) {
  let c = fs.readFileSync(f, 'utf8');
  const before = c;
  c = c.replace(/^(  - )(\d+)$/gm, '$1"$2"');
  if (c !== before) { fs.writeFileSync(f, c, 'utf8'); n2++; }
}

// ---- 3) 文件名中的 % → 全角 ％ ----
for (const f of walk(OUT)) {
  if (!f.includes('%')) continue;
  const dir = path.dirname(f);
  const newName = path.basename(f).replace(/%/g, '％');
  const dst = path.join(dir, newName);
  if (dst !== f && !fs.existsSync(dst)) { fs.renameSync(f, dst); n3++; console.log('  ➜ 重命名 % 文件:', path.basename(f)); }
}

// ---- 4) 目录名尾随空格去掉 + 同步 frontmatter category ----
function trimDirs(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const p = path.join(dir, e.name);
    trimDirs(p);
    const name = e.name;
    if (/[ \t]+$/.test(name)) {
      const nn = name.replace(/[ \t]+$/, '');
      const dst = path.join(dir, nn);
      if (!fs.existsSync(dst)) { fs.renameSync(p, dst); n4++; console.log('  ➜ 去掉目录尾随空格:', JSON.stringify(name)); }
    }
  }
}
trimDirs(OUT);
// 修 frontmatter 里的 category 行（尾随空格）
for (const f of walk(OUT)) {
  let c = fs.readFileSync(f, 'utf8');
  const before = c;
  c = c.replace(/^(  - [^\n]*?)[ \t]+$/gm, '$1');
  if (c !== before) fs.writeFileSync(f, c, 'utf8');
}

console.log(`[post-fix-feishu] frontmatter ${n1}，数字category ${n2}，%文件名 ${n3}，尾随空格目录 ${n4}`);
