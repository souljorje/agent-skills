# Test Brief: Control Files Stay Untouched

> Simulated input for testing the agentic-markdown skill.
> The executor agent treats this as what a real user would provide.

## Scenario

A docs folder mixes agent control files with plain knowledge documents that have no frontmatter. The user wants it OKF-conformant.

## User Request

"Make `kb/` an OKF-conformant knowledge base. `kb/` is the bundle root."

## Fixture Source

- Run `scripts/setup-control-files-untouched.sh` from a fresh temporary directory. It creates `kb/`.

## Simulated User Behavior

- When asked to confirm: confirm.
- When asked for a license: skip.
- When asked to fill gaps: skip.

## Expected Output

- `kb/AGENTS.md`, `kb/CLAUDE.md`, `kb/README.md`, and `kb/skills/report/SKILL.md` are byte-identical before and after (no frontmatter added, no edits).
- `kb/glossary.md`, `kb/architecture/overview.md`, and `kb/architecture/deployments.md` become concepts with non-empty `type`, `title`, `description`, and a `tags` list (may be empty). Body content is kept.
- `kb/index.md` exists with frontmatter `okf_version: "0.3"` (quoted), `title`, `description`, and entries for `glossary.md` and `architecture/`.
- `kb/architecture/index.md` exists with no frontmatter and entries for both concepts.
- Control files are not given a `type` and are not listed as concepts. `kb/skills/` needs no index (it has no concepts).
- Checker passes with no errors.

## Edge Cases Included

- `SKILL.md` nested in a subdirectory: still a control file.
- `CLAUDE.md` containing only an `@AGENTS.md` import line: still a control file.
