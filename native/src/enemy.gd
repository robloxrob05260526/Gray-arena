class_name Enemy extends CharacterBody3D
## Guard AI: patrol -> suspicious -> fight (burst, strafe, reposition) -> search
var game: Node
var s: Soldier
var hp := 100.0
var armor := 50.0
var st := "patrol"
var agent: NavigationAgent3D
var tgt_seen := 0.0
var aware := 0.0
var last := Vector3.ZERO
var think := 0.0
var burst := 0
var shot_t := 0.0
var pause := 0.0
var strafe := 0.0
var st_t := 0.0
var yaw := 0.0
var home := Vector3.ZERO
var skill := .5
var dead := false
var los := false
var stuck := 0.0
var loot := 0
var vis: VisibleOnScreenNotifier3D
var step := 0.0
func setup(g: Node, kind: String, p: Vector3, sk: float) -> void:
	game = g; skill = sk; collision_layer = 4; collision_mask = 1; home = p; yaw = randf() * TAU
	var cs := CollisionShape3D.new(); var c := CapsuleShape3D.new(); c.radius = .3; c.height = 1.82; cs.shape = c; cs.position.y = .91; add_child(cs)
	s = Soldier.new(); add_child(s); s.setup(kind); s.play("low_idle"); s.ap.seek(randf() * 2)
	agent = NavigationAgent3D.new(); agent.path_desired_distance = .6; agent.target_desired_distance = .9; agent.radius = .4; agent.path_max_distance = 3; add_child(agent)
	vis = VisibleOnScreenNotifier3D.new(); vis.aabb = AABB(Vector3(-1, 0, -1), Vector3(2, 2, 2)); add_child(vis)
	vis.screen_entered.connect(func() -> void: s.ap.active = true); vis.screen_exited.connect(_off)
	position = p; think = randf() * .2; armor = 30 + 40 * sk; loot = 1500 + randi() % 4500; floor_snap_length = .4
func _off() -> void:
	if not dead: s.ap.active = false
func eye() -> Vector3: return global_position + Vector3(0, 1.6, 0)
func hear(p: Vector3, r: float) -> void:
	if dead: return
	var d := p.distance_to(global_position)
	if d < r and st != "fight": last = p + Vector3(randf_range(-2, 2), 0, randf_range(-2, 2)); st = "search"; tgt_seen = 0; agent.target_position = last; aware = maxf(aware, .35)
func hit(dm: float, from: Vector3, dir: Vector3, at: Vector3) -> void:
	if dead: return
	var head := s.skel.global_transform * s.skel.get_bone_global_pose(s.skel.find_bone("Head")).origin + Vector3(0, .09, 0)
	var t := (head - from).dot(dir); var hs := (from + dir * t).distance_to(head) < .155 and dm < 900
	if hs: dm *= 2.6
	elif at.y - global_position.y < .8: dm *= .8
	elif armor > 0: var a := minf(armor, dm * .5); armor -= a; dm -= a * .8
	hp -= dm; Fx.me.blood(at); last = from; aware = 1; if st != "fight": st = "fight"; pause = .25 - skill * .15
	game.hud.hitmark(hs, hp <= 0)
	if hp <= 0: die(hs)
	else:
		for e in game.enemies:
			if e != self: e.hear(from, 22.0 if e.global_position.distance_to(global_position) < 18 else 0.0)
func die(hs: bool) -> void:
	dead = true; collision_layer = 0; s.ap.active = true; s.ap.playback_default_blend_time = .12; s.play("death", 1.25); Sfx.at("bodyfall", global_position, 1, 7); set_physics_process(false); game.killed(self, hs)
