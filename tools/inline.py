#!/usr/bin/env python3
"""把 art/、snd/、soldier.* 這些素材檔重新塞回 index.html，產生單一檔案版本（離線或只能上傳單檔時用）。
用法：python3 tools/inline.py  →  輸出 dist/index.html"""
import base64, json, os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
files = {}
for top in ('art', 'snd'):
    for d, _, fs in os.walk(os.path.join(root, top)):
        for f in fs:
            p = os.path.relpath(os.path.join(d, f), root).replace(os.sep, '/')
            files[p] = base64.b64encode(open(os.path.join(root, p), 'rb').read()).decode()
for p in ('soldier.glb', 'soldier_lod.json'):
    if os.path.exists(os.path.join(root, p)):
        files[p] = base64.b64encode(open(os.path.join(root, p), 'rb').read()).decode()
marker = 'window.__A={}'
if marker not in src:
    sys.exit('找不到 window.__A={}，index.html 可能已經是單檔版本')
out = src.replace(marker, 'window.__A=' + json.dumps(files, separators=(',', ':')), 1)
os.makedirs(os.path.join(root, 'dist'), exist_ok=True)
open(os.path.join(root, 'dist', 'index.html'), 'w', encoding='utf-8').write(out)
print('dist/index.html', round(len(out) / 1e6, 1), 'MB,', len(files), 'files')
