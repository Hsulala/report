#!/usr/bin/env node
// 查關鍵字指令的一次性設定：node tools/kw-setup.mjs
// 產生一組新的研究權杖，存到本機 ~/.makarma/keyword-research-token，並複製到剪貼簿（畫面上不顯示）。
// 之後到 Cloudflare 的 makarma-hub → KEYWORD_RESEARCH_TOKEN 貼上同一組即可。
//   --from-clipboard  不產生新的，改把剪貼簿裡現有的權杖存到本機（已知道 hub 上的值時用）
//   --test            只測試本機權杖能不能查
import { randomBytes } from 'node:crypto';
import { execFileSync, execSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, existsSync, chmodSync } from 'node:fs';
import { homedir, platform } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const file = join(homedir(), '.makarma', 'keyword-research-token');
const arg = process.argv[2] || '';
const win = platform() === 'win32', mac = platform() === 'darwin';

if (arg === '--test') {
  if (!existsSync(file)) { console.log(`✗ 還沒設定：${file} 不存在，請先執行 node tools/kw-setup.mjs`); process.exit(1); }
  execFileSync(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), 'kw.mjs'), 'SEO'], { stdio: 'inherit' });
  process.exit(0);
}

let token;
if (arg === '--from-clipboard') {
  token = (win ? execSync('powershell -NoProfile -Command Get-Clipboard', { encoding: 'utf8' }) : mac ? execSync('pbpaste', { encoding: 'utf8' }) : execSync('xclip -o -selection clipboard', { encoding: 'utf8' })).trim();
  if (!token || /\s/.test(token)) { console.log('✗ 剪貼簿裡沒有權杖（或含空白），請先複製權杖再執行'); process.exit(1); }
} else {
  token = randomBytes(24).toString('base64url');
  try {
    execSync(win ? 'clip' : mac ? 'pbcopy' : 'xclip -selection clipboard', { input: token });
  } catch { console.log('✗ 無法複製到剪貼簿，請改用 --from-clipboard 方式'); process.exit(1); }
}
mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, `${token}\n`, { mode: 0o600 });
try { chmodSync(file, 0o600); } catch { /* Windows 無此權限概念 */ }
console.log(`✓ 已存到本機：${file}`);
if (arg !== '--from-clipboard') console.log('✓ 已複製到剪貼簿（畫面不顯示）。下一步：到 Cloudflare 的 makarma-hub → KEYWORD_RESEARCH_TOKEN 按「編輯」貼上 → 儲存並部署。');
console.log('完成後執行 node tools/kw-setup.mjs --test 測試。');
