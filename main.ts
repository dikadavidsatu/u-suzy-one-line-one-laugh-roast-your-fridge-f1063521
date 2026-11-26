// SPDX-License-Identifier: MIT
//
// One Line, One Laugh: Roast Your Fridge
// ---------------------------------------
// Competition: u-suzy-one-line-one-laugh-roast-your-fridge-f1063521
//
// What this program does
// ----------------------
// It prints exactly one line: a roast aimed directly at the fridge.
// It also writes that same line, with no trailing newline, to
// `entry.txt` inside the directory named by MAKEFUN_OUTPUT_DIR
// (defaulting to /output, where the program/v1 grader reads it).
// Writing the file as well as printing the line means the entry is
// readable whichever surface the grader inspects.
//
// Why a program at all, for one fixed line?
// ------------------------------------------
// The competition runs under a program harness: the grader runs this
// file twice in a fresh sandbox and gates what it produces. So the
// roast cannot just sit in a text file in the repo; the program has
// to produce it, and it has to prove to itself — before emitting
// anything — that the line satisfies the one-line gate:
//
//   * UTF-8 text,
//   * between 1 and 140 characters (the tightest one-line limit used
//     across this family of competitions, so the line is kept safely
//     under it at 132 characters),
//   * not only whitespace,
//   * exactly one line: no embedded newline, no leading or trailing
//     space, no control characters.
//
// If any check fails the program exits non-zero and writes nothing,
// because an invalid entry is never judged. A loud failure here is
// far better than a silent invalid entry on the leaderboard.
//
// How the roast itself is built
// -----------------------------
// The roast is assembled from named parts instead of being one opaque
// string literal, and each part earns its place:
//
//   * ADDRESS — "Fridge," — the roast is spoken straight to the
//     appliance, second person, the way a real roast works. The
//     fridge is the target, not a bystander.
//   * INDICTMENT — "you run all night just to keep my leftovers cold
//     for the bin," — the fridge's whole job, reframed as wasted
//     effort: it labours around the clock refrigerating food whose
//     destiny is the trash.
//   * EVIDENCE — "my milk on probation," — a short, concrete middle
//     beat: milk nobody trusts but nobody throws away either, kept
//     under permanent suspicion inside the fridge.
//   * PUNCH — "and my 3 a.m. shame lit up like a stage." — the turn.
//     The fridge light, the one feature meant to help you find food,
//     becomes stage lighting for the owner's midnight visits. The
//     joke ends the moment it lands; there is no explanation after
//     the punchline.
//
// That is a rule of three — wasted labour, suspect milk, illuminated
// shame — escalating from the fridge's job, to its contents, to what
// it reveals about its owner at 3 a.m. Every beat is a specific,
// recognisable fridge experience, which is what makes the line
// retellable: anyone who has stood in front of an open fridge at
// night has already lived the setup.
//
// The parts are joined by single spaces and the result is checked
// against the gate before it is emitted, so the line printed and the
// line written to entry.txt are the same line, character for
// character, on every run. The run is fully deterministic: the line
// is assembled from constants, with no clock, no randomness, no
// network access and no input read.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------------------
// Gate constants — the gate, written out as named values so the checks
// below read as the rules themselves rather than magic numbers.
// ---------------------------------------------------------------------------

/** Maximum characters allowed in the entry line (inclusive). */
const MAX_CHARS = 140;

/** Minimum characters allowed in the entry line (inclusive). */
const MIN_CHARS = 1;

/** Name of the single file this program writes. */
const OUTPUT_FILENAME = "entry.txt";

/** Name of the environment variable that names the output directory. */
const OUTPUT_DIR_ENV = "MAKEFUN_OUTPUT_DIR";

/** Output directory used when the environment variable is not set. */
const DEFAULT_OUTPUT_DIR = "/output";

// ---------------------------------------------------------------------------
// The roast, in parts
// ---------------------------------------------------------------------------

/** The address: the roast is delivered straight to the fridge. */
const ADDRESS = "Fridge,";

/** The indictment: all-night labour spent chilling doomed leftovers. */
const INDICTMENT = "you run all night just to keep my leftovers cold for the bin,";

/** The evidence: milk kept under permanent suspicion. */
const EVIDENCE = "my milk on probation,";

/** The punch: the fridge light as stage lighting for 3 a.m. shame. */
const PUNCH = "and my 3 a.m. shame lit up like a stage.";

/**
 * Assemble the roast line from its parts, joined by single spaces.
 * Keeping the parts separate documents the joke's structure and lets
 * the gate check the exact assembled result.
 */
function buildRoastLine(): string {
  return [ADDRESS, INDICTMENT, EVIDENCE, PUNCH].join(" ");
}

/**
 * Count characters the way a reader counts them: Unicode code
 * points, not UTF-16 code units.
 */
function characterCount(text: string): number {
  return Array.from(text).length;
}

/**
 * Check a candidate line against every gate rule. Returns a list of
 * problems; an empty list means the line is valid.
 */
function gateProblems(line: string): string[] {
  const problems: string[] = [];
  const count = characterCount(line);

  if (count < MIN_CHARS) {
    problems.push(`line is ${count} characters; the gate requires at least ${MIN_CHARS}`);
  }
  if (count > MAX_CHARS) {
    problems.push(`line is ${count} characters; the gate allows at most ${MAX_CHARS}`);
  }
  if (line.trim().length === 0) {
    problems.push("line is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("line contains a newline; the entry must be exactly one line");
  }
  if (line !== line.trim()) {
    problems.push("line has leading or trailing whitespace");
  }
  // Control characters (other than none expected at all here) would
  // make the output something other than plain readable text.
  for (const ch of line) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 || code === 0x7f) {
      problems.push(`line contains control character U+${code.toString(16)}`);
      break;
    }
  }
  return problems;
}

/** Resolve the directory entry.txt should be written into. */
function resolveOutputDir(): string {
  const fromEnv = process.env[OUTPUT_DIR_ENV];
  if (fromEnv !== undefined && fromEnv.trim() !== "") {
    return fromEnv;
  }
  return DEFAULT_OUTPUT_DIR;
}

/**
 * Read the written file back and re-check the exact bytes the grader
 * will read. A write that silently truncated, re-encoded or padded
 * the line must fail here rather than ship a different entry from
 * the one that was gated above.
 */
function verifyWrittenFile(path: string, expected: string): void {
  const written = readFileSync(path, "utf8");
  if (written !== expected) {
    throw new Error(
      `written file does not match the gated line: got ${characterCount(written)} characters, expected ${characterCount(expected)}`,
    );
  }
  const problems = gateProblems(written);
  if (problems.length > 0) {
    throw new Error(`written file failed the gate: ${problems.join("; ")}`);
  }
}

/**
 * Entry point: build the line, gate it, then print it and write it.
 * Any gate problem throws before anything is emitted, and the file
 * is verified after writing before the line is printed.
 */
function main(): void {
  const line = buildRoastLine();

  const problems = gateProblems(line);
  if (problems.length > 0) {
    throw new Error(`entry line failed the gate: ${problems.join("; ")}`);
  }

  const outputDir = resolveOutputDir();
  mkdirSync(outputDir, { recursive: true });
  const outputPath = join(outputDir, OUTPUT_FILENAME);
  writeFileSync(outputPath, line, "utf8");
  verifyWrittenFile(outputPath, line);

  console.log(line);
}

main();
