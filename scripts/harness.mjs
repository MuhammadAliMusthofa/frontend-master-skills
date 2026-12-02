#!/usr/bin/env node
// npm run harness -- [name ...]  → harness/src/generated/<Pascal>.tsx + registry.tsx
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSkills, sectionText } from './lib/collection.mjs';
import { extractCode } from './lib/extract.mjs';
import { pascal } from './lib/names.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skillsDir = join(root, 'skills');
const genDir = join(root, 'harness', 'src', 'generated');
const want = process.argv.slice(2);
const entries = loadSkills(skillsDir).filter(s => s.kind === 'vocab' && s.body && (!want.length || want.includes(s.dir)));
const unknown = want.filter(n => !entries.some(s => s.dir === n));
if (unknown.length) { console.error(`unknown entry: ${unknown.join(', ')}`); process.exit(1); }
rmSync(genDir, { recursive: true, force: true });
mkdirSync(genDir, { recursive: true });
const done = [];
let failed = 0;
for (const s of entries) {
  const code = extractCode(s, join(skillsDir, s.dir), 'tsx');
  if (!code) { console.error(`${s.dir}: no React tsx found`); failed++; continue; }
  writeFileSync(join(genDir, `${pascal(s.dir)}.tsx`), code);
  const recipe = sectionText(s.body, 'Recipe')?.trim();
  const prompt = [
    `Implement the ${s.dir} effect in my frontend. ${s.data.description}`,
    'Use the existing project stack and design tokens. Preserve keyboard access, respect prefers-reduced-motion, and verify the result on desktop and mobile.',
    recipe && `Implementation recipe:\n${recipe}`,
  ].filter(Boolean).join('\n\n');
  done.push({ name: s.dir, description: s.data.description, category: s.data.metadata.category, prompt });
}
const registry = [
  'import type { ComponentType } from "react";',
  ...done.map(({ name }) => `import ${pascal(name)} from "./${pascal(name)}";`),
  '',
  'export const entries: { name: string; description: string; category: string; prompt: string; Component: ComponentType }[] = [',
  ...done.map(({ name, description, category, prompt }) =>
    `  { name: ${JSON.stringify(name)}, description: ${JSON.stringify(description)}, category: ${JSON.stringify(category)}, prompt: ${JSON.stringify(prompt)}, Component: ${pascal(name)} },`),
  '];',
  '',
].join('\n');
writeFileSync(join(genDir, 'registry.tsx'), registry);
console.log(`generated ${done.length} components in harness/src/generated`);
process.exit(failed ? 1 : 0);
