# 素材來源與授權

## 3D 道具（art/m/*.glb）
來源：[Poly Haven](https://polyhaven.com)，授權 **CC0**（公眾領域，可商用、免署名）。
已離線減面、量化並把貼圖轉成 512px WebP 以降低手機負擔。

| 檔案 | Poly Haven 原始素材 |
|---|---|
| barrel_03.glb | https://polyhaven.com/a/barrel_03 |
| concrete_road_barrier_02.glb | https://polyhaven.com/a/concrete_road_barrier_02 |
| metal_jerrycan.glb | https://polyhaven.com/a/metal_jerrycan |
| propane_tank.glb | https://polyhaven.com/a/propane_tank |
| cardboard_box_01.glb | https://polyhaven.com/a/cardboard_box_01 |
| plastic_crate_02.glb | https://polyhaven.com/a/plastic_crate_02 |
| portable_generator.glb | https://polyhaven.com/a/portable_generator |
| ammo_box.glb | https://polyhaven.com/a/ammo_box |
| wooden_military_crate.glb | https://polyhaven.com/a/wooden_military_crate |
| old_military_crate.glb | https://polyhaven.com/a/old_military_crate |
| utility_box_02.glb | https://polyhaven.com/a/utility_box_02 |
| medical_box.glb | https://polyhaven.com/a/medical_box |
| metal_toolbox.glb | https://polyhaven.com/a/metal_toolbox |

## 其他既有素材
art/t、art/s、art/g、art/i、snd、soldier.glb 為專案原有素材，來源未在此記錄。

## 士兵模型（soldier.glb）
外觀網格與貼圖來源：[Grab3D「Soldier」](https://grab3d.com/models/characters/soldier/)，授權 **CC0**。
已在 Blender 中擺成 T 字姿勢、減面到約 1.25 萬三角形、貼圖縮成 1024px，並把權重綁到原本的 Mixamo 骨架與動作（Idle/Walk/Run），所以遊戲裡的動作與命中判定不變。
soldier_lod.json 為用 meshoptimizer 重新產生的遠距簡化索引。

## Guns (first-person models, art/g3/)

Downloaded from Sketchfab, licensed CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Changes: reoriented, rescaled, stray parts removed, meshes merged, simplified, textures resized to 1024 px WebP.

| Game item | Model | Author | Source |
|---|---|---|---|
| ar | HK 416 A7 (free download) | r4m (r4m) | https://sketchfab.com/3d-models/hk-416-a7-free-download-a16768f0ffa24737a4fe324a411cfbd9 |
| k74 | AK-74M Assault Rifle | FJH (FJH) | https://sketchfab.com/3d-models/ak-74m-assault-rifle-9084c3bae8224d338103997bc3101480 |
| smg | MP5 Submachine Gun | Rotuma (Rotuma) | https://sketchfab.com/3d-models/mp5-submachine-gun-a73b61932a0e4eecb5db5c63c158aa24 |
| p9 | Heckler & Koch USP Pistol | Urpo (Urpo) | https://sketchfab.com/3d-models/heckler-koch-usp-pistol-972e3643000246e8959a6df509557bcc |
| r50 | Desert Eagle | ELIZION (ELIZION) | https://sketchfab.com/3d-models/desert-eagle-cabde59f5cf24effaf80536e35d04e95 |
| vk9 | KRSV VECTOR | h1ggs (h1ggs) | https://sketchfab.com/3d-models/krsv-vector-609166faf8e5416f957c88e0af657e09 |
| br17 | FN Scar-L Assault Rifle | Hitansh 3D (Hitansh_3DArtist) | https://sketchfab.com/3d-models/fn-scar-l-assault-rifle-ea1823de59684fd596d9f6726382f948 |
| l46 | LMG | DJMaesen (bumstrum) | https://sketchfab.com/3d-models/lmg-8c24d7374ea64bdab1c30f49c69d5ed8 |
| dmr | M-14 socom | Josh (jmdgameartist) | https://sketchfab.com/3d-models/m-14-socom-9ae6939a41db42d7bd4feaeb220d3f09 |
| s98 | M24 Sniper Rifle - Custom Scope | M37_R (ahmettanju.2013) | https://sketchfab.com/3d-models/m24-sniper-rifle-custom-scope-84b72eaf37a54ecb945017e3955455a0 |
| sg | Remington 870 Shotgun | Andrei Milin (milinam2002) | https://sketchfab.com/3d-models/remington-870-shotgun-6db0ad4764d14eee8f063eea3600071b |
| sa12 | KOMRAD 12 SAIGA 12 | Danya (dsamuta) | https://sketchfab.com/3d-models/komrad-12-saiga-12-2bd3f94f5ba34188a7dfb02fe45445c1 |

## Sky (art/env/)

`sky.jpg` and `sky_512.hdr` are cut down from a Poly Haven HDRI (CC0, https://polyhaven.com/hdris).

## Ground textures (art/t/ground_forest.jpg, art/t/ground_dry.jpg)

Poly Haven CC0: `forrest_ground_01`, `grass_ground` (https://polyhaven.com/textures), brightness adjusted.

## Gun inventory icons (art/i/<gun>.webp)

Rendered from the CC BY gun models listed above.
