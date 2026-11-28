#!/usr/bin/env node
// npm run preview -- [name ...]  → .preview/<name>.html from each entry's Vanilla section.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSkills } from './lib/collection.mjs';
import { extractCode } from './lib/extract.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skillsDir = join(root, 'skills');
const want = process.argv.slice(2);
const entries = loadSkills(skillsDir).filter(s => s.kind === 'vocab' && s.body && (!want.length || want.includes(s.dir)));
const unknown = want.filter(n => !entries.some(s => s.dir === n));
if (unknown.length) { console.error(`unknown entry: ${unknown.join(', ')}`); process.exit(1); }
mkdirSync(join(root, '.preview'), { recursive: true });
let failed = 0;
for (const s of entries) {
  const code = extractCode(s, join(skillsDir, s.dir), 'html');
  if (!code) { console.error(`${s.dir}: no vanilla html found`); failed++; continue; }
  writeFileSync(join(root, '.preview', `${s.dir}.html`), code);
  console.log(`.preview/${s.dir}.html`);
}
process.exit(failed ? 1 : 0);
