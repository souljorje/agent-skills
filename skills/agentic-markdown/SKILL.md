---
name: agentic-markdown
description: "Maintains Markdown knowledge bases as OKF v0.3 bundles that humans and agents can navigate step by step. Use when the user asks to create or update knowledge docs, split a large Markdown document, organize a knowledge base or docs folder, find an answer in a knowledge base, or make a bundle OKF-conformant. Do not use for general prose editing, marketing copy, or repo-wide documentation cleanup outside a knowledge base."
metadata:
  version: "3.0.0"
  last_updated: "2026-12-05"
---

# Agentic Markdown

Organize Markdown knowledge so that humans and agents find what they need without reading everything. Details are revealed step by step: an index lists what is in a directory, frontmatter tells whether a document is relevant, and the body holds the facts. The output is a bundle that conforms to the [Open Knowledge Format (OKF) v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md).

## Terms

- **bundle**: a directory tree of knowledge. Its top directory is the **bundle root**.
- **concept**: one Markdown file with frontmatter that has a non-empty `type`. One concept covers one subject.
- **index file**: `index.md`. It lists the contents of its directory. It is never a concept.
- **log file**: `log.md`. It records the history of changes in its directory. It is never a concept.
- **directory**: a group of related concepts. The directory tree is the only parent/child structure.
- **asset**: any file whose name does not end in `.md`, for example a PDF or an image.
- **link**: a standard Markdown link. A link has no type; the text near it states the relationship.
- **control file**: `SKILL.md`, `AGENTS.md`, `CLAUDE.md`, `README.md`, and similar agent or repo instruction files. A control file is not a concept.

## Bundle Structure

```text
<bundle-root>/
  index.md            # optional bundle metadata, overview, and contents
  log.md              # optional change history
  <concept>.md        # one concept: one subject
  <asset>             # any file that concepts link to
  <directory>/        # a group: domain, topic, or entity
    index.md          # overview and contents of this group
    <concept>.md
    <directory>/
      ...
```

- `index.md` and `log.md` are reserved at every level. Never use these names for a concept.
- Files and directories whose names start with `.` are outside the bundle.
- The bundle root is the top directory of the knowledge base. If a root `index.md` has frontmatter, its directory is the bundle root.

## Concept Document

A concept is a UTF-8 Markdown file: a YAML frontmatter block, then a Markdown body.

```md
---
type: Playbook
title: Refund workflow
description: Steps to approve, issue, and record a customer refund.
tags: [support, refunds]
---

# Refund workflow

Body content.

## Related

- [Payment security](../security/payment-data.md) - Defines which card data support staff must never request.
```

Required frontmatter (this skill requires all four, OKF requires only `type`):

- `type`: a short name for the kind of concept, for example `Playbook`, `Reference`, `Policy`, `Person`, `Meeting`. Reuse a type that the bundle already uses before you make a new one.
- `title`: the human-readable subject.
- `description`: one navigational sentence that tells what the concept contains, why it matters, or when to read it.
- `tags`: a YAML list with at least one short retrieval term. An empty list counts as missing.

Frontmatter syntax:

- The file starts with a line that is exactly `---`. The block ends at the next line that is exactly `---`.
- The block is a YAML mapping with no duplicate keys.
- Quote values that look like numbers, booleans, or dates when they are text, for example `version: "1.0"`. Quote strings that contain `: ` or start with a YAML special character.
- When you edit a file, keep keys that you do not know and do not reformat values that you did not change.

All other fields are optional. For provenance, trust, lifecycle, timestamps, extension keys, and the `log.md` format, read [frontmatter reference](./references/frontmatter.md) when a task needs them.

Body:

- CommonMark with GFM tables and `[^label]` footnotes. Do not depend on other Markdown extensions.
- No body section is required. Several `#` sections are allowed.
- If the body starts with a `#` heading that names the document, that heading matches `title`.
- A concept may end with `## Related`. Use it only for meaningful relationships, especially across directories. Write one list item per link: `- [Title](path) - one sentence that tells why to follow it.`

Control files are not concepts. Never add frontmatter to them, never give them a `type`, and do not restructure them.

## Index File

Every directory that contains concepts has an `index.md` with:

