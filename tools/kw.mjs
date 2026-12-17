#!/usr/bin/env node
// 一行查 Google Ads 關鍵字數據（Keyword Planner）：node tools/kw.mjs 關鍵字1 關鍵字2 …
// 走 hub 的唯讀研究端點 POST /api/research/keyword-ideas（不寫入任何客戶題庫），不用開瀏覽器、不用登入後台。
// 預設：台灣（2158）、繁體中文（1018）、Google 搜尋、帳戶幣別（TWD）。
//
// 不需要任何設定：預設透過 GitHub Actions「Keyword lookup」（Hsulala/makarma-operations-console）代查，約 30～60 秒，
// 只要能用 gh（已 gh auth login）或有 GH_TOKEN。權杖在 GitHub／Cloudflare 內部處理，不經過本機或對話。
// 本機若另外設了 KEYWORD_RESEARCH_TOKEN 或 ~/.makarma/keyword-research-token，則直接呼叫 hub（幾秒內回）。
//
// 選項：
//   --related N   另外列出 Google 建議的相關字前 N 組（預設 0，只列你輸入的字）
//   --url URL     以網站為種子找相關字（可與關鍵字一起用）
//   --json        輸出 JSON（給程式讀）；預設輸出 Markdown 表格
//   --file 路徑   從檔案讀關鍵字（一行一組）
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = (process.env.HUB_BASE_URL || 'https://hub.kulalab.app').replace(/\/$/, '');
const argv = process.argv.slice(2);
const opt = {}; const words = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--json') opt.json = true;
  else if (a === '--help' || a === '-h') opt.help = true;
  else if (['--related', '--url', '--file', '--geo', '--lang'].includes(a)) opt[a.slice(2)] = argv[++i];
  else words.push(a);
}
const die = (m) => { console.error(`✗ ${m}`); process.exit(1); };
if (opt.file) words.push(...readFileSync(opt.file, 'utf8').split(/\r?\n/));
const seeds = [...new Set(words.flatMap((w) => w.split(/[,，、]/)).map((w) => w.trim()).filter(Boolean))];
if (opt.help || (!seeds.length && !opt.url)) {
  console.log('用法：node tools/kw.mjs 關鍵字1 關鍵字2 … [--related 20] [--url https://…] [--json] [--file kw.txt]');
  process.exit(opt.help ? 0 : 1);
}

const tokenFile = join(homedir(), '.makarma', 'keyword-research-token');
// 也讀「簡報」資料夾慣用的 .hub-research-token（目前資料夾或本檔上一層）
const here = dirname(fileURLToPath(import.meta.url));
const tokenFiles = [tokenFile, join(process.cwd(), '.hub-research-token'), join(here, '..', '.hub-research-token')];
const token = (process.env.KEYWORD_RESEARCH_TOKEN || tokenFiles.filter((f) => existsSync(f)).map((f) => readFileSync(f, 'utf8').trim()).find(Boolean) || '').trim();
const related = Math.max(0, Number(opt.related ?? (seeds.length ? 0 : 30)) || 0);
const limit = Math.max(50, related + 20 * 5);

