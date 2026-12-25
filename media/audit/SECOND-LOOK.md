# Second look: photos the first audit never saw

The first photo audit of this aespa fan site missed part of the photo pool. Two bugs hid photos from the auditors: an old automatic check flagged some as "wrong member" or "wrong era" (it is often wrong), and the manifest kept only 120 photos per member. Both are fixed. Your job is to look at the photos that were hidden, for one folder, and report the ones that deserve a place on the site.

You are given a folder slug, written `<slug>` below.

## What to read

- `/private/tmp/claude-501/s/475899701333/scratchpad/second/<slug>/sheet-NN.jpg`: numbered contact sheets of the unseen photos, 20 per sheet, largest first.
- `/private/tmp/claude-501/s/475899701333/scratchpad/second/<slug>/index.json`: for each number, the file path (relative to `/Users/austinsenna/work/winter-fansite/media/raw/`), the member folder it was filed under, the pin title and description, pin date and size.
- `/Users/austinsenna/work/winter-fansite/media/audit/<era>.json` for any era: the settled audit. It has the featured hero and four member portraits, the kept gallery per member, a `signatures` description of what that release looked like, `featuredNote`, and sometimes `wanted` (official photos the site lacks).
- `/Users/austinsenna/work/winter-fansite/media/tools/eras.json`: the 17 releases and their dates.

## The folder name does not tell you the release

Each pin was filed under the first release whose search found it. Photos from Next Level sit in the `black-mamba` and `forever` folders; Switchblade (a 2026 track on the Lemonade album) photos sit under `savage` and `girls`. The member folder is also unreliable. So for every photo worth keeping, decide from the image itself and its pin text which release and which member it shows. Compare with the `signatures` and kept photos of the candidate release. Pin dates help: a photo pinned before a release came out cannot be from it.

## What counts as worth reporting

Open at full size any photo that looks like it could qualify. Report a photo only if it is a real photograph from an identifiable release (official teaser, concept photo, music video still, or a clean stage or press photo), is sharp, has no fan watermark, added text, heavy filter or AI smoothing, and is at least about 1000 px on its long side. Then report it only when it does one of these for the release it belongs to:

1. It is better than a current featured portrait or hero: same shoot as the other featured photos but larger, cleaner or better framed; or it completes a better matched set of four.
2. It fills a gap the audit names: a `wanted` photo that turns out to be in the pool already, a release or look with no photo, a member with few kept photos.
3. It is clearly better than the weakest photo in that member's kept gallery.

Do not report photos that are merely acceptable. Most of what you see will not qualify, and an empty result is a fine result.

One specific search: the site owner saw a photo of Karina in a black jumpsuit, from the 2026 Switchblade music video or stage, shown wrongly on the 2021 Savage page. Nobody has found the file yet. If you see it, report it with `"note": "owner's jumpsuit photo"`.

## Output

Write `/private/tmp/claude-501/s/475899701333/scratchpad/second/<slug>/findings.json`:

```json
{
  "folder": "<slug>",
  "sheetsRead": 13,
  "opened": 40,
  "findings": [
    {
      "file": "black-mamba/group/pinterest/441212094770793119.jpg",
      "era": "next-level",
      "member": "karina",
      "use": "featured | hero | keep",
      "replaces": "path of the photo it should replace, or null",
      "why": "one or two plain sentences: what it is, how you know the release, why it is better",
      "confidence": "high | medium | low"
    }
  ]
}
```

Do not edit any file under `/Users/austinsenna/work/winter-fansite/`. Put scratch files only in your own new subfolder of `/private/tmp/claude-501/s/475899701333/scratchpad/second/<slug>/work/`. Python with Pillow is at `/Users/austinsenna/work/winter-fansite/media/tools/.venv/bin/python3`; run it with `-I`.

Your final message is read by the coordinating agent, not the site owner. Give the number of findings, the two or three most important with their paths, and anything you could not settle.
