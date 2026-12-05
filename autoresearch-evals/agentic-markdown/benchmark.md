# Skill Benchmark: agentic-markdown

**Model**: claude-haiku-5-5
**Date**: 2026-12-05T15:16:52Z
**Evals**: absent-data-and-flow, conformant-zero-edits, control-files-untouched, ignore-already-present, lint-validation, merge-into-existing-concept, new-concept-in-existing-group, read-only-retrieval, repair-non-conformant-bundle, split-large-document, unclear-ownership-stop (3 runs each per configuration)

## Summary

| Metric | With Skill | Without Skill | Delta |
|--------|------------|---------------|-------|
| Pass Rate | 100% ± 0% | 74% ± 26% | +0.26 |
| Time | 56.6s ± 20.6s | 40.1s ± 13.3s | +16.5s |
| Tokens | 41340 ± 8455 | 31969 ± 4773 | +9371 |

## Notes

- with_skill: the shortened skill (SKILL.md 943 words; commit 815c07a), 33 fresh runs. without_skill: the 33 runs from the first deterministic benchmark, reused.
- Every with-skill run passes every assertion. 52 of 85 assertions also pass in every without-skill run (mostly preservation checks; merge-into-existing-concept, ignore-already-present, conformant-zero-edits and read-only-retrieval do not discriminate). 20 assertions pass in all with-skill runs and fail in all without-skill runs.
- Without-skill results vary widely: split-large-document 0.38, 0.38, 0.85 and unclear-ownership-stop 0.25, 0.75, 0.75.
- The skill adds 16.5 s per run (56.6 s vs 40.1 s mean) and about 9.4k tokens (41.3k vs 32.0k). The shortened skill uses about 4.1k fewer tokens per run than the previous version (45.5k).
- timing.json comes from the executor transcripts; grading is deterministic (check.mjs per case, no LLM).