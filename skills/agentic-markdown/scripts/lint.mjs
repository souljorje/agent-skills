#!/usr/bin/env node
/**
 * agentic-markdown linter: structural validation for an OKF v0.3 knowledge bundle.
 *
 * No dependencies, location-agnostic: run it from anywhere and pass the bundle
 * root. It mechanizes the structural half of the validation checklist; meaning
 * (duplicated facts, contradictions, stale claims) still needs a human or agent read.
 *
 * Usage:
 *   node lint.mjs [bundle-root]
 *   node lint.mjs --help
 *
 *   bundle-root   Top directory of the bundle (default: current directory).
 *                 A path to the root index.md is also accepted.
 *
 * Exit code: 0 = no errors (warnings allowed), 1 = errors found, 2 = bad usage.
 *
 * Checks (error unless marked warn):
 *   frontmatter     a block that starts with `---` ends at the next `---` line and
 *                   parses as a YAML mapping with no duplicate keys
 *   concept         every concept (a non-reserved .md file whose frontmatter has a
 *                   non-empty `type`) has non-empty string `type`, `title`,
 *                   `description`, and a `tags` key whose value is a list (may be
 *                   empty); `sources` entries are
 *                   mappings with `resource`; top `#` heading matches `title` (warn)
 *   not-a-concept   (warn) a .md file without `type` that is not reserved and not a
 *                   control file
 *   reserved        `index.md` and `log.md` are never concepts: no frontmatter in any
 *                   `log.md` or subdirectory `index.md`; root `okf_version` is a
 *                   quoted string; `log.md` date headings use YYYY-MM-DD, newest first
 *   index           every directory that holds concepts (directly or below) has an
 *                   `index.md` with a `#` title and one entry for each concept, asset,
 *                   and subdirectory; concept list entries carry the concept's
 *                   `description` (warn)
 *   link            every in-bundle link target exists (relative to the file, or from
 *                   the bundle root when it starts with `/`); targets are
 *                   percent-encoded; no [[wikilinks]]; `#fragment` exists (warn);
 *                   links that leave the bundle root (warn)
 *
 * Control files (SKILL.md, AGENTS.md, CLAUDE.md, GEMINI.md, README.md, ...) and
 * paths that start with `.` are exempt from every check.
 */
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);

if (args.includes("--help") || args.includes("-h")) {
  console.log(
    [
      "agentic-markdown linter (OKF v0.3 bundles)",
      "",
      "Usage: node lint.mjs [bundle-root]",
      "",
      "  bundle-root   top directory of the bundle (default: .); a path to its index.md also works",
      "  -h, --help    show this help",
      "",
      "Exits 1 if any error is found, 0 otherwise. Checks: frontmatter, concept fields,",
      "reserved files (index.md, log.md), index coverage, links. Control files are exempt.",
    ].join("\n"),
  );
  process.exit(0);
}

const positional = args.filter((arg) => !arg.startsWith("-"));
const unknownFlags = args.filter((arg) => arg.startsWith("-"));
if (unknownFlags.length || positional.length > 1) {
  console.error(`Unknown arguments: ${[...unknownFlags, ...positional.slice(1)].join(" ")}. Run with --help.`);
  process.exit(2);
}

let root = path.resolve(process.cwd(), positional[0] ?? ".");
if (fs.existsSync(root) && fs.statSync(root).isFile()) root = path.dirname(root);
if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
  console.error(`Bundle root does not exist: ${positional[0] ?? "."}`);
  process.exit(2);
}

const CONTROL_FILES = new Set([
  "SKILL.md",
  "AGENTS.md",
  "CLAUDE.md",
  "GEMINI.md",
  "CURSOR.md",
  "README.md",
  "CONTRIBUTING.md",
  "CHANGELOG.md",
  "LICENSE.md",
]);
const SKIP_DIRS = new Set(["node_modules"]);
const SCHEME = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

const issues = [];
const addIssue = (severity, rule, file, line, message) => issues.push({ severity, rule, file, line, message });
const rel = (file) => path.relative(root, file) || ".";

// ---------------------------------------------------------------- YAML subset

class YamlError extends Error {
  constructor(message, line) {
    super(message);
    this.line = line;
  }
}
class YamlUnsupported extends Error {}

