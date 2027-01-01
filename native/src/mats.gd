class_name Mats
## Shared PBR material builder: <prefix>_a albedo, _n normal, _r (R=AO, G=rough, B=metal)
static var cache := {}
static func tex(p: String) -> Texture2D:
	for e in [".jpg", ".png", ".webp"]:
		if ResourceLoader.exists(p + e): return load(p + e)
	return null
static func pbr(prefix: String, opts := {}) -> StandardMaterial3D:
	var key := prefix + str(opts)
	if cache.has(key): return cache[key]
	var m := StandardMaterial3D.new()
	m.albedo_texture = tex(prefix + "_a")
	var n := tex(prefix + "_n")
	if n: m.normal_enabled = true; m.normal_texture = n; m.normal_scale = opts.get("ns", 1.0)
	var r := tex(prefix + "_r")
	if r:
		m.roughness_texture = r; m.roughness_texture_channel = BaseMaterial3D.TEXTURE_CHANNEL_GREEN
		if opts.get("metal", true): m.metallic = 1.0; m.metallic_texture = r; m.metallic_texture_channel = BaseMaterial3D.TEXTURE_CHANNEL_BLUE
	else: m.roughness = opts.get("rough", 0.85)
	if opts.has("tri"):
		m.uv1_triplanar = true; m.uv1_world_triplanar = true; m.uv1_scale = Vector3.ONE * float(opts.tri)
	if opts.has("uv"): m.uv1_scale = Vector3.ONE * float(opts.uv)
	m.albedo_color = opts.get("tint", Color.WHITE)
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	cache[key] = m
	return m
static func apply(root: Node, mat: Material) -> void:
	for c in root.find_children("*", "MeshInstance3D", true, false):
		for i in c.mesh.get_surface_count(): c.set_surface_override_material(i, mat)
