# Validation Checklist

Use this checklist when the Validation table in `SKILL.md` requires it. Scope: after an edit, every directory that you changed and every file that links into it; for a check or repair request, the whole scope the user named.

## Linter

Running the linter is part of this pass. It checks the structural items below (frontmatter, required fields, reserved files, index coverage, links) across the whole bundle. Run it first, then check by reading what a script cannot check (duplicate facts, reuse, control files, meaning).

The script has no dependencies. Run it from any directory and pass the bundle root:

```sh
node <skill-dir>/scripts/lint.mjs <bundle-root>
```

`<skill-dir>` is the directory of this skill (the one that contains this `references/` directory). Exit code 1 means errors: fix them and run it again until it exits 0. Warnings do not fail the run; read them and fix the ones that apply. `node <skill-dir>/scripts/lint.mjs --help` shows usage.

The linter does not check: percent-encoding of reserved characters other than spaces, the reuse rules, control-file changes, and whether `type` reuses an existing type. Check those by reading.

If Node.js is not available, check every item below by hand and say so in the report.

To gate a docs build in CI, fail the step on a non-zero exit, for example in GitHub Actions:

```yaml
- run: node path/to/agentic-markdown/scripts/lint.mjs docs
```

## Frontmatter

- every frontmatter block starts with a line that is exactly `---`, ends at the next `---` line, and parses as a YAML mapping
- every concept has non-empty `type`, `title`, and `description`, and a `tags` key whose value is a list (`tags: []` is valid)
- `type` reuses an existing type of the bundle when one fits
- no frontmatter block has duplicate keys
- text values that look like numbers or booleans are quoted; timestamps follow the form that the bundle already uses (quoted in a new bundle)
- `sources`, when present, is a list of mappings and every entry has `resource`
- keys that you did not change keep their original values and form
- every `.md` file in scope that holds knowledge, is not reserved, and is not a control file has frontmatter with a non-empty `type` (the linter warns `not-a-concept` for files that do not)

## Reserved Files

- no concept is named `index.md` or `log.md`
- no subdirectory `index.md` has frontmatter
- the bundle-root `index.md` frontmatter, when present, kept all of its existing keys
- every `log.md` has no frontmatter and uses date headings in `YYYY-MM-DD` form, newest first

## Index Coverage

- every directory that contains concepts has an `index.md` with a `#` title and a short overview
- every concept in the directory, and every subdirectory that holds concepts, has one entry in that directory's `index.md`; assets may be listed but do not need an entry; control files, `index.md`, and `log.md` are not listed
- every concept entry has the form `- [Title](path) - description` and reuses the concept's `title` and `description` (or is a table row with the same link and description)
- nesting goes at most one level deep
- no entry points to a file that does not exist

## Links

- every link uses `[text](target)` syntax; no `[[wikilinks]]` remain (a bare URL in text is not a link)
- every relative target resolves from the directory of the file that contains the link
- every target that starts with `/` resolves from the bundle root
- every in-bundle target exists
- spaces and reserved characters in targets are percent-encoded
- every link in the bundle that pointed to a moved or split file points to its new path
- every `## Related` item has one link and one sentence that says why to follow it

## Reuse

- each fact is in one place; other concepts link to it
- no new concept repeats the topic or facts of an existing concept where a merge or a link was enough
- material that an existing concept already contained was ignored, not copied
- no vague filenames such as `part-1.md` or `misc.md`; filenames are kebab-case and describe the subject

## Control Files

- `SKILL.md`, `AGENTS.md`, `CLAUDE.md`, `README.md`, and similar control files have no added frontmatter and no changes from this task

## Fix In This Order

1. invalid or missing frontmatter
2. reserved-file problems (concepts named `index.md` or `log.md`, frontmatter in subdirectory indexes)
3. broken links and wikilinks
4. missing or wrong index entries
5. duplicate facts
6. vague names or needless depth
