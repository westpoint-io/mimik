# Mimik MCP server

A local [Model Context Protocol](https://modelcontextprotocol.io) server that exposes exported
Mimik guides to AI clients such as Claude Desktop or Cursor. Ask your assistant things like
"what does our password-reset guide say?", "which step clicks the submit button?" or "summarise
the onboarding guide", and attach a step's screenshot when you need the picture.

The server is **read-only** and talks over **stdio**: it makes no network requests of its own.
It serves the `.mimik` files found in one folder you point it at — the same files you would
share with a teammate. Guides are loaded once at startup, so restart the server after exporting
new guides.

## Tools

| Tool | What it returns |
| --- | --- |
| `list_guides` | Guide ids, titles, descriptions, step counts, source domain and export date. Optional `query` filter. |
| `get_guide` | One guide as Markdown (default), a compact `summary`, or structured `json`. `fromStep`/`toStep` limit the 1-based range (headings and callouts included). |
| `search_guides` | Steps whose description, target element text/label or guide title matches a phrase. |
| `get_step` | One step in detail: page, app, target element (label, CSS selector, role, link target) and screenshot metadata. |
| `get_step_screenshot` | The step's screenshot image exactly as stored in the `.mimik` file. |

Every guide is also available as a resource at `mimik://guides/{id}` (Markdown).

## Setup

Requires Node.js 22 or newer.

1. In Mimik, export the guides you want to share as `.mimik` files (keep the default options:
   typed values stripped, links trimmed) and put them in a folder, e.g. `~/mimik-guides`.
   Subfolders are searched recursively.
2. Build the server from a checkout of this repository:

   ```bash
   pnpm install
   pnpm --filter @mimik/mcp-server build
   ```

3. Point your MCP client at the built file and your guides folder. With Claude Desktop
   (`claude_desktop_config.json`):

   ```json
   {
     "mcpServers": {
       "mimik": {
         "command": "node",
         "args": [
           "/absolute/path/to/mimik/apps/mcp-server/dist/index.js",
           "/absolute/path/to/mimik-guides"
         ]
       }
     }
   }
   ```

   Cursor uses the same shape in `.cursor/mcp.json`.

The guides directory can also be given with `--dir <path>` / `--dir=<path>` or the
`MIMIK_GUIDES_DIR` environment variable. Run with `--help` for the short version.

## Connecting your AI agent

Step-by-step connection guides for Claude Desktop, Claude Code, Cursor, VS Code, Windsurf,
the MCP Inspector and custom agent code — with ready-to-copy config files — live in
[CONNECT.md](./CONNECT.md), with examples in [`examples/`](./examples/).

## Privacy

- The server reads only the folder it is pointed at, and only `.mimik` files inside it.
  Crafted guide ids cannot escape that folder: ids come from the scanned files, never from paths.
- Values typed into form fields are **never** returned, even from a bundle exported with them
  kept. Narration transcripts are never part of a `.mimik` file, so they cannot be exposed here.
- Screenshots are served as exported: redactions are already rendered (burnt) into the pixels
  when the `.mimik` file was created, if you used the blur tool.
- The server itself sends nothing anywhere. What your AI assistant does with tool results —
  including sending them to its model provider — is governed by that client's own policy, so
  only point it at guides you are comfortable sharing with that assistant.

## Limits

- **Read-only.** The server cannot start or stop a recording, create or edit guides, or drive a
  browser. Letting an AI create guides by controlling the app is separate future work
  (see issue #323).
- It reads exported `.mimik` files, not the extension's or desktop app's local database — export
  first, then serve the folder.
- A guide with no readable steps, or a corrupt `.mimik` file, is skipped and reported by
  `list_guides` under `skippedFiles`.

## Development

```bash
pnpm --filter @mimik/mcp-server build       # bundle to dist/index.js
pnpm --filter @mimik/mcp-server typecheck
pnpm exec vitest run apps/mcp-server        # from the repo root
```
