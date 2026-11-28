import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFrontmatter } from '../scripts/lib/frontmatter.mjs';

const SAMPLE = [
  '---',
  'name: card-stack',
  'description: Stack of cards; top swipes away.',
  '  Use for testimonials.',
  'disable-model-invocation: true',
  'metadata:',
  '  category: component',
  '  aliases: [stacked-cards, deck]',
  '  deps: [none]   # or lenis',
  '  related: []',
  '  sources: ["https://a.b/c#x", "screenshot 2026-11-28"]',
  '  motion-verified: false',
  '  updated: 2026-11-28',
  '---',
  '',
  '# card-stack',
  '',
].join('\n');

test('parses scalars, folded description, booleans, lists and a nested map', () => {
  const { data, body } = parseFrontmatter(SAMPLE);
  assert.equal(data.name, 'card-stack');
  assert.equal(data.description, 'Stack of cards; top swipes away. Use for testimonials.');
  assert.equal(data['disable-model-invocation'], true);
  assert.deepEqual(data.metadata, {
    category: 'component',
    aliases: ['stacked-cards', 'deck'],
    deps: ['none'],
    related: [],
    sources: ['https://a.b/c#x', 'screenshot 2026-11-28'],
    'motion-verified': false,
    updated: '2026-11-28',
  });
  assert.equal(body, '# card-stack\n');
});

test('handles CRLF line endings', () => {
  const { data, body } = parseFrontmatter(SAMPLE.replace(/\n/g, '\r\n'));
  assert.equal(data.metadata.category, 'component');
  assert.equal(body, '# card-stack\n');
});

test('throws when frontmatter is missing', () => {
  assert.throws(() => parseFrontmatter('# no frontmatter\n'), /missing frontmatter/);
});

test('throws when frontmatter is unterminated', () => {
  assert.throws(() => parseFrontmatter('---\nname: x\n'), /unterminated frontmatter/);
});

test('throws on a line it cannot parse', () => {
  assert.throws(() => parseFrontmatter('---\n- just a list item\n---\n'), /cannot parse frontmatter line/);
});
