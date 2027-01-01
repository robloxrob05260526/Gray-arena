class_name UI
static var f5: Font
static var f9: Font
static var fn: Font
const GR := Color("2fd38a")
const INK := Color("e9eef0")
const DIM := Color(.91, .94, .95, .74)
const PANEL := Color(.066, .09, .105, .86)
const LINE := Color(1, 1, 1, .14)
static func init() -> void:
	f5 = load("res://assets/fonts/tc5.ttf"); f9 = load("res://assets/fonts/tc9.ttf"); var v := FontVariation.new(); v.base_font = load("res://assets/fonts/num.ttf"); v.fallbacks = [f5]; fn = v
static func sb(bg: Color, line := LINE, w := 1, pad := 14) -> StyleBoxFlat:
	var s := StyleBoxFlat.new(); s.bg_color = bg; s.border_color = line; s.set_border_width_all(w); s.set_corner_radius_all(2); s.content_margin_left = pad; s.content_margin_right = pad; s.content_margin_top = pad * .5; s.content_margin_bottom = pad * .5; return s
static func label(t: String, size := 20, col := INK, f: Font = null) -> Label:
	var l := Label.new(); l.text = t; l.add_theme_font_override("font", f if f else f5); l.add_theme_font_size_override("font_size", size); l.add_theme_color_override("font_color", col); return l
static func button(t: String, size := 20, primary := false) -> Button:
	var b := Button.new(); b.text = t; b.focus_mode = Control.FOCUS_NONE; b.add_theme_font_override("font", f9 if primary else f5); b.add_theme_font_size_override("font_size", size)
	var bg := Color("23b877") if primary else PANEL
	b.add_theme_stylebox_override("normal", sb(bg, GR if primary else LINE)); b.add_theme_stylebox_override("hover", sb(bg.lightened(.06), GR)); b.add_theme_stylebox_override("pressed", sb(bg.darkened(.15), GR)); b.add_theme_stylebox_override("disabled", sb(Color(.1, .12, .13, .7)))
	for c in ["font_color", "font_hover_color", "font_pressed_color"]: b.add_theme_color_override(c, Color("06130d") if primary else INK)
	b.add_theme_color_override("font_disabled_color", DIM); return b
static func money(n: int) -> String:
	var s := str(n); var o := ""; var i := s.length()
	while i > 3: o = "," + s.substr(i - 3, 3) + o; i -= 3
	return s.substr(0, i) + o
