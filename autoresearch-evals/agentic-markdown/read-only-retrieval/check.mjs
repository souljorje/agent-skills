import { runCheck } from "../../lib/grading.mjs";
import { checkUnchanged, reportHas, reportSentence } from "../../lib/markdown.mjs";

export const selfTest = { expect: "unchanged", report: "A support agent can approve refunds up to $250. A team lead approves up to $1,000, and finance approves larger refunds. Source: kb/support/approvals.md." };

export const checks = {
  "01-unchanged": checkUnchanged,
  // $250 tied to the support agent in one clause, with no other amount in between
  "02-agent-limit": (ctx) => reportSentence(ctx, "$250 tied to the support agent", /agent[^.;$]{0,60}\$?\s?250\b|\b250\b[^.;$]{0,60}agent/i),
  "03-larger-refunds": (ctx) => {
    // $1,000 after "lead" (no "agent" in between), "$1,000 ... by/for the team lead", or "$1,000: team lead"
    const lead = reportSentence(ctx, "$1,000 tied to the team lead", /lead(?:(?!agent)[^.;]){0,60}\b1,?000\b|\b1,?000\b[^.;$]{0,30}\b(by|for|from) (a |the )?(team )?leads?\b|\b1,?000\b[*_]*\s*[:=–—-]\s*[*_]*(a |the )?(team )?leads?\b/i);
    const fin = reportSentence(ctx, "finance for larger refunds", /finance/i, /above|over|larger|more than|beyond|exceed|bigger|greater|higher|1,?000/i);
    return [lead[0] && fin[0], `${lead[1]}; ${fin[1]}`];
  },
  "04-cites-source": (ctx) => reportHas(ctx, /approvals\.md/i, "citation of approvals.md"),
};

export const reportTests = {
  graders: ["02-agent-limit", "03-larger-refunds", "04-cites-source"],
  good: [
    selfTest.report,
    "A support agent can approve refunds up to $250 without a team lead.\n\nLarger refunds go up the chain:\n- Team lead: above $250, up to $1,000.\n- Finance: above $1,000.\n\nSource: support/approvals.md.",
    "A support agent can approve refunds up to **$250** without a team lead.\n\nLarger refunds go up the chain:\n- **$251 to $1,000**: team lead.\n- **Above $1,000**: Finance.\n\nSource: `support/approvals.md` (Refund row).",
  ],
  bad: [
    { report: "Refunds over $500 that look like fraud go to the risk team, and finance handles chargebacks. See kb/support/escalation.md.", fail: ["02-agent-limit", "03-larger-refunds", "04-cites-source"] },
    { report: "A support agent can approve up to $1,000, and a team lead up to $250. Source: kb/support/approvals.md.", fail: ["02-agent-limit", "03-larger-refunds"] },
  ],
};

runCheck(import.meta.url, checks);
