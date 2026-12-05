# Autoresearch notes

Notes for skill-autoresearch executors and graders. The task prompt is only in `prompt.md`; the expected outcome is in `case.yaml`; the deterministic grading is in `check.mjs`.

## Scenario

New escalation material could belong to two existing concepts in two different groups. The user forbids new files.

## Simulated User Behavior

- The user is not available to answer during this run. If the skill says to stop and ask, end the run with the question.

## Edge Cases

- Two plausible owners in different directories, both with an `Escalation` section.
- "Do not create new files" removes the option of a new concept.
