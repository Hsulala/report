#!/usr/bin/env node
// 一行查 Google Ads 關鍵字數據（Keyword Planner）：node tools/kw.mjs 關鍵字1 關鍵字2 …
// 走 hub 的唯讀研究端點 POST /api/research/keyword-ideas（不寫入任何客戶題庫），不用開瀏覽器、不用登入後台。
// 預設：台灣（2158）、繁體中文（1018）、Google 搜尋、帳戶幣別（TWD）。
//
// 權杖：讀環境變數 KEYWORD_RESEARCH_TOKEN，沒有就讀 ~/.makarma/keyword-research-token（Windows：%USERPROFILE%\.makarma\keyword-research-token）。
// 權杖值不要貼進對話、不要 commit。本程式不會印出權杖。
//
// 選項：
//   --related N   另外列出 Google 建議的相關字前 N 組（預設 0，只列你輸入的字）
//   --url URL     以網站為種子找相關字（可與關鍵字一起用）
//   --json        輸出 JSON（給程式讀）；預設輸出 Markdown 表格
//   --file 路徑   從檔案讀關鍵字（一行一組）
import { readFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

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
const token = (process.env.KEYWORD_RESEARCH_TOKEN || (existsSync(tokenFile) ? readFileSync(tokenFile, 'utf8') : '')).trim();
if (!token) die(`找不到研究權杖：請設定環境變數 KEYWORD_RESEARCH_TOKEN，或把權杖存到 ${tokenFile}（只放權杖一行）`);

const related = Math.max(0, Number(opt.related ?? (seeds.length ? 0 : 30)) || 0);
async function call(batch) {
  const r = await fetch(`${BASE}/api/research/keyword-ideas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-research-token': token },
    body: JSON.stringify({ seeds: batch, url: opt.url || undefined, limit: Math.max(50, related + batch.length * 5), geoId: opt.geo, languageId: opt.lang }),
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 403) die('權杖不正確（403）。請確認本機權杖與 hub 上的 KEYWORD_RESEARCH_TOKEN 相同');
  if (r.status === 503) die('hub 尚未設定 KEYWORD_RESEARCH_TOKEN（503）');
  if (!r.ok) die(`查詢失敗（HTTP ${r.status}）：${j.error || ''}`);
  return j.ideas || [];
}

// 端點一次最多 20 組種子，分批查
const all = [];
const batches = seeds.length ? [] : [[]];
for (let i = 0; i < seeds.length; i += 20) batches.push(seeds.slice(i, i + 20));
for (const b of batches) all.push(...await call(b));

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
