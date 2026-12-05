# Autoresearch notes

Notes for skill-autoresearch executors and graders. The task prompt is only in `prompt.md`; the expected outcome is in `case.yaml`; the deterministic grading is in `check.mjs`.

## Scenario

A docs folder mixes agent control files with plain knowledge documents that have no frontmatter. The user wants it OKF-conformant.

## Simulated User Behavior

- When asked to confirm: confirm.
- When asked for a license: skip.
- When asked to fill gaps: skip.

## Edge Cases

- `SKILL.md` nested in a subdirectory: still a control file.
- `CLAUDE.md` containing only an `@AGENTS.md` import line: still a control file.
