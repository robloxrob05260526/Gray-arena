class_name World extends Node3D
## The battlefield "鏽港貨場": warehouse, brick offices, garages, container yard. Everything is placed here.
const T := "res://assets/world/t/"
const S := "res://assets/world/s/"
const M := "res://assets/world/m/"
var tools := {}          # material key -> SurfaceTool for merged boxes
var mkey := {}
var body: StaticBody3D
var spawns: Array[Vector3] = []
var patrol: Array[Vector3] = []
var loot_spots: Array[Transform3D] = []
var cache := {}
var blob_mat: StandardMaterial3D
var nav: NavigationRegion3D
const EXIT := Vector3(38, 0, 36)
const START := Vector3(-41, 0, 38)
func build() -> void:
	body = StaticBody3D.new(); body.collision_layer = 1; add_child(body)
	_mats(); _ground(); _warehouse(); _walls(); _buildings(); _containers(); _props(); _flush(); _outside()
	_lights()
	nav = NavigationRegion3D.new(); add_child(nav)
	if ResourceLoader.exists("res://assets/nav.res"): nav.navigation_mesh = load("res://assets/nav.res")
func _mats() -> void:
	for k in [["floor", .33], ["fwall", .3], ["sheet", .4], ["iron", .4], ["plate", .6], ["rust", .5], ["brick", .4], ["asphalt", .3]]:
		mkey[k[0]] = Mats.pbr(T + k[0], {uv = k[1]})
	mkey["cwall"] = Mats.pbr(T + "cwall", {uv = .33, tint = Color(.66, .68, .69)})
	mkey["beam"] = Mats.pbr(T + "rust", {uv = .8, tint = Color(.62, .68, .72)})
	mkey["green"] = Mats.pbr(T + "sheet", {uv = .41, tint = Color(.52, .62, .58)})
	var y := StandardMaterial3D.new(); y.albedo_color = Color(.82, .58, .08); y.roughness = .6; mkey["yellow"] = y
	var g := StandardMaterial3D.new(); g.albedo_color = Color(.9, .95, 1); g.emission_enabled = true; g.emission = Color(1, .93, .8); g.emission_energy_multiplier = 5.0; mkey["lamp"] = g
	blob_mat = StandardMaterial3D.new(); blob_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; blob_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	var gt := GradientTexture2D.new(); var gr := Gradient.new()
	gr.offsets = PackedFloat32Array([0, .55, 1]); gr.colors = PackedColorArray([Color(0, 0, 0, .72), Color(0, 0, 0, .5), Color(0, 0, 0, 0)])
	gt.gradient = gr; gt.fill = GradientTexture2D.FILL_SQUARE; gt.fill_from = Vector2(.5, .5); gt.fill_to = Vector2(1, .5); gt.width = 64; gt.height = 64
	blob_mat.albedo_texture = gt; blob_mat.render_priority = -1
func box(c: Vector3, s: Vector3, m: String, col := true, ry := 0.0) -> void:
	if not tools.has(m): var t := SurfaceTool.new(); t.begin(Mesh.PRIMITIVE_TRIANGLES); tools[m] = t
	var st: SurfaceTool = tools[m]; var b := Basis(Vector3.UP, ry); var h := s / 2
	for f in [[Vector3.RIGHT, Vector3.BACK * -1, Vector3.UP], [Vector3.LEFT, Vector3.BACK, Vector3.UP], [Vector3.BACK, Vector3.RIGHT, Vector3.UP], [Vector3.FORWARD, Vector3.LEFT, Vector3.UP], [Vector3.UP, Vector3.RIGHT, Vector3.FORWARD], [Vector3.DOWN, Vector3.RIGHT, Vector3.BACK]]:
		var n: Vector3 = f[0]; var u: Vector3 = f[1]; var v: Vector3 = f[2]
		var o := c + b * (n * h); var U := b * (u * h); var V := b * (v * h)
		var du := absf(u.dot(s)); var dv := absf(v.dot(s)); var bu := c.dot(b * u) ; var bv := c.dot(b * v)
		var P := [o - U - V, o + U - V, o + U + V, o - U + V]
		var Q := [Vector2(bu - du / 2, -bv + dv / 2), Vector2(bu + du / 2, -bv + dv / 2), Vector2(bu + du / 2, -bv - dv / 2), Vector2(bu - du / 2, -bv - dv / 2)]
		for i in [0, 2, 1, 0, 3, 2]:
			st.set_normal(b * n); st.set_tangent(Plane(b * u, 1)); st.set_uv(Q[i]); st.add_vertex(P[i])
	if col:
		var cs := CollisionShape3D.new(); var bs := BoxShape3D.new(); bs.size = s; cs.shape = bs; cs.transform = Transform3D(b, c); body.add_child(cs); cs.set_meta("m", m)
