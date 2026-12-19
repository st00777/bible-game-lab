extends Node3D
var window
var camera:Camera3D
var last := -1.0
var surfaces := []
var originals := []
var paper_mats := []
var prepared := false
var on_web := OS.has_feature("web")

func _ready():
 OS.low_processor_usage_mode=true
 var num := 6
 if on_web:
  window = JavaScriptBridge.get_interface("window")
  num = int(JavaScriptBridge.eval("Number(new URLSearchParams(location.search).get('chapter'))",true))
 if num not in [6,9,10]:
  num = 6
 var book = load("res://desk%d.glb" % num).instantiate()
 add_child(book)
 for existing in book.find_children("*","Light3D",true,false):
  existing.visible = false
 camera = book.find_child("Fixed",true,false)
 camera.current = true
 var world := WorldEnvironment.new()
 var env := Environment.new()
 env.background_mode = Environment.BG_COLOR
 env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
 env.ambient_light_color = Color(1,.91,.8)
 env.ambient_light_energy = .31
 world.environment = env
 add_child(world)
 var sun=DirectionalLight3D.new()
 sun.light_color=Color("#ffe6c9")
 sun.light_energy=.62
 sun.shadow_enabled=true
 sun.shadow_normal_bias=0.4
 add_child(sun)
 sun.look_at(Vector3(4.6,-7,3.8),Vector3.UP)
 var lamp=OmniLight3D.new()
 lamp.position=Vector3(-2.95,1.12,-1.75)
 lamp.light_color=Color("#ff9c38")
 lamp.light_energy=.86
 lamp.omni_range=4.2
 add_child(lamp)
 for pair in [[-5.19,.26],[-4.83,.09],[.80,.26],[1.13,.08]]:
  var g=MeshInstance3D.new()
  var geom=BoxMesh.new()
  geom.size=Vector3(pair[1],.1,13)
  g.mesh=geom
  g.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY
  g.position=Vector3(pair[0],4.1,-2.95)
  g.rotation.y=-.25
  add_child(g)
 for node_name in ["LeafFront","LeafBack"]:
  var leaf = book.find_child(node_name,true,false)
  surfaces.append(leaf)
  originals.append(leaf.mesh.surface_get_arrays(0))
  paper_mats.append(leaf.mesh.surface_get_material(0))
 get_viewport().size_changed.connect(fit)
 fit()
 turn(0)
 prepared=true
 if on_web:
  await get_tree().process_frame
  await get_tree().process_frame
  window.bookReady = true
func fit():
 var size=get_viewport().get_visible_rect().size
 camera.fov=rad_to_deg(2.0*atan(max(6.18,8.64*size.y/size.x)/16.85))
func _process(_dt):
 if not prepared: return
 var value:float
 if on_web: value=float(window.bookProgress)
 else: value=clamp(get_viewport().get_mouse_position().x/get_viewport().get_visible_rect().size.x,0.,1.)
 if abs(value-last)>.0001: turn(value)
func turn(p:float):
 last=p
 var curve=sin(p*PI)
 for k in range(2):
  var coords=originals[k].duplicate(true)
  var vertices=coords[Mesh.ARRAY_VERTEX]
  var normals=coords[Mesh.ARRAY_NORMAL]
  for idx in range(vertices.size()):
   var o=vertices[idx]
   var u=round(clamp(o.x/2.39,0.,1.)*56)/56.
   var v=o.z/3.35+0.5
   var a=p*PI+curve*((.5-u)*1.34+.09*(v-.5))
   var half=curve*1.34/112.
   var middle=a+half*(round(u*56)-1.)
   var length=2.39*u
   if abs(half)>.000001:
    length=(2.39/56.)*sin(round(u*56)*half)/sin(half)
   vertices[idx]=Vector3(cos(middle)*length,o.y+sin(middle)*length,o.z+.039*curve*u*u*(v-.5))
   var b=a+(.62*exp(-21.*u)+.054*cos(u*PI))*cos(p*PI)
   normals[idx]=Vector3(-sin(b),cos(b),0.)*(1 if k==0 else -1)
  coords[Mesh.ARRAY_VERTEX]=vertices
  coords[Mesh.ARRAY_NORMAL]=normals
  var mesh=ArrayMesh.new()
  mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,coords)
  mesh.surface_set_material(0,paper_mats[k])
  surfaces[k].mesh=mesh

