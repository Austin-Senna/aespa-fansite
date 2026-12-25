# Arena c2: era page redesign

## What changed

**Page.** Order is hero, member row, photo cards, watch, listen and story, next era. At 1440 wide, Savage goes from 14,582px tall to 5,038px; at 390 wide, from 19,304px to 5,425px.

- **Reading surface.** Everything between the hero and "Next era" sits on a surface tinted with the era colour, 91% opaque. The background runs at full strength in the hero and at the end, and as a faint trace behind text and photos. Previously body text sat directly on the chrome highlights.
- **HUD.** One opaque 52px bar. Photos pass under it. The scroll meter moved from the right edge to the bar's bottom line. Member links now also show on mobile.
- **Member row.** One frame around four 2:3 portraits with 3px gaps, so it reads as one object. Names and credits sit below. Each portrait opens that member's tab.
- **Gallery.** At most 8 photos per member and 6 for the group (`LIMIT` in `Photocards.astro`; harmless once the data is smaller). `src/lib/rows.ts` splits photos into rows of equal height at their own proportions, so wide group shots are not cropped. Below 700px it becomes two columns: portraits crop to 3:4, wide photos span both. Tabs without photos are not rendered. Credits moved below the photos.
- **Watch.** A normal section: the MV large, four videos beside it, the rest behind a native "7 more videos" disclosure. The pinned rail is gone.
- **Listen and Story** sit side by side on desktop. The two filler lines under Watch and Listen are gone.

**Era identity.** Each era has a `look` in `src/data/eras.ts`, drawn from the lists in `src/data/looks.ts`:

| Setting | Options | Why |
| --- | --- | --- |
| `pattern` | 16 shader fields | Fills the screen, so it carries the most difference. |
| `face` | 18 typefaces | Sets the title and all section headings. One line of data each. |
| `hero` | split, flip, banner, center | Changes the silhouette of the first screen. CSS grid only. |
| `frame` | 10 photo frames | Carries the era down the page. Also sets the section rule and the page-change wipe. |
| `fill` | chrome, foil, ink, pop, split | Lettering treatment. Chrome on pale palettes was unreadable. |

The 12 main eras share no typeface and no pattern (tested). Round 2 rewrote every era's colours, concept line and look from the `signatures` and `featuredNote` fields of the image audit. Dreams Come True is now a lavender greenhouse, not "retro 90s, gold on navy".

`arena-shots/eras/greyscale-sheet.jpg` shows ten eras without colour.

Only the current era's typeface is requested, on top of the four families the site already loaded. Titles are sized in CSS from a measured character width, so they fit without script.

## No matched member set

The content schema has a new optional field, `featured.matched` (default `true`). **The audit must write `false` when an era has no matched set.** The page then leaves the row out and goes from hero to gallery, whose tabs already name the four members. The row is also left out if any portrait is missing, and removed if one fails to load. Until the audit runs, every era defaults to `true`, so the current mismatched portraits still show.

## Rejected

- **Uniform 3:4 gallery grid.** Tidier, but it cuts members out of wide group photos.
- **Horizontal scroll strip for videos.** Hides most of them and repeats the complaint in a smaller form.
- **HUD that hides on scroll.** More script and state than an opaque bar.
- **Names or a group photo in place of a missing member set.** The names duplicate the tabs, the photo duplicates the hero.
- **Full-bleed hero photo.** The hero photos are portrait; a landscape crop loses faces.
- **One hand-built page per era.** Seventeen pages to maintain.

## Checks

- Browser: member row to tab jump, arrow and End keys on tabs, lightbox open and Escape, video disclosure, client-side navigation to the next era, home and member pages. No page errors.
- Tops of all 17 eras at 1440x900 and 390x844, six at tablet sizes: no sideways overflow.
- Reduced motion: the Girls background is still.
- A throwaway copy with `matched: false`, three photos per tab, two videos, no videos, and an empty group tab: all laid out correctly.

## Left undone

- Photo choice is the audit's job. Some current photos are wrong for their era, and the ATTITUDE hero is a sideways image.
- On a 390x844 phone the hero runs slightly past one screen for Better Things, Dirty Work, My World and Forever.
- `savage-1440-full.jpg` is stitched from viewport captures because the background is fixed to the viewport; faint seams come from its motion.

## Round 2: set pieces, member motion, interface

### One set piece per era

Each is one file in `src/stage/pieces/`, built in code with three.js. The canvas lies over the hero and its units match the page layout, so objects pass behind and in front of the photo. "Scroll" below means the normal scroll out of the hero; nothing is pinned.

