class_name GunRig extends Node3D
## Animated first-person arms + gun. Rig looks down -Z once mounted.
var key := ""
var g: Dictionary
var ap: AnimationPlayer
var rig: Node3D
var mats: Array[ShaderMaterial] = []
var arm_mat: ShaderMaterial
var gun_meshes: Array[MeshInstance3D] = []
var arm_meshes: Array[MeshInstance3D] = []
var skel: Skeleton3D
var gun_bone := -1
static var shader: Shader
static var glass: Shader  # same shader, but cuts the holo window out
func setup(k: String, skin := "stock", first_person := true) -> GunRig:
	key = k; g = D.GUNS[k]; var dir: String = g.dir
	if shader == null: shader = load("res://src/vm.gdshader")
	rig = load("res://assets/vm/%s/scene.gltf" % dir).instantiate()
	var sc: float = g.real / D.LEN[dir]
	rig.transform = Transform3D(Basis(Vector3.UP, PI).scaled(Vector3.ONE * sc), Vector3(0, -D.CAM[dir].y * sc, 0)); add_child(rig)
	var by := {}
	for m in g.mats: by[m] = _mat("res://assets/vm/%s/%s" % [dir, m]); mats.append(by[m])
	arm_mat = _mat("res://assets/vm/arms/arms")
	for c: MeshInstance3D in rig.find_children("*", "MeshInstance3D", true, false):
		c.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; c.extra_cull_margin = 16384.0; c.lod_bias = 8.0
		var arms := false
		for i in c.mesh.get_surface_count():
			var mn := c.mesh.surface_get_material(i).resource_name
			if mn == "arms": arms = true; c.set_surface_override_material(i, arm_mat)
			else: c.set_surface_override_material(i, by.get(mn, mats[0]))
		if arms: arm_meshes.append(c)
		else: gun_meshes.append(c)
	skel = rig.find_children("*", "Skeleton3D", true, false)[0]
	ap = rig.find_children("*", "AnimationPlayer", true, false)[0]
	for s in ["idle", "walk", "run"]:
		if g.an.has(s): ap.get_animation(g.an[s]).loop_mode = Animation.LOOP_LINEAR
	set_skin(skin)
	if not first_person:
		for a in arm_meshes: a.visible = false
		set_param("squeeze", 0.0)
	play("idle")
	return self
func _mat(p: String) -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = shader
	var cut := Mats.tex(p + "_g")
	if cut:
		if glass == null: glass = Shader.new(); glass.code = shader.code.replace("uniform float skin = 0.0;", "uniform float skin = 0.0;\nuniform sampler2D t_g : filter_linear;").replace("void fragment() {", "void fragment() {\n	if (texture(t_g, UV).r < .5) discard;")
		m.shader = glass; m.set_shader_parameter("t_g", cut)
	m.set_shader_parameter("t_a", Mats.tex(p + "_a")); m.set_shader_parameter("t_n", Mats.tex(p + "_n")); m.set_shader_parameter("t_r", Mats.tex(p + "_r"))
	return m
func set_param(n: String, v: Variant) -> void:
	for m in mats: m.set_shader_parameter(n, v)
	arm_mat.set_shader_parameter(n, v)
func set_skin(s: String) -> void:
	var d: Dictionary = D.SKINS[s]
	for i in mats.size():
		var m := mats[i]; var on: bool = d.has("p") and not (g.mats[i] in ["Scope"])
		m.set_shader_parameter("skin", 1.0 if on else 0.0)
		if not on: continue
		m.set_shader_parameter("t_s", load("res://assets/skins/%s.png" % s)); m.set_shader_parameter("ref_lum", g.lum)
		for p in ["s_rough", "s_metal", "s_scale", "s_glow", "s_gold", "s_flow", "s_flake"]: m.set_shader_parameter(p, d.p.get(p, 0.0))
func has(a: String) -> bool: return g.an.has(a)
func length(a: String) -> float: return ap.get_animation(g.an[a]).length if has(a) else 0.0
func play(a: String, blend := .15, speed := 1.0, restart := false) -> void:
	if not has(a): a = "idle"
	if restart: ap.stop(true)
	ap.play(g.an[a], blend, speed)
