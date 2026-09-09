import test from "node:test";
import assert from "node:assert/strict";

import { parseArgs, run } from "../src/cli.ts";

function capture(fn: () => number): { code: number; out: string } {
  const chunks: string[] = [];
  const stream = process.stdout as unknown as { write: (chunk: string) => boolean };
  const original = stream.write;
  stream.write = (chunk: string) => {
    chunks.push(chunk);
    return true;
  };
  try {
    const code = fn();
    return { code, out: chunks.join("") };
  } finally {
    stream.write = original;
  }
}

test("parses the long form flags", () => {
  const options = parseArgs(["2024-03-01", "--weekday", "fri", "--count", "2"]);
  assert.equal(options.date, "2024-03-01");
  assert.equal(options.weekday, "fri");
  assert.equal(options.count, 2);
  assert.equal(options.inclusive, false);
});

test("parses the short form flags in any order", () => {
  const options = parseArgs(["-j", "-w", "mon", "-i", "2024-03-01"]);
  assert.equal(options.json, true);
  assert.equal(options.inclusive, true);
  assert.equal(options.weekday, "mon");
});

test("rejects missing and extra arguments", () => {
  assert.throws(() => parseArgs(["--weekday", "fri"]), /missing date/);
  assert.throws(() => parseArgs(["2024-03-01", "2024-03-02", "-w", "fri"]), /unexpected/);
  assert.throws(() => parseArgs(["2024-03-01", "-w", "fri", "-x"]), /unknown option/);
  assert.throws(() => parseArgs(["2024-03-01", "-w", "fri", "-c", "0"]), /positive integer/);
});

test("run prints the next matching date", () => {
  const { code, out } = capture(() => run(["2024-03-01", "-w", "fri"]));
  assert.equal(code, 0);
  assert.equal(out, "2024-03-08\n");
});

test("run honours the inclusive flag", () => {
  const { out } = capture(() => run(["2024-03-01", "-w", "fri", "-i"]));
  assert.equal(out, "2024-03-01\n");
});

test("run prints one date per line for a count", () => {
  const { out } = capture(() => run(["2024-03-01", "-w", "mon", "-c", "2"]));
  assert.equal(out, "2024-03-04\n2024-03-11\n");
});

test("run emits json on request", () => {
  const { out } = capture(() => run(["2024-03-01", "-w", "fri", "-j"]));
  const parsed = JSON.parse(out) as { iso: string; daysAhead: number };
  assert.equal(parsed.iso, "2024-03-08");
  assert.equal(parsed.daysAhead, 7);
});
