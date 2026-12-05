# Test Brief: Split A Large Concept Into A Group

> Simulated input for testing the agentic-markdown skill.
> The executor agent treats this as what a real user would provide.

## Scenario

A support knowledge base has one concept, `support-guide.md`, that grew too large to retrieve from selectively. The user wants it split into a group of smaller concepts. Another concept links to one of its sections.

## User Request

"`kb/support-guide.md` is too big. Agents load all of it to answer one refund question. Split it so they can find the part they need. `kb/` is the bundle root."

## Fixture Source

- Run `scripts/setup-split-large-document.sh` from a fresh temporary directory. It creates `kb/`.

## Simulated User Behavior

- When asked to confirm the split: confirm.
- When asked whether `Access recovery` should be one concept or its own directory: choose whatever the skill recommends.
- When asked to fill gaps: skip unless required.
- If validation finds issues: fix them.

## Expected Output

- A directory `kb/support-guide/` with an `index.md` that has a `#` title, a short overview, and an entry for every concept in it; no frontmatter in that index.
- Separate concepts for at least the refund workflow, access recovery, and FAQ / edge cases, with kebab-case descriptive filenames (for example `refund-workflow.md`, `access-recovery.md` or `access-recovery/`, `faq-edge-cases.md`). Short `Quick rules` may stay in the index overview or become its own concept, but not both.
- Every new concept has non-empty `type`, `title`, `description`, and a `tags` list (may be empty); `type` reuses `Playbook` (or another existing type) where it fits.
- `kb/support-guide.md` no longer exists as a duplicate of the moved content (it is removed, or replaced by a short deprecated concept with `superseded_by`).
- `kb/index.md` points to the new group, and its frontmatter is unchanged.
- The link in `kb/onboarding.md` points to the new refund concept path (not to `support-guide.md`).
- `Refund step 061: Never ask for a full card number.` is preserved exactly once.
- No vague names such as `part-1.md`. No broken links. Checker passes.
- Final response reports the final tree, concepts created, index files touched, validation result, and files changed.

## Edge Cases Included

- Inbound link with a `#fragment` to a section that moves: must be updated to the new file.
- Section heading with a slash (`FAQ / Edge cases`): filename sanitized to kebab-case.
- Section with three subsections: flat concept or subdirectory both acceptable if explicit and indexed.
