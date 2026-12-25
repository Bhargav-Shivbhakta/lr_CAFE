// Search exam: runs every question from search-questions.mjs through the app's real search and grades it.
// Run: node tools/qa/search-check.mjs   (writes tools/qa/out/search.json; fails below the pass mark)
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PASS_MARK = 0.99; // at least 99 of every 100 questions must be answered right
execSync('node tools/qa/search-questions.mjs', { cwd: ROOT, stdio: 'inherit' });
const cases = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/qa/out/search-questions.json'), 'utf8'));

const serve = path.join(ROOT, 'mockup');
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html';
  const f = u.startsWith('/menu/') ? path.join(ROOT, 'assets', u) : path.join(serve, u);
  fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', { '.html': 'text/html', '.webp': 'image/webp', '.png': 'image/png' }[path.extname(f)] || 'application/octet-stream'); r.end(d); }); }).listen(0);
const port = srv.address().port;
const chrome = ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p)) || process.env.CHROME_PATH;
const b = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox'] });
const p = await b.newPage();
await p.goto(`http://localhost:${port}/`);
await p.evaluate(() => { localStorage.setItem('lr.splash', JSON.stringify(new Date().toDateString())); localStorage.setItem('lr.cafe', '"college"'); localStorage.setItem('lr.shown', 'true'); });
await p.reload(); await new Promise((r) => setTimeout(r, 2500));

const graded = await p.evaluate((cases) => {
  const W = D.og.where, ok = (it, d) => (d === 'v' ? it.f.includes('v') || it.f.includes('vg') : it.f.includes(d));
  const low = (s) => s.toLowerCase().replace(/®/g, '').replace(/['’]/g, '');
  return cases.map((c) => {
    const r = ENG.search(c.q), L = r.list, ids = L.map((x) => x.id), why = [];
    if (c.top && !ids.slice(0, c.k).includes(c.top)) why.push(`${c.top} not in the first ${c.k}`);
    if (c.diet && L.some((x) => !ok(x, c.diet))) why.push(`not ${c.diet}: ${L.filter((x) => !ok(x, c.diet)).slice(0, 2).map((x) => x.n).join(', ')}`);
    if (c.meal && L.length && L.filter((x) => (W[x.id] || [''])[0] === c.meal).length < L.length * 0.8) why.push(`mostly not ${c.meal}`);
    if (c.max != null && L.some((x) => x.p > c.max)) why.push(`over $${c.max}`);
    if (c.maxLoose != null && L.some((x) => x.p > c.maxLoose)) why.push(`over $${c.maxLoose}`);
    if (c.nonempty && !L.length) why.push('nothing found');
    if (c.empty && L.length) why.push(`should say we don't have it, showed ${L.slice(0, 2).map((x) => x.n).join(', ')}`);
    if (c.suggest && !(r.near && r.near.length)) why.push('no similar suggestions');
    if (c.includeAll) { const miss = c.includeAll.filter((id) => !ids.includes(id)); if (miss.length) why.push(`missing ${miss.slice(0, 3).join(', ')}`); }
    if (c.topWord && L.slice(0, c.topN).some((x) => !low(x.n).includes(c.topWord.split(' ')[0]))) why.push(`first results aren't ${c.topWord}`);
    if (c.topAny && L.slice(0, c.topN).some((x) => !c.topAny.includes(x.id))) why.push(`first results wrong: ${L.slice(0, c.topN).map((x) => x.n).join(', ')}`);
    if (c.topAny && !L.length) why.push('nothing found');
    return { kind: c.kind, q: c.q, ok: !why.length, why: why.join('; ') };
  });
}, cases);
await b.close(); srv.close();

const by = {};
for (const g of graded) { const k = (by[g.kind] ||= { n: 0, ok: 0, fails: [] }); k.n++; if (g.ok) k.ok++; else if (k.fails.length < 12) k.fails.push(`"${g.q}" → ${g.why}`); }
const total = graded.length, passed = graded.filter((g) => g.ok).length, rate = passed / total;
fs.writeFileSync(path.join(ROOT, 'tools/qa/out/search.json'), JSON.stringify({ total, passed, rate, byKind: by }, null, 1));
console.log(`Search exam: ${passed} of ${total} right (${(rate * 100).toFixed(1)}%)`);
for (const [k, v] of Object.entries(by)) console.log(`  ${v.ok === v.n ? '✓' : '✗'} ${k}: ${v.ok}/${v.n}${v.fails.length ? '\n      ' + v.fails.slice(0, process.env.SHOW ? 12 : 4).join('\n      ') : ''}`);
process.exit(rate >= PASS_MARK ? 0 : 1);
