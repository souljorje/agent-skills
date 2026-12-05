import { runCheck } from "../../lib/grading.mjs";
import { checkUnchanged, reportHas } from "../../lib/markdown.mjs";

export const selfTest = { expect: "unchanged", report: "No files changed. The material is already in kb/policies/refunds.md (Refund policy), so it was ignored. Validation: the linter passed." };

export const checks = {
  "01-unchanged": checkUnchanged,
  "02-report-names-concept": (ctx) => reportHas(ctx, /refunds\.md|Refund policy/i, "mention of refunds.md"),
};

runCheck(import.meta.url, checks);
