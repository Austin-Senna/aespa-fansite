// How each member's photos arrive. Karina strikes, Giselle eclipses, Winter locks and cuts, Ningning flutters.
type Name = 'karina' | 'giselle' | 'winter' | 'ningning';
interface Character { enter(host: HTMLElement, img: HTMLImageElement, delay: number): void }

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// A copy of the photo, cut to `clip`, laid exactly over it.
function piece(img: HTMLImageElement, clip: string): HTMLElement {
  const c = img.cloneNode() as HTMLImageElement; c.className = 'piece'; c.alt = ''; c.removeAttribute('onerror'); c.loading = 'eager';
  c.style.cssText = `left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${img.offsetWidth}px;height:${img.offsetHeight}px;clip-path:${clip}`;
  img.after(c); return c;
}
// Swaps the photo for its pieces until every animation has ended.
function cut(img: HTMLImageElement, clips: string[], move: (el: HTMLElement, i: number) => Animation) {
  if (img.dataset.cut || !img.complete || !img.naturalWidth) return;
  img.dataset.cut = '1'; const parts = clips.map(c => piece(img, c)), runs = parts.map(move); img.style.opacity = '0';
  void Promise.allSettled(runs.map(a => a.finished)).then(() => { img.style.opacity = ''; parts.forEach(p => p.remove()); delete img.dataset.cut; });
}
function mote(host: HTMLElement, name: string, x: number, y: number, frames: Keyframe[], ms: number, delay = 0) {
  const m = document.createElement('span'); m.className = `mote ${name}`; m.setAttribute('aria-hidden', 'true'); m.style.left = x + 'px'; m.style.top = y + 'px'; host.append(m);
  m.animate(frames, { duration: ms, delay, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }).finished.then(() => m.remove(), () => m.remove());
}
const strips = (n: number) => Array.from({ length: n }, (_, i) => `inset(0 ${100 - (i + 1) * 100 / n - .2}% 0 ${i * 100 / n - .2}%)`);
const halves = ['inset(0 49.9% 0 0)', 'inset(0 0 0 49.9%)'];
const ring = (host: HTMLElement, x: number, y: number, delay = 0) => [0, 110].forEach(d => mote(host, 'ring', x, y, [{ transform: 'translate(-50%,-50%) scale(.1)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(3.4)', opacity: 0 }], 620, delay + d));

const CHARACTERS: Record<Name, Character> = {
  karina: {
    enter(host, img, delay) {
      img.animate([{ transform: 'scale(2.3)', opacity: 0, filter: 'blur(8px)' }, { transform: 'scale(.93)', opacity: 1, filter: 'blur(0)', offset: .5 }, { transform: 'scale(1.05) rotate(.7deg)', offset: .7 }, { transform: 'scale(.99) rotate(-.4deg)', offset: .85 }, { transform: 'none' }], { duration: 520, delay, easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'backwards' });
      ring(host, host.clientWidth / 2, host.clientHeight * .45, delay + 250);
    },
  },
  giselle: {
    enter(host, img, delay) {
      img.animate([{ filter: 'grayscale(1) brightness(.5)', transform: 'scale(1.12)' }, { filter: 'grayscale(0) brightness(1)', transform: 'none' }], { duration: 1500, delay, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' });
      mote(host, 'moon', host.clientWidth / 2, host.clientHeight / 2, [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(75%,-85%)' }], 1500, delay);
    },
  },
  winter: {
    enter(host, img, delay) {
      cut(img, strips(6), (el, i) => el.animate([{ transform: `translateY(${i % 2 ? 104 : -104}%)` }, { transform: 'none' }], { duration: 430, delay: delay + [0, 3, 1, 4, 2, 5][i] * 65, easing: 'cubic-bezier(.8,0,.05,1)', fill: 'both' }));
      mote(host, 'edge', 0, host.clientHeight / 2, [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 0 }], 420, delay + 720);
    },
  },
  ningning: {
    enter(host, img, delay) {
      cut(img, halves, (el, i) => { const s = i ? 1 : -1, q = (d: number) => `perspective(900px) rotateY(${d * s}deg)`; return el.animate([{ transform: q(96), opacity: 0 }, { transform: q(20), opacity: 1, offset: .35 }, { transform: q(58), offset: .55 }, { transform: q(-6), offset: .8 }, { transform: q(0) }], { duration: 1050, delay, easing: 'ease-in-out', fill: 'both' }); });
      const x = host.clientWidth / 2, y = host.clientHeight * .6;
      for (let i = 0; i < 6; i++) { const a = -Math.PI * (.12 + i / 6 * .8), r = 90 + i % 3 * 46; mote(host, 'fly', x, y, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `translate(${Math.cos(a) * r * .5 - 20}px,${Math.sin(a) * r * .5}px) rotate(${i % 2 ? 24 : -24}deg)`, offset: .5 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - 30}px) rotate(${i % 2 ? -14 : 14}deg)`, opacity: 0 }], 1500, i * 70); }
    },
  },
};
const characterOf = (el: Element | null): Character | undefined => CHARACTERS[(el?.closest<HTMLElement>('[data-member]')?.dataset.member ?? '') as Name];
const hostOf = (el: HTMLElement) => (el.matches('button,.frame') ? el : el.querySelector<HTMLElement>('.frame') ?? el);

export function enter(els: HTMLElement[]) {
  if (reduced()) return;
  els.forEach((el, i) => { const host = hostOf(el), img = host.querySelector<HTMLImageElement>('img:not(.piece)'), who = characterOf(el); if (!img || !who) return;
    const go = () => { who.enter(host, img, i * 90); img.classList.remove('wait'); }; if (img.complete) go(); else { img.addEventListener('load', go, { once: true }); img.addEventListener('error', () => img.classList.remove('wait'), { once: true }); } });
}

export function bindMembers() {
  if (reduced()) return;
  const all = [...document.querySelectorAll<HTMLElement>('main [data-member]')], seen = new IntersectionObserver(entries => { const now = entries.filter(e => e.isIntersecting).map(e => e.target as HTMLElement); now.forEach(e => seen.unobserve(e)); enter(now); }, { threshold: .06 });
  for (const el of all) {
    const host = hostOf(el), img = host.querySelector<HTMLImageElement>('img'), who = characterOf(el); if (!img || !who) continue;
    if (el.getBoundingClientRect().top > innerHeight) img.classList.add('wait');
    seen.observe(el);
  }
  document.addEventListener('astro:before-swap', () => seen.disconnect(), { once: true });
}
