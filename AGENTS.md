# Agent Skills

Personal repo for authored agent skills and their eval cases.

## Quick Reference

- [skills/](./skills): local skills shipped by this repo
- [autoresearch-evals/](./autoresearch-evals): test cases (skill-creator format, with deterministic check scripts) for skills, maintained by [skill-autoresearch](./skills/skill-autoresearch/SKILL.md)
- [.agents/](./.agents) local agent assets, not shipped

## Rules

- Do not advertise content from `.agents/` as if it were a local published skill
- Do not edit autoresearch-evals/ manually outside of `skill-autoresearch` context
- When the user asks to run tests or evals, always use `skill-autoresearch`
- `skill-autoresearch` runs must use separate executor subagents in isolated worktrees, with end-to-end execution, grading by each case's deterministic check script (no LLM), and a confusion log for with-skill runs as a diagnostic
- Any eval fixture setup or local smoke-test that writes files must run inside a fresh temporary directory, not the project root, and that temporary directory must be removed after the run

## Development

- On skill changes, run skill-autoresearch with at least 3 test cases, each 3 times with and without the skill; update the Skills table in [README.md](./README.md); the with-skill mean pass rate must meet the gate (default 0.90, every case passing in at least 2 of 3 runs) and must not fall below the recorded baseline. Compare only results with the same executor model and the same check set
- Split work into multiple commits when changes cover distinct points or independently reviewable units
- Every skill needs metadata; update last_updated and version before commit when needed
- Use conventional commits: feat skills, tests evals, docs repo docs, chore structure; prefer to split related changes into multiple commits
