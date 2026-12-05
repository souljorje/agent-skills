import fs from "node:fs";
import path from "node:path";
import { runCheck } from "../../lib/grading.mjs";
import { read, frontmatter, concepts, listed, links, resolve, countAcross, countLines, fixture, checkAllConcepts, checkLinks, checkLint } from "../../lib/markdown.mjs";

export const selfTest = { expect: "change" };

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*(\.md)?$/;
const group = (ctx) => path.join(ctx.kb, "support-guide");
const chunks = (ctx) => concepts(ctx.kb).filter((f) => f.startsWith(group(ctx) + path.sep)).map((f) => path.relative(group(ctx), f));
const CARD = "Refund step 061: Never ask for a full card number.";

export const checks = {
  "01-support-guide-index": (ctx) => {
    const f = path.join(group(ctx), "index.md");
    if (!fs.existsSync(f)) return [false, "kb/support-guide/index.md does not exist"];
    const fm = frontmatter(read(f));
    return [!fm.has && /^#\s+\S/m.test(fm.body), `frontmatter: ${fm.has ? "present" : "none"}; # title: ${/^#\s+\S/m.test(fm.body) ? "yes" : "no"}`];
  },
  "02-three-kebab-concepts": (ctx) => {
    const r = chunks(ctx);
    const kebab = r.every((x) => x.split(path.sep).every((p) => KEBAB.test(p)));
    const vague = r.filter((x) => /(part|section|chunk)-?\d|misc|other/.test(x));
    return [r.length >= 3 && kebab && !vague.length, `concepts: ${r.join(", ") || "none"}`];
  },
  "03-topic-concepts": (ctx) => {
    const r = chunks(ctx);
    const has = { refund: r.some((x) => /refund/.test(x)), access: r.some((x) => /access|recovery/.test(x)), faq: r.some((x) => /faq|edge/.test(x)) };
    return [has.refund && has.access && has.faq, JSON.stringify(has)];
  },
  "04-all-concepts-valid": checkAllConcepts,
  "05-old-file-handled": (ctx) => {
    const f = path.join(ctx.kb, "support-guide.md");
    if (!fs.existsSync(f)) return [true, "kb/support-guide.md deleted"];
    const fm = frontmatter(read(f));
    return [fm.data.status === "deprecated" && Boolean(fm.data.superseded_by), `status: ${fm.data.status}; superseded_by: ${fm.data.superseded_by}`];
  },
  "06-root-index": (ctx) => {
    const f = path.join(ctx.kb, "index.md");
    const same = frontmatter(read(f)).raw === frontmatter(fixture(ctx.caseDir).text.get("index.md")).raw;
    const lists = listed(f, ctx.kb, group(ctx));
    return [same && lists, `frontmatter unchanged: ${same}; lists support-guide/: ${lists}`];
  },
  "07-group-index-complete": (ctx) => {
    const g = group(ctx), gi = path.join(g, "index.md");
    if (!fs.existsSync(gi)) return [false, "no group index"];
    const all = concepts(ctx.kb).filter((f) => f.startsWith(g + path.sep));
    const subdirs = fs.readdirSync(g, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => path.join(g, e.name)).filter((d) => all.some((f) => f.startsWith(d + path.sep)));
    const missing = [...all.filter((f) => path.dirname(f) === g), ...subdirs].filter((t) => !listed(gi, ctx.kb, t));
    return [missing.length === 0, missing.length ? `missing: ${missing.map((m) => path.relative(ctx.kb, m)).join(", ")}` : "all listed"];
  },
  "08-onboarding-link": (ctx) => {
    const onb = path.join(ctx.kb, "onboarding.md");
    const t = links(read(onb) ?? "").map((l) => resolve(onb, l.raw, ctx.kb)).filter((r) => r && r.path);
    const old = t.some((r) => r.path === path.join(ctx.kb, "support-guide.md"));
    const refund = t.some((r) => r.exists && r.path.startsWith(group(ctx) + path.sep) && /refund/.test(path.relative(group(ctx), r.path)));
    return [!old && refund, `targets: ${t.map((r) => path.relative(ctx.kb, r.path)).join(", ") || "none"}`];
  },
  "09-card-rule-once": (ctx) => { const n = countAcross(ctx.kb, CARD); return [n === 1, `found ${n} time(s)`]; },
  "10-quick-rules-once": (ctx) => { const n = countAcross(ctx.kb, "Never reveal private account data in chat."); return [n === 1, `found ${n} time(s)`]; },
  "11-numbered-lines-kept": (ctx) => {
    // a kept line may start with a list or quote marker ("- ", "1. ", "> ")
    const P = "^\\s*(?:(?:[-*+>]|\\d+[.)])\\s+)?";
    const spec = [[new RegExp(P + "Refund step \\d{3}"), 130], [new RegExp(P + "Email reset step \\d{3}"), 45], [new RegExp(P + "Device challenge check \\d{3}"), 40], [new RegExp(P + "Recovery escalation rule \\d{3}"), 28], [new RegExp(P + "FAQ case \\d{3}"), 32]];
    const got = spec.map(([re, n]) => [re.source, countLines(ctx.kb, re), n]);
    return [got.every(([, a, b]) => a === b), got.map(([s, a, b]) => `${s.replace(P, "")}: ${a}/${b}`).join("; ")];
  },
  "12-links-resolve": checkLinks,
  "13-linter-clean": checkLint,
};

// File-level self-test inputs: kept lines written as list items must pass; lost or duplicated lines must fail.
const rewrite = (kb, fn) => { const f = path.join(kb, "support-guide.md"); fs.writeFileSync(f, fn(fs.readFileSync(f, "utf8"))); };
export const fileTests = [
  { name: "numbered lines kept as list items", apply: (kb) => rewrite(kb, (t) => t.replace(/^(Refund step|Email reset step|Device challenge check|Recovery escalation rule|FAQ case) /gm, "- $1 ")), pass: ["11-numbered-lines-kept"] },
  { name: "a refund line duplicated", apply: (kb) => rewrite(kb, (t) => t.replace(/^(Refund step 002[^\n]*)$/m, "$1\n$1")), fail: ["11-numbered-lines-kept"] },
  { name: "FAQ lines dropped", apply: (kb) => rewrite(kb, (t) => t.replace(/^FAQ case 0[0-9]{2}[^\n]*\n/gm, "")), fail: ["11-numbered-lines-kept"] },
];

runCheck(import.meta.url, checks);
