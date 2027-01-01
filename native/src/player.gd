class_name Player extends CharacterBody3D
var game: Node
var cam: Camera3D
var rig: GunRig
var guns: Array = []      # {k, ammo, res, skin}
var gi := 0
var hp := 100.0
var armor := 60.0
var yaw := 0.0
var pitch := 0.0
var ads := 0.0
var want_ads := false
var fire := false
var fired := false
var crouch := false
var sprint := false
var move := Vector2.ZERO
var busy := 0.0           # reload/draw/heal timer
var reloading := false
var shot_t := 0.0
var rec := Vector2.ZERO   # pending recoil
var spray := 0.0
var bob := 0.0
var sway := Vector2.ZERO
var kick := 0.0
var eye := 1.62
var cs: CollisionShape3D
var flash: OmniLight3D
var flash_q: MeshInstance3D
var step_d := 0.0
var land := 0.0
var meds := 3
var healing := 0.0
var dead := false
var anim := ""
var hx: Transform3D
var ax: Transform3D
const FOV := 68.0
func _ready() -> void:
	collision_layer = 2; collision_mask = 1
	cs = CollisionShape3D.new(); var c := CapsuleShape3D.new(); c.radius = .3; c.height = 1.75; cs.shape = c; cs.position.y = .875; add_child(cs)
	cam = Camera3D.new(); cam.fov = FOV; cam.near = .05; cam.far = 260; cam.top_level = true; add_child(cam); cam.make_current(); cam.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	flash = OmniLight3D.new(); flash.light_color = Color(1, .75, .42); flash.omni_range = 7; flash.light_energy = 0; cam.add_child(flash); flash.position = Vector3(.1, -.05, -.9)
	floor_snap_length = .35; floor_max_angle = deg_to_rad(50)
	for k in [Save.d.gun, Save.d.side]: guns.append({k = k, ammo = int(D.GUNS[k].mag), res = int(D.GUNS[k].mag) * (5 if k != "p9" else 3)})
	equip(0)
func G() -> Dictionary: return D.GUNS[guns[gi].k]
func equip(i: int) -> void:
	gi = i; reloading = false
	if rig: rig.queue_free()
	rig = GunRig.new(); cam.add_child(rig); rig.setup(guns[i].k, Save.skin(guns[i].k)); rig.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	hx = Transform3D(Basis(), D.POSE[guns[i].k].hip); ax = D.ads_xf(guns[i].k); anim = ""
	flash_q = MeshInstance3D.new(); var q := QuadMesh.new(); flash_q.mesh = q; flash_q.material_override = Fx.me.pool.flash.a[0].material_override.duplicate(); flash_q.material_override.no_depth_test = true; flash_q.visible = false; cam.add_child(flash_q)
	rig.tree_exited.connect(flash_q.queue_free)
	busy = rig.length("draw") if rig.has("draw") else .35
	rig.play("draw" if rig.has("draw") else "idle", 0.0, 1.0, true); Sfx.play("m_slide", .5)
func swap() -> void:
	if not dead: equip(1 - gi)
func reload() -> void:
	var g: Dictionary = guns[gi]; if reloading or busy > 0 or g.ammo >= G().mag or g.res <= 0: return
	reloading = true; healing = 0; var a := "full" if g.ammo == 0 else "reload"; busy = rig.length(a); rig.play(a, .12, 1.0, true)
	var T := busy; Sfx.play("m_magout", .8)
	var r := rig; await get_tree().create_timer(T * .5).timeout
	if r == rig and reloading: Sfx.play("m_magin", .8)
	await get_tree().create_timer(T * .32).timeout
	if r == rig and reloading and a == "full": Sfx.play("m_bolt", .8)
func heal() -> void:
	if meds > 0 and hp < 100 and healing <= 0 and not reloading: meds -= 1; healing = 2.2; want_ads = false; game.hud.toast("使用醫療包…")
func look(d: Vector2) -> void:
	var k: float = .0032 * Save.d.sens * lerpf(1.0, .75 / G().zoom, ads); yaw -= d.x * k; pitch = clampf(pitch - d.y * k, -1.45, 1.45); sway = sway.lerp(d * .0009, .5)
func hurt(d: float, from: Vector3) -> void:
	if dead: return
	if armor > 0: var a := minf(armor, d * .55); armor -= a; d -= a * .85
	hp -= d; healing = 0; game.hud.damage(from); kick = maxf(kick, .4); Sfx.play("imp_flesh%d" % (randi() % 2), .7)
	if hp <= 0: hp = 0; dead = true; rig.visible = false; game.end(false)
