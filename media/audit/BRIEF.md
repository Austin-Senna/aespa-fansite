# Photo audit brief (one era per agent)

You are auditing the photos for ONE era of an aespa fansite at `/Users/austinsenna/work/winter-fansite`. Your era slug is given in your task. Do not edit any file except your own output file `media/audit/<slug>.json`. Do not run git commands that change state.

## Why

The site currently fills each era page from Pinterest search results with no visual check. The owner found, on the live site:

- photos from the wrong era (a Karina jumpsuit photo on a 2021 page that is really from a 2026 release),
- fan art (a digital illustration) and a fan-made merch poster (collage with big "AESPA KARINA" lettering) in the gallery,
- weak group pictures (radio-booth strips, tiny crops, awkward frames),
- a "members in this era" row of four portraits that do not match each other: one studio concept photo, one stage fancam, one from a different shoot. He wants the four to be an obvious matched set, because every comeback has official per-member teaser images from the same shoot.
- too many cards.

## Inputs

- `media/thumbs/audit/<slug>/index.json`: per member (`karina`, `giselle`, `winter`, `ningning`, `group`), a list of `{n, sheet, file, pinned, title, source, width, height}`.
- `media/thumbs/audit/<slug>/<member>-NN.jpg`: contact sheets, 5 columns by 4 rows, each cell labelled `n yyyy-mm` (the number from the index and the month the pin was saved).
- Full-size files at `media/raw/<file>`.
- `media/raw/manifest.json` has more text per image (`description`, `board`, `altText`, `credit`, `pageUrl`); the era entry also has `releaseDate`. `src/data/eras.ts` has the era's title, date and concept. Read the manifest with a script (it is large), never with the Read tool.
- The winter-solo era has only `winter` images. Skip the others there.

## Method

1. Learn what the era looked like. Use the era's release date and concept from `src/data/eras.ts`, then web search for the official teaser and concept photos of this release (per-member teaser images, the group teaser, MV styling, hair colours at that time). Write down the visual signatures you will match against: outfits, hair, set and background, colour grade.
2. Read EVERY contact sheet for the era. Do not sample. For each member note which cell numbers belong to which shoot.
3. Open the full-size file for every image you intend to keep or feature, and confirm it at full size (sheets hide watermarks, text overlays, low quality and odd crops).
4. Decide who is in a photo from its text (pin title, description, board, watermark, caption) and from styling that matches that member's known look in this era's official images. If the text names a different member or a different release than the folder it sits in, trust the text and reject or re-assign.

## Reject

- Wrong era: styling, hair or set that does not belong to this release, a pin date before the era's teasers began, or text naming another release or a later event. A pin saved long after the release proves nothing either way; judge by what the photo shows.
- Fan art, illustrations, AI images, edits, collages, wallpapers, merch mockups, posters with added lettering, memes, screenshots with interface chrome.
- Heavy fansite watermarks or text across the subject, borders, stickers.
- Low resolution, blur, upscaling artefacts, harsh crops.
- Near duplicates: keep the best one of a set.
- Group photos that are not a clean, well-composed shot of all four: radio strips, panoramas under roughly 2:1 where the faces are tiny, members cut off, partial line-ups.
- Brand campaigns, magazine shoots and airport photos that merely happened around that time. Era-accurate means it belongs to this release: its teasers and concept photos, its MV, its album jacket, its music-show stages, its showcase.

## Choose

- `featured`: one portrait per member (`karina`, `giselle`, `winter`, `ningning`) that form a matched set: the same official teaser batch or the same shoot, with the same set or background, the same styling world, similar framing (all half-body or all full-body) and portrait orientation (taller than wide, ideally near 3:4 or 2:3). If you cannot find all four from one batch in the pool, try another batch from this era. If no batch has all four, pick the closest four and set `featuredMatched` to false and say what is missing. Never mix a stage fancam with studio concept photos.
- `featured.group`: the best single group image of the era (the page's hero). Official group teaser or album jacket is ideal. Prefer portrait or near-square; a landscape is acceptable when it is clearly the best. Null if nothing is good.
- `keep`: per member, the best 4 to 8 photos in display order, strongest first; for `group`, 3 to 6. Fewer is fine and better than padding. Aim for variety across the era (the teaser sets, MV, a strong stage shot) over many frames of one moment. The featured portrait may also appear in `keep`.

## Output

Write `media/audit/<slug>.json`:

```json
{
  "slug": "<slug>",
  "signatures": "two or three sentences: what this era's official images look like",
  "featured": { "karina": "<file>", "giselle": "<file>", "winter": "<file>", "ningning": "<file>", "group": "<file or null>" },
  "featuredMatched": true,
  "featuredNote": "which batch or shoot the four come from; anything missing",
  "keep": { "karina": ["<file>", "..."], "giselle": [], "winter": [], "ningning": [], "group": [] },
  "reject": [ { "file": "<file>", "reason": "wrong-era | fanart | merch | edit | watermark | low-quality | dupe | weak-group | wrong-member | off-era-shoot", "note": "short" } ],
  "currentSiteProblems": ["notable images now on the site for this era that you rejected, and why"],
  "confidence": "high | medium | low, and why"
}
```

`file` values are exactly the `file` strings from `index.json`. `reject` lists every image you looked at and judged wrong for the reasons above (not merely second-best); the site uses it to block them from coming back. To see what the site shows now, read `src/content/eras/_generated/<slug>.json` with a script: `featured` and `images` hold `pageUrl` values you can match to manifest entries.

Finish by replying with: the path of your file, the featured batch you chose and whether it is fully matched, counts kept and rejected per member, and anything you were unsure about. Be plain about uncertainty; do not claim a match you did not confirm at full size.
