import { parseFrontmatter } from '../scripts/lib/frontmatter.mjs';
import { kindOf } from '../scripts/lib/collection.mjs';
import { pascal } from '../scripts/lib/names.mjs';

export function entryFrontmatter({
  name, description = `${name} description. Use for tests.`, disable = true, category = 'component',
  aliases = [], deps = ['none'], related = [], sources = ['https://example.com'],
  motionVerified = 'false', updated = '2026-11-28',
}) {
  return [
    '---', `name: ${name}`, `description: ${description}`,
    ...(disable ? ['disable-model-invocation: true'] : []),
    'metadata:', `  category: ${category}`, `  aliases: [${aliases.join(', ')}]`, `  deps: [${deps.join(', ')}]`,
    `  related: [${related.join(', ')}]`, `  sources: [${sources.map(s => `"${s}"`).join(', ')}]`,
    `  motion-verified: ${motionVerified}`, `  updated: ${updated}`, '---', '',
  ].join('\n');
}

export function entryBody(name, { exportName = pascal(name), order = null, react = null, vanilla = null } = {}) {
  const sections = {
    'What it is': 'A thing.',
    'When to use / when not': '- Use: tests',
    'The numbers': '| a | 1 | (estimated) |',
    'Recipe': '1. Do it.',
    'React / Next.js + Tailwind': react ?? ['```tsx', '"use client";', `export default function ${exportName}() { return <div />; }`, '```'].join('\n'),
    'Vanilla HTML/CSS/JS': vanilla ?? ['```html', '<!DOCTYPE html>', '<html><body></body></html>', '```'].join('\n'),
    'Accessibility & reduced motion': 'Static.',
    'Mobile & performance': 'Fine.',
    'Variants': 'None.',
    'Verify': 'Look.',
  };
  const titles = order ?? Object.keys(sections);
  return [`# ${name}`, '', ...titles.flatMap(t => [`## ${t}`, '', sections[t], ''])].join('\n');
}

export function styleText(name, uses, { disable = false } = {}) {
  return [
    '---', `name: ${name}`, 'description: Demo style. Use for tests.', ...(disable ? ['disable-model-invocation: true'] : []),
    'metadata:', `  uses: [${uses.join(', ')}]`, '---', '', `# ${name}`, '',
    ...['Design DNA', 'Tokens', 'Page recipe', 'Integration rules', 'Gotchas'].flatMap(t => [`## ${t}`, '', 'x', '']),
  ].join('\n');
}

export function makeSkill(dir, text, codeFiles = []) {
  const { data, body } = parseFrontmatter(text);
  return { dir, kind: kindOf(dir), data, body, lineCount: text.split('\n').length, codeFiles };
}

export function validCollection() {
  return [
    makeSkill('auto', '---\nname: auto\ndescription: Update the plugin.\n---\n# auto\n'),
    makeSkill('card-stack', entryFrontmatter({ name: 'card-stack', aliases: ['deck'], related: ['tilt-card'] }) + entryBody('card-stack')),
    makeSkill('learn-and-update', '---\nname: learn-and-update\ndescription: Learn things.\n---\n# learn\n'),
    makeSkill('style-demo', styleText('style-demo', ['card-stack', 'tilt-card'])),
    makeSkill('tilt-card', entryFrontmatter({ name: 'tilt-card', category: 'interaction' }) + entryBody('tilt-card')),
    makeSkill('vocab', '---\nname: vocab\ndescription: Router.\n---\n# vocab\n'),
  ];
}

export const replaceSkill = (skills, skill) => skills.map(s => (s.dir === skill.dir ? skill : s));