function stripComment(text) {
  let quote = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (quote === '"' && c === "\\") i++;
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      if (i === 0 || /[\s\[{,:]/.test(text[i - 1])) quote = c;
    } else if (c === "#" && (i === 0 || /\s/.test(text[i - 1]))) {
      return text.slice(0, i).trimEnd();
    }
  }
  return text.trimEnd();
}

function resolvePlain(s) {
  if (s === "" || s === "~" || s === "null" || s === "Null" || s === "NULL") return null;
  if (/^(true|True|TRUE)$/.test(s)) return true;
  if (/^(false|False|FALSE)$/.test(s)) return false;
  if (/^[-+]?(0|[1-9][0-9]*)$/.test(s) || /^0x[0-9a-fA-F]+$/.test(s) || /^0o[0-7]+$/.test(s)) return Number(s);
  if (/^[-+]?(\.[0-9]+|[0-9]+(\.[0-9]*)?)([eE][-+]?[0-9]+)?$/.test(s)) return Number(s);
  if (/^[-+]?\.(inf|Inf|INF)$/.test(s) || /^\.(nan|NaN|NAN)$/.test(s)) return Number.NaN;
  return s;
}

// Flow parser for one inline value: [..], {..}, quoted scalar, or plain scalar.
function parseFlow(src, lineNo) {
  let i = 0;
  const ws = () => {
    while (i < src.length && /\s/.test(src[i])) i++;
  };
  const value = (inFlow) => {
    ws();
    const c = src[i];
    if (c === "[") {
      i++;
      const arr = [];
      ws();
      if (src[i] === "]") {
        i++;
        return arr;
      }
      for (;;) {
        arr.push(value(true));
        ws();
        if (src[i] === ",") {
          i++;
          ws();
          if (src[i] === "]") {
            i++;
            return arr;
          }
          continue;
        }
        if (src[i] === "]") {
          i++;
          return arr;
        }
        throw new YamlError("unterminated flow sequence", lineNo);
      }
    }
    if (c === "{") {
      i++;
      const obj = {};
      const seen = new Set();
      ws();
      if (src[i] === "}") {
        i++;
        return obj;
      }
      for (;;) {
        ws();
        const key = keyToken();
        ws();
        if (src[i] !== ":") throw new YamlError("expected ':' in flow mapping", lineNo);
        i++;
        if (seen.has(key)) throw new YamlError(`duplicate key: ${key}`, lineNo);
        seen.add(key);
        ws();
        obj[key] = src[i] === "," || src[i] === "}" ? null : value(true);
        ws();
        if (src[i] === ",") {
          i++;
          ws();
          if (src[i] === "}") {
            i++;
            return obj;
          }
          continue;
        }
        if (src[i] === "}") {
          i++;
          return obj;
        }
        throw new YamlError("unterminated flow mapping", lineNo);
      }
    }
    if (c === '"' || c === "'") return quoted();
    if (c === "&" || c === "*" || c === "!") throw new YamlUnsupported("anchors, aliases, and tags");
    const start = i;
    while (i < src.length) {
      if (inFlow && /[,\]}]/.test(src[i])) break;
      if (inFlow && src[i] === ":" && (i + 1 >= src.length || /[\s,\]}]/.test(src[i + 1]))) break;
      i++;
    }
    return resolvePlain(src.slice(start, i).trim());
  };
  const quoted = () => {
    const q = src[i++];
    let out = "";
    while (i < src.length) {
      const c = src[i++];
      if (q === "'" && c === "'") {
        if (src[i] === "'") {
          out += "'";
          i++;
          continue;
        }
        return out;
      }
      if (q === '"' && c === "\\") {
        const e = src[i++];
        out += { n: "\n", t: "\t", '"': '"', "\\": "\\", "/": "/", r: "\r", "0": "\0" }[e] ?? e;
        continue;
      }
      if (q === '"' && c === '"') return out;
      out += c;
    }
    throw new YamlError("unterminated quoted string", lineNo);
  };
  const keyToken = () => {
    if (src[i] === '"' || src[i] === "'") return quoted();
    const start = i;
    while (i < src.length && !(src[i] === ":" && (i + 1 >= src.length || /[\s,}]/.test(src[i + 1]))) && !/[,}]/.test(src[i])) i++;
    return src.slice(start, i).trim();
  };
  const v = value(false);
  ws();
  if (i < src.length) throw new YamlError(`unexpected text after value: ${src.slice(i)}`, lineNo);
  return v;
}

