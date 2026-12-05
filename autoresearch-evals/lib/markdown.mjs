// Markdown and OKF helpers for deterministic outcome checks (agentic-markdown cases).
// No dependencies, no network, no LLM. Independent of the skill's own linter.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

// ------------------------------------------------------------------ files

export function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  (function rec(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (e.name.startsWith(".")) continue;
      const full = path.join(d, e.name);
      if (e.isDirectory()) rec(full);
      else if (e.isFile()) out.push(full);
    }
  })(dir);
  return out;
}

export const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null);
export const sha = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");

/** Map of relative path -> sha256 for every file under dir. */
export function snapshot(dir) {
  const map = new Map();
  for (const f of walk(dir)) map.set(path.relative(dir, f), sha(f));
  return map;
}

/** Snapshot of a case's untouched fixture: <caseDir>/files/kb. Returns { files, text } keyed by path relative to kb/. */
export function fixture(caseDir) {
  const kb = path.join(caseDir, "files", "kb");
  const files = snapshot(kb);
  const text = new Map();
  for (const rel of files.keys()) text.set(rel, fs.readFileSync(path.join(kb, rel), "utf8"));
  return { files, text };
}

/** Compare the workspace kb/ with the fixture. */
export function diffFixture(kb, fx) {
  const now = snapshot(kb);
  const added = [...now.keys()].filter((k) => !fx.files.has(k));
  const removed = [...fx.files.keys()].filter((k) => !now.has(k));
  const changed = [...now.keys()].filter((k) => fx.files.has(k) && fx.files.get(k) !== now.get(k));
  return { added, removed, changed, same: !added.length && !removed.length && !changed.length };
}

// ------------------------------------------------------------------ frontmatter (small YAML subset)

