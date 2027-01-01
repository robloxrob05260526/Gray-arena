class_name Hud extends Control
## Touch controls + combat HUD, all drawn in one canvas item
var game: Node
var scope := 0.0
var touches := {}          # index -> role
var joy_o := Vector2.ZERO
var joy := Vector2.ZERO
var btn := {}
var ic := {}
var hm := 0.0
var hm_hs := false
var hm_kill := false
var dmg := []              # [world pos, t]
var hurt_t := 0.0
var feed := []
var msg := ""
var msg_t := 0.0
var keys := {}
func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); mouse_filter = Control.MOUSE_FILTER_IGNORE; resized.connect(_layout); _layout()
	for k in ["fire", "aim", "reload", "jump", "crouch", "swap", "heal", "loot"]: ic[k] = load("res://assets/ui/ui_%s.png" % k)
func _layout() -> void:
	var w := size.x; var h := size.y
	btn = {fire = [Vector2(w - 190, h - 205), 62], aim = [Vector2(w - 325, h - 150), 46], reload = [Vector2(w - 330, h - 262), 36], jump = [Vector2(w - 80, h - 310), 40], crouch = [Vector2(w - 82, h - 92), 42], swap = [Vector2(w / 2 + 150, h - 62), 34], heal = [Vector2(w / 2 - 190, h - 62), 34], fire2 = [Vector2(130, h * .36), 44], loot = [Vector2(w * .63, h * .52), 46], quit = [Vector2(44, 40), 22]}
func toast(t: String) -> void: msg = t; msg_t = 2.4
func hitmark(hs: bool, kill: bool) -> void: hm = .32 if kill else .2; hm_hs = hs; hm_kill = kill; Sfx.play("imp_metal1" if hs else "imp_wood0", .35, 1.7 if kill else 1.4)
func damage(from: Vector3) -> void: dmg.append([from, 1.0]); hurt_t = 1.0
func kill(t: String, hs: bool) -> void: feed.append([t, hs, 4.5]); if feed.size() > 4: feed.pop_front()
func _vis(k: String) -> bool: return k != "loot" or game.near != null
func _input(e: InputEvent) -> void:
	if not visible or game.player == null: return
	var p: Player = game.player
	if e is InputEventScreenTouch:
		var at: Vector2 = get_global_transform_with_canvas().affine_inverse() * e.position
		if e.pressed:
			for k in btn:
				if _vis(k) and at.distance_to(btn[k][0]) < btn[k][1] * 1.18: touches[e.index] = k; _press(k, p); return
			if at.x < size.x * .42 and not touches.values().has("joy"): touches[e.index] = "joy"; joy_o = at; joy = Vector2.ZERO
			else: touches[e.index] = "look"
		elif touches.has(e.index):
			var r: String = touches[e.index]; touches.erase(e.index)
			if r == "joy": joy = Vector2.ZERO
			elif r in ["fire", "fire2"]: p.fire = touches.values().has("fire") or touches.values().has("fire2")
	elif e is InputEventScreenDrag and touches.has(e.index):
		var k := get_global_transform_with_canvas().affine_inverse(); var r: String = touches[e.index]
		if r == "joy":
			joy = (k * e.position - joy_o) / 92.0
			if joy.length() > 1.25: joy_o += (joy - joy.normalized() * 1.25) * 92.0; joy = joy.normalized() * 1.25
		elif r in ["look", "fire", "aim"]: p.look(k.basis_xform(e.relative) * 1.25)
	elif e is InputEventKey and not e.echo:
		keys[e.physical_keycode] = e.pressed
		if e.pressed:
			match e.physical_keycode:
				KEY_R: p.reload()
				KEY_Q: p.swap()
				KEY_SPACE: p.jump()
				KEY_C: p.crouch = not p.crouch
				KEY_F: game.interact()
				KEY_H: p.heal()
				KEY_SHIFT: p.want_ads = not p.want_ads
