class_name Lobby extends Control
## Hub: operator stage inside the warehouse + armoury with finish preview
var game: Node
var cam: Camera3D
var sol: Soldier
var show: GunRig
var piv: Node3D
var tab := "home"
var root: Control
var sel := "ar"
var sk := "stock"
var spin := 0.0
var auto := true
var lights: Node3D
const STAGE := Vector3(-3.2, .12, -3.2)
func _ready() -> void: set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); mouse_filter = Control.MOUSE_FILTER_PASS
func open() -> void:
	visible = true; sel = Save.d.gun; sk = Save.skin(sel)
	cam = Camera3D.new(); cam.fov = 34; cam.near = .05; game.add_child(cam); cam.make_current()
	sol = Soldier.new(); game.add_child(sol); sol.setup("fsb"); sol.position = STAGE; sol.rotation.y = .35; sol.play("low_idle")
	piv = Node3D.new(); game.add_child(piv); piv.position = STAGE + Vector3(0, 1.3, 1.2)
	lights = Node3D.new(); game.add_child(lights)
	for l in [[Vector3(-1.8, 2.3, 2.2), Color(1, .9, .76), 1.5], [Vector3(2.2, 1.6, .4), Color(.55, .75, 1), 1.1], [Vector3(.4, 2.6, -1.6), Color(.8, .9, 1), 1.0]]: var o := OmniLight3D.new(); o.position = STAGE + l[0]; o.light_color = l[1]; o.light_energy = l[2]; o.omni_range = 5; lights.add_child(o)
	go("home")
func close() -> void:
	visible = false
	for n in [cam, sol, piv, lights]: n.queue_free()
	show = null
func go(t: String) -> void:
	tab = t; if root: root.queue_free()
	root = Control.new(); root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); root.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(root)
	var gr := TextureRect.new(); var gt := GradientTexture2D.new(); var g := Gradient.new(); g.colors = PackedColorArray([Color(.03, .045, .055, .92), Color(.03, .045, .055, 0)]); gt.gradient = g; gr.texture = gt; gr.stretch_mode = TextureRect.STRETCH_SCALE; gr.set_anchors_and_offsets_preset(Control.PRESET_LEFT_WIDE); gr.offset_right = 760; gr.mouse_filter = Control.MOUSE_FILTER_IGNORE; root.add_child(gr)
	var top := Panel.new(); top.add_theme_stylebox_override("panel", UI.sb(Color(.05, .07, .082, .9))); top.set_anchors_and_offsets_preset(Control.PRESET_TOP_WIDE); top.custom_minimum_size.y = 62; root.add_child(top)
	var h := HBoxContainer.new(); h.position = Vector2(50, 0); h.custom_minimum_size.y = 62; h.add_theme_constant_override("separation", 14); top.add_child(h)
	h.add_child(UI.label("灰區", 30, UI.INK, UI.f9)); var sp := Control.new(); sp.custom_minimum_size.x = 24; h.add_child(sp)
	for k in [["home", "大廳"], ["arm", "武器庫"], ["set", "設定"]]:
		var b := UI.button(k[1], 21); var on: bool = k[0] == t; var s := UI.sb(Color(0, 0, 0, 0), UI.GR, 0, 20); if on: s.border_width_bottom = 3
		for z in ["normal", "hover", "pressed"]: b.add_theme_stylebox_override(z, s)
		b.add_theme_color_override("font_color", UI.INK if on else UI.DIM); b.custom_minimum_size.y = 62; b.pressed.connect(go.bind(k[0])); h.add_child(b)
	var m := UI.label("¥ " + UI.money(int(Save.d.money)), 24, Color("f0c861"), UI.fn); m.position = Vector2(size.x - 250, 15); m.size.x = 200; m.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT; root.add_child(m)
	sol.visible = t != "arm"; piv.visible = t == "arm"
	call("tab_" + t)
func tab_home() -> void:
	var v := VBoxContainer.new(); v.position = Vector2(60, 120); v.add_theme_constant_override("separation", 8); root.add_child(v)
	v.add_child(UI.label("鏽港貨場", 46, UI.INK, UI.f9)); v.add_child(UI.label("11 名守衛  ·  12 分鐘  ·  東南角撤離", 19, UI.DIM))
	var s := Control.new(); s.custom_minimum_size.y = 22; v.add_child(s)
	for r in [["主武器", D.GUNS[Save.d.gun].n + "  ·  " + D.SKINS[Save.skin(Save.d.gun)].n], ["副武器", D.GUNS[Save.d.side].n + "  ·  " + D.SKINS[Save.skin(Save.d.side)].n], ["戰績", "出擊 %d　撤離 %d　擊殺 %d" % [Save.d.raids, Save.d.ext, Save.d.kills]]]:
		var p := PanelContainer.new(); p.add_theme_stylebox_override("panel", UI.sb(UI.PANEL, UI.LINE, 1, 18)); p.custom_minimum_size = Vector2(440, 66); var q := VBoxContainer.new(); q.add_theme_constant_override("separation", 0); q.add_child(UI.label(r[0], 14, UI.DIM)); q.add_child(UI.label(r[1], 20)); p.add_child(q); v.add_child(p)
	var b := UI.button("開始行動", 32, true); b.custom_minimum_size = Vector2(330, 84); b.position = Vector2(size.x - 390, size.y - 130); b.size = Vector2(330, 84); b.pressed.connect(game.start); root.add_child(b)