func _physics_process(dt: float) -> void:
	if dead: eye = move_toward(eye, .3, dt * 2.4); return
	var g := G()
	var spd := 4.3 * (.9 if g.get("scope", false) else 1.0)
	sprint = move.y < -.82 and absf(move.x) < .5 and not want_ads and not fire and not crouch and not reloading
	if sprint: spd = 6.3
	if crouch: spd = 2.1
	spd *= lerpf(1.0, .55, ads)
	var w := Basis(Vector3.UP, yaw) * Vector3(move.x, 0, move.y); if w.length() > 1: w = w.normalized()
	var a := 11.0 if is_on_floor() else 2.5
	velocity.x = lerpf(velocity.x, w.x * spd, 1 - exp(-a * dt)); velocity.z = lerpf(velocity.z, w.z * spd, 1 - exp(-a * dt))
	var was := is_on_floor(); var vy := velocity.y
	if not was: velocity.y -= 13.0 * dt
	move_and_slide()
	if is_on_floor() and not was and vy < -3: land = minf(.12, -vy * .016); Sfx.play("st_conc0", .8, .8)
	var hv := Vector2(velocity.x, velocity.z).length()
	if is_on_floor() and hv > .8:
		step_d += hv * dt
		if step_d > (2.3 if sprint else 1.75): step_d = 0; var m := "metal" if position.y > 2 else "conc"; Sfx.play("st_%s%d" % [m, randi() % (4 if m == "metal" else 6)], .16 if crouch else (.5 if sprint else .32)); game.noise(position, 15.0 if sprint else (3.0 if crouch else 8.0))
	eye = move_toward(eye, 1.02 if crouch else 1.62, dt * 3.4); (cs.shape as CapsuleShape3D).height = eye + .13; cs.position.y = (eye + .13) / 2
func jump() -> void:
	if crouch: crouch = false
	elif is_on_floor() and not dead: velocity.y = 4.6
func _process(dt: float) -> void:
	var g := G(); var st: Dictionary = guns[gi]
	shot_t -= dt
	if busy > 0:
		busy -= dt
		if busy <= 0 and reloading: reloading = false; var n := mini(g.mag - st.ammo, st.res); st.ammo += n; st.res -= n
	if healing > 0:
		healing -= dt
		if healing <= 0: hp = minf(100, hp + 60)
	var can := busy <= 0 and healing <= 0 and not dead
	ads = move_toward(ads, 1.0 if want_ads and can and not sprint else 0.0, dt * (4.0 if g.get("scope", false) else 5.6))
	if fire and can and shot_t <= 0 and (g.auto or not fired):
		if st.ammo > 0: _shoot(g, st)
		elif not fired: Sfx.play("m_slide", .5); reload()
		fired = true
	if not fire: fired = false
	if st.ammo == 0 and st.res > 0 and not fire and can and shot_t < -.25: reload()
	# recoil is fed in over ~60 ms and partly recovers
	var r := rec * minf(1, dt * 16); rec -= r; pitch = clampf(pitch + r.y, -1.45, 1.45); yaw += r.x
	spray = maxf(0, spray - dt * 4.5); kick = move_toward(kick, 0, dt * 7); land = move_toward(land, 0, dt * .5)
	# camera + rig motion
	var hv := Vector2(velocity.x, velocity.z).length(); bob += hv * dt * 1.75
	var ba := clampf(hv / 5, 0, 1) * lerpf(1, .12, ads) * (1.0 if is_on_floor() else .1)
	var base := get_global_transform_interpolated().origin
	cam.global_transform = Transform3D(Basis.from_euler(Vector3(pitch, yaw, sin(bob) * .004 * ba)), base + Vector3(0, eye - land + absf(sin(bob)) * .028 * ba, 0))
	var e := ads * ads * (3 - 2 * ads); cam.fov = lerpf(FOV + (5.0 if sprint else 0.0), rad_to_deg(2 * atan(tan(deg_to_rad(FOV / 2)) / g.zoom)), e)
	rig.set_param("fov_k", tan(deg_to_rad(cam.fov / 2)) / tan(deg_to_rad(lerpf(27.5, 21.0, e))))
	var x := hx.interpolate_with(ax, e); sway = sway.lerp(Vector2.ZERO, 1 - exp(-9 * dt)); var q := 1 - e * .85
	var tilt := Basis.from_euler(Vector3((-sway.y * 1.6 + kick * .035) * q + kick * .008, -sway.x * 1.6 * q, -sway.x * 2.2 * q + move.x * -.02 * q))
	x = Transform3D(tilt, Vector3(sin(bob) * .006 * ba - sway.x * .25 * q, -absf(cos(bob)) * .006 * ba + sway.y * .2 * q - (.06 if sprint and not rig.has("run") else 0.0), kick * lerpf(.022, .014, e))) * x
	rig.transform = x; rig.visible = not (g.get("scope", false) and ads > .86) and not dead
	flash.light_energy = move_toward(flash.light_energy, 0, dt * 60)
	if flash_q and flash.light_energy < 1.2: flash_q.visible = false
	if busy <= 0 and shot_t < 0:
		var w := "run" if sprint and hv > 4 and rig.has("run") else ("walk" if hv > 1 and ads < .3 else "idle")
		if w != anim: anim = w; rig.play(w, .2)
	else: anim = ""
	if ads > .6 and busy <= 0 and shot_t < 0 and anim == "idle": rig.ap.speed_scale = .25
	else: rig.ap.speed_scale = 1.0
	game.hud.scope = e if g.get("scope", false) else 0.0
