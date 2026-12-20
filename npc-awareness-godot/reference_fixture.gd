extends Node2D
# Original public QA reference fixture. Not CCE runtime or a CCE implementation.
var actor_pos := Vector2(100, 180)
var source: StaticBody2D
var wall: StaticBody2D
var state: Dictionary = {}
var ready_for_observe := false
func _ready() -> void:
	source = StaticBody2D.new()
	source.collision_layer = 2
	source.collision_mask = 0
	var source_shape := CollisionShape2D.new()
	var circle := CircleShape2D.new()
	circle.radius = 10.0
	source_shape.shape = circle
	source.add_child(source_shape)
	add_child(source)
	wall = StaticBody2D.new()
	wall.collision_layer = 1
	wall.collision_mask = 0
	var wall_shape := CollisionShape2D.new()
	var rect := RectangleShape2D.new()
	rect.size = Vector2(10, 150)
	wall_shape.shape = rect
	wall.add_child(wall_shape)
	add_child(wall)
func configure(f: Dictionary) -> void:
	ready_for_observe = false
	state = f.duplicate(true)
	source.position = actor_pos + Vector2(float(f.distance), 0)
	wall.position = (actor_pos + source.position) * 0.5 if f.wall else Vector2(-3000,-3000)
	# The host must re-observe after a stable physics step.
	await get_tree().physics_frame
	await get_tree().physics_frame
	ready_for_observe = true
	queue_redraw()
func observe() -> Dictionary:
	assert(ready_for_observe)
	var o := {"sight":"unknown","sound":"unknown","hearing":"unknown","touch":"unknown","smell":"unknown","taste":"unknown","awareness":"unknown"}
	if not state.authorized:
		return o
	o.awareness = "yes" if state.mission_done else "no"
	if not state.available:
		return o
	var space := get_world_2d().direct_space_state
	var ray := PhysicsRayQueryParameters2D.create(to_global(actor_pos), source.global_position, 1)
	var blocked: bool = not space.intersect_ray(ray).is_empty()
	var shape := CircleShape2D.new()
	shape.radius = 10.0
	var q := PhysicsShapeQueryParameters2D.new()
	q.shape = shape
	q.transform = Transform2D(0.0, to_global(actor_pos))
	q.collision_mask = 2
	var contact := false
	for hit in space.intersect_shape(q, 16):
		if hit.collider == source:
			contact = true
	var d: float = to_global(actor_pos).distance_to(source.global_position)
	o.sight = "yes" if d <= 240.0 and state.facing and float(state.light) >= 0.25 and not blocked else "no"
	o.sound = "yes" if float(state.emission) > 0.0 else "no"
	o.hearing = "unknown" if not state.hear_allowed else ("yes" if (float(state.emission)/(1.0+d/60.0))*(0.2 if blocked else 1.0) >= 0.30 else "no")
	o.smell = "yes" if (float(state.odor)/(1.0+d/65.0))*(1.0 if state.downwind else 0.2)*(0.2 if blocked else 1.0) >= 0.25 else "no"
	o.touch = "yes" if contact else "no"
	if contact and state.sampled and state.sample_actor == "Scout" and state.sample_revision == state.material_revision:
		o.taste = "sweet"
	return o
func _draw() -> void:
	draw_rect(Rect2(Vector2(10,20),Vector2(570,320)),Color("#122a35"))
	for n in range(10,580,30):
		draw_line(Vector2(n,20),Vector2(n,340),Color("#1b3a47"))
	for n in range(20,341,30):
		draw_line(Vector2(10,n),Vector2(580,n),Color("#1b3a47"))
	if state.is_empty():
		return
	if state.available:
		draw_line(actor_pos,source.position,Color("#5d818a"),1.0)
		draw_circle(source.position,10,Color("#edbb5a"))
		draw_string(ThemeDB.fallback_font,source.position+Vector2(11,32),"Source",HORIZONTAL_ALIGNMENT_LEFT,-1,14,Color.WHITE)
	if state.wall:
		draw_rect(Rect2(wall.position-Vector2(5,75),Vector2(10,150)),Color("#8393a0"))
	draw_circle(actor_pos,13,Color("#6699de"))
	draw_line(actor_pos,actor_pos+Vector2(25 if state.facing else -25,0),Color.WHITE,3.0)
	draw_string(ThemeDB.fallback_font,actor_pos+Vector2(-20,45),"Scout",HORIZONTAL_ALIGNMENT_LEFT,-1,14,Color.WHITE)
	draw_string(ThemeDB.fallback_font,Vector2(20,45),"Physical 2D raycast + contact query",HORIZONTAL_ALIGNMENT_LEFT,-1,15,Color("#d6ff9c"))