| Era | Set piece | Scroll and pointer |
| --- | --- | --- |
| Black Mamba | An iridescent black snake coiled round the photo in a garden of neon stalks | The head watches the pointer; scrolling tightens the coil |
| Forever | A snow globe with a lit cabin and pines | Moving the pointer or the page shakes up the snow |
| Next Level | A chrome motorcycle in front of a burning gold ring | Scrolling rides it out at the reader |
| Savage | A thorned chrome headpiece worn by the photo | The spikes grow; it turns with the pointer |
| Dreams Come True | A lavender greenhouse with hanging crystal beads | Scrolling walks forward under the arches |
| Girls | A lit blade driven into black volcanic rock | Rocks lift off, and scatter from the pointer |
| MY WORLD | A wall of yellow lockers with something in each one | Doors open under the pointer; scrolling flings them all |
| Better Things | Liquid chrome bubbles that merge and part | They gather under the pointer |
| Drama | A night city with the photo standing over it as the giant | A helicopter searchlight follows the pointer; the city rises |
| Armageddon | Seven chrome ellipses turning round the photo on a lit platform | Scrolling locks them into the album emblem |
| Whiplash | A chrome DJ deck with turning records and level meters | Moving across a record scratches it |
| Dirty Work | Burnt orange fur grown round the photo | It parts under the pointer and puffs up |
| Rich Man | Six strings and a giant pick over the four teaser colours | Crossing a string plucks it |
| ATTITUDE | Bullet holes with chrome petals | Clicking the hero fires another, and so does scrolling |
| LEMONADE | A yellow car nose-down in the page, slime off the top bar and the photo | More slime runs |
| KISS N TELL | A red salon chair and a hair dryer blowing hearts | The dryer aims at the pointer; the chair spins |
| Winter solo | A lasso round the photo and a black hat on its corner | Scrolling pulls the rope tight |

`arena-shots/motion/<slug>-1..3.jpg` has three scroll positions for all 17.

### Four member characters

The same behaviour runs in the member row, the gallery tabs and the member pages (`src/scripts/members.ts`), with a matching animated mark in the HUD, tabs and lightbox (`Mark.astro`) and a 3D emblem on the member page. See `arena-shots/motion/members.jpg`.

| Member | Enters | Hover | Mark and emblem |
| --- | --- | --- | --- |
| Karina, Rocket Puncher | Slams in and overshoots | Recoils from the pointer with shock rings | Beating heart |
| Giselle, Xenoglossy | Uncovered by an eclipse, grey to colour | A moon crosses; letters from several scripts drift out; tilts the opposite way | Turning crescent; an eclipse on the member page |
| Winter, Armamenter | Six strips lock into place | A blade cuts the photo in two and it reseals; tilts in steps | Star of ice blades |
| Ningning, e.D Hacker | Two halves open like wings | The photo flaps and butterflies leave it | Butterfly |

### Interface

- **Home timeline.** A curved reel instead of a pinned rail. The era in the middle dresses the whole page: background, colours, and its title in its own typeface, loading only that title's letters. It opens on a random era. Swipe, scroll, Tab, or the Earlier and Later buttons.
- **Page changes.** Each era opens with a wipe that belongs to its frame: shutter, blade cut, doors, pixel steps, crack, or an iris from the click.
- **Next era.** Scrolling to it turns the page background into the next era's before you click.
- **HUD.** Swatches swell under the pointer and show the era name.
- **Lightbox.** The photo flies out of its card and tilts. Click it, press F or use "Turn over" to see the back, with the member's mark, era and credit. Arrow keys go to the next photo. The credit also stays below the photo.
- **Videos.** Angled like a bank of monitors; the one in use turns to face you.

### Tried and dropped

- **Everything beside the photo on phones.** Objects landed on faces. Eight eras (`shelf` or `headroom` in the look) and the member pages now open a strip above the photo.
- **Loose Armageddon rings at full tilt.** They crossed the face; they now stay mostly behind the photo.
- **Turning the reel cards themselves.** Moving a scroll-snap box while scrolling stopped smooth scrolling dead. An inner element turns instead.
- **Opening the reel on the newest era.** Half the screen was empty.
- **Keeping the background canvas in its own transition layer.** It covered the wipes.
- **Downloaded models or textures.** None used. Every shape and texture is drawn in code.

### Performance and fallbacks

three.js is a separate file loaded only on era and member pages: 602 KB, 150 KB gzipped. Each set piece adds a few KB on top.

- 60fps in the hero on all 17 eras and the Ningning page at 1440x900. The six heaviest also hold 60fps at Retina density, drawn at 1.5x, with no resolution drop. Measured in headless Chromium on this Mac's GPU. With other heavy jobs on the machine, before the resolution step-down existed, the slowest fell to 31fps (Girls).

- When frames run late, both canvases lower their resolution in steps.
- The 3D layer stops drawing when the hero is off screen, and both canvases stop when the tab is hidden (checked by counting draw calls). Six page changes in a row leave no extra canvases.
- Phones get fewer pieces and simpler geometry.
- Without WebGL the page keeps its layout, photos, typeface and a CSS gradient.
- With reduced motion each set piece is one still frame, and photos appear without effects. Two captures 1.5s apart are identical on the three eras checked.

### Limits

- **Not run on a real phone.** The phone layout was checked in an emulated 390x844 window on this Mac.
- The objects are stylised. The motorcycle and the car are recognisable shapes, not models of the real props.
- Audio is not used. The DJ deck and strings make no sound.
- The snake, fur and Armageddon rings cross the edges of the photo by design. The full photo is in the lightbox only if it is also in the gallery.
- `three` and `@types/three` are new dependencies. `npm install` dropped two optional entries (`@emnapi/core`, `@emnapi/runtime`) from the lockfile; they are restored, because `npm ci` on Linux needs them.

## Output

`npm run build`

```
18:45:38 [build] 23 page(s) built in 2.59s
18:45:38 [build] Complete!
```

`npm test` (8 new tests across both rounds, none removed or weakened)

```
ℹ tests 27
ℹ suites 0
ℹ pass 27
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 244.230083
```