func tab_arm() -> void:
	_show(); var v := VBoxContainer.new(); v.position = Vector2(50, 84); v.add_theme_constant_override("separation", 7); root.add_child(v)
	for k in D.ORDER:
		var b := UI.button(D.GUNS[k].n, 19); b.custom_minimum_size = Vector2(290, 56); b.alignment = HORIZONTAL_ALIGNMENT_LEFT
		if k == sel: b.add_theme_stylebox_override("normal", UI.sb(Color(.1, .2, .17, .92), UI.GR, 2))
		b.pressed.connect(func() -> void: sel = k; sk = Save.skin(k); go("arm")); v.add_child(b)
	var g: Dictionary = D.GUNS[sel]; var st := VBoxContainer.new(); st.position = Vector2(size.x - 330, 90); st.custom_minimum_size.x = 280; st.add_theme_constant_override("separation", 9); root.add_child(st)
	st.add_child(UI.label(g.n, 27, UI.INK, UI.f9)); var sd: Dictionary = D.SKINS[sk]; st.add_child(UI.label(sd.n, 21, D.RC[sd.r], UI.f9))
	for r in [["傷害", g.dmg * g.get("pel", 1) / 125.0], ["射速", g.rps / 16.0], ["精準", 1 - g.spread / .07], ["穩定", 1 - g.rv / .05], ["射程", g.fall / 450.0]]:
		var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 12); h.add_child(UI.label(r[0], 17, UI.DIM)); var pb := ProgressBar.new(); pb.show_percentage = false; pb.custom_minimum_size = Vector2(215, 7); pb.size_flags_vertical = Control.SIZE_SHRINK_CENTER; pb.value = clampf(r[1], .04, 1) * 100; pb.add_theme_stylebox_override("background", UI.sb(Color(1, 1, 1, .12), UI.LINE, 0, 0)); pb.add_theme_stylebox_override("fill", UI.sb(UI.INK, UI.LINE, 0, 0)); h.add_child(pb); st.add_child(h)
	var owned: bool = sel in Save.d.owned; var t := ""; var act: Callable; var dis := false
	if not owned: t = "購買武器  ¥" + UI.money(int(g.price)); dis = Save.d.money < g.price; act = func() -> void: Save.d.money -= int(g.price); Save.d.owned.append(sel); _done()
	elif not Save.has_skin(sel, sk): t = "購買槍皮  ¥" + UI.money(int(sd.price)); dis = Save.d.money < sd.price; act = func() -> void: Save.d.money -= int(sd.price); var a: Array = Save.d.skins.get(sel, []); a.append(sk); Save.d.skins[sel] = a; Save.d.eq[sel] = sk; _done()
	else:
		var cur: bool = Save.skin(sel) == sk and (Save.d.gun == sel or Save.d.side == sel); t = "使用中" if cur else "裝備"; dis = cur
		act = func() -> void: Save.d.eq[sel] = sk; Save.d["side" if sel == "p9" else "gun"] = sel; _done()
	var b := UI.button(t, 23, not dis); b.disabled = dis; b.custom_minimum_size = Vector2(280, 62); b.pressed.connect(act); var gap := Control.new(); gap.custom_minimum_size.y = 8; st.add_child(gap); st.add_child(b)
	# finishes
	var sc := ScrollContainer.new(); sc.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED; sc.position = Vector2(50, size.y - 168); sc.size = Vector2(size.x - 100, 150); root.add_child(sc); var hb := HBoxContainer.new(); hb.add_theme_constant_override("separation", 10); sc.add_child(hb)
	for k in D.SKIN_ORDER:
		var d: Dictionary = D.SKINS[k]; var c := UI.button("", 15); c.custom_minimum_size = Vector2(154, 138); c.mouse_filter = Control.MOUSE_FILTER_PASS; c.add_theme_stylebox_override("normal", UI.sb(UI.PANEL, UI.GR if k == sk else UI.LINE, 3 if k == sk else 1))
		var tr := TextureRect.new(); tr.texture = load("res://assets/skins/%s.png" % k) if k != "stock" else Mats.tex("res://assets/world/t/plate_a"); tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED; tr.position = Vector2(8, 8); tr.size = Vector2(138, 74); tr.mouse_filter = Control.MOUSE_FILTER_IGNORE; tr.material = load("res://src/opaque.tres"); c.add_child(tr)
		var ln := ColorRect.new(); ln.color = D.RC[d.r]; ln.position = Vector2(8, 82); ln.size = Vector2(138, 3); ln.mouse_filter = Control.MOUSE_FILTER_IGNORE; c.add_child(ln)
		var n := UI.label(d.n, 17); n.position = Vector2(10, 87); c.add_child(n); var o := UI.label("已擁有" if Save.has_skin(sel, k) else "¥" + UI.money(int(d.price)), 14, UI.DIM); o.position = Vector2(10, 111); c.add_child(o)
		c.pressed.connect(func() -> void: sk = k; go("arm")); hb.add_child(c)
