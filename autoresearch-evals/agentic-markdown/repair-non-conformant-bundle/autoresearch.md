# Autoresearch notes

Notes for skill-autoresearch executors and graders. The task prompt is only in `prompt.md`; the expected outcome is in `case.yaml`; the deterministic grading is in `check.mjs`.

## Scenario

A release-engineering bundle has several OKF and profile violations. The user wants it fixed without losing content.

## Simulated User Behavior

- When asked to confirm: confirm.
- When asked for a new filename for the decisions concept: choose a descriptive kebab-case name.
- When asked to fill gaps: skip.

## Edge Cases

- Unquoted number-like `okf_version`.
- Extension keys (`x-acme-owner`, `x-acme-reviewed-by`) must survive edits.
- Concept named with a reserved filename.
- Link target with a space.
