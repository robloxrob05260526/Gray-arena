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
art/t、art/s、art/g、art/i、snd/m_* 為專案原有素材，來源未在此記錄。

## 士兵模型（soldier.glb）
This work is based on "Modern Soldier" (https://sketchfab.com/3d-models/modern-soldier-358b4fb07f0146cb9b9063342db5897a) by Blue Spirit (https://sketchfab.com/Blue-Spirit) licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).
修改內容：19 個材質合併成單一貼圖集（顏色 2048、法線 1024、粗糙/金屬 512）、分部位減面到約 1.4 萬三角形、轉向並對位到原本的 Mixamo 骨架、作戰服加厚、權重轉移後綁到骨架；遊戲內再依兵種重新上色。腳本在 tools/pipeline/soldier_new/。
soldier_lod.json 為用 meshoptimizer 重新產生的遠距簡化索引。
（舊版 soldier.glb 為 Grab3D「Soldier」CC0 掃描模型，2026-12-10 起不再使用。）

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
| k47 | AKM Assault Rifle (Game Ready Model) | kennethtzh (kennethtzh) | https://sketchfab.com/3d-models/akm-assault-rifle-game-ready-model-8b6ce77441f8446786e0680d61d327db |
| pdw | P90 | Rotuma (Rotuma) | https://sketchfab.com/3d-models/p90-82d8b9f1e02b48f9b012698dcfa3352b |
| sv | SVD (Dragunov sniper rifle) | LeroyCake (leroycake) | https://sketchfab.com/3d-models/svd-dragunov-sniper-rifle-2ac78fb5a0eb40f5a02a5b0a9f566abf |
| m45 | M1911 pistol | e.belous (egorbelous) | https://sketchfab.com/3d-models/m1911-pistol-80a0b8a6c4314da4a7b3a7cfe6cec1d4 |
| l338 | AWM | ErhanMatur (erhanmatur) | https://sketchfab.com/3d-models/awm-bacc05ad5c074c9daa3aa7ca02766a6c |

## Sky (art/env/)

`sky.jpg` and `sky_512.hdr` are cut down from a Poly Haven HDRI (CC0, https://polyhaven.com/hdris).

## Ground textures (art/t/ground_forest.jpg, art/t/ground_dry.jpg)

Poly Haven CC0: `forrest_ground_01`, `grass_ground` (https://polyhaven.com/textures), brightness adjusted.

## Gun inventory icons (art/i/<gun>.webp)

Rendered from the CC BY gun models listed above.

## Vehicles, containers, rail cars (art/m/v_*.glb)

Downloaded from Sketchfab, licensed CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Changes: reoriented, rescaled to real-world size, meshes merged, simplified, textures resized to 1024 px WebP; container texture recoloured and its painted lettering removed.

| File | Model | Author | Source |
|---|---|---|---|
| v_wreck1 | Destroyed Car 03 / Backrooms Car (Gameready ver) | kryik1023 | https://sketchfab.com/3d-models/destroyed-car-03-backrooms-car-gameready-ver-efc4dfe2c7284a64bc9281eb4f61d402 |
| v_wreck2 | Fancy Car(Destroyed) | rajibkc | https://sketchfab.com/3d-models/fancy-cardestroyed-eb0941fd91e64707b2cc0917bff204e2 |
| v_burnt1, v_burnt2 | Burned-out Cars | kryik1023 | https://sketchfab.com/3d-models/burned-out-cars-701066df6b914fd08318524c7ccd96a7 |
| v_van | (FREE) Żuk 3D model | lionsharp | https://sketchfab.com/3d-models/free-zuk-3d-model-bb4OJb5V4L0hgYjM3vtGvPB7ZMt |
| v_ural | Ural 4320 | davidbroutian | https://sketchfab.com/3d-models/ural-4320-f953c51a5dbc4a15949f4dcc0905c4e8 |
| v_bus | Abandoned Wrecked Bus | BytesCrafter | https://sketchfab.com/3d-models/abandoned-wrecked-bus-0cbd1d8122f442d0a3a4b8a6df4f0e2e |
| v_cont | Freight shipping container - Rusted | sousinho | https://sketchfab.com/3d-models/freight-shipping-container-rusted-2b787d1a02174d0bbca9eac34eb3a486 |
| v_boxcar1 | Train boxcar | zairiqzairiq | https://sketchfab.com/3d-models/train-boxcar-1b6187fe9fdf443a9579e1775cc3343e |
| v_boxcar2 | Railway Boxcar Freight Wagon | saadthedesigner314 | https://sketchfab.com/3d-models/railway-boxcar-freight-wagon-detailed-3d-model-6cede42e50cc4042addfbedac1311551 |

## Helmet / armor icons (art/i/h4–h6, a5, a6)

Rendered from Sketchfab models, CC BY 4.0:

| Item | Model | Author | Source |
|---|---|---|---|
| h4 | Tactical Helmet with Headset (Game-Ready) | Exactly (txyrm70) | https://sketchfab.com/3d-models/tactical-helmet-with-headset-game-ready-82adf376164f4d99a4e0b2949930e2ad |
| h5 | V.I.P.R Tactical Helmet System | KallMor (kallmor) | https://sketchfab.com/3d-models/vipr-tactical-helmet-system-0dca440a0d8649aabb1de9ca5b5f2d35 |
| h6 | Spetsnaz Ballistic Helmet // Concept | KPrenders (kp_renders) | https://sketchfab.com/3d-models/spetsnaz-ballistic-helmet-concept-469cb9a13815463ea03fd93eb90f6c4f |
| a5 | Modern Tactical Vest / Plate Carrier | Exactly (txyrm70) | https://sketchfab.com/3d-models/modern-tactical-vest-plate-carrier-abe8e567ae72431384ee7535845b6f45 |
| a6 | Military Armor 3D Model | Exactly (txyrm70) | https://sketchfab.com/3d-models/military-armor-3d-model-7cab57de2b844a60a43af4fd8b61a4a4 |

## Collectible icons (art/i/pliers, bulb, cans, gmask, dwatch, mmeter, goblet, binoc, radio, compass, ccase, laptop, pwatch, vcam, dagger, bronze, bust, moonr, spinst)

Rendered from Poly Haven CC0 models (https://polyhaven.com/models): pliers, lightbulb_01, russian_food_cans_01, old_gas_mask, digital_wrist_watch, retro_multimeter, brass_goblets, binoculars, vintage_radio_transceiver, seadogs_compass, cigarette_case, classic_laptop, vintage_pocket_watch, vintage_video_camera, ornate_medieval_dagger, bronze_whale_statue, marble_bust_01, moon_rock_01, vintage_spacecraft_instrument.

## Ammo icons (art/i/am_*.webp)

Procedural cartridges (three.js lathe geometry), made for this game.

## 士兵動作（art/anim/soldier_anim.json）
來源：Quaternius「[Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html)」Standard 版，授權 **CC0**（公眾領域）。
使用的動作：Idle_Loop、Walk_Loop、Jog_Fwd_Loop、Sprint_Loop、Crouch_Idle_Loop、Crouch_Fwd_Loop、Jump_Loop、Death01，以及 Pistol_Idle_Loop 的握槍手指。
已用 tools/pipeline/anim/retarget.js 重定向到 soldier.glb 的 Mixamo 骨架（世界座標旋轉差、髖部位移依腿長縮放），手指只保留單一姿勢以減少檔案大小。
## Item icons (art/i/*.webp, rendered from 3D models)

Rendered in three.js with studio lighting. Sketchfab models are CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/); Poly Haven models are CC0. Changes: parts isolated, recoloured where noted (jade, phase), rendered to 2D.

| Icon(s) | Model | Author | Source | License |
|---|---|---|---|---|
| a1 | Vest | eKross | https://sketchfab.com/3d-models/vest-a1a17b557c464838b9e770d3d5099d54 | CC BY |
| a2 | Combat Vest | csheffield | https://sketchfab.com/3d-models/combat-vest-ce92c014efd140deb6e918b3c59bf539 | CC BY |
| a3 | Modern Tactical Vest / Plate Carrier | txyrm70 | https://sketchfab.com/3d-models/modern-tactical-vest-plate-carrier-abe8e567ae72431384ee7535845b6f45 | CC BY |
| a4 | Tactical Plate Carrier Vest - Game Ready | txyrm70 | https://sketchfab.com/3d-models/tactical-plate-carrier-vest-game-ready-3b51e6329dbb4b0aa14e43f12eb6c42a | CC BY |
| ag | Low-Poly Magpul AFG | notcplkerry | https://sketchfab.com/3d-models/low-poly-magpul-afg-a92a52cbb5854f7c8e33507f579073f7 | CC BY |
| antib | Medicines | person-x | https://sketchfab.com/3d-models/medicines-c071c69e73b0495692703cae47d21611 | CC BY |
| arep | Tactical Pouch, #PBR# | yronthal | https://sketchfab.com/3d-models/tactical-pouch-pbr-e1a44f3ce11b4adfa6cd65270db3b767 | CC BY |
| b1 | Old Soviet Backpack | twilightfox | https://sketchfab.com/3d-models/old-soviet-backpack-bb89dfa7ec13478e85645497dfeafdcd | CC BY |
| b2 | military_backpack_-_italian_army__-_free | inreality | https://sketchfab.com/3d-models/military-backpack---italian-army----free-2b4e4303a4ec42f69c3c91c16ea72828 | CC BY |
| b3 | Tactical Backpack 1T | yronthal | https://sketchfab.com/3d-models/tactical-backpack-1t-62728f54804a4c5fa082bf0fed4f49e3 | CC BY |
| band | Worn bandages | sousinho | https://sketchfab.com/3d-models/worn-bandages-4de901157af74589b7e30156797d2e8b | CC BY |
| cigar | Red Dot Cigar Box | IUI-UniversityLibrary | https://sketchfab.com/3d-models/red-dot-cigar-box-bf5152c1f1fc44f4a81dbca1d502304c | CC BY |
| core | Sci Fi Power Cell | roger.soucy | https://sketchfab.com/3d-models/sci-fi-power-cell-814eedf8b7b345948d733f4f923cbecf | CC BY |
| drone | Quadrocopter 2 | yanix | https://sketchfab.com/3d-models/quadrocopter-2-6885c5f1a68148e1b2b3a4f69b8b3d70 | CC BY |
| gold | Gold Bar Single | arpitsaini003 | https://sketchfab.com/3d-models/gold-bar-single-07cee58f90b64f8195f0279e97dea53e | CC BY |
| gpu | GeForce 256 GPU | TymonG | https://sketchfab.com/3d-models/geforce-256-gpu-bd441b3653fa425e9fc80c931aa3cbd6 | CC BY |
| gren | M69 Frag Grenade | rileylewandowski | https://sketchfab.com/3d-models/m69-frag-grenade-e94d90f68bdb4fd68d7a0aac6d9c5dd0 | CC BY |
| battery | Battery 12v DC | LtxxwSibeRia | https://sketchfab.com/3d-models/battery-12v-dc-4f2331084ef24a759580091ff7575fc0 | CC BY |
| chip | Circuit Board TI | vanart | https://sketchfab.com/3d-models/circuit-board-ti-1f42057bfd3a4a7da383f935576268bb | CC BY |
| h2 | PBR Tactical Helmet | simoncoenen | https://sketchfab.com/3d-models/pbr-tactical-helmet-ad5de2de22af429cbcaf2a96e3520b80 | CC BY |
| h3 | altyn_helmet | B4_Cobra | https://sketchfab.com/3d-models/altyn-helmet-f29ab6e7e9684411b82125d3ae5154f6 | CC BY |
| heart | Realistic Human Heart | neshallads | https://sketchfab.com/3d-models/realistic-human-heart-3f8072336ce94d18b3d0d055a1ece089 | CC BY |
| ifak | Tactical FIRST AID KIT | ruskoschey | https://sketchfab.com/3d-models/tactical-first-aid-kit-011c33c121284bc88bb765a85511dae1 | CC BY |
| jade | Open Source Buddha | norgeotloic | https://sketchfab.com/3d-models/open-source-buddha-98fcee769d8040f8a86b9e58e60f76db | CC BY |
| laser | Zenitco / Зенит Perst 4 Laser Sight Attachment | valterjherson1 | https://sketchfab.com/3d-models/zenitco-perst-4-laser-sight-attachment-3ebaa8bc75c34a538f4dd28e33eda119 | CC BY |
| h1 | M1 Helmet | Efarys | https://sketchfab.com/3d-models/m1-helmet-6131ae334da74d279af337839fddee22 | CC BY |
| hdd | SSD NoName Sata | hlupich | https://sketchfab.com/3d-models/ssd-noname-sata-5a182a80361f407e965adaaee077e3cd | CC BY |
| morph | Autoinjector | MilchFrische | https://sketchfab.com/3d-models/autoinjector-e426b178833847919a1ba24381d0066b | CC BY |
| stim | Medical Syringe | AlexOlTroi | https://sketchfab.com/3d-models/medical-syringe-22e711221a094a48a6ffe826d3fd6185 | CC BY |
| nvg | AB NightVision Goggle | Netraraj | https://sketchfab.com/3d-models/ab-nightvision-goggle-b5e66700ecad4bcfb86d08298b66252b | CC BY |
| pain | Pill Bottle | stfuaahil | https://sketchfab.com/3d-models/pill-bottle-c5bfdf003ead4c4793f4e9b93a9b1b79 | CC BY |
| phase | Ice Cluster2 (free) | chrismartin1337 | https://sketchfab.com/3d-models/ice-cluster2-free-eb83bbed188e47bf9910b08e41e2956b | CC BY |
| satphone | Portable Radio – Walkie Talkie (Dual Band) | oblivionhero | https://sketchfab.com/3d-models/portable-radio-walkie-talkie-dual-band-0b44c0e7c01c4ba883d748640c022d8e | CC BY |
| screw | Nuts And Bolts | ryankingart | https://sketchfab.com/3d-models/nuts-and-bolts-12be63d7149444a69ccc6ab81f52439d | CC BY |
| surg | SURGICAL INSTRUMENT | ferofluid | https://sketchfab.com/3d-models/surgical-instrument-2971a44d334b45ff926792e92a6bcee7 | CC BY |
| tablet | Scifi Tablet | Blender3D | https://sketchfab.com/3d-models/scifi-tablet-dc7caedb09dc4e6aa6f9cf9da045a323 | CC BY |
| tape | Duct Tape | kuroderuta | https://sketchfab.com/3d-models/duct-tape-cc5c8dfdcad44c6d83c0c197d5d24f77 | CC BY |
| usb | USB Flash Drive | artikdev | https://sketchfab.com/3d-models/usb-flash-drive-b7cfb7e2809e4c64afb713140c982489 | CC BY |
| energy | HexaBerry Soda Cans | hexabear2020 | https://sketchfab.com/3d-models/hexaberry-soda-cans-96aa6a20264848ab9c5be2478594ec44 | CC BY |
| ammo | ammo_box | Poly Haven | https://polyhaven.com/a/ammo_box | CC0 |
| board | circuit_board | Poly Haven | https://polyhaven.com/a/circuit_board | CC0 |
| bottle | wine_bottles_01 | Poly Haven | https://polyhaven.com/a/wine_bottles_01 | CC0 |
| camera | Camera_01 | Poly Haven | https://polyhaven.com/a/Camera_01 | CC0 |
| cig | cigarette_pack | Poly Haven | https://polyhaven.com/a/cigarette_pack | CC0 |
| fuel | metal_jerrycan | Poly Haven | https://polyhaven.com/a/metal_jerrycan | CC0 |
| docs | binder_notebook | Poly Haven | https://polyhaven.com/a/binder_notebook | CC0 |
| lighter | vintage_lighter | Poly Haven | https://polyhaven.com/a/vintage_lighter | CC0 |
| med | medical_box | Poly Haven | https://polyhaven.com/a/medical_box | CC0 |
| statue | horse_statue_01 | Poly Haven | https://polyhaven.com/a/horse_statue_01 | CC0 |
| vase | antique_ceramic_vase_01 | Poly Haven | https://polyhaven.com/a/antique_ceramic_vase_01 | CC0 |

## 第三人稱槍模（art/g3w/*.glb）
與上方 art/g3 同一批 Sketchfab CC BY 4.0 模型（作者見上表），另外減面到約 1.3k 三角形、貼圖縮成 256px WebP，給 AI 與其他玩家手上的槍用。

## Item icons, 2026-12-10 realism pass (art/i/*.webp)

Rendered in three.js (tools/pipeline/icons, cfg.json). Sketchfab models are CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Changes: parts isolated, phone screen blanked, rendered to 2D. `lbar`, `sbar`, `hstop` are procedural (made for this game, icon2.html PROC).

| Icon | Model | Author | Source |
|---|---|---|---|
| cpu | 3D PBR Quantum GenX3 Processor / CPU (Imaginary) | mustafaozgen | https://sketchfab.com/3d-models/3d-pbr-quantum-genx3-processor-cpu-imaginary-a50bafa2d9914caa9bf185cd16e6935f |
| gren | M67 | Firewarden | https://sketchfab.com/3d-models/m67-52dc34ff97984927b0322326e3171467 |
| sample | Blood tube vacutainer | sinnervoncrawsz | https://sketchfab.com/3d-models/blood-tube-vacutainer-f8ab14f2d03d475285637e10e5b5133d |
| vg | ALFA mod 4 RIOT | heavypayload | https://sketchfab.com/3d-models/alfa-mod-4-riot-a3d66ae7c690404cacc07ddc63fa3b21 |
| hstock | MAB GEN2 stock | heavypayload | https://sketchfab.com/3d-models/mab-gen2-stock-f8b712a315254354963e9713e6e3a9ed |
| lstock | Zenitco PT-1 Stock Lowpoly | valterjherson1 | https://sketchfab.com/3d-models/zenitco-pt-1-stock-lowpoly-1-cf00001c4bdb4b0382d63dfa0a0adef0 |
| thermal | FLIR E5 | rubiez | https://sketchfab.com/3d-models/flir-e5-c5c37e8cd607424fbdb06c7ae2924924 |
| morph | Morphine Auto Injector | doodyk2019 | https://sketchfab.com/3d-models/morphine-auto-injector-338fcd5ea9de466ab71641ff9f528724 |
| phone | Cell Phone | MattGilchrist | https://sketchfab.com/3d-models/cell-phone-793b092deff04d9fae3a368230bbc06f |
| energy | Beer can | illusive_skarwing | https://sketchfab.com/3d-models/beer-can-b3257907af8248ab99cd27ff8c6a86d1 |

## 改槍配件圖示（2026-12-10 第二批，art/i/*.webp）

Rendered in three.js (tools/pipeline/icons, cfg.json). Sketchfab models are CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Changes: parts isolated, recoloured (sgrip, tgrip, flight, ldm), rendered to 2D. `cmag` reuses the lmag model twice. `tcomp`, `mbrake`, `hbar`, `pbar`, `ibar` are procedural (made for this game, icon2.html PROC).

| Icon | Model | Author | Source |
|---|---|---|---|
| mrd | (PBR) Mini Red Dot | Ericwallbank | https://sketchfab.com/3d-models/pbr-mini-red-dot-3527f5608bca4a90869e7a1c385c3d29 |
| x8 | 8x Tactical Scope / Rifle Sight | sumitsvlv | https://sketchfab.com/3d-models/8x-tactical-scope-rifle-sight-bb642aa00c214546974e764b1cff8ede |
| osup | Silencers Pack 1 | pedrobelthori | https://sketchfab.com/3d-models/silencers-pack-1-e96a019757a6440390edfef888f0867e |
| bipod | Harris Bipod (Low-Poly) | GoldbergR | https://sketchfab.com/3d-models/harris-bipod-low-poly-daa7dd1e247e453496974a5d252396f4 |
| sgrip | Tango_down_stubby_grip | artist_dudu | https://sketchfab.com/3d-models/tango-down-stubby-grip-8b676e29ee0e46f1a4948aa5ad3a45c8 |
| tgrip | TAC Vertical grip | artist_dudu | https://sketchfab.com/3d-models/tac-vertical-grip-cf61913aeb2d422da63ba5d21aa09b1e |
| lmag, cmag | Magpul PMAG M3 Magazine | RendyK | https://sketchfab.com/3d-models/magpul-pmag-m3-magazine-8f31e94190134b6b8a7242dcc2f6d597 |
| xmag | 60 Rounds Ak Magazine | dimas.karmanov | https://sketchfab.com/3d-models/60-rounds-ak-magazine-5c94f139a2f5466ab889508bcbbd950b |
| wstock | AKM stock | Diamonddogkz | https://sketchfab.com/3d-models/akm-stock-d55e6f5c8a454d9fb2c06eb1e89770e9 |
| mstock | AR15 M4 M16 Sniper Rifle Stock | Socksthecat | https://sketchfab.com/3d-models/ar15-m4-m16-sniper-rifle-stock-98cda92940374da49c55d62f3b2f5a2a |
| flight | Surefire M952V Weapon Light | RedRogueXIII | https://sketchfab.com/3d-models/surefire-m952v-weapon-light-208f42ab474b40f08453ee8df016a8e6 |
| ldm | PEQ-15 | martintruong | https://sketchfab.com/3d-models/peq-15-10297c09417949e8ac10ea6ededee68b |
## Loot containers (art/c)

In-world loot containers (tools/pipeline/containers: mk.mjs + ctable.json). Sketchfab models under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) unless noted; med_wood is CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/) and the modified file art/c/med_wood.glb is shared under the same license. Changes: lid/door/drawer split into a separate hinged part, open parts closed, rescaled, simplified, textures recompressed (safe_heavy recoloured).

- art/c/{vault_a,safe_heavy}.glb — "Heavy Duty Steel Safe with Digital Keypad" by MK2468 (https://sketchfab.com/3d-models/heavy-duty-steel-safe-with-digital-keypad-6fc5ead0c035452c9876e683b2d460c5), CC Attribution
- art/c/{safe_iron}.glb — "Antique Iron Safe" by pixelgrapher (https://sketchfab.com/3d-models/antique-iron-safe-196cf0d3d5094b50874dbf51064a7d3e), CC Attribution
- art/c/{safe_kp}.glb — "Safe model" by Jusai (https://sketchfab.com/3d-models/safe-model-4803501357d74061b7ae818cad809c31), CC Attribution
- art/c/{tool_blue}.glb — "Metal Tool Box Photoscan PBR" by Kless (https://sketchfab.com/3d-models/metal-tool-box-photoscan-pbr-9eaaee2e4aaa46849346407d26d7a2ba), CC Attribution
- art/c/{tool_red}.glb — "Old Tool Box" by Марк (https://sketchfab.com/3d-models/old-tool-box-31b3d48ddc8f4b40a4099647fa016305), CC Attribution
- art/c/{wpn_green}.glb — "Soviet Weapons Ammo Crate Box Animated Low Poly" by lil_bentley (https://sketchfab.com/3d-models/soviet-weapons-ammo-crate-box-animated-low-poly-e8566467ba3f4dffb686a669add07b3f), CC Attribution
- art/c/{wpn_case}.glb — "Military crate" by Noah (https://sketchfab.com/3d-models/military-crate-b658f15a9708442c956f5d0baa0ea665), CC Attribution
- art/c/{wpn_wood}.glb — "FREE Old war ammo case WW1-WW2" by remidoes3d (https://sketchfab.com/3d-models/free-old-war-ammo-case-ww1-ww2-d5d50decc3464768ad979bbee29e51af), CC Attribution
- art/c/{med_red}.glb — "First aid box" by N4N (https://sketchfab.com/3d-models/first-aid-box-1427d011f6ea4ad89f377380f379698e), CC Attribution
- art/c/{med_wood}.glb — "Medical Crate [derivative]" by romullus (https://sketchfab.com/3d-models/medical-crate-derivative-54c8842fd98845ea88147001f61e2dc9), CC Attribution-ShareAlike
- art/c/{med_kit}.glb — "Medical First Aid Emergency Kit" by RayznGames (https://sketchfab.com/3d-models/medical-first-aid-emergency-kit-d588fee3c3a94c0d82884c2fc1505e9c), CC Attribution
- art/c/{pc_case}.glb — "Basic PC case" by Sousinho (https://sketchfab.com/3d-models/basic-pc-case-2869fb18575d49128a3115d42d5d3826), CC Attribution
- art/c/{pc_tower}.glb — "PC Tower" by Aroy (https://sketchfab.com/3d-models/pc-tower-ce36e083019d4ed2a4ea883648c2791a), CC Attribution
- art/c/{pc_server}.glb — "Server Rack" by Spellkaze (https://sketchfab.com/3d-models/server-rack-62f6779cb7e448b19aaf58544c3c7218), CC Attribution
- art/c/{drw_file}.glb — "File Cabinet" by Siberia (https://sketchfab.com/3d-models/file-cabinet-f0742791a0ea432db1f432c24de83867), CC Attribution
- art/c/{drw_green}.glb — "Rusty Filing Cabinet" by Amiel Goco (https://sketchfab.com/3d-models/rusty-filing-cabinet-619484b78fbe449ea5c0cdb68e8f2bd6), CC Attribution
- art/c/{drw_black}.glb — "File Cabinets-Freepoly.org" by Freepoly.org (https://sketchfab.com/3d-models/file-cabinets-freepolyorg-5baf2ce73afb40dc9d04035f2fbcfa6e), CC Attribution

## 第 7 稀有度「神話」收藏品圖示（art/i，由 3D 模型算圖）
- art/i/crown.webp — "A regal crown" by nickhavas (https://sketchfab.com/3d-models/a-regal-crown-22a8606de16345729947b7ec10c655d4), CC Attribution
- art/i/fegg.webp — "Fabergé „Blender“ Style" by smice (https://sketchfab.com/3d-models/faberge-blender-style-aec36711ba55436ba74bf4b316a83037), CC Attribution
- art/i/gmaya.webp — "Ancient Golden Mayan mask" by jungle_jim (https://sketchfab.com/3d-models/ancient-golden-mayan-mask-2f39da21aab44cd5a9454a40b3c5669b), CC Attribution
- art/i/buddha.webp — "Tibetan Amoghasiddhi Buddha, 13th C CE" by artsmia / Minneapolis Institute of Art (https://sketchfab.com/3d-models/tibetan-amoghasiddhi-buddha-13th-c-ce-a2c46e73a9294f32ab12520c6b87a079), CC0
- art/i/opaint.webp — "Oil on Canvas of Caroline S. Harrison - Preview" by IUI-UniversityLibrary (https://sketchfab.com/3d-models/oil-on-canvas-of-caroline-s-harrison-preview-a3647f7a23a0455b8c0eb155f7157e10), CC Attribution

## 核心設施（室內核心區，art/m/c_*.glb，tools/pipeline/core/props 產生）
- art/m/c_rack.glb — "Network Server Rack" by ngdkh (https://sketchfab.com/3d-models/network-server-rack-3b15fb8779274844b54e63a40194d450), CC Attribution
- art/m/c_unit.glb — "Server rack" by Crysis007-94 (https://sketchfab.com/3d-models/server-rack-5320622f6c0741b7aed399bfa2965dc4), CC Attribution
- art/m/c_wallcon.glb — "Large Wall-Mounted Computer Console" by dradnon (https://sketchfab.com/3d-models/large-wall-mounted-computer-console-298b7d9b68064618a3819d1a8fae4baf), CC Attribution
- art/m/c_cab.glb — "Armored Cabinet" by rayferric (https://sketchfab.com/3d-models/armored-cabinet-d16736e243904210b938590a42c8ea88), CC Attribution
- art/m/c_{crane,hlamp,wlamp,cam,ext,pbox,shelf,mrack,desk,cart,comp,shutter}.glb — Poly Haven (https://polyhaven.com) CC0: overhead_crane, hanging_industrial_lamp, industrial_wall_lamp, security_camera_01, korean_fire_extinguisher_01, power_box_01, steel_frame_shelves_02, worn_metal_rack, metal_office_desk, tool_cart, old_military_compressor, rollershutter_door

## 音效（snd/r/*.mp3，2026-12 寫實音效 v2）
全部為 **CC0**（公眾領域，可商用、免署名）。已切片、去低頻風噪、正規化並壓成 48–96 kbps MP3；切片腳本 `tools/pipeline/audio/build.py`。

**槍聲（每把槍的近距離與中距離實錄、室外回音尾巴）**：[The Free Firearm Sound Library](https://opengameart.org/content/the-free-firearm-sound-library)（Ben Jaszczak 等，CC0）「Prepared SFX Library」。
遊戲槍種對應的實錄槍：p9=Walther PPQ、m45=1911、r50=S&W 642、smg/vk9=Carl Gustav M45、pdw=PPSh、ar=AR-15、k47=AK-47、k74=Savage 10 .300 BLK、l46=SKS、br17=Arisaka、dmr=Marlin 336、sv=Mosin Nagant、s98=Tikka T3、l338=Springfield 1917、sg=Benelli Nova、sa12=Charles Daly。
snd/m_*.mp3（換彈、拉栓）沿用專案既有素材。

**Freesound（CC0）**：消音槍聲、子彈飛掠、命中、跳彈、倒地、腳步（水泥/碎石/草地/木頭/金屬）、風、森林、鳥叫、廠房低鳴、遠方交火。

| Freesound ID | 標題 | 作者 | 網址 |
|---|---|---|---|
| 30932 | bullet ricochet.wav | aust_paul | https://freesound.org/people/aust_paul/sounds/30932/ |
| 138480 | Bullet Blood 3 | JustInvoke | https://freesound.org/people/JustInvoke/sounds/138480/ |
| 144444 | bullet impacts | pushkin | https://freesound.org/people/pushkin/sounds/144444/ |
| 148840 | ricochet.mp3 | cedarstudios | https://freesound.org/people/cedarstudios/sounds/148840/ |
| 182263 | Foley bullet hit metal 02.wav | martian | https://freesound.org/people/martian/sounds/182263/ |
| 182815 | Silenced Sniper Rifle.flac | qubodup | https://freesound.org/people/qubodup/sounds/182815/ |
| 263513 | AR15 Various Sounds | wadaltmon | https://freesound.org/people/wadaltmon/sounds/263513/ |
| 319222 | Single Rock hit Dirt.wav | worthahep88 | https://freesound.org/people/worthahep88/sounds/319222/ |
| 319228 | Single Rock hitting wood 2.wav | worthahep88 | https://freesound.org/people/worthahep88/sounds/319228/ |
| 331167 | Grass_Footsteps.wav | Adielees9 | https://freesound.org/people/Adielees9/sounds/331167/ |
| 351371 | HeavyBulletPing.mp3 | wilhellboy | https://freesound.org/people/wilhellboy/sounds/351371/ |
| 384715 | Distant Gunshot 3.wav | morganpurkis | https://freesound.org/people/morganpurkis/sounds/384715/ |
| 384717 | Distant Gunshot 1.wav | morganpurkis | https://freesound.org/people/morganpurkis/sounds/384717/ |
| 392975 | Ricochet 2.wav | morganpurkis | https://freesound.org/people/morganpurkis/sounds/392975/ |
| 399550 | bullet hits the car | BorekPL | https://freesound.org/people/BorekPL/sounds/399550/ |
| 404334 | Firefight | TheBuilder15 | https://freesound.org/people/TheBuilder15/sounds/404334/ |
| 417994 | Body fall.wav | DylanTheFish | https://freesound.org/people/DylanTheFish/sounds/417994/ |
| 423301 | VisceralBulletImpacts.wav | u1769092 | https://freesound.org/people/u1769092/sounds/423301/ |
| 459964 | Footsteps on concrete | florianreichelt | https://freesound.org/people/florianreichelt/sounds/459964/ |
| 459970 | Footsteps on hollow wood | florianreichelt | https://freesound.org/people/florianreichelt/sounds/459970/ |
| 466073 | BIRDS IN COUNTRYSIDE – 2 | SamuelGremaud | https://freesound.org/people/SamuelGremaud/sounds/466073/ |
| 505238 | Whizzby | Daleonfire | https://freesound.org/people/Daleonfire/sounds/505238/ |
| 521587 | Hiking Boot Footsteps on Grass | Fission9 | https://freesound.org/people/Fission9/sounds/521587/ |
| 521588 | Hiking Boot Footsteps on Gravel | Fission9 | https://freesound.org/people/Fission9/sounds/521588/ |
| 523373 | Woods_ambience_summer_UK_birds_light_wind_through_trees_wings_flapping | nickmaysoundmusic | https://freesound.org/people/nickmaysoundmusic/sounds/523373/ |
| 523374 | Open_field_winds_summer_ambience.wav | nickmaysoundmusic | https://freesound.org/people/nickmaysoundmusic/sounds/523374/ |
| 530589 | Footsteps_Boots_Gritty_Ground_(Gravel).wav | Nox_Sound | https://freesound.org/people/Nox_Sound/sounds/530589/ |
| 543685 | Footsteps_Wood_Walk_Mono.wav | Nox_Sound | https://freesound.org/people/Nox_Sound/sounds/543685/ |
| 556715 | Walking on Metal Floor | NachtmahrTV | https://freesound.org/people/NachtmahrTV/sounds/556715/ |
| 696374 | Walking on metal | Sanderboah | https://freesound.org/people/Sanderboah/sounds/696374/ |
| 789222 | Fly-by whiz SFX (subsonic) | modusmogulus | https://freesound.org/people/modusmogulus/sounds/789222/ |
| 789388 | Bullet impact ground (subsonic) SFX | modusmogulus | https://freesound.org/people/modusmogulus/sounds/789388/ |
| 813622 | Footsteps - Stone, Rock, Concrete, Cement | SecureSubset | https://freesound.org/people/SecureSubset/sounds/813622/ |
| 828790 | SIG Sauer P226 (Suppressed) | areniporgen | https://freesound.org/people/areniporgen/sounds/828790/ |
| 855244 | Distant Gunfire 3 | qubodup | https://freesound.org/people/qubodup/sounds/855244/ |
| 855248 | Real Bullet Flyby Sound | qubodup | https://freesound.org/people/qubodup/sounds/855248/ |
| 883872 | Industrial Hall Drone | Qvantor | https://freesound.org/people/Qvantor/sounds/883872/ |

## 5v5 地圖「舊城後巷」— Poly Haven (CC0)

All from https://polyhaven.com (CC0, no attribution required; listed for reference). Processed with tools/pipeline/tdm (norm.mjs).

Models (art/m5/*.glb): covered_car, metal_trash_can, exterior_aircon_unit, fire_hydrant, rollershutter_door, rollershutter_window_01, wooden_crate_01, street_lamp_01, security_light, Barrel_01, barrel_stove, concrete_road_barrier, old_tyre, trashbag, utility_box_01, cement_bag, modular_fire_escape.

Textures (art/m5/t/*.jpg): painted_worn_brick, large_red_bricks, painted_plaster_wall, concrete_wall_008, asphalt_02, concrete_pavers_02, cobblestone_floor_08, painted_metal_shutter, corrugated_iron_02.

## 幹員模型（art/op/*.glb）— Sketchfab, CC BY 4.0

Each model was decimated, texture-atlased and re-skinned onto the soldier.glb Mixamo skeleton with tools/pipeline/operators (build_op.py + post.mjs). Portraits (art/op/*_p.webp) are in-game renders of these models.

| 幹員 | Model | Author | Source |
|---|---|---|---|
| 鐵砧 anvil | Sci-Fi Soldier / Futuristic Combat Trooper | evgenytvidov | https://sketchfab.com/3d-models/de876bfdce1c47a4aa67670faee7208e |
| 玄甲 bastion | Heavy Soldier | casci.soft | https://sketchfab.com/3d-models/efc4288d13eb40b6a8244eb1d5dfb9d7 |
| 獵隼 falcon | Drone Controller Soldier In Black | ufrestudio | https://sketchfab.com/3d-models/36e8a8aa53344c3fa241416e71d447e2 |
| 白鷺 egret | Cyberpunk/Scifi Female Protagonist | yronthal | https://sketchfab.com/3d-models/01da2468f177498daa9d24f31455c64c |
| 信鴿 dove | Elite Hazmat Operator | SKP_GAMES | https://sketchfab.com/3d-models/4d722398711c474cbbc393b117d4e668 |
| 扳手 wrench | Hazard Unit (Free model) | legitbanana | https://sketchfab.com/3d-models/daeecbd492f34f619944f5a3004cae11 |

## 介面 v4（戰地風格）— art/ui4、內嵌圖示

- 圖示（以 SVG 路徑內嵌在 index.html「介面 v4」區塊）：https://game-icons.net ，CC BY 3.0。作者：Lorc（radar-sweep, uncertainty, cog, trophy, crossed-swords, parachute, medal, battle-gear, padlock, bullets）、Delapouite（barracks, chest-armor, wooden-crate, shop, ribbon-medal, id-card, present, two-coins, locked-box, exit-door, spy, shaking-hands, team-upgrade, sergeant, checklist, files, clockwise-rotation, podium, crosshair, backpack）、sbed（shield）。
- art/ui4/md_crowd.jpg：Poly Haven HDRI cobblestone_street_night 裁切（CC0），https://polyhaven.com/a/cobblestone_street_night
- art/ui4/bg_dusk.jpg：Wikimedia Commons「7 RAR soldiers in Afghanistan during November 2013」，U.S. Department of Defense，公有領域（131106-O-ZZ999-363-AU）。
- art/ui4/md_std.jpg：Wikimedia Commons「Soldiers with 3rd Battalion, 66th Armored Regiment … conduct night live-fire」，U.S. Army / National Guard 照片，公有領域。
- art/ui4/md_tdm.jpg：Wikimedia Commons「Tracer fire at MCB Camp Pendleton DM-ST-89-00210」，Cpl. C.T. Doll, USMC，公有領域。
- 字型：Noto Sans TC、Barlow（SIL OFL，Google Fonts）。
- 介面 v6 版面參考三角洲行動大廳／交易行的設計語言（配色、排版），全部以自寫 CSS 實作，未使用該遊戲任何圖檔、字型或標誌。


## 原生版（native/，Godot 4）
引擎：Godot Engine 4.7.1（MIT，https://godotengine.org/license）。

槍枝、手臂、動畫（貼圖縮到 2048、另加槍皮用 UV2；槍皮圖樣為本專案原創，tools/pipeline/native/skins.py 產生）：
- 「AK-74m 第一人稱手臂＋動畫」 https://sketchfab.com/3d-models/94be8385c402474cacd39bc096c6ca14 ，作者 ccransh（https://sketchfab.com/ccransh），CC BY 4.0
- 「步槍第一人稱手臂＋動畫」 https://sketchfab.com/3d-models/5f2d0ed780a94724b36ab505f7564057 ，作者 ccransh（https://sketchfab.com/ccransh），CC BY 4.0
- 「狙擊槍第一人稱手臂＋動畫」 https://sketchfab.com/3d-models/c15ae8393d824f5b929e3f69691cdd31 ，作者 ccransh（https://sketchfab.com/ccransh），CC BY 4.0
- 「衝鋒槍第一人稱手臂＋動畫」 https://sketchfab.com/3d-models/ca37ea9148dc4fcc9cc632175d311b23 ，作者 ccransh（https://sketchfab.com/ccransh），CC BY 4.0
- 「手槍第一人稱手臂＋動畫」 https://sketchfab.com/3d-models/0d7a343dcb6f401197a73c91aee93f6d ，作者 ccransh（https://sketchfab.com/ccransh），CC BY 4.0
- 「Saiga 第一人稱手臂＋動畫」 https://sketchfab.com/3d-models/8c911e4dbe9145dfaf7b269bb351f6b4 ，作者 ccransh（https://sketchfab.com/ccransh），CC BY 4.0

士兵（改成持槍靜止姿勢、重新綁定動作）：
- 「S.W.A.T. Operator」 https://sketchfab.com/3d-models/9e82fabf26194896b5ad4a364d864eab ，作者 jeandiz，CC BY 4.0
- 「FSB Operator」 https://sketchfab.com/3d-models/43a561e941704eefb1ab0614be4f0049 ，作者 jeandiz，CC BY 4.0
- 動作：Quaternius Universal Animation Library（CC0），重定向後加上持槍 IK

建築與道具（減面、貼圖縮小；貨櫃上的商標已塗掉）：
- 「磚造建築」 https://sketchfab.com/3d-models/4bb58f7548c7464ebdf41a51958f712a ，作者 adiko1889，CC BY 4.0
- 「車庫」 https://sketchfab.com/3d-models/a1959927a98e4752bdb01b6e1f7f7d26 ，作者 olegolegperepelica，CC BY 4.0
- 「貨櫃」 https://sketchfab.com/3d-models/2b787d1a02174d0bbca9eac34eb3a486 ，作者 sousinho，CC BY 4.0
- 「堆高機」 https://sketchfab.com/3d-models/94e21059f00c4e989c6403ada034516e ，作者 absologixemployee，CC BY 4.0
- 「沙包」 https://sketchfab.com/3d-models/aff19e0501834ccaaf2c178a0f23751e ，作者 mark-peters，CC BY 4.0
- 車輛：沿用 art/m/v_*（見上方車輛段落）

Poly Haven（CC0，https://polyhaven.com/a/<名稱>）：
- 材質：concrete_floor_worn_001、asphalt_02、gravel_concrete_03、factory_wall、concrete_wall_003、box_profile_metal_sheet、corrugated_iron_02、metal_plate、rusty_metal_02、brick_wall_001、brown_mud_leaves_01
- 天空：kloofendal_48d_partly_cloudy_puresky
- 道具：barrel_03、concrete_road_barrier_02、metal_trash_can、old_tyre、portable_generator、wooden_military_crate、old_military_crate、propane_tank、utility_box_02、modular_industrial_pipes_01、cardboard_box_01、plastic_crate_02、small_lpg_tank、ammo_box、metal_toolbox、medical_box

字型：Noto Sans TC、Barlow Condensed（SIL OFL 1.1，已裁切成遊戲用到的字）。
音效：沿用 snd/（見上方音效段落）。
