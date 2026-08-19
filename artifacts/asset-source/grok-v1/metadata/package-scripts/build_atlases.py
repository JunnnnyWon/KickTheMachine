#!/usr/bin/env python3
from __future__ import annotations

import csv
import json
from pathlib import Path
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
MANIFEST=ROOT/'03_MANIFEST/asset_manifest.csv'
PLAN=json.loads((ROOT/'03_MANIFEST/atlas_plan.json').read_text(encoding='utf-8'))
PROCESSED=ROOT/'07_OUTPUT_FOLDERS/processed'
BUILD=ROOT/'07_OUTPUT_FOLDERS/reports/atlas-build'


def pack(items,max_w,max_h,padding):
    # Deterministic shelf pack, sorted by height then id.
    items=sorted(items,key=lambda x:(-x[1].height,x[0]))
    x=y=padding; row_h=0; placed=[]
    for name,im,key in items:
        if x+im.width+padding>max_w:
            x=padding; y+=row_h+padding; row_h=0
        if y+im.height+padding>max_h:
            raise RuntimeError(f'Atlas overflow at {name}')
        placed.append((name,im,key,x,y))
        x+=im.width+padding
        row_h=max(row_h,im.height)
    used_w=max((x+im.width+padding for _,im,_,x,y in placed),default=1)
    used_h=max((y+im.height+padding for _,im,_,x,y in placed),default=1)
    # power-of-two canvas, capped by plan
    cw=1
    while cw<used_w: cw*=2
    ch=1
    while ch<used_h: ch*=2
    if cw>max_w or ch>max_h: raise RuntimeError('Atlas exceeds max')
    return placed,cw,ch


def main():
    BUILD.mkdir(parents=True,exist_ok=True)
    rows=list(csv.DictReader(MANIFEST.open(encoding='utf-8-sig')))
    for atlas,cfg in PLAN.items():
        items=[]
        for r in rows:
            if r['atlas']!=atlas: continue
            p=PROCESSED/f"{r['asset_id']}.png"
            if not p.exists():
                if r['required'].lower()=='true': print(f'MISSING {p}')
                continue
            items.append((r['asset_id'],Image.open(p).convert('RGBA'),r['phaser_key']))
        if not items:
            print(f'SKIP {atlas}: no items'); continue
        placed,w,h=pack(items,cfg['max_size'][0],cfg['max_size'][1],cfg['padding'])
        canvas=Image.new('RGBA',(w,h),(0,0,0,0))
        frames={}
        for name,im,key,x,y in placed:
            canvas.alpha_composite(im,(x,y))
            frames[key]={
                'frame':{'x':x,'y':y,'w':im.width,'h':im.height},
                'rotated':False,'trimmed':False,
                'spriteSourceSize':{'x':0,'y':0,'w':im.width,'h':im.height},
                'sourceSize':{'w':im.width,'h':im.height},
                'pivot':{'x':0.5,'y':1.0 if name.startswith(('player-','machine-','obstacle-','shutter-','exit-')) else 0.5},
            }
        stem=Path(cfg['output_image']).stem
        img_path=BUILD/f'{stem}.webp'; json_path=BUILD/f'{stem}.json'
        canvas.save(img_path,'WEBP',lossless=True,method=6)
        atlas_json={'frames':frames,'meta':{'app':'KTM Grok Asset Pipeline','version':'1.0','image':img_path.name,'format':'RGBA8888','size':{'w':w,'h':h},'scale':'1'}}
        json_path.write_text(json.dumps(atlas_json,indent=2),encoding='utf-8')
        print(f'BUILT {atlas}: {w}x{h}, {len(items)} frames -> {BUILD}')

    # Backgrounds are emitted separately as WebP.
    bg_out=BUILD/'background'; bg_out.mkdir(exist_ok=True)
    for name in ('far','mid','near'):
        src=PROCESSED/f'background-{name}.png'
        if src.exists():
            Image.open(src).convert('RGB').save(bg_out/f'bg-{name}.webp','WEBP',quality=82,method=6)

if __name__=='__main__':
    main()
