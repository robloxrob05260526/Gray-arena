extends Node3D
var world: World
var player: Player
var enemies: Array[Enemy] = []
var hud: Hud
var lobby: Lobby
var ui: CanvasLayer
var time := 720.0
var loot := 0
var kills := 0
var shots := 0
var state := "load"
var crates := []      # {node, pos, done}
var near: Variant = null
var near_label := ""
var progress := 0.0
var progress_label := ""
var opening := false
var exit_t := 0.0
var env: WorldEnvironment
var sun: DirectionalLight3D
var smoke: Node3D
func _ready() -> void:
	UI.init(); Save.load_(); get_tree().set_auto_accept_quit(true); Engine.max_fps = 90
	ui = CanvasLayer.new(); add_child(ui)
	var bg := ColorRect.new(); bg.color = Color(.05, .065, .075); bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); ui.add_child(bg)
	var t := UI.label("灰區", 72, UI.INK, UI.f9); t.position = Vector2(70, 470); bg.add_child(t); var t2 := UI.label("載入戰場…", 22, UI.DIM); t2.position = Vector2(74, 575); bg.add_child(t2)
	for i in 3: await get_tree().process_frame
	add_child(Sfx.new()); add_child(Fx.new())
	env = World.environment(); add_child(env); sun = World.sun(); add_child(sun)
	world = World.new(); add_child(world); world.build(); _exit_fx(); quality(int(Save.d.q))
	for k in ["swat", "fsb"]: var x := Soldier.new(); add_child(x); x.setup(k); x.queue_free(); await get_tree().process_frame
	hud = Hud.new(); hud.game = self; hud.visible = false; ui.add_child(hud)
	lobby = Lobby.new(); lobby.game = self; ui.add_child(lobby); state = "lobby"; lobby.open()
	for i in 4: await get_tree().process_frame
	bg.queue_free()
	var w := AudioStreamPlayer.new(); w.stream = Sfx.s("amb_wind"); (w.stream as AudioStreamMP3).loop = true; w.volume_db = -16; add_child(w); w.play()
	if OS.get_cmdline_user_args().has("autotest"): add_child(load("res://test/auto.gd").new())
func quality(q: int) -> void:
	Save.d.q = q; var v := get_viewport()
	v.scaling_3d_scale = [.62, .8, 1.0][q]
	v.msaa_3d = Viewport.MSAA_DISABLED if q == 0 else Viewport.MSAA_2X; env.environment.glow_enabled = q > 0; sun.directional_shadow_max_distance = [38, 62, 80][q]; v.mesh_lod_threshold = [2.5, 1.4, 1.0][q]
	RenderingServer.directional_shadow_atlas_set_size([1024, 2048, 4096][q], true)
func _exit_fx() -> void:
	smoke = Node3D.new(); smoke.position = World.EXIT; add_child(smoke)
	var r := MeshInstance3D.new(); var tm := TorusMesh.new(); tm.inner_radius = 3.3; tm.outer_radius = 3.45; r.mesh = tm; r.scale.y = .15; var m := StandardMaterial3D.new(); m.albedo_color = UI.GR; m.emission_enabled = true; m.emission = UI.GR; m.emission_energy_multiplier = 1.6; r.material_override = m; r.position.y = .04; smoke.add_child(r)
	var p := CPUParticles3D.new(); p.amount = 22; p.lifetime = 5; var q := QuadMesh.new(); q.size = Vector2(1.6, 1.6); p.mesh = q; p.direction = Vector3(.25, 1, .1); p.spread = 9; p.initial_velocity_min = 1.1; p.initial_velocity_max = 1.7; p.gravity = Vector3(.15, .05, 0); p.scale_amount_min = .7; p.scale_amount_max = 1.2
	var cv := Curve.new(); cv.add_point(Vector2(0, .25)); cv.add_point(Vector2(1, 1)); p.scale_amount_curve = cv; var g := Gradient.new(); g.colors = PackedColorArray([Color(.25, .8, .5, .55), Color(.4, .75, .6, 0)]); p.color_ramp = g
	var pm := StandardMaterial3D.new(); pm.albedo_texture = Mats.tex("res://assets/fx/fx_smoke"); pm.vertex_color_use_as_albedo = true; pm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; pm.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES; pm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; q.material = pm; smoke.add_child(p)
