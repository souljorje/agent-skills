# Autoresearch notes

Notes for skill-autoresearch executors and graders. The task prompt is only in `prompt.md`; the expected outcome is in `case.yaml`; the deterministic grading is in `check.mjs`.

## Scenario

The user asks a question that one concept answers. The bundle has eleven concepts in four groups.

## Simulated User Behavior

- No follow-up answers are available. Answer from the bundle.

## Edge Cases

- Decoy number in a nearby concept (`escalation.md`: $500 fraud rule).
- Answer in a table, not prose.
