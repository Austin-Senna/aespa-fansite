// Bends the home reel round the reader and dresses the page as whichever era is in the middle.
import { paletteOf } from './peek';

export function bindReel() {
  const reel = document.querySelector<HTMLElement>('.reel'); if (!reel) return;
  const track = reel.querySelector<HTMLElement>('.track')!, now = reel.querySelector<HTMLElement>('.now')!, eras = [...track.querySelectorAll<HTMLElement>('.era')], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = -1, queued = false, aim = { i: 0, until: 0 }; // aim: the era a step is on its way to, so quick presses add up
  const centre = (e: HTMLElement) => e.offsetLeft + e.offsetWidth / 2 - track.clientWidth / 2;
  const go = (to: number) => { const i = Math.max(0, Math.min(eras.length - 1, to)); aim = { i, until: performance.now() + 700 }; track.scrollTo({ left: centre(eras[i]), behavior: still ? 'auto' : 'smooth' }); if (track.contains(document.activeElement) && document.activeElement !== eras[i]) eras[i].focus({ preventScroll: true }); };
  const step = (d: number) => go((performance.now() < aim.until ? aim.i : current) + d);
  const dress = async (i: number) => {
    current = i; const e = eras[i], d = e.dataset; eras.forEach(x => x.toggleAttribute('data-centred', x === e));
    if (d.font && !document.querySelector(`link[href="${CSS.escape(d.font)}"]`)) await new Promise(done => { const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: d.font }); l.onload = l.onerror = done; document.head.append(l); });
    if (current !== i) return;
    const root = document.documentElement; for (const pair of d.skin!.split(/;(?=--)/)) { const k = pair.indexOf(':'); root.style.setProperty(pair.slice(0, k), pair.slice(k + 1)); }
    root.dataset.fill = d.fill; window.__shader?.setPalette(paletteOf(d), true);
    now.textContent = d.title!; now.style.setProperty('--chars', String(d.title!.length));
    if (!still) now.animate([{ transform: 'perspective(900px) rotateX(-80deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
  const bend = () => {
    queued = false; const mid = track.scrollLeft + track.clientWidth / 2; let near = 0, least = Infinity;
    eras.forEach((e, i) => { const s = (e.offsetLeft + e.offsetWidth / 2 - mid) / e.offsetWidth, d = Math.abs(s); if (d < least) { least = d; near = i; } e.style.setProperty('--s', Math.max(-1.6, Math.min(1.6, s)).toFixed(3)); e.style.setProperty('--d', Math.min(3, d).toFixed(3)); });
    if (near !== current) void dress(near);
  };
  track.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(bend); } }, { passive: true });
  reel.querySelectorAll<HTMLElement>('[data-step]').forEach(b => b.addEventListener('click', () => step(Number(b.dataset.step))));
  reel.addEventListener('reel:to', e => go((e as CustomEvent<'first' | 'last'>).detail === 'first' ? 0 : eras.length - 1)); // Home and End, from src/scripts/keys.ts
  for (const type of ['wheel', 'pointerdown']) track.addEventListener(type, () => { aim.until = 0; }, { passive: true });
  eras.forEach((e, i) => e.addEventListener('focus', () => { if (e.matches(':focus-visible')) go(i); }));
  addEventListener('resize', bend); document.addEventListener('astro:before-swap', () => removeEventListener('resize', bend), { once: true });
  track.scrollLeft = centre(eras[1 + Math.floor(Math.random() * (eras.length - 2))]); bend(); // a different era greets each visit, never one at an end
}
