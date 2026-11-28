#!/usr/bin/env node
// Writes skills/vocab/INDEX.md from the frontmatter of every skill. Run from anywhere.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSkills } from './lib/collection.mjs';
import { renderIndex } from './lib/index-render.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skillsDir = join(root, 'skills');
const target = join(skillsDir, 'vocab', 'INDEX.md');
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, renderIndex(loadSkills(skillsDir)));
console.log(`wrote ${target}`);
