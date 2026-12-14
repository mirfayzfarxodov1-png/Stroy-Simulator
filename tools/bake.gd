extends SceneTree
func _initialize():
	call_deferred("bake")
func bake():
	var land=Terrain3D.new()
	root.add_child(land)
	var img=Image.create(128,512,false,Image.FORMAT_RF)
	var n=FastNoiseLite.new()
	n.seed=1585
	n.frequency=0.046
	for z in 512:
		for x in 128:
			var ridge=1.0-abs(n.get_noise_2d(x,z))
			var h=smoothstep(22.0,55.0,abs(x-64))*(4+13*ridge*ridge+6*n.get_noise_2d(x*.33,z*.33))
			img.set_pixel(x,z,Color(h,0,0))
	var maps:Array[Image]=[img,null,null]
	land.data.import_images(maps,Vector3.ZERO,0,1)
	var file=FileAccess.open("res://ridge.bin",FileAccess.WRITE)
	for z in range(0,512,2):
		for x in range(0,128,2):
			var h=land.data.get_height(Vector3(x,0,z))
			file.store_8(clampi(round(h*10),0,255))
	file.close()
	quit()