func _press(k: String, p: Player) -> void:
	match k:
		"fire", "fire2": p.fire = true
		"aim": p.want_ads = not p.want_ads
		"reload": p.reload()
		"jump": p.jump()
		"crouch": p.crouch = not p.crouch
		"swap": p.swap()
		"heal": p.heal()
		"loot": game.interact()
		"quit": game.ask_quit()
func _process(dt: float) -> void:
	if not visible or game.player == null: return
	var k := Vector2(float(keys.get(KEY_D, false)) - float(keys.get(KEY_A, false)), float(keys.get(KEY_S, false)) - float(keys.get(KEY_W, false)))
	game.player.move = (k if k else joy).limit_length(1)
	hm -= dt; hurt_t = maxf(0, hurt_t - dt * 1.6); msg_t -= dt
	for d in dmg: d[1] -= dt
	dmg = dmg.filter(func(d: Array) -> bool: return d[1] > 0)
	for f in feed: f[2] -= dt
	feed = feed.filter(func(f: Array) -> bool: return f[2] > 0)
	queue_redraw()
func _txt(f: Font, p: Vector2, t: String, s: int, c: Color, al := HORIZONTAL_ALIGNMENT_LEFT, w := -1.0) -> void:
	draw_string_outline(f, p, t, al, w, s, 4, Color(0, 0, 0, .42 * c.a)); draw_string(f, p, t, al, w, s, c)
