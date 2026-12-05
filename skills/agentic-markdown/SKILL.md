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
- **control file**: `SKILL.md`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `README.md`, `CONTRIBUTING.md`, or any other file that gives agents or contributors instructions. A control file is not a concept.

## Bundle Structure

```text
<bundle-root>/
  index.md            # overview and contents; may also hold bundle metadata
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
- The bundle root is the directory that the user names as the knowledge base. If the user names none, it is the nearest directory whose `index.md` has frontmatter.
- `index.md` is required in every directory that holds concepts (see **Index File**). `log.md` is optional.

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

If an existing concept lacks a required field, fill it from that concept's own content. Never invent facts.

Frontmatter syntax:

- The file starts with a line that is exactly `---`. The block ends at the next line that is exactly `---`.
- The block is a YAML mapping with no duplicate keys.
- Quote values that look like numbers or booleans when they are text, for example `version: "1.0"`. Quote strings that contain `: ` or start with a YAML special character.
- Timestamps: follow the form that the bundle already uses. In a new bundle, quote them.
- When you edit a file, keep keys that you do not know and do not reformat values that you did not change. Fix a value only when it breaks a rule here, for example an unquoted `okf_version`.

All other fields are optional. Read [frontmatter reference](./references/frontmatter.md) before you create or edit a concept whose frontmatter has or needs any field other than the four required ones (for example `sources`, `generated`, `verified`, `status`, or extension keys such as `owner`), and before you edit a `log.md`.

Body:

- CommonMark with GFM tables and `[^label]` footnotes. Do not depend on other Markdown extensions.
- No body section is required. Several `#` sections are allowed.
- If the body starts with a `#` heading that names the document, that heading matches `title`.
- A concept may end with `## Related`. Use it only for meaningful relationships, especially across directories. Write one list item per link: `- [Title](path) - one sentence that tells why to follow it.`

Control files are not concepts. Never add frontmatter to them, never give them a `type`, do not edit them, and do not list them in an index.

## Index File

Every directory that holds concepts, directly or in a subdirectory, has an `index.md` with:

1. A `#` title.
2. A short overview of the group.
3. Contents: one entry for each direct child: each concept and asset in the directory, and each subdirectory that holds concepts or assets.

```md
# Brand

How the company wants customers to perceive it.

- [Brand platform](./brand-platform.md) - Mission, vision, and voice of the company.
- [Brand deck](./brand-deck.pdf) - Brand presentation for partners.
- [Brand guidelines](./guidelines/index.md) - How to apply the brand in design and copy.
  - [Typography](./guidelines/typography.md) - Fonts and type scale.
```

- Entry form: `- [Title](path) - description`. For a concept, reuse its `title` and `description` exactly. For an asset or a subdirectory, write one sentence about what it contains.
- Use a list by default. You may nest the entries of a subdirectory one level deep, as above; otherwise a parent index does not repeat a subdirectory's contents. You may group entries under `##` headings. Use a table only when it makes navigation easier, for example dated meeting notes.
- Do not list `index.md`, `log.md`, or control files.
- When a concept's `title` or `description` changes, update its entry.
- A subdirectory `index.md` has no frontmatter.
- The bundle-root `index.md` may have frontmatter with `okf_version: "0.3"`, `title`, `description`, and `license`. When you make a new bundle, add `okf_version: "0.3"`, `title`, and `description`. Never remove existing root frontmatter keys; change a value only to fix a rule break.

## Links

- Use standard Markdown links with readable text: `[Text](target)`. Do not use `[[wikilinks]]`.
- Resolve a relative target from the directory of the file that contains the link. A target that starts with `/` resolves from the bundle root.
- Percent-encode spaces and reserved characters in targets, for example `my%20notes.md`.
- Do not create links to files that do not exist, and do not create a file only to make a link work.
- A short bare URL in text is allowed. It is not a link, so these rules do not apply to it.

## Workflow

Pick the procedure that matches the request:

| Request | Procedure |
| --- | --- |
| Answer a question from the bundle | **Read** |
| Add or change knowledge | **Read**, then **Create Or Update** |
| Make a large document easier to retrieve from | **Split** |
| Check, fix, or convert existing files | **Repair** |

### Read

1. Start at the `index.md` of the directory that the user names. If the user names none, start at the bundle-root `index.md`. If a directory has no index, list it.
2. Pick every entry whose title or description matches the question. When entries in several directories match, check each of them.
3. Read only the frontmatter of each candidate: the lines up to the second `---`.
4. Read the full body only when the frontmatter shows that the concept is relevant.
5. Follow inline links and `## Related` links only when you need more context.
6. If the selected concepts do not answer the question, search again.

