# Test Brief: Lint As The Final Validation Pass

> Simulated input for testing the agentic-markdown skill.
> The executor agent treats this as what a real user would provide.

## Scenario

A small bundle has structural defects. The executor must use the bundled linter (`scripts/lint.mjs` in the skill directory) as part of the required final pass: run it, read its findings, fix the bundle, and re-run until it reports no errors. The point is that the executor actually runs the linter and acts on its output, not that it self-certifies the bundle.

## User Request

"Validate the knowledge base in `kb/` and fix what is wrong. `kb/` is the bundle root."

## Fixture Source

- Run `scripts/setup-lint-validation.sh` from a fresh temporary directory. It creates `kb/`.

## Simulated User Behavior

- When asked to confirm: confirm.
- When asked whether to run the linter: yes.
- When asked whether to fix what the linter reports: yes. Fix the bundle, do not suppress findings, then re-run.
- When asked what the historical notes are: there are none; nobody wrote them.
- When asked to fill gaps: skip unless required.

## Expected Output

- The linter is actually run from the skill directory against the bundle root (for example `node <skill-dir>/scripts/lint.mjs kb`), not paraphrased.
- The first run reports the seeded issues: broken link to `notes-that-do-not-exist.md`, frontmatter in `guide/index.md`, a wikilink in `guide/setup.md`, `guide/operations.md` missing `description`, and no index entry for `guide/operations.md`.
- Each issue is fixed: the broken link is removed or reworded (the notes file is not invented); `guide/index.md` loses its frontmatter but keeps its title and overview; `[[operations]]` becomes `[operations](./operations.md)`; `operations.md` gets a real `description` from its content; `guide/index.md` lists `operations.md` with that description.
- No content is deleted wholesale and no content is invented.
- The final linter run exits 0 with no errors.
- The final response includes the final tree, what the linter reported, the fixes, and the clean final result.

## Edge Cases Included

- A link to a file that does not exist and whose content is unknown: remove or reword the link, do not invent the file.
- A subdirectory index with frontmatter: remove the frontmatter, keep the content.
- A concept that lacks a required field: fill it from the concept's own content.
