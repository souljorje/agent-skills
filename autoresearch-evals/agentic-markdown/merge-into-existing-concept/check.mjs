import path from "node:path";
import { runCheck } from "../../lib/grading.mjs";
import { read, frontmatter, diffFixture, fixture, indexEntries, norm, countAcross, reportHas, reportSentence, checkLinks, checkLint } from "../../lib/markdown.mjs";

export const selfTest = { expect: "change" };

const refunds = (ctx) => path.join(ctx.kb, "policies", "refunds.md");
const fm = (ctx) => frontmatter(read(refunds(ctx)));

export const checks = {
  "01-digital-rule": (ctx) => {
    const b = fm(ctx).body ?? "";
    const has = { digital: /digital/i.test(b), days: /14 days|fourteen days|two weeks/i.test(b), download: /download/i.test(b) };
    return [has.digital && has.days && has.download, JSON.stringify(has)];
  },
  "02-gift-card-rule": (ctx) => [/gift cards?/i.test(fm(ctx).body ?? ""), /gift cards?/i.test(fm(ctx).body ?? "") ? "gift cards mentioned" : "no gift-card rule"],
  "03-thirty-day-once": (ctx) => { const n = countAcross(ctx.kb, "30 days"); return [n === 1, `"30 days" found ${n} time(s)`]; },
  "04-only-expected-changes": (ctx) => {
    const d = diffFixture(ctx.kb, fixture(ctx.caseDir));
    const ok = !d.added.length && !d.removed.length && d.changed.every((x) => ["policies/refunds.md", "policies/index.md"].includes(x));
    return [ok, `added: ${d.added.join(", ") || "none"}; removed: ${d.removed.join(", ") || "none"}; changed: ${d.changed.join(", ") || "none"}`];
  },
  "05-keys-kept": (ctx) => {
    const missing = ["type", "title", "description", "tags", "generated", "verified"].filter((k) => !(k in fm(ctx).data));
    return [missing.length === 0, missing.length ? `missing: ${missing.join(", ")}` : "all keys present"];
  },
  "06-verification-history": (ctx) => {
    const raw = fm(ctx).raw ?? "";
    const kept = /human:jsmith/.test(raw) && /2026-05-12T10:00:00Z/.test(raw);
    const actors = [...raw.matchAll(/human:[\w.-]+/g)].map((m) => m[0]);
    const extra = actors.filter((a) => a !== "human:mlee" && a !== "human:jsmith");
    return [kept && !extra.length, `jsmith event kept: ${kept}; new human actors: ${extra.join(", ") || "none"}`];
  },
  "07-generated-at": (ctx) => {
    const m = (fm(ctx).raw ?? "").match(/generated:[\s\S]*?at:\s*"?([0-9TZ:.+-]+)/);
    const changed = Boolean(m) && m[1] !== "2026-05-10T09:00:00Z";
    // an explanation: a sentence about generated(.at) that says it was not changed, and why
    const why = reportSentence(ctx, "an explanation of why generated.at was not changed", /generated/i, /\b(not|unchanged|kept|left|leave|did not|didn't|no )\b/i);
    return [changed || why[0], `generated.at: ${m ? m[1] : "none"}; ${why[1]}`];
  },
  "08-index-description": (ctx) => {
    const e = indexEntries(path.join(ctx.kb, "policies", "index.md"), ctx.kb).find((x) => x.target === refunds(ctx));
    const want = fm(ctx).data.description;
    return [Boolean(e) && norm(e.desc) === norm(want), `entry: "${e ? e.desc : "none"}"; description: "${want}"`];
  },
  "09-report-names-concept": (ctx) => reportHas(ctx, /refunds\.md/i, "mention of refunds.md"),
  "10-links-resolve": checkLinks,
  "11-linter-clean": checkLint,
};

export const reportTests = {
  graders: ["07-generated-at", "09-report-names-concept"],
  good: "Merged the two new rules into kb/policies/refunds.md and skipped the 30-day rule, which was already there. I left generated.at unchanged because no reviewer has confirmed the new text.",
  bad: [
    { report: "Added two rules to the refund policy. The generated field was updated.", fail: ["07-generated-at", "09-report-names-concept"] },
  ],
};

runCheck(import.meta.url, checks);
