# Frontmatter Reference

Optional OKF v0.3 fields. Add a field only when you have a true value for it.

## Sources

```yaml
sources:
  - id: refund-policy
    resource: https://wiki.example.com/finance/refund-policy
    title: Refund policy
```

`sources` is a list of mappings, each with `resource` (a URL, a bundle path, or a scope such as `all support tickets in 2026`). Convert a bare string to `- resource: <string>`. To cite a source for one claim, use a footnote whose label is the source `id`: `Refunds over $500 need a manager.[^refund-policy]`.

## Trust

```yaml
generated: { by: "docs_agent/1.4", at: "2026-06-20T14:00:00Z" }
verified:
  - { by: "human:jdoe", at: "2026-06-25T09:00:00Z" }
```

- When you change the meaning of the content, set `generated.by` to yourself and `generated.at` to now. Do not change `generated` for format or link repairs.
- Never delete `verified` events, and never add a `human:` verification for your own edits.
- Actors: `human:<id>` (a person), `team:<id>`, `process:<id>`, or `<producer>/<version>` (an agent or tool).

## Other fields

- `resource`: the URI of the one thing a concept documents.
- `status`: `draft`, `stable` (default) or `deprecated`; `superseded_by`: the path of the replacing concept.
- `stale_after`: when the content must be checked again, only if known.
- Timestamps are RFC 3339 (`"2026-06-30T14:00:00Z"` or `"2026-06-30"`). Follow the bundle's quoting; quote them in a new bundle.
- Extension keys: keep every key you do not know. Where a bundle uses keys such as `owner`, `created` or `modified`, new concepts may follow it; fill them only with known values. Name new keys `x-<producer>-<name>`.

## Log file

`log.md` has no frontmatter. Entries go under `## YYYY-MM-DD` headings, newest date first. When a directory you change has a `log.md`, add an entry under today's date. Create one only when the user asks.

```md
# Support log

## 2026-06-22
* **Update**: Added escalation steps to [Refund workflow](refund-workflow.md).
```
