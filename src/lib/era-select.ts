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

/** One cut-out to stand in the select view. `head` is the face as detected, brow to chin; without one the figure is shown whole. */
export interface CutoutShot { width: number; height: number; cutBottom: boolean; head: HeadSquare | null }
/** Where a cut-out stands. Unit: the height of the area the figures stand in, top of the area to the stage's bottom edge. */
export interface Standing { height: number; drop: number; widest: number; magnified: number }

export const AREA_AT_900 = 742; // px: that area's height in a 900px-tall window (src/styles/era-select.css)
export const MAX_ENLARGE = 1.25; // of the file's own pixels, in that window
const FLOOR = .985; // where shoes stand; a photo that ends higher up the body runs on past the bottom edge
const PAST_EDGE = .015; // how far the shortest such photo runs past it, so no cut edge ever shows
const ARMS = .11; // how far a raised arm may reach above the area, into the title
const HAIR = 1.1; // the most, in faces, that hair and hats rise above the brow; anything higher is an arm

/**
 * Stands an era's cut-outs so that every face is the same size and every foot is on one floor line, however close each photo was taken.
 * Faces are as large as the area allows with the closest-cropped photo still reaching the bottom edge, and no photo enlarged past MAX_ENLARGE.
 * `drop` is how much of the figure lies below the bottom edge (negative: above it), `widest` the widest of the set.
 */
export function standTogether(shots: readonly CutoutShot[]): Standing[] {
  const faces = shots.flatMap(s => s.head ? [{ s, px: s.head.side * s.width, above: s.head.y / s.head.side, below: s.height / (s.head.side * s.width) - s.head.y / s.head.side }] : []);
  let face = 0, brow = 0;
  if (faces.length) {
    const cut = faces.filter(f => f.s.cutBottom), reach = Math.min(...(cut.length ? cut : faces).map(f => f.below)), end = cut.length ? 1 + PAST_EDGE : FLOOR;
    face = Math.min(...faces.flatMap(f => [end / (Math.min(f.above, HAIR) + reach), (end + ARMS) / (f.above + reach), f.px * MAX_ENLARGE / AREA_AT_900]));
    brow = end - reach * face;
  }
  const stands = shots.map(s => {
    const f = faces.find(f => f.s === s);
    if (!f) return { height: 1, drop: 0, width: s.width / s.height, magnified: AREA_AT_900 / s.height };
    const height = face * s.height / f.px, end = brow + f.below * face;
    return { height, drop: (s.cutBottom || end > FLOOR + face * .6 ? end : FLOOR) - 1, width: height * s.width / s.height, magnified: height * AREA_AT_900 / s.height }; // shoes that would miss the floor by less than a chin are set on it
  });
  const widest = Math.max(0, ...stands.map(s => s.width));
  return stands.map(({ height, drop, magnified }) => ({ height, drop, widest, magnified }));
}
/** The same as inline custom properties, for `.es-card.is-cutout img`. */
export const standStyle = (s: Standing): string => `--tall:${s.height.toFixed(4)};--drop:${s.drop.toFixed(4)};--widest:${s.widest.toFixed(4)}`;
