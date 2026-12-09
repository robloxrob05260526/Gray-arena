# First-person gun models (art/g3/)

1. `final.txt` lists game key + Sketchfab uid. Download each model's GLB with the Sketchfab download API into `dl/<key>.glb`.
2. `node norm.mjs [keys…]` (needs @gltf-transform/core, extensions, functions, meshoptimizer, sharp) writes `out/<key>.glb`:
   rotated per `table.json` (muzzle toward -Z before the flip, +Y up), stray parts removed, scaled to real length `len` (metres),
   origin at the muzzle bore, gun extending toward +Z; mag meshes renamed `MAG_*`; everything else except sights merged; simplified (`ratio`); textures 1024 WebP.
3. Copy `out/*.glb` to `art/g3/`. The game (`realGun` in index.html) fits each model between the procedural muzzle and stock end, and uses `G3H` (grip / handguard position as a fraction of length) for the hands.
