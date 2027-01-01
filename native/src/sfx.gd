class_name Sfx extends Node
## Pooled 2D/3D one-shots
static var me: Sfx
var flat: Array[AudioStreamPlayer] = []
var pos: Array[AudioStreamPlayer3D] = []
var fi := 0
var pi_ := 0
static var cache := {}
func _ready() -> void:
	me = self
	for i in 14: var p := AudioStreamPlayer.new(); add_child(p); flat.append(p)
	for i in 20: var p := AudioStreamPlayer3D.new(); p.unit_size = 9; p.max_distance = 140; p.attenuation_filter_cutoff_hz = 9000; add_child(p); pos.append(p)
static func s(n: String) -> AudioStream:
	if not cache.has(n): cache[n] = load("res://assets/snd/%s.mp3" % n) if ResourceLoader.exists("res://assets/snd/%s.mp3" % n) else null
	return cache[n]
static func play(n: String, vol := 1.0, pitch := 1.0) -> void:
	var st := s(n); if st == null or me == null: return
	var p := me.flat[me.fi]; me.fi = (me.fi + 1) % me.flat.size(); p.stream = st; p.volume_db = linear_to_db(vol); p.pitch_scale = pitch * randf_range(.97, 1.03); p.play()
static func at(n: String, where: Vector3, vol := 1.0, unit := 9.0) -> void:
	var st := s(n); if st == null or me == null: return
	var p := me.pos[me.pi_]; me.pi_ = (me.pi_ + 1) % me.pos.size(); p.stream = st; p.unit_size = unit; p.volume_db = linear_to_db(vol); p.pitch_scale = randf_range(.95, 1.05); p.global_position = where; p.play()
