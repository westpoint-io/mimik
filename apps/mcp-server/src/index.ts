import { configureCore } from '@mimik/core/env';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { guidesDirFromArgs } from './config';
import { loadGuides } from './load-guides';
import { createMimikServer } from './server';

configureCore({
  client: 'desktop',
  t: (key) => (key === 'guide.untitled' ? 'Untitled guide' : key),
  assetUrl: (path) => path,
  storage: {
    get: async () => ({}),
    set: async () => {},
  },
});

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  process.stderr.write(
    'Usage: mimik-mcp [guides-dir] [--dir <path>] [--dir=<path>]\n' +
      'Serves exported .mimik guides from a directory over MCP (stdio).\n' +
      'The directory can also be set with the MIMIK_GUIDES_DIR environment variable.\n',
  );
  process.exit(0);
}

try {
  const dir = guidesDirFromArgs(args, process.env.MIMIK_GUIDES_DIR, process.cwd());
  const loaded = await loadGuides(dir);
  process.stderr.write(
    `mimik-mcp: loaded ${loaded.entries.length} guide(s) from ${dir}` +
      (loaded.skipped.length > 0 ? `, skipped ${loaded.skipped.length} unreadable file(s)` : '') +
      '\n',
  );
  await createMimikServer(loaded).connect(new StdioServerTransport());
} catch (error) {
  process.stderr.write(`mimik-mcp: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
