# The MCP server

A standalone Node program (`src/index.ts`) that serves exported `.mimik` files over MCP on
stdio, so an AI client the user chose can read their guides. It is not part of the extension or
the desktop app and never touches their databases: the guides directory the user points it at
is its whole world.

## Rules

- **Stdout is the protocol.** Never log to stdout; diagnostics go to stderr. The one exception
  is `--help` before any server starts.
- **Read-only.** Tools list, read, search and show screenshots. Never add a tool that writes,
  records, edits or drives a browser without a deliberate design decision — recording control
  is a separate surface, not a tool here.
- **Reuse core's bundle reader.** Guides come from `readBundle` in `@mimik/core/transfer/parse`,
  so validation, size limits and redaction flags stay in one place. Call `configureCore` in the
  entry point before reading anything: `parseManifest` falls back to an `i18n.t` call for a
  missing title.
- **Typed values never leave.** `get_guide` (every format), `get_step` and search omit
  `inputValue` even when a bundle was exported keeping it. Build output objects field by field
  instead of spreading a step. Transcripts are never in a bundle and must never be added.
- **Screenshots are served as exported.** Blurs are burnt into the pixels at export time; do not
  try to re-render edits here (that needs a canvas, which Node does not have).
- **Ids are not paths.** A guide id is the bundle's path relative to the guides directory minus
  the extension, matched exactly against loaded entries. Never join a client-supplied id onto
  the filesystem.
- The bundle build (`pnpm build`) aliases both `@mimik/core` and `@/core` to the same source
  directory, so `configureCore` and core's own env import share one module instance.
