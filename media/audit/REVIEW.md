# Photo audit review brief (one era per reviewer)

A first auditor chose the photos for ONE era of an aespa fansite at `/Users/austinsenna/work/winter-fansite`. You are an independent second check. Your era slug and your output file are given in your task. Write only that file. Do not edit the audit file or anything else, and do not run git commands that change state.

Read `media/audit/BRIEF.md` first: it gives the owner's complaints, the inputs, and the rules for rejecting and choosing. The auditor's result is `media/audit/<slug>.json`. Treat its claims as claims to test, not as facts.

## What to do

1. Establish the era's look yourself, before reading the auditor's `signatures`: release date and concept from `src/data/eras.ts`, then web search for the official teaser and concept photos of this release. Then compare with what the auditor wrote.
2. Open at full size every file in `featured` and `keep` (`media/raw/<file>`). For each one decide:
   - Is it from this release (teaser, concept photo, MV, jacket, its stages or showcase)? Say what tells you.
   - Is it a real photograph, not fan art, AI, an edit, a collage, a poster or merch?
   - Is it the member the slot says? Judge from pin text, watermarks, captions and styling that matches that member's official look in this era.
   - Is the quality good enough: resolution, no heavy watermark or overlay, not over-sharpened or smoothed, a sensible crop?
3. Judge the featured four together: same batch or shoot, same set or background, same styling world, similar framing, portrait orientation. Put the four side by side in your head and ask whether a stranger would see a set. Check `featuredMatched` is honest.
4. Judge the group hero and the group keeps hard: all four members, clean, well composed.
5. Read every contact sheet for the era (`media/thumbs/audit/<slug>/`), looking for two things: a better matched set or hero the auditor missed, and good era-correct photos wrongly rejected. Do not re-litigate second-best choices; raise only clear improvements.
6. Look for near duplicates inside each `keep` list, and for a `keep` list that is all one moment.

## Output

Write your file as JSON:

```json
{
  "slug": "<slug>",
  "reviewer": "<model name given in your task>",
  "eraLook": "your own two or three sentences",
  "featured": { "verdict": "agree | disagree", "matched": true, "note": "why", "proposed": { "karina": "<file>", "giselle": "<file>", "winter": "<file>", "ningning": "<file>", "group": "<file or null>" } },
  "issues": [ { "file": "<file>", "slot": "featured.karina | keep.winter | ...", "problem": "wrong-era | fanart | edit | wrong-member | low-quality | watermark | dupe | weak-group | not-matched", "evidence": "what you saw", "replacement": "<file or null>" } ],
  "additions": [ { "file": "<file>", "slot": "keep.<member>", "why": "clearly better than what is kept, and why" } ],
  "confirmed": ["<files you opened at full size and found correct>"],
  "confidence": "high | medium | low, and why"
}
```

`proposed` is only needed when you disagree. An empty `issues` list is a fine result if the audit is right; do not invent problems. Be specific in `evidence`: name the outfit, hair, set, text or watermark you saw.

Finish by replying with: your file path, whether you agree with the featured set, the number of issues by problem type, and the two or three most important ones.

## Scratch files

Many agents share one scratchpad. Put any script or temporary file you write in a folder of your own named `<slug>-<reviewer>/` inside it, never at the top level.
