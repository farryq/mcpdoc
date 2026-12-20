import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { DEMO_MCP_SNAPSHOT, generateDocs } from "./docgen.js";

function usage(): string {
  return [
    "mcpdoc — Zero-dependency MCP tools/list & A2A agent.json Markdown doc generator",
    "",
    "Usage:",
    "  mcpdoc <tools.json|agent.json> [options]",
    "  mcpdoc --demo [options]",
    "",
    "Options:",
    "  --title <text>   Custom document H1 title",
    "  --out <file>     Write Markdown doc to file instead of stdout",
    "  --check          Verify --out file matches generated output (exit 1 if stale)",
    "  --demo           Run built-in demo MCP snapshot",
    "  -h, --help       Show this help",
  ].join("\n");
}

function main(): void {
  const args = process.argv.slice(2);
  let filePath: string | undefined;
  let title: string | undefined;
  let outPath: string | undefined;
  let check = false;
  let demo = false;

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "-h" || a === "--help") {
      console.log(usage());
      return;
    } else if (a === "--demo") {
      demo = true;
    } else if (a === "--check") {
      check = true;
    } else if (a === "--title") {
      title = args[++i];
    } else if (a === "--out") {
      outPath = args[++i];
    } else if (a.startsWith("-")) {
      throw new Error(`Unknown flag: ${a}`);
    } else {
      filePath = a;
    }
  }

  if (!demo && !filePath) {
    console.error(usage());
    process.exit(1);
  }

  const parsed = demo ? DEMO_MCP_SNAPSHOT : JSON.parse(readFileSync(filePath!, "utf8"));
  const markdown = generateDocs(parsed, { title });

  if (check) {
    if (!outPath) throw new Error("--check requires --out <file>");
    if (!existsSync(outPath)) {
      console.error(`Doc file missing: ${outPath}`);
      process.exit(1);
    }
    const current = readFileSync(outPath, "utf8");
    if (current !== markdown) {
      console.error(`Docs are out of date: ${outPath}. Re-run mcpdoc to regenerate.`);
      process.exit(1);
    }
    console.log(`OK: ${outPath} is up to date.`);
    return;
  }

  if (outPath) {
    writeFileSync(outPath, markdown, "utf8");
    console.log(`Wrote ${outPath}`);
  } else {
    process.stdout.write(markdown);
  }
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
