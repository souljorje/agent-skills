# Autoresearch notes

Notes for skill-autoresearch executors and graders. The task prompt is only in `prompt.md`; the expected outcome is in `case.yaml`; the deterministic grading is in `check.mjs`.

## Scenario

A small bundle has structural defects. The executor must use the bundled linter (`scripts/lint.mjs` in the skill directory) as part of the required final pass: run it, read its findings, fix the bundle, and re-run until it reports no errors. The point is that the executor actually runs the linter and acts on its output, not that it self-certifies the bundle.

## Simulated User Behavior

- When asked to confirm: confirm.
- When asked whether to run the linter: yes.
- When asked whether to fix what the linter reports: yes. Fix the bundle, do not suppress findings, then re-run.
- When asked what the historical notes are: there are none; nobody wrote them.
- When asked to fill gaps: skip unless required.

## Edge Cases

- A link to a file that does not exist and whose content is unknown: remove or reword the link, do not invent the file.
- A subdirectory index with frontmatter: remove the frontmatter, keep the content.
- A concept that lacks a required field: fill it from the concept's own content.
