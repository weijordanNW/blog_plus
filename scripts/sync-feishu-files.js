/**
 * 飞书 file 块（附件）后处理：把 md 里的占位注释替换成真实链接。
 *
 * 流程：
 *   1) elog 同步时 @feishux/doc-to-md 的 file 块（block_type 23）被补丁改成输出：
 *        <!-- feishu-file:<token>|<name> -->
 *   2) 本脚本扫 src/feishu 下所有 md，找到占位：
 *        - 调 飞书 drive/v1/medias/{token}/download 下载文件
 *        - 存到 src/.vuepress/public/feishu-files/<md 相对路径（去 .md）>/<name>
 *        - 把占位替换成：链接（+ html 再跟一个 iframe）
 *   3) 清理 public/feishu-files 下已不再被引用的孤儿文件（删除文档 / 改名后留下的）
 *
 * 幂等：再次运行会把 md 里的链接段替换回占位后重新处理；已下载的文件会被覆盖（不重复下载）。
 * 依赖 .elog.env 中的 FEISHU_APP_ID / FEISHU_APP_SECRET。
 */
const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '..');
const FEISHU_OUTPUT = path.join(rootDir, 'src', 'feishu');
const PUBLIC_DIR = path.join(rootDir, 'src', '.vuepress', 'public', 'feishu-files');

const PLACEHOLDER_RE = /<!--\s*feishu-file:([^|\s]+)\|([\s\S]*?)\s*-->/g;

// GitHub 单文件限制 100MB，超限附件不入库，改为外部地址下载（GitHub Release 资源）
const MAX_ATTACHMENT_BYTES = 100 * 1024 * 1024;
const EXTERNAL_ATTACHMENTS = {
  '晓刘Codex账号切换器-全平台.zip':
    'https://github.com/weijordanNW/blog_plus/releases/download/assets-codex-switcher/xiaoliu-codex-account-switcher.zip',
};

function loadEnv() {
  const envPath = path.join(rootDir, '.elog.env');
  const env = {};
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m) env[m[1]] = m[2].trim();
    }
  }
  return env;
}

async function getToken(env) {
  const r = await fetch('https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ app_id: env.FEISHU_APP_ID, app_secret: env.FEISHU_APP_SECRET }),
  });
  const j = await r.json();
  if (!j.tenant_access_token) throw new Error('获取飞书 tenant_access_token 失败: ' + JSON.stringify(j).slice(0, 300));
  return j.tenant_access_token;
}

async function download(token, fileToken) {
  const url = `https://open.feishu.cn/open-apis/drive/v1/medias/${fileToken}/download`;
  const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok) throw new Error(`下载 ${fileToken} 失败: HTTP ${r.status}`);
  const size = Number(r.headers.get('content-length') || 0);
  if (size > MAX_ATTACHMENT_BYTES) {
    throw new Error(`文件过大（${(size / 1024 / 1024).toFixed(1)} MB），超过 GitHub 100MB 限制，请改用外部地址`);
  }
  return Buffer.from(await r.arrayBuffer());
}

/**
 * md 路径（src/feishu 下）→ public/feishu-files 下的目录。
 * 去掉每一段末尾空白：飞书标题可能带尾随空格，Git for Windows 无法跟踪尾随空格目录里的文件，会导致线上 404。
 */
function publicDirForMd(mdPath) {
  const rel = path.relative(FEISHU_OUTPUT, mdPath).replace(/\.md$/, '');
  const segs = rel.split(path.sep).map((s) => s.replace(/\s+$/, ''));
  return path.join(PUBLIC_DIR, ...segs);
}

function encodeUrl(p) {
  // 逐段 encodeURIComponent，保留 /
  return p.split('/').map((s) => encodeURIComponent(s)).join('/');
}

