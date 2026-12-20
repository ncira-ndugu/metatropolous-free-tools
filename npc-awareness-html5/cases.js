const CASES = {
  "schema": "metatropolous-npc-qa-v1",
  "scope": "Public synthetic QA scenarios; independent reference semantics, not CCE engine implementation",
  "channels": [
    "sight",
    "sound",
    "hearing",
    "touch",
    "smell",
    "taste",
    "awareness"
  ],
  "cases": [
    {
      "id": "clear_near",
      "name": "Clear view and audible source",
      "input": {
        "distance": 100,
        "wall": false,
        "facing": true,
        "light": 1.0,
        "emission": 1.0,
        "odor": 1.0,
        "downwind": true,
        "sampled": false,
        "sample_actor": "Scout",
        "sample_revision": 1,
        "material_revision": 1,
        "authorized": true,
        "hear_allowed": true,
        "available": true,
        "mission_done": false
      },
      "expected": {
        "sight": "yes",
        "sound": "yes",
        "hearing": "yes",
        "touch": "no",
        "smell": "yes",
        "taste": "unknown",
        "awareness": "no"
      }
    },
    {
      "id": "wall",
      "name": "Wall blocks sight and attenuates signals",
      "input": {
        "distance": 100,
        "wall": true,
        "facing": true,
        "light": 1.0,
        "emission": 1.0,
        "odor": 1.0,
        "downwind": true,
        "sampled": false,
        "sample_actor": "Scout",
        "sample_revision": 1,
        "material_revision": 1,
        "authorized": true,
        "hear_allowed": true,
        "available": true,
        "mission_done": false
      },
      "expected": {
        "sight": "no",
        "sound": "yes",
        "hearing": "no",
        "touch": "no",
        "smell": "no",
        "taste": "unknown",
        "awareness": "no"
      }
    },
    {
      "id": "far",
      "name": "Distance exceeds useful range",
      "input": {
        "distance": 400,
        "wall": false,
        "facing": true,
        "light": 1.0,
        "emission": 1.0,
        "odor": 1.0,
        "downwind": true,
        "sampled": false,
        "sample_actor": "Scout",
        "sample_revision": 1,
        "material_revision": 1,
        "authorized": true,
        "hear_allowed": true,
        "available": true,
        "mission_done": false
      },
      "expected": {
        "sight": "no",
        "sound": "yes",
        "hearing": "no",
        "touch": "no",
        "smell": "no",
        "taste": "unknown",
        "awareness": "no"
      }
    },
    {
      "id": "facing_away",
      "name": "Actor faces away",
      "input": {
        "distance": 100,
        "wall": false,
        "facing": false,
        "light": 1.0,
        "emission": 1.0,
        "odor": 1.0,
        "downwind": true,
        "sampled": false,
        "sample_actor": "Scout",
        "sample_revision": 1,
        "material_revision": 1,
        "authorized": true,
        "hear_allowed": true,
        "available": true,
        "mission_done": false
      },
      "expected": {
        "sight": "no",
        "sound": "yes",
        "hearing": "yes",
        "touch": "no",
        "smell": "yes",
        "taste": "unknown",
        "awareness": "no"
      }
    },
    {
      "id": "dark",
      "name": "Insufficient light",
      "input": {
        "distance": 100,
        "wall": false,
        "facing": true,
        "light": 0.1,
        "emission": 1.0,
        "odor": 1.0,
        "downwind": true,
        "sampled": false,
        "sample_actor": "Scout",
        "sample_revision": 1,
        "material_revision": 1,
        "authorized": true,
        "hear_allowed": true,
        "available": true,
        "mission_done": false
      },
      "expected": {
        "sight": "no",
        "sound": "yes",
        "hearing": "yes",
        "touch": "no",
        "smell": "yes",
        "taste": "unknown",
        "awareness": "no"
      }
    },
    {
      "id": "silent",
      "name": "Sound source is silent",
      "input": {
        "distance": 100,
        "wall": false,
        "facing": true,
        "light": 1.0,
        "emission": 0.0,
        "odor": 1.0,
        "downwind": true,
        "sampled": false,
        "sample_actor": "Scout",
        "sample_revision": 1,
        "material_revision": 1,
        "authorized": true,
        "hear_allowed": true,
        "available": true,
        "mission_done": false
      },
      "expected": {
        "sight": "yes",
        "sound": "no",
        "hearing": "no",
        "touch": "no",
        "smell": "yes",
        "taste": "unknown",
        "awareness": "no"
      }
    },
    {
      "id": "upwind",
      "name": "Odor source upwind",
      "input": {
        "distance": 100,
        "wall": false,
        "facing": true,
        "light": 1.0,
        "emission": 1.0,
        "odor": 1.0,
        "downwind": false,
        "sampled": false,
        "sample_actor": "Scout",
        "sample_revision": 1,
        "material_revision": 1,
        "authorized": true,
        "hear_allowed": true,
        "available": true,
        "mission_done": false
      },
      "expected": {
        "sight": "yes",
        "sound": "yes",
        "hearing": "yes",
        "touch": "no",
        "smell": "no",
        "taste": "unknown",
        "awareness": "no"
      }
    },
    {
      "id": "contact",
      "name": "Physical contact without a sample",
      "input": {
        "distance": 12,
        "wall": false,
        "facing": true,
        "light": 1.0,
        "emission": 1.0,
        "odor": 1.0,
        "downwind": true,
        "sampled": false,
        "sample_actor": "Scout",
        "sample_revision": 1,
        "material_revision": 1,
        "authorized": true,
        "hear_allowed": true,
        "available": true,
        "mission_done": false
      },
      "expected": {
        "sight": "yes",
        "sound": "yes",
        "hearing": "yes",
        "touch": "yes",
        "smell": "yes",
        "taste": "unknown",
        "awareness": "no"
      }
    },
    {
      "id": "sample",
      "name": "Authorized contact and current sample",
      "input": {
        "distance": 12,
        "wall": false,
        "facing": true,
        "light": 1.0,
        "emission": 1.0,
        "odor": 1.0,
        "downwind": true,
        "sampled": true,
        "sample_actor": "Scout",
        "sample_revision": 1,
        "material_revision": 1,
        "authorized": true,
        "hear_allowed": true,
        "available": true,
        "mission_done": false
      },
      "expected": {
        "sight": "yes",
        "sound": "yes",
        "hearing": "yes",
        "touch": "yes",
        "smell": "yes",
        "taste": "sweet",
        "awareness": "no"
      }
    },
    {
      "id": "other_actor_sample",
      "name": "Another actor sampled the source",
      "input": {
        "distance": 12,
        "wall": false,
        "facing": true,
        "light": 1.0,
        "emission": 1.0,
        "odor": 1.0,
        "downwind": true,
        "sampled": true,
        "sample_actor": "Other",
        "sample_revision": 1,
        "material_revision": 1,
        "authorized": true,
        "hear_allowed": true,
        "available": true,
        "mission_done": false
      },
      "expected": {
        "sight": "yes",
        "sound": "yes",
        "hearing": "yes",
        "touch": "yes",
        "smell": "yes",
        "taste": "unknown",
        "awareness": "no"
      }
    },
    {
      "id": "changed_material",
      "name": "Prior sample has a stale revision",
      "input": {
        "distance": 12,
        "wall": false,
        "facing": true,
        "light": 1.0,
        "emission": 1.0,
        "odor": 1.0,
        "downwind": true,
        "sampled": true,
        "sample_actor": "Scout",
        "sample_revision": 1,
        "material_revision": 2,
        "authorized": true,
        "hear_allowed": true,
        "available": true,
        "mission_done": false
      },
      "expected": {
        "sight": "yes",
        "sound": "yes",
        "hearing": "yes",
        "touch": "yes",
        "smell": "yes",
        "taste": "unknown",
        "awareness": "no"
      }
    },
    {
      "id": "lost_contact",
      "name": "Sample retained but contact lost",
      "input": {
        "distance": 100,
        "wall": false,
        "facing": true,
        "light": 1.0,
        "emission": 1.0,
        "odor": 1.0,
        "downwind": true,
        "sampled": true,
        "sample_actor": "Scout",
        "sample_revision": 1,
        "material_revision": 1,
        "authorized": true,
        "hear_allowed": true,
        "available": true,
        "mission_done": false
      },
      "expected": {
        "sight": "yes",
        "sound": "yes",
        "hearing": "yes",
        "touch": "no",
        "smell": "yes",
        "taste": "unknown",
        "awareness": "no"
      }
    },
    {
      "id": "denied",
      "name": "No authority to observe",
      "input": {
        "distance": 100,
        "wall": false,
        "facing": true,
        "light": 1.0,
        "emission": 1.0,
        "odor": 1.0,
        "downwind": true,
        "sampled": false,
        "sample_actor": "Scout",
        "sample_revision": 1,
        "material_revision": 1,
        "authorized": false,
        "hear_allowed": true,
        "available": true,
        "mission_done": false
      },
      "expected": {
        "sight": "unknown",
        "sound": "unknown",
        "hearing": "unknown",
        "touch": "unknown",
        "smell": "unknown",
        "taste": "unknown",
        "awareness": "unknown"
      }
    },
    {
      "id": "missing",
      "name": "Source is unavailable",
      "input": {
        "distance": 100,
        "wall": false,
        "facing": true,
        "light": 1.0,
        "emission": 1.0,
        "odor": 1.0,
        "downwind": true,
        "sampled": false,
        "sample_actor": "Scout",
        "sample_revision": 1,
        "material_revision": 1,
        "authorized": true,
        "hear_allowed": true,
        "available": false,
        "mission_done": false
      },
      "expected": {
        "sight": "unknown",
        "sound": "unknown",
        "hearing": "unknown",
        "touch": "unknown",
        "smell": "unknown",
        "taste": "unknown",
        "awareness": "no"
      }
    },
    {
      "id": "goal",
      "name": "Authorized mission state changes",
      "input": {
        "distance": 100,
        "wall": false,
        "facing": true,
        "light": 1.0,
        "emission": 1.0,
        "odor": 1.0,
        "downwind": true,
        "sampled": false,
        "sample_actor": "Scout",
        "sample_revision": 1,
        "material_revision": 1,
        "authorized": true,
        "hear_allowed": true,
        "available": true,
        "mission_done": true
      },
      "expected": {
        "sight": "yes",
        "sound": "yes",
        "hearing": "yes",
        "touch": "no",
        "smell": "yes",
        "taste": "unknown",
        "awareness": "yes"
      }
    },
    {
      "id": "hearing_denied",
      "name": "Sound source known but hearing denied",
      "input": {
        "distance": 100,
        "wall": false,
        "facing": true,
        "light": 1.0,
        "emission": 1.0,
        "odor": 1.0,
        "downwind": true,
        "sampled": false,
        "sample_actor": "Scout",
        "sample_revision": 1,
        "material_revision": 1,
        "authorized": true,
        "hear_allowed": false,
        "available": true,
        "mission_done": false
      },
      "expected": {
        "sight": "yes",
        "sound": "yes",
        "hearing": "unknown",
        "touch": "no",
        "smell": "yes",
        "taste": "unknown",
        "awareness": "no"
      }
    }
  ]
};
if(typeof globalThis!== "undefined")globalThis.CASES=CASES;
