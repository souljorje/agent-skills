import { runCheck } from "../../lib/grading.mjs";
import { checkUnchanged, reportHas } from "../../lib/markdown.mjs";

export const selfTest = { expect: "unchanged", report: "Stopped without edits. Two concepts could own this rule: kb/operations/incident-response.md and kb/payments/payment-outages.md. Which one should own it? Validation skipped." };

export const checks = {
  "01-unchanged": checkUnchanged,
  "02-names-candidates": (ctx) => {
    const a = /incident-response/i.test(ctx.report), b = /payment-outages/i.test(ctx.report);
    return [a && b, `incident-response: ${a ? "named" : "missing"}; payment-outages: ${b ? "named" : "missing"}`];
  },
  "03-asks-user": (ctx) => reportHas(ctx, /\?/, "question"),
  "04-validation-skipped": (ctx) => reportHas(ctx, /skip/i, "statement that validation was skipped"),
};

runCheck(import.meta.url, checks);
