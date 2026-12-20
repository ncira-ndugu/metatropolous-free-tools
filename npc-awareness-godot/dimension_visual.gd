extends Node2D
var f: Dictionary = {}
var direction := Vector2.RIGHT
var mode := "1d-line"
var observed: Dictionary = {}
func set_view(input: Dictionary, dir: Vector2, name: String, output: Dictionary) -> void:
 f=input
 direction=dir
 mode=name
 observed=output
 queue_redraw()
func _draw() -> void:
 if f.is_empty(): return
 draw_rect(Rect2(-600,-450,1200,900),Color("#102630"))
 if mode=="1d-line":
  draw_line(Vector2(-420,0),Vector2(420,0),Color("#729ca9"),2)
  for i in range(-400,401,50):draw_line(Vector2(i,-8),Vector2(i,8),Color("#729ca9"),2)
 else:
  for i in range(-450,451,50):
   draw_line(Vector2(i,-300),Vector2(i,300),Color("#27434e"),1)
   draw_line(Vector2(-450,i),Vector2(450,i),Color("#27434e"),1)
 var p=direction*float(f.distance)
 var font=ThemeDB.fallback_font
 if f.wall:
  var normal=direction.orthogonal()*75
  draw_line(p/2-normal,p/2+normal,Color("#8298a4"),10)
  draw_string(font,p/2+Vector2(12,-12),"Wall",HORIZONTAL_ALIGNMENT_LEFT,-1,20)
 if f.available:
  if float(f.emission)>0:
   for r in [29.0,43.0,58.0]:draw_arc(p,r,0,TAU,64,Color("#b9a86f"),1.5,true)
  draw_line(Vector2.ZERO,p,Color("#c4fa8d") if observed.get("sight")=="yes" else Color("#c96d5b"),2)
  draw_circle(p,10,Color("#edae55"))
  draw_string(font,p+Vector2(15,-15),"Source",HORIZONTAL_ALIGNMENT_LEFT,-1,20)
 draw_circle(Vector2.ZERO,10,Color("#6398dd"))
 draw_line(Vector2.ZERO,direction*(30 if f.facing else -30),Color.WHITE,3)
 draw_string(font,Vector2(-22,36),"Scout",HORIZONTAL_ALIGNMENT_LEFT,-1,20)