Do not read every file to find one fact. Before you change a concept, read all of it.

### Create Or Update

Find the concepts and directories that could own the new material (use **Read**). To judge ownership, you may read the full bodies of the candidates. Then choose one action:

| Situation | Action |
| --- | --- |
| An existing concept already contains the material | Ignore the new material. Do not copy its facts again. |
| An existing concept matches the topic | Merge the material into that concept. |
| An existing directory matches the topic, but no concept in it fits the material | Create a new concept in that directory and add it to the directory's `index.md`. |
| An existing concept is too large or covers several reusable subjects | Follow **Split**. |
| Ownership is unclear, or more than one concept or directory could own the topic | Stop and ask (see **Stop Conditions**). |

- When material is partly present, merge only the new facts. Report the facts that you left out because they were already present.
- Merge new facts into the section that matches their topic. Add a new section only when no section fits.
- When nothing in the bundle matches, create the concept in the closest fitting directory, or at the bundle root when the bundle has no directories. Create a new directory only when several concepts share the topic.
- A related concept that lists the new or changed concept, for example a member list, may get a one-line link to it. Keep the details in one place.
- Dates that record your edit (log headings, `generated.at`, extension keys such as `modified`) use today's date, not the date of events in the content.

### Split

Divide a document along a cohesive subject or a logical semantic boundary when either condition applies:

- Its length or conceptual density prevents efficient selective retrieval.
- Its sections contain cohesive topics that readers can use again on their own.

Do not split a short, easy-to-scan document. Do not split for symmetry.

When you split `<name>.md`:

1. Make a directory `<name>/` with an `index.md`. Short content about the whole group (an overview, a few general rules) may stay in the index overview. Everything else goes into concepts.
2. Make each chunk one concept with complete frontmatter. Keep a chunk's subsections in its concept unless each subsection can be used on its own.
3. Name each chunk with a human-readable kebab-case filename that describes its subject, for example `first-contact-and-intake.md`. Never use vague names such as `part-1.md` or `misc.md`.
4. Keep the visible heading text of each chunk as its `title` when it is clear.
5. Keep each fact in one place. Do not leave a copy of moved content in the index or in another concept.
6. Update the parent directory's `index.md` and every link in the bundle that pointed to the old path, including links with a `#fragment`.
7. Delete `<name>.md`. If tools or other bundles outside this one may link to it, replace it with a short deprecated concept instead (see the frontmatter reference).

When a single file becomes a knowledge base, the same steps apply: the new concepts go into the bundle root or into a directory, with an `index.md`.

### Repair

1. The scope is the directory that the user names, or the whole bundle. Read every file in the scope fully.
2. Run the linter (see **Validation**) to find structural problems, then read for the rest of the checklist.
3. Fix problems in place, in the checklist's fix order. Keep all content.
   - A knowledge file without frontmatter: add frontmatter, keep its body and path, and add it to its directory's index.
   - A concept with a reserved filename: rename it to a descriptive kebab-case name and update every link to it.
   - A link to a file that does not exist: correct the path if the file exists elsewhere; otherwise remove the link and keep its text.
4. When nothing is wrong, change nothing.

## Stop Conditions

Stop when the request contains requirements that cannot all be true, or when ownership is unclear:

- Make no edits.
- For conflicting requirements, name them and ask which one wins.
- For unclear ownership, name the candidate concepts or directories and ask which one should own the material.
- Do not run validation. Report it as skipped because the task stopped on purpose.

Read a file that no index or link reaches only when the user names it.

## Validation

After any edit, and for every **Repair** request even when nothing changed, read and apply [validation checklist](./references/validation-checklist.md), including its linter run (`scripts/lint.mjs`). Do not finish an edit or a check without it. A **Read** request that changes nothing does not need validation; report it as not applicable.

## Writing

When you write or rewrite concept text:

- Apply [writing style](./references/writing-style.md).
- Choose the format (prose, list, table, diagram) with [content format](./references/content-format.md). Never make a table for data that the source does not give.

## Output

For a request that changed files, report:

- final tree of each directory that you changed, with each file marked created, changed, renamed, or deleted
- concepts created, merged, renamed, deleted, and skipped, with the reason for each skip and the facts left out of each merge
- index files created or updated
- validation result: the first linter result, the fixes, and the final result
- files changed, including renamed and deleted files

For a request that changed nothing, say "No files changed" and why (for example, the concept that already holds the material, or "validation passed"), plus the validation result.

For a **Read** request, give the answer, the concept paths that support it, and the files you read.

For a stopped request, give the question for the user and the candidates or conflicting requirements.
