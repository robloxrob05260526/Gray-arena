extends Node3D
## godot --path native res://test/shot.tscn -- mode out.png [args]
func _ready() -> void:
	var a := OS.get_cmdline_user_args()
	var e := WorldEnvironment.new(); var en := Environment.new(); e.environment = en; add_child(e)
	en.background_mode = Environment.BG_COLOR; en.background_color = Color(.5, .56, .62); en.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; en.ambient_light_color = Color(.7, .75, .8); en.ambient_light_energy = 1.3
	en.tonemap_mode = Environment.TONE_MAPPER_AGX
	var s := DirectionalLight3D.new(); s.rotation_degrees = Vector3(-40, 25, 0); s.light_energy = 2.2; add_child(s)
	var c := Camera3D.new(); add_child(c); c.fov = 35
	if a[0] == "chars":
		var i := 0
		for n in a[3].split(","):
			for k in [a[2]]:
				var x := Soldier.new(); add_child(x); x.setup(k); x.position = Vector3(i % 6 * 1.3, 0, 0); x.play(n); x.ap.seek(float(a[4]), true); x.ap.pause()
				x.rotation_degrees.y = float(a[5]) if a.size() > 5 else 0.0
				i += 1
		c.position = Vector3((i - 1) * .65, 1.15, 1.6 + i * .42); c.look_at(Vector3((i - 1) * .65, .9, 0))
		c.fov = 45
	if a[0] == "world": # world out x y z lookx looky lookz [nav]
		for n in get_children(): if n != c: n.queue_free()
		var t0 := Time.get_ticks_msec(); add_child(World.environment()); add_child(World.sun()); var w := World.new(); add_child(w); w.build(); print("build ms ", Time.get_ticks_msec() - t0)
		if a.size() > 8: w.bake_nav()
		c.fov = 65
		if a[2].contains(","):
			var k := 0
			for v in a[2].split("/"):
				var f := v.split_floats(","); c.position = Vector3(f[0], f[1], f[2]); c.look_at(Vector3(f[3], f[4], f[5]))
				for i in 5: await get_tree().process_frame
				get_viewport().get_texture().get_image().save_png(a[1] + "_%d.png" % k); k += 1
				print("draws ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), " prims ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME), " vramMB ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED) / 1048576)
			get_tree().quit(); return
	if a[0] == "vm": # vm out gun skin ads anim time
		var k := a[2]; var r := GunRig.new(); c.add_child(r); r.setup(k, a[3]); c.fov = 62.0; c.position.y = 1.6
		var t := float(a[4])
		r.transform = Transform3D(Basis(), D.POSE[k].hip).interpolate_with(D.ads_xf(k), t)
		r.set_param("fov_k", tan(deg_to_rad(31.0)) / tan(deg_to_rad(27.0 if t < .5 else 20.0)))
		r.play(a[5] if a.size() > 5 else "idle", 0.0); r.ap.seek(float(a[6]) if a.size() > 6 else 0.0, true); r.ap.pause()
		var l := ColorRect.new(); l.color = Color(1, 0, 0, .8); l.size = Vector2(2, 2); l.position = get_viewport().get_visible_rect().size / 2 - Vector2.ONE; add_child(l)
	for i in 6: await get_tree().process_frame
	get_viewport().get_texture().get_image().save_png(a[1]); get_tree().quit()
	print("draws ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), " prims ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME), " vramMB ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED) / 1048576)
