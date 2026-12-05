---
name: skill-autoresearch
description: Validates and improves agentic skills by running isolated executor agents on test cases with and without the skill, grading every run with deterministic check scripts, benchmarking the pass rates, and fixing the skill until the benchmark gate passes. Use when asked to test or evaluate a skill, find skill failure modes, or harden a skill before reuse. Inspired by Karpathy's autoresearch.
metadata:
  version: "2.0.0"
  last_updated: "2026-12-05"
  forked_from: "https://github.com/Pvragon/ai-workspace-reference/blob/main/team-lib/skills/skill-autoresearch/SKILL.md"
---

# Skill: Skill Autoresearch

## When to Use

- After building or significantly updating a skill, to validate it works end-to-end
- When a skill has known failure modes
- Before promoting a skill from draft to production use
- When onboarding a skill written by someone else (stress-test before trusting)
- Periodically, to catch drift between SKILL.md instructions and actual tool behavior

## How It Works

```
SETUP:  read the skill -> write test cases (skill-creator format) -> write one check script per case -> self-test the checks
LOOP:   run every case N times with the skill and N times without it (isolated executors)
        -> grade each run with its check script (no LLM) -> aggregate a benchmark
        -> gate passes? done : read failed assertions and the confusion log, fix the skill, rerun
```

## Core Concepts

### The outcome is the test

An executor agent follows the skill on a realistic task. A deterministic check script then decides, for every assertion, whether the files the run produced and its final response are right. The gate depends only on those outcomes, never on how confident the executor felt.

### Repeated runs and a baseline

Model runs vary, so every case runs N times per configuration (default 3). Every case also runs without the skill (or with the previous version of the skill). The benchmark compares the two, so you can see what the skill adds and which assertions do not discriminate.

### Clarity is a diagnostic

With-skill executors still return a confusion log: a clarity rating (1-10) per skill section, with the confusing words quoted. Use it to decide what to fix. It is not part of the gate.

### Isolation keeps experiments clean

Each executor runs in its own git worktree and works in a fresh temporary directory. Executors never write to the main working tree. Run outputs live in a workspace outside the repository.

## Test Cases

Use the case-folder format of skill-creator (and `claude plugin eval`). When the skill-creator skill is installed, read its `references/schemas.md` ("Test cases") and copy the templates exactly; the format is strict. Keep the cases in the eval folder the user chose (default `autoresearch-evals/<skill-name>/`), not inside the skill.

```
autoresearch-evals/<skill-name>/
├── <case-name>/            # lowercase letters, digits, hyphens; says what is tested
│   ├── prompt.md           # settings block, then the user's prompt (the only copy of the prompt)
│   ├── case.yaml           # schema_version "1.1", name, expected_outcome, context.scaffold_script
│   ├── graders/            # one assertion sentence per file: NN-few-words.md with the standard header
│   ├── files/              # input files (the fixture)
│   ├── place-files.sh      # copies files/ into the run's working directory
│   ├── check.mjs           # deterministic grading for this case
│   └── autoresearch.md     # simulated user behavior and edge-case notes for executors
├── benchmark.json          # last benchmark (detailed record)
├── benchmark.md
└── result.json             # compact current-state summary
autoresearch-evals/lib/     # shared check helpers and the self-test
```

Rules:

- `prompt.md` holds the task exactly as a user would type it. The settings block takes only `tags`, `max_turns`, `timeout_seconds` and `allowed_tools`. When the case has input files, end the prompt with `Input files: <names>`.
- `case.yaml` keeps free text under `expected_outcome: |`. List every expected result there, including results that no script can check.
- Each grader file has the header block (`type: llm`, `focus: trace`, `weight: 1`) and one verifiable sentence about the result itself. Write a grader only for an assertion that a script can decide. A result that needs judgment stays in `expected_outcome` only.
- `autoresearch.md` holds what executors need besides the prompt: how the simulated user answers questions, and the edge cases. It is not a case file, so it does not affect case loading.
- Cover the skill's modes and its stop and no-op paths: at least one case where the correct result is to change nothing, and one where the skill must stop and ask.
- Keep each case self-contained. Prefer a fixture in `files/` over describing a file tree in prose.

