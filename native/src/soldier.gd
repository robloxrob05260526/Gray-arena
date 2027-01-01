class_name Soldier extends Node3D
## Third-person soldier: atlas body, separate rifle, baked clips (see tools/pipeline/native/anim.py)
static var libs := {}
var kind := "swat"
var skel: Skeleton3D
var ap: AnimationPlayer
var gun: Node3D
var gun_at: BoneAttachment3D
var muzzle := Vector3.ZERO
var cur := ""
var pitch := 0.0
static func lib(k: String, hip: String) -> Dictionary:
	if libs.has(k): return libs[k]
	var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/chars/%s_anim.json" % k))
	var L := AnimationLibrary.new()
	for cn in d.clips:
		var c: Dictionary = d.clips[cn]
		var a := Animation.new(); var n := int(c.n); var fps: float = d.fps
		a.length = (n - 1) / fps
		a.loop_mode = Animation.LOOP_NONE if cn == "death" else Animation.LOOP_LINEAR
		for b in c.bones:
			var q: Array = c.bones[b]; var t := a.add_track(Animation.TYPE_ROTATION_3D)
			a.track_set_path(t, NodePath("%s:%s" % [hip, b]))
			for f in n: a.rotation_track_insert_key(t, f / fps, Quaternion(q[f*4], q[f*4+1], q[f*4+2], q[f*4+3]).normalized())
		var h: Array = c.hip; var t2 := a.add_track(Animation.TYPE_POSITION_3D)
		a.track_set_path(t2, NodePath("%s:Hips" % hip))
		for f in n: a.position_track_insert_key(t2, f / fps, Vector3(h[f*3], h[f*3+1], h[f*3+2]))
		a.compress()
		L.add_animation(cn, a)
	libs[k] = {lib = L, gun = d.gun, muzzle = d.muzzle}
	return libs[k]
func setup(k: String) -> Soldier:
	kind = k
	var m: Node3D = load("res://assets/chars/%s.glb" % k).instantiate(); add_child(m)
	skel = m.find_children("*", "Skeleton3D", true, false)[0]
	Mats.apply(m, Mats.pbr("res://assets/chars/" + k))
	for c in m.find_children("*", "MeshInstance3D", true, false): c.extra_cull_margin = 1.0
	var l := lib(k, str(m.get_path_to(skel)))
	ap = AnimationPlayer.new(); m.add_child(ap); ap.root_node = ap.get_path_to(m)
	ap.add_animation_library("", l.lib); ap.playback_default_blend_time = 0.22
	gun_at = BoneAttachment3D.new(); skel.add_child(gun_at); gun_at.bone_name = "RightHand"
	gun = load("res://assets/chars/%s_gun.glb" % k).instantiate(); gun_at.add_child(gun)
	Mats.apply(gun, Mats.pbr("res://assets/chars/%s_gun" % k))
	var g: Array = l.gun
	gun.transform = Transform3D(Basis(Vector3(g[0][0], g[1][0], g[2][0]), Vector3(g[0][1], g[1][1], g[2][1]), Vector3(g[0][2], g[1][2], g[2][2])), Vector3(g[0][3], g[1][3], g[2][3]))
	muzzle = Vector3(0, 0.03, l.muzzle)
	return self
func play(a: String, speed := 1.0) -> void:
	if cur != a: cur = a; ap.play(a)
	ap.speed_scale = speed
func muzzle_pos() -> Vector3: return gun.global_transform * muzzle