func spread() -> float:
	var hv := Vector2(velocity.x, velocity.z).length(); var g := G()
	var h: float = g.spread * (1 + hv * .12 + (0.0 if is_on_floor() else 1.5)) * (.75 if crouch else 1.0) + spray * .006
	if g.get("scope", false): h = .05
	return lerpf(h, (g.spread * .55 if g.has("pel") else .0012 + spray * .0011), ads)
func _shoot(g: Dictionary, st: Dictionary) -> void:
	st.ammo -= 1; shot_t = 1.0 / g.rps; game.shots += 1
	rig.play("fire", .03, 1.0, true); anim = ""
	var snd: String = g.snd; Sfx.play("%s_n%d" % [snd, randi() % 2], .85); Sfx.play("%s_m" % snd, .35)
	game.noise(position, 60.0)
	var o := cam.global_position; var sp := spread(); var mz := cam.global_transform * Vector3(.07 * (1 - ads), -.06 - .01 * ads, -.9)
	for i in int(g.get("pel", 1)):
		var th := randf() * TAU; var rr := sqrt(randf()) * sp; var d := (-cam.global_basis.z + cam.global_basis.x * cos(th) * rr + cam.global_basis.y * sin(th) * rr).normalized()
		_ray(o, d, mz, g)
	var k := lerpf(1.0, .72, ads) * (.8 if crouch else 1.0); spray = minf(spray + 1, 8)
	rec += Vector2(randf_range(-1, 1) * g.rh + sin(spray * 1.3) * g.rh * .4, g.rv * randf_range(.85, 1.15)) * k; kick = minf(1.6, kick + 1)
	flash.light_energy = 5.5
	flash_q.visible = true; var s := randf_range(.16, .26) * (.5 if ads > .5 else 1.0) * (1.5 if g.has("pel") else 1.0); flash_q.transform = Transform3D(Basis(Vector3.BACK, randf() * TAU).scaled(Vector3.ONE * s), _muzzle_local())
	Fx.me.spawn("smoke", mz, .1, .5, .35, Vector3(0, .5, 0) - cam.global_basis.z, .16)
	var sh := Fx.me.spawn("shell", cam.global_transform * Vector3(.09, -.07, -.3), 1, .6, 0, cam.global_basis.x * randf_range(1.6, 2.4) + Vector3(0, 1.6, 0) + velocity); sh.rotation = Vector3(randf(), randf(), randf()) * 6
func _muzzle_local() -> Vector3:
	var g := G(); var z: float = {"ar": -.95, "k74": -.72, "vk9": -.55, "sa12": -.9, "s98": -.95, "p9": -.46}[guns[gi].k]
	var p: Dictionary = D.POSE[guns[gi].k]; var f: Vector3 = p.front; f.z = z; f.y -= .03 if guns[gi].k != "p9" else .01
	var v := rig.transform * f; var k: float = rig.arm_mat.get_shader_parameter("fov_k"); return Vector3(v.x * k, v.y * k, v.z)
func _ray(o: Vector3, d: Vector3, mz: Vector3, g: Dictionary) -> void:
	var q := PhysicsRayQueryParameters3D.create(o, o + d * 240, 1 | 4); q.hit_from_inside = false; var h := get_world_3d().direct_space_state.intersect_ray(q)
	var end: Vector3 = h.position if h else o + d * 240
	if ads < .9 or not g.get("scope", false): Fx.me.tracer(mz, end)
	if not h: return
	if h.collider is Enemy:
		var dist := o.distance_to(end); var dm: float = g.dmg * clampf(1.15 - maxf(0, dist - g.fall * .5) / g.fall, .45, 1.0); h.collider.hit(dm, o, d, end)
	else:
		var m := ""
		if h.collider is StaticBody3D and h.shape >= 0: var ow: Object = h.collider.shape_owner_get_owner(h.collider.shape_find_owner(h.shape)); m = ow.get_meta("m", "") if ow else ""
		Fx.me.impact(end, h.normal, m)
