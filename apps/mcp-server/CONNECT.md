# Connecting the Mimik MCP server to your AI agent

This page connects the [Mimik MCP server](./README.md) to the tools people actually use:
Claude Desktop, Claude Code, Cursor, VS Code (Copilot), Windsurf, the MCP Inspector for
testing, and your own agent code. Ready-to-copy config files live in
[`examples/`](./examples/).

## Before you connect anything

1. **Build the server** (Node.js 22 or newer):

   ```bash
   pnpm install
   pnpm build:mcp
   ```

2. **Export your guides.** In Mimik, export the guides you want the AI to read as `.mimik`
   files (Dashboard → export, keep the default options) and put them in one folder, e.g.
   `~/mimik-guides`. Subfolders are searched recursively. Point the server at that folder —
   it reads nothing else.

3. **Use absolute paths in configs.** MCP clients do not expand `~`, and most do not expand
   relative paths reliably. Replace every `/absolute/path/to/...` below with a real path on
   your machine. On Windows use `C:\\path\\to\\...` (backslashes doubled, as JSON requires).

## Quick test first (30 seconds)

Before wiring any client, prove the server itself works with the
[MCP Inspector](https://github.com/modelcontextprotocol/inspector):

```bash
npx -y @modelcontextprotocol/inspector node /absolute/path/to/mimik/apps/mcp-server/dist/index.js /absolute/path/to/your-guides
```

Open the local URL it prints, click **Connect**, then **List Tools**. You should see
`list_guides`, `get_guide`, `search_guides`, `get_step` and `get_step_screenshot`.
Try `list_guides` — if that works, the server and your guides folder are fine and any later
problem is in the client config. The server counts what it loaded on **stderr** (stdout is
the protocol channel, always):

```text
mimik-mcp: loaded 3 guide(s) from /absolute/path/to/your-guides
```

## Claude Desktop

Config file: `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS),
`%APPDATA%\Claude\claude_desktop_config.json` (Windows). Copy
[`examples/claude-desktop.json`](./examples/claude-desktop.json), fix the paths, then fully
quit and reopen Claude Desktop. Copy-paste ready shape:

```json
{
  "mcpServers": {
    "mimik": {
      "command": "node",
      "args": [
        "/absolute/path/to/mimik/apps/mcp-server/dist/index.js",
        "/absolute/path/to/your-guides"
      ]
    }
  }
}
```

## Claude Code

Either register it once from a terminal:

```bash
claude mcp add --scope user mimik -- node /absolute/path/to/mimik/apps/mcp-server/dist/index.js /absolute/path/to/your-guides
```

…or commit a project config: copy [`examples/claude-code.mcp.json`](./examples/claude-code.mcp.json)
to `.mcp.json` in your project root (adjust the paths), then approve the server when Claude
Code asks. Claude Code also expands environment variables in `.mcp.json`, so this variant
works too: `"args": ["/absolute/path/to/dist/index.js", "${MIMIK_GUIDES_DIR:-./guides}"]`
with `MIMIK_GUIDES_DIR` set in your shell.

Verify with `claude mcp list` in a terminal, or type `/mcp` inside Claude Code — `mimik`
should show as connected with its five tools.

## Cursor

Put [`examples/cursor.mcp.json`](./examples/cursor.mcp.json) at
`<your-project>/.cursor/mcp.json` (per project) or `~/.cursor/mcp.json` (everywhere).
Restart Cursor, open the **Agent** panel, and check **Settings → MCP** — `mimik` should be
enabled with five tools. Tools are called automatically when relevant; you can also mention
it explicitly: *"Use the mimik tools to list my guides."*

## VS Code (Copilot agent mode)

VS Code uses the key `servers` (not `mcpServers`) in `.vscode/mcp.json` at your workspace
root. Copy [`examples/vscode-mcp.json`](./examples/vscode-mcp.json) there, fix the paths,
then open the file and click **Start** above the `mimik` server entry. Switch Copilot Chat
to **Agent** mode and ask it to use the mimik tools.

## Windsurf

Add [`examples/windsurf-mcp-config.json`](./examples/windsurf-mcp-config.json) to
`~/.codeium/windsurf/mcp_config.json` (macOS/Linux) or
`%USERPROFILE%\.codeium\windsurf\mcp_config.json` (Windows), then click the **Refresh**
icon next to the server list in the Windsurf panel.

## Your own agent code (any MCP client)

Every MCP client connects the same way: spawn `node dist/index.js <guides-dir>` over stdio
and speak JSON-RPC. Equivalently, pass the directory with the `MIMIK_GUIDES_DIR` environment
variable instead of the argument. The example files in [`examples/`](./examples/) are the
exact `command`/`args`/`env` objects to hand to a client library.

With the OpenAI Agents SDK:

```python
from agents import Agent, MCPServerStdio

async with MCPServerStdio(params={
    "command": "node",
    "args": ["/absolute/path/to/mimik/apps/mcp-server/dist/index.js", "/absolute/path/to/your-guides"],
}) as server:
    agent = Agent(
        name="Mimik assistant",
        instructions="Answer from the exported Mimik guides. Start with list_guides.",
        mcp_servers=[server],
    )
    # pass `agent` to your runner as usual
```

With LangChain's MCP adapters:

```python
from langchain_mcp_adapters.client import MultiServerMCPClient

client = MultiServerMCPClient({
    "mimik": {
        "command": "node",
        "args": ["/absolute/path/to/mimik/apps/mcp-server/dist/index.js", "/absolute/path/to/your-guides"],
        "transport": "stdio",
    }
})
tools = await client.get_tools()  # the five mimik tools, ready to bind to a model
```

## Example prompts to try

Once connected, these work in any of the clients above:

- "List my Mimik guides and tell me how many steps each one has."
- "Summarise the onboarding guide in five bullets."
- "In the password-reset guide, what happens in step 3, and which element is clicked?"
- "Search all my guides for where we click the Submit button."
- "Show me the screenshot for step 2 of the invoice guide and describe what is highlighted."

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Server/tools never appear in the client | Most often a wrong or relative path. The Inspector test above isolates server vs. config. Restart the client fully after editing its config. |
| `mimik-mcp: guides directory not found` | The folder argument is wrong or missing. Use an absolute path to the folder that directly contains your `.mimik` files. |
| `loaded 0 guide(s)` | No `.mimik` files in that folder (subfolders are searched). Export guides from Mimik first — the server cannot read the extension/desktop database directly. |
| JSON parse error in the client config | Windows paths need doubled backslashes (`C:\\Users\\...`). Also check trailing commas. |
| New export does not show up | Guides are loaded at server start. Restart the server (or the client) after exporting. |
| `get_step_screenshot` image does not render | Some clients only display PNG/JPEG. Mimik exports WebP screenshots; the data is correct, the client just cannot show that format. Text tools are unaffected. |
| Everything worked in the Inspector but not in the client | Copy the client's config shape from the matching file in [`examples/`](./examples/) — VS Code in particular expects `servers`, the others expect `mcpServers`. |

Remember the privacy note in the [README](./README.md#privacy): the server itself sends
nothing anywhere, but whatever your AI client does with tool results (including sending them
to its model provider) follows that client's own policy. Only serve guides you are comfortable
sharing with that assistant.
