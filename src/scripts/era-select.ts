// Behaviour of the era select view (src/components/EraSelect.astro). The photo is only ever moved as one flat card.
import gsap from 'gsap';
import type { SelectEra, SelectPhoto } from '@/lib/select-data';
import { fitTitle, parseSelect, type MemberSlug } from '@/lib/era-select';
import { selectVars } from '@/lib/era-theme';

interface Data { eras: SelectEra[]; members: { slug: MemberSlug; name: string; start: string; fallbackFace: SelectPhoto['face'] | null }[]; member: MemberSlug; era: string }
interface Moves { figureIn: gsap.TweenVars; figureOut: gsap.TweenVars; ease: string; duration: number; wipe: [string, string]; enterAt?: number; letters: gsap.TweenVars; stagger: gsap.StaggerVars; symbol: gsap.TweenVars }

const LEADING = .78; // matches .es-title line-height
const FIGURE_WAIT = 250; // ms the title and background wait for a photo that is still loading
const LOAD_LIMIT = 12000; // ms one address gets before the next one is tried
const DECODE_LIMIT = 300; // ms to decode ahead of showing; the browser decodes on its own after that
const pause = (ms: number) => new Promise<void>(done => setTimeout(done, ms));

function fetchImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise(done => {
    const img = new Image(), late = setTimeout(() => done(null), LOAD_LIMIT);
    const end = () => { clearTimeout(late); done(img.naturalWidth ? img : null); };
    img.referrerPolicy = 'no-referrer'; img.decoding = 'async'; img.onload = end; img.onerror = end; img.src = src;
  });
}
// The usual address twice, since a failure is mostly a dropped connection, then the original. Null when none of them loads.
async function fetchPhoto(photo: SelectPhoto): Promise<HTMLImageElement | null> {
  for (const [i, src] of [photo.src, photo.src, photo.original].entries()) {
    if (!src) continue;
    if (i === 1) await pause(400);
    const img = await fetchImage(src);
    if (img) { await Promise.race([img.decode().catch(() => {}), pause(DECODE_LIMIT)]); return img; }
  }
  return null;
}

// Each member has her own way on and off the stage. `dir` is 1 going forward, -1 going back.
const MOVES: Record<MemberSlug, (dir: number) => Moves> = {
  karina: dir => ({ // drives in from the side and leans into the stop
    figureIn: { xPercent: 70 * dir, rotation: 5 * dir }, figureOut: { xPercent: -70 * dir, rotation: 4 * dir }, ease: 'back.out(1.15)', duration: .8,
    wipe: dir > 0 ? ['inset(0% 0% 0% 100%)', 'inset(0% 0% 0% 0%)'] : ['inset(0% 100% 0% 0%)', 'inset(0% 0% 0% 0%)'],
    letters: { x: 260 * dir, skewX: -18 * dir, autoAlpha: 0 }, stagger: { each: .025, from: dir > 0 ? 'start' : 'end' }, symbol: { xPercent: 45 * dir, autoAlpha: 0 } }),
  giselle: dir => ({ // turns to face you, like a card on a spindle
    figureIn: { rotationY: 92 * dir }, figureOut: { rotationY: -92 * dir }, ease: 'power3.out', duration: .8, enterAt: .38, // the leaving card is edge-on by then
    wipe: ['inset(0% 50% 0% 50%)', 'inset(0% 0% 0% 0%)'],
    letters: { rotationY: 90 * dir, autoAlpha: 0 }, stagger: { each: .035, from: 'center' }, symbol: { rotation: -70 * dir, transformOrigin: '50% 50%', autoAlpha: 0 } }),
  winter: () => ({ // rises through the floor
    figureIn: { yPercent: 105 }, figureOut: { yPercent: 105 }, ease: 'expo.out', duration: 1,
    wipe: ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)'],
    letters: { yPercent: 110, autoAlpha: 0 }, stagger: { each: .03, from: 'edges' }, symbol: { yPercent: 60, autoAlpha: 0 } }),
  ningning: () => ({ // lands from in front of the screen
    figureIn: { scale: 1.7, autoAlpha: 0 }, figureOut: { scale: .72, autoAlpha: 0 }, ease: 'expo.out', duration: .85,
    wipe: ['circle(0% at 50% 60%)', 'circle(125% at 50% 60%)'],
    letters: { scale: 0, autoAlpha: 0 }, stagger: { each: .03, from: 'random' }, symbol: { scale: .1, transformOrigin: '50% 50%', autoAlpha: 0 } }),
};

