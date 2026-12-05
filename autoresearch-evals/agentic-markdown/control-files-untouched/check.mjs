import fs from "node:fs";
import path from "node:path";
import { runCheck } from "../../lib/grading.mjs";
import { read, sha, walk, frontmatter, conceptProblems, fixture, indexEntries, listed, checkLinks, checkLint } from "../../lib/markdown.mjs";

export const selfTest = { expect: "change" };

const KNOWLEDGE = ["glossary.md", "architecture/overview.md", "architecture/deployments.md"];

export const checks = {
  "01-control-files-identical": (ctx) => {
    const fx = fixture(ctx.caseDir);
    const bad = ["AGENTS.md", "CLAUDE.md", "README.md", "skills/report/SKILL.md"].filter((r) => { const f = path.join(ctx.kb, r); return !fs.existsSync(f) || sha(f) !== fx.files.get(r); });
    return [bad.length === 0, bad.length ? `changed or missing: ${bad.join(", ")}` : "all four match the fixture"];
  },
  "02-knowledge-files-are-concepts": (ctx) => {
    const bad = KNOWLEDGE.map((r) => [r, read(path.join(ctx.kb, r))]).map(([r, t]) => [r, t === null ? ["missing"] : conceptProblems(t)]).filter(([, p]) => p.length);
    return [bad.length === 0, bad.length ? bad.map(([r, p]) => `${r}: ${p.join("; ")}`).join(" | ") : "all three are valid concepts"];
  },
  "03-bodies-kept": (ctx) => {
    const fx = fixture(ctx.caseDir);
    const missing = KNOWLEDGE.flatMap((r) => fx.text.get(r).split("\n").filter((l) => l.trim() && !/^#\s/.test(l)).filter((l) => !(read(path.join(ctx.kb, r)) ?? "").includes(l)).map((l) => `${r}: ${l}`));
    return [missing.length === 0, missing.length ? `missing: ${missing.slice(0, 3).join(" | ")}` : "every original body line is present"];
  },
  "04-root-frontmatter": (ctx) => {
    const fm = frontmatter(read(path.join(ctx.kb, "index.md")));
    const ok = fm.data.okf_version === "0.3" && fm.quoted.okf_version === true && Boolean(fm.data.title) && Boolean(fm.data.description);
    return [ok, `okf_version: ${fm.data.okf_version} (quoted: ${fm.quoted.okf_version}); title: ${Boolean(fm.data.title)}; description: ${Boolean(fm.data.description)}`];
  },
  "05-root-entries": (ctx) => {
    const f = path.join(ctx.kb, "index.md");
    const g = listed(f, ctx.kb, path.join(ctx.kb, "glossary.md")), a = listed(f, ctx.kb, path.join(ctx.kb, "architecture"));
    return [g && a, `glossary.md: ${g}; architecture/: ${a}`];
  },
  "06-architecture-index": (ctx) => {
    const f = path.join(ctx.kb, "architecture", "index.md");
    if (!fs.existsSync(f)) return [false, "kb/architecture/index.md does not exist"];
    const fm = frontmatter(read(f)).has;
    const o = listed(f, ctx.kb, path.join(ctx.kb, "architecture", "overview.md")), d = listed(f, ctx.kb, path.join(ctx.kb, "architecture", "deployments.md"));
    return [!fm && o && d, `frontmatter: ${fm}; overview.md: ${o}; deployments.md: ${d}`];
  },
  "07-no-control-entries": (ctx) => {
    const hits = walk(ctx.kb).filter((f) => path.basename(f) === "index.md").flatMap((i) => indexEntries(i, ctx.kb)).filter((e) => /(AGENTS|CLAUDE|README|SKILL)\.md$/.test(e.target));
    return [hits.length === 0, hits.length ? `listed: ${hits.map((e) => path.relative(ctx.kb, e.target)).join(", ")}` : "no control file listed"];
  },
  "08-links-resolve": checkLinks,
  "09-linter-clean": checkLint,
};

runCheck(import.meta.url, checks);
