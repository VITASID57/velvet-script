#!/usr/bin/env node
/**
 * Velvet Script — Lightweight zero-dependency MCP stdio server
 * Tools:
 *   - velvet_draw_tonight: draw a 4-card hand (spark × hook × prop × voice) + ready-to-use prompt
 *   - velvet_get_craft_guide: read one of the 4 dramatic craft reference guides
 *   - velvet_deck_stats: list card counts, moods, and heat levels
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import { MOOD_LABELS, HEAT_LEVELS, POOLS, SLOT_META } from './deck/cards.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const GUIDES = {
  pacing: 'references/01-pacing-and-tension-arc.md',
  voice: 'references/02-voice-and-dirty-talk.md',
  catalysts: 'references/03-catalysts-and-props.md',
  clinic: 'references/04-anti-slop-clinic.md',
  skill: 'SKILL.md'
};

function pick(pool, mood) {
  let list = !mood || mood === 'all' ? pool : pool.filter(c => c.mood === mood);
  if (!list.length) list = pool;
  return list[Math.floor(Math.random() * list.length)];
}

function drawHand({ mood = 'all', heat = 'hot', pace = 'full' } = {}) {
  const [spark, hook, prop, voice] = POOLS.map(p => pick(p, mood));
  const heatObj = HEAT_LEVELS[heat] || HEAT_LEVELS.hot;
  const opener = `${spark.opener}（顺手把「${hook.title}」和「${prop.title}」玩起来，用「${voice.title}」接住我。）`;
  const prompt = `今晚我们翻出的四张戏本牌（${heatObj.label}）：
1. 起火现场 · ${spark.title}：${spark.body}
2. 折磨与玩法 · ${hook.title}：${hook.body}（${hook.cue}）
3. 触觉放大器 · ${prop.title}：${prop.body}（${prop.cue}）
4. 声线与台词 · ${voice.title}：${voice.body} 语感参考：${voice.sample}

手感底线：
- ${heatObj.rule}
- ${pace === 'fast' ? '跳过冗长寒暄，直接从气氛发烫与破防失控切入，保留停顿落差并写足余韵。' : '按五幕节奏拉扯磨热，留停顿吊胃口，写足发软黏连余韵，绝不写完即拉灯。'}
- 每轮带 1～2 句贴耳活人短话，严禁油腻霸总词与“眼尾泛红/声音低哑/电流窜过/理智崩断”等 AI 套词；不复读我的动作，写出真实身体反应并主动推进。`;

  return {
    mood: MOOD_LABELS[mood] || MOOD_LABELS.all,
    heat: heatObj.label,
    cards: { spark, hook, prop, voice },
    opener,
    director_prompt: prompt
  };
}

const TOOLS = [
  {
    name: 'velvet_draw_tonight',
    description: 'Draw a 4-card Velvet Script hand (起火现场 × 折磨玩法 × 触觉放大器 × 声线脏话) and return an opening line plus a first-person director prompt.',
    inputSchema: {
      type: 'object',
      properties: {
        mood: {
          type: 'string',
          enum: ['all', 'daily', 'slow', 'tease', 'heat'],
          description: 'Filter cards by vibe (default: all)'
        },
        heat: {
          type: 'string',
          enum: ['tease', 'hot', 'wild'],
          description: 'Explicitness level: tease (微醺拉扯), hot (直球热辣), wild (彻底放开). Default: hot'
        },
        pace: {
          type: 'string',
          enum: ['full', 'fast'],
          description: 'Pacing mode: full (五幕慢火拉满) or fast (直奔破防高能). Default: full'
        }
      }
    }
  },
  {
    name: 'velvet_get_craft_guide',
    description: 'Read one of the Velvet Script craft guides: pacing (五幕节拍), voice (六大不油腻声线), catalysts (16种催化与物件), clinic (十大出戏病门诊), or skill (核心协议).',
    inputSchema: {
      type: 'object',
      properties: {
        topic: {
          type: 'string',
          enum: ['pacing', 'voice', 'catalysts', 'clinic', 'skill'],
          description: 'Which guide to retrieve'
        }
      },
      required: ['topic']
    }
  },
  {
    name: 'velvet_deck_stats',
    description: 'List Velvet Script deck slot counts, total combinations, moods, and heat levels.',
    inputSchema: { type: 'object', properties: {} }
  }
];

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

function handleRequest(req) {
  const { id, method, params } = req;
  if (method === 'initialize') {
    return send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'velvet-script', version: '1.0.0' }
      }
    });
  }
  if (method === 'notifications/initialized') return;
  if (method === 'tools/list') {
    return send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  }
  if (method === 'tools/call') {
    const name = params?.name;
    const args = params?.arguments || {};
    try {
      if (name === 'velvet_draw_tonight') {
        const res = drawHand(args);
        return send({
          jsonrpc: '2.0',
          id,
          result: { content: [{ type: 'text', text: JSON.stringify(res, null, 2) }] }
        });
      }
      if (name === 'velvet_get_craft_guide') {
        const rel = GUIDES[args.topic];
        if (!rel) throw new Error(`Unknown topic: ${args.topic}`);
        const text = fs.readFileSync(path.join(__dirname, rel), 'utf8');
        return send({
          jsonrpc: '2.0',
          id,
          result: { content: [{ type: 'text', text }] }
        });
      }
      if (name === 'velvet_deck_stats') {
        const slots = SLOT_META.map((m, i) => ({ ...m, count: POOLS[i].length }));
        const totalCards = slots.reduce((a, s) => a + s.count, 0);
        const totalHands = slots.reduce((a, s) => a * s.count, 1);
        return send({
          jsonrpc: '2.0',
          id,
          result: {
            content: [{
              type: 'text',
              text: JSON.stringify({ totalCards, totalHands, slots, moods: MOOD_LABELS, heatLevels: Object.keys(HEAT_LEVELS) }, null, 2)
            }]
          }
        });
      }
      throw new Error(`Unknown tool: ${name}`);
    } catch (err) {
      return send({
        jsonrpc: '2.0',
        id,
        result: { isError: true, content: [{ type: 'text', text: String(err.message || err) }] }
      });
    }
  }
  if (id !== undefined) {
    send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', line => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    handleRequest(JSON.parse(trimmed));
  } catch (err) {
    send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: String(err.message || err) } });
  }
});
