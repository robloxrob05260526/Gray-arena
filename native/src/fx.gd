class_name Fx extends Node3D
## Pooled tracers, puffs, sparks, holes, muzzle flashes
static var me: Fx
var pool := {}
var live := []
var quad := QuadMesh.new()
func _ready() -> void:
	me = self; var tr := BoxMesh.new(); tr.size = Vector3(.018, .018, 1)
	_mk("hole_c", 36, quad, _m("hole_c", false)); _mk("hole_m", 24, quad, _m("hole_m", false))
	_mk("puff", 18, quad, _m("fx_dust", false, true)); _mk("smoke", 10, quad, _m("fx_smoke", false, true)); _mk("spark", 14, quad, _m("fx_spark", true, true)); _mk("flash", 8, quad, _m("fx_flash", true, true))
	var bl := _m("fx_dust", false, true); bl.albedo_color = Color(.42, .03, .02); _mk("blood", 12, quad, bl)
	var t := StandardMaterial3D.new(); t.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; t.albedo_color = Color(3, 2.1, 1.0, .85); t.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; t.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; _mk("tracer", 20, tr, t)
	var sh := CylinderMesh.new(); sh.top_radius = .004; sh.bottom_radius = .005; sh.height = .03; sh.radial_segments = 8; var b := StandardMaterial3D.new(); b.albedo_color = Color(.85, .6, .25); b.metallic = 1; b.roughness = .25; _mk("shell", 16, sh, b)
func _m(tex: String, add: bool, bill := false) -> StandardMaterial3D:
	var m := StandardMaterial3D.new(); m.albedo_texture = Mats.tex("res://assets/fx/" + tex); m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.vertex_color_use_as_albedo = true
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED if add or bill else BaseMaterial3D.SHADING_MODE_PER_PIXEL
	if add: m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; m.albedo_color = Color(2.2, 2.0, 1.7)
	if bill: m.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED; m.billboard_keep_scale = true; m.proximity_fade_enabled = false
	return m
func _mk(k: String, n: int, mesh: Mesh, mat: Material) -> void:
	pool[k] = {a = [], i = 0}
	for i in n:
		var q := MeshInstance3D.new(); q.mesh = mesh; q.material_override = mat; q.visible = false; q.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; q.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF; add_child(q); pool[k].a.append(q)
func get_(k: String) -> MeshInstance3D:
	var p: Dictionary = pool[k]; var q: MeshInstance3D = p.a[p.i]; p.i = (p.i + 1) % p.a.size(); q.visible = true; q.transparency = 0.0; return q
func spawn(k: String, pos: Vector3, size: float, life: float, grow := 0.0, vel := Vector3.ZERO, alpha := 1.0) -> MeshInstance3D:
	var q := get_(k); q.global_transform = Transform3D(Basis.IDENTITY.scaled(Vector3.ONE * size), pos); live.append([q, 0.0, life, size, grow, vel, alpha]); q.transparency = 1.0 - alpha; return q
func _process(dt: float) -> void:
	var i := live.size() - 1
	while i >= 0:
		var l: Array = live[i]; l[1] += dt; var t: float = l[1] / l[2]; var q: MeshInstance3D = l[0]
		if t >= 1: q.visible = false; live.remove_at(i)
		else:
			if l[5] != Vector3.ZERO: q.position += l[5] * dt; l[5].y -= (9.0 if q in pool.shell.a else 0.0) * dt
			if l[4] > 0: q.scale = Vector3.ONE * (l[3] + l[4] * t)
			q.transparency = 1.0 - l[6] * (1 - t * t)
		i -= 1
func tracer(a: Vector3, b: Vector3) -> void:
	var d := b - a; var L := d.length(); if L < 3: return
	var q := get_("tracer"); var n := d / L; var seg := minf(7.0, L * .5); var up := Vector3.UP if absf(n.y) < .95 else Vector3.RIGHT
	var s := a + n * randf_range(1, L - seg); q.global_transform = Transform3D(Basis.looking_at(n, up) * Basis.from_scale(Vector3(1, 1, seg)), s + n * seg / 2); live.append([q, 0.0, .05, 1.0, 0.0, Vector3.ZERO, .9])
func impact(p: Vector3, n: Vector3, m: String) -> void:
	var metal := m in ["metal", "iron", "sheet", "green", "beam", "plate", "rust", "yellow"]
	var h := get_("hole_m" if metal else "hole_c"); var up := Vector3.UP if absf(n.y) < .95 else Vector3.RIGHT
	h.global_transform = Transform3D(Basis.looking_at(-n, up).rotated(n, randf() * TAU).scaled(Vector3.ONE * (.07 if metal else .11)), p + n * .012)
	spawn("puff", p + n * .1, .18, .55, .75, n * .5, .55)
	if metal or randf() < .35: spawn("spark", p + n * .05, .32, .09)
	Sfx.at(("imp_metal%d" % (randi() % 3)) if metal else ("imp_conc%d" % (randi() % 4)), p, .8, 5)
func blood(p: Vector3) -> void:
	spawn("blood", p, .1, .34, .42, Vector3(0, .2, 0), .9); Sfx.at("imp_flesh%d" % (randi() % 2), p, .9, 5)
