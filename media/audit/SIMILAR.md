# Similarity pass: no two gallery photos that look alike

You are checking the final photo galleries of one release page on an aespa fan site. The site owner looked at a gallery and said the first four photos were "basically duplicates": two frames of the same member in the same black and gold jacket on the same dark stage, then two frames of her in the same white dress on the same blue stage. They were different photographs, taken seconds apart. To a visitor they are the same picture twice. Your job is to make sure no gallery on this page does that.

You are given a release slug, written `<slug>` below. Edit only `/Users/austinsenna/work/winter-fansite/media/audit/<slug>.json`. Put scratch files only in a new folder `/private/tmp/claude-501/s/475899701333/scratchpad/similar/<slug>/`. Photo paths in the file are relative to `/Users/austinsenna/work/winter-fansite/media/raw/`. Python with Pillow is at `/Users/austinsenna/work/winter-fansite/media/tools/.venv/bin/python3`; run it with `-I`.

## What counts as too similar

Two photos in the same gallery list are too similar when a visitor glancing at the grid would read them as the same picture: the same member in the same outfit, in the same setting and light, at a similar distance. A different pose or expression does not make them different enough. Examples that are too similar: two frames from one stage performance; two teasers from one set where both are waist-up and facing the camera; a photo and a tighter crop of it.

Two photos are different enough when at least one of these clearly changes: the outfit, the setting or backdrop, or the framing (a close-up of the face beside a full-length shot of the same look is fine, once). As a rule of thumb, allow at most two photos of one outfit-and-setting per list, and only when their framing is clearly different.

The four featured portraits are meant to match each other across members; that is not a problem. But within one member's list, the featured portrait counts like any other photo: a second photo that looks like it should go.

## What to do

1. Read `keep` in the audit file. For each of the five lists (karina, giselle, winter, ningning, group), build one contact sheet of the kept photos in order, each cropped the way the site shows it (3:4, `object-fit: cover`, centred a little above the middle), about 400 px wide, numbered. Look at each sheet as a visitor would: at a glance first, then closely.
2. For every pair or cluster that is too similar, keep the best one (sharpest, best face, best framing; prefer the featured portrait and official teasers) and remove the others from that `keep` list. Do not add them to `reject`: they are not bad photos. Also check across lists: the same frame must not appear in two lists unless it is a group photo in `group` and a different, solo photo in a member list.
3. Reorder each list so neighbours differ: do not put two photos of the same outfit or the same backdrop next to each other when the list allows it. Keep the member's featured portrait first.
4. Do not add photos. A shorter gallery of clearly different photos is the goal; a list of three is fine.
5. Add a top-level `"similarityChecked": true` and a `"similarityNote"`: one or two plain sentences saying how many photos left each list.

Then run a script that confirms the file still parses, every `keep` and `featured` path exists on disk, no path is in both `keep` and `reject`, and every non-null featured member portrait is still first in that member's list if it was in the list before. Save the final sheets as `/private/tmp/claude-501/s/475899701333/scratchpad/similar/<slug>/final-<list>.jpg`.

## Report

Your final message goes to the coordinating agent. Give, per list, the count before and after and which photos left (full paths) with the reason in a few words; then anything you were unsure about.