function walkMd(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkMd(p, out);
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

async function main() {
  const env = loadEnv();
  if (!env.FEISHU_APP_ID || !env.FEISHU_APP_SECRET) {
    console.log('[sync-feishu-files] 缺少 FEISHU_APP_ID / FEISHU_APP_SECRET，跳过');
    return;
  }

  const mdFiles = walkMd(FEISHU_OUTPUT);
  const pending = []; // { mdPath, token, name }
  for (const md of mdFiles) {
    const c = fs.readFileSync(md, 'utf8');
    let m;
    PLACEHOLDER_RE.lastIndex = 0;
    while ((m = PLACEHOLDER_RE.exec(c))) pending.push({ mdPath: md, token: m[1], name: m[2].trim() });
  }

  if (!pending.length) {
    console.log('[sync-feishu-files] 没有发现 feishu-file 占位');
    // 仍要清理孤儿
    cleanupOrphans(mdFiles);
    return;
  }

  console.log(`[sync-feishu-files] 发现 ${pending.length} 个附件占位，开始下载...`);
  const token = await getToken(env);

  // 逐 MD 处理（同一个 md 里可能有多个占位）
  const byMd = new Map();
  for (const p of pending) {
    if (!byMd.has(p.mdPath)) byMd.set(p.mdPath, []);
    byMd.get(p.mdPath).push(p);
  }

  let ok = 0, fail = 0;
  for (const [mdPath, list] of byMd) {
    let content = fs.readFileSync(mdPath, 'utf8');
    for (const p of list) {
      const dir = publicDirForMd(mdPath);
      const filePath = path.join(dir, p.name);
      try {
        let replacement;
        let target;
        const externalUrl = EXTERNAL_ATTACHMENTS[p.name];
        if (externalUrl) {
          replacement = `\n\n[${p.name}](<${externalUrl}>)\n\n`;
          target = externalUrl;
        } else {
          fs.mkdirSync(dir, { recursive: true });
          const buf = await download(token, p.token);
          fs.writeFileSync(filePath, buf);
          ok++;
          // 计算对外的 URL（相对站点根）
          const relUrl = '/feishu-files/' + path.relative(PUBLIC_DIR, filePath).split(path.sep).join('/');
          const encoded = encodeUrl(relUrl);
          const isHtml = /\.html?$/i.test(p.name);
          replacement = `[${p.name}](<${relUrl}>)`;
          if (isHtml) {
            replacement +=
              `\n\n<iframe src="${encoded}" style="width:100%;height:80vh;border:0" title="${p.name.replace(/"/g, '&quot;')}"></iframe>\n\n`;
          }
          // 前后留空行，避免 HTML block 把后续 markdown 吞进来（否则 build 时 invalid end tag）
          replacement = '\n\n' + replacement + '\n\n';
          target = relUrl;
        }
        // 只替换这个 token 的占位（可能有多个相同 token）
        const escaped = p.token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`<!--\\s*feishu-file:${escaped}\\|[\\s\\S]*?-->`);
        content = content.replace(re, replacement);
        console.log(`  ✓ ${p.name} -> ${target}`);
      } catch (e) {
        fail++;
        console.log(`  ✗ ${p.name} (${p.token}): ${e.message}`);
      }
    }
    fs.writeFileSync(mdPath, content, 'utf8');
  }

  console.log(`[sync-feishu-files] 完成：成功 ${ok}，失败 ${fail}`);
  cleanupOrphans(walkMd(FEISHU_OUTPUT));
}

/** 清理 public/feishu-files 里不再被任何 md 引用的文件（文档删除 / 改名 后残留） */
function cleanupOrphans(mdFiles) {
  if (!fs.existsSync(PUBLIC_DIR)) return;
  const referenced = new Set();
  for (const md of mdFiles) {
    const c = fs.readFileSync(md, 'utf8');
    // 引用出现形式：
    //   1) markdown 链接带尖括号  (</feishu-files/... 带空格>)
    //   2) iframe src="..."
    //   3) 裸路径 /feishu-files/<无空格路径>
    for (const m of c.matchAll(/\(\s*<(\/feishu-files\/[^>]+)>\s*\)/g)) {
      try { referenced.add(decodeURIComponent(m[1].replace(/^\/feishu-files\//, ''))); } catch {}
    }
    for (const m of c.matchAll(/\/feishu-files\/([^\s)"'>]+)/g)) {
      try { referenced.add(decodeURIComponent(m[1])); } catch { referenced.add(m[1]); }
    }
  }
  let removed = 0;
  function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      const rel = path.relative(PUBLIC_DIR, p).split(path.sep).join('/');
      if (!referenced.has(rel)) { fs.unlinkSync(p); removed++; console.log(`  🗑 清理孤儿附件: ${rel}`); }
    }
    // 递归删空目录
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) {
        const p = path.join(d, e.name);
        if (fs.readdirSync(p).length === 0) fs.rmdirSync(p);
      }
    }
  }
  walk(PUBLIC_DIR);
  if (removed) console.log(`[sync-feishu-files] 已清理 ${removed} 个孤儿附件`);
}

main().catch((e) => { console.error(e); process.exit(1); });