func _done() -> void: Save.save(); Sfx.play("m_slide", .7); go("arm")
func _show() -> void:
	if show and show.key == sel: show.set_skin(sk); return
	if show: show.queue_free()
	show = GunRig.new(); piv.add_child(show); show.setup(sel, sk, false); show.ap.seek(0, true); show.ap.pause()
	for m in show.gun_meshes:
		if m.name.begins_with("Object_99") or "Mag_2" in m.name: m.visible = false
	var p: Dictionary = D.POSE[sel]; var z: float = {"ar": -.36, "k74": -.2, "vk9": -.22, "sa12": -.3, "s98": -.18, "p9": -.34}[sel]
	show.position = -Vector3(p.rear.x, p.rear.y - (.07 if sel != "p9" else .05), z)
func tab_set() -> void:
	var v := VBoxContainer.new(); v.position = Vector2(60, 110); v.add_theme_constant_override("separation", 14); root.add_child(v)
	v.add_child(UI.label("畫質", 20, UI.DIM)); var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 10); v.add_child(h)
	for i in 3: var b := UI.button(["流暢", "精緻", "極致"][i], 21, int(Save.d.q) == i); b.custom_minimum_size = Vector2(130, 58); b.pressed.connect(func() -> void: game.quality(i); Save.save(); go("set")); h.add_child(b)
	v.add_child(UI.label("視角靈敏度", 20, UI.DIM)); var s := HSlider.new(); s.min_value = .4; s.max_value = 2.2; s.step = .05; s.value = Save.d.sens; s.custom_minimum_size = Vector2(410, 46); s.value_changed.connect(func(x: float) -> void: Save.d.sens = x; Save.save()); v.add_child(s)
	v.add_child(UI.label("素材授權", 20, UI.DIM)); var l := UI.label("槍枝與手臂動畫：ccransh（CC BY 4.0）\n士兵：jeandiz（CC BY 4.0）\n建築與貨櫃：adiko1889、olegolegperepelica、sousinho（CC BY 4.0）\n堆高機：absologixemployee　沙包：mark-peters（CC BY 4.0）\n車輛：davidbroutian、lionsharp、BytesCrafter、kryik1023、zairiqzairiq（CC BY 4.0）\n道具、材質、天空：Poly Haven（CC0）　士兵動作：Quaternius（CC0）", 16, UI.DIM); v.add_child(l)
func result(ok: bool, k: int, loot: int, bonus: int) -> void:
	var p := PanelContainer.new(); p.add_theme_stylebox_override("panel", UI.sb(Color(.05, .07, .082, .96), UI.GR if ok else Color("e5484d"), 2, 40)); var v := VBoxContainer.new(); v.add_theme_constant_override("separation", 10); p.add_child(v)
	v.add_child(UI.label("撤離成功" if ok else "行動失敗", 44, UI.GR if ok else Color("e5484d"), UI.f9)); v.add_child(UI.label("擊殺  %d" % k, 22)); v.add_child(UI.label(("帶出物資  ¥%s" if ok else "遺失物資  ¥%s") % UI.money(loot), 22)); if ok: v.add_child(UI.label("行動獎勵  ¥" + UI.money(bonus), 22, Color("f0c861")))
	var b := UI.button("確定", 24, true); b.custom_minimum_size = Vector2(300, 60); b.pressed.connect(func() -> void: p.queue_free(); go("home")); v.add_child(b); root.add_child(p); p.reset_size(); p.position = (size - p.size) / 2
func _gui_input(e: InputEvent) -> void:
	if e is InputEventScreenDrag or (e is InputEventMouseMotion and e.button_mask): spin += e.relative.x * .008; auto = false
func _process(dt: float) -> void:
	if not visible or cam == null: return
	if auto and tab == "arm": spin += dt * .35
	if tab == "arm":
		var d: float = .62 if sel == "p9" else (1.5 if sel in ["ar", "s98", "sa12"] else 1.25)
		piv.rotation = Vector3(.06, spin + PI * .5, 0); cam.position = piv.position + Vector3(0, .05, d * 1.25); cam.look_at(piv.position + Vector3(0, -.07 * d, 0)); cam.fov = 36
	else: cam.fov = 34; cam.position = STAGE + Vector3(-.75, 1.45, 3.5); cam.look_at(STAGE + Vector3(-.5, 1.12, 0)); sol.rotation.y = .1 + spin