// 直接呼叫 hub（本機有權杖時）
async function direct(batch) {
  const r = await fetch(`${BASE}/api/research/keyword-ideas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-research-token': token },
    body: JSON.stringify({ seeds: batch, url: opt.url || undefined, limit, geoId: opt.geo, languageId: opt.lang }),
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 403) { console.error('! 本機權杖已失效，改走 GitHub 代查'); return null; }
  if (!r.ok) die(`查詢失敗（HTTP ${r.status}）：${j.error || ''}`);
  return j.ideas || [];
}

// 透過 GitHub Actions 代查（免設定）
const REPO = 'Hsulala/makarma-operations-console', WF = 'keyword-lookup.yml';
let hasGh = false;
try { execFileSync('gh', ['--version'], { stdio: 'ignore' }); hasGh = true; } catch { /* 沒裝 gh */ }
const ghToken = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
async function gh(path, body, method = body ? 'POST' : 'GET') {
  if (hasGh) {
    const a = ['api', '-X', method, `repos/${REPO}${path}`]; if (body) a.push('--input', '-');
    try {
      const out = execFileSync('gh', a, { input: body ? JSON.stringify(body) : '', encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['pipe', 'pipe', 'pipe'] });
      try { return out.trim() ? JSON.parse(out) : null; } catch { return out; }
    } catch (e) { die(`GitHub API 失敗：${String(e.stderr || e.message).slice(0, 300)}`); }
  }
  const r = await fetch(`https://api.github.com/repos/${REPO}${path}`, { method, body: body ? JSON.stringify(body) : undefined, headers: { authorization: `Bearer ${ghToken}`, accept: 'application/vnd.github+json', ...(body ? { 'content-type': 'application/json' } : {}) } });
  if (!r.ok) die(`GitHub API ${r.status}：${(await r.text()).slice(0, 200)}`);
  return r.status === 204 ? null : (r.headers.get('content-type') || '').includes('json') ? r.json() : r.text();
}
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function viaActions() {
  if (!hasGh && !ghToken) die('沒有 GitHub 權限：請先執行 gh auth login，或設定 GH_TOKEN');
  if (opt.geo || opt.lang) console.error('! 透過 GitHub 代查時固定台灣／繁中，--geo／--lang 不適用');
  const since = Date.now() - 5000;
  await gh(`/actions/workflows/${WF}/dispatches`, { ref: 'main', inputs: { seeds: seeds.join(','), url: opt.url || '', limit: String(limit) } });
  let run;
  for (let i = 0; i < 20 && !run; i++) { await sleep(3000); run = (await gh(`/actions/workflows/${WF}/runs?event=workflow_dispatch&per_page=10`)).workflow_runs.find((r) => Date.parse(r.created_at) >= since); }
  if (!run) die('找不到剛觸發的查詢，請到 GitHub Actions 查看');
  const end = Date.now() + 8 * 60 * 1000;
  while (run.status !== 'completed') { if (Date.now() > end) die(`查詢逾時：${run.html_url}`); await sleep(6000); run = await gh(`/actions/runs/${run.id}`); }
  const job = (await gh(`/actions/runs/${run.id}/jobs`)).jobs[0];
  const log = String(await gh(`/actions/jobs/${job.id}/logs`)).split('\n').map((l) => l.replace(/^\S+Z\s/, ''));
  const line = log.find((l) => l.startsWith('KW_JSON '));
  if (run.conclusion !== 'success' || !line) die(`查詢失敗：${(log.find((l) => l.startsWith('KW_ERROR')) || run.conclusion)}（${run.html_url}）`);
  return JSON.parse(line.slice(8)).ideas || [];
}

const all = [];
let done = false;
if (token) {
  done = true;
  const batches = seeds.length ? [] : [[]];
  for (let i = 0; i < seeds.length; i += 20) batches.push(seeds.slice(i, i + 20));
  for (const b of batches) { const got = await direct(b); if (!got) { done = false; all.length = 0; break; } all.push(...got); }
}
if (!done) {
  if (seeds.length > 200) die('一次最多 200 組');
  all.push(...await viaActions());
}

const key = (s) => String(s || '').toLowerCase().replace(/\s+/g, '');
const pick = (i) => ({ kw: i.kw, vol: i.vol, low: i.low, hi: i.hi, comp: i.comp || null, compIndex: i.compIndex, closeVariants: i.closeVariants || undefined });
const rows = seeds.map((s) => {
  const hit = all.find((i) => [i.kw, ...(i.closeVariants || [])].some((w) => key(w) === key(s)));
  return hit ? { ...pick(hit), kw: s, matched: key(hit.kw) === key(s) ? undefined : hit.kw } : { kw: s, vol: null, low: null, hi: null, comp: null, compIndex: null };
});
const seen = new Set(seeds.map(key));
const rel = all.filter((i) => !i.isSeed && !seen.has(key(i.kw)) && (seen.add(key(i.kw)), true)).slice(0, related).map(pick);

const meta = { source: 'Google Ads Keyword Planner API（經 hub 研究端點）', geo: opt.geo || '2158 台灣', lang: opt.lang || '1018 繁體中文', network: 'GOOGLE_SEARCH', currency: 'TWD', queriedAt: new Date().toISOString() };
if (opt.json) { console.log(JSON.stringify({ ...meta, keywords: rows, related: rel }, null, 2)); process.exit(0); }

const na = '尚未取得';
const money = (r) => (r.low == null && r.hi == null ? na : `NT$${r.low ?? '?'}～${r.hi ?? '?'}`);
const line = (r) => `| ${r.kw}${r.matched ? `（併入 ${r.matched}）` : ''} | ${r.vol ?? na} | ${money(r)} | ${r.comp ? `${r.comp}${r.compIndex != null ? ` (${r.compIndex})` : ''}` : na} |`;
const head = '| 關鍵字 | 月搜尋量 | 頁首出價（低～高） | 競爭 |\n|---|---:|---|---|';
console.log(`查詢：${meta.queriedAt.slice(0, 10)}，台灣／繁中／Google 搜尋\n${head}\n${rows.map(line).join('\n')}`);
if (rel.length) console.log(`\n相關字（前 ${rel.length} 組）\n${head}\n${rel.map(line).join('\n')}`);
