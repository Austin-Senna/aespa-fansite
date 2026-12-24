# Arena c2: era page redesign

## What changed

**Page.** Order is hero, member row, photo cards, watch, listen and story, next era. At 1440 wide, Savage goes from 14,582px tall to 4,894px; at 390 wide, from 19,304px to 5,228px.

- **Reading surface.** Everything between the hero and "Next era" sits on a surface tinted with the era colour, 91% opaque. The background runs at full strength in the hero and at the end, and as a faint trace behind text and photos. Previously body text sat directly on the chrome highlights.
- **HUD.** One opaque 52px bar. Photos pass under it. The scroll meter moved from the right edge to the bar's bottom line. Member links now also show on mobile.
- **Member row.** One frame around four 2:3 portraits with 3px gaps, so it reads as one object. Names and credits sit below. Each portrait opens that member's tab.
- **Gallery.** At most 8 photos per member and 6 for the group (`LIMIT` in `Photocards.astro`; harmless once the data is smaller). `src/lib/rows.ts` splits photos into rows of equal height at their own proportions, so wide group shots are not cropped. Below 700px it becomes two columns: portraits crop to 3:4, wide photos span both. Tabs without photos are not rendered. Credits moved below the photos.
- **Watch.** A normal section: the MV large, four videos beside it, the rest behind a native "7 more videos" disclosure. The pinned rail is gone. The home timeline still pins.
- **Listen and Story** sit side by side on desktop. The two filler lines under Watch and Listen are gone.

**Era identity.** Each era has a `look` in `src/data/eras.ts` with five settings, drawn from the lists in `src/data/looks.ts`:

| Setting | Options | Why |
| --- | --- | --- |
| `pattern` | 12 shader fields | Fills the screen, so it carries the most difference. About five lines of GLSL each. |
| `face` | 18 typefaces | Sets the title and all section headings. One line of data each. |
| `hero` | split, flip, banner, center | Changes the silhouette of the first screen. CSS grid only. |
| `frame` | 10 photo frames | Carries the era down the page. Also sets the section rule, so dividers need no setting of their own. |
| `fill` | chrome, foil, ink, pop, split | Lettering treatment. Chrome on pale palettes was unreadable. |

The 12 main eras share no typeface and no pattern (tested). The five smaller releases reuse patterns with their own typeface. Examples: Black Mamba has scales, Next Level dunes, Girls a slipping pixel mosaic, Drama stage cloth and film frames, Armageddon orbit lines like its album emblem, Whiplash a runway, Dirty Work tread plate. Savage keeps the liquid chrome. These are my reading of each concept; the owner may want to swap some, which is a one-word edit.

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
- About 60fps on eight eras, on this Mac's GPU only. Not measured on a phone.
- A throwaway copy with `matched: false`, three photos per tab, two videos, no videos, and an empty group tab: all laid out correctly.

## Left undone

- Photo choice is the audit's job. Some current photos are wrong for their era, and the ATTITUDE hero is a sideways image.
- On a 390x844 phone the hero runs slightly past one screen for Better Things, Dirty Work, My World and Forever.
- The home timeline cards do not use era typefaces, because that would load twelve fonts. Hovering a card does switch the background pattern.
- `savage-1440-full.jpg` is stitched from viewport captures because the background is fixed to the viewport; faint seams come from its motion.

## Output

`npm run build`

```
17:07:41 [build] ✓ Completed in 4.99s.
17:07:41 [build] 23 page(s) built in 13.88s
17:07:41 [build] Complete!
```

`npm test` (7 new tests, none changed)

```
ℹ tests 26
ℹ suites 0
ℹ pass 26
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 530.930917
```
