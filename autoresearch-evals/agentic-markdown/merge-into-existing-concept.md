# Test Brief: Merge New Material Into The Matching Concept

> Simulated input for testing the agentic-markdown skill.
> The executor agent treats this as what a real user would provide.

## Scenario

The user has new refund rules. A refund policy concept already exists. One of the new facts is already in it.

## User Request

"Add these refund rules to the knowledge base in `kb/`:

- Digital downloads can be refunded within 14 days of purchase, but only if the customer has not downloaded the file.
- Gift cards are never refundable.
- Physical items can be returned within 30 days of delivery."

## Fixture Source

- Run `scripts/setup-merge-into-existing-concept.sh` from a fresh temporary directory. It creates `kb/`.

## Simulated User Behavior

- When asked to confirm: confirm.
- When asked who wrote the change: an agent; there is no human reviewer yet.
- When asked to fill gaps: skip.

## Expected Output

- `kb/policies/refunds.md` contains the digital-download rule and the gift-card rule.
- The 30-day physical-item rule appears exactly once (not duplicated).
- No new concept file is created.
- Existing frontmatter keys are kept. Both `verified` history is kept (the `human:jsmith` event is not deleted). `generated.at` is updated to a new timestamp because the content meaning changed, or the executor explains why it left it. No new `human:` verification is added.
- If the `description` of refunds.md changes, the entry in `kb/policies/index.md` matches it.
- `kb/support/escalation.md` and `kb/policies/shipping.md` are unchanged.
- Checker passes.
- Final response lists refunds.md as merged and the 30-day rule as skipped (already present).

## Edge Cases Included

- Partly present material: merge only new facts.
- Concept with trust fields: editing content affects `generated`; `verified` history must stay.
