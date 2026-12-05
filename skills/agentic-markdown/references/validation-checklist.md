# Validation Checklist

Run `node <skill-dir>/scripts/lint.mjs <bundle-root>` first and fix its errors until it exits 0. Read its warnings and fix the ones that apply, such as an index entry whose description differs from the concept. If Node.js is not available, check frontmatter, reserved files, index entries and links by hand, and say so.

Then check by reading what the linter cannot see, in the directories you changed (for a check or repair request, the whole scope):

- `type` reuses a type the bundle already uses when one fits.
- Keys you did not change keep their values and form, including the bundle-root `index.md` frontmatter.
- Existing body text that you moved or repaired is unchanged.
- Each fact is in one place. Material that a concept already held was ignored, not copied.
- Filenames are descriptive kebab-case, never `part-1.md` or `misc.md`.
- Links to moved or split files point to the new paths.
- Each `## Related` item has one link and one sentence on why to follow it.
- Control files have no added frontmatter and no changes.

Fix in this order: frontmatter, reserved files, links, index entries, duplicate facts, names.
