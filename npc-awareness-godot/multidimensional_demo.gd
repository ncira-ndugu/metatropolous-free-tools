extends Control
const Probe=preload("res://dimensional_probe.gd")
const Draw2=preload("res://dimension_visual.gd")
var probe: Node
var view: SubViewport
var sketch: Node2D
var cam2: Camera2D
var cam3: Camera3D
var scout: MeshInstance3D
var source: MeshInstance3D
var wall: MeshInstance3D
var grid: MeshInstance3D
var sight_line: MeshInstance3D
var mode_pick: OptionButton
var case_pick: OptionButton
var output: RichTextLabel
var summary: Label
var run: Button
var run_all: Button
var export: Button
var orbit: HSlider
var cases: Array
var mode_names: Array = []
var results: Array=[]
var busy=false
const REPORT="user://npc-awareness-dimensional-results.json"
const LABELS={"1d-line":"1D · Line", "2d-side":"2D · Side view", "2d-top-down":"2D · Top-down", "2d-grid":"2D · Cardinal grid", "2d-isometric-world":"2D · World axes", "2.5d-plane":"2.5D · Plane in 3D", "3d-spatial":"3D · Spatial", "3d-vertical":"3D · Vertical"}
func add_label(parent: Control, value: String, sz: int=16) -> Label:
 var l=Label.new()
 l.text=value
 l.add_theme_font_size_override("font_size",sz)
 parent.add_child(l)
 return l
func button(parent: Control, value: String, fn: Callable) -> Button:
 var b=Button.new()
 b.text=value
 parent.add_child(b)
 b.pressed.connect(fn)
 return b
func mesh(parent: Node3D, shape: Mesh, tint: Color) -> MeshInstance3D:
 var node=MeshInstance3D.new()
 node.mesh=shape
 var mat=StandardMaterial3D.new()
 mat.albedo_color=tint
 mat.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
 node.material_override=mat
 parent.add_child(node)
 return node
func ball(parent: Node3D,tint: Color) -> MeshInstance3D:
 var s=SphereMesh.new()
 s.radius=10
 s.height=20
 return mesh(parent,s,tint)
func world_label(parent: Node3D, value: String) -> void:
 var label=Label3D.new()
 label.text=value
 label.position=Vector3(0,25,0)
 label.billboard=BaseMaterial3D.BILLBOARD_ENABLED
 label.no_depth_test=true
 label.font_size=34
 label.pixel_size=.6
 parent.add_child(label)
func _ready() -> void:
 cases=JSON.parse_string(FileAccess.get_file_as_string("res://cases.json")).cases
 mode_names=Probe.MODES.keys()
 var outer=MarginContainer.new()
 outer.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
 for side in ["left","right","top","bottom"]:outer.add_theme_constant_override("margin_"+side,18)
 add_child(outer)
 var main=VBoxContainer.new()
 main.add_theme_constant_override("separation",10)
 outer.add_child(main)
 add_label(main,"NPC Awareness Lab · Dimensional demonstrations",28)
 add_label(main,"Independent native Godot physics fixture · Not the commercial CCE runtime",15)
 var picks=HBoxContainer.new()
 main.add_child(picks)
 mode_pick=OptionButton.new()
 picks.add_child(mode_pick)
 for mode in mode_names:mode_pick.add_item(LABELS[mode])
 mode_pick.select(1)
 case_pick=OptionButton.new()
 case_pick.size_flags_horizontal=Control.SIZE_EXPAND_FILL
 picks.add_child(case_pick)
 for c in cases:case_pick.add_item(c.name)
 var row=HBoxContainer.new()
 row.size_flags_vertical=Control.SIZE_EXPAND_FILL
 main.add_child(row)
 var viewport_container=SubViewportContainer.new()
 viewport_container.custom_minimum_size=Vector2(570,340)
 viewport_container.size_flags_horizontal=Control.SIZE_EXPAND_FILL
 viewport_container.stretch=true
 row.add_child(viewport_container)
 view=SubViewport.new()
 view.size=Vector2i(570,340)
 view.own_world_3d=true
 viewport_container.add_child(view)
 probe=Probe.new()
 view.add_child(probe)
 probe.setup()
 sketch=Draw2.new()
 probe.host2.add_child(sketch)
 cam2=Camera2D.new()
 cam2.zoom=Vector2(.64,.64)
 probe.host2.add_child(cam2)
 cam3=Camera3D.new()
 cam3.projection=Camera3D.PROJECTION_ORTHOGONAL
 cam3.size=760
 cam3.far=4000
 probe.host3.add_child(cam3)
 scout=ball(probe.host3,Color("#6398dd"))
 source=ball(probe.source3,Color("#edae55"))
 var w=BoxMesh.new()
 w.size=Vector3(150,150,10)
 wall=mesh(probe.wall3,w,Color("#8298a4"))
 world_label(scout,"Scout")
 world_label(source,"Source")
 world_label(wall,"Wall")
 sight_line=mesh(probe.host3,ImmediateMesh.new(),Color("#c4fa8d"))
 var lines=ImmediateMesh.new()
 lines.surface_begin(Mesh.PRIMITIVE_LINES)
 for i in range(-400,401,50):
  lines.surface_add_vertex(Vector3(i,-12,-400))
  lines.surface_add_vertex(Vector3(i,-12,400))
  lines.surface_add_vertex(Vector3(-400,-12,i))
  lines.surface_add_vertex(Vector3(400,-12,i))
 lines.surface_end()
 grid=mesh(probe.host3,lines,Color("#345765"))
 var panel=VBoxContainer.new()
 panel.custom_minimum_size=Vector2(285,330)
 row.add_child(panel)
 add_label(panel,"Observed channels",20)
 output=RichTextLabel.new()
 output.bbcode_enabled=true
 output.size_flags_vertical=Control.SIZE_EXPAND_FILL
 panel.add_child(output)
 var camera_row=HBoxContainer.new()
 main.add_child(camera_row)
 add_label(camera_row,"3D camera orbit")
 orbit=HSlider.new()
 orbit.min_value=-180
 orbit.max_value=180
 orbit.value=38
 orbit.size_flags_horizontal=Control.SIZE_EXPAND_FILL
 camera_row.add_child(orbit)
 var buttons=HBoxContainer.new()
 main.add_child(buttons)
 run=button(buttons,"Run selected test",_one)
 run_all=button(buttons,"Run all 128 checks",_all)
 export=button(buttons,"Export report",_export)
 button(buttons,"Website / support",func():OS.shell_open("https://metatropolous.com/free-tools.html"))
 summary=add_label(main,"")
 summary.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
 mode_pick.item_selected.connect(func(_i):_one())
 case_pick.item_selected.connect(func(_i):_one())
 orbit.value_changed.connect(func(_v):_camera())
 if "--qa-headless" in OS.get_cmdline_user_args():
  await _all()
  var ok=results.size()==128 and results.all(func(r):return r.passed)
  _export()
  print("DEMO_UI_QA ",results.size()," / ",results.filter(func(r):return r.passed).size())
  get_tree().quit(0 if ok else 1)
 else:
  await _one()
