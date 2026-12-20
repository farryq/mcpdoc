# mcpdoc

[![npm version](https://img.shields.io/npm/v/@farryq/mcpdoc)](https://www.npmjs.com/package/@farryq/mcpdoc)
[![CI](https://github.com/farryq/mcpdoc/actions/workflows/ci.yml/badge.svg)](https://github.com/farryq/mcpdoc/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Zero-dependency MCP `tools/list` & A2A `agent.json` Markdown doc generator. Generate clean, ready-to-commit API reference docs with parameter tables, required/default/enum metadata, and `read-only`/`destructive` badges — plus `--check` CI drift detection.

## Install

```bash
npx @farryq/mcpdoc --demo
# or globally
npm install -g @farryq/mcpdoc
```

## Usage

```bash
# Generate docs from MCP tools/list or A2A agent.json
mcpdoc tools.json --title "My MCP Tools" --out docs/TOOLS.md

# Verify docs are up to date in CI
mcpdoc tools.json --out docs/TOOLS.md --check
```

## GitHub Action

```yaml
- uses: farryq/mcpdoc@v0.2.0
  with:
    file: tools.json
    out: docs/TOOLS.md
    check: "true"
```

## Related Tools

- [`@farryq/toolschema`](https://github.com/farryq/toolschema) — MCP/OpenAI/Anthropic tool JSON Schema linter
- [`@farryq/mcpfilter`](https://github.com/farryq/mcpfilter) — MCP `tools/list` filter & schema budget slicer
- [`@farryq/a2adiff`](https://github.com/farryq/a2adiff) — A2A `agent.json` snapshot diff & breaking-change detector
- [`@farryq/agentcard`](https://github.com/farryq/agentcard) — A2A `agent.json` validator & security linter

## License

MIT © farryq
