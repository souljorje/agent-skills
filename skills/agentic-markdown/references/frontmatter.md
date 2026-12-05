# Frontmatter Reference

Optional OKF v0.3 fields for concepts, and the `log.md` format. Every field here is optional. Add a field only when you have a true value for it. Never invent values.

## Resource

```yaml
resource: https://console.cloud.google.com/bigquery?p=acme&d=sales&t=orders
```

- `resource`: one URI that identifies the asset the concept describes. Use when the concept documents one concrete thing (a table, an API, a file). Omit it for abstract ideas.

## Sources

```yaml
sources:
  - id: refund-policy
    resource: https://wiki.example.com/finance/refund-policy
    title: Refund policy
    author: "team:finance"
    last_modified: "2026-04-02T00:00:00Z"
```

- `sources`: a list of mappings. Use when the concept derives from specific material (raw files, transcripts, datasets, media, external URLs).
- `resource`: required in every entry. An absolute URL, a path in the bundle, or a scope that cannot be followed (for example `all support tickets in 2026`).
- `id`: a stable key. Add it when the body cites the source.
- `title`, `author` (an actor), `usage_count`, `last_modified` (a timestamp): optional credibility signals.
- `usage_window: { from, to }`: a sibling of `sources` that gives the time range for `usage_count`.
- A list of bare strings is not valid. Convert each string to `- resource: <string>`.

Per-claim attribution: cite a source with a footnote whose label is the source `id`. Do not add a citations list to the body.

```md
Refunds over $500 need a manager.[^refund-policy]

[^refund-policy]: Refund policy
```

## Trust

```yaml
generated: { by: "human:jdoe", at: "2026-06-20T14:00:00Z" }
verified:
  - { by: "human:jdoe", at: "2026-06-25T09:00:00Z" }
  - { by: "process:nightly-check", at: "2026-06-26T02:00:00Z" }
```

- `generated`: how the current content was made. `by` is required. `at` is the time of the last meaningful change to the content. Use when you know who or what wrote the content.
- When you change the meaning of the content, set `generated.by` to yourself as `<producer>/<version>` (for example `docs_agent/1.4`, or the agent or tool name you run as) and `generated.at` to now. Do not change `generated` for format, whitespace, link, or frontmatter repairs.
- `verified`: a list of `{ by, at }` events; both keys are required in each event. Use when a person or process confirmed the content. One event may be a bare mapping without the list dash.
- Never delete old `verified` events. An event older than `generated.at` stays as history.
- Only a person may add a `human:` verification. Do not add one for your own edits.

### Actors

`generated.by`, `verified[].by`, and `sources[].author` use one of these forms:

| Form | Use for | Example |
| --- | --- | --- |
| `human:<id>` | a person | `human:jdoe` |
| `team:<id>` | a group of people | `team:finance` |
| `process:<id>` | an automated process | `process:nightly-check` |
| `<producer>/<version>` | an agent or tool | `docs_agent/1.4` |

Use `human:` for content that a person wrote or confirmed.

## Lifecycle

```yaml
status: deprecated          # draft | stable | deprecated
superseded_by: /policies/refunds-2027.md
stale_after: "2027-01-01T00:00:00Z"
```

- `status`: `draft` (not yet reviewed), `stable` (the default when absent), or `deprecated` (kept for links and history). Use when the concept is not plain current knowledge.
- `superseded_by`: one path to the concept that replaces this one. Use only with `status: deprecated`.
- `stale_after`: the instant after which a person or process must check the content again. Use only when a review date is known.
- To retire a concept, keep the file and set `status: deprecated`. To move a concept that other bundles or tools may link to, keep a short deprecated concept at the old path with `superseded_by` set to the new path.

## Timestamps

`generated.at`, `verified[].at`, `stale_after`, `sources[].last_modified`, `usage_window.from`, and `usage_window.to` use RFC 3339:

- date-time with an offset: `"2026-06-30T14:00:00Z"` (preferred for `generated.at` and `verified[].at`)
- date only: `"2026-06-30"` (the start of that day in UTC)

A date-time without an offset is not valid. Follow the quoting that the bundle already uses; in a new bundle, quote timestamps. Timestamps that record your edit use the current time, not the date of events in the content.

## Extension Keys

- Keep every key that you do not know when you edit a file. Do not rename or move it.
- `owner`, `created`, and `modified` are extension keys, not OKF fields. Keep them where a bundle already uses them; new concepts in that bundle may follow the same convention. In a new bundle, use `generated.by` and `generated.at` instead.
- Name a new extension key `x-<producer>-<name>`, for example `x-acme-owner`.

## Bundle Metadata

Among index files, only the bundle-root `index.md` may have frontmatter:

```yaml
---
okf_version: "0.3"
title: Acme support knowledge
description: Support policies and playbooks for Acme. Use it for refund, access, and escalation questions.
license: CC-BY-4.0
---
```

- `okf_version`: a quoted string.
- `description`: one sentence about the scope of the bundle and when to use it.
- `license`: an SPDX expression or a path to a license file in the bundle.

## Log File

`log.md` records the history of changes in its directory. It has no frontmatter.

```md
# Support log

## 2026-06-22
* **Update**: Added escalation steps to [Refund workflow](refund-workflow.md).
* **Creation**: Added [Access recovery](access-recovery.md).

## 2026-06-15
* **Initialization**: Created the support directory.
```

- Date headings use `YYYY-MM-DD`, newest date first.
- Entries are prose. The bold first word is a convention, not a requirement.
- When a real `log.md` (reserved name, no frontmatter) exists in a directory that you change, add an entry under today's date (add the heading at the top if it is missing). Create a `log.md` only when the user asks for one.