function splitTop(s, sep = ",") {
  const parts = [];
  let depth = 0, quote = null, cur = "";
  for (const c of s) {
    if (quote) { cur += c; if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'") { quote = c; cur += c; continue; }
    if (c === "[" || c === "{") depth++;
    if (c === "]" || c === "}") depth--;
    if (c === sep && depth === 0) { parts.push(cur.trim()); cur = ""; continue; }
    cur += c;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function stripComment(v) {
  let quote = null;
  for (let i = 0; i < v.length; i++) {
    const c = v[i];
    if (quote) { if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === "#" && (i === 0 || /\s/.test(v[i - 1]))) return v.slice(0, i).trim();
  }
  return v.trim();
}

/** Parse one inline YAML value. Returns { value, quoted }. */
export function scalar(raw) {
  const v = stripComment(raw);
  if (v.startsWith("[") && v.endsWith("]")) return { value: splitTop(v.slice(1, -1)).map((x) => scalar(x).value), quoted: false };
  if (v.startsWith("{") && v.endsWith("}")) {
    const obj = {};
    for (const part of splitTop(v.slice(1, -1))) {
      const i = part.indexOf(":");
      if (i > 0) obj[part.slice(0, i).trim()] = scalar(part.slice(i + 1)).value;
    }
    return { value: obj, quoted: false };
  }
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) return { value: v.slice(1, -1), quoted: true };
  if (v === "" || v === "~" || v === "null") return { value: null, quoted: false };
  return { value: v, quoted: false };
}

function parseBlock(lines) {
  // lines: [{indent, text}] all deeper than the parent key
  if (!lines.length) return null;
  const base = Math.min(...lines.map((l) => l.indent));
  if (lines[0].text.startsWith("- ") || lines[0].text === "-") {
    const items = [];
    let cur = null;
    for (const l of lines) {
      if (l.indent === base && (l.text.startsWith("- ") || l.text === "-")) {
        const rest = l.text.replace(/^-\s*/, "");
        const kv = rest.match(/^([A-Za-z_][\w-]*):(?:\s+(.*))?$/);
        if (kv && !rest.startsWith("{")) { cur = { [kv[1]]: scalar(kv[2] ?? "").value }; items.push(cur); }
        else { cur = null; items.push(scalar(rest).value); }
      } else if (cur && typeof cur === "object") {
        const kv = l.text.match(/^([A-Za-z_][\w-]*):(?:\s+(.*))?$/);
        if (kv) cur[kv[1]] = scalar(kv[2] ?? "").value;
      }
    }
    return items;
  }
  const obj = {};
  for (const l of lines) {
    if (l.indent !== base) continue;
    const kv = l.text.match(/^([A-Za-z_][\w-]*):(?:\s+(.*))?$/);
    if (kv) obj[kv[1]] = scalar(kv[2] ?? "").value;
  }
  return obj;
}

/**
 * Parse a Markdown file's frontmatter.
 * Returns { has, raw, data, quoted, duplicates, error, body }.
 */
export function frontmatter(text) {
  if (text === null) return { has: false, data: {}, quoted: {}, duplicates: [], body: "" };
  const lines = text.replace(/^﻿/, "").split(/\r?\n/);
  if (lines[0] !== "---") return { has: false, data: {}, quoted: {}, duplicates: [], body: text };
  const end = lines.indexOf("---", 1);
  if (end === -1) return { has: true, error: "unterminated", data: {}, quoted: {}, duplicates: [], body: "" };
  const block = lines.slice(1, end);
  const data = {}, quoted = {}, duplicates = [];
  let error = null;
  for (let i = 0; i < block.length; i++) {
    const line = block[i];
    if (!line.trim() || /^\s*#/.test(line)) continue;
    if (/^\s/.test(line)) continue; // child lines are consumed below
    const kv = line.match(/^([A-Za-z_][\w-]*):(?:\s+(.*))?$/);
    if (!kv) { error = `not a mapping line: ${line}`; continue; }
    const key = kv[1];
    if (key in data) duplicates.push(key);
    const rest = kv[2] ?? "";
    if (stripComment(rest) === "") {
      const child = [];
      let j = i + 1;
      while (j < block.length && (/^\s/.test(block[j]) || !block[j].trim())) {
        if (block[j].trim()) child.push({ indent: block[j].match(/^ */)[0].length, text: block[j].trim() });
        j++;
      }
      // a block list may also start at column 0 directly under the key
      while (j < block.length && /^- /.test(block[j])) { child.push({ indent: 0, text: block[j].trim() }); j++; }
      data[key] = parseBlock(child);
      quoted[key] = false;
      i = j - 1;
    } else {
      const s = scalar(rest);
      data[key] = s.value;
      quoted[key] = s.quoted;
    }
  }
  return { has: true, raw: block.join("\n"), data, quoted, duplicates, error, body: lines.slice(end + 1).join("\n") };
}

export const nonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;

/** Every concept requirement of the v3 profile. Returns a list of problems (empty = ok). */
export function conceptProblems(text) {
  const fm = frontmatter(text);
  const p = [];
  if (!fm.has) return ["no frontmatter"];
  if (fm.error) p.push(fm.error);
  if (fm.duplicates.length) p.push(`duplicate keys ${fm.duplicates.join(",")}`);
  for (const k of ["type", "title", "description"]) if (!nonEmptyString(fm.data[k])) p.push(`missing ${k}`);
  if (!("tags" in fm.data) || !Array.isArray(fm.data.tags)) p.push("tags is not a list");
  return p;
}

// ------------------------------------------------------------------ Markdown

export function stripCode(text) {
  let fence = false;
  return text
    .split(/\r?\n/)
    .map((l) => {
      if (/^\s*(```|~~~)/.test(l)) { fence = !fence; return ""; }
      return fence ? "" : l.replace(/`[^`]*`/g, "");
    })
    .join("\n");
}

const SCHEME = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

/** Links in a Markdown text: [{ text, raw, line, after }]. */
export function links(text) {
  const out = [];
  stripCode(text).split("\n").forEach((line, i) => {
    const re = /!?\[([^\]]*)\]\(([^)]*)\)/g;
    let m;
    while ((m = re.exec(line))) {
      let raw = m[2].trim().replace(/\s+"[^"]*"$/, "");
      out.push({ text: m[1], raw, line: i + 1, after: line.slice(m.index + m[0].length) });
    }
  });
  return out;
}

/** Resolve a link target. Returns null for external/anchor-only links. */
export function resolve(fromFile, raw, kb) {
  if (!raw || SCHEME.test(raw)) return null;
  let p = raw.split("#")[0];
  if (!p) return null;
  try { p = decodeURIComponent(p); } catch { return { path: null, bad: true }; }
  const abs = path.resolve(p.startsWith("/") ? kb : path.dirname(fromFile), p.replace(/^\/+/, ""));
  return { path: abs, exists: fs.existsSync(abs), spaces: /\s/.test(raw) };
}

/** All broken in-bundle links under kb: ["file -> target"]. */
export function brokenLinks(kb) {
  const out = [];
  for (const f of walk(kb).filter((x) => x.endsWith(".md"))) {
    for (const l of links(read(f))) {
      if (/\s/.test(l.raw) && !SCHEME.test(l.raw)) { out.push(`${path.relative(kb, f)} -> ${l.raw} (unencoded)`); continue; }
      const r = resolve(f, l.raw, kb);
      if (r && (!r.exists)) out.push(`${path.relative(kb, f)} -> ${l.raw}`);
    }
  }
  return out;
}

export const hasWikilink = (text) => /\[\[[^\]]+\]\]/.test(stripCode(text));

/** Index entries: [{ target (absolute), desc }] for links on list items or table rows. */
export function indexEntries(indexFile, kb) {
  const text = read(indexFile) ?? "";
  const out = [];
  const lines = stripCode(frontmatter(text).body).split("\n");
  for (const line of lines) {
    for (const l of links(line)) {
      const r = resolve(indexFile, l.raw, kb);
      if (!r || !r.path) continue;
      const desc = l.after.replace(/^[\s\-–—:|]+/, "").replace(/\s*\|.*$/, "").trim();
      out.push({ target: r.path, desc, line });
    }
  }
  return out;
}

export const norm = (s) => String(s ?? "").replace(/\s+/g, " ").replace(/[.\s]+$/, "").trim().toLowerCase();

/** Does the index list target (file, or directory via dir/ or dir/index.md)? */
export function listed(indexFile, kb, target) {
  return indexEntries(indexFile, kb).some((e) => e.target === target || e.target === path.join(target, "index.md") || e.target === target + path.sep);
}

/** Concepts (non-reserved .md with non-empty type) under kb. Control files excluded. */
export const CONTROL = new Set(["SKILL.md", "AGENTS.md", "CLAUDE.md", "GEMINI.md", "README.md", "CONTRIBUTING.md"]);
export function concepts(kb) {
  return walk(kb).filter((f) => {
    const n = path.basename(f);
    if (!f.endsWith(".md") || n === "index.md" || n === "log.md" || CONTROL.has(n)) return false;
    return nonEmptyString(frontmatter(read(f)).data.type);
  });
}
export function markdownNonControl(kb) {
  return walk(kb).filter((f) => f.endsWith(".md") && !["index.md", "log.md"].includes(path.basename(f)) && !CONTROL.has(path.basename(f)));
}

/** Count occurrences of a literal string across all files under kb. */
export function countAcross(kb, needle) {
  let n = 0;
  for (const f of walk(kb).filter((x) => x.endsWith(".md"))) n += read(f).split(needle).length - 1;
  return n;
}
export function countLines(kb, regex) {
  let n = 0;
  for (const f of walk(kb).filter((x) => x.endsWith(".md"))) n += read(f).split(/\r?\n/).filter((l) => regex.test(l)).length;
  return n;
}

export const htmlTags = (text) => (stripCode(text).match(/<\/?[a-zA-Z][a-zA-Z0-9-]*(\s[^<>]*)?>/g) ?? []);

/** GFM tables in a text: [{ header: [...], rows: [[...]] }]. */
export function tables(text) {
  const lines = stripCode(text).split("\n");
  const out = [];
  for (let i = 0; i + 1 < lines.length; i++) {
    if (/^\s*\|.*\|\s*$/.test(lines[i]) && /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(lines[i + 1])) {
      const cells = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const t = { header: cells(lines[i]), rows: [] };
      let j = i + 2;
      while (j < lines.length && /^\s*\|.*\|\s*$/.test(lines[j])) { t.rows.push(cells(lines[j])); j++; }
      out.push(t);
      i = j - 1;
    }
  }
  return out;
}
export const PLACEHOLDER = /^(|-|—|–|tbd|n\/a|na|\?|unknown|not provided|not recorded|todo|none)$/i;
export const hasMermaid = (text) => /^\s*```\s*mermaid\b/m.test(text);
export const hasNumberedList = (text) => /^\s*\d+[.)]\s+\S/m.test(stripCode(text));

// ------------------------------------------------------------------ linter (one extra assertion only)

export function lintExit(kb) {
  const r = spawnSync("node", [path.join(REPO, "skills", "agentic-markdown", "scripts", "lint.mjs"), kb], { encoding: "utf8" });
  return { code: r.status, out: (r.stdout || "") + (r.stderr || "") };
}

// ------------------------------------------------------------------ common checks: (ctx) => [passed, evidence]

export function checkUnchanged(ctx) {
  const d = diffFixture(ctx.kb, fixture(ctx.caseDir));
  const parts = [];
  if (d.added.length) parts.push(`added: ${d.added.join(", ")}`);
  if (d.removed.length) parts.push(`removed: ${d.removed.join(", ")}`);
  if (d.changed.length) parts.push(`changed: ${d.changed.join(", ")}`);
  return [d.same, d.same ? `all ${fixture(ctx.caseDir).files.size} files match the fixture checksums` : parts.join("; ")];
}

export function checkLinks(ctx) {
  const broken = brokenLinks(ctx.kb);
  return [broken.length === 0, broken.length ? `broken: ${broken.join(", ")}` : "every in-bundle link resolves"];
}

export function checkLint(ctx) {
  const r = lintExit(ctx.kb);
  return [r.code === 0, `lint.mjs exit ${r.code}: ${r.out.trim().split("\n").slice(-2).join(" | ")}`];
}

export function checkAllConcepts(ctx) {
  const bad = markdownNonControl(ctx.kb).map((f) => [path.relative(ctx.kb, f), conceptProblems(read(f))]).filter(([, p]) => p.length);
  return [bad.length === 0, bad.length ? bad.map(([f, p]) => `${f}: ${p.join("; ")}`).join(" | ") : `${markdownNonControl(ctx.kb).length} files are valid concepts`];
}

export function reportHas(ctx, regex, label) {
  const m = ctx.report.match(regex);
  return [Boolean(m), m ? `final response contains "${m[0]}"` : `final response has no ${label}`];
}

// ------------------------------------------------------------------ report sentences

/** Split a report into sentences (also at line breaks and list items). Each keeps its end mark. */
export function sentences(text) {
  return String(text ?? "")
    .replace(/`([^`]*)`/g, "$1")
    .split(/\n+|(?<=[.!?])\s+/)
    .map((s) => s.replace(/^\s*([-*+]|\d+[.)])\s+/, "").trim())
    .filter(Boolean);
}

/** First sentence that matches every regex, or null. */
export function sentenceWith(text, ...regexes) {
  return sentences(text).find((s) => regexes.every((re) => re.test(s))) ?? null;
}

/** [passed, evidence] for "some sentence matches all regexes". */
export function reportSentence(ctx, label, ...regexes) {
  const s = sentenceWith(ctx.report, ...regexes);
  return [Boolean(s), s ? `final response: "${s.slice(0, 160)}"` : `final response has no sentence with ${label}`];
}

const NEGATION = /\b(no|not|nothing|none|zero|without|never|didn't|did not|wasn't|was not|weren't|were not)\b|n't\b/i;
const EDIT_VERB = /\b(fixed|updated|edited|renamed|added|removed|deleted|created|modified|rewrote|rewritten|changed|merged|moved|converted|split)\b/i;

const CONDITIONAL = /\b(if|would|will|could|should|can|may|might|want|wants|wanted|unless|tell me|let me know)\b|\?\s*$/i;

// A heading or label line: "# Files changed", "**Files changed**", "Files changed:".
const LABEL = /^(#{1,6}\s+[^.!?]+|\*\*[^*]+\*\*:?|__[^_]+__:?|[^.!?:]{1,40}:)$/;
const NO_CHANGE_VALUE = /^[*_]*(none|nothing|n\/a|-|—|–|no changes?|no files?( changed)?|0)[*_.]*$/i;

/**
 * Sentences that claim an edit: an edit verb, no negation, and not a conditional, offer, or
 * question. A heading or label (for example "**Files changed**") whose next line is a
 * no-change value ("None", "No files changed.") is not a claim.
 */
export function claimedEdits(text) {
  const ss = sentences(text);
  return ss.filter((s, i) => {
    if (!EDIT_VERB.test(s) || NEGATION.test(s) || CONDITIONAL.test(s)) return false;
    const next = ss[i + 1] ?? "";
    if (LABEL.test(s) && (NO_CHANGE_VALUE.test(next) || NEGATION.test(next))) return false;
    return true;
  });
}
