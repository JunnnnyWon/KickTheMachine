#!/usr/bin/env python3
from __future__ import annotations

import csv
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT=Path(__file__).resolve().parents[1]
MANIFEST=ROOT/'03_MANIFEST/asset_manifest.csv'
PROCESSED=ROOT/'07_OUTPUT_FOLDERS/processed'
OUT=ROOT/'07_OUTPUT_FOLDERS/reports/contact-sheets'
FONT_CANDIDATES = [
    '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',
    '/System/Library/Fonts/Supplemental/Arial.ttf',
    '/Library/Fonts/Arial Unicode.ttf',
    '/System/Library/Fonts/AppleSDGothicNeo.ttc',
]

def main():
    rows=list(csv.DictReader(MANIFEST.open(encoding='utf-8-sig')))
    groups={}
    for r in rows:
        p=PROCESSED/f"{r['asset_id']}.png"
        if p.exists(): groups.setdefault(r['group'],[]).append((r,p))
    OUT.mkdir(parents=True,exist_ok=True)
    font_path=next((p for p in FONT_CANDIDATES if Path(p).exists()), None)
    f=ImageFont.truetype(font_path,18) if font_path else ImageFont.load_default()
    for group,items in groups.items():
        cols=6; cell_w=220; cell_h=220
        rows_n=(len(items)+cols-1)//cols
        sheet=Image.new('RGB',(cols*cell_w,rows_n*cell_h),(245,247,250))
        d=ImageDraw.Draw(sheet)
        for i,(r,p) in enumerate(items):
            x=(i%cols)*cell_w; y=(i//cols)*cell_h
            im=Image.open(p).convert('RGBA')
            scale=min(160/im.width,150/im.height,1)
            im=im.resize((max(1,round(im.width*scale)),max(1,round(im.height*scale))),Image.Resampling.LANCZOS)
            checker=Image.new('RGB',(180,160),(230,230,230)); cd=ImageDraw.Draw(checker)
            for yy in range(0,160,16):
                for xx in range(0,180,16):
                    if (xx//16+yy//16)%2: cd.rectangle((xx,yy,xx+15,yy+15),fill=(250,250,250))
            px=x+20+(180-im.width)//2; py=y+10+(160-im.height)//2
            sheet.paste(checker,(x+20,y+10)); sheet.paste(im,(px,py),im)
            d.text((x+10,y+177),r['asset_id'],font=f,fill=(31,41,55))
            d.text((x+10,y+199),f"{r['final_width']}×{r['final_height']}",font=f,fill=(90,100,115))
        sheet.save(OUT/f'{group}.png')
        print(OUT/f'{group}.png')

if __name__=='__main__': main()
