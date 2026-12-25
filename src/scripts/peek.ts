// Lets the page background preview another era, and gives page changes the arriving era's own wipe.
import type { Palette } from './shader';

export const paletteOf = (d: DOMStringMap): Palette => ({ a: d.a!, b: d.b!, glow: d.glow!, mode: Number(d.mode) as Palette['mode'], pattern: Number(d.pattern) });

export function bindPeek() {
  const next = document.querySelector<HTMLElement>('.next[data-pattern]'); if (!next) return;
  const own = getComputedStyle(document.documentElement), v = (n: string) => own.getPropertyValue(n).trim(), root = document.documentElement.dataset;
  const mine: Palette = { a: v('--era-a'), b: v('--era-b'), glow: v('--era-glow'), mode: Number(root.mode) as Palette['mode'], pattern: Number(root.pattern) }; let on = false;
  const seen = new IntersectionObserver(([e]) => { const now = e.intersectionRatio > .35; if (now !== on) { on = now; window.__shader?.setPalette(on ? paletteOf(next.dataset) : mine, true); } }, { threshold: [0, .35, .6] });
  seen.observe(next); document.addEventListener('astro:before-swap', () => seen.disconnect(), { once: true });
}

let x = '50%', y = '50%';
document.addEventListener('click', e => { if (e.clientX || e.clientY) { x = e.clientX + 'px'; y = e.clientY + 'px'; } }, { capture: true });
document.addEventListener('astro:after-swap', () => { document.documentElement.style.setProperty('--from-x', x); document.documentElement.style.setProperty('--from-y', y); });
