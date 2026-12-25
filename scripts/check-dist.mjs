import fs from 'node:fs';
import path from 'node:path';
import { SHOWN_ERAS } from '../src/data/eras.ts';
import { MEMBERS } from '../src/data/members.ts';
import { writtenDate } from '../src/lib/date.ts';
const dist = path.resolve('dist');
const defaults = ['index.html', 'about/index.html', ...SHOWN_ERAS.map(e => `era/${e.slug}/index.html`), ...MEMBERS.map(m => `member/${m.slug}/index.html`)];
const required = process.argv.slice(2).length ? process.argv.slice(2) : defaults;
let fail = false;
for (const rel of required) {
  const p = path.join(dist, rel);
  if (!fs.existsSync(p)) { console.error('missing', rel); fail = true; continue; }
  const html = fs.readFileSync(p, 'utf8');
  if (!/<title>[^<]+<\/title>/.test(html)) { console.error('no title', rel); fail = true; }
}
// The era hero says three things: title, tagline, written-out release date.
const textOf = html => html.replace(/<figcaption[\s\S]*?<\/figcaption>|<[^>]+>/g, '\n').replace(/&#39;/g, "'").replace(/&amp;/g, '&').split('\n').map(s => s.trim()).filter(Boolean);
for (const e of SHOWN_ERAS) {
  const p = path.join(dist, 'era', e.slug, 'index.html');
  if (!fs.existsSync(p)) continue;
  const hero = textOf(fs.readFileSync(p, 'utf8').match(/<section class="hero[\s\S]*?<\/section>/)?.[0] ?? '').join(' | '), expected = [e.title, e.kicker, writtenDate(e.releaseDate)].join(' | ');
  if (hero !== expected) { console.error(`hero of ${e.slug} reads "${hero}", expected "${expected}"`); fail = true; }
}
if (fail) process.exit(1);
console.log('dist ok:', required.length, 'pages');