func start() -> void:
	lobby.close(); state = "raid"; time = 720; loot = 0; kills = 0; shots = 0; exit_t = 0; opening = false; near = null
	player = Player.new(); player.game = self; player.position = World.START + Vector3(0, .05, 0); player.yaw = -PI / 4; add_child(player); player.reset_physics_interpolation()
	var sp := world.spawns.duplicate(); sp.shuffle(); var n := 0
	for p: Vector3 in sp:
		if n >= 11 or p.distance_to(World.START) < 24: continue
		var e := Enemy.new(); add_child(e); e.setup(self, ["swat", "fsb"][n % 2], p + Vector3(0, .15, 0), clampf(.25 + Save.d.ext * .05 + randf() * .25, 0, 1)); enemies.append(e); n += 1
	var ls := world.loot_spots.duplicate(); ls.shuffle()
	for i in 7:
		var x: Transform3D = ls[i]; var k: String = ["wooden_military_crate", "old_military_crate", "metal_toolbox", "ammo_box", "medical_box"][i % 5]
		var c: Node3D = load("res://assets/world/m/%s/%s.gltf" % [k, k]).instantiate(); add_child(c); c.transform = x; crates.append({node = c, pos = x.origin + Vector3(0, .3, 0), done = false, v = [9000, 7000, 5000, 4200, 6000][i % 5] + randi() % 9000, n = ["武器木箱", "軍用物資箱", "工具箱", "彈藥盒", "醫療箱"][i % 5], med = k == "medical_box", ammo = k == "ammo_box"})
	hud.visible = true; hud.touches.clear(); hud.joy = Vector2.ZERO; hud.toast("搜刮物資，前往東南角撤離點")
func noise(p: Vector3, r: float) -> void:
	for e in enemies: e.hear(p, r)
func alive() -> int: return enemies.filter(func(e: Enemy) -> bool: return not e.dead).size()
func killed(e: Enemy, hs: bool) -> void:
	kills += 1; hud.kill("守衛  %dm" % int(e.global_position.distance_to(player.global_position)), hs)
	crates.append({node = null, pos = e.global_position + Vector3(0, .3, 0), done = false, v = e.loot, n = "守衛遺體", med = randf() < .3, ammo = true})
func interact() -> void:
	if near == null or opening: return
	opening = true; var c: Dictionary = near; var t := 0.0; progress_label = "搜索 " + c.n
	while t < 1.3:
		await get_tree().process_frame; t += get_process_delta_time(); progress = t / 1.3
		if player == null or player.dead or player.global_position.distance_to(c.pos) > 2.6: progress = 0; opening = false; return
	progress = 0; opening = false; c.done = true; loot += int(c.v); var s := "取得物資 ¥" + UI.money(int(c.v))
	if c.med: player.meds += 1; s += "  醫療包 +1"
	if c.ammo:
		for g in player.guns: g.res += int(D.GUNS[g.k].mag)
		s += "  彈藥補充"
	hud.toast(s); Sfx.play("m_magin", .6, 1.3)
func _process(dt: float) -> void:
	if state != "raid" or player == null or player.dead: return
	time -= dt; if time <= 0: end(false); return
	near = null; var b := 2.3
	for c in crates:
		if not c.done: var d: float = player.global_position.distance_to(c.pos); if d < b: b = d; near = c; near_label = c.n
	if Vector2(player.global_position.x - World.EXIT.x, player.global_position.z - World.EXIT.z).length() < 3.4:
		exit_t += dt; progress = exit_t / 6.0; progress_label = "撤離中…  %.1f" % (6 - exit_t)
		if exit_t >= 6: end(true)
	elif exit_t > 0: exit_t = 0; progress = 0
func ask_quit() -> void:
	if state == "raid": end(false)
func end(ok: bool) -> void:
	if state != "raid": return
	state = "end"; Save.d.raids += 1; Save.d.kills += kills
	var bonus := kills * 1500 + 5000 if ok else 0
	if ok: Save.d.ext += 1; Save.d.money += loot + bonus
	Save.save(); await get_tree().create_timer(1.6 if not ok else .4).timeout
	hud.visible = false
	for e in enemies: e.queue_free()
	enemies.clear()
	for c in crates: if c.node: c.node.queue_free()
	crates.clear(); player.queue_free(); player = null; progress = 0; state = "lobby"; lobby.open(); lobby.result(ok, kills, loot, bonus)
