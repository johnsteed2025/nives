import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = process.argv[2] ?? '/app';
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
if (pkg.name !== '@home-mind/server' || pkg.version !== '0.24.0') throw new Error('Unexpected package version; expected Nives server 0.24.0');
const dir = path.join(root, 'dist', 'llm');
const target = path.join(dir, 'openai-client.js');
const helper = path.join(dir, 'web-search.js');
let source = fs.readFileSync(target, 'utf8');
if (source.includes('createWebSearch') || fs.existsSync(helper)) throw new Error('Patch already applied');
function replaceExact(before, after) {
  const hits = source.split(before).length - 1;
  if (hits !== 1) throw new Error('Expected exactly one anchor, found ' + hits + ': ' + before);
  source = source.replace(before, () => after);
}
replaceExact('import OpenAI from "openai";', 'import OpenAI from "openai";\nimport { WEB_SEARCH_TOOL, supportsWebSearch, createWebSearch } from "./web-search.js";');
replaceExact('const toolsUsed = [];', 'const toolsUsed = [];\n        const webSearch = createWebSearch(this.client, this.config);');
replaceExact('const toolResult = await handleToolCall(this.ha, tc.function.name, args, toolCtx);', 'const toolResult = tc.function.name === "web_search" ? await webSearch(args) : await handleToolCall(this.ha, tc.function.name, args, toolCtx);');
replaceExact('tools: OPENAI_TOOLS,', 'tools: supportsWebSearch(this.client, this.config) ? [...OPENAI_TOOLS, WEB_SEARCH_TOOL] : OPENAI_TOOLS,');
fs.writeFileSync(target, source);
fs.copyFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'web-search.js'), helper);
console.log('Patched OpenAI conversation tool list and dispatcher only.');
