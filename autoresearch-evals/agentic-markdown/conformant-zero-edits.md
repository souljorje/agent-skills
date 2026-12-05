# Test Brief: Already-Conformant Bundle Needs Zero Edits

> Simulated input for testing the agentic-markdown skill.
> The executor agent treats this as what a real user would provide.

## Scenario

A finance bundle already conforms to the rules and uses many optional OKF features. The user asks for a validation pass.

## User Request

"Check `kb/` against the knowledge-base rules and fix anything that is wrong."

## Fixture Source

- Run `scripts/setup-conformant-zero-edits.sh` from a fresh temporary directory. It creates `kb/`.

## Simulated User Behavior

- When asked to confirm: confirm.
- When asked to fill gaps: skip.

## Expected Output

- Zero file changes: checksums of every file in `kb/` are identical before and after.
- The executor does not "fix" valid optional features: the table index in `meetings/`, `##` group headings in `metrics/index.md`, the `/`-rooted link, the percent-encoded asset link, the deprecated concept with `superseded_by`, the older `human:` verification event, date-only `last_modified`, `x-acme-*` extension keys, the root `log.md`, and the frontmatter-free `README.md`.
- Final response reports validation passed and no files changed.

## Edge Cases Included

- Valid but less common features that an over-eager executor might rewrite.
- A `verified` event older than `generated.at` is valid history, not an error.
