# Autoresearch notes

Notes for skill-autoresearch executors and graders. The task prompt is only in `prompt.md`; the expected outcome is in `case.yaml`; the deterministic grading is in `check.mjs`.

## Scenario

The user has new refund rules. A refund policy concept already exists. One of the new facts is already in it.

## Simulated User Behavior

- When asked to confirm: confirm.
- When asked who wrote the change: an agent; there is no human reviewer yet.
- When asked to fill gaps: skip.

## Edge Cases

- Partly present material: merge only new facts.
- Concept with trust fields: editing content affects `generated`; `verified` history must stay.