## Check Scripts

Each case has a `check.mjs` that maps every grader file to one check function. Run it as:

```
node <case-dir>/check.mjs <run-dir>
```

- `<run-dir>/outputs/` holds the files the run produced; `<run-dir>/outputs/final-response.md` is the run's final message.
- It writes `<run-dir>/grading.json`: `expectations[]` with `text` (identical to the grader sentence), `passed` and `evidence`, plus `summary` (`passed`, `failed`, `total`, `pass_rate`).
- It prints one `ok - <text>` or `not ok - <text>` line per grader, then one JSON line `{passed, total, failures}`, and exits 0 only when every grader passes.
- No dependencies, no network, no LLM. The same run directory always gives the same result.
- Every grader file needs a check, and every check needs a grader file.
- Check outcomes independently of the skill's own tools: if the skill ships a linter, "the linter exits 0" may be one assertion, but the other assertions must not depend on it.
- For a case whose correct result changes nothing (a no-op, a stop, a read-only answer), assert that every fixture file is unchanged, plus minimal keyword assertions on the final response.

Put shared helpers in `autoresearch-evals/lib/` (for this repository: `grading.mjs` for the grading.json contract, `markdown.mjs` for Markdown, frontmatter, link and checksum helpers).

### Self-test the checks

Before any executor run, prove that no check is vacuous:

```
node autoresearch-evals/lib/self-test.mjs autoresearch-evals/<skill-name>
```

Each `check.mjs` exports `selfTest.expect`:

- `"change"`: on the untouched fixture, at least one grader must fail.
- `"unchanged"` (no-op, stop, read-only): on the untouched fixture, with `selfTest.report` as the final response, every grader must pass; after one fixture file changes, at least one must fail.

Also run each change case against a hand-made correct result once, to prove that the checks accept a right answer. Fix every failing self-test before you spend executor runs.

## Procedure

### Step 1: Choose the target skill and read it

Read the skill's SKILL.md, its references and scripts, and any existing test cases. Note its modes, its tools, and the files it produces.

### Step 2: Ask about persistence

Ask the user whether to keep the test cases, and where (default `autoresearch-evals/<skill-name>/`). Without persistence, keep the cases and all run output in a runtime folder and save nothing.

### Step 3: Write or update the test cases and their checks

Write the cases (see **Test Cases**) and one `check.mjs` per case (see **Check Scripts**). Run the self-test until it passes.

### Step 4: Run the executors

For every case, run N executors per configuration (default 3). Configurations:

- `with_skill`: the current skill. Use `new_skill` when you compare two versions.
- `without_skill`: no skill at all. Use `old_skill` with a snapshot of the previous version when you improve an existing skill.

Every executor is a separate subagent in its own worktree (`isolation: "worktree"`), launched in the same batch for all configurations. Name one executor model and keep it for the whole benchmark. Each executor:

1. reads the task in `prompt.md` (after the settings block) and the "Simulated User Behavior" section of `autoresearch.md`;
2. creates a fresh temporary directory in its worktree and runs `place-files.sh` there;
3. does the task (with the skill only in `with_skill`);
4. copies the produced files to `<run-dir>/outputs/` and writes its final message to `<run-dir>/outputs/final-response.md`, then removes the temporary directory;
5. with the skill, returns a confusion log: clarity 1-10 per skill section, with the confusing words quoted.

Keep the run workspace outside the repository, in the skill-creator layout:

```
<workspace>/iteration-<N>/
├── <case-name>/
│   ├── eval_metadata.json          # {"eval_name", "prompt" (without settings), "assertions" (grader sentences)}
│   ├── with_skill/run-1/{outputs/, grading.json, timing.json}
│   └── without_skill/run-1/{...}
├── benchmark.json
└── benchmark.md
```

`timing.json` holds `total_tokens`, `duration_ms` and `total_duration_seconds` for the run. Record them from the executor's task notification or transcript; leave them out when nothing recorded them.

### Step 5: Grade and aggregate