func _draw() -> void:
	var p: Player = game.player; if p == null: return
	var w := size.x; var h := size.y; var c := size / 2; var wh := Color(1, 1, 1, .92)
	if scope > .86: _scope(c, h)
	elif p.ads < .5:
		var g: float = 7 + p.spread() * h * .55
		for d in [Vector2.UP, Vector2.DOWN, Vector2.LEFT, Vector2.RIGHT]: draw_line(c + d * g, c + d * (g + 11), Color(0, 0, 0, .45), 4); draw_line(c + d * g, c + d * (g + 11), wh, 2)
		draw_circle(c, 1.6, wh)
	elif D.POSE[p.guns[p.gi].k].has("dot") and p.ads > .8:
		draw_circle(c, 7, Color(1, .1, .05, .16)); draw_circle(c, 2.6, Color(1, .22, .12, .95)); draw_arc(c, 24, 0, TAU, 40, Color(1, .2, .1, .7), 1.8, true)
	if hm > 0:
		var col := Color(1, .25, .2) if hm_kill else (Color(1, .8, .2) if hm_hs else wh); col.a = minf(1, hm * 6)
		for d in [Vector2(1, 1), Vector2(-1, 1), Vector2(1, -1), Vector2(-1, -1)]: draw_line(c + d * 9, c + d * (19 if hm_kill else 16), col, 3, true)
	if hurt_t > 0 or p.hp < 35: _vig(Color(.55, .02, .02, maxf(hurt_t * .5, (.35 - p.hp / 100) * 1.2 if p.hp < 35 else 0.0)))
	for d in dmg:
		var r: Vector3 = d[0] - p.global_position; var a := atan2(r.x, r.z) - p.yaw; var dir := Vector2(sin(a), cos(a)); draw_arc(c, 120, dir.angle() - .3, dir.angle() + .3, 14, Color(1, .2, .15, d[1]), 7, true)
	# compass
	var deg := fposmod(-rad_to_deg(p.yaw), 360); draw_rect(Rect2(c.x - 250, 14, 500, 30), Color(0, 0, 0, .28))
	for i in range(-5, 6):
		var b := roundi(deg / 15) * 15 + i * 15; var x := c.x + (b - deg) * 3.6; if absf(x - c.x) > 244: continue
		var n: String = {0: "北", 45: "東北", 90: "東", 135: "東南", 180: "南", 225: "西南", 270: "西", 315: "西北"}.get(posmod(b, 360), str(posmod(b, 360))); draw_string(UI.f5, Vector2(x - 30, 35), n, HORIZONTAL_ALIGNMENT_CENTER, 60, 15, Color(1, 1, 1, .95 if n.unicode_at(0) > 200 else .5))
	draw_colored_polygon(PackedVector2Array([Vector2(c.x - 6, 46), Vector2(c.x + 6, 46), Vector2(c.x, 39)]), UI.GR)
	var ex: Vector3 = World.EXIT - p.global_position; var ba := fposmod(rad_to_deg(atan2(ex.x, -ex.z)) - deg + 180, 360) - 180
	var ex_x := c.x + clampf(ba * 3.6, -244, 244); draw_circle(Vector2(ex_x, 54), 5, UI.GR); _txt(UI.fn, Vector2(ex_x - 40, 76), "%dm" % ex.length(), 17, UI.GR, HORIZONTAL_ALIGNMENT_CENTER, 80)
	var sp := Vector3(World.EXIT.x, 2.4, World.EXIT.z)
	if not p.cam.is_position_behind(sp): var q := get_global_transform_with_canvas().affine_inverse() * p.cam.unproject_position(sp); draw_colored_polygon(PackedVector2Array([q + Vector2(0, -10), q + Vector2(8, 0), q + Vector2(0, 10), q + Vector2(-8, 0)]), Color(UI.GR, .85)); _txt(UI.f5, q + Vector2(-60, 28), "撤離點", 15, UI.GR, HORIZONTAL_ALIGNMENT_CENTER, 120)
	# clock / loot
	_txt(UI.fn, Vector2(84, 50), "%02d:%02d" % [int(game.time) / 60, int(game.time) % 60], 30, wh if game.time > 120 else Color(1, .4, .3)); _txt(UI.f5, Vector2(170, 48), "敵人 %d" % game.alive(), 17, UI.DIM)
	_txt(UI.f5, Vector2(84, 80), "攜出價值  ¥" + UI.money(game.loot), 18, Color("f0c861"))
	var y := 40.0
	for f in feed: _txt(UI.f5, Vector2(w - 420, y), ("爆頭擊殺  " if f[1] else "擊殺  ") + f[0], 18, Color(Color(1, .72, .3) if f[1] else wh, minf(1, f[2])), HORIZONTAL_ALIGNMENT_RIGHT, 390); y += 28
	# health
	var hx := 44.0; var hy := h - 54; draw_rect(Rect2(hx, hy, 250, 9), Color(0, 0, 0, .5)); draw_rect(Rect2(hx, hy, 2.5 * p.hp, 9), wh if p.hp > 35 else Color(1, .3, .25)); draw_rect(Rect2(hx, hy - 12, 250, 6), Color(0, 0, 0, .4)); draw_rect(Rect2(hx, hy - 12, 250 * p.armor / 60, 6), Color(.45, .68, .95)); _txt(UI.fn, Vector2(hx, hy - 20), "%d" % ceilf(p.hp), 30, wh)
	# ammo
	var gs: Dictionary = p.guns[p.gi]; var ax := c.x - 150
	_txt(UI.fn, Vector2(ax, h - 42), str(gs.ammo), 52, wh if gs.ammo > p.G().mag * .25 else Color(1, .45, .3), HORIZONTAL_ALIGNMENT_RIGHT, 120); _txt(UI.fn, Vector2(ax + 130, h - 44), "/ %d" % gs.res, 26, UI.DIM); _txt(UI.f5, Vector2(ax + 20, h - 18), p.G().n, 15, UI.DIM, HORIZONTAL_ALIGNMENT_CENTER, 220)
	# buttons
	for k in btn:
		if not _vis(k): continue
		var b: Array = btn[k]; var on: bool = touches.values().has(k) or (k == "aim" and p.want_ads) or (k == "crouch" and p.crouch)
		draw_circle(b[0], b[1], Color(.04, .06, .07, .34) if not on else Color(UI.GR, .35)); draw_arc(b[0], b[1], 0, TAU, 48, Color(1, 1, 1, .5) if not on else UI.GR, 1.6, true)
		if k == "quit": draw_line(b[0] + Vector2(-7, -7), b[0] + Vector2(7, 7), wh, 2.5, true); draw_line(b[0] + Vector2(-7, 7), b[0] + Vector2(7, -7), wh, 2.5, true); continue
		var t: Texture2D = ic["fire" if k == "fire2" else k]; var s: float = b[1] * 1.15; draw_texture_rect(t, Rect2(b[0] - Vector2(s, s) / 2, Vector2(s, s)), false, Color(1, 1, 1, .9))
		if k == "heal": _txt(UI.fn, b[0] + Vector2(16, 32), str(p.meds), 20, wh)
		if k == "loot": _txt(UI.f5, b[0] + Vector2(-90, b[1] + 24), game.near_label, 17, wh, HORIZONTAL_ALIGNMENT_CENTER, 180)
	if touches.values().has("joy"): draw_arc(joy_o, 92, 0, TAU, 56, Color(1, 1, 1, .3), 2, true); draw_circle(joy_o + joy.limit_length(1) * 92, 34, Color(UI.GR if p.sprint else Color.WHITE, .4))
	else: draw_arc(Vector2(190, h - 190), 80, 0, TAU, 56, Color(1, 1, 1, .15), 2, true)
	var pr: float = game.progress; var pl: String = game.progress_label
	if p.healing > 0: pr = 1 - p.healing / 2.2; pl = "治療中"
	elif p.reloading: pr = 0
	if pr > 0: draw_rect(Rect2(c.x - 140, c.y + 110, 280, 6), Color(0, 0, 0, .5)); draw_rect(Rect2(c.x - 140, c.y + 110, 280 * pr, 6), UI.GR); _txt(UI.f5, Vector2(c.x - 140, c.y + 100), pl, 18, wh, HORIZONTAL_ALIGNMENT_CENTER, 280)
	if msg_t > 0: _txt(UI.f5, Vector2(c.x - 300, h * .24), msg, 22, Color(1, 1, 1, minf(1, msg_t * 2)), HORIZONTAL_ALIGNMENT_CENTER, 600)
