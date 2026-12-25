"""Fetch the official photos the audit asked for (the `wanted` lists in ../audit/<era>.json) into the raw pool.

Usage: .venv/bin/python3 -I fetch_wanted.py ../audit ../raw work
Each wanted entry names a slot ("featured.karina", "keep.group"), an image URL and the page it was found on.
Files land in <raw>/<era>/<member>/press/, a stage file work/images/press-<era>-<member>.json records where each
came from, and work/verify.json gets its size, so build_manifest.py lists them with source "press".
An entry may carry `crop` {x, y, width, height} (the file is saved cropped, for a cover with lettering; such a file
is marked `cropped` so the site serves its own copy, never the uncropped original) and `credit` (when the rights
holder is not SM Entertainment). Run build_manifest.py afterwards. Already-fetched files are kept; a failed URL is reported and skipped.
"""
import glob, hashlib, io, json, os, re, subprocess, sys, urllib.parse
from PIL import Image

AUDIT, RAW, WORK = sys.argv[1], sys.argv[2], sys.argv[3]
MEMBERS = ('karina', 'giselle', 'winter', 'ningning', 'group')
IMAGE_EXT = re.compile(r'\.(jpe?g|png|webp)$', re.I)


def file_name(url: str) -> str:
    """The image's own name from its URL (wiki URLs end in /revision/latest, so take the last segment that is an image)."""
    parts = [urllib.parse.unquote(p) for p in urllib.parse.urlparse(url).path.split('/') if p]
    named = [p for p in parts if IMAGE_EXT.search(p)]
    name = re.sub(r'[^\w.\-]+', '_', named[-1] if named else parts[-1])
    return name if name.isascii() else 'photo-' + hashlib.sha1(url.encode()).hexdigest()[:8] + os.path.splitext(name)[1]


def download(url: str) -> bytes:
    """Plain curl: some hosts refuse browser-style user agents but serve the default one."""
    return subprocess.run(['curl', '-sSL', '--fail', '--max-time', '120', url], check=True, capture_output=True).stdout


def credit(page: str) -> str:
    """Rights holder, then where the copy came from."""
    return 'SM Entertainment, via ' + urllib.parse.urlparse(page).netloc.removeprefix('www.')


verify_path = os.path.join(WORK, 'verify.json')
verify = json.load(open(verify_path))
stages, failed, fetched = {}, [], 0
for path in sorted(glob.glob(os.path.join(AUDIT, '*.json'))):
    audit = json.load(open(path))
    slug = os.path.basename(path)[:-5]
    for w in audit.get('wanted') or []:
        member = w['slot'].split('.')[-1]
        if member not in MEMBERS:
            failed.append(f"{slug}: unknown slot {w['slot']}")
            continue
        rel = f"{slug}/{member}/press/{file_name(w['url'])}"
        dest = os.path.join(RAW, rel)
        try:
            if not os.path.exists(dest):
                data = download(w['url'])
                Image.open(io.BytesIO(data)).verify()
                os.makedirs(os.path.dirname(dest), exist_ok=True)
                c = w.get('crop')
                if c:
                    Image.open(io.BytesIO(data)).convert('RGB').crop((c['x'], c['y'], c['x'] + c['width'], c['y'] + c['height'])).save(dest, quality=95)
                else:
                    with open(dest, 'wb') as f:
                        f.write(data)
                fetched += 1
            with Image.open(dest) as im:
                verify[rel] = {'width': im.width, 'height': im.height, 'bytes': os.path.getsize(dest), 'format': im.format}
        except Exception as ex:
            failed.append(f"{slug}: {w['url']}: {ex}")
            continue
        stages.setdefault((slug, member), []).append({
            'file': rel, 'member': member, 'sourceUrl': w['url'], 'pageUrl': w['page'], 'source': 'press',
            'width': None, 'height': None, 'credit': w.get('credit') or credit(w['page']), 'title': w['what'],
            **({'cropped': True} if w.get('crop') else {}),
        })
for (slug, member), entries in stages.items():
    unique = list({e['file']: e for e in entries}.values())
    json.dump({'entries': unique, 'errors': [], 'slug': slug, 'member': member, 'stage': 'press'},
              open(os.path.join(WORK, 'images', f'press-{slug}-{member}.json'), 'w'), indent=1, ensure_ascii=False)
json.dump(verify, open(verify_path, 'w'))
for line in failed:
    print('FAILED', line)
print(f'wanted: {sum(len(v) for v in stages.values())} listed, {fetched} newly fetched, {len(failed)} failed')
