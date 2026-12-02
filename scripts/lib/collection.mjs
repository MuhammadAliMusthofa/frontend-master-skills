import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parseFrontmatter } from './frontmatter.mjs';

export const META_SKILLS = ['vocab', 'learn-and-update', 'auto'];
export const CATEGORIES = ['layout', 'component', 'motion', 'scroll', 'interaction', 'text', 'background', 'navigation'];
export const ALLOWED_DEPS = ['none', 'lenis', 'motion', 'gsap'];
export const REQUIRED_SECTIONS = [
  'What it is', 'When to use / when not', 'The numbers', 'Recipe',
  'React / Next.js + Tailwind', 'Vanilla HTML/CSS/JS',
  'Accessibility & reduced motion', 'Mobile & performance', 'Variants', 'Verify',
];
export const STYLE_SECTIONS = ['Design DNA', 'Tokens', 'Page recipe', 'Integration rules', 'Gotchas'];

export function kindOf(dir) {
  if (META_SKILLS.includes(dir)) return 'meta';
  if (dir.startsWith('style-')) return 'style';
  return 'vocab';
}

export function loadSkills(skillsDir) {
  if (!existsSync(skillsDir)) return [];
  return readdirSync(skillsDir)
    .filter(d => statSync(join(skillsDir, d)).isDirectory())
    .sort()
    .map(dir => {
      const kind = kindOf(dir);
      const file = join(skillsDir, dir, 'SKILL.md');
      if (!existsSync(file)) return { dir, kind, missing: true };
      const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
      const codeDir = join(skillsDir, dir, 'code');
      const codeFiles = existsSync(codeDir) ? readdirSync(codeDir).sort() : [];
      try {
        const { data, body } = parseFrontmatter(text);
        return { dir, kind, data, body, lineCount: text.split('\n').length, codeFiles };
      } catch (e) {
        return { dir, kind, parseError: e.message };
      }
    });
}

export function headings(body) {
  const out = [];
  let fence = false;
  body.split('\n').forEach((line, i) => {
    if (/^(```|~~~)/.test(line)) { fence = !fence; return; }
    if (fence) return;
    const m = line.match(/^## (.+?)\s*$/);
    if (m) out.push({ title: m[1], line: i });
  });
  return out;
}

export const sectionsOf = body => headings(body).map(h => h.title);

export function sectionText(body, title) {
  const hs = headings(body);
  const idx = hs.findIndex(h => h.title === title);
  if (idx === -1) return null;
  const lines = body.split('\n');
  const end = idx + 1 < hs.length ? hs[idx + 1].line : lines.length;
  return lines.slice(hs[idx].line + 1, end).join('\n').replace(/\n+$/, '');
}
