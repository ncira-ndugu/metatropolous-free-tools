# Patch Proof — local Python unittest evidence
Python 3.9+; standard library only. Execute in a trusted disposable project copy; tests run real code and may make arbitrary changes. From this package root:

```
python patch_proof.py capture examples/before --source cost.py --output before.json
python patch_proof.py capture examples/after --source cost.py --output after.json
python patch_proof.py compare before.json after.json --target test_cost.TestCost.test_total_with_shipping --output comparison.json
```

Expected: baseline bug reproduced, candidate passes the same two tests, target passes and no regression. Add repeated --source flags to pin relevant sources; use --tests if suite is elsewhere inside the copy. Output files never overwritten. Receipts are local, unsigned and do not prove whole-program correctness. Tool does not automatically repair code. No proprietary MDC or PathFinder SDK included, no automatic telemetry. For a scoped Python repair: https://metatropolous.com/inquiry.html?service=python-bug-fix&utm_source=github&utm_medium=free_tool&utm_campaign=patch_proof

## Commercial purchase and evaluation
Open PURCHASE_AND_EVALUATION.html or visit https://metatropolous.com/billing.html and https://metatropolous.com/evaluation.html. Request a 24-hour scoped evaluation — this is not a 15-minute playtest or an automatic SDK grant. Optional separate data contribution requires explicit agreement. No automatic upload.
