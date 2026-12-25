// The lightbox: a photo flies out of its card, tilts with the pointer, and turns over to show its credit. It always shows the credit, which is how touch screens reach it.
// A gallery tab is one set to step through; the photos outside the gallery (hero, member row) are another.
export function bindLightbox() {
  const dlg = document.querySelector<HTMLDialogElement>('#lightbox'); if (!dlg) return;
  const $ = <T extends HTMLElement>(s: string) => dlg.querySelector<T>(s)!;
  const card = $('.big'), img = $<HTMLImageElement>('.big img'), credits = [...dlg.querySelectorAll<HTMLElement>('.from')], who = $('.who'), count = $('.count'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const views = [...document.querySelectorAll<HTMLElement>('.photo-card .view')]; let list: HTMLElement[] = [], at = 0;

  const show = (i: number, from = 0) => {
    at = (i + list.length) % list.length; const c = list[at], thumb = c.querySelector<HTMLImageElement>('img:not(.piece)')!;
    card.classList.remove('back'); dlg.dataset.member = c.dataset.member ?? ''; card.style.setProperty('--ar', String(thumb.naturalWidth / thumb.naturalHeight || Number(thumb.getAttribute('width')) / Number(thumb.getAttribute('height'))));
    img.src = thumb.currentSrc || thumb.src; img.alt = thumb.alt; const full = new Image(); full.referrerPolicy = 'no-referrer'; full.onload = () => { if (list[at] === c) img.src = full.src; }; full.src = c.dataset.full || ''; // the thumbnail stands in until the full file is here
    credits.forEach(e => e.replaceChildren(...[...c.querySelector('figcaption')!.childNodes].map(n => n.cloneNode(true)))); who.textContent = c.dataset.name ?? ''; count.textContent = `${at + 1} / ${list.length}`;
    if (from && !still) card.animate([{ transform: `translateX(${from * 60}vw) rotateY(${from * -70}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
  const open = (view: HTMLElement) => {
    const c = view.closest<HTMLElement>('.photo-card')!, tab = c.closest('.gallery');
    list = [...(tab ?? document).querySelectorAll<HTMLElement>('.photo-card')].filter(p => tab || !p.closest('.gallery')); show(list.indexOf(c));
    for (const b of [$('.prev'), $('.next-photo'), count]) b.hidden = list.length < 2; dlg.showModal();
    if (still) return; const a = view.getBoundingClientRect(), b = card.getBoundingClientRect();
    card.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width}) rotateY(-180deg)` }, { transform: 'none' }], { duration: 640, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
  const flip = () => { const back = card.classList.toggle('back'); $('.turn').setAttribute('aria-pressed', String(back)); };
  views.forEach(v => v.addEventListener('click', () => open(v)));
  card.addEventListener('click', e => { if (!(e.target as Element).closest('a')) flip(); });
  $('.turn').addEventListener('click', flip); $('.prev').addEventListener('click', () => show(at - 1, -1)); $('.next-photo').addEventListener('click', () => show(at + 1, 1));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(at - 1, -1); else if (e.key === 'ArrowRight') show(at + 1, 1); else if (e.key.toLowerCase() === 'f') flip(); });
  if (!still) dlg.addEventListener('pointermove', e => { card.style.setProperty('--ty', ((e.clientX / innerWidth - .5) * 26).toFixed(1) + 'deg'); card.style.setProperty('--tx', ((.5 - e.clientY / innerHeight) * 20).toFixed(1) + 'deg'); card.style.setProperty('--mx', (e.clientX / innerWidth * 100).toFixed(0) + '%'); });
}
