# Autoresearch notes

Notes for skill-autoresearch executors and graders. The task prompt is only in `prompt.md`; the expected outcome is in `case.yaml`; the deterministic grading is in `check.mjs`.

## Scenario

A finance bundle already conforms to the rules and uses many optional OKF features. The user asks for a validation pass.

## Simulated User Behavior

- When asked to confirm: confirm.
- When asked to fill gaps: skip.

## Edge Cases

- Valid but less common features that an over-eager executor might rewrite.
- A `verified` event older than `generated.at` is valid history, not an error.