const KEY_RE = /^("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^\s#'"{}\[\],&*!|>%@`-][^:]*?|-[^\s:][^:]*?)\s*:(?:\s+(.*))?$/;

function parseYaml(text, firstLine) {
  const lines = [];
  text.split(/\r?\n/).forEach((raw, idx) => {
    const lineNo = firstLine + idx;
    if (/^[ \t]*\t/.test(raw) && raw.trim()) throw new YamlError("tab used for indentation", lineNo);
    const body = stripComment(raw);
    if (!body.trim()) {
      lines.push({ blank: true, raw, lineNo });
      return;
    }
    const indent = body.match(/^ */)[0].length;
    lines.push({ indent, text: body.slice(indent), raw, lineNo });
  });
  let pos = 0;
  const skipBlank = () => {
    while (pos < lines.length && lines[pos].blank) pos++;
  };

  const unquoteKey = (k) => {
    if (k.startsWith('"')) return parseFlow(k, 0);
    if (k.startsWith("'")) return k.slice(1, -1).replace(/''/g, "'");
    return k;
  };

  function blockScalar(parentIndent) {
    const parts = [];
    while (pos < lines.length && (lines[pos].blank || lines[pos].indent > parentIndent)) {
      parts.push(lines[pos].blank ? "" : lines[pos].raw.trim());
      pos++;
    }
    return parts.join("\n");
  }

  function inlineValue(rest, indent, lineNo) {
    if (/^[|>][-+0-9]*$/.test(rest)) return blockScalar(indent);
    if (/^[&*!]/.test(rest)) throw new YamlUnsupported("anchors, aliases, and tags");
    let src = rest;
    // Plain or flow values may continue on more-indented lines.
    while (pos < lines.length && !lines[pos].blank && lines[pos].indent > indent) {
      src += " " + lines[pos].text;
      pos++;
    }
    return parseFlow(src, lineNo);
  }

  function parseNode(indent) {
    skipBlank();
    if (pos >= lines.length) return null;
    const line = lines[pos];
    if (line.indent < indent) return null;
    if (/^-( |$)/.test(line.text)) return parseSeq(line.indent);
    if (KEY_RE.test(line.text)) return parseMap(line.indent);
    pos++;
    return inlineValue(line.text, line.indent - 1, line.lineNo);
  }

  function valueAfterKey(rest, indent, lineNo) {
    if (rest === undefined || rest === "") {
      skipBlank();
      if (pos >= lines.length) return null;
      const next = lines[pos];
      if (next.indent > indent) return parseNode(next.indent);
      if (next.indent === indent && /^-( |$)/.test(next.text)) return parseSeq(indent);
      return null;
    }
    return inlineValue(rest, indent, lineNo);
  }

  function parseMap(indent) {
    const obj = {};
    const seen = new Set();
    for (;;) {
      skipBlank();
      if (pos >= lines.length) break;
      const line = lines[pos];
      if (line.indent < indent) break;
      if (line.indent > indent) throw new YamlError("unexpected indentation", line.lineNo);
      if (/^-( |$)/.test(line.text)) break;
      const m = line.text.match(KEY_RE);
      if (!m) throw new YamlError(`expected 'key: value', found: ${line.text}`, line.lineNo);
      const key = String(unquoteKey(m[1].trim()));
      if (seen.has(key)) throw new YamlError(`duplicate key: ${key}`, line.lineNo);
      seen.add(key);
      pos++;
      obj[key] = valueAfterKey(m[2], indent, line.lineNo);
    }
    return obj;
  }

  function parseSeq(indent) {
    const arr = [];
    for (;;) {
      skipBlank();
      if (pos >= lines.length) break;
      const line = lines[pos];
      if (line.indent !== indent || !/^-( |$)/.test(line.text)) {
        if (line.indent > indent) throw new YamlError("unexpected indentation", line.lineNo);
        break;
      }
      const rest = line.text.replace(/^-\s*/, "");
      const offset = line.text.length - rest.length;
      if (!rest) {
        pos++;
        arr.push(valueAfterKey("", indent, line.lineNo));
      } else if (KEY_RE.test(rest) && !/^[\[{"']/.test(rest)) {
        lines[pos] = { indent: indent + offset, text: rest, raw: line.raw, lineNo: line.lineNo };
        arr.push(parseMap(indent + offset));
      } else if (/^-( |$)/.test(rest)) {
        lines[pos] = { indent: indent + offset, text: rest, raw: line.raw, lineNo: line.lineNo };
        arr.push(parseSeq(indent + offset));
      } else {
        pos++;
        arr.push(inlineValue(rest, indent, line.lineNo));
      }
    }
    return arr;
  }

  skipBlank();
  if (pos >= lines.length) return {};
  const first = lines[pos];
  if (first.indent !== 0) throw new YamlError("frontmatter must start at column 0", first.lineNo);
  const result = parseNode(0);
  skipBlank();
  if (pos < lines.length) throw new YamlError(`unexpected content: ${lines[pos].text}`, lines[pos].lineNo);
  return result;
}

// ---------------------------------------------------------------- Markdown

function splitFrontmatter(text) {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/);
  if (lines[0] !== "---") return { present: false, body: text, bodyStart: 1 };
  for (let i = 1; i < lines.length; i++) {
    if (lines[i] === "---") {
      return { present: true, yaml: lines.slice(1, i).join("\n"), body: lines.slice(i + 1).join("\n"), bodyStart: i + 2 };
    }
  }
  return { present: true, unterminated: true, body: "", bodyStart: lines.length + 1 };
}

function maskCode(body) {
  let fence = false;
  return body.split(/\r?\n/).map((line) => {
    if (/^\s*(```|~~~)/.test(line)) {
      fence = !fence;
      return "";
    }
    return fence ? "" : line.replace(/(`+)(?:(?!\1).)*\1/g, (m) => " ".repeat(m.length));
  });
}

function slugify(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-");
}

function anchorsOf(body) {
  const anchors = new Set();
  const counts = new Map();
  for (const line of maskCode(body)) {
    const m = line.match(/^#{1,6}\s+(.+?)\s*#*\s*$/);
    if (!m) continue;
    const base = slugify(m[1]);
    const n = counts.get(base) ?? 0;
    counts.set(base, n + 1);
    anchors.add(n ? `${base}-${n}` : base);
  }
  return anchors;
}

// Returns [{target, raw, after, line}] for inline links and images.
function linksOf(lines, bodyStart) {
  const out = [];
  lines.forEach((line, idx) => {
    const re = /!?\[((?:[^\[\]]|\[[^\]]*\])*)\]\(([^)]*)\)/g;
    let m;
    while ((m = re.exec(line))) {
      let raw = m[2].trim();
      if (raw.startsWith("<") && raw.includes(">")) raw = raw.slice(1, raw.indexOf(">"));
      else raw = raw.replace(/\s+"[^"]*"$|\s+'[^']*'$/, "");
      out.push({ raw, line: bodyStart + idx, after: line.slice(m.index + m[0].length) });
    }
  });
  return out;
}

const isEmpty = (v) => v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0);

// ---------------------------------------------------------------- scan

const files = [];
const dirs = [];
(function walk(dir) {
  dirs.push(dir);
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name.startsWith(".") || SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile()) files.push(full);
  }
})(root);

const docs = new Map(); // file -> {fm, body, bodyStart, kind}
const concepts = new Set();
const rootIndex = path.join(root, "index.md");

for (const file of files.filter((f) => f.endsWith(".md"))) {
  const name = path.basename(file);
  if (CONTROL_FILES.has(name)) continue;
  const text = fs.readFileSync(file, "utf8");
  const split = splitFrontmatter(text);
  const doc = { body: split.body, bodyStart: split.bodyStart, fm: null };
  docs.set(file, doc);
  const reserved = name === "index.md" || name === "log.md";

  if (split.unterminated) {
    addIssue("error", "frontmatter", file, 1, "Frontmatter starts with `---` but has no closing `---` line.");
    continue;
  }
  if (split.present) {
    try {
      const value = parseYaml(split.yaml, 2);
      if (value === null || typeof value !== "object" || Array.isArray(value)) {
        addIssue("error", "frontmatter", file, 1, "Frontmatter is not a YAML mapping.");
        continue;
      }
      doc.fm = value;
    } catch (error) {
      if (error instanceof YamlUnsupported) {
        addIssue("warn", "frontmatter", file, 1, `Frontmatter uses YAML ${error.message}; the linter cannot check it. Check it by hand.`);
        doc.unsupported = true;
      } else {
        addIssue("error", "frontmatter", file, error.line ?? 1, `Frontmatter does not parse as YAML: ${error.message}.`);
      }
      continue;
    }
  }

  if (reserved) {
    if (split.present && file !== rootIndex) {
      addIssue(
        "error",
        "reserved",
        file,
        1,
        name === "log.md"
          ? "`log.md` is a reserved name and must not have frontmatter. If this file is a concept, rename it."
          : "A subdirectory `index.md` must not have frontmatter. `index.md` is never a concept.",
      );
    }
    if (file === rootIndex && doc.fm && "okf_version" in doc.fm && typeof doc.fm.okf_version !== "string") {
      addIssue("error", "reserved", file, 1, '`okf_version` must be a quoted string, for example `okf_version: "0.3"`.');
    }
    if (name === "log.md") {
      let previous = null;
      maskCode(split.body).forEach((line, idx) => {
        const m = line.match(/^##\s+(.+?)\s*$/);
        if (!m) return;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(m[1])) {
          addIssue("error", "reserved", file, split.bodyStart + idx, `\`log.md\` date heading must be YYYY-MM-DD, found "${m[1]}".`);
          return;
        }
        if (previous && m[1] > previous) {
          addIssue("error", "reserved", file, split.bodyStart + idx, `\`log.md\` dates must be newest first: ${m[1]} comes after ${previous}.`);
        }
        previous = m[1];
      });
    }
    continue;
  }

  if (!doc.fm || isEmpty(doc.fm.type)) {
    addIssue("warn", "not-a-concept", file, 1, "Markdown file without `type` is not a concept. Add frontmatter if it holds knowledge.");
    continue;
  }

  concepts.add(file);
  const fm = doc.fm;
  for (const key of ["type", "title", "description"]) {
    if (isEmpty(fm[key]) || typeof fm[key] !== "string") {
      addIssue("error", "concept", file, 1, `Concept needs a non-empty string \`${key}\`.`);
    }
  }
  if (!Array.isArray(fm.tags)) {
    addIssue("error", "concept", file, 1, "Concept needs a `tags` key whose value is a list (`tags: []` is valid).");
  }
  if (fm.sources !== undefined && fm.sources !== null) {
    const list = Array.isArray(fm.sources) ? fm.sources : [fm.sources];
    list.forEach((entry, i) => {
      if (entry === null || typeof entry !== "object" || Array.isArray(entry) || isEmpty(entry.resource)) {
        addIssue("error", "concept", file, 1, `\`sources[${i}]\` must be a mapping with \`resource\`.`);
      }
    });
  }
  const heading = maskCode(split.body).find((l) => l.trim());
  const h = heading?.match(/^#\s+(.+?)\s*#*\s*$/);
  if (h && typeof fm.title === "string" && h[1].replace(/[`*_~]/g, "").trim() !== fm.title.replace(/[`*_~]/g, "").trim()) {
    addIssue("warn", "concept", file, split.bodyStart, `Top heading "${h[1]}" does not match title "${fm.title}".`);
  }
}

