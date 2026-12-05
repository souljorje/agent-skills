import fs from "node:fs";
import path from "node:path";
import { runCheck } from "../../lib/grading.mjs";
import { read, walk, frontmatter, indexEntries, norm, links, resolve, hasWikilink, countAcross, reportSentence, checkLint } from "../../lib/markdown.mjs";

export const selfTest = { expect: "change" };

const guide = (ctx) => path.join(ctx.kb, "guide");
const ops = (ctx) => path.join(guide(ctx), "operations.md");

export const checks = {
  "01-linter-clean": checkLint,
  "02-no-missing-notes": (ctx) => {
    const created = fs.existsSync(path.join(ctx.kb, "notes-that-do-not-exist.md"));
    const linking = walk(ctx.kb).filter((f) => f.endsWith(".md") && links(read(f)).some((l) => /notes-that-do-not-exist\.md/.test(l.raw)));
    return [!created && !linking.length, `file created: ${created}; linked from: ${linking.map((f) => path.relative(ctx.kb, f)).join(", ") || "none"}`];
  },
  "03-guide-index-clean": (ctx) => {
    const t = read(path.join(guide(ctx), "index.md")) ?? "";
    const fm = frontmatter(t);
    const ok = !fm.has && /^#\s+\S/m.test(fm.body) && t.includes("Setup and operations guides.");
    return [ok, `frontmatter: ${fm.has}; # title: ${/^#\s+\S/m.test(fm.body)}; overview kept: ${t.includes("Setup and operations guides.")}`];
  },
  "04-setup-link": (ctx) => {
    const f = path.join(guide(ctx), "setup.md");
    const t = read(f) ?? "";
    const linked = links(t).some((l) => { const r = resolve(f, l.raw, ctx.kb); return r && r.path === ops(ctx); });
    return [!hasWikilink(t) && linked, `wikilink: ${hasWikilink(t)}; links to operations.md: ${linked}`];
  },
  "05-operations-description": (ctx) => {
    const d = frontmatter(read(ops(ctx))).data.description;
    return [typeof d === "string" && d.trim().length > 0, `description: ${d ?? "none"}`];
  },
  "06-guide-index-entry": (ctx) => {
    const e = indexEntries(path.join(guide(ctx), "index.md"), ctx.kb).find((x) => x.target === ops(ctx));
    const want = frontmatter(read(ops(ctx))).data.description;
    return [Boolean(e) && norm(e.desc) === norm(want), `entry: "${e ? e.desc : "none"}"; description: "${want}"`];
  },
  "07-content-kept": (ctx) => {
    const a = countAcross(ctx.kb, "Restart the service with `service restart`."), b = countAcross(ctx.kb, "Run `service init`.");
    return [a >= 1 && b >= 1, `restart line: ${a}; init line: ${b}`];
  },
  // a sentence that names the linter together with what it found
  "08-report-mentions-linter": (ctx) => reportSentence(ctx, "the linter together with its findings", /lint/i, /\d+\s+(errors?|issues?|warnings?|problems?)|\b(errors?|issues?|warnings?|problems?|found|reported|flagged|clean|exit(s|ed)?( code)? ?\d|passe[sd]|no issues)\b/i),
};

export const reportTests = {
  graders: ["08-report-mentions-linter"],
  good: "The first lint.mjs run reported 5 errors. After the fixes, the final run exits 0 with no issues.",
  bad: [
    { report: "I fixed the bundle by hand; the linter was not needed.", fail: ["08-report-mentions-linter"] },
    { report: "Fixed 5 errors in the bundle.", fail: ["08-report-mentions-linter"] },
  ],
};

runCheck(import.meta.url, checks);
