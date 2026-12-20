# NPC Awareness Lab — Godot 2D
Extract the ZIP. In Godot Project Manager, import project.godot and press F5. Use the scenario selector or Run all. Save the result with the export control. From the project directory, run `godot --headless --path . -- --qa-headless` for automated QA. Verified in Godot 4.8: 16/16 cases with actual 2D ray and shape queries; sound, smell and taste are modeled. No CCE SDK included. The free tests are independent, not universal perception. No automatic telemetry. https://metatropolous.com/inquiry.html?service=pilot-cce&utm_source=godot&utm_medium=free_tool&utm_campaign=npc_awareness_lab

## Commercial purchase and evaluation
Open PURCHASE_AND_EVALUATION.html or visit https://metatropolous.com/billing.html and https://metatropolous.com/evaluation.html. Request a 24-hour scoped evaluation — this is not a 15-minute playtest or an automatic SDK grant. Optional separate data contribution requires explicit agreement. No automatic upload.

## Extended dimensional qualification
Run `godot --headless --path . res://dimensional_suite.tscn`. The suite runs 16 authored cases per mode: constrained 1D line projected into 2D physics, side-oriented 2D, top-down 2D, cardinal-grid geometry, isometric world axes (not camera rendering), 2.5D plane in 3D, arbitrary 3D direction, and vertical 3D. Actual engine ray and overlap queries. This does not qualify full game mechanics, an isometric renderer, grid turn scheduling, or arbitrary game compatibility.

## v0.5.0 — interactive dimensional demonstrations
F5 now opens the selectable eight-layout demo. 1D is constrained actual 2D physics; side-view and top-down are native 2D geometry; 2.5D, 3D spatial and vertical views use a native Godot 3D viewport with orbit camera and actual ray/shape queries. The isometric-world option tests 2D world axes, not an isometric game renderer. Choose a scenario and run it, or run all 128 checks and export. The original 2D scene remains at res://main.tscn. All 128 scenario × layout combinations passed via the new UI scene in headless Godot 4.8; visual rendering requires a graphical Godot session. No commercial CCE code is included.

```
godot --headless --path . -- --qa-headless
godot --headless --path . res://dimensional_suite.tscn
godot --headless --path . res://main.tscn -- --qa-headless
```
