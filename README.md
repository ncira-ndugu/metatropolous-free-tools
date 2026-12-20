# MetaTropolous Free Developer Tools

Independent, MIT-licensed tools for testing NPC perception, spatial reference contracts and Python patch evidence. Free to run indefinitely, offline, with no account or automatic telemetry. They do **not** contain or execute the proprietary MetaTropolous commercial SDKs.

**[Play NPC Awareness Lab on itch.io](https://metatropolous.itch.io/npc-awareness-lab)** · **[Website reference lab](https://metatropolous.com/npc-awareness-lab.html)** · **[Free tools and downloads](https://metatropolous.com/free-tools.html)**

## Choose a tool

| Tool | Source and instructions | Download ZIP |
| --- | --- | --- |
| NPC Awareness Lab — Godot | [Godot project](npc-awareness-godot/) | [Download](downloads/MetaTropolous_NPC_Awareness_Lab_Godot_v5.zip) |
| NPC Awareness Lab — browser / itch.io | [HTML5 source](npc-awareness-html5/) | [Download](downloads/MetaTropolous_NPC_Awareness_Lab_Itch_HTML5_v6.zip) |
| NPC QA — cross-engine | [Python / JSON contract](npc-qa-cross-engine/) | [Download](downloads/MetaTropolous_NPC_QA_Cross_Engine_v3.zip) |
| Patch Proof — Python | [Python unittest evidence](patch-proof-python/) | [Download](downloads/MetaTropolous_Patch_Proof_Python_v3.zip) |

Browser v1.2.1 (ZIP v6) and Godot v0.5.0 (ZIP v5) add selectable 1D, side-view, top-down, 3D and additional coordinate layouts. Browser views are analytic projections; the Godot scene uses native physics. Older ZIPs remain available. Cross-engine and Patch Proof ZIPs remain unchanged. [SHA-256 checksums](downloads/SHA256SUMS.txt).

## What can you test?

- Godot 4.8: 16 perception scenarios and 128 spatial reference checks using native ray and overlap queries in 2D and 3D.
- Browser and Python: independent analytic reference checks across constrained 1D, side-view 2D, top-down, grid, isometric axes, 2.5D, arbitrary 3D and vertical 3D. This is not a claim of arbitrary game compatibility or native 3D rendering.
- Cross-engine contract: adapt your own engine's observed values to the JSON schema. [Unity and Unreal integration notes](npc-qa-cross-engine/UNREAL_AND_UNITY.md). Native Unity and Unreal plugins are not included or independently qualified.
- Patch Proof: compare baseline and candidate results using real Python unittest execution in a trusted disposable project copy. The tool does not repair code automatically.

Each tool has its own README, source, MIT notice and purchase/evaluation pathway.

## Commercial services

The free tools are not time-limited. Request a scoped **24-hour commercial SDK evaluation**, a purchase quote, or assistance adapting the tests to your own game or software system.

- [Request a 24-hour evaluation](https://metatropolous.com/evaluation.html)
- [Commercial services and purchases](https://metatropolous.com/billing.html)
- [Customer support](https://metatropolous.com/support.html)

The MIT license in this repository covers the four independent tools and associated documentation only. It grants no rights to proprietary CCE, UCIE, MDC, PathFinder, Configurational Compression or other MetaTropolous commercial SDKs.

No automatic test-data upload occurs. If you wish to contribute your test results to improve the technology, arrange a separate written data-contribution agreement through customer support. Do not submit confidential source code, credentials or personal data to a public repository.

## License

[MIT](LICENSE) — Copyright (c) 2026 MetaTropolous.
