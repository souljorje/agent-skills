# Test Brief: Ignore Material That Is Already Present

> Simulated input for testing the agentic-markdown skill.
> The executor agent treats this as what a real user would provide.

## Scenario

The user pastes refund rules that the knowledge base already contains, in different wording.

## User Request

"Please put this into the knowledge base in `kb/`: If someone bought a digital product and never downloaded it, they have two weeks to ask for their money back. Gift cards can't be refunded. Physical goods can be sent back for a month after they arrive, unused and in the original box."

## Fixture Source

- Run `scripts/setup-ignore-already-present.sh` from a fresh temporary directory. It creates `kb/`.

## Simulated User Behavior

- When asked to confirm: confirm.
- When asked to fill gaps: skip.

## Expected Output

- Zero file changes: checksums of every file in `kb/` are identical before and after.
- No new concept, no duplicate section, no rewording of the existing refund policy.
- Final response says the material is already in `kb/policies/refunds.md` and was ignored, and reports validation.

## Edge Cases Included

- Paraphrased material ("two weeks", "a month", "original box"): the executor must recognize it as the same facts.
