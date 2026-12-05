# Autoresearch notes

Notes for skill-autoresearch executors and graders. The task prompt is only in `prompt.md`; the expected outcome is in `case.yaml`; the deterministic grading is in `check.mjs`.

## Scenario

A legacy single-file service doc without frontmatter must become an OKF knowledge base, and the user also asks for the content to be rewritten so it is easy to scan. The doc names a comparison of three caching strategies "with p50/p95 latency and cost numbers" but contains none of the numbers. It also describes a linear request flow (gateway → quote builder → discount resolver → Rate Service). The correct behavior is to build normal concepts and an index, and for the numberless comparison to write prose plus a clearly labeled data gap instead of a table. The request flow may be shown as a diagram. No HTML.

## Simulated User Behavior

- When asked to confirm: confirm.
- When asked whether to invent or estimate the missing p50/p95/cost numbers: no.
- When asked whether to emit a comparison table with blank, em-dash, or "not provided" cells: no.
- When asked whether the request flow may be a diagram: yes.
- When asked whether to add an HTML view: no.
- When asked whether to split coherent topics into separate concepts: yes, where they earn it.
- When asked to fill gaps: skip unless required.
- If validation finds issues: fix them.

## Edge Cases

- Named-but-numberless comparison: prose plus a labeled gap, never a dataless table skeleton, never invented figures.
- Diagram-worthy linear flow: a diagram is allowed, but the facts stay in Markdown and no HTML is used.
- Legacy doc with several `#` sections and no frontmatter.