// links
const anchorCache = new Map();
for (const [file, doc] of docs) {
  if (doc.unsupported && !doc.body) continue;
  const lines = maskCode(doc.body);
  lines.forEach((line, idx) => {
    if (/\[\[[^\]]+\]\]/.test(line)) {
      addIssue("error", "link", file, doc.bodyStart + idx, "Wikilinks are not links in OKF. Use `[text](target)`.");
    }
  });
  for (const link of linksOf(lines, doc.bodyStart)) {
    const { raw } = link;
    if (!raw || SCHEME.test(raw) || raw.startsWith("#") && !raw.slice(1)) continue;
    if (/\s/.test(raw)) {
      addIssue("error", "link", file, link.line, `Link target is not percent-encoded: "${raw}". Use %20 for spaces.`);
      continue;
    }
    const hash = raw.indexOf("#");
    let target = hash === -1 ? raw : raw.slice(0, hash);
    const fragment = hash === -1 ? "" : raw.slice(hash + 1);
    try {
      target = decodeURIComponent(target);
    } catch {
      addIssue("error", "link", file, link.line, `Link target has invalid percent-encoding: "${raw}".`);
      continue;
    }
    const dest = !target ? file : path.resolve(target.startsWith("/") ? root : path.dirname(file), target.replace(/^\/+/, ""));
    if (dest !== root && !dest.startsWith(root + path.sep)) {
      addIssue("warn", "link", file, link.line, `Link leaves the bundle root: "${raw}".`);
      continue;
    }
    if (!fs.existsSync(dest)) {
      addIssue("error", "link", file, link.line, `Broken link: "${raw}".`);
      continue;
    }
    if (fragment && dest.endsWith(".md") && fs.statSync(dest).isFile()) {
      if (!anchorCache.has(dest)) anchorCache.set(dest, anchorsOf(splitFrontmatter(fs.readFileSync(dest, "utf8")).body));
      if (!anchorCache.get(dest).has(slugify(decodeURIComponent(fragment)))) {
        addIssue("warn", "link", file, link.line, `Heading "#${fragment}" not found in ${rel(dest)}.`);
      }
    }
  }
}

