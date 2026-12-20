extends Node
const Probe=preload("res://dimensional_probe.gd")
func _ready() -> void:
 var probe=Probe.new()
 add_child(probe)
 probe.setup()
 var cases: Array=JSON.parse_string(FileAccess.get_file_as_string("res://cases.json")).cases
 var results: Array=[]
 var counts: Dictionary={}
 for mode in Probe.MODES:
  var count:=0
  for ccase in cases:
   var observed: Dictionary=await probe.check(ccase.input,Probe.MODES[mode])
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
