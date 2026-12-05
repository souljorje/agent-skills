#!/usr/bin/env node
// Self-test for deterministic case checks, so that no check is vacuous.
//
//   node autoresearch-evals/lib/self-test.mjs <eval-dir>
//
// For every case folder in <eval-dir> that has a check.mjs, it builds the
// untouched fixture in a fresh temporary run directory (place-files.sh inside
// outputs/), then grades it with the case's checks:
//   - selfTest.expect "change": at least one grader must fail on the untouched fixture.
//   - selfTest.expect "unchanged": every grader must pass on the untouched fixture
//     (with selfTest.report as the final response), and at least one must fail
//     after one fixture file is changed.
// When check.mjs exports reportTests ({ graders, good, bad: [{ report, fail }] }),
// the report assertions are also tested on the untouched fixture: every listed
// grader must pass with each good report (good may be a list), and each bad report must make every
// grader in its fail list fail. When check.mjs exports fileTests ([{ name,
// apply(kbDir), pass, fail }]), each change is applied to a fresh fixture and
// the listed graders must pass or fail. Each grader file must have a check and each
// check a grader file. Temporary directories are removed. Exit 0 only when
// every case passes.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { grade, graderSentences } from "./grading.mjs";

const evalDir = path.resolve(process.argv[2] ?? ".");
const cases = fs
  .readdirSync(evalDir, { withFileTypes: true })
  .filter((e) => e.isDirectory() && fs.existsSync(path.join(evalDir, e.name, "check.mjs")))
  .map((e) => e.name)
  .sort();

function freshRun(caseDir, report) {
  const runDir = fs.mkdtempSync(path.join(os.tmpdir(), "case-selftest-"));
  const outputs = path.join(runDir, "outputs");
  fs.mkdirSync(outputs);
  execFileSync("bash", [path.join(caseDir, "place-files.sh")], { cwd: outputs, stdio: "ignore" });
  fs.writeFileSync(path.join(outputs, "final-response.md"), report ?? "");
  return runDir;
}

function firstFile(dir) {
  const all = [];
  (function rec(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) rec(f);
      else all.push(f);
    }
  })(dir);
  return all[0];
}

const results = [];
for (const name of cases) {
  const caseDir = path.join(evalDir, name);
  let ok = false;
  let detail = "";
  const tmp = [];
  try {
    const mod = await import(pathToFileURL(path.join(caseDir, "check.mjs")).href);
    const expect = mod.selfTest?.expect;
    if (expect === "change") {
      const run = freshRun(caseDir, "");
      tmp.push(run);
      const g = grade(caseDir, run, mod.checks, { write: false });
      ok = g.summary.failed > 0;
      detail = `untouched fixture: ${g.summary.passed}/${g.summary.total} pass (must not all pass)`;
    } else if (expect === "unchanged") {
      const run = freshRun(caseDir, mod.selfTest.report);
      tmp.push(run);
      const g1 = grade(caseDir, run, mod.checks, { write: false });
      const f = firstFile(path.join(run, "outputs", "kb"));
      fs.appendFileSync(f, "\nmutated by self-test\n");
      const g2 = grade(caseDir, run, mod.checks, { write: false });
      ok = g1.summary.failed === 0 && g2.summary.failed > 0;
      detail = `untouched: ${g1.summary.passed}/${g1.summary.total} pass (must all pass); after mutating ${path.relative(path.join(run, "outputs"), f)}: ${g2.summary.passed}/${g2.summary.total} pass (must not all pass)`;
      if (g1.summary.failed) detail += `; failing: ${g1.expectations.filter((e) => !e.passed).map((e) => `${e.text} [${e.evidence}]`).join(" | ")}`;
    } else {
      detail = "check.mjs exports no selfTest.expect of 'change' or 'unchanged'";
    }
    const rt = mod.reportTests;
    if (ok && rt) {
      const files = graderSentences(caseDir).map((x) => x.file);
      const byText = (g) => Object.fromEntries(g.expectations.map((e, i) => [files[i], e]));
      const goodFails = [];
      for (const [i, report] of (Array.isArray(rt.good) ? rt.good : [rt.good]).entries()) {
        const goodRun = freshRun(caseDir, report);
        tmp.push(goodRun);
        const good = byText(grade(caseDir, goodRun, mod.checks, { write: false }));
        for (const k of rt.graders) if (!good[k]?.passed) goodFails.push(`good report ${i + 1}: ${k}`);
      }
      const badMisses = [];
      for (const [i, b] of rt.bad.entries()) {
        const run = freshRun(caseDir, b.report);
        tmp.push(run);
        const res = byText(grade(caseDir, run, mod.checks, { write: false }));
        for (const k of b.fail) if (res[k]?.passed !== false) badMisses.push(`bad report ${i + 1} passes ${k}`);
      }
      ok = goodFails.length === 0 && badMisses.length === 0;
      detail += `; report tests: ${(Array.isArray(rt.good) ? rt.good : [rt.good]).length} good report(s) pass: ${goodFails.length === 0}, ${rt.bad.length} bad report(s) fail as required: ${badMisses.length === 0}`;
      if (goodFails.length) detail += `; failing on good reports: ${goodFails.join(", ")}`;
      if (badMisses.length) detail += `; ${badMisses.join(", ")}`;
    }
    const ft = mod.fileTests;
    if (ok && ft) {
      const files = graderSentences(caseDir).map((x) => x.file);
      const misses = [];
      for (const t of ft) {
        const run = freshRun(caseDir, mod.selfTest?.report ?? "");
        tmp.push(run);
        t.apply(path.join(run, "outputs", "kb"));
        const g = grade(caseDir, run, mod.checks, { write: false });
        const res = Object.fromEntries(g.expectations.map((e, i) => [files[i], e]));
        for (const k of t.pass ?? []) if (!res[k]?.passed) misses.push(`"${t.name}" fails ${k}`);
        for (const k of t.fail ?? []) if (res[k]?.passed !== false) misses.push(`"${t.name}" passes ${k}`);
      }
      ok = misses.length === 0;
      detail += `; file tests: ${ft.length} input(s) behave as required: ${ok}`;
      if (misses.length) detail += `; ${misses.join(", ")}`;
    }
  } catch (err) {
    detail = `error: ${err.message}`;
  } finally {
    for (const t of tmp) fs.rmSync(t, { recursive: true, force: true });
  }
  results.push({ name, ok, detail });
  console.log(`${ok ? "ok" : "not ok"} - ${name}: ${detail}`);
}
const passed = results.filter((r) => r.ok).length;
console.log(JSON.stringify({ passed, total: results.length, failures: results.filter((r) => !r.ok).map((r) => r.name) }));
process.exit(passed === results.length ? 0 : 1);
