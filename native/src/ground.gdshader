shader_type spatial;
// World-space ground: worn concrete yard, gravel verges, damp patches with puddles
uniform sampler2D a1 : source_color, repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D n1 : hint_normal, repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D r1 : repeat_enable, filter_linear_mipmap;
uniform sampler2D a2 : source_color, repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D n2 : hint_normal, repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D mask : repeat_enable, filter_linear_mipmap;
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xz; }
void fragment() {
	vec2 u1 = w / 3.2, u2 = w / 2.6;
	vec3 m = texture(mask, w / 46.0).rgb;
	float e = smoothstep(33.0, 41.0, max(abs(w.x), abs(w.y)) + (m.g - .5) * 14.0);
	vec3 c1 = texture(a1, u1).rgb, c2 = texture(a2, u2).rgb;
	vec3 r = texture(r1, u1).rgb;
	float h = dot(c2, vec3(.33));
	float k = smoothstep(.35, .65, e + (h - .25) * .6 * e);
	vec3 a = mix(c1, c2 * .9, k) * mix(.72, 1.12, m.b);
	float wet = smoothstep(.56, .68, m.r) * (1.0 - k * .7);
	float pud = smoothstep(.69, .74, m.r + (.5 - dot(c1, vec3(.33))) * .12) * (1.0 - k);
	ALBEDO = a * mix(1.0, .52, wet);
	ROUGHNESS = mix(mix(r.g, .92, k), mix(.42, .04, pud), wet);
	NORMAL_MAP = mix(mix(texture(n1, u1).rgb, texture(n2, u2).rgb, k), vec3(.5, .5, 1.0), pud);
	SPECULAR = mix(.4, .6, pud);
}
