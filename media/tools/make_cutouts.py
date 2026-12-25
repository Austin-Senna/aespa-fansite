"""Cut each member out of her chosen photo per release, for the "character select" view.

Usage: .venv/bin/python3 -I make_cutouts.py ../audit ../raw <out_dir> [--eras=slug,slug] [member ...]
Reads `standee` in ../audit/<era>.json (a null there means no photo is good enough, so she is skipped), removes the background
with a matting model, trims to the figure and writes <out>/<era>/<member>.webp (transparent, at most MAX_H tall)
plus <out>/index.json: era -> member -> {src, width, height, from, cutBottom}. `cutBottom` is true when the
figure runs off the bottom of the source photo, so the page should stand her on the floor line rather than float her.
The photo's pixels are never redrawn: only the alpha channel is added.
"""
import glob, json, os, sys
from PIL import Image
from rembg import new_session, remove

AUDIT, RAW, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
ARGS = sys.argv[4:]
ERAS = next((set(a[7:].split(',')) for a in ARGS if a.startswith('--eras=')), None)
MEMBERS = [a for a in ARGS if not a.startswith('--')] or ['karina', 'giselle', 'winter', 'ningning']
MAX_H = 1600
MODEL = 'birefnet-portrait'

session = new_session(MODEL)
index_path = os.path.join(OUT, 'index.json')
index = json.load(open(index_path)) if os.path.exists(index_path) else {}
for path in sorted(glob.glob(os.path.join(AUDIT, '*.json'))):
    slug = os.path.basename(path)[:-5]
    if ERAS and slug not in ERAS:
        continue
    audit = json.load(open(path))
    for member in MEMBERS:
        src = (audit.get('standee') or {}).get(member)
        if not src:
            continue
        done = index.get(slug, {}).get(member)
        dest = os.path.join(OUT, slug, member + '.webp')
        if done and done['from'] == src and os.path.exists(dest):
            continue
        with Image.open(os.path.join(RAW, src)) as im:
            im = im.convert('RGB')
            im.thumbnail((MAX_H * 2, MAX_H * 2), Image.LANCZOS)  # more than the output needs, and far less memory
            cut = remove(im, session=session, post_process_mask=True)
        alpha = cut.getchannel('A').point(lambda a: 255 if a > 24 else 0)
        box = alpha.getbbox()
        if not box:
            print('no figure found:', src)
            continue
        cut_bottom = box[3] >= cut.height - 2
        cut = cut.crop(box)
        if cut.height > MAX_H:
            cut = cut.resize((round(cut.width * MAX_H / cut.height), MAX_H), Image.LANCZOS)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        cut.save(dest, 'WEBP', quality=90, method=6)
        index.setdefault(slug, {})[member] = {'src': f'{slug}/{member}.webp', 'width': cut.width, 'height': cut.height, 'from': src, 'cutBottom': cut_bottom}
        json.dump(index, open(index_path, 'w'), indent=1)
        print(slug, member, cut.size, 'cut at bottom' if cut_bottom else '')
