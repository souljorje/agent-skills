# Validation Checklist

This is the required final pass after every create, update, or split. Check every directory that you touched and every file that links into it. Do not skip it.

## Frontmatter

- every frontmatter block starts with a line that is exactly `---`, ends at the next `---` line, and parses as a YAML mapping
- every concept has non-empty `type`, `title`, `description`, and `tags` (a list with at least one item)
- `type` reuses an existing type of the bundle when one fits
- no frontmatter block has duplicate keys
- text values that look like numbers, booleans, or dates are quoted
- `sources`, when present, is a list of mappings and every entry has `resource`
- keys that you did not change keep their original values and form
- every `.md` file that holds knowledge, is not reserved, and is not a control file has frontmatter with `type`; otherwise it is not a concept

## Reserved Files

- no concept is named `index.md` or `log.md`
- no subdirectory `index.md` has frontmatter
- the bundle-root `index.md` frontmatter, when present, kept all of its existing keys
- every `log.md` has no frontmatter and uses date headings in `YYYY-MM-DD` form, newest first

## Index Coverage

- every directory that contains concepts has an `index.md` with a `#` title and a short overview
- every concept, asset, and subdirectory in the directory has one entry in that directory's `index.md`
- every concept entry has the form `- [Title](path) - description` and reuses the concept's `title` and `description` (or is a table row with the same link and description)
- nesting goes at most one level deep
- no entry points to a file that does not exist

## Links

- every link uses `[text](target)` syntax; no `[[wikilinks]]` remain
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
