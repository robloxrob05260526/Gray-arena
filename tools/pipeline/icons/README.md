# Item icon pipeline

`python3 get.py <key> sf:<sketchfab uid>|ph:<polyhaven id>` downloads to dl/<key>/. `icon2.html` (three.js r160 page) + `node icon2.cjs [keys]` render each model with the per-key options in cfg.json (only/hide/idx part filters, az/el view, tint, pad) to r/<key>.png; then crop and save as art/i/<key>.webp (max 512 px). cand.py builds Sketchfab candidate contact sheets.
