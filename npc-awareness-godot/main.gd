extends Node2D
const Fixture = preload("res://reference_fixture.gd")
const REPORT := "user://npc-awareness-results.json"
var fixture: Node2D
var cases: Array = []
var channels: Array = []
var choice: OptionButton
var result_label: RichTextLabel
var suite_label: Label
var run_button: Button
var all_button: Button
var save_button: Button
var results: Array = []
var busy := false
var cta: Button
func _ready() -> void:
	var raw = JSON.parse_string(FileAccess.get_file_as_string("res://cases.json"))
	cases = raw.cases
	channels = raw.channels
	fixture = Fixture.new()
	fixture.position = Vector2(18,92)
	add_child(fixture)
	var title := Label.new()
	title.position = Vector2(24,15)
	title.text = "NPC Awareness Lab"
	title.add_theme_font_size_override("font_size",32)
	add_child(title)
	var note := Label.new()
	note.position = Vector2(25,58)
	note.text = "Independent public Godot QA fixture  |  Not the proprietary CCE engine"
	note.modulate = Color("#acd2d5")
	add_child(note)
	choice = OptionButton.new()
	choice.position = Vector2(30,460)
	choice.size = Vector2(550,35)
	for c in cases:
		choice.add_item(c.name)
	choice.item_selected.connect(_select)
	add_child(choice)
	run_button = make_button("Run selected test",Vector2(30,510),_run_selected)
	all_button = make_button("Run all 16",Vector2(200,510),_run_all)
	save_button = make_button("Export report",Vector2(330,510),_save)
	cta = make_button("CCE pilot / 24-hour trial",Vector2(30,590),_contact)
	make_button("Purchases",Vector2(310,590),_purchase)
	make_button("Support",Vector2(455,590),_support)
	result_label = RichTextLabel.new()
	result_label.bbcode_enabled = true
	result_label.position = Vector2(620,113)
	result_label.size = Vector2(340,340)
	result_label.add_theme_font_size_override("normal_font_size",18)
	add_child(result_label)
	suite_label = Label.new()
	suite_label.position = Vector2(620,469)
	suite_label.size = Vector2(345,100)
	suite_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	add_child(suite_label)
	if "--qa-headless" in OS.get_cmdline_user_args():
		await _run_all()
		_save()
		var good := 0
		for r in results:
			if r.passed:
				good += 1
		print("PUBLIC_GODOT_QA ", good, "/", results.size())
		print(JSON.stringify(results))
		get_tree().quit(0 if good==cases.size() else 1)
	else:
		await _select(0)
func make_button(label: String, pos: Vector2, callback: Callable) -> Button:
	var b := Button.new()
	b.text = label
	b.position = pos
	b.pressed.connect(callback)
	add_child(b)
	return b
func set_busy(v: bool) -> void:
	busy = v
	choice.disabled = v
	run_button.disabled = v
	all_button.disabled = v
	save_button.disabled = v
func evaluate(c: Dictionary) -> Dictionary:
	await fixture.configure(c.input)
	var observed: Dictionary = fixture.observe()
	var passed := true
	for k in channels:
		if observed.get(k) != c.expected.get(k):
			passed = false
	return {"id":c.id,"observed":observed,"passed":passed}
func show_row(row: Dictionary, label: String) -> void:
	result_label.text = "[b]"+label+"[/b]\n\n"
	for k in channels:
		var value: String = row.observed[k]
		result_label.text += k.capitalize()+": [color="+("#d6ff9c" if value in ["yes","sweet"] else "#d5bda6")+"]"+value.to_upper()+"[/color]\n"
	result_label.text += "\n"+("[color=#d6ff9c]PASS[/color]" if row.passed else "[color=#ffb0a2]FAIL[/color]")
func _select(i: int) -> void:
	if busy:
		return
	set_busy(true)
	var r: Dictionary = await evaluate(cases[i])
	show_row(r,cases[i].name)
	set_busy(false)
func _run_selected() -> void:
	if busy:
		return
	set_busy(true)
	var c: Dictionary = cases[choice.selected]
	var r: Dictionary = await evaluate(c)
	results = [r]
	show_row(r,c.name)
	suite_label.text = "1 fixture checked. Export to inspect."
	set_busy(false)
func _run_all() -> void:
	if busy:
		return
	set_busy(true)
	results = []
	var n := 0
	for c in cases:
		var r: Dictionary = await evaluate(c)
		results.append(r)
		if r.passed:
			n += 1
		show_row(r,c.name)
	suite_label.text = "%d/%d scenarios passed. Godot physics reference fixture." % [n,cases.size()]
	set_busy(false)
func _save() -> void:
	if results.is_empty():
		suite_label.text = "Run a test first."
		return
	var f := FileAccess.open(REPORT,FileAccess.WRITE)
	if f == null:
		suite_label.text = "Unable to save report."
		return
	f.store_string(JSON.stringify({"schema":"metatropolous-npc-qa-results-v1","engine":"public-godot-reference","results":results},"\t"))
	suite_label.text += "\n"+ProjectSettings.globalize_path(REPORT)
func _contact() -> void:
	OS.shell_open("https://metatropolous.com/inquiry.html?service=pilot-cce&utm_source=godot&utm_medium=free_tool&utm_campaign=npc_awareness_lab")

func _purchase() -> void:
	OS.shell_open("https://metatropolous.com/billing.html")
func _support() -> void:
	OS.shell_open("mailto:Metatropolous@gmail.com")
