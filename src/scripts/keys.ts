// Arrow keys. Home: left and right turn the era reel, down goes on to the select view. Era pages: down and up step through the sections, left and right change era.
import { navigate } from 'astro:transitions/client';
import { nextStop } from '@/lib/steps';

// Where arrows already mean something: fields, players, the lightbox, tab lists and the select view's own lists.
const OWN_KEYS = 'input,textarea,select,[contenteditable],video,audio,iframe,lite-youtube,dialog,[role=tablist],[data-era-select]';
const ARRIVES = 1400; // ms a smooth scroll gets; a second press before it lands steps on from where it is heading

export function bindKeys(scrollToY: (y: number) => void) {
  const reel = document.querySelector<HTMLElement>('.reel'), select = document.querySelector<HTMLElement>('[data-era-select]'), eras = document.querySelector<HTMLElement>('[data-prev-era]');
  if (!reel && !eras) return;
  const gone = new AbortController(), on = { signal: gone.signal };
  let heading = { y: 0, until: 0 };
  const go = (y: number) => { heading = { y, until: performance.now() + ARRIVES }; scrollToY(y); };
  for (const type of ['wheel', 'touchstart', 'pointerdown']) addEventListener(type, () => { heading.until = 0; }, { ...on, passive: true });

  const step = (dir: 1 | -1) => {
    const bar = (document.querySelector<HTMLElement>('.hud')?.offsetHeight ?? 0) + 12;
    const tops = [...document.querySelectorAll('main .hero,main .sheet .sec,main .next')].map(s => s.matches('.hero') ? 0 : s.getBoundingClientRect().top + scrollY - bar);
    const to = nextStop(tops, performance.now() < heading.until ? heading.y : scrollY, dir, document.documentElement.scrollHeight - innerHeight);
    return to === null ? undefined : () => go(to);
  };
  const turn = (d: number) => () => reel!.querySelector<HTMLElement>(`[data-step="${d}"]`)!.click();
  const jump = (to: 'first' | 'last') => () => reel!.dispatchEvent(new CustomEvent('reel:to', { detail: to }));

  function actionFor(key: string, at: Element | null): (() => void) | undefined {
    if (eras) switch (key) {
      case 'ArrowDown': return step(1);
      case 'ArrowUp': return step(-1);
      case 'ArrowLeft': return () => void navigate(eras.dataset.prevEra!);
      case 'ArrowRight': return () => void navigate(eras.dataset.nextEra!);
      default: return;
    }
    if (scrollY > innerHeight / 2) return; // the reel is no longer the section in view
    switch (key) {
      case 'ArrowLeft': return turn(-1);
      case 'ArrowRight': return turn(1);
      case 'Home': return jump('first');
      case 'End': return jump('last');
      case 'ArrowDown': return select ? () => { go(select.getBoundingClientRect().top + scrollY); select.focus({ preventScroll: true }); } : undefined; // focus goes along, so the select view's own arrows work on arrival
      case 'Enter': return at?.closest('a,button') ? undefined : () => reel!.querySelector<HTMLElement>('[data-centred]')?.click(); // a focused link or button keeps its own Enter
    }
  }
  document.addEventListener('keydown', e => {
    const at = e.target instanceof Element ? e.target : null;
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || at?.closest(OWN_KEYS) || document.querySelector('dialog[open]')) return;
    const act = actionFor(e.key, at); if (!act) return;
    e.preventDefault();
    const held = e.repeat && (eras ? !/Down|Up/.test(e.key) || performance.now() < heading.until : e.key === 'Enter'); // held down: the reel keeps turning, sections go one landing at a time, eras do not race past
    if (!held) act();
  }, on);
  document.addEventListener('astro:before-swap', () => gone.abort(), { once: true });
}
