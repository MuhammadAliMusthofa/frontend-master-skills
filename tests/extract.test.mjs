import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { firstFence, codeRef, extractCode } from '../scripts/lib/extract.mjs';
import { makeSkill, entryFrontmatter, entryBody } from './helpers.mjs';

test('firstFence returns the first block of the given language', () => {
  assert.equal(firstFence('x\n```css\na{}\n```\n```html\n<b></b>\n```\n', 'html'), '<b></b>\n');
  assert.equal(firstFence('no code', 'html'), null);
});

test('codeRef finds a code/ file reference with the right extension', () => {
  assert.equal(codeRef('see `code/CardStack.tsx` here', 'tsx'), 'code/CardStack.tsx');
  assert.equal(codeRef('see `code/CardStack.tsx` here', 'html'), null);
});

test('extractCode prefers inline code and falls back to the referenced file', () => {
  const inline = makeSkill('card-stack', entryFrontmatter({ name: 'card-stack' }) + entryBody('card-stack'));
  assert.match(extractCode(inline, '/nowhere', 'tsx'), /export default function CardStack/);
  assert.match(extractCode(inline, '/nowhere', 'html'), /^<!DOCTYPE html>/);

  const dir = mkdtempSync(join(tmpdir(), 'fm-'));
  mkdirSync(join(dir, 'code'));
  writeFileSync(join(dir, 'code', 'card-stack.html'), '<!DOCTYPE html><p>file</p>');
  const ref = makeSkill('card-stack', entryFrontmatter({ name: 'card-stack' }) + entryBody('card-stack', { vanilla: 'Full demo: `code/card-stack.html`' }), ['card-stack.html']);
  assert.equal(extractCode(ref, dir, 'html'), '<!DOCTYPE html><p>file</p>');
  assert.equal(extractCode(ref, '/nowhere', 'html'), null);
});