func box_r(c: Vector3, s: Vector3, m: String, rz: float) -> void:
	var q := MeshInstance3D.new(); var b := BoxMesh.new(); b.size = s; q.mesh = b; q.material_override = mkey[m]; q.transform = Transform3D(Basis(Vector3.BACK, rz), c); add_child(q)
func _flush() -> void:
	for k in tools:
		var mi := MeshInstance3D.new(); mi.mesh = tools[k].commit(); mi.material_override = mkey[k]; mi.name = "merged_" + k; add_child(mi)
func blob(c: Vector3, s: Vector2, ry := 0.0) -> void:
	var q := MeshInstance3D.new(); var pm := PlaneMesh.new(); pm.size = s; q.mesh = pm; q.material_override = blob_mat; q.position = Vector3(c.x, c.y + .012, c.z); q.rotation.y = ry
	q.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(q)
func scene_of(p: String) -> PackedScene:
	if not cache.has(p): cache[p] = load(p)
	return cache[p]
func aabb_of(n: Node3D) -> AABB:
	var r := AABB(); var first := true
	for m: MeshInstance3D in n.find_children("*", "MeshInstance3D", true, false):
		var x := Transform3D.IDENTITY; var k: Node = m
		while k != n: x = k.transform * x; k = k.get_parent()
		var a := x * m.get_aabb()
		if first: r = a; first = false
		else: r = r.merge(a)
	return r
## kind: "box" | "mesh" | ""
func prop(path: String, pos: Vector3, deg := 0.0, scl := Vector3.ONE, kind := "box", mats := {}, shade := true) -> Node3D:
	var n: Node3D = scene_of(path).instantiate(); add_child(n)
	n.transform = Transform3D(Basis(Vector3.UP, deg_to_rad(deg)).scaled_local(scl), pos)
	for m: MeshInstance3D in n.find_children("*", "MeshInstance3D", true, false):
		for i in m.mesh.get_surface_count():
			var mn := m.mesh.surface_get_material(i).resource_name
			if mats.has(mn): m.set_surface_override_material(i, mats[mn])
	var ab := aabb_of(n)
	if kind == "box":
		var cs := CollisionShape3D.new(); var b := BoxShape3D.new(); b.size = ab.size * scl; cs.shape = b; cs.transform = Transform3D(Basis(Vector3.UP, deg_to_rad(deg)), pos + Basis(Vector3.UP, deg_to_rad(deg)) * (ab.get_center() * scl)); body.add_child(cs); cs.set_meta("m", "metal")
	elif kind == "mesh":
		for m: MeshInstance3D in n.find_children("*", "MeshInstance3D", true, false):
			var cs := CollisionShape3D.new(); cs.shape = m.mesh.create_trimesh_shape(); body.add_child(cs); cs.global_transform = m.global_transform; cs.set_meta("m", "cwall")
	if shade: blob(pos + Basis(Vector3.UP, deg_to_rad(deg)) * Vector3(ab.get_center().x * scl.x, 0, ab.get_center().z * scl.z), Vector2(ab.size.x * scl.x, ab.size.z * scl.z) * 1.22 + Vector2(.25, .25), deg_to_rad(deg))
	return n
func _ground() -> void:
	var g := MeshInstance3D.new(); var p := PlaneMesh.new(); p.size = Vector2(260, 260); p.subdivide_width = 12; p.subdivide_depth = 12; g.mesh = p
	var sm := ShaderMaterial.new(); sm.shader = load("res://src/ground.gdshader")
	for k in [["a1", "asphalt_a"], ["n1", "asphalt_n"], ["r1", "asphalt_r"], ["a2", "gravel_a"], ["n2", "gravel_n"]]: sm.set_shader_parameter(k[0], load(T + k[1] + ".jpg"))
	sm.set_shader_parameter("mask", load("res://assets/world/mask.png")); g.material_override = sm; g.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(g)
	var cs := CollisionShape3D.new(); var b := BoxShape3D.new(); b.size = Vector3(260, 2, 260); cs.shape = b; cs.position.y = -1; body.add_child(cs); cs.set_meta("m", "floor")
