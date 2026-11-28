#!/usr/bin/env node
// npm run verify -- [name ...]  → runs the `npm run …` lines of each entry's Verify bash block; exit 1 if any fail.
import { execSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSkills, sectionText } from './lib/collection.mjs';
import { firstFence } from './lib/extract.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const want = process.argv.slice(2);
const entries = loadSkills(join(root, 'skills')).filter(s => s.kind === 'vocab' && s.body && (!want.length || want.includes(s.dir)));
const unknown = want.filter(n => !entries.some(s => s.dir === n));
if (unknown.length) { console.error(`unknown entry: ${unknown.join(', ')}`); process.exit(1); }
const failed = [];
for (const s of entries) {
  const block = firstFence(sectionText(s.body, 'Verify') ?? '', 'bash') ?? '';
  const cmds = block.split('\n').map(l => l.trim()).filter(l => l.startsWith('npm run '));
  if (!cmds.length) { console.error(`${s.dir}: no npm run commands in Verify`); failed.push(s.dir); continue; }
  console.log(`\n▶ ${s.dir}`);
  for (const cmd of cmds) {
    // call the script directly (npm run adds seconds of overhead per call on Windows)
    const direct = cmd.replace(/^npm run (\S+)(?: --)?/, (_, s) => `node scripts/${s}.mjs`);
    try { execSync(direct, { cwd: root, stdio: 'inherit' }); }
    catch { failed.push(s.dir); break; }
  }
}
console.log(failed.length ? `\nfailed: ${failed.join(', ')}` : `\nall ${entries.length} entries verified`);
process.exit(failed.length ? 1 : 0);
