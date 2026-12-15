/**
 * 幂等地把「依赖补丁」应用到 node_modules 里的实际文件上。
 *
 * 背景：本仓库使用的 pnpm 9.1.2 不读 patchedDependencies（package.json / pnpm-workspace.yaml 都不生效），
 * 所以 pnpm install 之后 node_modules 里的两个修好的文件会被还原。为了「一键 sync」永远可用，
 * 在 sync 之前先跑本脚本做文本级修补（幂等，已处理过则跳过）。
 *
 * 两个补丁：
 *  1) @feishux/api@0.3.3     — getReposNodesTree 的 has_more 分页传错 token（会导致 res.items is not iterable）
 *  2) @feishux/doc-to-md@0.3.3 — file 块（block_type 23）原来被 _unsupported 丢弃；改成输出占位注释，
 *                                 由 scripts/sync-feishu-files.js 后处理下载。
 * 对应的补丁文件都在 patches/ 目录（可读性强，供参考）。
 */
const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '..');
const PNPM_DIR = path.join(rootDir, 'node_modules', '.pnpm');

function findPkgDir(prefix) {
  if (!fs.existsSync(PNPM_DIR)) return null;
  const dirs = fs.readdirSync(PNPM_DIR).filter((n) => n.startsWith(prefix));
  // prefer non patch_hash directory (the one the junction points at)
  const plain = dirs.find((n) => !n.includes('patch_hash')) || dirs[0];
  return plain ? path.join(PNPM_DIR, plain, 'node_modules') : null;
}

function patchFile(file, needles, apply) {
  if (!fs.existsSync(file)) { console.log(`[patch-deps] 未找到 ${file}，跳过`); return false; }
  const c = fs.readFileSync(file, 'utf8');
  if (needles.some((n) => c.includes(n))) { return false; } // already patched
  const next = apply(c);
  if (next !== c) { fs.writeFileSync(file, next, 'utf8'); console.log(`[patch-deps] 已修补 ${path.relative(rootDir, file)}`); return true; }
  return false;
}

// 1) @feishux/api 分页 bug
(function () {
  const base = findPkgDir('@feishux+api@');
  if (!base) return;
  const f = path.join(base, '@feishux', 'api', 'dist', 'api.js');
  patchFile(f, ['getData(nodeToken, res.page_token'], (c) =>
    c.replace('yield getData(parent_node_token, res.page_token, result);', 'yield getData(nodeToken, res.page_token, result);')
  );
})();

// 2) @feishux/doc-to-md file 块（block_type 23）
(function () {
  const base = findPkgDir('@feishux+doc-to-md@');
  if (!base) return;
  const f = path.join(base, '@feishux', 'doc-to-md', 'dist', 'utils', 'feishu.js');
  const DONE = '[23 /* IBlockType.file */]: getFileValue,';
  if (fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes(DONE)) return;

  const getFileValueSrc = [
    '/**',
    ' * 文件块（附件）：输出占位注释，由 scripts/sync-feishu-files.js 后处理下载并替换成链接',
    ' */',
    'const getFileValue = ({ block }) => {',
    '    var _a, _b;',
    '    const name = (_a = block === null || block === void 0 ? void 0 : block.file) === null || _a === void 0 ? void 0 : _a.name;',
    '    const token = (_b = block === null || block === void 0 ? void 0 : block.file) === null || _b === void 0 ? void 0 : _b.token;',
    "    if (!token || !name) {",
    "        return '';",
    '    }',
    "    const cleanName = String(name).replace(/\\|/g, '_').replace(/\\r?\\n/g, ' ');",
    '    return `<!-- feishu-file:${token}|${cleanName} -->`;',
    '};',
    'const transform = {',
  ].join('\n');

  patchFile(f, ['[23 /* IBlockType.file */]: getFileValue,'], (c) => {
    if (!c.includes('const getFileValue')) c = c.replace('const transform = {', getFileValueSrc);
    c = c.replace('    [23 /* IBlockType.file */]: _unsupported(23 /* IBlockType.file */),', '    [23 /* IBlockType.file */]: getFileValue,');
    if (!c.includes('exports.getFileValue')) c = c.replace('exports.getDividingValue = getDividingValue;', 'exports.getDividingValue = getDividingValue;\nexports.getFileValue = getFileValue;');
    return c;
  });
})();
