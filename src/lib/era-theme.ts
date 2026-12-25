// The colours text and surfaces take from an era's four base colours. Pure: no files, no DOM, so the build, the browser and the tests share it.
import type { EraTheme } from '../data/types.ts';

const channels = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
const toLinear = (c: number) => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055);
const toHex = (rgb: number[]) => '#' + rgb.map(c => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, '0')).join('');
const luminance = (hex: string) => { const [r, g, b] = channels(hex).map(toLinear); return .2126 * r + .7152 * g + .0722 * b; };

/** WCAG contrast ratio of two #rrggbb colours. */
export function contrast(a: string, b: string): number { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + .05) / (lo + .05); }

function oklab(hex: string): number[] {
  const [r, g, b] = channels(hex).map(toLinear);
  const [l, m, s] = [.4122214708 * r + .5363325363 * g + .0514459929 * b, .2119034982 * r + .6806995451 * g + .1073969566 * b, .0883024619 * r + .2817188376 * g + .6299787005 * b].map(Math.cbrt);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
function fromOklab([L, a, b]: number[]): string {
  const [l, m, s] = [L + .3963377774 * a + .2158037573 * b, L - .1055613458 * a - .0638541728 * b, L - .0894841775 * a - 1.291485548 * b].map(v => v ** 3);
  return toHex([4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(toGamma));
}
/** `share` of `a` with the rest of `b`: what CSS `color-mix(in oklab, a share, b)` gives. */
export function mix(a: string, b: string, share: number): string { const [p, q] = [oklab(a), oklab(b)]; return fromOklab(p.map((v, i) => v * share + q[i] * (1 - share))); }
/** `top` at `alpha` painted over `under`, as the browser composites it. */
export function over(top: string, alpha: number, under: string): string { const [p, q] = [channels(top), channels(under)]; return toHex(p.map((v, i) => v * alpha + q[i] * (1 - alpha))); }

export const isDark = (hex: string): boolean => luminance(hex) < .18;
const NIGHT = '#0B0B10';
/** The surface an era's running text sits on: near white or near black, tinted with the era colour. */
export const paperOf = (t: EraTheme): string => (isDark(t.ink) ? mix(t.a, '#ffffff', .2) : mix(t.a, NIGHT, .26));

export interface SelectColours { bg: string; surface: string; text: string; muted: string; accent: string; onAccent: string; symbol: string; rim: string }
// Moves `from` towards `to` only as far as `ok` needs, and says how far that was.
function shift(from: string, to: string, ok: (c: string) => boolean): { colour: string; by: number } {
  for (let by = 0; by < 1; by += .04) { const colour = by ? mix(to, from, by) : from.toLowerCase(); if (ok(colour)) return { colour, by }; }
  return { colour: to, by: 1 };
}
/** The select view in an era's own colours: its first colour as the ground, its second (or its glow) as the accent, each shifted only as far as text needs. An accent that would turn to mud gives way to the ink. */
export function selectColours(t: EraTheme): SelectColours {
  const pale = isDark(t.ink), text = t.ink.toLowerCase();
  const bg = shift(t.a, pale ? '#ffffff' : NIGHT, c => contrast(text, c) >= 5.8).colour;
  const surface = mix(text, bg, .08), symbol = mix(text, bg, .1);
  const reads = (c: string) => [bg, surface, symbol].every(under => contrast(c, under) >= 4.5);
  const muted = shift(mix(text, bg, .72), text, reads).colour;
  const accent = [t.b, t.glow].map(c => shift(c, pale ? '#000000' : '#ffffff', reads)).find(s => s.by < .45)?.colour ?? text;
  const onAccent = [bg, text, '#ffffff', '#000000'].find(c => contrast(c, accent) >= 4.5)!;
  // A black jacket needs a lit edge on a near-black ground; black hair needs an edge of the ground's colour in front of a near-black title.
  const rim = luminance(bg) < .02 ? accent : luminance(accent) < .02 ? bg : 'transparent';
  return { bg, surface, text, muted, accent, onAccent, symbol, rim };
}
/** The same colours as inline custom properties. The title takes the accent. */
export function selectVars(p: SelectColours): string {
  return `--es-bg:${p.bg};--es-surface:${p.surface};--es-text:${p.text};--es-muted:${p.muted};--es-accent:${p.accent};--es-on-accent:${p.onAccent};--es-rim:${p.rim};--es-title:${p.accent};--es-symbol:${p.symbol}`;
}
