---
name: agentic-markdown
description: "Maintains Markdown knowledge bases as OKF v0.3 bundles that humans and agents can navigate step by step. Use when the user asks to create or update knowledge docs, split a large Markdown document, organize a knowledge base or docs folder, find an answer in a knowledge base, or make a bundle OKF-conformant. Do not use for general prose editing, marketing copy, or repo-wide documentation cleanup outside a knowledge base."
metadata:
  version: "3.0.0"
  last_updated: "2026-12-05"
---

# Agentic Markdown

Organize Markdown knowledge so that readers find what they need without reading everything: an index lists a directory, frontmatter tells whether a document is relevant, and the body holds the facts. The result is a bundle that conforms to [OKF v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md).

## Terms

- **bundle**: a directory tree of knowledge. Its top directory is the **bundle root**: the directory the user names, or else the nearest directory whose `index.md` has frontmatter.
- **concept**: a Markdown file with frontmatter that has a non-empty `type`. One concept covers one subject.
- **index file** (`index.md`) and **log file** (`log.md`): reserved names at every level, never concepts.
- **directory**: a group of related concepts. The directory tree is the only parent/child structure.
- **asset**: any file whose name does not end in `.md`.
- **link**: a standard Markdown link. The text near it states the relationship.
- **control file**: `SKILL.md`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `README.md`, `CONTRIBUTING.md`, or another file with instructions for agents or contributors. Never edit it, add frontmatter to it, or list it in an index.

Files and directories whose names start with `.` are outside the bundle.

## Concept Document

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

Required frontmatter (OKF itself requires only `type`):

- `type`: a short kind name, for example `Playbook`, `Reference`, `Policy`, `Person`. Reuse a type the bundle already uses before you make a new one.
- `title`: the human-readable subject. A top `#` heading, if present, matches it.
- `description`: one navigational sentence: what the concept contains or when to read it.
- `tags`: a YAML list of retrieval terms. The key is required; `tags: []` is valid.

When an existing concept lacks a required field, fill it from that concept's own content. Never invent facts or extension-key values.

The frontmatter is a YAML mapping between two `---` lines, with no duplicate keys. Quote text that looks like a number or boolean (`okf_version: "0.3"`). When you edit a file, keep keys you do not know and values you do not change. For any other field (`sources`, `generated`, `verified`, `status`, extension keys such as `owner`) and for `log.md`, read the [frontmatter reference](./references/frontmatter.md).

The body is CommonMark with GFM tables and footnotes. It may end with `## Related`: one item per meaningful relationship, `- [Title](path) - why to follow it.`

## Index File

Every directory that holds concepts, directly or below, has an `index.md` with a `#` title, a short overview (it may include short `##` sections about the whole group), and one entry per child concept and per subdirectory that holds concepts. Assets may get an entry; they do not need one. Do not list `index.md`, `log.md`, or control files.

```md
# Brand

How the company wants customers to perceive it.

- [Brand platform](./brand-platform.md) - Mission, vision, and voice of the company.
- [Brand guidelines](./guidelines/index.md) - How to apply the brand in design and copy.
  - [Typography](./guidelines/typography.md) - Fonts and type scale.
```

- Entry form: `- [Title](path) - description`, reusing the concept's `title` and `description` exactly. Nesting goes one level deep at most. A table is fine when it helps navigation.
- A subdirectory `index.md` has no frontmatter.
- The bundle-root `index.md` may have frontmatter: `okf_version: "0.3"`, `title`, `description`, `license`. A new bundle gets the first three. Never remove existing root keys.

## Links

Use `[text](target)` links, never `[[wikilinks]]`. A relative target resolves from the file's directory; a target starting with `/` resolves from the bundle root. Percent-encode spaces (`my%20notes.md`). Do not link to files that do not exist, and do not create a file only to make a link work.

## Workflow

| Request | Procedure |
| --- | --- |
| Answer a question | **Read** |
| Add or change knowledge | **Read**, then **Create Or Update** |
| Make a large document easier to retrieve from | **Read**, then **Split** |
| Check, fix, or make a bundle conformant | **Repair** |
| Turn Markdown files into a knowledge base | **Repair**, then **Split** where a split condition applies |

