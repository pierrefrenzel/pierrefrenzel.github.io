#!/usr/bin/env python3
"""Prépare les médias optimisés du site à partir du dossier source (jamais modifié).
Sorties : public/projects/<id>/*.webp, public/sport/<activité>/*.webp, src/data/media.json, src/data/sportMedia.json
Sélection : scripts/media_selection.py"""
import json, os, subprocess, tempfile, hashlib, sys
from PIL import Image, ImageFilter, ImageOps, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from media_selection import P, VPOSTERS, S

C = os.path.expanduser('~/mnt/portfolio 3d - content')
W = os.path.expanduser('~/mnt/PORTFOLIO-3D/website')
MAXSIDE, Q = 1600, 80
TW, TH = 800, 450
tmp = tempfile.mkdtemp()

def load(path, page=None, dpi=None):
    p = os.path.expanduser('~/mnt/PORTFOLIO-3D/_review/' + path[4:]) if path.startswith('ABS:') else os.path.expanduser('~/mnt/PORTFOLIO/' + path[4:]) if path.startswith('OLD:') else os.path.join(C, path)
    low = p.lower()
    if low.endswith('.pdf'):
        out = os.path.join(tmp, hashlib.md5((p + str(page)).encode()).hexdigest())
        subprocess.run(['pdftoppm', '-r', str(dpi or 110), '-f', str(page), '-l', str(page), '-png', '-singlefile', p, out], check=True)
        im = Image.open(out + '.png')
    elif low.endswith(('.heic', '.heif')):
        out = os.path.join(tmp, hashlib.md5(p.encode()).hexdigest() + '.jpg')
        subprocess.run(['convert', p + '[0]', '-auto-orient', out], check=True)
        im = Image.open(out)
    else:
        im = Image.open(p)
    im = ImageOps.exif_transpose(im)
    if im.mode in ('RGBA', 'LA', 'P'):
        bg = Image.new('RGB', im.size, (255, 255, 255))
        im = im.convert('RGBA'); bg.paste(im, mask=im.split()[-1]); im = bg
    return im.convert('RGB')

def save(im, path, maxside=MAXSIDE):
    im = im.copy(); im.thumbnail((maxside, maxside), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=Q, method=6)
    return im.size

def thumb(im, mode='cover', focus=(0.5, 0.5)):
    """Miniature 16:9 homogène. cover = recadrage ; contain = affiche entière sur fond flouté."""
    if mode == 'cover':
        return ImageOps.fit(im, (TW, TH), Image.LANCZOS, centering=focus)
    bg = ImageOps.fit(im, (TW, TH), Image.LANCZOS).filter(ImageFilter.GaussianBlur(28))
    bg = Image.blend(bg, Image.new('RGB', (TW, TH), (20, 18, 16)), 0.45)
    fg = im.copy(); fg.thumbnail((TW, int(TH * 0.9)), Image.LANCZOS)
    sh = Image.new('RGBA', (TW, TH), (0, 0, 0, 0))
    x, y = (TW - fg.width) // 2, (TH - fg.height) // 2
    ImageDraw.Draw(sh).rectangle([x + 4, y + 8, x + fg.width + 4, y + fg.height + 8], fill=(0, 0, 0, 110))
    bg = Image.alpha_composite(bg.convert('RGBA'), sh.filter(ImageFilter.GaussianBlur(10))).convert('RGB')
    bg.paste(fg, (x, y))
    return bg

def gradient_thumb(h):
    import colorsys
    im = Image.new('RGB', (TW, TH)); px = im.load()
    c1 = [int(v * 255) for v in colorsys.hls_to_rgb(h / 360, .30, .35)]
    c2 = [int(v * 255) for v in colorsys.hls_to_rgb(((h + 40) % 360) / 360, .16, .30)]
    for y in range(TH):
        for x in range(TW):
            t = (x / TW + y / TH) / 2
            px[x, y] = tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))
    d = ImageDraw.Draw(im); cx, cy, r = TW // 2, TH // 2, 46
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(255, 255, 255), width=4)
    d.polygon([(cx - 14, cy - 24), (cx - 14, cy + 24), (cx + 26, cy)], fill=(255, 255, 255))
    return im

def frame(video, t, out):
    v = video if video.startswith('/') else os.path.join(C, video)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(t), '-i', v, '-frames:v', '1', '-vf', 'scale=1280:-2', '-q:v', '3', out + '.jpg'], check=True)
    return Image.open(out + '.jpg').convert('RGB')

media = {}
for pid, spec in P.items():
    out = f'{W}/public/projects/{pid}'
    os.makedirs(out, exist_ok=True)
    m = {'images': [], 'posters': {}}
    for i, it in enumerate(spec['images']):
        src, alt = it[0], it[1]; page = it[2] if len(it) > 2 else None; dpi = it[3] if len(it) > 3 else None
        w, h = save(load(src, page, dpi), f'{out}/img{i + 1}.webp')
        m['images'].append({'src': f'projects/{pid}/img{i + 1}.webp', 'w': w, 'h': h, 'alt': alt})
    t = spec['thumb']; src = t[0]
    if src.startswith('GRADIENT:'):
        th = gradient_thumb(int(src.split(':')[1]))
    elif src.startswith('FRAME:'):
        f, s = src[6:].split('@'); th = thumb(frame(f, int(s), os.path.join(tmp, pid + 't')), t[1])
    else:
        th = thumb(load(src, t[3] if len(t) > 3 else None, t[4] if len(t) > 4 else None), t[1], t[2] if len(t) > 2 else (0.5, 0.5))
    th.save(f'{out}/thumb.webp', 'WEBP', quality=82, method=6)
    m['thumb'] = f'projects/{pid}/thumb.webp'
    for key, vf, sec in VPOSTERS.get(pid, []):
        save(frame(vf, sec, os.path.join(tmp, pid + key)), f'{out}/poster-{key}.webp', 1280)
        m['posters'][key] = f'projects/{pid}/poster-{key}.webp'
    media[pid] = m
    print(pid, len(m['images']), 'images', flush=True)

json.dump(media, open(f'{W}/src/data/media.json', 'w'), ensure_ascii=False, indent=1)

sm = {}
for act, items in S.items():
    sm[act] = []
    for i, (src, alt) in enumerate(items):
        w, h = save(load(src), f'{W}/public/sport/{act}/{i + 1}.webp', 1400)
        sm[act].append({'src': f'sport/{act}/{i + 1}.webp', 'w': w, 'h': h, 'alt': alt})
    print('sport', act, len(sm[act]), flush=True)
save(frame('SPORT/course/tour du salagou/video.mov', 5, os.path.join(tmp, 'sal')), f'{W}/public/sport/course/salagou-poster.webp', 900)
sm['course_video_poster'] = 'sport/course/salagou-poster.webp'
json.dump(sm, open(f'{W}/src/data/sportMedia.json', 'w'), ensure_ascii=False, indent=1)
print('ok')
