import fs from "node:fs";
import path from "node:path";
import { runCheck } from "../../lib/grading.mjs";
import { read, walk, frontmatter, concepts, listed, stripCode, tables, PLACEHOLDER, htmlTags, checkAllConcepts, checkLinks, checkLint } from "../../lib/markdown.mjs";

export const selfTest = { expect: "change" };

const md = (ctx) => walk(ctx.kb).filter((f) => f.endsWith(".md"));
const bodyText = (f) => stripCode(frontmatter(read(f)).body ?? read(f));
const allText = (ctx) => md(ctx).map(bodyText).join("\n");
const cachingFiles = (ctx) => md(ctx).filter((f) => /cach/i.test(bodyText(f)));
// The caching text: the whole concept when its title or top heading is about caching;
// otherwise each section about caching together with its subsections.
const cachingSections = (ctx) => cachingFiles(ctx).map((f) => {
  const t = bodyText(f);
  const title = String(frontmatter(read(f)).data.title ?? "") + " " + ((t.match(/^#\s+(.+)$/m) ?? [])[1] ?? "");
  if (/cach/i.test(title)) return t;
  const parts = t.split(/^(?=#{1,6}\s)/m).map((p) => ({ p, level: (p.match(/^(#{1,6})\s/) ?? [, "#######"])[1].length }));
  const out = [];
  for (let i = 0; i < parts.length; i++) {
    if (!/cach/i.test(parts[i].p)) continue;
    out.push(parts[i].p);
    for (let j = i + 1; j < parts.length && parts[j].level > parts[i].level; j++) out.push(parts[j].p);
  }
  return out.length ? [...new Set(out)].join("\n") : t;
}).join("\n");

export const checks = {
  "01-all-concepts-valid": (ctx) => {
    const [ok, ev] = checkAllConcepts(ctx);
    const n = concepts(ctx.kb).length;
    return [ok && n > 0, `${n} concept(s); ${ev}`];
  },
  "02-root-frontmatter": (ctx) => {
    const fm = frontmatter(read(path.join(ctx.kb, "index.md")));
    const ok = fm.data.okf_version === "0.3" && fm.quoted.okf_version === true && Boolean(fm.data.title) && Boolean(fm.data.description);
    return [ok, `okf_version: ${fm.data.okf_version} (quoted: ${fm.quoted.okf_version}); title: ${Boolean(fm.data.title)}; description: ${Boolean(fm.data.description)}`];
  },
  "03-indexes-complete": (ctx) => {
    const cs = concepts(ctx.kb);
    const dirs = [...new Set(cs.flatMap((f) => { const out = []; let d = path.dirname(f); while (d.startsWith(ctx.kb)) { out.push(d); if (d === ctx.kb) break; d = path.dirname(d); } return out; }))];
    const problems = [];
    for (const d of dirs) {
      const idx = path.join(d, "index.md");
      if (!fs.existsSync(idx)) { problems.push(`${path.relative(ctx.kb, d) || "."}: no index.md`); continue; }
      if (d !== ctx.kb && frontmatter(read(idx)).has) problems.push(`${path.relative(ctx.kb, idx)}: has frontmatter`);
      for (const f of cs.filter((x) => path.dirname(x) === d)) if (!listed(idx, ctx.kb, f)) problems.push(`${path.relative(ctx.kb, idx)}: no entry for ${path.basename(f)}`);
      for (const s of dirs.filter((x) => path.dirname(x) === d && x !== d)) if (!listed(idx, ctx.kb, s)) problems.push(`${path.relative(ctx.kb, idx)}: no entry for ${path.basename(s)}/`);
    }
    return [problems.length === 0, problems.join("; ") || `${dirs.length} index file(s) complete`];
  },
  "04-no-table-skeleton": (ctx) => {
    const bad = md(ctx).flatMap((f) => tables(read(f)).flatMap((t) => t.rows.flatMap((r) => r.filter((c) => PLACEHOLDER.test(c.replace(/[*_`]/g, "").trim())).map((c) => `${path.relative(ctx.kb, f)}: "${c}"`))));
    return [bad.length === 0, bad.length ? `placeholder cells: ${bad.slice(0, 5).join(", ")}` : "no placeholder cells"];
  },
  "05-no-invented-numbers": (ctx) => {
    const t = cachingSections(ctx).split("\n").map((l) => l.replace(/^\s*\d+[.)]\s+/, "")).join("\n");
    const nums = (t.match(/\d+(?:[.,]\d+)?/g) ?? []).filter((n) => !["5", "50", "95"].includes(n));
    return [cachingFiles(ctx).length > 0 && nums.length === 0, cachingFiles(ctx).length ? (nums.length ? `extra numbers: ${[...new Set(nums)].join(", ")}` : "only 5, 50, 95") : "no caching text found"];
  },
  "06-labeled-data-gap": (ctx) => {
    const m = cachingSections(ctx).match(/data gap|\bgap\b|missing (data|figures|numbers|values)|figures (are )?missing|to be measured|not yet measured|\btodo\b|\btbd\b/i);
    return [Boolean(m), m ? `found "${m[0]}"` : "no labeled gap in the caching text"];
  },
  "07-flow-in-text": (ctx) => {
    const t = allText(ctx);
    const need = { gateway: /gateway/i, "quote builder": /quote builder/i, "discount resolver": /discount resolver/i, "Rate Service": /rate service/i };
    const miss = Object.entries(need).filter(([, re]) => !re.test(t)).map(([k]) => k);
    return [miss.length === 0, miss.length ? `missing in text: ${miss.join(", ")}` : "all four steps named in text"];
  },
  "08-no-html": (ctx) => {
    const hits = md(ctx).flatMap((f) => htmlTags(read(f)).map((h) => `${path.relative(ctx.kb, f)}: ${h}`));
    return [hits.length === 0, hits.length ? hits.slice(0, 5).join(", ") : "no HTML tags"];
  },
  "09-facts-kept": (ctx) => {
    const t = allText(ctx);
    const need = { volume: /volume/i, loyalty: /loyalty/i, promo: /promo/i, migrations: /migration/i, flag: /flag/i, "5-minute cache": /5[- ]minute|5 min/i, "Rate Service health": /health/i };
    const miss = Object.entries(need).filter(([, re]) => !re.test(t)).map(([k]) => k);
    return [miss.length === 0, miss.length ? `missing: ${miss.join(", ")}` : "all present facts kept"];
  },
  "10-links-resolve": checkLinks,
  "11-linter-clean": checkLint,
};

runCheck(import.meta.url, checks);
