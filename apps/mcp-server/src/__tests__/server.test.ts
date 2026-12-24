import { rm } from 'node:fs/promises';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { loadGuides } from '../load-guides';
import { createMimikServer } from '../server';
import { makeGuidesDir } from './fixtures';

let dir: string;
let client: Client;

beforeAll(async () => {
  dir = await makeGuidesDir();
  const loaded = await loadGuides(dir);
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  client = new Client({ name: 'mimik-test-client', version: '0.1.0' });
  await Promise.all([createMimikServer(loaded).connect(serverTransport), client.connect(clientTransport)]);
});

afterAll(async () => {
  await client.close();
  await rm(dir, { recursive: true, force: true });
});

describe('MCP protocol', () => {
  it('lists the guide tools', async () => {
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name)).toEqual([
      'list_guides',
      'get_guide',
      'search_guides',
      'get_step',
      'get_step_screenshot',
    ]);
  });

  it('answers a tool call over the transport', async () => {
    const result = await client.callTool({ name: 'get_guide', arguments: { id: 'password-reset', format: 'summary' } });
    expect(JSON.stringify(result)).toContain('1. Click the Reset button');
  });

  it('serves guides as resources', async () => {
    const { resources } = await client.listResources();
    expect(resources.map((resource) => resource.uri)).toContain('mimik://guides/password-reset');
    const read = await client.readResource({ uri: 'mimik://guides/password-reset' });
    const first = read.contents[0];
    expect(first?.mimeType).toBe('text/markdown');
    if (first && 'text' in first) expect(first.text).toContain('# Reset a password');
  });
});