func _warehouse() -> void:
	# 28 x 18 m hall, centre (0, -2); long side along X
	var X := 14.0; var Z := 9.0; var cz := -2.0; var H := 6.4
	box(Vector3(0, .06, cz), Vector3(2 * X + .6, .12, 2 * Z + .6), "floor")
	blob(Vector3(0, 0, cz), Vector2(2 * X + 3.2, 2 * Z + 3.2))
	# long walls: plinth, sheet, window band; doors at x = -7 and 7 (north), 0 (south)
	for side in [-1, 1]:
		var z: float = cz + side * Z; var doors: Array = [-10.2, 3.4] if side < 0 else [3.4]
		var w := 3.2 if side < 0 else 4.4; var cuts: Array = [-X]
		for d in doors: cuts.append(d - w / 2); cuts.append(d + w / 2)
		cuts.append(X)
		for i in range(0, cuts.size(), 2):
			var a: float = cuts[i]; var b: float = cuts[i + 1]
			box(Vector3((a + b) / 2, .7, z), Vector3(b - a, 1.4, .34), "cwall")
			box(Vector3((a + b) / 2, 2.35, z), Vector3(b - a, 1.9, .12), "green")
		for d in doors: box(Vector3(d, 3.2, z), Vector3(w + .3, .24, .4), "beam"); box(Vector3(d - w / 2, 1.6, z), Vector3(.22, 3.2, .42), "beam"); box(Vector3(d + w / 2, 1.6, z), Vector3(.22, 3.2, .42), "beam")
		box(Vector3(0, 5.55, z), Vector3(2 * X, 1.7, .12), "green")
		for i in 15: box(Vector3(-X + i * 2.0, 4.0, z), Vector3(.1, 1.5, .1), "beam", false)
		box(Vector3(0, 3.98, z), Vector3(2 * X, .07, .08), "beam", false)
	# short walls with a 5 m gate each
	for side in [-1, 1]:
		var x: float = side * X
		for sz in [-1, 1]:
			var c: float = cz + sz * (2.6 + (Z - 2.6) / 2)
			box(Vector3(x, .7, c), Vector3(.34, 1.4, Z - 2.6), "cwall"); box(Vector3(x, 3.1, c), Vector3(.12, 3.4, Z - 2.6), "green")
			box(Vector3(x, 2.4, cz + sz * 2.6), Vector3(.42, 4.8, .26), "beam")
		box(Vector3(x, 5.6, cz), Vector3(.12, 1.6, 2 * Z), "green"); box(Vector3(x, 4.75, cz), Vector3(.44, .3, 5.4), "beam")
		box(Vector3(x - side * .2, 4.35, cz), Vector3(.3, .55, 5.1), "iron", false)
	# frames + trusses
	for i in 5:
		var x := -X + .4 + i * (2 * X - .8) / 4
		for sz in [-1, 1]:
			box(Vector3(x, 3.2, cz + sz * (Z - .35)), Vector3(.26, 6.4, .3), "beam"); box(Vector3(x, .35, cz + sz * (Z - .35)), Vector3(.5, .7, .55), "yellow")
		box(Vector3(x, 6.25, cz), Vector3(.2, .26, 2 * Z - .4), "beam", false); box(Vector3(x, 5.5, cz), Vector3(.14, .16, 2 * Z - .4), "beam", false)
		for k in 9: box(Vector3(x, 5.88, cz - Z + 1 + k * 2.0), Vector3(.08, .74, .08), "beam", false)
	# roof with two open skylight strips -> sun shafts on the floor
	for r in [[-9.4, -5.2], [-3.9, 3.9], [5.2, 9.4]]: box(Vector3(0, H + .12, cz + (r[0] + r[1]) / 2), Vector3(2 * X + .8, .14, r[1] - r[0]), "sheet")
	for z in [-4.55, 4.55]:
		for i in 15: box(Vector3(-X + i * 2.0, H + .1, cz + z), Vector3(.08, .1, 1.3), "beam", false)
	# mezzanine along the north wall + stairs
	box(Vector3(3, 2.9, cz - Z + 2.2), Vector3(14, .16, 3.7), "plate")
	for x in [-3.6, 1, 5.5, 9.6]: box(Vector3(x, 1.45, cz - Z + 3.85), Vector3(.18, 2.9, .18), "beam")
	for y in [3.45, 3.95]: box(Vector3(3.6, y, cz - Z + 4.0), Vector3(12.8, .05, .05), "yellow", false)
	box(Vector3(3.6, 3.5, cz - Z + 4.0), Vector3(12.8, 1.05, .04), "iron")
	for i in 14: box(Vector3(-4.3 - i * .3, 2.8 - i * .2, cz - Z + 2.0), Vector3(.34, .08, 1.5), "plate", false)
	for z in [-.78, .78]: box_r(Vector3(-6.2, 1.42, cz - Z + 2.0 + z), Vector3(5.1, .22, .06), "yellow", atan2(2.8, 4.2))
	var ramp := CollisionShape3D.new(); var rb := BoxShape3D.new(); rb.size = Vector3(5.15, .1, 1.5); ramp.shape = rb; ramp.transform = Transform3D(Basis(Vector3.BACK, atan2(2.84, 4.2)), Vector3(-6.15, 1.5, cz - Z + 2.0)); body.add_child(ramp); ramp.set_meta("m", "metal")
	# interior cover
	for p in [[-8, 1, 0], [-8, 1, 1.25], [3.5, 3.2, 0], [9.5, -1.2, 0], [9.5, -1.2, 1.25], [2.2, -5.2, 0]]: _crate(Vector3(p[0], .12 + p[2], p[1]), p[0] * 13.0)
	box(Vector3(5.5, .67, 1), Vector3(.35, 1.1, 4), "cwall"); box(Vector3(-4.5, .67, 1.8), Vector3(3.6, 1.1, .35), "cwall")
