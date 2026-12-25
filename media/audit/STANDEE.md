# Standee pass: pick the photo each member's cut-out is made from

An aespa fan site is getting a "character select" view: one member stands in the middle of the screen as a background-removed cut-out of a real photo, and the visitor steps her through the group's releases ("eras"). Each era needs one photo per member to cut out. An earlier pass picked these, and the site owner has now seen two results and given a clear rule.

**What the owner said:** "use the best pictures for the cutouts (preferrably from the official ones since they are likely better)", "I really like the dirty work cutout but i dont like the black mamba one at all", "pick one that faces the most forward basically so it doesnt look too awkward".

- The one they like, look at it first: `/private/tmp/claude-501/s/475899701333/scratchpad/cutouts/dirty-work/winter.webp`. An official concept photo. Body square to the camera, face to the camera, eyes on the lens, standing, cut at the thigh by the frame, studio light, sharp, every edge clean.
- The one they dislike, look at it too: `/private/tmp/claude-501/s/475899701333/scratchpad/cutouts/black-mamba/winter.webp`. A fan-taken stage photo. Body twisted sideways mid-dance, one arm thrown up, eyes looking away, headset microphone, stage lighting.

You are given a list of release slugs. For each `<slug>`, edit only the `standee` object (and add `standeeNote`) in `/Users/austinsenna/work/winter-fansite/media/audit/<slug>.json`; change no other key and preserve the file's formatting. Scratch files go in `/private/tmp/claude-501/s/475899701333/scratchpad/standee/<slug>/` only (other agents work beside you: write nothing outside your own slug folders). Python with Pillow is `/Users/austinsenna/work/winter-fansite/media/tools/.venv/bin/python3`; run it with `-I`. The machine is very short on memory: downscale images when building sheets, run nothing in parallel, and do NOT run any background-removal model.

## Candidates

Search wider than the current pick. For each member, the candidates are every photo of her for this era that is not rejected for being the wrong person, wrong era, fan art or an edit: the `featured` portrait, her `keep` list, `crossEra` paths, and everything on disk under `/Users/austinsenna/work/winter-fansite/media/raw/<slug>/<member>/` and `/Users/austinsenna/work/winter-fansite/media/raw/<slug>/group/` (solo shots of her filed under group). `press/` folders hold files fetched from official sources. `/Users/austinsenna/work/winter-fansite/media/raw/manifest.json` has width, height and source for each file. Check `reject` in the audit file: never pick a photo rejected as `wrong-era`, `wrong-member`, `fan-art`, `edit` or `ai`; a photo rejected only for being similar to another, small or a duplicate may be picked if it is the best standee.

Build contact sheets of the candidates per member (uncropped, whole photo visible, numbered) and look at them.

## How to choose, in this order

1. **Official concept or teaser photo** from this era's shoot. Stage photos, fan-taken photos, broadcast screenshots, magazine scans and selfies lose to any acceptable official photo. If no official photo passes the rest, pick the best other photo that does; if none does, set `null`.
2. **Shows her face nicely.** Latest word from the owner, which overrides the rest of this rule where they differ: "actually doesnt even have to be always facing the middle, official good is more of a priority". So the ranking is: a good official photo first, whatever direction she faces (a profile or a turned body is acceptable if it is a strong official photo and the face is visible); pose only breaks ties between official photos. Earlier the owner clarified: "it doesnt have to face the camera, can also be slightly to the left or right just want it to show their face nicely". So a three-quarter turn of the body or head is fine, and eyes need not be on the lens, as long as the whole face is clearly visible and flattering. Still reject full profiles, back views, a body twisted mid-movement, a head thrown back or down, and a face partly hidden by a hand, hair, hat, microphone or prop. Rule 1 outranks this one: an official photo with a slight turn beats a stage photo that is square on. A stage or broadcast photo with a headset microphone is never picked; use `null` instead.
3. **Stands as a figure.** Standing or upright, shown from at least the waist up; thigh-up or full-length is better. No seated-on-the-floor, lying, crouching or leaning poses that would look wrong standing on a stage line. A full-length figure must include the feet; otherwise the figure must run off the bottom edge of the photo, never be cut by the left, right or top edge (a clipped elbow, shoulder or head top disqualifies it).
4. **Cuts cleanly.** Alone in frame with nobody overlapping her; nothing in front of her; hair and outfit separable from the backdrop (dark hair on a black backdrop or motion blur is a poor bet); no text, logo, watermark or banner over the figure; sharp, and at least about 1,000 px tall for the figure itself.
5. **Shows the era.** Among photos that pass, prefer the outfit and styling the era is known for, and prefer the same shoot across the four members so they look like a set.

A bad cut-out is worse than none. When nothing passes rules 2 to 4, set that member to `null`.

## Output

In the audit file: `"standee": { "karina": "<path relative to raw/>" | null, "giselle": ..., "winter": ..., "ningning": ... }` and `"standeeNote"`: one sentence per member saying what the photo is and, where you changed the pick, why. Then run a script confirming the file parses, every non-null standee path exists on disk, and no key other than `standee` and `standeeNote` differs from before (keep a copy of the original in your scratch folder to compare).

Save one image per era, `/private/tmp/claude-501/s/475899701333/scratchpad/standee/<slug>/picks.jpg`: the four chosen photos side by side, uncropped, labelled with the member name.

## Report

Your final message goes to the coordinating agent. Per era, a four-row table: member, chosen path, official or not, framing (full-length, thigh-up, waist-up), whether it changed. Then the picks you are least sure of and why, and any member left `null`.
