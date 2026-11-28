import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateCollection } from '../scripts/lib/validate-rules.mjs';
import { renderIndex } from '../scripts/lib/index-render.mjs';
import { entryFrontmatter, entryBody, styleText, makeSkill, validCollection, replaceSkill } from './helpers.mjs';

const run = (skills, indexText = renderIndex(skills)) =>
  validateCollection(skills, { indexText, expectedIndex: renderIndex(skills) });
const card = (fm = {}, body = {}, codeFiles = []) =>
  makeSkill('card-stack', entryFrontmatter({ name: 'card-stack', aliases: ['deck'], related: ['tilt-card'], ...fm }) + entryBody('card-stack', body), codeFiles);
const errorsWith = (skill) => run(replaceSkill(validCollection(), skill)).errors.join('\n');

test('a valid collection has no errors or warnings', () => {
  assert.deepEqual(run(validCollection()), { errors: [], warnings: [] });
});

test('name must equal folder and be kebab-case', () => {
  assert.match(errorsWith(card({ name: 'cardstack' })), /card-stack: name "cardstack" must equal folder name/);
  const bad = makeSkill('Bad_Name', entryFrontmatter({ name: 'Bad_Name' }) + entryBody('bad-name'));
  assert.match(run([...validCollection(), bad]).errors.join('\n'), /Bad_Name: folder name must be kebab-case/);
});

test('vocabulary entries must disable model invocation', () => {
  assert.match(errorsWith(card({ disable: false })), /disable-model-invocation: true/);
});

test('category and deps are checked against the allowed lists', () => {
  assert.match(errorsWith(card({ category: 'widget' })), /metadata.category "widget" must be one of/);
  assert.match(errorsWith(card({ deps: ['jquery'] })), /metadata.deps "jquery" is not allowed/);
  assert.match(errorsWith(card({ deps: ['none', 'motion'] })), /cannot mix "none"/);
});

test('aliases must not collide with other names or aliases', () => {
  assert.match(errorsWith(card({ aliases: ['tilt-card'] })), /alias "tilt-card" collides with tilt-card/);
  const tilt = makeSkill('tilt-card', entryFrontmatter({ name: 'tilt-card', category: 'interaction', aliases: ['deck'] }) + entryBody('tilt-card'));
  assert.match(errorsWith(tilt), /tilt-card: alias "deck" collides with card-stack/);
});

test('related entries must exist', () => {
  assert.match(errorsWith(card({ related: ['ghost'] })), /related "ghost" is not an existing entry/);
});

test('motion-verified and updated are required in the right format', () => {
  assert.match(errorsWith(card({ motionVerified: 'maybe' })), /motion-verified must be true or false/);
  assert.match(errorsWith(card({ updated: '28-11-2026' })), /updated must be YYYY-MM-DD/);
});

test('required sections must all be present and in order', () => {
  const order = ['What it is', 'When to use / when not', 'Recipe', 'The numbers', 'React / Next.js + Tailwind',
    'Vanilla HTML/CSS/JS', 'Accessibility & reduced motion', 'Mobile & performance', 'Variants', 'Verify'];
  assert.match(errorsWith(card({}, { order })), /sections out of order/);
  assert.match(errorsWith(card({}, { order: order.filter(t => t !== 'Variants') })), /missing sections: Variants/);
});

test('React code must export the PascalCase component', () => {
  assert.match(errorsWith(card({}, { exportName: 'Cards' })), /export default function CardStack/);
});

test('code may live in code/ when the referenced file exists', () => {
  const ref = 'See `code/CardStack.tsx`.';
  assert.doesNotMatch(errorsWith(card({}, { react: ref }, ['CardStack.tsx'])), /React section/);
  assert.match(errorsWith(card({}, { react: ref }, [])), /React section needs a ```tsx block/);
});

test('vanilla code must be a full document', () => {
  assert.match(errorsWith(card({}, { vanilla: '```html\n<div></div>\n```' })), /must be a full document/);
});

test('styles must stay invocable and use existing entries', () => {
  assert.match(errorsWith(makeSkill('style-demo', styleText('style-demo', ['card-stack', 'ghost']))), /uses "ghost" is not an existing entry/);
  assert.match(errorsWith(makeSkill('style-demo', styleText('style-demo', ['card-stack'], { disable: true }))), /must stay model-invocable/);
});

test('meta skills must exist', () => {
  const skills = validCollection().filter(s => s.dir !== 'vocab');
  assert.match(run(skills).errors.join('\n'), /vocab: required meta skill is missing/);
});

test('missing SKILL.md and parse errors are reported', () => {
  const skills = [...validCollection(), { dir: 'empty', kind: 'vocab', missing: true }, { dir: 'broken', kind: 'vocab', parseError: 'unterminated frontmatter' }];
  const out = run(skills).errors.join('\n');
  assert.match(out, /empty: missing SKILL.md/);
  assert.match(out, /broken: frontmatter: unterminated frontmatter/);
});

test('stale or missing INDEX.md is an error', () => {
  assert.match(run(validCollection(), 'stale').errors.join('\n'), /INDEX.md is out of date/);
  assert.match(run(validCollection(), null).errors.join('\n'), /INDEX.md is missing/);
});

test('long files and empty sources are warnings, not errors', () => {
  const long = { ...card(), lineCount: 301 };
  const r1 = run(replaceSkill(validCollection(), long));
  assert.deepEqual(r1.errors, []);
  assert.match(r1.warnings.join('\n'), /card-stack: SKILL.md has 301 lines/);
  const r2 = run(replaceSkill(validCollection(), card({ sources: [] })));
  assert.match(r2.warnings.join('\n'), /card-stack: metadata.sources is empty/);
});