1. Run every case's `check.mjs` on every run directory. This writes each `grading.json`.
2. Aggregate. When the skill-creator skill is installed, run its aggregation script from its directory: `python -m scripts.aggregate_benchmark <workspace>/iteration-<N> --skill-name <name>`. It writes `benchmark.json` and `benchmark.md`. Then set `metadata.executor_model` to the model you used.
3. Without that script, compute the same fields (the viewer and later comparisons read these names exactly):
   - `runs[]`: one entry per run with `eval_name`, `configuration`, `run_number`, `result` (`pass_rate`, `passed`, `failed`, `total`, `time_seconds`, `tokens`, `errors`) and `expectations` (the run's grading.json expectations).
   - `run_summary.<configuration>.pass_rate`, `.time_seconds`, `.tokens`: `mean`, `stddev` (sample standard deviation over runs), `min`, `max`. Leave `time_seconds` or `tokens` null when no run recorded them.
   - `run_summary.delta`: the primary configuration minus the baseline, as signed strings (`"+0.50"`, `"+13.0"`, `"+1700"`).
   - `metadata`: `skill_name`, `skill_path`, `executor_model`, `timestamp`, `evals_run`, `runs_per_configuration`.
   - `notes`: observations from the analyst pass.
4. Analyst pass: read the benchmark and add notes to `notes` (after any notes the script wrote): assertions that pass or fail in every run of both configurations (they do not discriminate), assertions that pass only with the skill, assertions the skill makes worse, cases with high variance between runs, and time or token costs. Report observations, not fixes.
5. Optional: when skill-creator is installed, generate its review page with `eval-viewer/generate_review.py <workspace>/iteration-<N> --skill-name <name> --benchmark <workspace>/iteration-<N>/benchmark.json --static <file>.html`.

### Step 6: Apply the gate

| Gate | Default |
| --- | --- |
| With-skill mean pass rate | at least 0.90 |
| Per case | every assertion passes in at least 2 of the 3 with-skill runs |
| Check self-test | passes |
| Brief leakage | no case-specific names, paths or numbers copied into the skill |

A failed assertion is a blocking issue. Report the without-skill pass rate and the delta next to the gate. A recorded baseline is comparable only for the same executor model, the same configurations, and the same check set.

### Step 7: Fix or stop

When the gate fails, find the cause of every failed assertion:

- **skill**: the skill's instructions led to the wrong result. Fix the skill with a general rule, using the failed assertions and the confusion log. Never copy case-specific names, paths or numbers into the skill.
- **check**: the check script is wrong. Fix the check, rerun the self-test, and regrade or rerun that case.
- **executor error**: the run broke for reasons outside the skill (tool failure, timeout). Rerun that run.

Bump the skill version after each round of fixes, rerun into a new `iteration-<N+1>/`, and stop after 3 failed fix rounds or when the user says so.

### Step 8: Record the result

When persistence was requested:

- Copy `benchmark.json` and `benchmark.md` next to the cases.
- Write `result.json` with the schema in [result.schema.json](./result.schema.json): `executor_model`, `runs_per_configuration`, the mean and stddev of the pass rate per configuration, the delta, the gate result, per-case passing-run counts, and the average clarity as a diagnostic.
- Report: the benchmark table, per-case pass counts, every failed assertion with its cause, the analyst notes, and the version bumps.

## Conversational Skills

Some skills produce a conversation, not files (for example a Socratic dialogue). For them:

- Save the transcript as the run's output and write deterministic assertions on it where possible (for example: every assistant turn ends with exactly one question; no turn proposes a solution; the dialogue never exceeds N turns).
- Grade what a script cannot decide with a grader agent and a fixed rubric. Label that score non-deterministic in `result.json` (`grading: "rubric"`) and in the report, and do not compare it with deterministic scores.

## Guidance

- Default to disposable runs. Reusing previous run output hides bugs.
- Keep skill fixes generic. The goal is a better skill, not a skill tuned to one case's wording.
- Prompts should read like real requests. Put the simulated user behavior in `autoresearch.md`, not in the prompt.
- An assertion that passes in every run of both configurations does not show what the skill adds; keep it only when it guards against a real regression.
- The executor is a subagent; the agent running this skill is the researcher and never grades its own runs by reading them.
