// Pure helpers for the era select view: its URLs, title fitting and face crops. No DOM, no Astro.
export type MemberSlug = 'karina' | 'giselle' | 'winter' | 'ningning';
export const MEMBER_SLUGS: readonly MemberSlug[] = ['karina', 'giselle', 'winter', 'ningning'];

/** Link that opens the select view on a member and, optionally, an era. `base` is import.meta.env.BASE_URL. */
export function selectUrl(base: string, member: MemberSlug, era?: string): string {
  const q = new URLSearchParams({ member });
  if (era) q.set('era', era);
  return `${base}?${q}`;
}

/** Reads the select state from a query string; unknown members and eras are dropped. */
export function parseSelect(search: string, eraSlugs: readonly string[]): { member?: MemberSlug; era?: string } {
  const q = new URLSearchParams(search);
  const member = MEMBER_SLUGS.find(m => m === q.get('member'));
  const era = eraSlugs.find(s => s === q.get('era'));
  return { ...(member ? { member } : {}), ...(era ? { era } : {}) };
}

/** Breaks a title into the lines that let it be set largest inside a box. Word widths and the space are in ems. */
export function fitTitle(words: readonly number[], space: number, box: { width: number; height: number }, leading: number): { size: number; lines: number[][] } {
  let best = { size: 0, lines: [words.map((_, i) => i)] };
  for (let breaks = 0; breaks < 2 ** Math.max(0, words.length - 1); breaks++) {
    const lines: number[][] = [[0]];
    for (let i = 1; i < words.length; i++) (breaks >> (i - 1)) & 1 ? lines.push([i]) : lines[lines.length - 1].push(i);
    const widest = Math.max(...lines.map(l => l.reduce((w, i) => w + words[i], 0) + space * (l.length - 1)));
    const size = Math.min(box.width / widest, box.height / (lines.length * leading));
    if (size > best.size) best = { size, lines };
  }
  return best;
}

/** A square around the head: left edge and top edge and side, all as fractions of the photo's width. */
export interface HeadSquare { x: number; y: number; side: number }

/** Inline style that makes an <img> inside a square, overflow-hidden box show only the head square. */
export function cropStyle(head: HeadSquare | null | undefined, width: number | null, height: number | null): string {
  const tall = width && height ? height / width : 1.5;
  const h = head ?? { x: 0, y: Math.max(0, Math.min(tall - 1, tall * .06)), side: Math.min(1, tall) };
  const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
  return `width:${pct(1 / h.side)};margin:${pct(-h.y / h.side)} 0 0 ${pct(-h.x / h.side)}`; // percentage margins follow the box width, so the box may be any height
}
