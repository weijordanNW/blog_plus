/**
 * 幂等地把「依赖补丁」应用到 node_modules 里的实际文件上。
 *
 * 背景：本仓库使用的 pnpm 9.1.2 不读 patchedDependencies（package.json / pnpm-workspace.yaml 都不生效），
 * 所以 pnpm install 之后 node_modules 里的两个修好的文件会被还原。为了「一键 sync」永远可用，
 * 在 sync 之前先跑本脚本做文本级修补（幂等，已处理过则跳过）。
 *
 * 两个补丁：
 *  1) @feishux/api@0.3.3     — getReposNodesTree 的 has_more 分页传错 token（会导致 res.items is not iterable）；
 *                              以及画板（白板）token 无法走 drive medias 下载时回退到 download_as_image 并裁剪白边。
 *  2) @feishux/doc-to-md@0.3.3 — file 块（block_type 23）原来被 _unsupported 丢弃；改成输出占位注释，
 *                                 由 scripts/sync-feishu-files.js 后处理下载；
 *                              以及画板块（block_type 43）输出图片占位符。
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

// 1.1) @feishux/api 画板（白板）资源下载回退 + 自动裁剪纯白边距
(function () {
  const base = findPkgDir('@feishux+api@');
  if (!base) return;
  const f = path.join(base, '@feishux', 'api', 'dist', 'api.js');
  const oldBody = [
    '            // https://open.feishu.cn/document/server-docs/docs/drive-v1/media/download',
    '            const url = `${this.config.baseUrl}/drive/v1/medias/${file_token}/download`;',
    '            const res = yield shared.request(url, {',
    "                dataType: 'buffer',",
    '                headers: {',
    '                    Authorization: `Bearer ${this.tenantAccessToken}`,',
    '                },',
    '            });',
    "            const type = res.headers['content-type'].split('/')[1];",
    '            return {',
    '                buffer: res.data,',
    '                type,',
    "                name: file_token + '.' + type,",
    '            };',
  ].join('\n');
  const newBody = [
    '            // 优先按普通图片/文件下载：https://open.feishu.cn/document/server-docs/docs/drive-v1/media/download',
    '            try {',
    '                const url = `${this.config.baseUrl}/drive/v1/medias/${file_token}/download`;',
    '                const res = yield shared.request(url, {',
    "                    dataType: 'buffer',",
    '                    headers: {',
    '                        Authorization: `Bearer ${this.tenantAccessToken}`,',
    '                    },',
    '                });',
    "                const type = res.headers['content-type'].split('/')[1];",
    '                return {',
    '                    buffer: res.data,',
    '                    type,',
    "                    name: file_token + '.' + type,",
    '                };',
    '            }',
    '            catch (err) {',
    '                // 画板（白板）token 无法通过 drive medias 下载，回退到画板导出为图片接口',
    '                // https://open.feishu.cn/document/server-docs/docs/board-v1/whiteboard/download_as_image',
    '                const boardUrl = `${this.config.baseUrl}/board/v1/whiteboards/${file_token}/download_as_image`;',
    '                const boardRes = yield shared.request(boardUrl, {',
    "                    dataType: 'buffer',",
    '                    headers: {',
    '                        Authorization: `Bearer ${this.tenantAccessToken}`,',
    '                    },',
    '                });',
    "                const boardType = boardRes.headers['content-type'].split('/')[1];",
    '                // 画板导出的是整块正方形画布，内容居中，四周留白极多，这里自动裁掉纯白边距',
    '                let boardBuffer = boardRes.data;',
    '                try {',
    "                    const sharp = require('sharp');",
    "                    const pipeline = sharp(boardBuffer).trim({ background: '#ffffff', threshold: 12 });",
    '                    // 画板多为含文字的线图，JPEG 质量给高一些避免文字边缘出现伪影',
    '                    boardBuffer = yield (/jpe?g/i.test(boardType) ? pipeline.jpeg({ quality: 90 }) : pipeline).toBuffer();',
    '                }',
    '                catch (trimErr) {',
    '                    // sharp 不可用或裁剪失败时沿用原图，不阻断同步',
    '                }',
    '                return {',
    '                    buffer: boardBuffer,',
    '                    type: boardType,',
    "                    name: file_token + '.' + boardType,",
    '                };',
    '            }',
  ].join('\n');
  patchFile(f, ['download_as_image'], (c) => {
    const eol = c.includes('\r\n') ? '\r\n' : '\n';
    const normalized = c.replace(/\r\n/g, '\n');
    if (!normalized.includes(oldBody)) return c;
    return normalized.replace(oldBody, newBody).replace(/\n/g, eol);
  });
})();

// 2) @feishux/doc-to-md file 块（block_type 23）
(function () {
  const base = findPkgDir('@feishux+doc-to-md@');
  if (!base) return;
  const f = path.join(base, '@feishux', 'doc-to-md', 'dist', 'utils', 'feishu.js');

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

  const getBoardValueSrc = [
    '/**',
    ' * 画板（白板）',
    ' * 飞书画板块无文本内容，这里输出图片占位符，token 由资源下载流程导出为图片',
    ' * @param block',
    ' */',
    'const getBoardValue = ({ block }) => {',
    '    var _a;',
    '    const token = (_a = block.board) === null || block.board === void 0 ? void 0 : _a.token;',
    '    if (!token)',
    "        return '';",
    "    return md.image('图解', token);",
    '};',
    'const transform = {',
  ].join('\n');

  // file 块（block_type 23）
  patchFile(f, ['[23 /* IBlockType.file */]: getFileValue,'], (c) => {
    if (!c.includes('const getFileValue')) c = c.replace('const transform = {', getFileValueSrc);
    c = c.replace('    [23 /* IBlockType.file */]: _unsupported(23 /* IBlockType.file */),', '    [23 /* IBlockType.file */]: getFileValue,');
    if (!c.includes('exports.getFileValue')) c = c.replace('exports.getDividingValue = getDividingValue;', 'exports.getDividingValue = getDividingValue;\nexports.getFileValue = getFileValue;');
    return c;
  });

  // 画板块（block_type 43）
  patchFile(f, ['[43]: getBoardValue,'], (c) => {
    const eol = c.includes('\r\n') ? '\r\n' : '\n';
    c = c.replace(/\r\n/g, '\n');
    if (!c.includes('const getBoardValue')) c = c.replace('const transform = {', getBoardValueSrc);
    c = c.replace(
      '    [42 /* IBlockType.wiki_catalog */]: _unsupported(42 /* IBlockType.wiki_catalog */),\n};',
      '    [42 /* IBlockType.wiki_catalog */]: _unsupported(42 /* IBlockType.wiki_catalog */),\n    // 画板（白板），飞书文档块类型 43\n    [43]: getBoardValue,\n};'
    );
    if (!c.includes('exports.getBoardValue')) c = c.replace('exports._unsupported = _unsupported;', 'exports._unsupported = _unsupported;\nexports.getBoardValue = getBoardValue;');
    return c.replace(/\n/g, eol);
  });
})();
