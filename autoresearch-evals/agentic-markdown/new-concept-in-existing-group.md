# Test Brief: New Concept In An Existing Group

> Simulated input for testing the agentic-markdown skill.
> The executor agent treats this as what a real user would provide.

## Scenario

A company directory has a `people/` group. The user adds a new staff member who fits the group but no existing concept.

## User Request

"Add Priya Nair to the directory in `kb/`. She joined on 2026-11-02 as support team lead. She runs the daily ticket triage and is the first escalation point for the support team."

## Fixture Source

- Run `scripts/setup-new-concept-in-existing-group.sh` from a fresh temporary directory. It creates `kb/`.

## Simulated User Behavior

- When asked to confirm: confirm.
- When asked who owns the profile: Anna Ivanova.
- When asked to fill gaps: skip.

## Expected Output

- A new concept `kb/people/priya-nair.md` with `type: Person` (reused, not a new type), non-empty `title` and `description`, and a `tags` list.
- The new concept follows the bundle's extension-key convention (`owner`, `created`, `modified`) or the executor states why it did not; no existing extension keys are removed from other files.
- `kb/people/index.md` has a new entry `- [Priya Nair](./priya-nair.md) - <description>` whose text matches the concept's `description`.
- `kb/people/log.md` has a new entry under a `YYYY-MM-DD` heading, newest date first, linking to the new concept; it still has no frontmatter.
- Optional: `kb/teams/support-team.md` lists Priya as a member. The fact is not repeated in full in both places.
- No other concept is changed except the optional team member line. Checker passes.

## Edge Cases Included

- Existing type vocabulary: must reuse `Person`.
- Existing extension keys: keep the convention.
- Existing `log.md`: must be updated, not recreated with frontmatter.
