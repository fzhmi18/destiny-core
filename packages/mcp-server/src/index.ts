import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { DEFAULT_ORTHODOX_PROFILE } from 'destiny-core';
import { DEFAULT_LIUREN_PROFILE } from '@destiny-core/plugin-liuren';
import { DEFAULT_QIZHENG_PROFILE } from '@destiny-core/plugin-qizheng';
import { DEFAULT_TAIYI_PROFILE } from '@destiny-core/plugin-taiyi';
import { profileSchema } from './tools/profile.js';
import { callTool, listTools } from './tools/registry.js';
import { ToolHandlers } from './core/handlers.js';
export { ToolHandlers } from './core/handlers.js';
export { GraphCache } from './core/contracts.js';
export type { Envelope } from './core/contracts.js';
export { schemas } from './tools/schemas.js';
const resources = [
  {
    uri: 'destiny://meta/systems',
    name: 'Systems',
    mimeType: 'application/json',
    description: 'Available systems and observability boundaries',
  },
  {
    uri: 'destiny://meta/rule-profiles',
    name: 'Rule profiles',
    mimeType: 'application/json',
    description: 'Frozen kernel default rule profile',
  },
];
export function createServer(): Server {
  const handlers = new ToolHandlers();
  const server = new Server(
    { name: '@destiny-core/mcp-server', version: '1.3.0' },
    { capabilities: { tools: {}, resources: {} } },
  );
  server.setRequestHandler(ListToolsRequestSchema, () => ({
    tools: listTools(),
  }));
  server.setRequestHandler(CallToolRequestSchema, (request) => {
    const name = request.params.name;
    const result = callTool(handlers, name, request.params.arguments ?? {});
    return { content: [{ type: 'text', text: JSON.stringify(result) }], isError: !result.ok };
  });
  server.setRequestHandler(ListResourcesRequestSchema, () => ({ resources }));
  server.setRequestHandler(ReadResourceRequestSchema, (request) => {
    const uri = request.params.uri;
    if (!resources.some((r) => r.uri === uri)) throw new Error('Unknown resource');
    const data = uri.endsWith('rule-profiles')
      ? {
          defaultProfile: DEFAULT_ORTHODOX_PROFILE,
          plugins: {
            liuren: DEFAULT_LIUREN_PROFILE,
            qizheng: DEFAULT_QIZHENG_PROFILE,
            taiyi: DEFAULT_TAIYI_PROFILE,
          },
          dictionary: z.toJSONSchema(profileSchema),
        }
      : {
          nativeSystems: [
            'bone_weight',
            'kongming',
            'zhuge',
            'temple_lots',
            'xiaoliuren',
            'jinkoujue',
            'huangji_jingshi',
            'wuyun_liuqi',
            'tarot',
            'lenormand',
            'runes',
            'jiazi_oracle',
          ],
          systems: [
            'bazi',
            'ziwei',
            'astrology',
            'qizheng',
            'liuyao',
            'qimen',
            'meihua',
            'liuren',
            'cards',
            'fengshui',
            'almanac',
            'taiyi',
          ],
          boundary:
            'Traditional symbolic structures do not establish real-world outcomes. Retain per-graph observabilityLimitations.',
        };
    return { contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(data) }] };
  });
  return server;
}
