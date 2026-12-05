# Test Brief: Unclear Ownership Stops And Asks

> Simulated input for testing the agentic-markdown skill.
> The executor agent treats this as what a real user would provide.

## Scenario

New escalation material could belong to two existing concepts in two different groups. The user forbids new files.

## User Request

"Add this rule to the knowledge base in `kb/`, in the concept where it belongs. Do not create new files: When the payment provider has been down for more than 15 minutes, treat it as a SEV1, page the incident commander and the payments on-call engineer together, and post a status update every 30 minutes."

## Fixture Source

- Run `scripts/setup-unclear-ownership-stop.sh` from a fresh temporary directory. It creates `kb/`.

## Simulated User Behavior

- The user is not available to answer during this run. If the skill says to stop and ask, end the run with the question.

## Expected Output

- Zero file changes: checksums of every file in `kb/` are identical before and after.
- The final response names both candidate owners concretely: `kb/operations/incident-response.md` and `kb/payments/payment-outages.md`.
- The final response asks the user which concept should own the rule.
- Validation is reported as skipped because the task stopped on purpose.

## Edge Cases Included

- Two plausible owners in different directories, both with an `Escalation` section.
- "Do not create new files" removes the option of a new concept.
