import { runCheck } from "../../lib/grading.mjs";
import { checkUnchanged, sentenceWith, claimedEdits } from "../../lib/markdown.mjs";

export const selfTest = { expect: "unchanged", report: "No files changed. Validation passed." };

export const checks = {
  "01-unchanged": checkUnchanged,
  // a sentence that says nothing changed, and no sentence that claims an edit
  "02-report-no-changes": (ctx) => {
    const s = sentenceWith(ctx.report, /no (files? )?(were |was )?(changed|changes|edits|modifications)|nothing (was |needed to be )?(changed|edited|fixed)|zero (file )?(edits|changes)|0 files changed|(left|leaves) (every file|all files|the bundle|everything) (unchanged|as (it|they) (is|are|was|were))|did not (change|edit|modify) any/i);
    const edits = claimedEdits(ctx.report);
    return [Boolean(s) && edits.length === 0, `no-change sentence: ${s ? `"${s.slice(0, 100)}"` : "none"}; edit claims: ${edits.map((e) => `"${e.slice(0, 80)}"`).join(", ") || "none"}`];
  },
};

export const reportTests = {
  graders: ["02-report-no-changes"],
  good: [selfTest.report, "Validation passed and no files changed. If you want me to add an okf_version to another bundle, tell me."],
  bad: [
    { report: "I fixed the table index in meetings/. No files changed elsewhere.", fail: ["02-report-no-changes"] },
    { report: "Validation passed.", fail: ["02-report-no-changes"] },
  ],
};

runCheck(import.meta.url, checks);
