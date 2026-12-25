#!/usr/bin/env node
// Local step: photo audit results (media/audit/<slug>.json) -> curation files and the featured picks the content build reads.
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { capFor } from '../src/lib/gallery.ts';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const AUDIT = path.join(ROOT, 'media', 'audit');
const CURATED = path.join(ROOT, 'src', 'content', 'eras');
const FEATURED = path.join(ROOT, 'docs', 'copy', 'featured.json');
const MEMBERS = ['karina', 'giselle', 'winter', 'ningning', 'group'];

const readJson = async p => JSON.parse(await fs.readFile(p, 'utf8'));
const manifest = await readJson(path.join(ROOT, 'media', 'raw', 'manifest.json'));
const featured = existsSync(FEATURED) ? await readJson(FEATURED) : {};
const problems = [];
// Every fetched image by path: a photo filed under the wrong release can still be kept on the page it belongs to.
const everyImage = new Map(manifest.eras.flatMap(e => e.images.filter(i => i.file).map(i => [i.file, i])));
const carried = i => ({ source: i.source, sourceUrl: i.sourceUrl, pageUrl: i.pageUrl ?? null, credit: i.credit ?? null, width: i.width ?? null, height: i.height ?? null, ...(i.license ? { license: i.license, licenseUrl: i.licenseUrl ?? null } : {}) });

for (const era of manifest.eras) {
  const p = path.join(AUDIT, era.slug + '.json');
  if (!existsSync(p)) { problems.push(`${era.slug}: no audit file`); continue; }
  const audit = await readJson(p);
  const known = new Set(era.images.map(i => i.file));
  const check = (file, where) => { if (!everyImage.has(file)) { problems.push(`${era.slug}: ${where} names a file not in the manifest: ${file}`); return false; } return true; };
  const rejected = new Set((audit.reject ?? []).filter(r => r.reason !== 'wrong-member').map(r => r.file)); // a misfiled photo is not a bad photo
  const images = [];
  for (const m of MEMBERS) {
    const kept = [...new Set(audit.keep?.[m] ?? [])].filter(f => check(f, `keep.${m}`));
    for (const f of kept) if (rejected.has(f)) problems.push(`${era.slug}: ${f} is both kept and rejected`);
    if (kept.length > capFor(m)) problems.push(`${era.slug}: keep.${m} has ${kept.length}, cap is ${capFor(m)}; extra dropped`);
    kept.slice(0, capFor(m)).forEach((file, order) => images.push({ file, state: 'keep', order, member: m, ...(known.has(file) ? {} : carried(everyImage.get(file))) }));
  }
  for (const r of audit.reject ?? []) if (r.reason !== 'wrong-member' && check(r.file, 'reject')) images.push({ file: r.file, state: 'reject', reason: r.reason });
  const curated = path.join(CURATED, era.slug + '.json');
  const videos = existsSync(curated) ? (await readJson(curated)).videos : undefined; // chosen by hand from media/audit/videos.json, not by this audit
  await fs.writeFile(curated, JSON.stringify({ slug: era.slug, audited: true, ...(videos ? { videos } : {}), images }, null, 1) + '\n');
  const picks = {};
  for (const m of MEMBERS) { const f = audit.featured?.[m]; if (f && check(f, `featured.${m}`)) { picks[m] = f; if (rejected.has(f)) problems.push(`${era.slug}: featured.${m} is also rejected`); } }
  const focus = Object.fromEntries(Object.entries(audit.focus ?? {}).filter(([m, v]) => picks[m] && typeof v === 'string'));
  featured[era.slug] = { ...picks, matched: audit.featuredMatched === true, ...(Object.keys(focus).length ? { focus } : {}) };
}
await fs.writeFile(FEATURED, JSON.stringify(Object.fromEntries(Object.entries(featured).sort(([a], [b]) => a.localeCompare(b))), null, 1) + '\n');
for (const line of problems) console.error(line);
console.log(`audit applied: ${manifest.eras.length} eras, ${problems.length} problems`);
if (problems.length) process.exit(1);
