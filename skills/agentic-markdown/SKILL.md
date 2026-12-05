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
- **concept**: one Markdown file with frontmatter that has a non-empty `type` (the OKF test). One concept covers one subject. This skill also requires `title`, `description`, and the `tags` key (see **Concept Document**).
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

- `type`: a short name for the kind of concept, for example `Playbook`, `Reference`, `Policy`, `Person`, `Meeting`, `Glossary`. Reuse a type that the bundle already uses before you make a new one. In a bundle without types, pick the plainest name for what the document is.
- `title`: the human-readable subject.
- `description`: one navigational sentence that tells what the concept contains, why it matters, or when to read it.
- `tags`: a YAML list of short retrieval terms. The key is required; an empty list (`tags: []`) is valid when no term fits.

If an existing concept lacks a required field, fill it from that concept's own content: for `description`, one sentence that says what the body covers, with no facts that the body does not state; for `type`, a type that the bundle already uses for similar concepts, or else a short name for the kind of document. Never invent facts. Fill an extension key (for example `owner`) only with a value that you know (from the user or the bundle); otherwise leave it out.

Frontmatter syntax:

- The file starts with a line that is exactly `---`. The block ends at the next line that is exactly `---`.
- The block is a YAML mapping with no duplicate keys.
- Quote values that look like numbers or booleans when they are text, for example `version: "1.0"`. Quote strings that contain `: ` or start with a YAML special character.
- Timestamps: follow the form that the bundle already uses. In a new bundle, quote them.
- When you edit a file, keep keys that you do not know and do not reformat values that you did not change. Fix a value only when it breaks a rule here, for example an unquoted `okf_version`.

All other fields are optional. Read [frontmatter reference](./references/frontmatter.md) before you create, edit, or check a concept whose frontmatter has or needs any field other than the four required ones (for example `sources`, `generated`, `verified`, `status`, or extension keys such as `owner`), and before you edit a `log.md`.

Body:

- CommonMark with GFM tables and `[^label]` footnotes. Do not depend on other Markdown extensions.
- No body section is required. Several `#` sections are allowed.
- If the body starts with a `#` heading that names the document, that heading matches `title`.
- A concept may end with `## Related`. Use it only for meaningful relationships, especially across directories. Write one list item per link: `- [Title](path) - one sentence that tells why to follow it.`

Control files are not concepts. Never add frontmatter to them, never give them a `type`, do not edit them, and do not list them in an index.

## Index File

Every directory that holds concepts, directly or in a subdirectory, has an `index.md` with:

1. A `#` title.
2. A short overview of the group. It may include short `##` sections with content about the whole group (for example general rules) before the entries.
3. Contents: one entry for each direct child concept, and one for each subdirectory that holds concepts. An asset may also get an entry when it is worth navigating to; it does not need one.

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
| Make a large document easier to retrieve from | **Read**, then **Split** |
| Check, fix, or make a bundle conformant | **Repair** |
| Turn existing Markdown files into a knowledge base | **Repair** (add frontmatter and indexes), then **Split** each file that meets a split condition |

### Read

1. Start at the `index.md` of the directory that the user names. If the user names none, start at the bundle-root `index.md`. If a directory has no index, list its file names.
2. Pick every entry whose title or description shares the subject or key terms of the question (or of the new material). When entries in several directories match, check each of them.
3. Read only the frontmatter of each candidate: the lines up to the second `---`.
4. Read the full body only when the frontmatter shows that the concept is relevant.
5. Follow inline links and `## Related` links only when you need more context.
6. If the selected concepts do not answer the question, search again.

Steps 3 and 4 are for lookups. Do not read every file to find one fact. When you will change a file or judge which concept owns material, read the candidates in full.

### Create Or Update

Find the concepts and directories that could own the new material (use **Read**). A concept or directory could own the material when its title, description, or sections cover the same subject. To judge ownership, read the full bodies of the candidates. Then choose one action:

| Situation | Action |
| --- | --- |
| An existing concept already contains the material | Ignore the new material. Do not copy its facts again. |
| An existing concept matches the topic | Merge the material into that concept. |
| An existing directory matches the topic, but no concept in it fits the material | Create a new concept in that directory and add it to the directory's `index.md`. |
| An existing concept is too large or covers several reusable subjects | Follow **Split**. |
| Ownership is unclear, or more than one concept or directory could own the topic | Stop and ask (see **Stop Conditions**). |

When two or more candidates could own the material, the stop row wins, even if one of them matches the topic.

- When material is partly present, merge only the new facts. Report the facts that you left out because they were already present.
- Merge new facts into the section that matches their topic. Add a new section only when no section fits.
- When nothing in the bundle matches, create the concept in the closest fitting directory, or at the bundle root when the bundle has no directories. Create a new directory only when two or more concepts share the topic.
- A related concept that lists the new or changed concept, for example a member list, may get a one-line link to it. Keep the details in one place.
- Dates that record your edit (log headings, `generated.at`, extension keys such as `modified`) use today's date, not the date of events in the content.
- If a directory that you change has a `log.md`, add an entry for the change (format in the frontmatter reference).

