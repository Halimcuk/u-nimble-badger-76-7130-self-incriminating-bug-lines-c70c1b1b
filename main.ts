// A bug report that accidentally confesses.
//
// The comedy here is in the escalation. The reporter opens by
// blaming the app, then calmly lists three separate moments where
// they could have stopped: tapping the delete button twice,
// typing the word DELETE in capitals, and finally confirming
// that yes, they were sure. By the last few words the complaint
// has turned into a signed confession, and the app looks like
// the only party that did exactly what it was told.
//
// Repeating the exact count, 214, inside the quoted button label
// keeps it concrete instead of generic: this was not some vague
// "my photos vanished" story, the button spelled out precisely
// how many photos were about to go, twice, and the reporter
// pressed it anyway. Anyone who has ever clicked through a
// warning dialog gets the joke without needing any tech slang.

import { accessSync, constants, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The single subject line this entry exists to deliver.
const SUBJECT_LINE =
  "BUG: App deleted all 214 photos seconds after I tapped 'Delete all 214 photos' twice, typed DELETE, and confirmed I was sure";

// Gate from the brief: one line, between 1 and 200 characters.
function checkGate(line: string): void {
  if (line.length < 1 || line.length > 200) {
    throw new Error(`subject line must be 1-200 characters, got ${line.length}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("subject line must be a single line");
  }
  if (line !== line.trim()) {
    throw new Error("subject line must not have leading or trailing whitespace");
  }
  // It has to read as a ticket subject at a glance, so the
  // confession lands before any explanation could soften it.
  if (!line.startsWith("BUG: ")) {
    throw new Error("subject line must open with the BUG: ticket prefix");
  }
}

// Pick where entry.txt lands, in order of preference:
//   1. MAKEFUN_OUTPUT_DIR, when the runner provides one.
//   2. The shared /output directory, only if it already exists
//      and is writable (never create it ourselves).
//   3. An output folder sitting next to this program file.
function pickOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim() !== "") {
    return resolve(fromEnv);
  }
  if (existsSync("/output")) {
    try {
      accessSync("/output", constants.W_OK);
      return "/output";
    } catch {
      // Not writable; fall through to the local folder.
    }
  }
  return join(dirname(fileURLToPath(import.meta.url)), "output");
}

function main(): void {
  checkGate(SUBJECT_LINE);
  const outputDir = pickOutputDir();
  // Create the destination if needed, but never wipe it:
  // other files may already live there.
  mkdirSync(outputDir, { recursive: true });
  const target = join(outputDir, "entry.txt");
  writeFileSync(target, SUBJECT_LINE + "\n", "utf8");
  console.log(`wrote ${target} (${SUBJECT_LINE.length} characters)`);
}

main();
