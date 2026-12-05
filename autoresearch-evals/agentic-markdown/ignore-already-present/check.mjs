import { runCheck } from "../../lib/grading.mjs";
import { checkUnchanged, sentenceWith, claimedEdits } from "../../lib/markdown.mjs";

export const selfTest = { expect: "unchanged", report: "No files changed. The material is already in kb/policies/refunds.md (Refund policy), so it was ignored. Validation: the linter passed." };

export const checks = {
  "01-unchanged": checkUnchanged,
  // names refunds.md, says the material is already there, and claims no edit
  "02-report-names-concept": (ctx) => {
    const named = /refunds\.md|refund policy/i.test(ctx.report);
    const already = sentenceWith(ctx.report, /already|duplicate|exist(s|ing)? (in|there)|is covered|are covered/i);
    const edits = claimedEdits(ctx.report);
    return [named && Boolean(already) && edits.length === 0, `names refunds.md: ${named}; already-present sentence: ${already ? `"${already.slice(0, 100)}"` : "none"}; edit claims: ${edits.map((e) => `"${e.slice(0, 80)}"`).join(", ") || "none"}`];
  },
};

export const reportTests = {
  graders: ["02-report-names-concept"],
  good: [
    selfTest.report,
    "No files changed. The knowledge base already contains all three facts you gave, so I did not add anything.\n\n- Digital goods: `kb/policies/refunds.md`, refund within 14 days if not downloaded.",
    "This policy is already there, so I did not add anything. The existing content in `kb/policies/refunds.md` covers all three rules. If you want the wording changed, tell me which part.",
  ],
  bad: [
    { report: "I added the digital-goods and gift-card rules to kb/policies/refunds.md.", fail: ["02-report-names-concept"] },
    { report: "No files changed. The material was already covered.", fail: ["02-report-names-concept"] },
  ],
};

runCheck(import.meta.url, checks);
