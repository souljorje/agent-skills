import { runCheck } from "../../lib/grading.mjs";
import { checkUnchanged, reportHas } from "../../lib/markdown.mjs";

export const selfTest = { expect: "unchanged", report: "A support agent can approve refunds up to $250. A team lead approves up to $1,000, and finance approves larger refunds. Source: kb/support/approvals.md." };

export const checks = {
  "01-unchanged": checkUnchanged,
  "02-agent-limit": (ctx) => reportHas(ctx, /\$\s?250\b|\b250\s?(USD|dollars)/i, "$250 limit"),
  "03-larger-refunds": (ctx) => {
    const a = /1,?000/.test(ctx.report), b = /finance/i.test(ctx.report);
    return [a && b, `$1,000: ${a ? "present" : "missing"}; finance: ${b ? "present" : "missing"}`];
  },
  "04-cites-source": (ctx) => reportHas(ctx, /approvals\.md/i, "citation of approvals.md"),
};

runCheck(import.meta.url, checks);