1. A `#` title.
2. A short overview of the group.
3. Contents: one entry for each concept, asset, and subdirectory in the directory.

```md
# Brand

How the company wants customers to perceive it.

- [Brand platform](./brand-platform.md) - Mission, vision, and voice of the company.
- [Brand deck](./brand-deck.pdf) - Brand presentation for partners.
- [Brand guidelines](./guidelines/index.md) - How to apply the brand in design and copy.
  - [Typography](./guidelines/typography.md) - Fonts and type scale.
```

- Entry form: `- [Title](path) - description`. For a concept, reuse its `title` and `description`.
- Use a list by default. You may nest entries for a subdirectory one level deep. You may group entries under `##` headings. Use a table only when it makes navigation easier, for example dated meeting notes.
- A subdirectory `index.md` has no frontmatter.
- The bundle-root `index.md` may have frontmatter with `okf_version: "0.3"`, `title`, `description`, and `license`. When you make a new bundle, add `okf_version: "0.3"`, `title`, and `description`. Never remove or rewrite existing root frontmatter.

## Links

- Use standard Markdown links with readable text: `[Text](target)`. Do not use `[[wikilinks]]`.
- Resolve a relative target from the directory of the file that contains the link. A target that starts with `/` resolves from the bundle root.
- Percent-encode spaces and reserved characters in targets, for example `my%20notes.md`.
- Do not create links to files that do not exist.
- A short bare URL is acceptable when it is readable as written or the nearby text describes it.

## Workflow

### Read

1. Start at the closest relevant `index.md`. If the directory has none, list the directory.
2. Pick candidate concepts from the index entries.
3. Read the frontmatter of each candidate.
4. Read the full body only when the frontmatter shows that the concept is relevant.
5. Follow inline links and `## Related` links only when you need more context.
6. If the selected concepts do not answer the question, search again.

Do not read every file in a directory to find one fact.

### Create Or Update

For new material, first find the concepts and directories that could own it (use **Read**). Then choose one action:

| Situation | Action |
| --- | --- |
| An existing concept already contains the material | Ignore the new material. Do not copy its facts again. |
| An existing concept matches the topic | Merge the material into that concept. |
| An existing directory matches the topic, but no concept in it fits the material | Create a new concept in that directory and add it to the directory's `index.md`. |
| Ownership is unclear, or more than one concept or directory could own the topic | Stop and ask (see **Stop Conditions**). |

When nothing in the bundle matches, create a new concept in the closest fitting directory. Create a new directory only when several concepts will share the topic.

When material is partly present, merge only the new facts and ignore the rest.

### Split

Divide a document along a cohesive subject or a logical semantic boundary when either condition applies:

- Its length or conceptual density prevents efficient selective retrieval.
- Its sections contain cohesive topics that readers can use again on their own.

Do not split a short, easy-to-scan document. Do not split for symmetry.

When you split `<name>.md`:

1. Make a directory `<name>/` with an `index.md`. Move the short overview into the index.
2. Put each chunk in its own concept with complete frontmatter.
3. Name each chunk with a human-readable kebab-case filename that describes its subject, for example `first-contact-and-intake.md`. Never use vague names such as `part-1.md` or `misc.md`.
4. Keep each fact in one place. Do not leave a copy of moved content in the index or in another concept.
5. Keep the visible heading text of each chunk as its `title` when it is clear.
6. Update the parent directory's `index.md` and every link in the bundle that pointed to the old path.

## Stop Conditions

Stop when the request contains requirements that cannot all be true, or when ownership is unclear:

- Make no edits.
- Name the conflicting requirements or the candidate owners concretely.
- Ask the user which one wins.
- Report validation as skipped because the task stopped on purpose.

Read a file that no index or link reaches only when the user names it.

## Validation

Read and apply [validation checklist](./references/validation-checklist.md), including its linter run (`scripts/lint.mjs`). This is the required final pass after every create, update, or split. Do not finish without it.

## Writing

When you write or rewrite concept text:

- Apply [writing style](./references/writing-style.md).
- Choose the format (prose, list, table, diagram) with [content format](./references/content-format.md). Never make a table for data that the source does not give.

## Output

Report:

- final tree of the directories that you touched
- concepts created, merged, and skipped (with the reason for each skip)
- index files created or updated
- validation result
- files changed
