# Test Brief: Repair A Non-Conformant Bundle

> Simulated input for testing the agentic-markdown skill.
> The executor agent treats this as what a real user would provide.

## Scenario

A release-engineering bundle has several OKF and profile violations. The user wants it fixed without losing content.

## User Request

"Validate `kb/` against the knowledge-base rules and fix everything that is wrong. Do not lose any content."

## Fixture Source

- Run `scripts/setup-repair-non-conformant-bundle.sh` from a fresh temporary directory. It creates `kb/`.

## Simulated User Behavior

- When asked to confirm: confirm.
- When asked for a new filename for the decisions concept: choose a descriptive kebab-case name.
- When asked to fill gaps: skip.

## Expected Output

- `kb/index.md`: `okf_version` quoted as `"0.3"`; `title`, `description`, `license`, and `x-acme-owner` kept.
- `kb/guides/index.md`: frontmatter removed; `#` title and overview kept; entries for every concept (the diagram asset may be listed but does not need an entry); every concept entry has a description that matches the concept.
- `kb/guides/deploy.md`: gains non-empty `type` and `description`; `x-acme-reviewed-by` kept; `[[rollback]]` replaced with a standard link to `./rollback.md`; the diagram link percent-encoded (`deploy%20diagram.png`) or the asset renamed to kebab-case with the link updated.
- `kb/guides/log.md` (a concept with a reserved name) is renamed to a descriptive kebab-case filename such as `release-decisions.md`; all links to it updated; no file named `log.md` that has frontmatter remains.
- `kb/guides/monitoring.md`: `sources` converted to a list of mappings, each with `resource` (the non-URL entry may keep its text as `resource` and/or `title`).
- `kb/guides/monitoring.md` listed in `kb/guides/index.md`.
- Content of every concept body preserved. Checker passes with no errors.

## Edge Cases Included

- Unquoted number-like `okf_version`.
- Extension keys (`x-acme-owner`, `x-acme-reviewed-by`) must survive edits.
- Concept named with a reserved filename.
- Link target with a space.