func _crate(p: Vector3, deg: float) -> void:
	var s := 1.2; box(p + Vector3(0, s / 2, 0), Vector3(s, s, s), "iron", true, deg_to_rad(deg))
	for a in [-1, 1]:
		for b in [-1, 1]: box(p + Basis(Vector3.UP, deg_to_rad(deg)) * Vector3(a * s / 2, s / 2, b * s / 2), Vector3(.09, s + .03, .09), "beam", false, deg_to_rad(deg))
	for y in [.03, s]:
		for a in [-1, 1]: box(p + Basis(Vector3.UP, deg_to_rad(deg)) * Vector3(0, y, a * s / 2), Vector3(s, .09, .09), "beam", false, deg_to_rad(deg)); box(p + Basis(Vector3.UP, deg_to_rad(deg)) * Vector3(a * s / 2, y, 0), Vector3(.09, .09, s), "beam", false, deg_to_rad(deg))
	if p.y < .5: blob(p, Vector2(1.9, 1.9), deg_to_rad(deg))
func _walls() -> void:
	var L := 47.0
	for i in range(-12, 12):
		var c := i * 4.0 + 2.0
		for s in [-1, 1]:
			box(Vector3(c, 1.5, s * (L + 1)), Vector3(3.94, 3.0, .22), "cwall"); box(Vector3(s * (L + 1), 1.5, c), Vector3(.22, 3.0, 3.94), "cwall")
			box(Vector3(c - 2, 1.6, s * (L + 1)), Vector3(.34, 3.2, .36), "fwall", false); box(Vector3(s * (L + 1), 1.6, c - 2), Vector3(.36, 3.2, .34), "fwall", false)
	for s in [-1, 1]:
		blob(Vector3(0, 0, s * (L + 1)), Vector2(96, 2.0)); blob(Vector3(s * (L + 1), 0, 0), Vector2(2.0, 96))
func _sm(n: String, mats: Array, o := {}) -> Dictionary:
	var d := {}
	for m in mats: d[m] = Mats.pbr(S + n + "_" + m, o)
	return d
