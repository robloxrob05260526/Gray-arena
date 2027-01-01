extends Node
## Scripted play-through: lobby shots, then a raid with real input paths
var g: Node
func shot(n: String) -> void:
	if DisplayServer.get_name() == "headless": return
	RenderingServer.render_loop_enabled = true
	for i in 3: await get_tree().process_frame
	get_viewport().get_texture().get_image().save_png("/tmp/au_%s.png" % n); RenderingServer.render_loop_enabled = false
func wait(t: float) -> void:
	var e: float = 0.0
	while e < t: await get_tree().process_frame; e += get_process_delta_time()
func tap(k: String, down := true, idx := 5) -> void:
	var e := InputEventScreenTouch.new(); e.index = idx; e.pressed = down; e.position = get_viewport().get_screen_transform() * g.hud.btn[k][0]; Input.parse_input_event(e); await get_tree().process_frame
func aim(e: Enemy, h := 1.25) -> void:
	var p: Player = g.player; var d: Vector3 = e.global_position + Vector3(0, h, 0) - p.cam.global_position; p.yaw = atan2(-d.x, -d.z); p.pitch = atan2(d.y, Vector2(d.x, d.z).length())
func _ready() -> void:
	g = get_parent(); print("hud ", g.hud.size); RenderingServer.render_loop_enabled = false; await wait(1)
	await shot("0home"); g.lobby.sk = "kintsugi"; g.lobby.sel = "k74"; g.lobby.go("arm"); await wait(.3); await shot("1arm"); g.lobby.sel = "ar"; g.lobby.sk = "circuit"; g.lobby.go("arm"); g.lobby.spin = 2.6; await wait(.2); await shot("2arm"); g.lobby.go("set"); await shot("3set")
	Save.d.eq["ar"] = "circuit"; g.start(); var p: Player = g.player; await wait(1.2); await shot("4start")
	# walk with the joystick
	var t := InputEventScreenTouch.new(); t.index = 1; t.pressed = true; t.position = get_viewport().get_screen_transform() * Vector2(200, 560); Input.parse_input_event(t); await wait(.05); var d := InputEventScreenDrag.new(); d.index = 1; d.position = get_viewport().get_screen_transform() * Vector2(200, 430); Input.parse_input_event(d)
	var a := p.global_position; await wait(2.5); print("walked ", a.distance_to(p.global_position), " sprint ", p.sprint); await shot("5run"); t.pressed = false; Input.parse_input_event(t); await wait(.3)
	# enemies move?
	var pos := {}
	for e in g.enemies: pos[e] = e.global_position
	await wait(6); var mv := 0
	for e in g.enemies: if e.global_position.distance_to(pos[e]) > 1: mv += 1
	print("draws ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), " prims ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME), " vram MB ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED) / 1048576)
	print("enemies ", g.enemies.size(), " moved ", mv, " minY ", g.enemies.map(func(e: Enemy) -> float: return snappedf(e.global_position.y, .01)))
	# fight: stand 14 m from one
	var e: Enemy = g.enemies[0]; var best := Vector3.ZERO
	for i in 24:
		var q := e.global_position + Vector3(sin(i * .26), .1, cos(i * .26)) * 11; var r := PhysicsRayQueryParameters3D.create(q + Vector3(0, 1.5, 0), e.eye(), 1); var m := PhysicsRayQueryParameters3D.create(q + Vector3(0, 3, 0), q + Vector3(0, .2, 0), 1)
		if p.get_world_3d().direct_space_state.intersect_ray(r).is_empty() and p.get_world_3d().direct_space_state.intersect_ray(m).is_empty(): best = q; break
	p.global_position = best; p.reset_physics_interpolation(); p.hp = 1000; await wait(.2); aim(e); await shot("6enemy")
	await tap("aim"); await wait(.5); aim(e); await shot("7ads"); await tap("fire")
	for i in 40:
		aim(e); await wait(.05)
		if "hitlog" in OS.get_cmdline_user_args(): print("  t", i, " hp ", snappedf(e.hp, .1), " arm ", snappedf(e.armor, .1), " ammo ", p.guns[0].ammo, " ray ", _what(p))
		if i == 3: await shot("8fire")
		if e.dead: break
	await tap("fire", false); print("enemy dead ", e.dead, " kills ", g.kills, " shots ", g.shots, " ammo ", p.guns[0].ammo); await wait(.7); await shot("9dead")
	p.want_ads = false; p.reload(); await wait(1.0); await shot("a_reload"); await wait(2); print("ammo after reload ", p.guns[0].ammo)
	# incoming fire
	var h := p.hp; var f: Enemy = null
	for x in g.enemies: if not x.dead: f = x; break
	await wait(5); print("hp lost ", h - p.hp, " states ", g.enemies.map(func(x: Enemy) -> String: return "dead" if x.dead else x.st))
	p.hp = 1000; var c: Dictionary = g.crates[0]; p.global_position = c.pos + Vector3(1.2, .2, 0); p.yaw = PI / 2; p.pitch = -.4; p.reset_physics_interpolation(); await wait(.3); print("near ", g.near != null); g.interact(); await wait(1.6); print("loot ", g.loot); await shot("b_loot")
	await tap("swap"); await wait(.8); await shot("c_pistol")
	p.global_position = World.EXIT + Vector3(-9, .2, -9); p.yaw = -PI * .75; p.pitch = 0; p.reset_physics_interpolation(); await wait(.5); await shot("d_exit"); p.global_position = World.EXIT + Vector3(0, .2, 0); await wait(8); print("state ", g.state, " money ", Save.d.money); await shot("e_result"); get_tree().quit()

func _what(p: Player) -> String:
	var q := PhysicsRayQueryParameters3D.create(p.cam.global_position, p.cam.global_position - p.cam.global_basis.z * 200, 5); var h := p.get_world_3d().direct_space_state.intersect_ray(q)
	return "%s %.1f m" % [h.collider.get_class() if h else "none", h.position.distance_to(p.cam.global_position) if h else 0.0]