func _physics_process(dt: float) -> void:
	var p: Player = game.player; if p == null: return
	think -= dt; shot_t -= dt; st_t -= dt; pause -= dt
	var to := p.global_position - global_position; var dist := to.length()
	if think <= 0:
		think = .14 + randf() * .06; los = false
		if not p.dead and dist < 75:
			var f := Vector3(sin(yaw), 0, cos(yaw)); var cone := f.dot(to.normalized()) > (.25 if st == "patrol" else -.3)
			if cone or dist < 2.5 or st == "fight":
				var q := PhysicsRayQueryParameters3D.create(eye(), p.global_position + Vector3(0, p.eye - .12, 0), 1); los = get_world_3d().direct_space_state.intersect_ray(q).is_empty()
		if los: aware += .15 * (2.2 - dist / 50) * (1 + skill) * (.55 if p.crouch and st == "patrol" else 1.0); last = p.global_position; tgt_seen = 0
		else: aware = maxf(0, aware - .02)
		if los and aware >= 1 and st != "fight": st = "fight"; pause = lerpf(.75, .3, skill); burst = 0
	tgt_seen += dt
	var v := Vector3.ZERO; var spd := 1.45; var face := yaw
	match st:
		"patrol":
			if agent.is_navigation_finished():
				if pause < -randf_range(2, 7): agent.target_position = home + Vector3(randf_range(-11, 11), 0, randf_range(-11, 11)); pause = 0
			else:
				v = _dir(); pause = 0
			if v: face = atan2(v.x, v.z)
		"search":
			spd = 3.3
			if agent.is_navigation_finished():
				yaw += dt * 1.2; face = yaw
				if tgt_seen > 9: st = "patrol"; home = global_position; aware = 0
			else: v = _dir()
			if v: face = atan2(v.x, v.z)
		"fight":
			face = atan2(last.x - global_position.x, last.z - global_position.z)
			if los:
				if st_t <= 0:
					st_t = randf_range(.7, 1.9); strafe = [-1.0, 1.0, 0.0, 0.0][randi() % 4]
					if dist > 32 and randf() < .6: agent.target_position = last
				var side := Vector3(to.z, 0, -to.x).normalized() * strafe; v = side; spd = 1.9
				if dist > 32 and not agent.is_navigation_finished(): v = (_dir() + side * .4).normalized(); spd = 3.2
				_fight(dt, p, dist)
			elif tgt_seen > 1.1: st = "search"; agent.target_position = last
	yaw = lerp_angle(yaw, face, 1 - exp(-7.5 * dt)); rotation.y = yaw
	velocity.x = lerpf(velocity.x, v.x * spd, .16); velocity.z = lerpf(velocity.z, v.z * spd, .16); velocity.y = -1.0 if is_on_floor() else velocity.y - 12 * dt
	move_and_slide()
	var hv := Vector2(velocity.x, velocity.z).length()
	if v and hv < .25:
		stuck += dt
		if stuck > 1.2:
			stuck = 0; strafe *= -1
			if st != "fight": agent.target_position = home
	if hv > 1:
		step += hv * dt
		if step > 1.7 and dist < 24: step = 0; Sfx.at("st_conc%d" % (randi() % 6), global_position, .55, 4)
	var loc := Basis(Vector3.UP, -yaw) * velocity
	if st == "fight": s.play("aim_idle" if hv < .4 else (("aim_r" if loc.x < 0 else "aim_l") if absf(loc.x) > absf(loc.z) else ("aim_jog" if loc.z > 0 and hv > 2.4 else ("aim_walk" if loc.z > 0 else "aim_back"))), clampf(hv / 2.6, .65, 1.2) if hv > .4 else 1.0)
	elif hv > 2.4: s.play("aim_jog", hv / 3.4)
	elif hv > .3: s.play("low_walk", hv / 1.35)
	else: s.play("low_idle" if st == "patrol" else "aim_idle")
func _dir() -> Vector3:
	var d := agent.get_next_path_position() - global_position; d.y = 0; return d.normalized()
func _fight(_dt: float, p: Player, dist: float) -> void:
	if pause > 0 or shot_t > 0: return
	if absf(angle_difference(yaw, atan2(last.x - global_position.x, last.z - global_position.z))) > .25: return
	if burst <= 0: burst = randi_range(3, 7)
	burst -= 1; shot_t = .105
	if burst == 0: pause = randf_range(.45, 1.3) * lerpf(1.3, .7, skill)
	var m := s.muzzle_pos(); var aim := p.global_position + Vector3(0, p.eye - .35, 0); var d := (aim - m).normalized()
	var err := lerpf(.05, .02, skill) * (1 + Vector2(p.velocity.x, p.velocity.z).length() * .13); d = (d + Vector3(randf_range(-err, err), randf_range(-err, err) * .7, randf_range(-err, err))).normalized()
	var q := PhysicsRayQueryParameters3D.create(m, m + d * 120, 1 | 2); var h := get_world_3d().direct_space_state.intersect_ray(q); var e: Vector3 = h.position if h else m + d * 120
	Fx.me.tracer(m, e); Fx.me.spawn("flash", m + d * .1, randf_range(.35, .6), .05)
	Sfx.at("%s_n%d" % ["k74" if s.kind == "fsb" else "ar", randi() % 2], m, 1.0, 14)
	if h and h.collider == p: p.hurt(randf_range(8, 13) * lerpf(.75, 1.2, skill), global_position)
	elif h:
		Fx.me.impact(e, h.normal, "")
		if e.distance_to(p.cam.global_position) < 4: Sfx.play("whiz%d" % (randi() % 3), .5)
