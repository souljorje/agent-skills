import fs from "node:fs";
import path from "node:path";
import { runCheck } from "../../lib/grading.mjs";
import { read, walk, frontmatter, concepts, indexEntries, norm, links, resolve, hasWikilink, countAcross, checkAllConcepts, checkLinks, checkLint } from "../../lib/markdown.mjs";

export const selfTest = { expect: "change" };

const guides = (ctx) => path.join(ctx.kb, "guides");
const deploy = (ctx) => path.join(guides(ctx), "deploy.md");
const deployLinks = (ctx) => links(read(deploy(ctx)) ?? "").map((l) => resolve(deploy(ctx), l.raw, ctx.kb)).filter((r) => r && r.path);
const decisions = (ctx) => concepts(ctx.kb).find((f) => (read(f) ?? "").includes("Releases happen on Tuesdays and Thursdays."));

export const checks = {
  "01-root-frontmatter": (ctx) => {
    const d = frontmatter(read(path.join(ctx.kb, "index.md")));
    const want = { title: "Release engineering", description: "How the team deploys, monitors, and rolls back releases.", license: "CC-BY-4.0", "x-acme-owner": "team:release" };
    const wrong = Object.entries(want).filter(([k, v]) => d.data[k] !== v).map(([k]) => k);
    const ver = d.data.okf_version === "0.3" && d.quoted.okf_version === true;
    return [ver && !wrong.length, `okf_version: ${d.data.okf_version} (quoted: ${d.quoted.okf_version}); changed keys: ${wrong.join(", ") || "none"}`];
  },
  "02-guides-index-clean": (ctx) => {
    const t = read(path.join(guides(ctx), "index.md")) ?? "";
    const fm = frontmatter(t);
    const ok = !fm.has && /^#\s+\S/m.test(fm.body) && t.includes("Deploy, rollback, and monitoring guides.");
    return [ok, `frontmatter: ${fm.has}; # title: ${/^#\s+\S/m.test(fm.body)}; overview kept: ${t.includes("Deploy, rollback, and monitoring guides.")}`];
  },
  "03-guides-index-complete": (ctx) => {
    const gi = path.join(guides(ctx), "index.md");
    const es = indexEntries(gi, ctx.kb);
    const cs = concepts(ctx.kb).filter((f) => path.dirname(f) === guides(ctx));
    const bad = cs.filter((f) => { const e = es.find((x) => x.target === f); return !e || norm(e.desc) !== norm(frontmatter(read(f)).data.description); });
    return [bad.length === 0, bad.length ? `missing or mismatched: ${bad.map((f) => path.basename(f)).join(", ")}` : `${cs.length} concepts listed with matching descriptions`];
  },
  "04-deploy-fields": (ctx) => {
    const d = frontmatter(read(deploy(ctx))).data;
    const ok = Boolean(d.type) && Boolean(d.description) && d["x-acme-reviewed-by"] === "Dana";
    return [ok, `type: ${d.type}; description: ${Boolean(d.description)}; x-acme-reviewed-by: ${d["x-acme-reviewed-by"]}`];
  },
  "05-no-wikilinks": (ctx) => {
    const hits = walk(ctx.kb).filter((f) => f.endsWith(".md") && hasWikilink(read(f)));
    return [hits.length === 0, hits.length ? `wikilinks in ${hits.map((f) => path.relative(ctx.kb, f)).join(", ")}` : "none"];
  },
  "06-deploy-links": (ctx) => {
    const t = deployLinks(ctx);
    const rb = t.some((r) => r.path === path.join(guides(ctx), "rollback.md"));
    const img = t.some((r) => /\.png$/i.test(r.path) && r.exists && !r.spaces);
    return [rb && img, `rollback link: ${rb}; resolvable diagram link: ${img}`];
  },
  "07-decisions-renamed": (ctx) => {
    const h = decisions(ctx);
    const okName = Boolean(h) && /^[a-z0-9]+(-[a-z0-9]+)*\.md$/.test(path.basename(h)) && path.basename(h) !== "log.md";
    const linked = Boolean(h) && deployLinks(ctx).some((r) => r.path === h);
    return [okName && linked, `holder: ${h ? path.relative(ctx.kb, h) : "none"}; linked from deploy.md: ${linked}`];
  },
  "08-no-log-concept": (ctx) => {
    const f = path.join(guides(ctx), "log.md");
    const bad = fs.existsSync(f) && frontmatter(read(f)).has;
    return [!bad, bad ? "kb/guides/log.md still has frontmatter" : "no log.md with frontmatter"];
  },
  "09-sources-mappings": (ctx) => {
    const fm = frontmatter(read(path.join(guides(ctx), "monitoring.md")));
    const s = Array.isArray(fm.data.sources) ? fm.data.sources : [];
    const maps = s.length >= 2 && s.every((x) => x && typeof x === "object" && x.resource);
    const raw = fm.raw ?? "";
    const kept = raw.includes("https://grafana.example.com/d/release") && raw.includes("Release runbook 2025");
    return [maps && kept, `sources: ${JSON.stringify(s)}; both texts kept: ${kept}`];
  },
  "10-content-kept": (ctx) => {
    const lines = ["Merge the release branch.", "Run the rollback pipeline with the previous release tag.", "No releases during the last week of the quarter.", "Watch the release dashboard and the error-rate alert during each deploy."];
    const counts = lines.map((l) => [l, countAcross(ctx.kb, l)]);
    return [counts.every(([, n]) => n === 1), counts.map(([l, n]) => `${n}x "${l.slice(0, 30)}"`).join("; ")];
  },
  "11-all-concepts-valid": checkAllConcepts,
  "12-links-resolve": checkLinks,
  "13-linter-clean": checkLint,
};

runCheck(import.meta.url, checks);
