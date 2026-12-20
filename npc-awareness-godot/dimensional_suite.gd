extends Node
# Standalone actual Godot physics qualification; not proprietary SDK code.
const MODES = {
 "1d-line": [2, Vector3(1,0,0)],
 "2d-side": [2, Vector3(.8,-.6,0)],
 "2d-top-down": [2, Vector3(.6,.8,0)],
 "2d-grid": [2, Vector3(0,1,0)],
 "2d-isometric-world": [2, Vector3(-.6,.8,0)],
 "2.5d-plane": [3, Vector3(.6,0,.8)],
 "3d-spatial": [3, Vector3(2.0/3,1.0/3,2.0/3)],
 "3d-vertical": [3, Vector3(0,1,0)]
}
var host2: Node2D
var host3: Node3D
var source2: StaticBody2D
var wall2: StaticBody2D
var source3: StaticBody3D
var wall3: StaticBody3D
func body2(layer: int, shape: Shape2D) -> StaticBody2D:
 var b := StaticBody2D.new()
 b.collision_layer=layer
 b.collision_mask=0
 var c := CollisionShape2D.new()
 c.shape=shape
 b.add_child(c)
 host2.add_child(b)
 return b
func body3(layer: int, shape: Shape3D) -> StaticBody3D:
 var b := StaticBody3D.new()
 b.collision_layer=layer
 b.collision_mask=0
 var c := CollisionShape3D.new()
 c.shape=shape
 b.add_child(c)
 host3.add_child(b)
 return b
func _ready() -> void:
 host2=Node2D.new()
 host2.position=Vector2(31,71)
 add_child(host2)
 host3=Node3D.new()
 host3.position=Vector3(31,71,-19)
 add_child(host3)
 var c:=CircleShape2D.new()
 c.radius=10
 source2=body2(2,c)
 var rect:=RectangleShape2D.new()
 rect.size=Vector2(10,150)
 wall2=body2(1,rect)
 var s:=SphereShape3D.new()
 s.radius=10
 source3=body3(2,s)
 var box:=BoxShape3D.new()
 box.size=Vector3(150,150,10)
 wall3=body3(1,box)
 var cases: Array=JSON.parse_string(FileAccess.get_file_as_string("res://cases.json")).cases
 var results: Array=[]
 var counts: Dictionary={}
 for mode in MODES:
  var count:=0
  for ccase in cases:
   var observed: Dictionary=await check(ccase.input,MODES[mode])
   var ok: bool=observed==ccase.expected
   if ok:count+=1
   results.append({"mode":mode,"id":ccase.id,"observed":observed,"passed":ok})
  counts[mode]=count
 var report={"schema":"metatropolous-dimensional-qa-v1","engine":"godot-actual-physics","counts":counts,"results":results}
 print("DIMENSIONAL_REPORT "+JSON.stringify(report))
 var target:=OS.get_environment("MCO_DIMENSIONAL_REPORT")
 if not target.is_empty():
  var file:=FileAccess.open(target,FileAccess.WRITE)
  if file != null:file.store_string(JSON.stringify(report))
 var ok_all:=results.all(func(r):return r.passed)
 get_tree().quit(0 if ok_all else 1)
func check(f: Dictionary, mode: Array) -> Dictionary:
 var direction:Vector3=mode[1].normalized()
 var distance:float=float(f.distance)
 var d:float
 var blocked:bool
 var contact:bool=false
 var dot:float
 if mode[0]==2:
  var vec:=Vector2(direction.x,direction.y)
  source2.position=vec*distance
  wall2.position=vec*distance/2 if f.wall else Vector2(-3000,-3000)
  wall2.rotation=vec.angle()
  await get_tree().physics_frame
  await get_tree().physics_frame
  var world:=host2.get_world_2d().direct_space_state
  var start:=host2.global_position
  var delta:=source2.global_position-start
  d=delta.length()
  dot=delta.dot(vec if f.facing else -vec)
  blocked=not world.intersect_ray(PhysicsRayQueryParameters2D.create(start,source2.global_position,1)).is_empty()
  var c:=CircleShape2D.new()
  c.radius=10
  var q:=PhysicsShapeQueryParameters2D.new()
  q.shape=c
  q.transform=Transform2D(0,start)
  q.collision_mask=2
  for hit in world.intersect_shape(q,16):
   if hit.collider==source2:contact=true
 else:
  source3.position=direction*distance
  wall3.position=direction*distance/2 if f.wall else Vector3(-3000,-3000,-3000)
  var up:=Vector3.UP if abs(direction.dot(Vector3.UP))<.99 else Vector3.RIGHT
  wall3.basis=Basis.looking_at(direction,up)
  await get_tree().physics_frame
  await get_tree().physics_frame
  var world:=host3.get_world_3d().direct_space_state
  var start:=host3.global_position
  var delta:=source3.global_position-start
  d=delta.length()
  dot=delta.dot(direction if f.facing else -direction)
  blocked=not world.intersect_ray(PhysicsRayQueryParameters3D.create(start,source3.global_position,1)).is_empty()
  var s:=SphereShape3D.new()
  s.radius=10
  var q:=PhysicsShapeQueryParameters3D.new()
  q.shape=s
  q.transform=Transform3D(Basis.IDENTITY,start)
  q.collision_mask=2
  for hit in world.intersect_shape(q,16):
   if hit.collider==source3:contact=true
 var o:Dictionary={"sight":"unknown","sound":"unknown","hearing":"unknown","touch":"unknown","smell":"unknown","taste":"unknown","awareness":"unknown"}
 if not f.authorized:return o
 o.awareness="yes" if f.mission_done else "no"
 if not f.available:return o
 o.sight="yes" if d<=240 and dot>0 and float(f.light)>=.25 and not blocked else "no"
 o.sound="yes" if float(f.emission)>0 else "no"
 o.hearing="unknown" if not f.hear_allowed else ("yes" if float(f.emission)/(1+d/60)*(.2 if blocked else 1)>=.30 else "no")
 o.smell="yes" if float(f.odor)/(1+d/65)*(1 if f.downwind else .2)*(.2 if blocked else 1)>=.25 else "no"
 o.touch="yes" if contact else "no"
 if contact and f.sampled and f.sample_actor=="Scout" and f.sample_revision==f.material_revision:o.taste="sweet"
 return o
