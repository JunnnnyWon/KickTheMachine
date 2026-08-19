#!/usr/bin/env python3
from __future__ import annotations

import argparse
import csv
import math
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / '03_MANIFEST/asset_manifest.csv'
SELECTED = ROOT / '07_OUTPUT_FOLDERS/selected'
PROCESSED = ROOT / '07_OUTPUT_FOLDERS/processed'
CHROMA = (0,255,0)


def sample_chroma(im: Image.Image) -> tuple[int, int, int]:
    rgb = im.convert('RGB')
    w, h = rgb.size
    pts = [(2, 2), (w - 3, 2), (2, h - 3), (w - 3, h - 3), (w // 2, 2), (w // 2, h - 3), (2, h // 2), (w - 3, h // 2)]
    cols = [rgb.getpixel(p) for p in pts]
    greens = [c for c in cols if c[1] > 120 and c[1] > c[0] + 40 and c[1] > c[2] + 20]
    if len(greens) >= 4:
        return tuple(sum(c[i] for c in greens) // len(greens) for i in range(3))
    return CHROMA


def chroma_alpha(im: Image.Image, near: float = 48.0, far: float = 150.0) -> Image.Image:
    key = sample_chroma(im)
    rgba = im.convert('RGBA')
    try:
        import numpy as np
    except ImportError:
        pix = rgba.load()
        for y in range(rgba.height):
            for x in range(rgba.width):
                r, g, b, a = pix[x, y]
                d = math.sqrt((r - key[0]) ** 2 + (g - key[1]) ** 2 + (b - key[2]) ** 2)
                if d <= near:
                    na = 0
                elif d >= far:
                    na = a
                else:
                    na = int(a * (d - near) / (far - near))
                if na < 255:
                    g = min(g, max(r, b) + 20)
                pix[x, y] = (r, g, b, na)
        return rgba
    arr = np.array(rgba, dtype=np.int16)
    r = arr[:, :, 0]
    g = arr[:, :, 1]
    b = arr[:, :, 2]
    a = arr[:, :, 3]
    d = np.sqrt((r - key[0]) ** 2 + (g - key[1]) ** 2 + (b - key[2]) ** 2)
    na = np.where(d <= near, 0, np.where(d >= far, a, a * (d - near) / (far - near)))
    spill = na < 255
    g = np.where(spill, np.minimum(g, np.maximum(r, b) + 20), g)
    out = np.stack([r, g, b, na], axis=2).clip(0, 255).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def trim_alpha(im: Image.Image) -> Image.Image:
    a = im.getchannel('A')
    bbox = a.point(lambda v: 255 if v > 8 else 0).getbbox()
    return im.crop(bbox) if bbox else im


def fit_canvas(im: Image.Image, w: int, h: int, anchor: str) -> Image.Image:
    # Reserve a small safe margin; player feet settle near h-8.
    margin_x=max(2,round(w*0.06)); margin_y=max(2,round(h*0.05))
    max_w=w-2*margin_x; max_h=h-2*margin_y
    scale=min(max_w/im.width, max_h/im.height)
    nw=max(1,round(im.width*scale)); nh=max(1,round(im.height*scale))
    im=im.resize((nw,nh),Image.Resampling.LANCZOS)
    canvas=Image.new('RGBA',(w,h),(0,0,0,0))
    x=(w-nw)//2
    y=(h-nh)//2 if anchor=='center' else h-margin_y-nh
    canvas.alpha_composite(im,(x,y))
    return canvas


def center_crop_background(im: Image.Image, w: int, h: int) -> Image.Image:
    im=im.convert('RGB')
    scale=max(w/im.width,h/im.height)
    nw=round(im.width*scale); nh=round(im.height*scale)
    im=im.resize((nw,nh),Image.Resampling.LANCZOS)
    left=(nw-w)//2; top=(nh-h)//2
    return im.crop((left,top,left+w,top+h))


def edge_blend_tile(im: Image.Image, blend: int = 96) -> Image.Image:
    # Cross-fade corresponding left/right edge zones without changing size.
    im=im.convert('RGB')
    px=im.load(); w,h=im.size
    blend=min(blend,w//4)
    for x in range(blend):
        t=(x+1)/(blend+1)
        for y in range(h):
            l=px[x,y]; r=px[w-blend+x,y]
            mix=tuple(round((1-t)*r[i]+t*l[i]) for i in range(3))
            px[x,y]=mix
            px[w-blend+x,y]=mix
    return im


def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--asset')
    ap.add_argument('--no-tile-blend',action='store_true')
    args=ap.parse_args()
    PROCESSED.mkdir(parents=True,exist_ok=True)
    rows=list(csv.DictReader(MANIFEST.open(encoding='utf-8-sig')))
    if args.asset:
        rows=[r for r in rows if r['asset_id']==args.asset]
    for r in rows:
        src=ROOT/r['selected_source']
        if not src.exists():
            if r['required'].lower()=='true':
                print(f"MISSING {r['asset_id']}: {src}")
            continue
        im=Image.open(src)
        w,h=int(r['final_width']),int(r['final_height'])
        if r['atlas']=='background':
            out=center_crop_background(im,w,h)
            if not args.no_tile_blend:
                out=edge_blend_tile(out)
            out.save(PROCESSED/f"{r['asset_id']}.png",optimize=True)
        else:
            out=fit_canvas(trim_alpha(chroma_alpha(im)),w,h,r['anchor'])
            out.save(PROCESSED/f"{r['asset_id']}.png",optimize=True)
        print(f"OK {r['asset_id']} -> {w}x{h}")

if __name__=='__main__':
    main()