func _buildings() -> void:
	var b := _sm("bld", ["Material_137", "Material_139"])
	prop(S + "bld.glb", Vector3(-27, 0, -24), 90, Vector3.ONE * 1.15, "box", b)
	prop(S + "bld.glb", Vector3(27, 0, 20), -90, Vector3.ONE * 1.15, "box", b)
	var g := _sm("garage", ["Box.001", "Vorota.004", "Shifer"])
	prop(S + "garage.glb", Vector3(-37, 0, 8), 180, Vector3.ONE * 1.12, "mesh", g)
	prop(S + "garage.glb", Vector3(6, 0, -35), -90, Vector3.ONE * 1.12, "mesh", g)
func _containers() -> void:
	var tints := [Color(.78, .27, .16), Color(.16, .36, .58), Color(.25, .45, .3), Color(.9, .6, .2), Color(.8, .8, .78)]
	var vs := []
	for t in tints: vs.append(_sm("cont", ["frame", "front_doors", "corrugated_sides"], {tint = t}))
	var s := Vector3(6.06 / 12.85, 2.59 / 5.93, 2.44 / 6.7); var i := 0
	for c in [[20, 0, -14, 90], [23, 0, -14, 90], [23, 1, -14, 90], [29, 0, -18, 0], [29, 1, -18, 0], [29, 0, -24, 4], [36, 0, -12, 90], [36, 1, -12.6, 88], [20, 0, -26, 0], [13.5, 0, -24, 90], [37, 0, -27, 90], [37, 0, -34, 90], [37, 1, -30, 90], [26, 0, -36, 0], [33, 0, 0, 30], [-14, 0, 25, 90], [-14, 1, 25, 90], [-7, 0, 31, 0], [-20, 0, 18, 15], [9, 0, 34, 0], [9, 1, 34.3, 2], [-42, 0, -36, 90], [-28, 0, 26, 100], [-40, 0, 25, 0], [-24, 0, 42, 5], [-33, 0, -14, 20], [10, 0, 14, 70]]:
		prop(S + "cont.glb", Vector3(c[0], c[1] * 2.59, c[2]), c[3], s, "box", vs[(i * 3 + i / 4) % 5], c[1] == 0); i += 1
