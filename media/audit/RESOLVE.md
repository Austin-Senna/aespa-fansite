# Photo audit resolution brief (one era per resolver)

One auditor chose the photos for ONE era of an aespa fansite at `/Users/austinsenna/work/winter-fansite`, and two reviewers checked that work independently. You make the final call and write the final audit file. Your era slug is given in your task.

Read first: `media/audit/BRIEF.md` (the owner's complaints, the inputs, the rules), then `media/audit/<slug>.json` (the audit), `media/audit/review/<slug>.fable.json` and `media/audit/review/<slug>.sonnet.json` (the reviews).

## What to do

1. List every point where a reviewer raised an issue, proposed a different featured set, or proposed an addition. Where both reviewers and the auditor agree, accept without re-checking.
2. For every disputed or single-reviewer point, open the files concerned at full size (`media/raw/<file>`) and decide for yourself. A point raised by one reviewer is not weaker than one raised by two; judge the evidence. When a claim rests on what the release looked like, check it with a web search rather than taking anyone's word.
3. The featured four matter most. Put the candidates side by side (build a composite image if that helps) and choose the set a stranger would most readily see as one shoot: same set or background, same styling world, similar framing and crop, portrait orientation. Set `featuredMatched` honestly. If no set of four exists, leave the missing slots null and set it to false.
4. The group hero must be a good photograph of all four members from this release. If the pool has none, set `featured.group` to null and say so in `featuredNote`; do not substitute cover artwork without members or a photo from a later event.
5. Apply the caps: at most 8 per member in `keep`, at most 6 for `group`, strongest first, no near duplicates, not all one moment. Fewer is fine.
6. Move every file you remove for a real fault into `reject` with its reason. Nothing may be in both `keep` (or `featured`) and `reject`.

## Output

Overwrite `media/audit/<slug>.json` in the same format as before (see BRIEF.md), keeping the auditor's `reject` list and adding to it, and add two fields:

- `"resolved": true`
- `"resolution": [ { "point": "what was disputed", "raisedBy": "fable | sonnet | both", "decision": "what you did", "why": "what you saw" } ]`

Write nothing else in the repo. Put scratch files in your own folder `<slug>-resolve/` inside the shared scratchpad, never at its top level. Do not run git commands that change state.

Before you finish, run a script that checks: the file parses; every `file` exists under `media/raw/`; nothing is both kept or featured and rejected; the caps hold.

Finish by replying with: the final featured set and whether it is matched, what changed from the original audit (counts and the two or three changes that matter most), and anything still uncertain that the owner should look at himself.

## Photos missing from the pool

Sometimes the best matched set, or the group hero, needs an official teaser image that the pool does not contain (a reviewer may have found its URL). Do not download anything into `media/raw/`. Instead:

- Choose the best result possible from the pool as it is, and write that to `featured` and `keep`.
- Add a top-level `"wanted"` list: `[ { "slot": "featured.karina | featured.group | keep.<member>", "url": "<direct image URL>", "page": "<page it was found on>", "what": "which official image this is", "replaces": "<file it would replace, or null>", "verified": "what you saw when you opened the URL: size, that it is the right image, any watermark" } ]`.
- Only list an image you have opened and checked yourself, and only official release material (teaser, concept photo, jacket). Say in `featuredNote` what the set would become if the wanted files were added.

## Card crop

Featured portraits are shown in 3:4 cards cropped with CSS `object-fit: cover` and `object-position: 50% 22%` (near the top). When that default would cut a face, or when a different crop would make one portrait's framing match the other three, add a top-level `"focus"` object giving the `object-position` for that slot, for example `{ "giselle": "50% 0%" }`. Check it by cropping the file to 3:4 that way and looking at the row. Leave it out when the default is fine.