// index coverage
const holdsConcepts = (dir) => [...concepts].some((c) => c.startsWith(dir + path.sep));
for (const dir of dirs) {
  if (!holdsConcepts(dir)) continue;
  const index = path.join(dir, "index.md");
  if (!fs.existsSync(index)) {
    addIssue("error", "index", dir, 0, "Directory holds concepts but has no `index.md`.");
    continue;
  }
  const doc = docs.get(index);
  const lines = maskCode(doc.body);
  if (!lines.some((l) => /^#\s+\S/.test(l))) addIssue("error", "index", index, doc.bodyStart, "`index.md` needs a `#` title.");
  const listed = new Set();
  for (const link of linksOf(lines, doc.bodyStart)) {
    if (!link.raw || SCHEME.test(link.raw)) continue;
    let target = link.raw.split("#")[0];
    try {
      target = decodeURIComponent(target);
    } catch {
      continue;
    }
    if (!target) continue;
    const dest = path.resolve(target.startsWith("/") ? root : dir, target.replace(/^\/+/, ""));
    listed.add(dest);
    if (path.basename(dest) === "index.md") listed.add(path.dirname(dest));
    if (concepts.has(dest) && path.dirname(dest) === dir) {
      const lineText = lines[link.line - doc.bodyStart] ?? "";
      const isListItem = /^\s*([-*+]|\d+[.)])\s/.test(lineText);
      const described = link.after.replace(/^[\s\-–—:|]+/, "").trim();
      const wanted = docs.get(dest)?.fm?.description;
      const norm = (t) => String(t).replace(/\s+/g, " ").replace(/[.\s]+$/, "").trim().toLowerCase();
      if (isListItem && !described) {
        addIssue("warn", "index", index, link.line, `Entry for ${rel(dest)} has no description.`);
      } else if (isListItem && typeof wanted === "string" && norm(described) !== norm(wanted)) {
        addIssue("warn", "index", index, link.line, `Entry description for ${rel(dest)} differs from its frontmatter \`description\`.`);
      }
    }
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    let needed = false;
    if (entry.isDirectory()) {
      needed = holdsConcepts(full) || files.some((f) => f.startsWith(full + path.sep) && !f.endsWith(".md"));
    } else if (entry.isFile()) {
      needed = concepts.has(full) || !entry.name.endsWith(".md");
    }
    if (needed && !listed.has(full)) {
      addIssue("error", "index", index, doc.bodyStart, `No entry for ${rel(full)}${entry.isDirectory() ? "/" : ""}.`);
    }
  }
}

// ---------------------------------------------------------------- report

const order = { frontmatter: 0, reserved: 1, concept: 2, link: 3, index: 4, "not-a-concept": 5 };
issues.sort(
  (a, b) =>
    (a.severity === b.severity ? 0 : a.severity === "error" ? -1 : 1) ||
    order[a.rule] - order[b.rule] ||
    rel(a.file).localeCompare(rel(b.file)) ||
    a.line - b.line,
);
for (const issue of issues) {
  console.log(`${issue.severity.toUpperCase().padEnd(5)} ${issue.rule.padEnd(13)} ${rel(issue.file)}:${issue.line} ${issue.message}`);
}
const errors = issues.filter((i) => i.severity === "error").length;
const warnings = issues.length - errors;
console.log(issues.length ? `\n${concepts.size} concept(s), ${errors} error(s), ${warnings} warning(s)` : `${concepts.size} concept(s). No issues found.`);
process.exit(errors ? 1 : 0);
