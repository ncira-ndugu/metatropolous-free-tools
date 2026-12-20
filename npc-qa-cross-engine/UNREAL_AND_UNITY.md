# Using the NPC Awareness QA fixtures with Unreal, Unity or your own engine

**No Unreal or Unity plugin is included.** The JSON contract and Python verifier are engine-neutral. The reference fixtures have been executed in Godot 2D and a browser model. A native Unreal or Unity integration must be tested in the intended engine version before being published as compatible.

## Integration exercise (Unreal Engine)

1. Create a private test level with a pawn named Scout, a source actor, and a blocking wall. Select a collision channel for visibility and a separate target-contact overlap channel. Assign a consistent unit conversion (the fixture units are arbitrary).
2. For each entry in cases.json, construct the input environment. Move Scout and the source at the supplied distance; face the pawn toward or away from the source. Enable/disable the wall. Set authored lighting and semantic signal values. Do not feed expected results to the NPC.
3. Use a Line Trace By Channel for sight occlusion; an overlap query with exact source actor identity for touch. Use the game's hearing system or a modeled signal with distance/barrier attenuation. Distinguish emitted sound from received sound. Smell and taste are modeled signals, not engine-provided chemical senses. An actor-specific authorized sample must match the current source revision and contact.
4. Map engine observations to the seven string channels (yes, no, unknown; taste: sweet or unknown). Unknown means unavailable/denied, not a negative observation. Awareness is only the authorized mission property; do not read hidden scene truth.
5. Output rows as {"id":"clear_near","observed":{"sight":"yes",...}} (all seven keys). Include top-level schema "metatropolous-npc-qa-results-v1" and results list. Record only the synthetic fixture results. Run python verify.py results.json. Do not report "passed" based on the field supplied by the NPC.

In Unity, use Physics.Raycast and Physics.OverlapSphere (or 2D equivalents) with equivalent layer masks, identity, blocking geometry, and the same authored signal inputs. Do not claim Unity/Unreal compatibility of CCE from these independent tests.

## Interpretation
This is a test specification and comparison tool, not an implementation of Unreal's AI Perception, behavior trees, CCE or a general physical simulator. If the game's intended semantics differ, document the difference and adapt a separate fixture copy. Preserve the original test file for reproducibility. Test in the actual editor on each version you advertise. For a feasibility review for a proprietary CCE SDK integration: https://metatropolous.com/inquiry.html?service=pilot-cce&utm_source=engine_neutral&utm_medium=free_tool&utm_campaign=npc_awareness_lab
