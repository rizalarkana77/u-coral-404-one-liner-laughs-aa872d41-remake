import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One-Liner Laughs remake entry: a single funny line, written deterministically.
// The joke: shoes bought for motivation are the only ones doing any running.
function getLine(): string {
  return "I bought running shoes for motivation; now they run away from my closet every morning.";
}

function countWords(line: string): number {
  return line.split(/\s+/).filter((word) => word.length > 0).length;
}

function assertSingleSentence(line: string): void {
  const stops = line.split(".").filter((part) => part.trim().length > 0);
  if (stops.length !== 1) {
    throw new Error("the joke must land in exactly one sentence");
  }
}

function assertNoDoubleSpaces(line: string): void {
  if (line.includes("  ")) {
    throw new Error("double spaces waste characters the brief counts");
  }
}

function assertAscii(line: string): void {
  for (const ch of line) {
    if (ch.charCodeAt(0) > 127) {
      throw new Error("keep the line plain ASCII so every judge reads it the same");
    }
  }
}

function describeLine(line: string): string {
  const words = countWords(line);
  return `${line.length} chars, ${words} words, one line, ends with a period`;
}

function validateLine(line: string): void {
  if (line.length === 0 || line.length > 200) {
    throw new Error(`line length ${line.length} out of range 1..200`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("line must be a single line");
  }
  if (line.trim().length === 0) {
    throw new Error("line must not be only whitespace");
  }
  if (line !== line.trim()) {
    throw new Error("line must not have leading or trailing whitespace");
  }
  if (!line.endsWith(".")) {
    throw new Error("line must end with a period so the payoff lands cleanly");
  }
}

function main(): void {
  const line = getLine();
  validateLine(line);
  assertSingleSentence(line);
  assertNoDoubleSpaces(line);
  assertAscii(line);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, line, "utf8");
  const readBack = readFileSync(outPath, "utf8");
  if (readBack !== line) {
    throw new Error("read-back mismatch");
  }
  const sha256 = createHash("sha256").update(readBack, "utf8").digest("hex");
  console.log(`wrote ${outPath} (${describeLine(readBack)}) sha256=${sha256}`);
}

main();
