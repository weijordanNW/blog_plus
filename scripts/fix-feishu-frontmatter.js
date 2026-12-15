/**
 * 修复 elog「front matter 生成失败」的文档（文件以 `---` 开头但紧跟 markdown 正文，没有合法的 frontmatter）。
 *
 * 现象：飞书文档正文开头（如 `### 4.6 ...`）被当成 frontmatter 解析 → yaml 解析失败 →
 * elog 会直接把这些内容当 md 写出来（以 --- 开头），导致 vuepress build 时 YAMLException。
 * 这是飞书文档本身的格式问题（标题用了 H3 开头等），不是配置问题。
 *
 * 处理：给这类文件补上最小可用 frontmatter（title 用文件名、date 用当天、icon/star/isOriginal/
 * category/tag 同 updateFrontMatter.js 的默认值）。
 * 幂等：已有合法 frontmatter 的跳过。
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

function isHealthyFrontmatter(content) {
  // 正常 frontmatter：以 ---\n 开头，有对应结束 ---，且其中有 title:
  const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return false;
  if (!/^title:/m.test(m[1])) return false;
  return true;
}

let fixed = 0;
for (const f of walk(OUT)) {
  const c = fs.readFileSync(f, 'utf8');
  if (isHealthyFrontmatter(c)) continue;
  if (!c.startsWith('---')) continue; // 不是这种模式，跳过

  // 删掉首行的 ---，取余下内容（可能前面有空行）
  let body = c.replace(/^---\r?\n/, '').replace(/^(\r?\n)+/, '');

  const rel = path.relative(OUT, f).split(path.sep);
  rel.pop();
  const category = rel.join('/') || '飞书知识库';
  const title = path.basename(f, '.md').trim();

  const fm = [
    '---',
    'title: ' + title,
    'date: ' + new Date().toISOString().split('T')[0],
    'icon: bokeyuan',
    'star: false',
    'isOriginal: false',
    'category:',
    '  - ' + category,
    'tag:',
    '  - feishu',
    '---',
    '',
  ].join('\n');

  fs.writeFileSync(f, fm + body, 'utf8');
  fixed++;
  console.log('  ✎ 修复 frontmatter: ' + path.relative(rootDir, f));
}
console.log(`[fix-feishu-frontmatter] 修复 ${fixed} 个`);