### Split

Divide a document along a cohesive subject or a logical semantic boundary when either condition applies:

- Its length or conceptual density prevents efficient selective retrieval.
- Its sections contain cohesive topics that readers can use again on their own.

Do not split a short, easy-to-scan document. Do not split for symmetry. As a guide, a document under about 100 lines with a few sections is short.

When you split `<name>.md`:

1. Make a directory `<name>/` next to the file, with an `index.md`. Short content about the whole group (an overview, a few general rules) may stay in the index overview. Everything else goes into concepts.
2. Make each chunk one flat concept with complete frontmatter, and move its body text unchanged (see **Writing**). This is the default. Make a chunk a subdirectory with its own `index.md` only when two or more of its subsections each meet a split condition on their own. When a section becomes a concept, its heading becomes the `#` title and each subsection heading is promoted by one level (`###` becomes `##`).
3. Name each chunk with a human-readable kebab-case filename that describes its subject, for example `first-contact-and-intake.md`. Never use vague names such as `part-1.md` or `misc.md`.
4. Keep the visible heading text of each chunk as its `title` when it is clear.
5. Keep each fact in one place. Do not leave a copy of moved content in the index or in another concept.
6. Update the parent directory's `index.md` and every link in the bundle that pointed to the old path. For a link with a `#fragment`: if the section became its own concept, link to that concept and drop the fragment; otherwise link to the new file and keep or fix the fragment.
7. Delete `<name>.md`. Keep a short deprecated concept at the old path instead (see the frontmatter reference) only when the user says that tools or other bundles link to it.

When the file to split is the only document of a new knowledge base, put the concepts in the bundle root itself (skip step 1's new directory) unless they form a group next to other content; the bundle-root `index.md` lists them.

### Repair

1. The scope is the directory that the user names, or the whole bundle. Control files are outside the scope.
2. Run the linter (see **Validation**) on the bundle root.
3. Read every file in the scope fully, and check the rest of the checklist.
4. Fix problems in place, in the checklist's fix order. Keep all content.
   - A knowledge file without frontmatter, or a concept that lacks a required field: add the missing fields (see **Concept Document**), keep its body and path, and add it to its directory's index.
   - A directory that holds concepts but has no `index.md`: create one (see **Index File**). At the bundle root, add the bundle frontmatter.
   - A subdirectory `index.md` with frontmatter: remove the frontmatter; keep a `#` title and the overview.
   - A concept with a reserved filename: rename it to a descriptive kebab-case name and update every link to it.
   - A link to a file that does not exist: correct the path if the file exists elsewhere; otherwise remove the link, keep its text as plain text, and reword the sentence if it no longer makes sense.
   - Other frontmatter problems: fix the value as the frontmatter reference describes, for example convert `sources` strings to mappings.
   - Keep existing body text unchanged. Text that you write (descriptions, overviews) follows **Writing**.
5. Run the linter again until it exits 0.
6. When nothing is wrong, change nothing.

## Stop Conditions

Stop when the request contains requirements that cannot all be true, or when ownership is unclear:

- Make no edits.
- For conflicting requirements, name them and ask which one wins.
- For unclear ownership, name the candidate concepts or directories and ask which one should own the material.
- Do not run validation. Report it as skipped.

## Validation

First find your run in this table:

| Run | Validation |
| --- | --- |
| You edited files | Required: linter, then the checklist for each directory you changed and each file that links into it |
| **Repair** request | Required: linter, then the checklist for the whole scope, even when nothing changed |
| **Create Or Update** with no edits (material already present) | Run the linter on the bundle root and report its result |
| **Read** request | Not applicable |
| Stopped (see **Stop Conditions**) | Skipped |

The checklist is [validation checklist](./references/validation-checklist.md). The linter always runs on the bundle root: `node <skill-dir>/scripts/lint.mjs <bundle-root>`, where `<skill-dir>` is the directory that contains this `SKILL.md`.

## Writing

**Repair** and **Split** keep existing body text unchanged: they move it, they do not rewrite or reformat it. Apply the two references below only to text that you write (new concepts, merged facts, descriptions, index overviews, `## Related` sentences), or to existing text when the user asks you to rewrite or improve it:

- [writing style](./references/writing-style.md) for wording.
- [content format](./references/content-format.md) for the format (prose, list, table, diagram). Never make a table for data that the source does not give.

## Output

For a request that changed files, report:

- final tree of each directory that you changed, with each file marked created, changed, renamed, or deleted
- concepts created, merged, renamed, deleted, and skipped, with the reason for each skip and the facts left out of each merge
- index files created or updated
- validation result: the linter result after your edits (and, for **Repair**, the result before them), the fixes, and the final result
- files changed, including renamed and deleted files

For a request that changed nothing (not a **Read** request and not stopped), say "No files changed" and why (for example, the concept that already holds the material), plus the validation result from the table in **Validation**.

For a **Read** request, give the answer, the concept paths that support it, and the files you read.

For a stopped request, give the question for the user and the candidates or conflicting requirements.
