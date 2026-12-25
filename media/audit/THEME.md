# Theme pass: derive each release's look from its own photos

You are working on an aespa fan site. Each release ("era") has its own page. The site owner's complaint: the eras differ only by slightly different colours, and some stated concepts are wrong (the Dreams Come True page says "retro 90s, gold on navy" when the photos are a lavender greenhouse). The photo sets are now final, so each era's theme must come from the pictures actually shown on its page.

You are given a list of release slugs. For each `<slug>`, write one new file `/Users/austinsenna/work/winter-fansite/media/audit/theme/<slug>.json`. Create nothing else in the repo and edit no existing file. Scratch files go in `/private/tmp/claude-501/s/475899701333/scratchpad/theme/<slug>/`. Python with Pillow is `/Users/austinsenna/work/winter-fansite/media/tools/.venv/bin/python3`; run it with `-I`. The machine is heavily loaded: downscale images before analysing them and do not run anything in parallel.

## Inputs

- `/Users/austinsenna/work/winter-fansite/media/audit/<slug>.json`: `featured` (the group hero and four member portraits), `keep` (galleries), `signatures` (what earlier reviewers recorded about the era's styling). Photo paths are relative to `/Users/austinsenna/work/winter-fansite/media/raw/`.
- `/Users/austinsenna/work/winter-fansite/src/data/eras.ts` (and `copy.ts` beside it, if it has era text): the current colours and concept line for each era. Read these to see what is wrong, not to copy them.

## What to do, per era

1. Open the group hero and the four featured portraits, plus two or three gallery photos, and look at them. Write down what is physically there: backdrop, light, dominant and accent colours, materials (chrome, fur, denim, lace), props, typography on any official cover art.
2. Extract colours with a script (cluster the pixels of the hero and portraits, ignoring skin tones), then choose by eye from the clusters. Do not invent a colour that is not in the photos.
3. Check contrast with a script, using the WCAG formula: `text` on `bg` and `text` on `surface` at least 7:1; `accent` on `bg` at least 4.5:1; `onAccent` on `accent` at least 4.5:1. Adjust lightness until they pass and record the measured ratios.
4. Make each era differ from the others by more than hue. Say whether the page should be light or dark, and describe type, pattern and motif concretely enough that a designer could build them without seeing the photos.

## Output file

```json
{
  "slug": "<slug>",
  "scheme": "dark" | "light",
  "palette": { "bg": "#rrggbb", "surface": "#rrggbb", "text": "#rrggbb", "muted": "#rrggbb", "accent": "#rrggbb", "accent2": "#rrggbb", "onAccent": "#rrggbb" },
  "contrast": { "textOnBg": 0.0, "textOnSurface": 0.0, "accentOnBg": 0.0, "onAccentOnAccent": 0.0 },
  "from": { "bg": "<photo path and what in it>", "accent": "<photo path and what in it>" },
  "concept": "<at most eight words naming what the photos show, e.g. 'lavender greenhouse, beaded fairy dresses'>",
  "type": "<the kind of title typeface that fits, and why, in one sentence>",
  "pattern": "<a background pattern drawn from the photos, one sentence>",
  "motif": "<one object from the photos that could be a 3D set piece, one sentence>",
  "materials": ["..."],
  "currentIsWrong": "<what in eras.ts contradicts the photos, or empty string>",
  "unsure": "<anything you could not settle, or empty string>"
}
```

Finish by running a script that loads every file you wrote, confirms the JSON parses, every hex value is valid, and recomputes the four contrast ratios against the thresholds.

## Report

Your final message goes to the coordinating agent. One short paragraph per era: scheme, the palette in words, the concept line, and what was wrong with the current theme. Then anything unsure.
