class_name D
## Weapons (stats follow the web version's table) and original finishes.
const GUNS := {
 "ar": {n="AR-7 突擊步槍", dir="rifle", real=.9, mats=["Rifle","Silencer","Scope","Pmag"], lum=.03, dmg=32.0, rps=11.0, mag=30, spread=.019, auto=true, rv=.013, rh=.006, fall=170.0, price=0, zoom=1.55, sup=false, snd="ar",
  an={idle="Arms_FPS_Anim_Idle",draw="Arms_FPS_Anim_Draw",walk="Arms_FPS_Anim_Walk",run="Arms_FPS_Anim_Run",fire="Arms_FPS_Anim_Shoot",reload="Arms_FPS_Anim_Reload_Fast",full="Arms_FPS_Anim_Reload_Fast",inspect="Arms_FPS_Anim_rifle_inspect"}},
 "k74": {n="K74 突擊步槍", dir="ak", real=.94, mats=["ak74m"], lum=.03, dmg=36.0, rps=9.5, mag=30, spread=.022, auto=true, rv=.017, rh=.009, fall=160.0, price=8200, zoom=1.4, snd="k74",
  an={idle="AK_Idle",draw="AK_Draw",walk="AK_Walk",run="AK_Run",fire="AK_Shot",reload="AK_Reload",full="AK_Reload_full"}},
 "vk9": {n="VK-9 衝鋒槍", dir="smg", real=.6, mats=["Material_457","Material_459"], lum=.03, dmg=19.0, rps=15.0, mag=25, spread=.026, auto=true, rv=.0085, rh=.0075, fall=85.0, price=7800, zoom=1.35, snd="smg",
  an={idle="KDW_DPose_Idle",draw="KDW_Draw",walk="KDW_Walk",run="KDW_Run",fire="KDW_Shot",reload="KDW_Reload_fast",full="KDW_Reload_full",inspect="KDW_Ispect"}},
 "sa12": {n="SA-12 半自動霰彈槍", dir="saiga", real=.95, mats=["Material_25"], lum=.03, dmg=12.0, rps=3.5, mag=8, spread=.06, auto=false, pel=8, rv=.04, rh=.014, fall=35.0, price=11000, zoom=1.25, snd="sg",
  an={idle="Saiga_Idle",walk="Saiga_Walk",fire="Saiga_Fire",reload="Saiga_Reload_Fast",full="Saiga_Reload_Full"}},
 "s98": {n="S98 栓動狙擊槍", dir="sniper", real=1.15, mats=["Rifle","Other"], lum=.03, dmg=120.0, rps=.62, mag=5, spread=.004, auto=false, rv=.035, rh=.01, fall=450.0, price=32000, zoom=5.0, scope=true, snd="l338",
  an={idle="SRifle_Idle",walk="SRifle_Walk",fire="SRifle_Shot_nosight",reload="SRifle_Reload",full="SRifle_Reload_Full"}},
 "p9": {n="P9 手槍", dir="pistol", real=.2, mats=["Material"], lum=.03, dmg=26.0, rps=6.5, mag=15, spread=.015, auto=false, rv=.022, rh=.007, fall=60.0, price=0, zoom=1.25, snd="p9",
  an={idle="FPS_Pistol_Idle",walk="FPS_Pistol_Walk",fire="FPS_Pistol_Fire",reload="FPS_Pistol_Reload_easy",full="FPS_Pistol_Reload_full"}},
}
const ORDER := ["ar","k74","vk9","sa12","s98","p9"]
const RC := [Color("b8c0c4"), Color("4fb477"), Color("4a90e2"), Color("a25be0"), Color("e8b23a"), Color("e5484d")]
const SKINS := {
 "stock": {n="原廠", r=0, price=0},
 "dune": {n="荒漠碎形", r=1, price=6000, p={s_rough=.7, s_metal=0.0, s_scale=2.2}},
 "tiger": {n="虎煞", r=2, price=15000, p={s_rough=.38, s_metal=.05, s_scale=2.0}},
 "contour": {n="等高線", r=2, price=18000, p={s_rough=.42, s_metal=.35, s_scale=2.0, s_glow=.5}},
 "wave": {n="鎏金浪紋", r=3, price=36000, p={s_rough=.3, s_metal=.2, s_scale=3.0, s_gold=1.0}},
 "frost": {n="霜刃", r=3, price=42000, p={s_rough=.16, s_metal=.1, s_scale=2.2, s_flake=.35}},
 "kintsugi": {n="金繕", r=4, price=88000, p={s_rough=.14, s_metal=0.0, s_scale=1.8, s_gold=1.0}},
 "circuit": {n="霓虹電路", r=5, price=168000, p={s_rough=.3, s_metal=.5, s_scale=2.2, s_glow=3.0, s_flow=1.0}},
 "magma": {n="熔核", r=5, price=188000, p={s_rough=.55, s_metal=.1, s_scale=2.2, s_glow=3.2, s_flow=1.0}},
}
const SKIN_ORDER := ["stock","dune","tiger","contour","wave","frost","kintsugi","circuit","magma"]
# hip: shift of the rig (camera space, m). rear/front: sight line in rig space at idle. eye: eye relief. roll: degrees
const POSE := {
 "ar": {hip=Vector3(.03,-.055,-.07), rear=Vector3(.0415,.009,-.21), front=Vector3(.0415,.009,-.8), eye=.17, roll=0.0, dot=true},
 "k74": {hip=Vector3(.015,-.005,-.04), rear=Vector3(.0325,-.0165,-.225), front=Vector3(.0215,-.020,-.58), eye=.24, roll=0.0},
 "vk9": {hip=Vector3(.03,-.05,-.05), rear=Vector3(.0345,-.0115,-.135), front=Vector3(.0325,-.0115,-.328), eye=.2, roll=0.0},
 "sa12": {hip=Vector3(.02,-.055,-.07), rear=Vector3(.0575,.006,-.317), front=Vector3(.0475,.006,-.536), eye=.26, roll=0.0},
 "s98": {hip=Vector3(.02,-.14,-.16), rear=Vector3(.06,.05,-.07), front=Vector3(.05,.05,-.7), eye=.12, roll=0.0},
 "p9": {hip=Vector3(.01,.005,-.02), rear=Vector3(.027,-.064,-.265), front=Vector3(.018,-.0615,-.4015), eye=.34, roll=0.0},
}
static func ads_xf(k: String) -> Transform3D:
	var p: Dictionary = POSE[k]; var d: Vector3 = (p.front - p.rear).normalized()
	var b := Basis.looking_at(d, Vector3.UP.rotated(d, deg_to_rad(p.roll))).inverse()
	return Transform3D(b, Vector3(0, 0, -p.eye) - b * p.rear)
const CAM := {"rifle":Vector3(0,.216,0),"ak":Vector3(0,.43,0),"smg":Vector3(0,.427,0),"saiga":Vector3(0,.473,0),"sniper":Vector3(0,.2,0),"pistol":Vector3(0,.216,0)}
const LEN := {"rifle":1.213,"ak":2.768,"smg":1.544,"saiga":2.08,"sniper":1.078,"pistol":.247}
