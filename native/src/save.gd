class_name Save
static var d := {money = 300000, gun = "ar", side = "p9", owned = ["ar", "p9"], skins = {}, eq = {}, raids = 0, ext = 0, kills = 0, sens = 1.0, q = 1}
static func load_() -> void:
	if FileAccess.file_exists("user://save.json"):
		var x: Variant = JSON.parse_string(FileAccess.get_file_as_string("user://save.json"))
		if x is Dictionary: d.merge(x, true)
static func save() -> void:
	var f := FileAccess.open("user://save.json", FileAccess.WRITE); if f: f.store_string(JSON.stringify(d))
static func skin(g: String) -> String: return d.eq.get(g, "stock")
static func has_skin(g: String, s: String) -> bool: return s == "stock" or s in d.skins.get(g, [])
