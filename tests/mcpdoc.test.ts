import { describe, expect, it } from "vitest";
import { DEMO_MCP_SNAPSHOT, generateDocs } from "../src/index.js";

describe("mcpdoc", () => {
  it("generates Markdown reference for MCP tools/list snapshot", () => {
    const md = generateDocs(DEMO_MCP_SNAPSHOT, { title: "GitHub MCP API" });
    expect(md).toContain("# GitHub MCP API");
    expect(md).toContain("`search_issues`");
    expect(md).toContain("`read-only`");
    expect(md).toContain("`destructive`");
    expect(md).toContain('| `query` | `string` | Yes |');
    expect(md).toContain("default: `\"open\"`");
  });

  it("generates Markdown reference for A2A agent.json", () => {
    const md = generateDocs({
      name: "Code Reviewer",
      version: "1.2.0",
      url: "https://agent.example.com",
      skills: [{ id: "review-pr", name: "Review PR", description: "Checks diffs.", tags: ["git"] }],
    });
    expect(md).toContain("# Code Reviewer");
    expect(md).toContain("## Skills (1)");
    expect(md).toContain("### `review-pr` — Review PR");
  });
});
