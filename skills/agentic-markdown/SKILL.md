---
name: agentic-markdown
description: "Maintains Markdown knowledge bases as OKF v0.3 bundles that humans and agents can navigate step by step. Use when the user asks to create or update knowledge docs, split a large Markdown document, organize a knowledge base or docs folder, find an answer in a knowledge base, or make a bundle OKF-conformant. Do not use for general prose editing, marketing copy, or repo-wide documentation cleanup outside a knowledge base."
metadata:
  version: "3.0.0"
  last_updated: "2026-12-05"
---

# Agentic Markdown

Human- and agent-friendly knowledge organization, as an [OKF v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) bundle.
It reveals details step by step. It keeps the structure clear and connections explicit.

## How to read efficiently

1. Begin with the closest relevant `index.md`
2. Inspect the index to find candidate concepts
3. Check the candidates' frontmatter
4. Read the full concept only when its frontmatter shows relevance
5. Follow inline and `## Related` links only when you need more context
6. Search again when the selected concepts do not provide enough information

## Folder structure

```
<bundle-root>/       # the knowledge base the user names
  index.md           # index: overview and contents
  log.md             # optional change history
  <concept>.md       # concept: single unit of knowledge
  <file>.<ext>       # asset: any file referenced in concepts
  <directory>/       # directories organize concepts into groups
    index.md
    <concept>.md
    <directory>/
      ...
```

`index.md` and `log.md` are reserved at every level and are never concepts. SKILL.md, AGENTS.md, CLAUDE.md, README.md, and similar agentic control files are not concepts: do not edit them, add frontmatter to them, or list them in an index.

## Concept structure

Every concept is a UTF-8 Markdown file with two parts:

1. A YAML frontmatter block.
2. A Markdown body, containing free-form content.

### Frontmatter

These fields are required. A concept may also contain other fields; for them, and for `log.md`, read [frontmatter reference](./references/frontmatter.md).

```yaml
---
type: <short kind name, such as Playbook, Reference, Person; reuse the bundle's types>
title: <human-readable subject>
description: <navigational sentence explaining what the concept contains, why it matters, or when to read it>
tags: [<concise canonical retrieval terms>]   # the key is required; tags: [] is valid
---
```

Keep frontmatter keys you do not know. Quote values that look like numbers, such as `okf_version: "0.3"`.

### Related

A concept may end with `## Related`.
Use it only for meaningful semantic relationships, especially cross-directory links.
Describe each link in one sentence to help readers navigate.

```
## Related

- [Brand principles](../brand/principles.md) - Defines the qualities that should shape the customer experience.
```

### Index: index.md

An index contains:
- title
- overview
- contents: List links and short descriptions by default, reusing each concept's title and description. List every concept and every subdirectory that holds concepts; assets are optional. If subdirectories are present, you may nest the list one layer deep. You may also use a table when it helps navigation.

```md
# Brand

How Acme Corp should be perceived

- [Brand Platform](./brand-platform.md) - mission, vision, voice of Acme Corp
- [Brand Guidelines](./guidelines/index.md) - how brand should be used
  - [Typography](./guidelines/typography.md) - fonts used by Acme Corp
```

A subdirectory `index.md` has no frontmatter. The bundle-root `index.md` may have `okf_version: "0.3"`, `title`, `description` and `license` frontmatter; add the first three in a new bundle and keep existing keys.

### Links

Use native Markdown links with human-readable titles. Use relative paths for internal files. Do not use wikilinks. Do not link to files that do not exist.

## Create and update concepts

For new material, first check whether a relevant concept or directory exists. Then use this table to choose whether to merge, ignore, or create a concept.

| Situation | Action |
| --- | --- |
| An existing directory matches the topic, but material does not fit cleanly into its concepts | Create a new concept in this directory |
| An existing concept already contains the material | Ignore the new material. Do not copy facts from it. |
| An existing concept matches the topic | Merge the material into that concept |
| Ownership is unclear or multiple concepts could plausibly own the topic | Stop and ask |

Follow the progressive disclosure rules when you create or update concepts.

## Progressive disclosure

Divide the concept along a cohesive subject or a logical semantic boundary when either condition applies:

- Its length or conceptual density prevents efficient selective retrieval.
- Its sections contain cohesive topics that readers can reuse.

Each chunk must have a human-readable kebab-case filename. To split `<name>.md`, make a directory `<name>/` whose `index.md` holds the overview, move each chunk's body text unchanged, update every link to `<name>.md`, and delete `<name>.md`.

```text
customer-journey/
├── index.md
├── first-contact-and-intake.md
├── arrangement-decisions.md
└── post-service-follow-up.md
```

## Repair

To check or fix a bundle, run the linter and the checklist (see **Validation**), fix what they report, and keep existing body text unchanged. When nothing is wrong, change nothing.

## Stop conditions

When requirements conflict or ownership is unclear: make no edits, name the conflicting requirements or candidate concepts, ask which one should win, and report validation as skipped.

## Validation

After any change, and for every check or repair request, run `node <skill-dir>/scripts/lint.mjs <bundle-root>` (`<skill-dir>` is this skill's directory) until it exits 0, then read [validation checklist](./references/validation-checklist.md).

## Writing

Apply [writing style](./references/writing-style.md) and [content format](./references/content-format.md) to text you write. Do not rewrite existing text unless the user asks.

## Output

When files changed, report the final tree, the concepts created, merged and ignored, the validation result, and the files changed. When nothing changed, say "No files changed" and why, with the validation result. For a question, give the answer and the paths of the concepts it comes from.
