// The visual vocabulary an era picks from. An era's `look` names one entry of each kind; nothing here is specific to a single page.
import type { EraLook } from './types';

// `family` is the Google Fonts request; it is omitted when the base stylesheet already loads the face.
// `adv` is the measured average advance per character, in em, of the titles set in it. Titles are sized from it, so they fit without script.
interface Face { css: string; adv: number; family?: string; weight?: number; italic?: boolean; caps?: boolean }
export const FACES = {
  saira: { css: '"Saira Condensed"', adv: .47, weight: 900, caps: true },
  cormorant: { css: '"Cormorant Garamond"', adv: .4, weight: 500, italic: true },
  michroma: { css: '"Michroma"', adv: 1.02, family: 'Michroma', caps: true },
  faster: { css: '"Faster One"', adv: .7, family: 'Faster+One', caps: true },
  mania: { css: '"Metal Mania"', adv: .49, family: 'Metal+Mania', caps: true },
  limelight: { css: '"Limelight"', adv: .65, family: 'Limelight' },
  glitch: { css: '"Rubik Glitch"', adv: .65, family: 'Rubik+Glitch', caps: true },
  bagel: { css: '"Bagel Fat One"', adv: .71, family: 'Bagel+Fat+One', caps: true },
  pacifico: { css: '"Pacifico"', adv: .48, family: 'Pacifico' },
  bodoni: { css: '"Bodoni Moda"', adv: .67, family: 'Bodoni+Moda:ital,wght@1,800', weight: 800, italic: true },
  wallpoet: { css: '"Wallpoet"', adv: .86, family: 'Wallpoet', caps: true },
  sixcaps: { css: '"Six Caps"', adv: .24, family: 'Six+Caps', caps: true },
  dirt: { css: '"Rubik Dirt"', adv: .68, family: 'Rubik+Dirt', caps: true },
  fraktur: { css: '"UnifrakturCook"', adv: .5, family: 'UnifrakturCook:wght@700', weight: 700 },
  dela: { css: '"Dela Gothic One"', adv: .9, family: 'Dela+Gothic+One', caps: true },
  shrikhand: { css: '"Shrikhand"', adv: .75, family: 'Shrikhand' },
  oleo: { css: '"Oleo Script"', adv: .55, family: 'Oleo+Script:wght@700', weight: 700 },
  poiret: { css: '"Poiret One"', adv: .54, family: 'Poiret+One', caps: true },
} satisfies Record<string, Face>;
export type FaceName = keyof typeof FACES;

// Background fields. The index is the uniform the shader branches on, so order must match `field()` in src/scripts/shader.ts.
export const PATTERNS = ['liquid', 'scales', 'pixels', 'dunes', 'folds', 'orbits', 'runway', 'tread', 'check', 'bubbles', 'hearts', 'ice'] as const;
export type Pattern = typeof PATTERNS[number];

// Each has one rule in src/styles/looks.css.
export const FILLS = ['chrome', 'foil', 'ink', 'pop', 'split'] as const;
export type Fill = typeof FILLS[number];
export const FRAMES = ['plain', 'chrome', 'cut', 'pixel', 'print', 'film', 'plate', 'bracket', 'round', 'bare'] as const;
export type Frame = typeof FRAMES[number];

// Laid out in src/components/EraHero.astro.
export const HEROES = ['split', 'flip', 'banner', 'center'] as const;
export type HeroLayout = typeof HEROES[number];

export const DEFAULT_LOOK: EraLook = { face: 'saira', fill: 'chrome', pattern: 'liquid', frame: 'plain', hero: 'split' };

export const face = (name: FaceName): Face => FACES[name];
export const patternIndex = (p: Pattern): number => PATTERNS.indexOf(p);
