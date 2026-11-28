import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { kindOf, loadSkills, headings, sectionsOf, sectionText } from '../scripts/lib/collection.mjs';
import { pascal } from '../scripts/lib/names.mjs';

test('kindOf classifies meta, style and vocab', () => {
  assert.equal(kindOf('vocab'), 'meta');
  assert.equal(kindOf('learn-and-update'), 'meta');
  assert.equal(kindOf('style-leonardo'), 'style');
  assert.equal(kindOf('card-stack'), 'vocab');
});

test('pascal converts kebab-case', () => {
  assert.equal(pascal('card-stack'), 'CardStack');
  assert.equal(pascal('fit-text'), 'FitText');
  assert.equal(pascal('grain-overlay'), 'GrainOverlay');
});

test('loadSkills reads folders sorted, flags missing files and parse errors, lists code files', () => {
  const root = mkdtempSync(join(tmpdir(), 'fm-'));
  mkdirSync(join(root, 'b-entry', 'code'), { recursive: true });
  writeFileSync(join(root, 'b-entry', 'SKILL.md'), '---\nname: b-entry\ndescription: B.\n---\n# b\n');
  writeFileSync(join(root, 'b-entry', 'code', 'BEntry.tsx'), 'x');
  mkdirSync(join(root, 'a-empty'));
  mkdirSync(join(root, 'c-broken'));
  writeFileSync(join(root, 'c-broken', 'SKILL.md'), 'no frontmatter');
  writeFileSync(join(root, 'stray.txt'), 'ignored');

  const skills = loadSkills(root);
  assert.deepEqual(skills.map(s => s.dir), ['a-empty', 'b-entry', 'c-broken']);
  assert.equal(skills[0].missing, true);
  assert.equal(skills[1].data.name, 'b-entry');
  assert.equal(skills[1].kind, 'vocab');
  assert.deepEqual(skills[1].codeFiles, ['BEntry.tsx']);
  assert.equal(skills[1].lineCount, 6);
  assert.match(skills[2].parseError, /missing frontmatter/);
});

const BODY = [
  '# x',
  '## One',
  'alpha',
  '```md',
  '## Not a heading',
  '```',
  '## Two',
  'beta',
].join('\n');

test('headings ignore lines inside code fences', () => {
  assert.deepEqual(headings(BODY), [{ title: 'One', line: 1 }, { title: 'Two', line: 6 }]);
  assert.deepEqual(sectionsOf(BODY), ['One', 'Two']);
});

test('sectionText returns the text between a heading and the next one', () => {
  assert.equal(sectionText(BODY, 'One'), 'alpha\n```md\n## Not a heading\n```');
  assert.equal(sectionText(BODY, 'Two'), 'beta');
  assert.equal(sectionText(BODY, 'Missing'), null);
});
