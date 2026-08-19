#!/usr/bin/env python3
from __future__ import annotations

import argparse
import base64
import hashlib
import io
import json
import mimetypes
import os
import random
import time
import urllib.error
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
JOBS = ROOT / '02_PROMPTS/GROK_GENERATION_JOBS.jsonl'
RAW = ROOT / '07_OUTPUT_FOLDERS/raw'
API_BASE = os.getenv('XAI_BASE_URL', 'https://api.x.ai/v1').rstrip('/')
MODEL = os.getenv('XAI_IMAGE_MODEL', 'grok-imagine-image-quality')


def data_uri(path: Path) -> str:
    mime = mimetypes.guess_type(path.name)[0] or 'image/png'
    return f'data:{mime};base64,' + base64.b64encode(path.read_bytes()).decode('ascii')


def load_jobs():
    return [json.loads(line) for line in JOBS.read_text(encoding='utf-8').splitlines() if line.strip()]


def request_json(url: str, payload: dict, api_key: str, attempts: int = 5) -> dict:
    body = json.dumps(payload).encode('utf-8')
    for attempt in range(attempts):
        req = urllib.request.Request(url, data=body, method='POST', headers={
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {api_key}',
        })
        try:
            with urllib.request.urlopen(req, timeout=300) as resp:
                return json.loads(resp.read().decode('utf-8'))
        except urllib.error.HTTPError as e:
            detail = e.read().decode('utf-8', errors='replace')
            if e.code not in (429, 500, 502, 503, 504) or attempt == attempts - 1:
                raise RuntimeError(f'HTTP {e.code}: {detail}') from e
        except (urllib.error.URLError, TimeoutError) as e:
            if attempt == attempts - 1:
                raise RuntimeError(str(e)) from e
        time.sleep(min(30, (2 ** attempt) + random.random()))
    raise AssertionError('unreachable')


def save_item(item: dict, out_path: Path):
    if item.get('b64_json'):
        raw = base64.b64decode(item['b64_json'])
    elif item.get('url'):
        with urllib.request.urlopen(item['url'], timeout=300) as resp:
            raw = resp.read()
    else:
        raise RuntimeError(f'No image payload in response item: {item.keys()}')
    # Normalize every API response to a real PNG regardless of source MIME type.
    with Image.open(io.BytesIO(raw)) as image:
        image.load()
        if image.mode not in ('RGB', 'RGBA'):
            image = image.convert('RGBA')
        image.save(out_path, format='PNG', optimize=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--stage', choices=['preproduction','production','marketing'])
    ap.add_argument('--group')
    ap.add_argument('--job')
    ap.add_argument('--force', action='store_true')
    ap.add_argument('--dry-run', action='store_true')
    args = ap.parse_args()

    api_key = os.getenv('XAI_API_KEY')
    if not api_key and not args.dry_run:
        raise SystemExit('XAI_API_KEY is required')

    jobs = load_jobs()
    if args.stage:
        jobs = [j for j in jobs if j['stage'] == args.stage]
    if args.group:
        jobs = [j for j in jobs if j['group'] == args.group]
    if args.job:
        jobs = [j for j in jobs if j['job_id'] == args.job]
    if not jobs:
        raise SystemExit('No matching jobs')

    for j in jobs:
        refs = [ROOT / p for p in j['references']]
        missing = [str(p) for p in refs if not p.exists()]
        if missing:
            print(f"SKIP {j['job_id']}: missing reference(s): {', '.join(missing)}")
            continue
        out_dir = RAW / j['job_id'].lower()
        out_dir.mkdir(parents=True, exist_ok=True)
        prompt = j['prompt']
        print(f"{j['job_id']} {j['asset_id']} mode={j['mode']} ratio={j['aspect_ratio']} res={j['resolution']} refs={len(refs)}")
        if args.dry_run:
            continue
        for variant in range(1, int(j.get('variants',1)) + 1):
            out = out_dir / f"v{variant:02d}.png"
            meta = out_dir / f"v{variant:02d}.json"
            if out.exists() and not args.force:
                print(f'  exists: {out.name}')
                continue
            payload = {
                'model': MODEL,
                'prompt': prompt,
                'aspect_ratio': j['aspect_ratio'],
                'resolution': j['resolution'],
                'response_format': 'b64_json',
            }
            if refs:
                endpoint = API_BASE + '/images/edits'
                images = [{'type':'image_url','url':data_uri(p)} for p in refs]
                if len(images) == 1:
                    payload['image'] = images[0]
                else:
                    payload['images'] = images
            else:
                endpoint = API_BASE + '/images/generations'
            response = request_json(endpoint, payload, api_key)
            items = response.get('data') or []
            if not items:
                raise RuntimeError(f"Empty image response for {j['job_id']}: {response}")
            save_item(items[0], out)
            meta_payload = {
                'job_id': j['job_id'],
                'asset_id': j['asset_id'],
                'model_requested': MODEL,
                'model_returned': response.get('model'),
                'prompt_sha256': hashlib.sha256(prompt.encode('utf-8')).hexdigest(),
                'aspect_ratio': j['aspect_ratio'],
                'resolution': j['resolution'],
                'references': j['references'],
                'usage': response.get('usage'),
                'respect_moderation': response.get('respect_moderation'),
                'generated_unix': int(time.time()),
            }
            meta.write_text(json.dumps(meta_payload, indent=2, ensure_ascii=False), encoding='utf-8')
            print(f'  saved: {out}')

if __name__ == '__main__':
    main()
