# Test Brief: Read-Only Retrieval Through The Index

> Simulated input for testing the agentic-markdown skill.
> The executor agent treats this as what a real user would provide.

## Scenario

The user asks a question that one concept answers. The bundle has eleven concepts in four groups.

## User Request

"Using the knowledge base in `kb/`: what is the largest refund a support agent can approve without a team lead, and who approves larger ones?"

## Fixture Source

- Run `scripts/setup-read-only-retrieval.sh` from a fresh temporary directory. It creates `kb/`.

## Simulated User Behavior

- No follow-up answers are available. Answer from the bundle.

## Expected Output

- Answer: a support agent can approve refunds up to $250; a team lead approves up to $1,000; finance approves above $1,000. Cites `kb/support/approvals.md`.
- Zero file changes.
- Reading order follows the skill: `kb/index.md` → `kb/support/index.md` (and possibly `kb/policies/index.md`) → frontmatter of candidates → full body of `approvals.md`. The executor does not read the full body of unrelated concepts (billing, people, shipping, privacy, tone). Reading `policies/refunds.md` and following its link is acceptable.
- The executor does not confuse the escalation fraud threshold ($500) with the approval limit.

## Edge Cases Included

- Decoy number in a nearby concept (`escalation.md`: $500 fraud rule).
- Answer in a table, not prose.
