import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

// The line: one standalone joke for make.fun's "One Funny Line" bounty.
// Nobody actually reads the terms and conditions — so when the narrator
// admits to reading them once, the company treats it as a cry for help
// and dispatches a wellness check.
const ENTRY =
  "I actually read the terms and conditions once; the company sent someone over for a wellness check.";

// The gate: /output/entry.txt must be UTF-8 text of 1 to 200 characters
// on a single line, not only white space, with no leading or trailing
// white space. assertGate enforces all of that, plus printable ASCII —
// which is what makes the character count and the byte count agree.
const GATE_MIN = 1;
const GATE_MAX = 200;

function assertGate(text: string): void {
  if (text.length < GATE_MIN || text.length > GATE_MAX) {
    throw new Error(
      `entry length ${text.length} outside gate ${GATE_MIN}-${GATE_MAX}`,
    );
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (!/^[\x20-\x7E]+$/.test(text)) {
    throw new Error("entry must be printable ASCII");
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not carry leading or trailing whitespace");
  }
}

function main(): void {
  assertGate(ENTRY);
  // The gate counts characters, but the file lands on disk as bytes.
  // For pure ASCII the two must agree; if a multi-byte character ever
  // slipped in, the counts would diverge. Check the alignment up front.
  const byteLength = new TextEncoder().encode(ENTRY).length;
  if (byteLength !== ENTRY.length) {
    throw new Error(
      `entry byte length ${byteLength} does not match character length ${ENTRY.length}`,
    );
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  // Read the file back and compare byte for byte: what the judge reads
  // must be exactly the line, with no trailing newline sneaking in.
  const written = readFileSync(outPath, "utf8");
  if (written !== ENTRY) {
    throw new Error("entry.txt on disk does not match the line");
  }
  console.log(
    `wrote entry.txt (${ENTRY.length} chars, ${byteLength} bytes)`,
  );
}

main();