func _vig(col: Color) -> void:
	var w := size.x; var h := size.y; var z := Color(col, 0); var d := 170.0
	for q in [[Vector2(0, 0), Vector2(w, 0), Vector2(w, d), Vector2(0, d)], [Vector2(0, h), Vector2(w, h), Vector2(w, h - d), Vector2(0, h - d)], [Vector2(0, 0), Vector2(0, h), Vector2(d, h), Vector2(d, 0)], [Vector2(w, 0), Vector2(w, h), Vector2(w - d, h), Vector2(w - d, 0)]]: draw_polygon(PackedVector2Array(q), PackedColorArray([col, col, z, z]))
func _scope(c: Vector2, h: float) -> void:
	var r := h * .46; var k := Color(0, 0, 0, 1); var n := 48; var R := size.length()
	for i in n: var a := TAU * i / n; var b := TAU * (i + 1) / n; draw_colored_polygon(PackedVector2Array([c + Vector2(cos(a), sin(a)) * r, c + Vector2(cos(b), sin(b)) * r, c + Vector2(cos(b), sin(b)) * R, c + Vector2(cos(a), sin(a)) * R]), k)
	draw_arc(c, r - 3, 0, TAU, 96, Color(0, 0, 0, .75), 12, true)
	for d in [Vector2.LEFT, Vector2.RIGHT, Vector2.DOWN, Vector2.UP]: draw_line(c + d * 16, c + d * r, Color(0, 0, 0, .85), 1.6); draw_line(c + d * r * .5, c + d * r, Color(0, 0, 0, .95), 5)
	for i in range(1, 5): draw_line(c + Vector2(-7, i * 26), c + Vector2(7, i * 26), Color(0, 0, 0, .8), 1.5)
	draw_circle(c, 2, Color(1, .15, .1))
