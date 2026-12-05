// Deterministic grading for skill-creator-format test cases.
//
// A case's check.mjs maps each grader file in graders/ to a check function and
// calls runCheck(import.meta.url, checks). Run it as:
//
//   node <case-dir>/check.mjs <run-dir>
//
// <run-dir> holds outputs/ (the files the run produced; outputs/final-response.md
// is the run's final message). The script writes <run-dir>/grading.json in the
// skill-creator shape (expectations[].text|passed|evidence, summary), prints one
// "ok - <text>" or "not ok - <text>" line per grader, then a JSON summary line,
// and exits 0 only when every grader passes. No dependencies, no network, no LLM.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** Grader sentences of a case, in file order: [{ file, text }]. */
export function graderSentences(caseDir) {
  const dir = path.join(caseDir, "graders");
  return fs
    .readdirSync(dir)
    .filter((f) => /^\d{2}-[a-z0-9-]+\.md$/.test(f))
    .sort()
    .map((file) => {
      const raw = fs.readFileSync(path.join(dir, file), "utf8");
      const m = raw.match(/^---\n[\s\S]*?\n---\n([\s\S]*)$/);
      if (!m) throw new Error(`${file}: missing the grader header block`);
      return { file: file.replace(/\.md$/, ""), text: m[1].trim() };
    });
}

/** Build the context every check receives. */
export function context(caseDir, runDir) {
  const outputs = path.join(runDir, "outputs");
  const reportFile = path.join(outputs, "final-response.md");
  return {
    caseDir,
    runDir,
    outputs,
    kb: path.join(outputs, "kb"),
    report: fs.existsSync(reportFile) ? fs.readFileSync(reportFile, "utf8") : "",
  };
}

/**
 * Grade one run. checks: { "<NN-grader-name>": (ctx) => [passed, evidence] }.
 * Every grader file needs a check and every check needs a grader file.
 */
export function grade(caseDir, runDir, checks, { write = true } = {}) {
  const sentences = graderSentences(caseDir);
  const names = new Set(sentences.map((s) => s.file));
  const orphan = Object.keys(checks).filter((k) => !names.has(k));
  if (orphan.length) throw new Error(`checks without a grader file: ${orphan.join(", ")}`);
  const ctx = context(caseDir, runDir);
  const expectations = sentences.map(({ file, text }) => {
    const fn = checks[file];
    if (!fn) throw new Error(`grader without a check: ${file}`);
    let passed = false;
    let evidence = "";
    try {
      const [p, e] = fn(ctx);
      passed = Boolean(p);
      evidence = String(e ?? "");
    } catch (err) {
      evidence = `check error: ${err.message}`;
    }
    return { text, passed, evidence: evidence || (passed ? "condition holds" : "condition does not hold") };
  });
  const passed = expectations.filter((e) => e.passed).length;
  const total = expectations.length;
  const grading = {
    expectations,
    summary: { passed, failed: total - passed, total, pass_rate: total ? Math.round((passed / total) * 100) / 100 : 0 },
  };
  if (write) fs.writeFileSync(path.join(runDir, "grading.json"), JSON.stringify(grading, null, 2) + "\n");
  return grading;
}

/** CLI entry point for a case's check.mjs. Does nothing when the module is imported. */
export function runCheck(moduleUrl, checks) {
  if (!process.argv[1] || pathToFileURL(path.resolve(process.argv[1])).href !== moduleUrl) return;
  const runDir = process.argv[2];
  if (!runDir || !fs.existsSync(path.join(runDir, "outputs"))) {
    console.error("Usage: node check.mjs <run-dir>   (<run-dir>/outputs/ must exist)");
    process.exit(2);
  }
  const caseDir = path.dirname(fileURLToPath(moduleUrl));
  const g = grade(caseDir, path.resolve(runDir), checks);
  for (const e of g.expectations) console.log(`${e.passed ? "ok" : "not ok"} - ${e.text}${e.passed ? "" : ` (${e.evidence})`}`);
  console.log(JSON.stringify({ passed: g.summary.passed, total: g.summary.total, failures: g.expectations.filter((e) => !e.passed).map((e) => e.text) }));
  process.exit(g.summary.failed ? 1 : 0);
}