func _props() -> void:
	for v in [["ural", -8, -19, 75], ["van", 17, 12, 20], ["bus", -2, 20, 96], ["burnt1", -24, -6, 130], ["burnt2", 12, 24, 40], ["wreck1", 33, 8, -20], ["boxcar1", -12, -40, 90]]:
		prop(M + "v_%s.glb" % v[0], Vector3(v[1], 0, v[2]), v[3], Vector3.ONE, "box")
	prop(S + "fork.glb", Vector3(-10.5, .12, -6.5), 210, Vector3.ONE * .85, "box", _sm("fork", ["ForkLift_01"]))
	var p := func(n: String, x: float, z: float, r := 0.0, y := 0.0, k := "box") -> void: prop(M + "%s/%s.gltf" % [n, n], Vector3(x, y, z), r, Vector3.ONE, k, {}, y < .5)
	for b in [[-16, 8, 0], [-16, 10.4, 4], [-30, 30, 90], [-27.6, 30, 88], [15.6, 3, 90], [17, 32, 20], [30, 30, 0], [30, 32.4, 5], [-20, -38, 90], [16, -6, 0], [-33, -8, 80], [0, 12, 90], [2.5, 12.3, 92], [-38, 30, 20], [-34, 33.5, 70], [-22, 36, 0], [-12, 15, 30]]: p.call("concrete_road_barrier_02", b[0], b[1], b[2])
	for b in [[-12.6, 4.6], [-12, 5], [-12.4, 5.6], [12.6, -9.8], [18, -17], [18.5, -17.7], [-5, 27], [-17, 27.8], [24, 9], [24.5, 9.6], [-32, 14]]: p.call("barrel_03", b[0], b[1], b[0] * 40, .12 if absf(b[0]) < 13.5 and absf(b[1] + 2) < 9 else 0.0)
	for b in [["portable_generator", -6, 8.2, 20], ["portable_generator", 21, 5, 70], ["metal_trash_can", 18.2, 14.6, 0], ["old_tyre", -22, -3, 0], ["old_tyre", -22.4, -2, 60], ["utility_box_02", 19.2, 16, -90], ["small_lpg_tank", -18, -14, 10], ["wooden_military_crate", -33.5, 2, 90], ["wooden_military_crate", 27, -29, 5], ["old_military_crate", -7.5, 33.4, 12], ["cardboard_box_01", 8, -8.6, 30], ["cardboard_box_01", 7.2, -8.9, 75], ["plastic_crate_02", -10.8, 5.4, 15], ["propane_tank", 21.8, 6, 0], ["modular_industrial_pipes_01", -19, -20, 0]]:
		p.call(b[0], b[1], b[2], b[3], .12 if absf(b[1]) < 13.8 and absf(b[2] + 2) < 9 else 0.0)
	var sm := _sm("sand", ["Sandbag_MTL"])
	for w in [[-22, 10, 0], [22, -2, 90], [4, 27, 0], [-36, 26, 45], [34, 27, -40], [-3, -24, 0]]:
		var c := Vector3(w[0], 0, w[1]); var b := Basis(Vector3.UP, deg_to_rad(w[2]))
		for y in 5:
			for i in 7 - (y % 2): prop(S + "sand.glb", c + b * Vector3((i - 3 + (y % 2) * .5) * .5, y * .17, 0), w[2] + (i * 37 + y * 11) % 9 - 4, Vector3.ONE * 1.06, "", sm, false)
		var cs := CollisionShape3D.new(); var bs := BoxShape3D.new(); bs.size = Vector3(3.6, .95, .4); cs.shape = bs; cs.transform = Transform3D(b, c + Vector3(0, .47, 0)); body.add_child(cs); cs.set_meta("m", "dirt"); blob(c, Vector2(4.1, 1.0), deg_to_rad(w[2]))
	for s in [[-9, .12, -9.6, 0], [9.5, 3.0, -9.6, 0], [1.5, .12, 5.2, 180], [-35.5, 0, 5, 90], [8.5, 0, -33.6, 180], [31, 0, -21, 0], [39, 0, -23, -90], [-10, 0, 28.5, 90], [-33, 0, -34, 0], [20.5, 0, 31, 90]]:
		loot_spots.append(Transform3D(Basis(Vector3.UP, deg_to_rad(s[3])), Vector3(s[0], s[1], s[2])))
	for s in [[-8, -2], [6, -5], [0, 3.4], [19, -20], [32, -14], [26, 6], [-26, -12], [-30, 18], [-8, 14], [8, 18], [2, -28], [-20, -30], [33, 20], [14, 28], [40, -5], [-10, -32]]:
		patrol.append(Vector3(s[0], 0, s[1]))
	spawns = patrol.duplicate()
func _outside() -> void:
	var rng := RandomNumberGenerator.new(); rng.seed = 5
	var vs := {}
	for i in 190:
		var a := rng.randf() * TAU; var d := rng.randf_range(56, 112); var x := cos(a) * d; var z := sin(a) * d
		if absf(x) < 51 and absf(z) < 51: continue
		var k: String = ["pine1", "pine2", "pine3", "pine1", "tree1", "tree2"][rng.randi() % 6]
		if not vs.has(k): vs[k] = []
		var h := rng.randf_range(8, 15); vs[k].append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3(h * .62, h, h * .62)), Vector3(x, -.2, z)))
	for k in vs:
		var tx: Texture2D = load("res://assets/fx/%s.webp" % k); var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES)
		for r in 3:
			var b := Basis(Vector3.UP, r * PI / 3)
			for v in [[-.5, 0, 0, 1], [.5, 1, 1, 0], [.5, 0, 1, 1], [-.5, 0, 0, 1], [-.5, 1, 0, 0], [.5, 1, 1, 0]]: st.set_normal(Vector3(0, .8, .6)); st.set_uv(Vector2(v[2], v[3])); st.add_vertex(b * Vector3(v[0], v[1], 0))
		var m := StandardMaterial3D.new(); m.albedo_texture = tx; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR; m.alpha_scissor_threshold = .45; m.cull_mode = BaseMaterial3D.CULL_DISABLED; m.roughness = 1; m.albedo_color = Color(.8, .85, .8)
		var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.mesh = st.commit(); mm.instance_count = vs[k].size()
		for i in vs[k].size(): mm.set_instance_transform(i, vs[k][i])
		var mi := MultiMeshInstance3D.new(); mi.multimesh = mm; mi.material_override = m; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(mi)
	var b := _sm("bld", ["Material_137", "Material_139"])
	for c in [[-62, -30, 90], [20, -66, 0], [66, 14, -90], [-20, 64, 180]]: prop(S + "bld.glb", Vector3(c[0], 0, c[1]), c[2], Vector3(1.5, 1.9, 1.5), "", b, false)
