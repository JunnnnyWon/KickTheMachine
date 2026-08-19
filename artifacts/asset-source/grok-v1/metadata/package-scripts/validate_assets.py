#!/usr/bin/env python3
from __future__ import annotations

import csv
import json
import re
from pathlib import Path
from PIL import Image, ImageStat

ROOT=Path(__file__).resolve().parents[1]
MANIFEST=ROOT/'03_MANIFEST/asset_manifest.csv'
PROCESSED=ROOT/'07_OUTPUT_FOLDERS/processed'
REPORT=ROOT/'07_OUTPUT_FOLDERS/reports/asset-validation.json'
NAME_RE=re.compile(r'^[a-z0-9-]+$')


def ahash(im,size=8):
    g=im.convert('L').resize((size,size))
    vals=list(g.getdata()); avg=sum(vals)/len(vals)
    return sum((1<<i) for i,v in enumerate(vals) if v>=avg)


def hamming(a,b): return (a^b).bit_count()


def main():
    rows=list(csv.DictReader(MANIFEST.open(encoding='utf-8-sig')))
    errors=[]; warnings=[]; info=[]; hashes={}
    seen=set()
    for r in rows:
        aid=r['asset_id']
        if aid in seen: errors.append(f'duplicate asset_id: {aid}')
        seen.add(aid)
        if not NAME_RE.match(aid): errors.append(f'bad asset id: {aid}')
        p=PROCESSED/f'{aid}.png'
        if not p.exists():
            if r['required'].lower()=='true': errors.append(f'missing required processed asset: {aid}')
            continue
        im=Image.open(p)
        target=(int(r['final_width']),int(r['final_height']))
        if im.size!=target: errors.append(f'{aid}: size {im.size} != {target}')
        if r['atlas']!='background':
            if im.mode!='RGBA': errors.append(f'{aid}: expected RGBA, got {im.mode}')
            else:
                a=im.getchannel('A')
                if a.getbbox() is None: errors.append(f'{aid}: fully transparent')
                # transparent border is desirable for isolated sprites
                border=list(a.crop((0,0,im.width,1)).getdata())+list(a.crop((0,im.height-1,im.width,im.height)).getdata())
                if max(border,default=0)>20: warnings.append(f'{aid}: subject touches top/bottom border')
        hashes[aid]=ahash(im)
        info.append({'asset_id':aid,'size':im.size,'mode':im.mode,'bytes':p.stat().st_size})
    # Snack similarity warning
    snack_ids=[r['asset_id'] for r in rows if r['group']=='snack' and r['asset_id'] in hashes]
    for i,a in enumerate(snack_ids):
        for b in snack_ids[i+1:]:
            if hamming(hashes[a],hashes[b])<6:
                warnings.append(f'snack silhouettes may be too similar: {a} / {b}')
    # Player baseline consistency
    player_ids=[r['asset_id'] for r in rows if r['group']=='player' and r['asset_id'] in hashes]
    bottoms=[]
    for aid in player_ids:
        im=Image.open(PROCESSED/f'{aid}.png').convert('RGBA')
        bbox=im.getchannel('A').point(lambda v:255 if v>16 else 0).getbbox()
        if bbox: bottoms.append((aid,bbox[3]))
    if bottoms:
        med=sorted(v for _,v in bottoms)[len(bottoms)//2]
        for aid,v in bottoms:
            if abs(v-med)>2: warnings.append(f'{aid}: feet baseline differs by {v-med:+d}px from median')
    result={'ok':not errors,'errors':errors,'warnings':warnings,'assets':info}
    REPORT.parent.mkdir(parents=True,exist_ok=True)
    REPORT.write_text(json.dumps(result,indent=2,ensure_ascii=False),encoding='utf-8')
    print(json.dumps({'ok':result['ok'],'errors':len(errors),'warnings':len(warnings),'report':str(REPORT)},ensure_ascii=False))
    if errors: raise SystemExit(1)

if __name__=='__main__': main()
