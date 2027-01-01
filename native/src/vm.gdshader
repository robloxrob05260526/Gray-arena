shader_type spatial;
render_mode cull_back, diffuse_burley, specular_schlick_ggx;
// First-person arms & guns: own FOV, squeezed depth (never clips into walls), skin finish on UV2.
uniform sampler2D t_a : source_color, filter_linear_mipmap_anisotropic;
uniform sampler2D t_n : hint_normal, filter_linear_mipmap_anisotropic;
uniform sampler2D t_r : hint_default_white, filter_linear_mipmap_anisotropic;
uniform sampler2D t_s : source_color, repeat_enable, filter_linear_mipmap_anisotropic;
uniform float skin = 0.0;
uniform float s_scale = 2.2;
uniform float s_rough = 0.35;
uniform float s_metal = 0.1;
uniform float s_glow = 0.0;      // alpha mask -> emission
uniform float s_gold = 0.0;      // alpha mask -> metal
uniform float s_flow = 0.0;      // animated glow
uniform float s_flake = 0.0;     // pearlescent shift
uniform float ref_lum = 0.03;
uniform float fov_k = 1.0;
uniform float squeeze = 1.0;
uniform vec3 tint : source_color = vec3(1.0);
void vertex() {
	vec4 p = PROJECTION_MATRIX * MODELVIEW_MATRIX * vec4(VERTEX, 1.0);
	if (squeeze > 0.5) { p.xy *= fov_k; p.z = mix(p.z, p.w, 0.9); }
	POSITION = p;
}
void fragment() {
	vec3 a = texture(t_a, UV).rgb * tint;
	vec3 r = texture(t_r, UV).rgb;
	float rough = r.g, metal = r.b;
	NORMAL_MAP = texture(t_n, UV).rgb;
	if (skin > 0.5) {
		vec4 s = texture(t_s, UV2 * s_scale);
		float l = dot(a, vec3(0.2126, 0.7152, 0.0722));
		float d = mix(0.38, 1.12, smoothstep(0.0, ref_lum * 2.0, l));
		float fres = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 2.0);
		vec3 c = s.rgb * d * .8;
		c = mix(c, c * (0.6 + 0.6 * cos(6.283 * (fres + UV2.x + vec3(0.0, 0.33, 0.67)))) + c * .3, s_flake);
		// bare metal shows on the brightest worn edges
		float wear = smoothstep(ref_lum * 5.0, ref_lum * 11.0, l);
		a = mix(c, a, wear * .8);
		rough = mix(mix(rough, s_rough, .75), rough, wear);
		metal = mix(max(s_metal, s.a * s_gold), metal, wear);
		rough = mix(rough, .22, s.a * s_gold);
		float pulse = mix(1.0, .55 + .45 * sin(TIME * 2.6 - UV2.x * 14.0), s_flow);
		EMISSION = s.rgb * s.a * s_glow * pulse;
	}
	ALBEDO = a; ROUGHNESS = clamp(rough, .08, 1.0); METALLIC = metal; SPECULAR = .5;
}