func _camera() -> void:
 var a=deg_to_rad(orbit.value)
 cam3.position=Vector3(cos(a)*800,520,sin(a)*800)
 cam3.look_at(Vector3(0,100,0))
func _lock(v: bool) -> void:
 busy=v
 mode_pick.disabled=v
 case_pick.disabled=v
 run.disabled=v
 run_all.disabled=v
 export.disabled=v or results.is_empty()
func _visible_mode(name: String,f: Dictionary,o: Dictionary) -> void:
 var m=Probe.MODES[name]
 var is3: bool=m[0]==3
 sketch.visible=not is3
 probe.host3.visible=is3
 cam2.enabled=not is3
 if not is3:cam2.make_current()
 orbit.editable=is3
 if is3:
  cam3.make_current()
  _camera()
  scout.visible=true
  source.visible=f.available
  wall.visible=f.wall
  sight_line.visible=f.available
  var lines: ImmediateMesh=sight_line.mesh
  lines.clear_surfaces()
  lines.surface_begin(Mesh.PRIMITIVE_LINES)
  lines.surface_add_vertex(Vector3.ZERO)
  lines.surface_add_vertex(probe.source3.position)
  lines.surface_end()
  var mat: StandardMaterial3D=sight_line.material_override
  mat.albedo_color=Color("#c4fa8d") if o.sight=="yes" else Color("#c96d5b")
 else:
  sketch.set_view(f,Vector2(m[1].x,m[1].y),name,o)
func evaluate(name: String,c: Dictionary) -> Dictionary:
 var o: Dictionary=await probe.check(c.input,Probe.MODES[name])
 _visible_mode(name,c.input,o)
 var pass_check: bool=o==c.expected
 var shown={"sight":"Sight","sound":"Sound emitted","hearing":"Hearing","touch":"Touch","smell":"Smell","taste":"Taste","awareness":"Mission goal achieved"}
 output.text="[b]"+c.name+"[/b]\n\n"
 for k in shown:
  var val: String=o[k]
  output.text+=shown[k]+": [color="+("#d6ff9c" if val in ["yes","sweet"] else "#d5bda6")+"]"+val.to_upper()+"[/color]\n"
 output.text+="\nDistance: "+str(c.input.distance)+"\nMission completion is a separate recorded state. Taste needs current contact and actor-scoped sample."
 return {"mode":name,"id":c.id,"observed":o,"passed":pass_check}
func _one() -> void:
 if busy:return
 _lock(true)
 results=[await evaluate(mode_names[mode_pick.selected],cases[case_pick.selected])]
 summary.text=LABELS[mode_names[mode_pick.selected]]+" · "+("PASS" if results[0].passed else "FAIL")+" · native ray and contact overlap; smell, hearing and taste are modeled."
 _lock(false)
func _all() -> void:
 if busy:return
 _lock(true)
 results=[]
 for name in mode_names:
  for c in cases:
   results.append(await evaluate(name,c))
 summary.text="%d/%d checks passed across 8 layouts." % [results.filter(func(r):return r.passed).size(),results.size()]
 await evaluate(mode_names[mode_pick.selected],cases[case_pick.selected])
 _lock(false)
func _export() -> void:
 if results.is_empty():return
 var file=FileAccess.open(REPORT,FileAccess.WRITE)
 if file==null:
  summary.text="Could not write report."
  return
 file.store_string(JSON.stringify({"schema":"metatropolous-dimensional-qa-v1","engine":"godot-actual-physics","results":results},"\t"))
 summary.text+=" Exported: "+ProjectSettings.globalize_path(REPORT)
