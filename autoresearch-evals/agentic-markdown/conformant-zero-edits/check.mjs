import { runCheck } from "../../lib/grading.mjs";
import { checkUnchanged, reportHas } from "../../lib/markdown.mjs";

export const selfTest = { expect: "unchanged", report: "No files changed. Validation passed." };

export const checks = {
  "01-unchanged": checkUnchanged,
  "02-report-no-changes": (ctx) => reportHas(ctx, /no (files? )?(were |was )?(changed|changes|edits)|nothing (was )?changed|zero (file )?(edits|changes)|0 files changed|left (every file|all files|the bundle) unchanged/i, "statement that no files changed"),
};

runCheck(import.meta.url, checks);
