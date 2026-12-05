# Agent Skills 🤖

A collection of [Agent Skills](https://agentskills.io/home) crafted by [Georgii Bukharov](https://github.com/souljorje) & community for daily egineering use

## Skills

| Name | Score* | Description |
| --- | --- | --- |
| agentic-markdown | 99.7% | Use when creating, updating, splitting, checking, or searching Markdown knowledge bases as OKF v0.3 bundles: concepts with `type`/`title`/`description`/`tags` frontmatter, `index.md` listings, `## Related` links, merge-before-create updates, progressive disclosure, and a dependency-free linter. |
| skill-autoresearch | - | Use when building or revising a skill and you need repeated executor runs with and without the skill, script-graded test cases in the skill-creator format, a pass-rate benchmark, targeted fixes, and reruns until the gate passes. |
| socratic-mode | 9.5† | Use for clarification through Socratic dialogue: neutral, one-question-at-a-time exploration with no solutions until motives, assumptions, constraints, or goals are clearer. |

\* [Skill Autoresearch](#skill-autoresearch) with-skill pass rate: the share of assertions that each case's deterministic check script passes, averaged over 3 runs per case (`claude-haiku-5-5` executors). agentic-markdown scores 74.3% on the same cases without the skill.

† Legacy score from the earlier method: average executor clarity (1-10), not comparable with pass rates.

## Install

```bash
npx skills add souljorje/agent-skills
```

```bash
bunx skills add souljorje/agent-skills
```

```bash
pnpm dlx skills add souljorje/agent-skills
```

## Skill Autoresearch

Each skill is evaluated and improved by with [skill-autoresearch](./skills/skill-autoresearch/SKILL.md). It's workflow was inspired by [Karpathy's autoresearch](https://autoresearch.lol/).

Autoresearch evals are stable test cases for a skill: realistic prompts, input files, edge cases, expected outcomes. They use the case-folder format of skill-creator (`claude plugin eval` can run them too) and measure whether the skill produces the right result, not whether the instructions sound good on paper.

How it works:

- each case has a prompt, input files, and one assertion per grader file
- subagents run every case 3 times with the skill and 3 times without it
- a deterministic check script per case grades every run (no LLM)
- the benchmark compares pass rates with and without the skill; executors also log confusion as a diagnostic
- fix the skill, rerun, repeat until the gate passes