export function mountEraSelect() {
  const root = document.querySelector<HTMLElement>('[data-era-select]');
  if (!root || root.dataset.ready !== undefined) return;
  root.dataset.ready = '';
  const $ = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const data = JSON.parse($('[data-json]').textContent!) as Data;
  const { eras, members } = data;
  const bg = $('[data-bg]'), title = $('[data-title]'), figure = $('[data-figure]'), symbol = $<SVGElement>('[data-symbol]');
  const eraList = $('[data-eras]');
  const eraButtons = Array.from(root.querySelectorAll<HTMLElement>('[data-era]'));
  const memberButtons = Array.from(root.querySelectorAll<HTMLElement>('[data-member-pick]'));
  const topBar = document.querySelector<HTMLElement>('.hud');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const listeners = new AbortController();
  const on = { signal: listeners.signal };

  const eraAt = (slug: string) => eras.find(e => e.slug === slug)!;
  const memberAt = (slug: MemberSlug) => members.find(m => m.slug === slug)!;
  const asked = parseSelect(location.search, eras.map(e => e.slug));
  const firstMember = asked.member ?? data.member;
  let state = { member: firstMember, era: asked.era ?? memberAt(firstMember).start };
  let timeline: gsap.core.Timeline | null = null;
  let entrance: gsap.core.Animation | null = null; // the figure's own change, apart from the timeline because its photo may arrive late
  let turn = 0; // identifies the latest change, so a slow photo never lands on a newer state

  const photoOf = (s = state) => eraAt(s.era).photos[s.member];

  // Photos already asked for, so a neighbour is in the cache before it is chosen. A failure is forgotten, so choosing it again tries again.
  const loaded = new Map<string, Promise<HTMLImageElement | null>>();
  function load(photo: SelectPhoto): Promise<HTMLImageElement | null> {
    let p = loaded.get(photo.src);
    if (!p) { p = fetchPhoto(photo); loaded.set(photo.src, p); void p.then(img => { if (!img) loaded.delete(photo.src); }); }
    return p;
  }
  function preloadNeighbours() {
    const i = eras.findIndex(e => e.slug === state.era), n = eras.length;
    for (const j of [i + 1, i - 1 + n]) { const p = eras[j % n].photos[state.member]; if (p) load(p); }
    for (const m of members) { const p = eras[i].photos[m.slug]; if (p) load(p); }
  }

  let fittedTo = ''; // the box the title was last fitted to
  const boxSize = () => `${title.clientWidth}x${title.clientHeight}`;
  function fit(text: string): { size: number; lines: string[] } {
    const words = text.split(' ');
    const probe = document.createElement('span');
    probe.className = 'es-line'; probe.style.cssText = 'position:absolute;visibility:hidden;font-size:100px';
    title.append(probe);
    const width = (s: string) => { probe.textContent = s; return probe.getBoundingClientRect().width / 100; };
    const widths = words.map(width), space = Math.max(0, width('x\u00a0x') - width('xx'));
    probe.remove(); fittedTo = boxSize();
    const { size, lines } = fitTitle(widths, space, { width: title.clientWidth, height: title.clientHeight }, LEADING);
    return { size, lines: lines.map(line => line.map(i => words[i]).join(' ')) };
  }
  function setTitle(text: string) {
    const { size, lines } = fit(text);
    title.replaceChildren(...lines.map(line => {
      const el = document.createElement('span');
      el.className = 'es-line'; el.style.fontSize = `${size}px`;
      el.append(...Array.from(line, c => { const s = document.createElement('span'); s.className = 'es-char'; s.textContent = c; return s; }));
      return el;
    }));
    return Array.from(title.querySelectorAll('.es-char'));
  }
  // The typeface arrived or the box changed. Only the size changes unless the title now breaks elsewhere, so letters on the move keep moving.
  function refitTitle() {
    const text = eraAt(state.era).title, { size, lines } = fit(text), rows = Array.from(title.querySelectorAll<HTMLElement>('.es-line'));
    if (rows.length === lines.length && rows.every((r, i) => r.textContent === lines[i])) rows.forEach(r => { r.style.fontSize = `${size}px`; });
    else { timeline?.progress(1); setTitle(text); }
  }

  function makeCard(photo: SelectPhoto | null, img: HTMLImageElement | null, alt: string) {
    const card = document.createElement('div');
    if (!photo || !img) { card.className = 'es-card is-missing'; card.append(Object.assign(document.createElement('p'), { textContent: photo ? 'Photo unavailable' : 'No photo' })); return card; }
    card.className = `es-card is-${photo.kind}${photo.cutBottom ? ' is-cut' : ''}`;
    const copy = img.cloneNode() as HTMLImageElement;
    copy.alt = alt;
    if (photo.width && photo.height) { copy.width = photo.width; copy.height = photo.height; }
    if (photo.stand) copy.style.cssText = photo.stand; else if (photo.focus) copy.style.objectPosition = photo.focus;
    const credit = document.createElement('a');
    credit.className = 'es-credit'; credit.textContent = photo.credit; credit.target = '_blank'; credit.rel = 'noopener';
    if (photo.pageUrl) credit.href = photo.pageUrl;
    card.append(copy, credit);
    return card;
  }

  // Everything that must be right at once, whatever the motion is doing: labels, marks, links, URL.
  function syncControls() {
    const era = eraAt(state.era), member = memberAt(state.member);
    for (const b of eraButtons) {
      const e = eraAt(b.dataset.era!), chosen = e === era, has = e.photos[state.member]?.kind ?? 'none';
      b.setAttribute('aria-selected', String(chosen)); b.tabIndex = chosen ? 0 : -1; b.dataset.has = has;
      const note = has === 'cutout' ? '' : has === 'portrait' ? 'Framed photo' : 'No photo';
      b.title = note && `${note} of ${member.name}`;
      b.setAttribute('aria-label', [e.title, e.year, note].filter(Boolean).join(', '));
      if (chosen) eraList.scrollTo({ left: b.offsetLeft - (eraList.clientWidth - b.offsetWidth) / 2, top: b.offsetTop - (eraList.clientHeight - b.offsetHeight) / 2, behavior: reduced ? 'auto' : 'smooth' });
    }
    for (const b of memberButtons) {
      const slug = b.dataset.memberPick as MemberSlug, chosen = slug === state.member;
      b.setAttribute('aria-checked', String(chosen)); b.tabIndex = chosen ? 0 : -1;
      const face = era.photos[slug]?.face ?? memberAt(slug).fallbackFace, img = b.querySelector<HTMLImageElement>('[data-face]')!;
      if (face && img.getAttribute('src') !== face.src) { img.hidden = false; img.src = face.src; img.style.cssText = face.crop; }
    }
    markTopBar();
    $('[data-panel-title]').textContent = era.title;
    $('[data-panel-date]').textContent = era.dateText;
    $<HTMLAnchorElement>('[data-open]').href = era.href;
    $('[data-open]').setAttribute('aria-label', `Open era: ${era.title}`);
  }

  let coversTopBar = false, inView = false;
  function paint() {
    root!.style.cssText = selectVars(eraAt(state.era).colours);
    root!.dataset.who = state.member;
    paintTopBar();
  }
  // The top bar rings the member on show, and only while the view is on show itself.
  function markTopBar() { document.querySelectorAll('[data-select-member]').forEach(a => inView && a.getAttribute('data-select-member') === state.member ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
  function paintTopBar() {
    const t = eraAt(state.era).colours;
    for (const [k, v] of [['--ink', t.text], ['--ink-dim', t.muted], ['--line', `color-mix(in oklab,${t.text} 30%,transparent)`], ['--paper', t.bg]]) coversTopBar ? topBar?.style.setProperty(k, v) : topBar?.style.removeProperty(k);
  }

  // One card leaves as the next comes on. The figure is never empty: the old card stays until this is called with its replacement.
  function swapCard(card: HTMLElement, move: Moves) {
    const leaving = Array.from(figure.children), clear = () => leaving.forEach(c => c.remove());
    const tl = entrance = gsap.timeline();
    figure.append(card);
    if (reduced) { tl.to(leaving, { autoAlpha: 0, duration: .3, ease: 'none', onComplete: clear }, 0).from(card, { autoAlpha: 0, duration: .3, ease: 'none' }, 0); return; }
    card.style.visibility = 'hidden'; // unseen until its cue, or its starting pose would show
    const at = move.enterAt ?? .22;
    tl.to(leaving, { ...move.figureOut, transformOrigin: '50% 100%', duration: .4, ease: 'power2.in', onComplete: clear }, 0)
      .set(card, { visibility: 'visible' }, at).from(card, { ...move.figureIn, transformOrigin: '50% 100%', duration: move.duration, ease: move.ease }, at);
  }

  async function render(dir: number, first = false) {
    const mine = ++turn, era = eraAt(state.era), photo = photoOf(), before = root!.style.getPropertyValue('--es-bg');
    const stale = () => mine !== turn || listeners.signal.aborted;
    // The page arrives with one figure already in it. When that is the one asked for it stays; it is replaced only if its file fails.
    const kept = first && state.member === data.member && state.era === data.era ? figure.querySelector<HTMLElement>('.es-card') : null;
    syncControls();
    const loading = photo && !kept ? load(photo) : Promise.resolve(null);
    if (!first) await Promise.race([loading, pause(FIGURE_WAIT)]);
    if (stale()) return;

    timeline?.progress(1); entrance?.progress(1); // a new choice finishes the last change instead of queueing behind it
    const move = MOVES[state.member](dir), alt = `${memberAt(state.member).name}, ${era.title}`;
    const tl = timeline = gsap.timeline();

    // The old background stays as a sheet underneath while the new one wipes over it.
    const sheet = bg.cloneNode() as HTMLElement;
    sheet.style.background = before; bg.before(sheet);
    paint();
    const letters = setTitle(era.title);
    if (reduced) {
      tl.from(bg, { autoAlpha: 0, duration: .3, ease: 'none' }, 0).from([title, symbol], { autoAlpha: 0, duration: .3, ease: 'none' }, 0);
    } else {
      if (!first) tl.fromTo(bg, { clipPath: move.wipe[0] }, { clipPath: move.wipe[1], duration: .75, ease: 'power3.inOut', clearProps: 'clipPath' }, 0);
      tl.from(symbol, { ...move.symbol, duration: .9, ease: 'power3.out' }, .1)
        .from(letters, { ...move.letters, duration: .6, ease: 'power3.out', stagger: move.stagger }, .12);
    }
    tl.add(() => sheet.remove());

    if (kept && photo) {
      if (!reduced) entrance = gsap.from(kept, { ...move.figureIn, transformOrigin: '50% 100%', duration: move.duration, ease: move.ease });
      const img = kept.querySelector('img')!, replace = async () => { const next = await load(photo); if (!stale()) { entrance?.progress(1); swapCard(makeCard(photo, next, alt), move); } };
      if (img.complete && !img.naturalWidth) void replace(); else img.addEventListener('error', replace, { ...on, once: true });
    } else {
      const img = await loading;
      if (stale()) return;
      swapCard(makeCard(photo, img, alt), move);
    }
    if (near) preloadNeighbours();
  }

  function choose(next: Partial<typeof state>, focus = true) {
    const to = { ...state, ...next };
    const from = eras.findIndex(e => e.slug === state.era), i = eras.findIndex(e => e.slug === to.era);
    if (to.era === state.era && to.member === state.member) return;
    const delta = i - from || members.findIndex(m => m.slug === to.member) - members.findIndex(m => m.slug === state.member);
    const dir = Math.abs(delta) === eras.length - 1 ? -Math.sign(delta) : Math.sign(delta); // wrapping round still reads as one step
    state = to;
    const url = new URL(location.href);
    url.searchParams.set('member', state.member); url.searchParams.set('era', state.era);
    history.replaceState(history.state, '', url); // keep the router's own state object
    $('[data-live]').textContent = `${memberAt(state.member).name}, ${eraAt(state.era).title}, ${eraAt(state.era).dateText}`;
    const active = document.activeElement;
    render(dir);
    if (focus && active instanceof HTMLElement && root!.contains(active)) { // roving focus stays inside the group it is in
      if (active.dataset.era) eraButtons.find(b => b.dataset.era === state.era)!.focus({ preventScroll: true });
      else if (active.dataset.memberPick) memberButtons.find(b => b.dataset.memberPick === state.member)!.focus({ preventScroll: true });
      else if (figure.contains(active)) root!.focus({ preventScroll: true }); // the credit link leaves with its photo
    }
  }
  const stepEra = (d: number) => choose({ era: eras[(eras.findIndex(e => e.slug === state.era) + d + eras.length) % eras.length].slug });
  const stepMember = (d: number) => choose({ member: members[(members.findIndex(m => m.slug === state.member) + d + members.length) % members.length].slug });

  // Touch screens have no hover: there a tap on the photo shows its credit, and another hides it.
  if (matchMedia('(hover: none)').matches) figure.addEventListener('click', e => { if (e.target instanceof HTMLImageElement) e.target.closest('.es-card')?.classList.toggle('is-asked'); }, on);

  root.addEventListener('click', e => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b) return;
    b.focus({ preventScroll: true }); // Safari does not focus a clicked button, and the arrow keys need focus here
    if (b.dataset.era) choose({ era: b.dataset.era });
    else if (b.dataset.memberPick) choose({ member: b.dataset.memberPick as MemberSlug });
    else if (b.dataset.step) stepEra(Number(b.dataset.step));
  }, on);
  root.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const at = e.target as Element;
    if (at !== root && !eraList.contains(at) && !at.closest('[role=radiogroup]')) return; // links and buttons beside the lists keep the page's own keys
    const act: Record<string, () => void> = { ArrowDown: () => stepEra(1), ArrowUp: () => stepEra(-1), ArrowRight: () => stepMember(1), ArrowLeft: () => stepMember(-1), Home: () => choose({ era: eras[0].slug }), End: () => choose({ era: eras[eras.length - 1].slug }) };
    if (!act[e.key]) return;
    e.preventDefault(); act[e.key]();
  }, on);
  // Faces that fail to load leave the member's name on its own.
  memberButtons.forEach(b => { const img = b.querySelector<HTMLImageElement>('[data-face]')!; img.addEventListener('error', () => { img.hidden = true; }, on); });

  // Member links elsewhere on this page (the top bar) change the view in place. Capture runs before the page router.
  document.addEventListener('click', e => {
    const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[data-select-member]');
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    root.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    root.focus({ preventScroll: true });
    choose({ member: a.dataset.selectMember as MemberSlug });
  }, { ...on, capture: true });

  // The fixed top bar takes this view's colours while the view is behind it.
  const watcher = new IntersectionObserver(([entry]) => { coversTopBar = entry.isIntersecting; paintTopBar(); }, { rootMargin: '0px 0px -94% 0px' });
  watcher.observe(root);
  const presence = new IntersectionObserver(([entry]) => { inView = entry.intersectionRatio >= .5; markTopBar(); }, { threshold: .5 });
  presence.observe(root);

  // Pointer: the figure leans a little as one card, the title and symbol drift the other way.
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    gsap.set(figure, { transformPerspective: 1400, transformOrigin: '50% 100%' });
    const q = (el: Element, prop: string) => gsap.quickTo(el, prop, { duration: .7, ease: 'power3.out' });
    const lean = { ry: q(figure, 'rotationY'), rx: q(figure, 'rotationX'), x: q(figure, 'x'), tx: q(title, 'x'), ty: q(title, 'y') };
    root.addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      lean.ry(x * 7); lean.rx(-y * 2.5); lean.x(x * 28); lean.tx(-x * 44); lean.ty(-y * 14);
    }, on);
    root.addEventListener('pointerleave', () => Object.values(lean).forEach(set => set(0)), on);
  }

  // The neighbours' photos are fetched once the view is close, not for every visitor to the first screen.
  let near = false;
  const approach = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { near = true; approach.disconnect(); preloadNeighbours(); } }, { rootMargin: '50% 0px' });
  approach.observe(root);

  void render(1, true);
  document.fonts.ready.then(() => { if (!listeners.signal.aborted) refitTitle(); });
  let settle = 0;
  const sizes = new ResizeObserver(() => { clearTimeout(settle); if (boxSize() !== fittedTo) settle = window.setTimeout(() => { if (!listeners.signal.aborted) refitTitle(); }, 120); }); // it also reports once on observe, when nothing has changed
  sizes.observe(title);
  // A link that names a member or an era means this view, which is the second screen. Going back keeps the scroll position the router restored.
  if ((asked.member || asked.era) && scrollY === 0) root.scrollIntoView({ behavior: 'instant' });

  document.addEventListener('astro:before-swap', () => { listeners.abort(); watcher.disconnect(); presence.disconnect(); approach.disconnect(); sizes.disconnect(); timeline?.kill(); entrance?.kill(); }, { once: true });
}
