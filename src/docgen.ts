export interface McpToolSpec {
  name: string;
  description?: string;
  inputSchema?: {
    type?: string;
    properties?: Record<string, Record<string, unknown>>;
    required?: string[];
  };
  annotations?: {
    readOnlyHint?: boolean;
    destructiveHint?: boolean;
    idempotentHint?: boolean;
    [key: string]: unknown;
  };
}

export interface A2ASkillSpec {
  id: string;
  name?: string;
  description?: string;
  tags?: string[];
  examples?: string[];
  inputModes?: string[];
  outputModes?: string[];
}

export interface DocOptions {
  title?: string;
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function escapeCell(s: string): string {
  return s.replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

function renderToolBadges(tool: McpToolSpec): string {
  const badges: string[] = [];
  if (tool.annotations?.readOnlyHint === true) badges.push("`read-only`");
  if (tool.annotations?.destructiveHint === true) badges.push("`destructive`");
  if (tool.annotations?.idempotentHint === true) badges.push("`idempotent`");
  return badges.length > 0 ? " " + badges.join(" ") : "";
}

function renderMcpToolsDoc(tools: McpToolSpec[], title: string): string {
  const lines: string[] = [];
  lines.push(`# ${title}`);
  lines.push("");
  lines.push(`> Auto-generated documentation for **${tools.length}** MCP tool(s). Do not edit manually.`);
  lines.push("");
  lines.push("## Table of Contents");
  lines.push("");
  for (const t of tools) {
    lines.push(`- [\`${t.name}\`](#${slugify(t.name)})${renderToolBadges(t)}`);
  }

  for (const t of tools) {
    lines.push("");
    lines.push(`## \`${t.name}\`${renderToolBadges(t)}`);
    lines.push("");
    lines.push(t.description ? t.description.trim() : "_No description provided._");

    const props = t.inputSchema?.properties ?? {};
    const requiredSet = new Set(t.inputSchema?.required ?? []);
    const propKeys = Object.keys(props);

    lines.push("");
    if (propKeys.length === 0) {
      lines.push("**Parameters:** _None_");
    } else {
      lines.push("| Parameter | Type | Required | Description |");
      lines.push("| --- | --- | :---: | --- |");
      for (const k of propKeys) {
        const schema = props[k] ?? {};
        let typeStr = typeof schema.type === "string" ? schema.type : "any";
        if (Array.isArray(schema.enum)) {
          typeStr = schema.enum.map((v) => JSON.stringify(v)).join(" \\| ");
        }
        const desc = typeof schema.description === "string" ? escapeCell(schema.description) : "-";
        const def = schema.default !== undefined ? ` (default: \`${JSON.stringify(schema.default)}\`)` : "";
        lines.push(`| \`${k}\` | \`${typeStr}\` | ${requiredSet.has(k) ? "Yes" : "No"} | ${desc}${def} |`);
      }
    }
  }

  return lines.join("\n") + "\n";
}

function renderA2ACardDoc(card: Record<string, unknown>, titleOverride?: string): string {
  const name = titleOverride ?? (typeof card.name === "string" ? card.name : "A2A Agent Reference");
  const skills = Array.isArray(card.skills) ? (card.skills as A2ASkillSpec[]) : [];
  const lines: string[] = [];
  lines.push(`# ${name}`);
  lines.push("");
  if (typeof card.description === "string") {
    lines.push(card.description.trim());
    lines.push("");
  }
  lines.push("| Property | Value |");
  lines.push("| --- | --- |");
  if (typeof card.version === "string") lines.push(`| Version | \`${card.version}\` |`);
  if (typeof card.url === "string") lines.push(`| Endpoint | \`${card.url}\` |`);
  if (Array.isArray(card.defaultInputModes)) lines.push(`| Input Modes | ${card.defaultInputModes.map((m) => `\`${String(m)}\``).join(", ")} |`);
  if (Array.isArray(card.defaultOutputModes)) lines.push(`| Output Modes | ${card.defaultOutputModes.map((m) => `\`${String(m)}\``).join(", ")} |`);

  lines.push("");
  lines.push(`## Skills (${skills.length})`);
  for (const s of skills) {
    lines.push("");
    lines.push(`### \`${s.id}\`${s.name ? ` — ${s.name}` : ""}`);
    lines.push("");
    lines.push(s.description ? s.description.trim() : "_No description provided._");
    if (Array.isArray(s.tags) && s.tags.length > 0) {
      lines.push("");
      lines.push(`- **Tags:** ${s.tags.map((t) => `\`${t}\``).join(", ")}`);
    }
    if (Array.isArray(s.examples) && s.examples.length > 0) {
      lines.push(`- **Examples:** ${s.examples.map((e) => `"${e}"`).join(" · ")}`);
    }
  }

  return lines.join("\n") + "\n";
}

export function generateDocs(parsed: unknown, options: DocOptions = {}): string {
  if (Array.isArray(parsed)) {
    return renderMcpToolsDoc(parsed as McpToolSpec[], options.title ?? "MCP Tool Reference");
  }
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Input JSON must be an MCP tools/list snapshot or A2A agent.json object");
  }
  const obj = parsed as Record<string, unknown>;
  if (Array.isArray(obj.tools)) {
    return renderMcpToolsDoc(obj.tools as McpToolSpec[], options.title ?? "MCP Tool Reference");
  }
  if (obj.result && typeof obj.result === "object" && Array.isArray((obj.result as Record<string, unknown>).tools)) {
    return renderMcpToolsDoc(
      (obj.result as Record<string, unknown>).tools as McpToolSpec[],
      options.title ?? "MCP Tool Reference",
    );
  }
  if (Array.isArray(obj.skills)) {
    return renderA2ACardDoc(obj, options.title);
  }
  throw new Error("Unrecognized JSON shape. Expected MCP tools/list or A2A agent.json.");
}

export const DEMO_MCP_SNAPSHOT = {
  tools: [
    {
      name: "search_issues",
      description: "Search repository issues by keyword, label, or state.",
      annotations: { readOnlyHint: true, idempotentHint: true },
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: "Search query text" },
          state: { type: "string", enum: ["open", "closed", "all"], description: "Issue state filter", default: "open" },
          limit: { type: "integer", description: "Maximum results to return", default: 20 },
        },
        required: ["query"],
      },
    },
    {
      name: "delete_branch",
      description: "Permanently delete a remote git branch.",
      annotations: { destructiveHint: true },
      inputSchema: {
        type: "object",
        properties: {
          repo: { type: "string", description: "Repository in owner/name format" },
          branch: { type: "string", description: "Branch name to delete" },
        },
        required: ["repo", "branch"],
      },
    },
  ],
};
