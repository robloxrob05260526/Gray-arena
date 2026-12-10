# Loot container pipeline

`dl.sh <name> <sketchfab uid>` (run from a folder with `dl/`) downloads candidates; `cand.txt` lists the ones that were looked at.
`node mk.mjs [keys]` reads `ctable.json` and writes `out/<key>.glb` + `out/meta.json`; copy the glbs to `art/c/` and paste meta into `CMETA` in index.html (size xyz, min xyz, pivot xyz, kind).

Per entry: `src` (dl/<src>.glb), `up`/`yaw` (front of the container -> +Z), size by `w` (x) / `h` (y) / `len` (z) / `dims`,
moving part chosen by `pnodes` (node-name regex), `nbox` (whole primitives whose centre is in the box) or `tbox` (triangles whose 3 vertices are in the box; `tcen` = by centroid).
Boxes and `pivot` are fractions of the size (x,z in -0.5..0.5, y in 0..1). `kind`: lid (rotates -x about the back hinge), door+ / door- (rotates about y), drawer (slides +z).
`pclose` rotates an open part shut (radians about x), `nshift` moves source nodes (close drawers modelled open), `target` = triangle budget, `ds` double-sided (needed when the shell has no inside), `lin`/`tint`/`mod` recolour textures.
`view.html` + `shot.cjs` render contact sheets (`file.glb:az:el:open=lid|door+|door-|drawer`); `tree.mjs` lists nodes.
Game side: `CVAR` picks a look per container from its position (hsh), `ctpl()` loads each glb once and `cvis()` adds the meshes; collision is an invisible box from CMETA.
