import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { callTool } from './call-tool';
import { findGuide } from './find-guide';
import { guideMarkdown } from './guide-markdown';
import { TOOLS } from './tools';
import type { LoadedGuides } from './types';

export function createMimikServer(loaded: LoadedGuides): Server {
  const server = new Server(
    { name: 'mimik', version: '0.1.0' },
    {
      capabilities: { tools: {}, resources: {} },
      instructions:
        'This server exposes guides recorded with Mimik and exported as .mimik files. Start with list_guides, read a guide with get_guide, and fetch step images with get_step_screenshot. Guides are read-only; step texts never include values typed into form fields.',
    },
  );
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));
  server.setRequestHandler(CallToolRequestSchema, async (request) =>
    callTool(loaded, request.params.name, request.params.arguments ?? {}),
  );
  server.setRequestHandler(ListResourcesRequestSchema, async () => ({
    resources: loaded.entries.map((entry) => ({
      uri: `mimik://guides/${encodeURIComponent(entry.id)}`,
      name: entry.manifest.guide.title,
      description: entry.manifest.guide.description ?? `${entry.manifest.steps.length} steps`,
      mimeType: 'text/markdown',
    })),
  }));
  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    const prefix = 'mimik://guides/';
    if (!request.params.uri.startsWith(prefix)) throw new Error(`unknown resource "${request.params.uri}"`);
    const entry = findGuide(loaded.entries, decodeURIComponent(request.params.uri.slice(prefix.length)));
    return {
      contents: [{ uri: request.params.uri, mimeType: 'text/markdown', text: guideMarkdown(entry) }],
    };
  });
  return server;
}
