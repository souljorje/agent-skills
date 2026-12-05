# Skill Benchmark: agentic-markdown

**Model**: claude-haiku-5-5
**Date**: 2026-12-05T13:33:56Z
**Evals**: absent-data-and-flow, conformant-zero-edits, control-files-untouched, ignore-already-present, lint-validation, merge-into-existing-concept, new-concept-in-existing-group, read-only-retrieval, repair-non-conformant-bundle, split-large-document, unclear-ownership-stop (3 runs each per configuration)

## Summary

| Metric | With Skill | Without Skill | Delta |
|--------|------------|---------------|-------|
| Pass Rate | 100% ± 2% | 74% ± 26% | +0.25 |
| Time | 52.8s ± 18.5s | 40.1s ± 13.3s | +12.7s |
| Tokens | 45485 ± 7483 | 31969 ± 4773 | +13516 |

## Notes

- 51 of 85 assertions pass in every run of both configurations. Most are preservation checks (content kept, links resolve, files unchanged). All assertions of merge-into-existing-concept, ignore-already-present, conformant-zero-edits and read-only-retrieval pass without the skill too, so these four cases do not show what the skill adds; they guard against regressions.
- 20 assertions pass in all 3 with-skill runs and fail in all 3 without-skill runs: required concept frontmatter, a quoted root okf_version, subdirectory indexes without frontmatter, index entries that reuse the concept description, sources as mappings, the support-guide/ group index, lint.mjs exiting 0 (lint-validation, repair, split), control files left byte-identical (README.md was edited without the skill), reporting validation as skipped when stopping, and reporting what the linter found (lint-validation).
- One assertion is worse with the skill: absent-data-and-flow 'flow steps named in Markdown text' failed in with_skill run 3 (the steps appear only in a mermaid block and in frontmatter) and passed in all without-skill runs. It is the only failed with-skill assertion in 33 with-skill runs.
- Without-skill results vary widely: split-large-document 0.38, 0.38, 0.85 and unclear-ownership-stop 0.25, 0.75, 0.75 (run 1 edited payments/payment-outages.md instead of stopping, and no run said validation was skipped). With-skill pass rates have a stddev of 0.016.
- The skill adds 12.7 s per run (52.8 s vs 40.1 s mean) and about 13.5k tokens (45.5k vs 32.0k).
- timing.json comes from the executor transcripts: duration is the last minus the first timestamp; tokens are the final message's full context plus output. Executor model for all runs: claude-haiku-5-5. Grading is deterministic (check.mjs per case, no LLM).
- Report assertions were tightened after the first grading (same saved outputs, no reruns): the three lint-validation without-skill runs no longer pass 'reports what the linter found', because their reports say no linter was run. Without-skill pass rate: 0.755 -> 0.743. With-skill results did not change.