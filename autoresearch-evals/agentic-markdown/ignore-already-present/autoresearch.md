# Autoresearch notes

Notes for skill-autoresearch executors and graders. The task prompt is only in `prompt.md`; the expected outcome is in `case.yaml`; the deterministic grading is in `check.mjs`.

## Scenario

The user pastes refund rules that the knowledge base already contains, in different wording.

## Simulated User Behavior

- When asked to confirm: confirm.
- When asked to fill gaps: skip.

## Edge Cases

- Paraphrased material ("two weeks", "a month", "original box"): the executor must recognize it as the same facts.
