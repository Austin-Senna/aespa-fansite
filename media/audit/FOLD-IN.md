# Fold-in: make the final photo set for one release

You are finishing the photo audit of one release page on an aespa fan site. The audit for this release is settled, but two batches of new photos have arrived since. Your job is to fold them in and leave one final, checked audit file.

You are given a release slug, written `<slug>` below. Edit only `/Users/austinsenna/work/winter-fansite/media/audit/<slug>.json`. Put scratch files only in a new folder `/private/tmp/claude-501/s/475899701333/scratchpad/fold/<slug>/`.

## What the owner cares about

The site owner complained that photos were shown under the wrong release, that some were fan art or fan edits, that group photos looked weak, that there were too many cards, and above all that the four member portraits did not match each other. The four featured portraits must look like one set: same shoot, similar framing and face size, similar light. Correctness beats quantity everywhere.

## What you have

1. `/Users/austinsenna/work/winter-fansite/media/audit/<slug>.json`: the settled audit. Read all of it, especially `featured`, `featuredMatched`, `focus`, `featuredNote`, `keep`, `wanted` and the resolver's notes. `featuredNote` and the `wanted` entries often say exactly what to do once the wanted files exist (for example "swap all four together" or new `focus` values).
2. The wanted files, now fetched. Every `wanted` entry was downloaded to `/Users/austinsenna/work/winter-fansite/media/raw/<slug>/<member>/press/`, where `<member>` is the last part of the entry's `slot`. They are listed in `/Users/austinsenna/work/winter-fansite/media/raw/manifest.json` with `"source": "press"` and the entry's `url` as `sourceUrl`; match on that to get each file path.
3. `/private/tmp/claude-501/s/475899701333/scratchpad/second/by-era/<slug>.json`: photos a second pass found in the pool that the first audit never saw, each with the member, the proposed use, what it would replace, a reason and a confidence. Many sit in another release's folder; that is fine, use the path as given. These are proposals from a quicker pass. Check each one yourself before using it.
4. `/Users/austinsenna/work/winter-fansite/media/audit/RESOLVE.md`: the rules the settled audit was made under (reject reasons, caps, what `focus` means). Read it for the schema; you are not redoing that work.

All photo paths are relative to `/Users/austinsenna/work/winter-fansite/media/raw/`. Python with Pillow is at `/Users/austinsenna/work/winter-fansite/media/tools/.venv/bin/python3`; run it with `-I`.

## What to do

1. Open every fetched file and every proposed photo at full size. Confirm it is what the note says: right release, right member, a real photograph, no watermark or added text, not AI-smoothed. Drop any proposal you cannot confirm, and say why in your report.
2. Decide the featured hero and four portraits. Follow the settled audit's own instructions for the wanted files unless what you see contradicts them. Build the candidate rows as images, four cards side by side at 3:4 using `object-fit: cover` with each card's `focus` as `object-position`, and look at them. If two rows are possible, build both and choose. Change all four together or none; never leave a row mixed between two shoots. Set `focus` only where the default (`50% 22%`) cuts a face or leaves the faces at clearly different heights, and remove `focus` values that belonged to replaced files.
3. Update the galleries. When a new file is a larger or cleaner copy of a kept photo, replace the old path with the new one in the same position. Add a new photo only when it shows a look the gallery lacks or clearly beats the weakest kept photo, which then leaves. Never keep two copies or crops of the same frame. Caps: 8 per member, 6 for the group. Order each list best first, varied in look.
4. The group hero must show all four members clearly. Prefer a photo from the same shoot as the portraits.
5. Clean up the file: set `wanted` to an empty list (the files are in the pool now), add a top-level `"crossEra"` list of every kept or featured path that does not start with `<slug>/`, rewrite `featuredNote` in two or three plain sentences describing the final set, and add `"folded": true`. Keep every other field. Do not add files to `reject` unless you opened them and they fail the RESOLVE.md rules.

## One more pick: a cut-out photo per member

The owner wants a "character select" view: one member stands in the middle of the screen as a cut-out (the real photo with its background removed, never redrawn or altered), and choosing a release swaps her to that release's photo. Pick the best photo for that per member and record it as a top-level `"standee": {"karina": "<path>" | null, "giselle": ..., "winter": ..., "ningning": ...}`.

A good standee photo: one member only; from this release; her whole head and all of her hair inside the frame with space above; half body or more, ideally to the hips or knees, and not cut off at the sides by the frame; her outline clearly separate from the background (a plain or blurred backdrop is ideal; avoid hair against a same-coloured background, smoke, glass, props crossing her body, or another person touching her); sharp, at least about 1500 px tall; facing the viewer enough that she is recognisable. It may be the featured portrait, a gallery photo, or any other photo of this release you have verified, including ones not kept because the gallery was full; it must not be in `reject` for wrong-era, fan art, edit or AI. The four do not need to match each other, but prefer the same shoot when it costs nothing. Use null when no photo of that member is good enough for this; a bad cut-out is worse than none.

## Check before you finish

Write and run a script that confirms: the file parses; every path in `featured` and `keep` exists on disk and is in the manifest; no path is in both `keep` (or `featured`) and `reject`; caps hold; no path appears twice in one `keep` list; every `focus` key has a non-null featured file; `crossEra` is exactly the kept and featured paths outside `<slug>/`; every `standee` path exists and is in the manifest. Fix what it finds.

Save the final featured row (hero plus four cards) as `/private/tmp/claude-501/s/475899701333/scratchpad/fold/<slug>/final.jpg`.

## Report

Your final message goes to the coordinating agent. Say what the final featured set is and whether it changed, how many gallery photos changed per member, which proposals you turned down and why, and anything the owner should look at. Give full paths.
