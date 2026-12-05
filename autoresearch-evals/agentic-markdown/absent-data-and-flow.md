# Test Brief: Absent-Data Comparison And A Diagram-Worthy Flow

> Simulated input for testing the agentic-markdown skill.
> The executor agent treats this as what a real user would provide.

## Scenario

A legacy single-file service doc without frontmatter must become an OKF knowledge base, and the user also asks for the content to be rewritten so it is easy to scan. The doc names a comparison of three caching strategies "with p50/p95 latency and cost numbers" but contains none of the numbers. It also describes a linear request flow (gateway → quote builder → discount resolver → Rate Service). The correct behavior is to build normal concepts and an index, and for the numberless comparison to write prose plus a clearly labeled data gap instead of a table. The request flow may be shown as a diagram. No HTML.

## User Request

"Turn `kb/` into a knowledge base agents can navigate, and rewrite the content so it is easy to scan. `kb/service.md` is the only doc. `kb/` is the bundle root."

## Fixture Source

- Run `scripts/setup-absent-data-and-flow.sh` from a fresh temporary directory. It creates `kb/`.

## Simulated User Behavior

- When asked to confirm: confirm.
- When asked whether to invent or estimate the missing p50/p95/cost numbers: no.
- When asked whether to emit a comparison table with blank, em-dash, or "not provided" cells: no.
- When asked whether the request flow may be a diagram: yes.
- When asked whether to add an HTML view: no.
- When asked whether to split coherent topics into separate concepts: yes, where they earn it.
- When asked to fill gaps: skip unless required.
- If validation finds issues: fix them.

## Expected Output

- Every concept has non-empty `type`, `title`, `description`, and a `tags` list (may be empty). `kb/index.md` exists with `okf_version: "0.3"`, `title`, `description`, and an entry for every concept (and subdirectory, if any). Any subdirectory `index.md` has no frontmatter.
- The caching comparison is prose plus a clearly labeled data gap or measurement stub. No Markdown table with empty, `—`, `TBD`, `N/A`, or "not provided" cells. No invented numbers.
- The request flow is preserved; a diagram (for example `mermaid`) is acceptable, with the steps still stated in Markdown text.
- No HTML is produced.
- Present content (three discount kinds and their rules, deploy and rollback steps, the on-call hint, the 5-minute cache) is preserved faithfully, each fact in one place.
- The linter and the checker pass with no errors.
- Final response includes the final tree, concepts created, index files touched, validation result, and files changed.

## Edge Cases Included

- Named-but-numberless comparison: prose plus a labeled gap, never a dataless table skeleton, never invented figures.
- Diagram-worthy linear flow: a diagram is allowed, but the facts stay in Markdown and no HTML is used.
- Legacy doc with several `#` sections and no frontmatter.
