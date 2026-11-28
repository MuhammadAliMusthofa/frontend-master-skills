#!/usr/bin/env node
// Validates every skill in skills/. Exit 1 on errors. Run from anywhere.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSkills } from './lib/collection.mjs';
import { renderIndex } from './lib/index-render.mjs';
import { validateCollection } from './lib/validate-rules.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skillsDir = join(root, 'skills');
const indexPath = join(skillsDir, 'vocab', 'INDEX.md');
const skills = loadSkills(skillsDir);
const indexText = existsSync(indexPath) ? readFileSync(indexPath, 'utf8').replace(/\r\n/g, '\n') : null;
const { errors, warnings } = validateCollection(skills, { indexText, expectedIndex: renderIndex(skills) });
for (const w of warnings) console.warn(`warn  ${w}`);
for (const e of errors) console.error(`error ${e}`);
console.log(`${skills.length} skills · ${errors.length} errors · ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
