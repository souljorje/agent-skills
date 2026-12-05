# Autoresearch notes

Notes for skill-autoresearch executors and graders. The task prompt is only in `prompt.md`; the expected outcome is in `case.yaml`; the deterministic grading is in `check.mjs`.

## Scenario

A company directory has a `people/` group. The user adds a new staff member who fits the group but no existing concept.

## Simulated User Behavior

- When asked to confirm: confirm.
- When asked who owns the profile: Anna Ivanova.
- When asked to fill gaps: skip.

## Edge Cases

- Existing type vocabulary: must reuse `Person`.
- Existing extension keys: keep the convention.
- Existing `log.md`: must be updated, not recreated with frontmatter.
