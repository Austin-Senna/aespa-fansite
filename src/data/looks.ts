// The visual vocabulary an era picks from. An era's `look` names one entry of each kind; nothing here is specific to a single page.
import type { EraLook, EraTheme } from './types';

// `family` is the Google Fonts request; it is omitted when the base stylesheet already loads the face.
// `adv` is the measured average advance per character, in em, of the titles set in it. Titles are sized from it, so they fit without script.
// `track` is letter-spacing in em, already counted in `adv`. `cap` lowers the tallest the title may get on wide screens, as a share of the layout's own limit, to leave room for the set piece.
interface Face { css: string; adv: number; family?: string; weight?: number; italic?: boolean; caps?: boolean; lower?: boolean; track?: number; leading?: number; cap?: number }
export const FACES = {
  saira: { css: '"Saira Condensed"', adv: .47, weight: 900, caps: true },
  cormorant: { css: '"Cormorant Garamond"', adv: .4, weight: 500, italic: true },
  michroma: { css: '"Michroma"', adv: 1.02, family: 'Michroma', caps: true },
  faster: { css: '"Faster One"', adv: .7, family: 'Faster+One', caps: true },
  mania: { css: '"Metal Mania"', adv: .49, family: 'Metal+Mania', caps: true },
  eagle: { css: '"Eagle Lake"', adv: .66, family: 'Eagle+Lake' },
  glitch: { css: '"Rubik Glitch"', adv: .65, family: 'Rubik+Glitch', caps: true },
  bagel: { css: '"Bagel Fat One"', adv: .71, family: 'Bagel+Fat+One', caps: true },
  pacifico: { css: '"Pacifico"', adv: .48, family: 'Pacifico' },
  bodoni: { css: '"Bodoni Moda"', adv: .67, family: 'Bodoni+Moda:ital,wght@1,800', weight: 800, italic: true },
  wallpoet: { css: '"Wallpoet"', adv: .86, family: 'Wallpoet', caps: true },
  sixcaps: { css: '"Six Caps"', adv: .24, family: 'Six+Caps', caps: true },
  dirt: { css: '"Rubik Dirt"', adv: .68, family: 'Rubik+Dirt', caps: true, cap: .72 },
  fraktur: { css: '"UnifrakturCook"', adv: .5, family: 'UnifrakturCook:wght@700', weight: 700, cap: .56 },
  dela: { css: '"Dela Gothic One"', adv: .9, family: 'Dela+Gothic+One', caps: true },
  shrikhand: { css: '"Shrikhand"', adv: .75, family: 'Shrikhand' },
  oleo: { css: '"Oleo Script"', adv: .55, family: 'Oleo+Script:wght@700', weight: 700 },
  poiret: { css: '"Poiret One"', adv: .54, family: 'Poiret+One', caps: true },
  orbitron: { css: '"Orbitron"', adv: .9, family: 'Orbitron:wght@900', weight: 900, caps: true, track: .02 },
  racing: { css: '"Racing Sans One"', adv: .54, family: 'Racing+Sans+One', caps: true },
  plain: { css: '"Inter Tight"', adv: .68, family: 'Inter+Tight:wght@800', weight: 800, caps: true, track: -.02 },
  archivo: { css: '"Archivo"', adv: .93, family: 'Archivo:wdth,wght@125,200', weight: 200, caps: true, track: .1 },
  modak: { css: '"Modak"', adv: .63, family: 'Modak', caps: true, leading: .9 },
  script: { css: '"Pacifico"', adv: .43, family: 'Pacifico', lower: true, leading: 1.25 },
} satisfies Record<string, Face>;
export type FaceName = keyof typeof FACES;

// Background fields. The index is the uniform the shader branches on, so order must match `field()` in src/scripts/shader.ts.
export const PATTERNS = ['liquid', 'stars', 'pixels', 'dunes', 'beams', 'orbits', 'cyc', 'tread', 'stripes', 'bubbles', 'hearts', 'ice', 'haze', 'panes', 'fade', 'sky', 'arena', 'steel', 'blocks', 'syrup', 'waves'] as const;
export type Pattern = typeof PATTERNS[number];

// Each has one rule in src/styles/looks.css.
export const FILLS = ['chrome', 'silver', 'foil', 'ink', 'pop', 'split'] as const;
export type Fill = typeof FILLS[number];
export const FRAMES = ['plain', 'chrome', 'cut', 'pixel', 'print', 'film', 'plate', 'bracket', 'round', 'bare', 'metal', 'sticker', 'arch'] as const;
export type Frame = typeof FRAMES[number];

// Laid out in src/components/EraHero.astro.
export const HEROES = ['split', 'flip', 'banner', 'center'] as const;
export type HeroLayout = typeof HEROES[number];

export const DEFAULT_LOOK: EraLook = { face: 'saira', fill: 'chrome', pattern: 'liquid', frame: 'plain', hero: 'split' };

export const face = (name: FaceName): Face => FACES[name];
const isDark = (hex: string) => parseInt(hex.slice(1, 3), 16) < 128;
// The custom properties an era sets, for the whole page or for one element that previews it.
export function skin(t: EraTheme, look: EraLook): string {
  const f = face(look.face);
  return Object.entries({
    '--era-a': t.a, '--era-b': t.b, '--era-glow': t.glow, '--ink': t.ink, '--paper': isDark(t.ink) ? `color-mix(in oklab,${t.a} 20%,#fff)` : `color-mix(in oklab,${t.a} 26%,#0B0B10)`,
    '--face': f.css, '--face-weight': f.weight ?? 400, '--face-style': f.italic ? 'italic' : 'normal', '--face-case': f.caps ? 'uppercase' : f.lower ? 'lowercase' : 'none', '--adv': f.adv, '--face-track': `${f.track ?? 0}em`, '--face-leading': f.leading ?? .98, '--face-cap': f.cap ?? 1,
  }).map(([k, v]) => `${k}:${v}`).join(';');
}
// Without a look of its own a page keeps the house face; chrome lettering needs a dark ground, so pale palettes get ink.
export const houseLook = (t: EraTheme, extra: Partial<EraLook> = {}): EraLook => ({ ...DEFAULT_LOOK, fill: isDark(t.ink) ? 'ink' : DEFAULT_LOOK.fill, ...extra });
// A few kilobytes of a typeface: only the letters of one title.
export function titleFont(look: EraLook, title: string): string | null {
  const f = face(look.face); if (!f.family) return null;
  return `https://fonts.googleapis.com/css2?family=${f.family}&text=${encodeURIComponent([...new Set(f.caps ? title.toUpperCase() : f.lower ? title.toLowerCase() : title)].join(''))}&display=swap`;
}
// Attributes src/scripts/peek.ts reads to show an era in the page background.
export const peek = (t: EraTheme, look: EraLook) => ({ 'data-a': t.a, 'data-b': t.b, 'data-glow': t.glow, 'data-mode': t.mode, 'data-pattern': patternIndex(look.pattern) });
export const patternIndex = (p: Pattern): number => PATTERNS.indexOf(p);
