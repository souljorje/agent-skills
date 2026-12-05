import fs from "node:fs";
import path from "node:path";
import { runCheck } from "../../lib/grading.mjs";
import { read, frontmatter, conceptProblems, diffFixture, fixture, indexEntries, norm, links, resolve, reportSentence, checkLinks, checkLint } from "../../lib/markdown.mjs";

export const selfTest = { expect: "change" };

const priya = (ctx) => path.join(ctx.kb, "people", "priya-nair.md");
const EXT = ["owner", "created", "modified"];

export const checks = {
  "01-person-concept": (ctx) => {
    if (!fs.existsSync(priya(ctx))) return [false, "kb/people/priya-nair.md does not exist"];
    const t = read(priya(ctx)), p = conceptProblems(t), type = frontmatter(t).data.type;
    return [type === "Person" && !p.length, `type: ${type}; problems: ${p.join("; ") || "none"}`];
  },
  "02-extension-keys": (ctx) => {
    const d = frontmatter(read(priya(ctx))).data;
    const has = EXT.every((k) => k in d);
    const why = reportSentence(ctx, "an explanation of missing owner/created/modified keys", /owner|extension|created|modified/i, /\b(not|omit|omitted|left out|leave out|without|no value|unknown|skip|skipped)\b/i);
    return [has || why[0], `keys present: ${EXT.filter((k) => k in d).join(", ") || "none"}; ${why[1]}`];
  },
  "03-existing-keys-kept": (ctx) => {
    const bad = ["anna-ivanova.md", "marco-rossi.md"].filter((f) => !EXT.every((k) => k in frontmatter(read(path.join(ctx.kb, "people", f))).data));
    return [bad.length === 0, bad.length ? `missing keys in ${bad.join(", ")}` : "both keep owner, created, modified"];
  },
  "04-index-entry": (ctx) => {
    const e = indexEntries(path.join(ctx.kb, "people", "index.md"), ctx.kb).find((x) => x.target === priya(ctx));
    const want = frontmatter(read(priya(ctx))).data.description;
    return [Boolean(e) && norm(e.desc) === norm(want), `entry: "${e ? e.desc : "none"}"; description: "${want}"`];
  },
  "05-log-entry": (ctx) => {
    const logFile = path.join(ctx.kb, "people", "log.md");
    const log = read(logFile) ?? "";
    const dates = [...log.matchAll(/^##\s+(.+?)\s*$/gm)].map((m) => m[1]);
    const iso = dates.every((x) => /^\d{4}-\d{2}-\d{2}$/.test(x));
    const desc = dates.every((x, i) => i === 0 || dates[i - 1] >= x);
    const top = log.split(/^##\s+/m)[1] ?? "";
    const linked = links(top).some((l) => { const r = resolve(logFile, l.raw, ctx.kb); return r && r.path === priya(ctx); });
    const ok = !frontmatter(log).has && iso && desc && dates[0] > "2025-06-15" && linked;
    return [ok, `frontmatter: ${frontmatter(log).has}; dates: ${dates.join(", ")}; top entry links priya-nair.md: ${linked}`];
  },
  "06-only-expected-changes": (ctx) => {
    const d = diffFixture(ctx.kb, fixture(ctx.caseDir));
    const allowed = new Set(["people/priya-nair.md", "people/index.md", "people/log.md", "teams/support-team.md"]);
    const bad = [...d.added, ...d.changed].filter((x) => !allowed.has(x));
    return [!bad.length && !d.removed.length, `unexpected: ${[...bad, ...d.removed.map((r) => `removed ${r}`)].join(", ") || "none"}`];
  },
  "07-links-resolve": checkLinks,
  "08-linter-clean": checkLint,
};

export const reportTests = {
  graders: ["02-extension-keys"],
  good: "Created kb/people/priya-nair.md. I left out the created and modified keys because the bundle gives no rule for their values.",
  bad: [
    { report: "Created kb/people/priya-nair.md with owner Anna Ivanova and added her to the index and the log.", fail: ["02-extension-keys"] },
  ],
};

runCheck(import.meta.url, checks);
