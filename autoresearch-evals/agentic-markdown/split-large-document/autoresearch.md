# Autoresearch notes

Notes for skill-autoresearch executors and graders. The task prompt is only in `prompt.md`; the expected outcome is in `case.yaml`; the deterministic grading is in `check.mjs`.

## Scenario

A support knowledge base has one concept, `support-guide.md`, that grew too large to retrieve from selectively. The user wants it split into a group of smaller concepts. Another concept links to one of its sections.

## Simulated User Behavior

- When asked to confirm the split: confirm.
- When asked whether `Access recovery` should be one concept or its own directory: choose whatever the skill recommends.
- When asked to fill gaps: skip unless required.
- If validation finds issues: fix them.

## Edge Cases

- Inbound link with a `#fragment` to a section that moves: must be updated to the new file.
- Section heading with a slash (`FAQ / Edge cases`): filename sanitized to kebab-case.
- Section with three subsections: flat concept or subdirectory both acceptable if explicit and indexed.