### Read

1. Start at the `index.md` of the directory the user names, or at the bundle root.
2. Pick every entry whose title or description shares the subject of the question or material.
3. Read the frontmatter of each candidate; read the body only when it is relevant.
4. Follow links only when you need more context. Search again if the answer is still missing.

Do not read every file to find one fact. Read a file in full before you change it or judge whether it owns material.

### Create Or Update

| Situation | Action |
| --- | --- |
| A concept already contains the material | Ignore it. Do not copy its facts. |
| A concept matches the topic | Merge the material into the section that fits (add a section only if none does). |
| A directory matches, but no concept in it fits | Create a concept there and add it to the `index.md`. |
| A concept is too large or covers several reusable subjects | **Split**. |
| Two or more concepts or directories could own the material | Stop and ask (**Stop Conditions**), even if one of them matches. |

- When material is partly present, merge only the new facts and report the rest as already present.
- When nothing matches, create the concept in the closest directory, or at the bundle root.
- Dates that record your edit (log headings, `generated.at`, keys such as `modified`) use today's date.
- If a changed directory has a `log.md`, add an entry for the change.

### Split

Split a document along subject boundaries when it is too long or dense to retrieve from selectively, or when its sections are topics that readers can use on their own. Do not split a short document.

1. Make a directory `<name>/` next to `<name>.md` with an `index.md`. A short overview and general rules may stay there.
2. Make each chunk one flat concept with complete frontmatter, and move its body text unchanged. Its heading becomes the `#` title, and its subheadings move up one level. Make a chunk a subdirectory only when several of its subsections meet a split condition themselves.
3. Give each chunk a descriptive kebab-case filename, for example `first-contact-and-intake.md`, never `part-1.md`.
4. Keep each fact in one place.
5. Update the parent `index.md` and every link to the old path. A link to a section that became a concept points to that concept, without the `#fragment`.
6. Delete `<name>.md`. Keep a deprecated stub there only when the user says outside tools link to it.

When the document is the only one in a new knowledge base, the concepts may go in the bundle root.

### Repair

1. Scope: the directory the user names, or the whole bundle. Control files are out of scope.
2. Run the linter (see **Validation**), then read every file in scope and check the rest of the checklist.
3. Fix in place, in the checklist's fix order, keeping all content and existing body text unchanged:
   - a knowledge file or concept missing required fields: add them, keep its path, and list it in its index;
   - a directory with concepts but no `index.md`: create one (at the root, with bundle frontmatter);
   - a subdirectory `index.md` with frontmatter: remove the frontmatter, keep the title and overview;
   - a concept with a reserved filename: rename it to a descriptive kebab-case name and update its links;
   - a link to a missing file: fix the path if the file exists elsewhere, otherwise keep the text and drop the link;
   - other frontmatter problems: as the frontmatter reference says (for example `sources` as mappings).
4. Run the linter again until it exits 0. When nothing is wrong, change nothing.

## Stop Conditions

When requirements cannot all be true, or ownership is unclear: make no edits, name the conflicting requirements or the candidate owners, ask which one wins or should own the material, and report validation as skipped.

## Validation

After any edit, and for every **Repair** request, run the linter and apply the [validation checklist](./references/validation-checklist.md) to the directories you changed (for **Repair**, the whole scope). When material was already present, run the linter and report its result. A **Read** request needs no validation; a stopped request skips it.

Linter: `node <skill-dir>/scripts/lint.mjs <bundle-root>`, where `<skill-dir>` is the directory of this `SKILL.md`.

## Writing

**Repair** and **Split** move existing body text without rewriting it. Apply [writing style](./references/writing-style.md) and [content format](./references/content-format.md) only to text you write, or when the user asks you to rewrite the content. Never make a table for data the source does not give.

## Output

- Changed files: the final tree of each changed directory with files marked created, changed, renamed, or deleted; concepts created, merged, or skipped (with the reason and the facts left out); the linter results; the files changed.
- No changes: say "No files changed" and why (for example, the concept that already holds the material), plus the validation result.
- **Read**: the answer, the concept paths that support it, and the files you read.
- Stopped: the question for the user, with the candidates or conflicting requirements.