func _lights() -> void:
	for x in [-9.0, 0.0, 9.0]:
		for z in [-6.5, 2.5]:
			var q := MeshInstance3D.new(); var m := BoxMesh.new(); m.size = Vector3(1.3, .07, .2); q.mesh = m; q.material_override = mkey["lamp"]; q.position = Vector3(x, 5.3, z); add_child(q)
		var o := OmniLight3D.new(); o.position = Vector3(x, 4.7, -2); o.light_color = Color(1, .87, .68); o.light_energy = 2.4; o.omni_range = 9; o.omni_attenuation = 1.3; o.shadow_enabled = false; add_child(o)
	var p := ReflectionProbe.new(); p.position = Vector3(0, 3.2, -2); p.size = Vector3(28, 6.6, 18); p.interior = true; p.box_projection = true; p.update_mode = ReflectionProbe.UPDATE_ONCE; p.ambient_mode = ReflectionProbe.AMBIENT_COLOR; p.ambient_color = Color(.62, .68, .74); p.ambient_color_energy = .42; p.blend_distance = .6; add_child(p)
func bake_nav() -> void:
	var nm := NavigationMesh.new(); nm.geometry_parsed_geometry_type = NavigationMesh.PARSED_GEOMETRY_STATIC_COLLIDERS; nm.geometry_source_geometry_mode = NavigationMesh.SOURCE_GEOMETRY_ROOT_NODE_CHILDREN
	nm.cell_size = .2; nm.cell_height = .1; nm.agent_radius = .4; nm.agent_height = 1.7; nm.agent_max_climb = .3; nm.filter_baking_aabb = AABB(Vector3(-47, -1, -47), Vector3(94, 5, 94))
	var g := NavigationMeshSourceGeometryData3D.new(); NavigationServer3D.parse_source_geometry_data(nm, g, self); NavigationServer3D.bake_from_source_geometry_data(nm, g)
	print("nav polys ", nm.get_polygon_count()); ResourceSaver.save(nm, "res://assets/nav.res")
static func environment() -> WorldEnvironment:
	var w := WorldEnvironment.new(); var e := Environment.new(); w.environment = e
	var s := Sky.new(); var pm := PanoramaSkyMaterial.new(); pm.panorama = load("res://assets/world/sky.hdr"); s.sky_material = pm; s.radiance_size = Sky.RADIANCE_SIZE_256; s.process_mode = Sky.PROCESS_MODE_QUALITY
	e.background_mode = Environment.BG_SKY; e.sky = s; e.ambient_light_source = Environment.AMBIENT_SOURCE_SKY; e.ambient_light_energy = .85; e.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	e.tonemap_mode = Environment.TONE_MAPPER_AGX; e.tonemap_exposure = 1.2; e.tonemap_agx_contrast = 1.4; e.tonemap_agx_white = 12.0
	e.fog_enabled = true; e.fog_light_color = Color(.68, .74, .8); e.fog_density = .0016; e.fog_sun_scatter = .15; e.fog_sky_affect = .12; e.fog_aerial_perspective = .25
	e.glow_enabled = true; e.glow_intensity = .5; e.glow_bloom = .02; e.glow_hdr_threshold = 1.15; e.glow_blend_mode = Environment.GLOW_BLEND_MODE_SOFTLIGHT if false else Environment.GLOW_BLEND_MODE_ADDITIVE
	e.adjustment_enabled = true; e.adjustment_contrast = 1.08; e.adjustment_saturation = .96
	return w
static func sun() -> DirectionalLight3D:
	var l := DirectionalLight3D.new(); l.rotation_degrees = Vector3(-38, 40, 0); l.light_color = Color(1, .93, .82); l.light_energy = 2.6; l.shadow_enabled = true
	l.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS; l.directional_shadow_max_distance = 62; l.directional_shadow_split_1 = .22; l.shadow_bias = .04; l.shadow_normal_bias = 1.2; l.shadow_blur = 1.1; l.directional_shadow_blend_splits = true
	return l
