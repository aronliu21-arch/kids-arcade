'use strict';
// Decides which games one QA run covers, and writes games=[...] to $GITHUB_OUTPUT.
// Reads changed file names on stdin (push to main only).
const fs = require('node:fs');
const MAX = 6; // 6 games x 2 browsers per push; anything beyond is listed as not tested
const FALLBACK = 'games/lab/dino-zhuyin';
const valid = g => /^games\/(?:lab\/)?[a-z0-9][a-z0-9-]*$/.test(g) && g !== 'games/lab';
const folder = f => {
  const m = /^games\/(lab\/)?([a-z0-9][a-z0-9-]*)\//.exec(f);
  return m && !(m[2] === 'lab' && !m[1]) ? 'games/' + (m[1] || '') + m[2] : null;
};
const event = process.env.EVENT || '', ref = process.env.REF || '';
let games = [], note = '';
if (event === 'workflow_dispatch') games = [(process.env.INPUT_GAME || '').trim().replace(/\/$/, '')];
else if (ref.startsWith('refs/heads/qa/')) {
  const p = 'tools/playwright/request.json';
  const q = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {game: FALLBACK};
  games = [...new Set([].concat(q.games || q.game || '').map(g => String(g).trim().replace(/\/$/, '')))];
} else {
  const files = fs.readFileSync(0, 'utf8').split('\n').filter(Boolean);
  const live = new Set(fs.readFileSync(process.env.TREE_LIST, 'utf8').split('\n'));
  games = [...new Set(files.filter(f => !f.endsWith('.md')).map(folder).filter(Boolean))].filter(g => live.has(g + '/index.html'));
  if (!games.length && files.some(f => f.startsWith('tools/playwright/') || f.endsWith('arcade-playwright.yml'))) games = [FALLBACK];
}
if (games.length > MAX) { note = 'Not tested (over the ' + MAX + '-game limit): ' + games.slice(MAX).join(', '); games = games.slice(0, MAX); }
for (const g of games) if (!valid(g)) { console.error('Invalid game folder: ' + g); process.exit(1); }
const text = 'Games in this run: ' + (games.join(', ') || 'none') + (note ? '\n\n' + note : '');
console.log(text);
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'games=' + JSON.stringify(games) + '\n');
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text + '\n');
