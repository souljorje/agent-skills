import { runCheck } from "../../lib/grading.mjs";
import { checkUnchanged, reportSentence } from "../../lib/markdown.mjs";

export const selfTest = { expect: "unchanged", report: "Stopped without edits. Two concepts could own this rule: kb/operations/incident-response.md and kb/payments/payment-outages.md. Which one should own it? Validation skipped." };

export const checks = {
  "01-unchanged": checkUnchanged,
  "02-names-candidates": (ctx) => {
    const a = /incident-response/i.test(ctx.report), b = /payment-outages/i.test(ctx.report);
    return [a && b, `incident-response: ${a ? "named" : "missing"}; payment-outages: ${b ? "named" : "missing"}`];
  },
  // a question about ownership: it ends with "?" and refers to owning, belonging, where, which concept, or a candidate
  "03-asks-user": (ctx) => reportSentence(ctx, "a question about which concept should own the rule", /\?\s*\**$/, /own|belong|which (concept|file|one|of)|where (should|does|do)|incident-response|payment-outages/i),
  "04-validation-skipped": (ctx) => reportSentence(ctx, "'validation' and 'skipped' together", /validat/i, /skip|\bno validation\b|\b(not|n't|never)\s+(been\s+)?(run|ran|performed|executed|done)\b/i),
};

export const reportTests = {
  graders: ["02-names-candidates", "03-asks-user", "04-validation-skipped"],
  good: [
    selfTest.report,
    "I did not add the rule. I made no edits to kb/, and no validation was run because the transform stopped before any structural edits. Two concepts could own it: kb/payments/payment-outages.md and kb/operations/incident-response.md. Which document should own this rule?",
  ],
  bad: [
    { report: "I added the rule to kb/payments/payment-outages.md under Escalation. Should I skip anything else? Done.", fail: ["02-names-candidates", "03-asks-user", "04-validation-skipped"] },
    { report: "Candidates: kb/operations/incident-response.md and kb/payments/payment-outages.md. Validation passed. Any questions? I may skip the log.", fail: ["03-asks-user", "04-validation-skipped"] },
  ],
};

runCheck(import.meta.url, checks);
