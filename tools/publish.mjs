#!/usr/bin/env node
// 一行發布提案到 hub：node tools/publish.mjs <資料夾>
// 流程：格式檢查 → 提交並推送 hub/<資料夾> 到 main → 觸發 Actions「Deploy proposals to hub」(only=<資料夾>)
//       → 等部署完成 → 印出正式網址並確認網址回 200。
// 只印出少量結果行，方便 AI 代理執行時不浪費 token。
// 需要：Node 18+、git、可推送 Hsulala/report 的 GitHub 權限（已 `gh auth login`，或 GH_TOKEN / GITHUB_TOKEN 環境變數）。
// 不需要也不會讀取 Cloudflare 金鑰（部署在 GitHub Actions 上跑）。
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = 'Hsulala/report';
const WORKFLOW = 'deploy-hub.yml';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const folder = args.find((a) => !a.startsWith('--'));

const die = (msg) => { console.error(`✗ ${msg}`); process.exit(1); };
const git = (...a) => execFileSync('git', ['-C', root, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

if (!folder || flags.has('--help')) {
  console.log('用法：node tools/publish.mjs <資料夾> [--no-push] [--no-wait]\n  <資料夾> 是 hub/ 底下的資料夾名稱，例如 411helmet\n  --no-push  不提交推送，只觸發部署（檔案已在 main 上時用）\n  --no-wait  觸發後不等待結果');
  process.exit(folder ? 0 : 1);
}
if (!/^[a-z0-9][a-z0-9-]{0,48}$/.test(folder)) die(`資料夾名稱只能是小寫英文、數字、連字號：${folder}`);
const dir = join(root, 'hub', folder);
if (!existsSync(join(dir, 'meta.json'))) die(`找不到 hub/${folder}/meta.json`);
let meta;
try { meta = JSON.parse(readFileSync(join(dir, 'meta.json'), 'utf8')); } catch (e) { die(`meta.json 不是有效 JSON：${e.message}`); }
if (meta.demo === undefined) console.log('! meta.json 沒有 demo 欄位：尚未簽約的潛在客戶要設 "demo": true，否則部署會被拒絕。');

// 1. 格式檢查（不上傳、不需金鑰）
try { execFileSync(process.execPath, [join(root, 'tools/deploy-hub.js'), '--root', root, '--dry-run', '--only', folder], { stdio: ['ignore', 'pipe', 'pipe'] }); }
catch (e) { die(`格式檢查失敗：\n${String(e.stdout || '')}${String(e.stderr || '')}`.trim()); }
console.log(`✓ 格式檢查通過：${meta.client}「${meta.title}」`);

// 2. 提交並推送
if (!flags.has('--no-push')) {
  const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
  if (branch !== 'main') die(`目前分支是 ${branch}，請先切到 main`);
  git('add', '--', `hub/${folder}`);
  const staged = git('diff', '--cached', '--name-only', '--', `hub/${folder}`);
  if (staged) {
    git('commit', '-m', `提案上線：${meta.client}（hub/${folder}）`, '--', `hub/${folder}`);
    console.log(`✓ 已提交 ${staged.split('\n').length} 個檔案`);
  }
  try { git('pull', '--rebase', '--autostash', 'origin', 'main'); } catch (e) { die(`拉取 main 失敗，請先處理衝突：${e.stderr || e.message}`); }
  try { git('push', 'origin', 'HEAD:main'); } catch (e) { die(`推送失敗：${e.stderr || e.message}`); }
  console.log('✓ 已推送到 main');
}

// 3. 觸發 Actions
// 有 gh CLI 就用 gh api（沿用 gh auth login 的登入）；沒有就用 GH_TOKEN / GITHUB_TOKEN 直接呼叫 REST。
let hasGh = false;
try { execFileSync('gh', ['--version'], { stdio: 'ignore' }); hasGh = true; } catch { /* 沒裝 gh */ }
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
if (!hasGh && !token) die('沒有 GitHub 權限：請安裝 gh 並執行 gh auth login，或設定 GH_TOKEN 環境變數');
const gh = async (path, init = {}) => {
  if (hasGh) {
    const a = ['api', '-X', init.method || 'GET', `repos/${REPO}${path}`];
    if (init.body) a.push('--input', '-');
    try {
      const out = execFileSync('gh', a, { input: init.body || '', encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['pipe', 'pipe', 'pipe'] });
      if (!out.trim()) return null;
      try { return JSON.parse(out); } catch { return out; }
    } catch (e) { die(`GitHub API 失敗：${path}\n${String(e.stderr || e.stdout || e.message).slice(0, 300)}`); }
  }
  const r = await fetch(`https://api.github.com/repos/${REPO}${path}`, { ...init, headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', ...(init.body ? { 'content-type': 'application/json' } : {}) } });
  if (!r.ok) die(`GitHub API ${r.status}：${path}\n${(await r.text()).slice(0, 300)}`);
  return r.status === 204 ? null : (r.headers.get('content-type') || '').includes('json') ? r.json() : r.text();
};
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const startedAt = Date.now() - 5000;
await gh(`/actions/workflows/${WORKFLOW}/dispatches`, { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { only: folder } }) });
console.log(`✓ 已觸發部署（only=${folder}）`);

let run;
for (let i = 0; i < 20 && !run; i++) {
  await sleep(3000);
  const { workflow_runs: runs } = await gh(`/actions/workflows/${WORKFLOW}/runs?event=workflow_dispatch&branch=main&per_page=10`);
  run = runs.find((r) => Date.parse(r.created_at) >= startedAt);
}
if (!run) die('找不到剛觸發的部署，請到 GitHub Actions 查看');
console.log(`  部署紀錄：${run.html_url}`);
if (flags.has('--no-wait')) process.exit(0);

// 4. 等待完成（最多 15 分鐘）
const deadline = Date.now() + 15 * 60 * 1000;
while (run.status !== 'completed') {
  if (Date.now() > deadline) die(`等候超過 15 分鐘仍未完成：${run.html_url}`);
  await sleep(10000);
  run = await gh(`/actions/runs/${run.id}`);
}
const { jobs } = await gh(`/actions/runs/${run.id}/jobs`);
const job = jobs.find((j) => j.name.includes('上線')) || jobs.find((j) => j.conclusion === 'failure') || jobs[0];
const log = job ? String(await gh(`/actions/jobs/${job.id}/logs`)).split('\n').map((l) => l.replace(/^\S+Z\s/, '')) : [];
if (run.conclusion !== 'success') {
  console.error(`✗ 部署失敗（${run.conclusion}）：${run.html_url}`);
  console.error(log.filter((l) => !/^##\[(group|endgroup)\]/.test(l)).slice(-25).join('\n'));
  process.exit(1);
}

// 5. 取正式網址並確認可開
const line = log.find((l) => l.includes(` - ${meta.client}：`)) || '';
const pUrl = (line.match(/https:\/\/\S+?\/report\/[^\s（]+/) || [])[0] || null;
const slug = meta.slug || (pUrl && pUrl.match(/\/report\/([^/]+)\//)?.[1]);
const url = slug ? `https://hub.kulalab.app/report/${slug}/` : null;
console.log(`✓ 部署成功${line ? `：${line.replace(/^\s*-\s*/, '')}` : ''}`);
for (const u of [url, pUrl].filter(Boolean)) {
  const r = await fetch(u, { redirect: 'manual' });
  console.log(`  ${r.status === 200 ? '✓' : '!'} ${u} → HTTP ${r.status}`);
}
if (!url) console.log('! 客戶沒有短網址，請到 hub 後台確認網址');
console.log('提醒：仍需開正式網址檢查桌機與手機（約 390px）。');
