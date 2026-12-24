import type { Tool } from '@modelcontextprotocol/sdk/types.js';

export const TOOLS: Tool[] = [
  {
    name: 'list_guides',
    description:
      'List the exported Mimik guides (.mimik files) available to this server, with their titles, step counts and ids. Call this first to discover what guides exist.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Optional case-insensitive filter matched against guide id, title and description.',
        },
      },
    },
  },
  {
    name: 'get_guide',
    description:
      'Read one guide by id (from list_guides). Returns the full guide as Markdown by default: every step with its action, page, target element and screenshot reference. Use format "summary" for a compact numbered outline, or "json" for structured step data. fromStep/toStep (1-based positions, headings and callouts included) limit the range returned.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Guide id as returned by list_guides.' },
        format: { type: 'string', enum: ['markdown', 'summary', 'json'] },
        fromStep: { type: 'integer', minimum: 1 },
        toStep: { type: 'integer', minimum: 1 },
      },
      required: ['id'],
    },
  },
  {
    name: 'search_guides',
    description:
      'Search across all loaded guides for a phrase in guide titles, step descriptions and target element text or labels. Returns matching steps with their guide id and 1-based position.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Phrase to search for (case-insensitive).' },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_step',
    description:
      'Read one step of a guide in detail: description, action, page, target element (label, CSS selector, role, link target) and screenshot metadata. The step argument is the 1-based position in the guide, headings and callouts included.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Guide id as returned by list_guides.' },
        step: { type: 'integer', minimum: 1, description: '1-based step position.' },
      },
      required: ['id', 'step'],
    },
  },
  {
    name: 'get_step_screenshot',
    description:
      'Get the screenshot image for one step of a guide, exactly as exported in the .mimik file (annotations and blurs are already rendered into the pixels). The step argument is the 1-based position.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Guide id as returned by list_guides.' },
        step: { type: 'integer', minimum: 1, description: '1-based step position.' },
      },
      required: ['id', 'step'],
    },
  },
];
