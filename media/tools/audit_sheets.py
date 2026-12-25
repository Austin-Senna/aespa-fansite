"""Build numbered contact sheets of every usable candidate photo, per era and member, for a visual audit.

Usage: .venv/bin/python3 -I audit_sheets.py ../raw ../thumbs/audit
Writes <out>/<era>/<member>-NN.jpg (5x4 grid) and <out>/<era>/index.json mapping
member (or 'flagged') -> [{n, sheet, file, pinned, title, source, width, height}]. Each cell is labelled "n yyyy-mm" (pin date).
Order: official and commons first, then pins whose text mentions a teaser or concept shoot, then by resolution.
"""
import json, os, sys
from email.utils import parsedate_to_datetime
from PIL import Image, ImageDraw, ImageFont

RAW, OUT = sys.argv[1], sys.argv[2]
BAD = {'small', 'dupe', 'blurry'}
# An earlier automatic check doubted these; it is often wrong, so they get their own 'flagged' sheets instead of being hidden.
DOUBTED = {'member-mismatch', 'era-mismatch'}
RANK = {'official': 0, 'commons': 1, 'pinterest': 2}
MEMBERS = ['karina', 'giselle', 'winter', 'ningning', 'group']
COLS, ROWS, CELL = 5, 4, 320
KEYWORDS = ('teaser', 'concept', 'photoshoot', 'photo shoot', 'promo', 'cover', 'jacket')


def pinned(i: dict) -> str:
    """Pin date as yyyy-mm, or '' when the source has none."""
    try:
        return parsedate_to_datetime(i['pinnedAt']).strftime('%Y-%m')
    except Exception:
        return ''


def score(i: dict) -> tuple:
    """Sort key: source rank, teaser-like text, then resolution."""
    meta = ' '.join(str(i.get(k) or '') for k in ('title', 'description', 'board', 'altText')).lower()
    return (RANK.get(i.get('source'), 3), 0 if any(k in meta for k in KEYWORDS) else 1, -(i.get('width') or 0) * (i.get('height') or 0))


try:
    FONT = ImageFont.truetype('/System/Library/Fonts/Menlo.ttc', 22)
except Exception:
    FONT = ImageFont.load_default()

manifest = json.load(open(os.path.join(RAW, 'manifest.json')))
total = 0
for era in manifest['eras']:
    out = os.path.join(OUT, era['slug'])
    os.makedirs(out, exist_ok=True)
    index = {}
    flags = lambda i: set((i.get('qc') or {}).get('flags', []))
    usable = [i for i in era['images'] if i.get('file') and not (flags(i) & BAD)]
    for member in MEMBERS + ['flagged']:
        cands = [i for i in usable if (flags(i) & DOUBTED if member == 'flagged' else (i.get('member') or 'group') == member and not (flags(i) & DOUBTED))]
        cands.sort(key=score)
        entries, per = [], COLS * ROWS
        for s in range(0, len(cands), per):
            name = f'{member}-{s // per + 1:02d}.jpg'
            sheet = Image.new('RGB', (CELL * COLS, CELL * ROWS), (12, 12, 16))
            draw = ImageDraw.Draw(sheet)
            for k, i in enumerate(cands[s:s + per]):
                n = s + k + 1
                x, y = (k % COLS) * CELL + 4, (k // COLS) * CELL + 4
                try:
                    im = Image.open(os.path.join(RAW, i['file']))
                    im.thumbnail((CELL - 8, CELL - 8))
                    sheet.paste(im.convert('RGB'), (x + (CELL - 8 - im.width) // 2, y + (CELL - 8 - im.height) // 2))
                except Exception:
                    draw.text((x + 8, y + 60), 'unreadable', fill=(255, 80, 80), font=FONT)
                label = f'{n} {pinned(i)}'.strip()
                draw.rectangle([x, y, x + 14 * len(label) + 12, y + 30], fill=(0, 0, 0))
                draw.text((x + 6, y + 2), label, fill=(255, 255, 255), font=FONT)
                entries.append({'n': n, 'sheet': name, 'file': i['file'], 'pinned': pinned(i), 'title': i.get('title'), 'source': i.get('source'), 'width': i.get('width'), 'height': i.get('height')})
            sheet.save(os.path.join(out, name), quality=80)
            total += 1
        index[member] = entries
    json.dump(index, open(os.path.join(out, 'index.json'), 'w'), indent=1, ensure_ascii=False)
print('sheets:', total)
