# frontend-master Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the `frontend-master` Claude Code plugin: a growing vocabulary of modern UI components/animations/effects, each callable as `/frontend-master:<name>`, plus a router (`vocab`), a learner (`learn-and-update`) and style skills (starting with `style-leonardo`).

**Architecture:** One git repo that is both a plugin and a marketplace. Vocabulary entries are skills with `disable-model-invocation: true` (only called explicitly, so they cost no context); one auto-triggering router skill reads a generated `INDEX.md` to find entries for vague requests. Dependency-free Node scripts parse frontmatter, build the index and validate the collection; dev-only tooling extracts each entry's vanilla demo for headless-Chrome screenshots and each React component into a Next.js harness for a build check.

**Tech Stack:** Node ≥ 18 ESM scripts (`node:test`, no runtime deps), playwright-core (dev only, drives installed Chrome), Next.js 16.4 + React 19 + Tailwind v4 harness, Lenis 1.3 / Motion 14 / GSAP 3.15 where an entry allows them, Claude Code CLI 2.1 (`claude plugin validate`, `--plugin-dir`).

**Spec:** `docs/superpowers/specs/2026-11-28-frontend-master-design.md`

## Global Constraints

- Repo root: `D:\learning\frontend-master` (already `git init`ed on `main`, spec committed). All paths below are relative to it.
- Plugin name `frontend-master`; skill folders flat under `skills/`; reserved names `vocab`, `learn-and-update`; styles are `style-<name>`.
- Names: kebab-case English describing what is seen (`card-stack`, not `cool-cards`).
- Categories (exact): `layout`, `component`, `motion`, `scroll`, `interaction`, `text`, `background`, `navigation`.
- Allowed `metadata.deps` (exact): `none`, `lenis`, `motion`, `gsap`. Native CSS/WAAPI/rAF first.
- Entry content in English. Ten required `##` sections in this order: `What it is`, `When to use / when not`, `The numbers`, `Recipe`, `React / Next.js + Tailwind`, `Vanilla HTML/CSS/JS`, `Accessibility & reduced motion`, `Mobile & performance`, `Variants`, `Verify`.
- Every number in `The numbers` is tagged *(measured)* or *(estimated)*.
- Target ≤ ~300 lines per SKILL.md; longer code goes to `skills/<name>/code/` and is referenced as `` `code/<File>.tsx` `` / `` `code/<name>.html` ``.
- React block: one ```` ```tsx ```` fence, starts with `"use client";`, contains `export default function <PascalName>`, every prop optional with demo defaults (the harness renders `<PascalName />` with no props). Only imports: `react`, `lenis`, `lenis/react`, `motion/react`, `gsap`, `gsap/ScrollTrigger` — and only those the entry's `deps` list.
- Vanilla block: one ```` ```html ```` fence holding a full document starting `<!DOCTYPE html>`. Libraries only from pinned CDNs: `https://unpkg.com/lenis@1.3.29/dist/lenis.min.js`, `https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js` (+ `/dist/ScrollTrigger.min.js`). No remote images: use CSS gradients / inline SVG for demo media.
- Never use a reference site's name, logo, artwork, copy or paid fonts. Free substitutes: Archivo (display), DM Sans (body) from Google Fonts.
- Animate `transform`/`opacity` wherever possible; every effect has a `prefers-reduced-motion: reduce` fallback.
- Scripts in `scripts/` that the plugin uses at runtime (`build-index.mjs`, `validate.mjs` and `scripts/lib/*`) have zero npm dependencies. `playwright-core` is a devDependency used only by `scripts/shoot.mjs`.
- `.gitattributes` forces LF; scripts still normalise CRLF when reading.
- Every commit message ends with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` (pass it as a second `-m`).
- Steps marked **ASK USER** change things outside the repo or publish; do them only after an explicit yes in chat.
- Sources for Leonardo-derived entries are under `C:\Users\ERLIT067\.claude\skills\frontend-leonardo-ai\` (abbreviated `LEO/`) and the working React ports in `D:\learning\Brainnix-2\src\components\` (abbreviated `BRX/`). Do not delete `LEO/` before Task 23.

## File map

| Path | Responsibility |
|---|---|
| `.claude-plugin/plugin.json` | plugin manifest |
| `.claude-plugin/marketplace.json` | marketplace listing this repo as the one plugin |
| `package.json` | npm scripts (`test`, `index`, `validate`, `preview`, `harness`, `shoot`), devDependency playwright-core |
| `.gitignore`, `.gitattributes` | ignore build output; force LF |
| `scripts/lib/frontmatter.mjs` | `parseFrontmatter(text)` — YAML subset parser |
| `scripts/lib/collection.mjs` | constants, `kindOf`, `loadSkills`, `headings`, `sectionsOf`, `sectionText` |
| `scripts/lib/names.mjs` | `pascal(name)` |
| `scripts/lib/extract.mjs` | `firstFence`, `codeRef`, `extractCode` |
| `scripts/lib/index-render.mjs` | `renderIndex(skills)` |
| `scripts/lib/validate-rules.mjs` | `validateCollection(skills, opts)` |
| `scripts/build-index.mjs` | CLI: write `skills/vocab/INDEX.md` |
| `scripts/validate.mjs` | CLI: print errors/warnings, exit 1 on errors |
| `scripts/preview.mjs` | CLI: write `.preview/<name>.html` from vanilla blocks |
| `scripts/harness.mjs` | CLI: write `harness/src/generated/*` from React blocks |
| `scripts/shoot.mjs` | CLI: headless-Chrome screenshots + console/overflow check |
| `tests/*.test.mjs`, `tests/helpers.mjs` | node:test suites |
| `harness/` | Next.js app that builds every React component |
| `templates/entry.md`, `templates/style.md` | authoring skeletons |
| `skills/vocab/` | router SKILL.md + generated INDEX.md |
| `skills/learn-and-update/` | learner SKILL.md + `references/{inspect-website,inspect-media,naming}.md` |
| `skills/style-leonardo/` | style SKILL.md + `assets/starter.html` |
| `skills/<entry>/SKILL.md` | 30 vocabulary entries (18 Leonardo-derived + 12 modern) |
| `README.md` | install, use, catalogue |

---

## Phase 0 — Infrastructure

### Task 1: Repo scaffold and plugin manifests

**Files:**
- Create: `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `package.json`, `.gitignore`, `.gitattributes`, `README.md` (stub)
- Modify: `docs/superpowers/specs/2026-11-28-frontend-master-design.md` (§7 step 1, §10 step 3)

**Interfaces:**
- Produces: npm script names used by every later task: `npm test`, `npm run index`, `npm run validate`, `npm run preview -- <name...>`, `npm run harness -- <name...>`, `npm run shoot -- <file> --out <dir> ...`.

- [ ] **Step 1: Write the manifests and config**

`.claude-plugin/plugin.json`:
```json
{
  "name": "frontend-master",
  "description": "A growing vocabulary of modern UI components, animations and effects. Call one with /frontend-master:<name>, browse with /frontend-master:vocab, add more with /frontend-master:learn-and-update.",
  "version": "0.1.0",
  "author": { "name": "Ali Ryu" },
  "keywords": ["frontend", "animation", "ui", "components", "design-vocabulary"]
}
```

`.claude-plugin/marketplace.json`:
```json
{
  "name": "frontend-master",
  "owner": { "name": "Ali Ryu" },
  "plugins": [
    {
      "name": "frontend-master",
      "source": "./",
      "description": "Modern UI vocabulary: components, animations and effects as callable skills.",
      "version": "0.1.0"
    }
  ]
}
```

`package.json`:
```json
{
  "name": "frontend-master",
  "private": true,
  "type": "module",
  "engines": { "node": ">=18" },
  "scripts": {
    "test": "node --test",
    "index": "node scripts/build-index.mjs",
    "validate": "node scripts/validate.mjs",
    "preview": "node scripts/preview.mjs",
    "harness": "node scripts/harness.mjs",
    "shoot": "node scripts/shoot.mjs"
  },
  "devDependencies": { "playwright-core": "^1.65.1" }
}
```

`.gitignore`:
```
node_modules/
.preview/
.shots/
.parity/
harness/node_modules/
harness/.next/
harness/next-env.d.ts
harness/tsconfig.tsbuildinfo
harness/src/generated/
```

`.gitattributes`:
```
* text=auto eol=lf
*.png binary
*.jpg binary
```

`README.md` (stub, finished in Task 21):
```markdown
# frontend-master

Modern UI vocabulary for Claude Code. Work in progress — see docs/superpowers/specs/.
```

- [ ] **Step 2: Patch the spec for the two loading facts found while planning**

In `docs/superpowers/specs/2026-11-28-frontend-master-design.md` §7 step 1, replace the "Cari repo" bullet text with:
```markdown
1. **Cari repo:** urutan: (a) env `FRONTEND_MASTER_REPO`; (b) plugin root skill ini sendiri (dua folder di atas base directory skill) kalau berisi `.git` dan `scripts/validate.mjs` — ini berlaku saat plugin dimuat langsung dari repo (`--plugin-dir` atau junction di `~/.claude/skills/frontend-master`); (c) tanya path ke pengguna. Jangan pernah menulis ke `~/.claude/plugins/cache`. Jalankan `git pull` (kalau ada remote) sebelum menulis.
```
In §10 step 3, append:
```markdown
   Uji cepat tanpa install permanen: `claude -p --plugin-dir D:\learning\frontend-master "<prompt>"`. Mode pengembangan permanen (opsional, butuh izin): junction `~/.claude/skills/frontend-master` → repo, dimuat sebagai `frontend-master@skills-dir`.
```

In §9, change "17 entri + style" to "18 entri + style" (the table lists 18 names).

- [ ] **Step 3: Install dev dependency**

Run: `cd /d/learning/frontend-master && npm install`
Expected: `added 1 package` (playwright-core), `package-lock.json` created.

- [ ] **Step 4: Validate the manifests**

Run: `claude plugin validate .`
Expected: exits 0; no errors about `plugin.json` or `marketplace.json` (a warning that no skills exist yet is acceptable). If `owner` or `source` is rejected, fix the field the message names and re-run.

- [ ] **Step 5: Commit**

```bash
git add .claude-plugin package.json package-lock.json .gitignore .gitattributes README.md docs/superpowers/specs
git commit -m "chore: scaffold frontend-master plugin and marketplace" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Frontmatter parser and collection loader

**Files:**
- Create: `scripts/lib/frontmatter.mjs`, `scripts/lib/collection.mjs`, `scripts/lib/names.mjs`
- Test: `tests/frontmatter.test.mjs`, `tests/collection.test.mjs`

**Interfaces:**
- Produces:
  - `parseFrontmatter(text: string) → { data: object, body: string }` — throws `Error('missing frontmatter: file must start with ---')` / `Error('unterminated frontmatter')`.
  - `CATEGORIES: string[]`, `ALLOWED_DEPS: string[]`, `REQUIRED_SECTIONS: string[]`, `STYLE_SECTIONS: string[]`, `META_SKILLS: string[]`
  - `kindOf(dir: string) → 'meta' | 'style' | 'vocab'`
  - `loadSkills(skillsDir: string) → Skill[]` sorted by dir, where `Skill = { dir, kind, data?, body?, lineCount?, codeFiles?, missing?, parseError? }`
  - `headings(body) → {title, line}[]` (ignores lines inside code fences), `sectionsOf(body) → string[]`, `sectionText(body, title) → string | null`
  - `pascal(name: string) → string` (`card-stack` → `CardStack`)

- [ ] **Step 1: Write the failing tests**

`tests/frontmatter.test.mjs`:
```js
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
```

`tests/collection.test.mjs`:
```js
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
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL — `Cannot find module .../scripts/lib/frontmatter.mjs` (and collection/names).

- [ ] **Step 3: Implement**

`scripts/lib/frontmatter.mjs`:
```js
// Minimal YAML-subset parser for SKILL.md frontmatter:
// key: scalar | key: [a, "b"] | key: (nested map, indented) | folded continuation lines | # comments.
export function parseFrontmatter(text) {
  const src = text.replace(/\r\n/g, '\n');
  if (!src.startsWith('---\n')) throw new Error('missing frontmatter: file must start with ---');
  const m = /\n---[ \t]*(?:\n|$)/.exec(src.slice(3));
  if (!m) throw new Error('unterminated frontmatter');
  const head = src.slice(4, 3 + m.index);
  const body = src.slice(3 + m.index + m[0].length).replace(/^\n+/, '');
  return { data: parseBlock(head.split('\n')), body };
}

const indentOf = line => line.match(/^ */)[0].length;

function stripComment(line) {
  let q = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) { if (ch === q) q = null; }
    else if (ch === '"' || ch === "'") q = ch;
    else if (ch === '#' && (i === 0 || line[i - 1] === ' ')) return line.slice(0, i).replace(/\s+$/, '');
  }
  return line;
}

const unquote = s => (/^(["']).*\1$/.test(s) ? s.slice(1, -1) : s);

function splitList(s) {
  const out = [];
  let cur = '', q = null;
  for (const ch of s) {
    if (q) { if (ch === q) q = null; cur += ch; }
    else if (ch === '"' || ch === "'") { q = ch; cur += ch; }
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

function parseScalar(raw) {
  const v = raw.trim();
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (v.startsWith('[') && v.endsWith(']')) {
    const inner = v.slice(1, -1).trim();
    return inner ? splitList(inner).map(s => unquote(s.trim())) : [];
  }
  return unquote(v);
}

function parseBlock(lines) {
  const data = {};
  let i = 0;
  while (i < lines.length) {
    const line = stripComment(lines[i]);
    if (!line.trim()) { i++; continue; }
    const base = indentOf(line);
    const m = line.trim().match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) throw new Error(`cannot parse frontmatter line: "${lines[i]}"`);
    const [, key, rest] = m;
    i++;
    const child = [];
    while (i < lines.length && (lines[i].trim() === '' || indentOf(lines[i]) > base)) child.push(lines[i++]);
    const nonEmpty = child.filter(l => l.trim());
    if (rest === '' && nonEmpty.length) {
      const min = Math.min(...nonEmpty.map(indentOf));
      data[key] = parseBlock(nonEmpty.map(l => l.slice(min)));
    } else if (nonEmpty.length) {
      data[key] = [rest, ...nonEmpty.map(l => stripComment(l).trim())].join(' ').trim();
    } else {
      data[key] = parseScalar(rest);
    }
  }
  return data;
}
```

`scripts/lib/names.mjs`:
```js
export const pascal = name => name.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join('');
```

`scripts/lib/collection.mjs`:
```js
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parseFrontmatter } from './frontmatter.mjs';

export const META_SKILLS = ['vocab', 'learn-and-update'];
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
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: PASS, all tests in both files green.

- [ ] **Step 5: Commit**

```bash
git add scripts/lib tests
git commit -m "feat: frontmatter parser and skill collection loader" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Index renderer and `build-index` CLI

**Files:**
- Create: `scripts/lib/index-render.mjs`, `scripts/build-index.mjs`, `tests/helpers.mjs`
- Test: `tests/index-render.test.mjs`

**Interfaces:**
- Consumes: `loadSkills`, `CATEGORIES` (Task 2), `parseFrontmatter`, `kindOf`.
- Produces:
  - `renderIndex(skills: Skill[]) → string` (exact format below; ends with `\n`)
  - `tests/helpers.mjs`: `entryFrontmatter(opts)`, `entryBody(name)`, `styleText(name, uses)`, `makeSkill(dir, text, codeFiles?)`, `validCollection()`, `replaceSkill(skills, skill)` — reused by Task 4 tests.

- [ ] **Step 1: Write the test helpers**

`tests/helpers.mjs`:
```js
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
    makeSkill('card-stack', entryFrontmatter({ name: 'card-stack', aliases: ['deck'], related: ['tilt-card'] }) + entryBody('card-stack')),
    makeSkill('learn-and-update', '---\nname: learn-and-update\ndescription: Learn things.\n---\n# learn\n'),
    makeSkill('style-demo', styleText('style-demo', ['card-stack', 'tilt-card'])),
    makeSkill('tilt-card', entryFrontmatter({ name: 'tilt-card', category: 'interaction' }) + entryBody('tilt-card')),
    makeSkill('vocab', '---\nname: vocab\ndescription: Router.\n---\n# vocab\n'),
  ];
}

export const replaceSkill = (skills, skill) => skills.map(s => (s.dir === skill.dir ? skill : s));
```

- [ ] **Step 2: Write the failing test**

`tests/index-render.test.mjs`:
```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderIndex } from '../scripts/lib/index-render.mjs';
import { validCollection } from './helpers.mjs';

test('renders entries grouped by category in CATEGORIES order, then styles', () => {
  assert.equal(renderIndex(validCollection()), [
    '# frontend-master index',
    '',
    '<!-- generated by scripts/build-index.mjs — do not edit by hand. entries: 2 · styles: 1 -->',
    '',
    '## component',
    '',
    '- card-stack — card-stack description. Use for tests. — aliases: deck — deps: none',
    '',
    '## interaction',
    '',
    '- tilt-card — tilt-card description. Use for tests. — deps: none',
    '',
    '## styles',
    '',
    '- style-demo — Demo style. Use for tests.',
    '',
  ].join('\n'));
});

test('shows a placeholder when there are no styles and skips broken skills', () => {
  const skills = validCollection().filter(s => s.dir !== 'style-demo').concat({ dir: 'zz', kind: 'vocab', missing: true });
  const out = renderIndex(skills);
  assert.match(out, /entries: 2 · styles: 0/);
  assert.match(out, /## styles\n\n_none yet_\n$/);
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `Cannot find module .../scripts/lib/index-render.mjs`.

- [ ] **Step 4: Implement**

`scripts/lib/index-render.mjs`:
```js
import { CATEGORIES } from './collection.mjs';

const oneLine = s => String(s ?? '').replace(/\s+/g, ' ').trim();

function entryLine(s) {
  const m = s.data.metadata || {};
  const aliases = Array.isArray(m.aliases) && m.aliases.length ? ` — aliases: ${m.aliases.join(', ')}` : '';
  const deps = Array.isArray(m.deps) && m.deps.length ? m.deps.join(', ') : 'none';
  return `- ${s.data.name} — ${oneLine(s.data.description)}${aliases} — deps: ${deps}`;
}

export function renderIndex(skills) {
  const vocab = skills.filter(s => s.kind === 'vocab' && s.data);
  const styles = skills.filter(s => s.kind === 'style' && s.data);
  const out = [
    '# frontend-master index',
    '',
    `<!-- generated by scripts/build-index.mjs — do not edit by hand. entries: ${vocab.length} · styles: ${styles.length} -->`,
    '',
  ];
  for (const cat of CATEGORIES) {
    const items = vocab.filter(s => s.data.metadata?.category === cat);
    if (!items.length) continue;
    out.push(`## ${cat}`, '', ...items.map(entryLine), '');
  }
  out.push('## styles', '');
  if (styles.length) out.push(...styles.map(s => `- ${s.data.name} — ${oneLine(s.data.description)}`));
  else out.push('_none yet_');
  out.push('');
  return out.join('\n');
}
```

`scripts/build-index.mjs`:
```js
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
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add scripts tests
git commit -m "feat: generated vocabulary index" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Collection validator and `validate` CLI

**Files:**
- Create: `scripts/lib/extract.mjs` (only `firstFence` and `codeRef` are needed here; `extractCode` is added in Task 5), `scripts/lib/validate-rules.mjs`, `scripts/validate.mjs`
- Test: `tests/validate.test.mjs`

**Interfaces:**
- Consumes: Task 2 constants and section helpers, `pascal`, `renderIndex`, test helpers from Task 3.
- Produces:
  - `firstFence(text, lang) → string | null` (content of the first ```` ```lang ```` fence)
  - `codeRef(text, lang) → string | null` (first `` `code/<file>.<ext>` `` mention; `lang` is `html` or `tsx`)
  - `validateCollection(skills, { indexText: string|null, expectedIndex: string }) → { errors: string[], warnings: string[] }` — each message is `"<dir>: <text>"`.

- [ ] **Step 1: Write the failing tests**

`tests/validate.test.mjs`:
```js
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
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL — `Cannot find module .../scripts/lib/validate-rules.mjs`.

- [ ] **Step 3: Implement**

`scripts/lib/extract.mjs` (first version):
```js
const EXT = { html: '.html', tsx: '.tsx' };

export function firstFence(text, lang) {
  const m = text.match(new RegExp('^```' + lang + '[^\\n]*\\n([\\s\\S]*?)^```[ \\t]*$', 'm'));
  return m ? m[1] : null;
}

export function codeRef(text, lang) {
  const m = text.match(new RegExp('`(code/[A-Za-z0-9._-]+\\' + EXT[lang] + ')`'));
  return m ? m[1] : null;
}
```

`scripts/lib/validate-rules.mjs`:
```js
import { CATEGORIES, ALLOWED_DEPS, REQUIRED_SECTIONS, STYLE_SECTIONS, META_SKILLS, sectionsOf, sectionText } from './collection.mjs';
import { pascal } from './names.mjs';
import { firstFence, codeRef } from './extract.mjs';

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const list = v => (Array.isArray(v) ? v : []);

export function validateCollection(skills, { indexText, expectedIndex }) {
  const errors = [], warnings = [];
  const err = (dir, msg) => errors.push(`${dir}: ${msg}`);
  const warn = (dir, msg) => warnings.push(`${dir}: ${msg}`);
  const ok = skills.filter(s => s.data);
  const vocabNames = new Set(ok.filter(s => s.kind === 'vocab').map(s => s.dir));

  for (const m of META_SKILLS) if (!skills.some(s => s.dir === m)) err(m, 'required meta skill is missing');

  const owners = new Map();
  const claim = (key, dir, what) => {
    const prev = owners.get(key);
    if (prev && prev !== dir) err(dir, `${what} "${key}" collides with ${prev}`);
    else owners.set(key, dir);
  };
  for (const s of ok) claim(s.dir, s.dir, 'name');

  for (const s of skills) {
    if (s.missing) { err(s.dir, 'missing SKILL.md'); continue; }
    if (s.parseError) { err(s.dir, `frontmatter: ${s.parseError}`); continue; }
    const d = s.data;
    if (!KEBAB.test(s.dir)) err(s.dir, 'folder name must be kebab-case');
    if (d.name !== s.dir) err(s.dir, `name "${d.name}" must equal folder name`);
    if (typeof d.description !== 'string' || !d.description.trim()) err(s.dir, 'description is required');
    if (s.lineCount > 300) warn(s.dir, `SKILL.md has ${s.lineCount} lines (target ≤ 300); move code to code/`);
    if (s.kind === 'vocab') checkVocab(s, { err, warn, claim, vocabNames });
    if (s.kind === 'style') checkStyle(s, { err, vocabNames });
  }

  if (indexText == null) err('vocab', 'skills/vocab/INDEX.md is missing — run npm run index');
  else if (indexText !== expectedIndex) err('vocab', 'skills/vocab/INDEX.md is out of date — run npm run index');
  return { errors, warnings };
}

function checkSections(s, required, err) {
  const found = sectionsOf(s.body).filter(h => required.includes(h));
  const missing = required.filter(h => !found.includes(h));
  if (missing.length) err(s.dir, `missing sections: ${missing.join(', ')}`);
  else if (found.join('|') !== required.join('|')) err(s.dir, `sections out of order; expected: ${required.join(' → ')}`);
}

function checkCode(s, title, lang, err, check) {
  const sec = sectionText(s.body, title);
  if (sec == null) return;
  const inline = firstFence(sec, lang);
  const ref = codeRef(sec, lang);
  const refOk = ref && s.codeFiles.includes(ref.slice('code/'.length));
  if (!inline && !refOk) err(s.dir, `${title === 'Vanilla HTML/CSS/JS' ? 'Vanilla' : 'React'} section needs a \`\`\`${lang} block or an existing \`code/<file>.${lang}\` reference`);
  if (inline) check(inline);
}

function checkVocab(s, { err, warn, claim, vocabNames }) {
  const d = s.data, m = d.metadata;
  if (d['disable-model-invocation'] !== true) err(s.dir, 'vocabulary entries need disable-model-invocation: true');
  if (!m || typeof m !== 'object' || Array.isArray(m)) { err(s.dir, 'metadata block is required'); return; }
  if (!CATEGORIES.includes(m.category)) err(s.dir, `metadata.category "${m.category}" must be one of: ${CATEGORIES.join(', ')}`);
  const deps = m.deps;
  if (!Array.isArray(deps) || !deps.length) err(s.dir, 'metadata.deps must be a non-empty list');
  else {
    for (const x of deps) if (!ALLOWED_DEPS.includes(x)) err(s.dir, `metadata.deps "${x}" is not allowed (${ALLOWED_DEPS.join(', ')})`);
    if (deps.includes('none') && deps.length > 1) err(s.dir, 'metadata.deps cannot mix "none" with libraries');
  }
  for (const a of list(m.aliases)) {
    if (!KEBAB.test(a)) err(s.dir, `alias "${a}" must be kebab-case`);
    claim(a, s.dir, 'alias');
  }
  for (const r of list(m.related)) if (!vocabNames.has(r)) err(s.dir, `related "${r}" is not an existing entry`);
  if (typeof m['motion-verified'] !== 'boolean') err(s.dir, 'metadata.motion-verified must be true or false');
  if (!DATE.test(String(m.updated ?? ''))) err(s.dir, 'metadata.updated must be YYYY-MM-DD');
  if (!list(m.sources).length) warn(s.dir, 'metadata.sources is empty');
  checkSections(s, REQUIRED_SECTIONS, err);
  checkCode(s, 'React / Next.js + Tailwind', 'tsx', err, code => {
    if (!code.includes(`export default function ${pascal(s.dir)}`)) err(s.dir, `React code must contain "export default function ${pascal(s.dir)}"`);
  });
  checkCode(s, 'Vanilla HTML/CSS/JS', 'html', err, code => {
    if (!/^<!DOCTYPE html>/i.test(code.trim())) err(s.dir, 'Vanilla code must be a full document starting with <!DOCTYPE html>');
  });
}

function checkStyle(s, { err, vocabNames }) {
  if (s.data['disable-model-invocation'] === true) err(s.dir, 'style skills must stay model-invocable (remove disable-model-invocation)');
  const uses = list(s.data.metadata?.uses);
  if (!uses.length) err(s.dir, 'metadata.uses must list the entries this style composes');
  for (const u of uses) if (!vocabNames.has(u)) err(s.dir, `uses "${u}" is not an existing entry`);
  checkSections(s, STYLE_SECTIONS, err);
}
```

`scripts/validate.mjs`:
```js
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
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: PASS (all suites).

- [ ] **Step 5: Commit**

```bash
git add scripts tests
git commit -m "feat: collection validator" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Preview, screenshot and React harness tooling

**Files:**
- Modify: `scripts/lib/extract.mjs` (add `extractCode`)
- Create: `scripts/preview.mjs`, `scripts/harness.mjs`, `scripts/shoot.mjs`, `harness/package.json`, `harness/next.config.ts`, `harness/tsconfig.json`, `harness/postcss.config.mjs`, `harness/src/app/globals.css`, `harness/src/app/layout.tsx`, `harness/src/app/page.tsx`, `harness/src/app/e/[name]/page.tsx`
- Test: `tests/extract.test.mjs`

**Interfaces:**
- Consumes: `loadSkills`, `sectionText`, `pascal`, `firstFence`, `codeRef`.
- Produces:
  - `extractCode(skill, skillDir, lang: 'html'|'tsx') → string | null`
  - `npm run preview -- [names…]` → `.preview/<name>.html` (all vocab entries when no names); exit 1 if an entry has no vanilla code or a name is unknown.
  - `npm run harness -- [names…]` → `harness/src/generated/<Pascal>.tsx` + `harness/src/generated/registry.tsx` exporting `entries: { name: string; Component: React.ComponentType }[]`.
  - `npm run shoot -- <file.html> --out <dir> [--sizes 1440x900,390x844] [--scroll 0,600] [--hover <sel>] [--click <sel>] [--press <Key>] [--wait 900] [--reduced-motion]` → JPGs named `<WxH>-scroll<y>.jpg`, `<WxH>-hover.jpg`, `<WxH>-click.jpg`, `<WxH>-press.jpg`; prints `no errors` and exits 0, or prints console errors / page errors / horizontal overflow and exits 1.
  - Harness routes: `/` lists entries, `/e/<name>` renders one entry.

- [ ] **Step 1: Write the failing test**

`tests/extract.test.mjs`:
```js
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `extractCode` is not exported.

- [ ] **Step 3: Implement `extractCode`**

Append to `scripts/lib/extract.mjs`:
```js
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { sectionText } from './collection.mjs';

const SECTION = { html: 'Vanilla HTML/CSS/JS', tsx: 'React / Next.js + Tailwind' };

export function extractCode(skill, skillDir, lang) {
  const sec = sectionText(skill.body ?? '', SECTION[lang]);
  if (sec == null) return null;
  const inline = firstFence(sec, lang);
  if (inline) return inline;
  const ref = codeRef(sec, lang);
  if (ref && existsSync(join(skillDir, ref))) return readFileSync(join(skillDir, ref), 'utf8');
  return null;
}
```
(Move the two `import` lines to the top of the file.)

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Write the CLIs**

`scripts/preview.mjs`:
```js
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
```

`scripts/harness.mjs`:
```js
#!/usr/bin/env node
// npm run harness -- [name ...]  → harness/src/generated/<Pascal>.tsx + registry.tsx
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSkills } from './lib/collection.mjs';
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
  done.push(s.dir);
}
const registry = [
  ...done.map(n => `import ${pascal(n)} from "./${pascal(n)}";`),
  '',
  'export const entries = [',
  ...done.map(n => `  { name: "${n}", Component: ${pascal(n)} },`),
  '];',
  '',
].join('\n');
writeFileSync(join(genDir, 'registry.tsx'), registry);
console.log(`generated ${done.length} components in harness/src/generated`);
process.exit(failed ? 1 : 0);
```

`scripts/shoot.mjs`:
```js
#!/usr/bin/env node
// npm run shoot -- <file.html> --out <dir> [--sizes 1440x900,390x844] [--scroll 0,600]
//   [--hover <selector>] [--click <selector>] [--press <Key>] [--wait 900] [--reduced-motion]
// Drives the installed Chrome via playwright-core. Exit 1 on console/page errors or horizontal overflow.
import { chromium } from 'playwright-core';
import { mkdirSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: 'string' },
    sizes: { type: 'string', default: '1440x900,390x844' },
    scroll: { type: 'string', default: '0' },
    hover: { type: 'string' },
    click: { type: 'string' },
    press: { type: 'string' },
    wait: { type: 'string', default: '900' },
    'reduced-motion': { type: 'boolean', default: false },
  },
});
const file = positionals[0];
if (!file || !values.out) {
  console.error('usage: npm run shoot -- <file.html> --out <dir> [--sizes WxH,...] [--scroll y,...] [--hover sel] [--click sel] [--press Key] [--wait ms] [--reduced-motion]');
  process.exit(2);
}
const chrome = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome']
  .filter(Boolean).find(p => existsSync(p));
if (!chrome) { console.error('Chrome not found; set CHROME_PATH'); process.exit(2); }

mkdirSync(values.out, { recursive: true });
const wait = Number(values.wait);
const shot = (page, name) => page.screenshot({ path: join(values.out, `${name}.jpg`), type: 'jpeg', quality: 60 });
const browser = await chromium.launch({ headless: true, executablePath: chrome });
const problems = [];
try {
  for (const size of values.sizes.split(',')) {
    const [width, height] = size.split('x').map(Number);
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: values['reduced-motion'] ? 'reduce' : 'no-preference' });
    page.on('pageerror', e => problems.push(`[${size}] page error: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') problems.push(`[${size}] console error: ${m.text()}`); });
    await page.goto(pathToFileURL(resolve(file)).href, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    for (const y of values.scroll.split(',').map(Number)) {
      await page.evaluate(v => window.scrollTo(0, v), y);
      await page.waitForTimeout(wait);
      await shot(page, `${size}-scroll${y}`);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 1) problems.push(`[${size}] horizontal overflow of ${overflow}px`);
    if (values.hover) { await page.hover(values.hover); await page.waitForTimeout(wait); await shot(page, `${size}-hover`); }
    if (values.click) { await page.click(values.click); await page.waitForTimeout(wait); await shot(page, `${size}-click`); }
    if (values.press) { await page.keyboard.press(values.press); await page.waitForTimeout(wait); await shot(page, `${size}-press`); }
    await page.close();
  }
} finally {
  await browser.close();
}
console.log(problems.length ? problems.join('\n') : 'no errors');
process.exit(problems.length ? 1 : 0);
```

- [ ] **Step 6: Write the harness app**

`harness/package.json`:
```json
{
  "name": "frontend-master-harness",
  "private": true,
  "scripts": { "dev": "next dev -p 3100", "build": "next build" },
  "dependencies": {
    "next": "16.4.6",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "lenis": "^1.3.29",
    "motion": "^14.14.0",
    "gsap": "^3.15.1"
  },
  "devDependencies": {
    "typescript": "^7.0.2",
    "@types/node": "^26.6.10",
    "@types/react": "^19.3.2",
    "@types/react-dom": "^19.3.0",
    "tailwindcss": "^4.3.5",
    "@tailwindcss/postcss": "^4.3.5"
  }
}
```

`harness/next.config.ts`:
```ts
import type { NextConfig } from "next";
const config: NextConfig = {};
export default config;
```

`harness/postcss.config.mjs`:
```js
export default { plugins: { "@tailwindcss/postcss": {} } };
```

`harness/tsconfig.json`: copy `D:\learning\Brainnix-2\tsconfig.json` verbatim, then change `"exclude"` to `["node_modules"]`.

`harness/src/app/globals.css`:
```css
@import "tailwindcss";
/* generated/ is gitignored, so Tailwind's automatic detection skips it — register it explicitly */
@source "../generated";

html, body { background: #000; color: #fff; margin: 0; font-family: system-ui, sans-serif; }
```

`harness/src/app/layout.tsx`:
```tsx
import "./globals.css";
export const metadata = { title: "frontend-master harness" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
```

`harness/src/app/page.tsx`:
```tsx
import { entries } from "../generated/registry";
export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold mb-4">frontend-master harness · {entries.length} entries</h1>
      <ul className="space-y-1">
        {entries.map(e => (<li key={e.name}><a className="underline" href={`/e/${e.name}`}>{e.name}</a></li>))}
      </ul>
    </main>
  );
}
```

`harness/src/app/e/[name]/page.tsx`:
```tsx
import { notFound } from "next/navigation";
import { entries } from "../../../generated/registry";

export function generateStaticParams() {
  return entries.map(e => ({ name: e.name }));
}

export default async function EntryPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const entry = entries.find(e => e.name === name);
  if (!entry) notFound();
  const { Component } = entry;
  return <Component />;
}
```

- [ ] **Step 7: Smoke-test the tooling with a throwaway entry**

Create `skills/zz-smoke/SKILL.md` with exactly the text produced by `entryFrontmatter({ name: 'zz-smoke' }) + entryBody('zz-smoke')` from `tests/helpers.mjs` (write it once with `node -e "import('./tests/helpers.mjs').then(h=>require('fs').writeFileSync('skills/zz-smoke/SKILL.md', h.entryFrontmatter({name:'zz-smoke'})+h.entryBody('zz-smoke')))"` after `mkdir -p skills/zz-smoke`). Then run:
```bash
npm run preview -- zz-smoke
npm run shoot -- .preview/zz-smoke.html --out .shots/zz-smoke --sizes 800x600
npm run harness -- zz-smoke
cd harness && npm install && npm run build && cd ..
```
Expected: `.preview/zz-smoke.html` written; shoot prints `no errors` and writes `.shots/zz-smoke/800x600-scroll0.jpg`; harness generates 1 component; `next build` succeeds and lists `/e/[name]` with `zz-smoke`.

- [ ] **Step 8: Remove the smoke entry**

Run: `rm -rf skills/zz-smoke .preview .shots && npm run harness` (regenerates an empty registry; exit 0).

- [ ] **Step 9: Commit**

```bash
git add scripts tests harness package.json package-lock.json
git commit -m "feat: preview, screenshot and React harness tooling" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```
(`harness/package-lock.json` is committed too; `harness/node_modules` and `harness/src/generated` are ignored.)

---

### Task 6: Templates and the gold-standard entry `card-stack`

**Files:**
- Create: `templates/entry.md`, `templates/style.md`, `skills/card-stack/SKILL.md`
- Create (placeholders so validation can pass; replaced in Tasks 7–8): `skills/vocab/SKILL.md`, `skills/learn-and-update/SKILL.md`
- Generated: `skills/vocab/INDEX.md`

**Interfaces:**
- Consumes: all Phase 0 CLIs.
- Produces: the entry template every later entry copies; `card-stack` as the worked example later tasks may read for tone and depth.

- [ ] **Step 1: Write `templates/entry.md`**

````markdown
---
name: entry-name
description: One sentence on what it looks like and does. Use for <where it fits>.
disable-model-invocation: true
metadata:
  category: component        # layout | component | motion | scroll | interaction | text | background | navigation
  aliases: []                # other names people use, kebab-case
  deps: [none]               # none | lenis | motion | gsap (no "none" mixed with libraries)
  related: []                # other existing entries
  sources: []                # URLs, "screenshot YYYY-MM-DD", "general knowledge"
  motion-verified: false     # true only when timing was measured from a live page or frames
  updated: YYYY-MM-DD
---

# entry-name

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

<!-- Authoring rules: English; ≤ ~300 lines (move long code to code/ and reference it as `code/<File>.tsx` / `code/<name>.html`);
     transform/opacity only where possible; demo media = CSS gradients or inline SVG; no brand names, logos, copy or paid fonts. -->

## What it is

Two or three sentences a developer can picture.

```text
ASCII sketch of the anatomy and/or states
```

## When to use / when not

- Use: …
- Avoid: …

## The numbers

| Property | Value | Source |
|---|---|---|
| duration | 600ms | (estimated) |

## Recipe

1. Structure: …
2. State: …
3. Per-frame / per-event update: …
4. Cleanup: …

## React / Next.js + Tailwind

```tsx
"use client";
// All props optional with demo defaults: the harness renders <EntryName /> with no props.
export default function EntryName() {
  return null;
}
```

## Vanilla HTML/CSS/JS

```html
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>entry-name</title></head>
<body></body>
</html>
```

## Accessibility & reduced motion

- `prefers-reduced-motion: reduce`: …
- Keyboard / focus / ARIA: …

## Mobile & performance

- Below 768px: …
- Cost: …

## Variants

- **variant-name** — what changes.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- entry-name
npm run shoot -- .preview/entry-name.html --out .shots/entry-name --sizes 1440x900,390x844 --scroll 0
```

Expect:
- …
````

- [ ] **Step 2: Write `templates/style.md`**

````markdown
---
name: style-name
description: Build pages in the <name> look — <3–6 signature traits>. Use when the user asks for a page "like <name>", "<name> style", or for <the kind of product this look suits>.
metadata:
  uses: []                   # every vocabulary entry the page recipe references
  sources: []
  updated: YYYY-MM-DD
---

# style-name

## Design DNA

1. … (5–7 numbered traits that make the look recognisable)

## Tokens

Colours, fonts (+ free substitutes and the Google Fonts link), fluid root, type scale, spacing, radii, easings, and a Tailwind v4 `@theme` block.

## Page recipe

| Section | Entry | Notes |
|---|---|---|
| Header | `/frontend-master:<entry>` | … |

## Integration rules

- One scroll engine, one rAF loop (see `scroll-scrub-stage`), Lenis once (see `smooth-scroll`).
- Static mode below 1024px and under reduced motion.

## Gotchas

- …
````

- [ ] **Step 3: Write placeholder meta skills**

`skills/vocab/SKILL.md`:
```markdown
---
name: vocab
description: Router for the frontend-master vocabulary (placeholder, replaced in Task 7).
---

# vocab
```
`skills/learn-and-update/SKILL.md`:
```markdown
---
name: learn-and-update
description: Adds entries to frontend-master (placeholder, replaced in Task 8).
---

# learn-and-update
```

- [ ] **Step 4: Write `skills/card-stack/SKILL.md`**

Follow `templates/entry.md` exactly. Frontmatter:
```yaml
name: card-stack
description: A stack of overlapping cards; the top card is dragged or flicked away and the next one rises with scale and offset. Use for testimonials, onboarding steps, product picks or any "one at a time" deck.
disable-model-invocation: true
metadata:
  category: component
  aliases: [stacked-cards, swipe-deck, tinder-cards]
  deps: [none]
  related: []
  sources: ["general knowledge"]
  motion-verified: false
  updated: 2026-11-28
```
(`related` gets `tilt-card` and `distance-scale-slider` in Task 21 once they exist.)

Content requirements:
- **The numbers** (all *(estimated)*): visible depth 3 cards (4th sits at depth 3 with opacity 0); depth k offset `translateY(k*14px) scale(1 - k*0.06)`; card `width: min(22rem, 80vw)`, `aspect-ratio: 3/4`, radius `1.5rem`; during drag the card follows the pointer 1:1 with `rotate(dx * 0.06deg)`; dismiss when `|dx| > 30%` of card width or release velocity `> 0.6px/ms`; fly-out `translateX(±150%) rotate(±24deg)` + opacity→0 over `450ms cubic-bezier(.4,0,.2,1)`; otherwise snap back `550ms cubic-bezier(.34,1.56,.64,1)`; remaining cards rise to their new depth over `400ms cubic-bezier(.16,1,.3,1)`; dismissed card re-enters at the back (loop) by default.
- **Recipe**: pointer events with `setPointerCapture`, `touch-action: pan-y` on the card (vertical page scroll still works), velocity from the last 80ms of pointer samples, state = ordered array of card ids, transforms written directly to `style` (no re-render per pointermove in React — use refs).
- **React**: `export default function CardStack({ cards = DEMO_CARDS, loop = true }: { cards?: { id: string; title: string; body: string; hue: number }[]; loop?: boolean })`; demo cards use `background: linear-gradient(135deg, hsl(h 80% 60%), hsl(h+40 80% 45%))`; previous/next buttons with `data-prev` / `data-next` attributes; ArrowLeft/ArrowRight on the focused stack.
- **Vanilla**: same behaviour, same `data-prev` / `data-next` buttons, five demo cards.
- **Accessibility**: stack is `role="region"` `aria-roledescription="card stack"` with `aria-live="polite"` announcing "Card 2 of 5"; buttons are real `<button>`s; reduced motion → no rotation/fly, cards cross-fade (200ms) and buttons/keys still work.
- **Mobile**: same interaction (it is touch-first); keep `touch-action: pan-y`; limit to 3 rendered depths for paint cost.
- **Variants**: **fan** (depth k rotates `k*4deg` around bottom centre instead of offsetting), **vertical** (drag up to dismiss), **auto-cycle** (advance every 4s, pause on hover/focus).
- Keep the template's **When invoked** note under the title.
- **Verify** (keep the template's intro line):
```bash
npm run preview -- card-stack
npm run shoot -- .preview/card-stack.html --out .shots/card-stack --sizes 1440x900,390x844 --scroll 0 --click "[data-next]" --press ArrowRight
```
Expect: three cards visibly stacked (offset + smaller behind) at scroll0; after click the second card is on top; after ArrowRight the third card is on top; no overflow at 390.

- [ ] **Step 5: Build index and validate**

Run: `npm run index && npm run validate`
Expected: `3 skills · 0 errors · 0 warnings` (card-stack's sources is non-empty, so no warning).

- [ ] **Step 6: Preview and screenshot, then look at the images**

Run the two Verify commands. Expected: `no errors`. Open each JPG in `.shots/card-stack/` with the Read tool and check the Expect list. Fix the entry and repeat until all hold.

- [ ] **Step 7: React build check**

Run: `npm run harness -- card-stack && cd harness && npm run build && cd ..`
Expected: build succeeds.

- [ ] **Step 8: Commit**

```bash
git add templates skills
git commit -m "feat: entry/style templates and card-stack entry" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Router skill `vocab`

**Files:**
- Modify: `skills/vocab/SKILL.md` (replace placeholder)
- Generated: `skills/vocab/INDEX.md`

**Interfaces:**
- Consumes: `INDEX.md` format from Task 3; entry layout from Task 6.
- Produces: the router behaviour later verified in Task 22.

- [ ] **Step 1: Write `skills/vocab/SKILL.md`**

```markdown
---
name: vocab
description: Router for the frontend-master design vocabulary — named UI components, animations and effects (card stack, magnetic button, text scramble, split text reveal, bento grid, scroll reveal, sticky scroll stage, liquid glass header, marquee, parallax, tilt card, spotlight card, cursor follower and more). Use whenever someone building a frontend asks for a component, an animation, a hover or cursor effect, a scroll effect or a text effect, names one of these patterns, asks which effects or components are available, or calls /frontend-master:vocab. Finds the matching entries in the index and builds from them.
---

# frontend-master vocabulary

Every entry is a sibling skill: `../<name>/SKILL.md`, relative to this skill's base directory. `INDEX.md` next to this file lists them all, grouped by category, plus the style skills. It is generated by `scripts/build-index.mjs` — never edit it by hand.

## Finding entries

1. Read `INDEX.md`.
2. Match the request to entry names, aliases and descriptions. Think about what the user will *see* (cards fanning, letters unscrambling, a header turning to glass), not only their words.
3. Then:
   - **One clear match** → read `../<name>/SKILL.md` and follow it.
   - **Several equally good matches** → show them as `name — description` and ask which, or offer to combine.
   - **Several patterns in one request** ("hero with split text and a magnetic CTA") → read each entry it needs; read at most three at once and fetch more as you reach them.
   - **A whole look** ("like Leonardo", a style name, "gaya …") → use the matching skill under `## styles` (`../style-<name>/SKILL.md`).

## Building from an entry

- Pick the code path from the project: `package.json` with `react` or `next` → the **React / Next.js + Tailwind** section; anything else → the **Vanilla HTML/CSS/JS** section.
- Adapt colours, fonts and radii to the project's existing tokens; the demo values are only a starting point.
- Keep **The numbers** unless the user asks for another feel; they are what makes the effect feel right.
- Add only the libraries the entry's `deps` lists.
- Finish with the entry's **Verify** list on the real result (render it, screenshot the listed states, check the console).

## No match

Build it from general knowledge with the same standards: animate transform/opacity, give it a reduced-motion fallback, decide its mobile behaviour. Then ask: "Want me to add this as a frontend-master entry?" and, if yes, follow `/frontend-master:learn-and-update`.

## Called with nothing else

Show the catalogue: each category from `INDEX.md` with its entries as `name — description`, then the styles. End with: use one with `/frontend-master:<name>`; add more with `/frontend-master:learn-and-update <link | image | video | code>`.
```

- [ ] **Step 2: Validate**

Run: `npm run index && npm run validate`
Expected: `0 errors`.

- [ ] **Step 3: Check the plugin manifest still validates**

Run: `claude plugin validate .`
Expected: exit 0. Note any warning about `metadata` in skill frontmatter: the runtime tolerates unknown fields; record the warning text in the commit message body if one appears.

- [ ] **Step 4: Commit**

```bash
git add skills/vocab
git commit -m "feat: vocab router skill" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: Learner skill `learn-and-update`

**Files:**
- Modify: `skills/learn-and-update/SKILL.md` (replace placeholder)
- Create: `skills/learn-and-update/references/inspect-website.md`, `skills/learn-and-update/references/inspect-media.md`, `skills/learn-and-update/references/naming.md`

**Interfaces:**
- Consumes: `templates/entry.md`, `templates/style.md`, `npm run index`, `npm run validate`, `npm run preview`, `npm run shoot`.
- Produces: the learning flow tested in Task 22.

- [ ] **Step 1: Write `skills/learn-and-update/SKILL.md`**

```markdown
---
name: learn-and-update
description: Study a design reference — a website link, screenshot, image, video/GIF, code snippet or written description — and add what it teaches to the frontend-master vocabulary as new or updated entries (or a new style). Use when the user calls /frontend-master:learn-and-update, or asks to learn / study / extract a component, animation or effect from a reference "into frontend-master" or "as a vocabulary entry".
---

# Learn and update frontend-master

Turn a reference into vocabulary entries. Propose first; write only what the user approves.

## 1. Find the repo (never write to the plugin cache)

In order:
1. Environment variable `FRONTEND_MASTER_REPO`.
2. This plugin's own root — two folders above this skill's base directory — if it contains `.git` and `scripts/validate.mjs` (true when the plugin is loaded straight from the repo).
3. Otherwise ask the user for the repo path and tell them they can set `FRONTEND_MASTER_REPO` to skip this question next time.

If the path contains `plugins/cache`, it is the installed copy: do not write there; ask for the repo path. If the repo has a remote, run `git -C <repo> pull --ff-only` before writing; on conflict, stop and tell the user.

## 2. Study the reference

Read the matching guide before you start:
- Website link → `references/inspect-website.md` (numbers you get are *(measured)*).
- Image or screenshot, video or GIF → `references/inspect-media.md` (numbers are *(estimated)*; images give `motion-verified: false`).
- Code snippet or a written description → read it directly; take numbers from the code *(measured)* or mark them *(estimated)*.

Write down every distinct pattern: what it looks like, how it moves, the numbers, the library it uses.

## 3. Match against the collection

Read `<repo>/skills/vocab/INDEX.md` and `references/naming.md`. Label each pattern:
- `new` — not in the collection;
- `update` — an existing entry; the reference adds better numbers, a source or a fix;
- `variant` — a small change to an existing entry; goes in that entry's **Variants** section;
- `exists` — already covered with nothing to add; skip.
If the reference is one site with a distinctive overall look, also propose `style-<name>`.

## 4. Propose and stop

Show one table, then wait:

| # | Name | Category | Action | What it is (one line) | Numbers |
|---|---|---|---|---|---|
| 1 | `magnetic-button` | interaction | new | CTA pulled toward the cursor | measured |

Ask which rows to write and whether to rename any. Do not write files before the user answers.

## 5. Write

For each approved row:
- `new` → copy `<repo>/templates/entry.md` to `<repo>/skills/<name>/SKILL.md` and fill every section. Code must follow the template's rules (React block exports `<PascalName>` with optional props; vanilla block is a full document; demo media is gradients/SVG).
- `update` → edit the entry. Never replace a *(measured)* number with an *(estimated)* one; an *(estimated)* number may be replaced by a *(measured)* one. Append the new source to `metadata.sources`; set `metadata.updated` to today; set `motion-verified: true` only if timing was measured.
- `variant` → add a bullet under **Variants** (and any extra numbers), update `sources` and `updated`.
- `style-<name>` → copy `<repo>/templates/style.md`; list every entry it uses in `metadata.uses`.
Never copy the reference's brand name, logo, artwork, copy or paid fonts into an entry.

## 6. Check

Run, from anywhere:
```bash
node <repo>/scripts/build-index.mjs
node <repo>/scripts/validate.mjs
```
Fix every error and re-run until it reports `0 errors`. If `npm install` has been run in the repo, also render each new or changed entry with its **Verify** commands and look at the screenshots.

## 7. Report and ask before publishing

List what was added or changed (entry, action, one line). Then ask whether to commit and push. On yes:
```bash
git -C <repo> add skills
git -C <repo> commit -m "vocab: <short summary>"
git -C <repo> push
```
After a push, remind the user: everyone who installed from the marketplace runs `/plugin marketplace update` (and restarts Claude Code) to get the new entries.
```

- [ ] **Step 2: Write `references/inspect-website.md`**

````markdown
# Inspecting a website

Goal: real numbers. Use whatever browser tool the session has (built-in browser pane, Claude in Chrome, or `npm run shoot` in the repo for screenshots). Respect the site: read, scroll, hover — never log in, submit forms or download files.

## Capture
1. Open the page at 1440×900. Screenshot at scroll 0, then every ~0.75 viewport down to the end. Repeat the key positions at 390×844.
2. Hover every button, card and link style once; screenshot the hover state.
3. Note what is pinned (sticky stages), what scrubs with scroll, what plays on enter, what loops.

## Read the code (run in the page's console / JS tool)
```js
// libraries
({ lenis: !!document.querySelector('html.lenis'), gsap: !!window.gsap, scrollTrigger: !!window.ScrollTrigger,
   swiper: !!document.querySelector('.swiper'), framer: !!document.querySelector('[data-framer-name]'),
   three: !!window.THREE || !!document.querySelector('canvas') })
```
```js
// all @keyframes and transitions in same-origin stylesheets
[...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch { return []; } })
  .filter(r => r.type === CSSRule.KEYFRAMES_RULE || /transition|animation/.test(r.cssText))
  .map(r => r.cssText.slice(0, 300))
```
```js
// computed values of one element (replace the selector)
(el => { const c = getComputedStyle(el); return { transform: c.transform, transition: c.transition, animation: c.animation,
  radius: c.borderRadius, font: c.font, letterSpacing: c.letterSpacing, perspective: c.perspective,
  backdrop: c.backdropFilter, mask: c.maskImage, blend: c.mixBlendMode }; })(document.querySelector('SELECTOR'))
```
```js
// sample a scroll-driven transform: run, scroll slowly, then read window.__samples
window.__samples = []; const el = document.querySelector('SELECTOR');
addEventListener('scroll', () => __samples.push([scrollY, getComputedStyle(el).transform, getComputedStyle(el).opacity]));
```

## Turn it into numbers
- Durations and easings come straight from `transition` / `animation` / GSAP calls.
- Scroll-scrubbed values: map `scrollY` samples to progress `p = (y - sectionTop) / (sectionHeight - innerHeight)` and record start/end values and the p-range.
- Decompose `matrix3d(...)` / `matrix(...)` into translate/scale/rotate when recording.
- Record breakpoints where behaviour changes (static mode on phones is common).
Tag everything here *(measured)*.
````

- [ ] **Step 3: Write `references/inspect-media.md`**

````markdown
# Inspecting images, screenshots, videos and GIFs

## Images and screenshots
Numbers are *(estimated)*; set `motion-verified: false` (a still cannot show motion).
- Measure against a known size: assume the screenshot width is the viewport (e.g. 1440 or 390) unless the user says otherwise; convert px to rem at 16px.
- Read: layout grid and gaps, radii, border widths and alpha, shadows, blur, colour hex values (sample flat areas), type size/weight/width/case/leading.
- Describe the motion the user tells you about, or the motion the design clearly implies, and mark it as implied.

## Videos and GIFs
With ffmpeg available (`ffmpeg -version`):
```bash
mkdir -p frames
ffmpeg -i input.mp4 -vf "fps=30,scale=720:-1" frames/f_%04d.png     # 30 fps frames
ffmpeg -i input.mp4 -vf "select='gt(scene,0.08)',showinfo" -vsync vfr frames/s_%04d.png 2>&1 | grep pts_time   # change points
```
- Duration of a move = (last changed frame − first changed frame) / fps.
- Easing: plot the moving element's position over its frames; a fast start + long settle ≈ expo-out `cubic-bezier(.16,1,.3,1)`; symmetric ≈ ease-in-out `cubic-bezier(.4,0,.2,1)`; overshoot ≈ `cubic-bezier(.34,1.56,.64,1)`.
- Stagger = delay between the first frames in which consecutive items start moving.
Numbers stay *(estimated)*; set `motion-verified: true` only when timing was read from frames of a clean screen recording.
Without ffmpeg: treat the video like a set of screenshots the user describes.
Put frames in a temporary folder outside the repo and delete them afterwards.
````

- [ ] **Step 4: Write `references/naming.md`**

```markdown
# Naming and classifying entries

## Names
- kebab-case English, 1–3 words, naming what is **seen**: `card-stack`, `text-scramble`, `liquid-glass-header`.
- No brand names (`leonardo-tunnel` ✗ → `typographic-tunnel` ✓), no vague praise (`cool-hover` ✗), no framework names (`react-marquee` ✗).
- Prefer the most common industry name; put the other names in `aliases` (e.g. `card-stack` aliases `stacked-cards`, `swipe-deck`).
- Reserved: `vocab`, `learn-and-update`, anything starting `style-`.

## Category (pick the one that best describes the core)
| Category | Core of the pattern | Examples |
|---|---|---|
| layout | arrangement of blocks | bento-grid |
| component | a reusable UI piece with its own state | card-stack, pill-tabs, hex-prism-carousel |
| motion | continuous or ambient motion not driven by scroll or pointer | velocity-marquee |
| scroll | driven by scroll position or entering the viewport | scroll-reveal, scroll-scrub-stage, parallax-layers |
| interaction | driven by pointer/hover/press | magnetic-button, tilt-card, gooey-button |
| text | the effect is on text itself | split-text-reveal, text-scramble, fit-text |
| background | decorative layers behind content | grain-overlay |
| navigation | headers, menus, nav bars | liquid-glass-header |

## New entry, variant or update?
- Same structure and the same core motion with different parameters → **variant** of the existing entry.
- Same name, better numbers or a new source → **update**.
- Different structure or a different core motion (e.g. a card *fan* that rotates vs a card *stack* that offsets — close: variant; a 3D *prism* vs a flat *slider* — different: new entry) → **new**.
- When in doubt, propose it as a variant; the user can promote it.
```

- [ ] **Step 5: Validate**

Run: `npm run index && npm run validate`
Expected: `0 errors`.

- [ ] **Step 6: Commit**

```bash
git add skills/learn-and-update
git commit -m "feat: learn-and-update skill with inspection guides" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Phase 1 — Leonardo decomposition

**How every entry task in Phases 1–2 runs** (repeated in each task so tasks can be read alone):
1. Write `skills/<name>/SKILL.md` from `templates/entry.md` using the brief in the task. The numbers in the brief are required; keep their *(measured)* / *(estimated)* tags. Use `LEO/` and `BRX/` sources as starting code, then strip any brand name, logo, copy or proprietary font.
2. `npm run index && npm run validate` → `0 errors`.
3. Run the entry's Verify commands → `no errors`; open every JPG with the Read tool and check each Expect line; fix and repeat.
4. `npm run harness -- <names in this task> && cd harness && npm run build && cd ..` → build succeeds.
5. Commit.

Common frontmatter for Phase 1 entries: `sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]`, `motion-verified: true` (timings were measured live), `updated: 2026-11-28`, unless the brief says otherwise.

### Task 9: Scroll foundations — `smooth-scroll`, `scroll-scrub-stage`, `scroll-reveal`

**Files:**
- Create: `skills/smooth-scroll/SKILL.md`, `skills/scroll-scrub-stage/SKILL.md`, `skills/scroll-reveal/SKILL.md`
- Sources: `LEO/references/scroll-engine.md` (all), `LEO/references/design-tokens.md:86-97`, `LEO/references/effects.md:204-210`, `BRX/ScrollProvider.tsx`

**Interfaces:**
- Produces: entry names referenced by later entries' `related` and by `style-leonardo` `metadata.uses`: `smooth-scroll`, `scroll-scrub-stage`, `scroll-reveal`. Shared helper names to reuse verbatim in later entries' code: `clamp(v, a = 0, b = 1)`, `lerp(a, b, t)`, `smooth(e0, e1, x)` (smoothstep), `easeOut(t) = 1 - (1 - t) ** 3`, `fract(v)`.

- [ ] **Step 1: Write `smooth-scroll`** — category `scroll`, deps `[lenis]`, aliases `[lenis, smooth-scrolling, inertia-scroll]`, related `[scroll-scrub-stage]`.
  Numbers *(measured)*: `new Lenis({ lerp: 0.1, smoothWheel: true })`; Lenis CSS (`html.lenis, html.lenis body { height: auto }`, `.lenis.lenis-smooth { scroll-behavior: auto !important }`, `.lenis.lenis-stopped { overflow: hidden }`); one `requestAnimationFrame` loop calling `lenis.raf(t)`; velocity from `lenis.velocity`.
  Must say: Lenis scrolls the real window so `position: sticky` and `scrollY` keep working; disable Lenis entirely under reduced motion; never run a second rAF loop; GSAP bridge (`lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0)`) as a variant.
  React: `export default function SmoothScroll({ children }: { children?: React.ReactNode })` using `ReactLenis` from `lenis/react` with `root` and `options={{ lerp: 0.1, smoothWheel: true }}`; when no children, render a 300vh demo of numbered blocks.
  Vanilla: demo page with 6 tall numbered sections + Lenis from the pinned CDN.
  Verify: `npm run preview -- smooth-scroll` then `npm run shoot -- .preview/smooth-scroll.html --out .shots/smooth-scroll --sizes 1440x900,390x844 --scroll 0,1200` — Expect: `html` has class `lenis` (add a visible badge in the demo that shows "lenis: on/off"), the 1200 shot shows a later section, no errors.

- [ ] **Step 2: Write `scroll-scrub-stage`** — category `scroll`, deps `[none]`, aliases `[sticky-timeline, pinned-section, scroll-scrub]`, related `[smooth-scroll, scroll-reveal]`.
  Numbers *(measured)*: wrapper `height: 300dvh; position: relative`, stage `position: sticky; top: 0; height: 100dvh; overflow: hidden`; progress `p = clamp((scrollY - top) / (height - innerHeight))`; sub-range `a = clamp((p - start) / (end - start))`; layout cached on load, `resize` and `document.fonts.ready` (never read layout of off-screen sections per frame); static mode via `matchMedia('(max-width: 1023px), (prefers-reduced-motion: reduce)')` toggling `html.is-static`, where updaters return early and CSS unpins the stage.
  Code base: `LEO/references/scroll-engine.md:23-75, 98-105`; React hook from lines 126-143 (write styles to refs, never React state per frame).
  React: `export default function ScrollScrubStage()` demo — a 300dvh section whose sticky stage shows a square that rotates 0→180deg over p 0→.5 and scales 1→1.8 over p .5→1, plus a progress bar `scaleX(p)`.
  Vanilla: same demo.
  Variants: **gsap-scrolltrigger** (`LEO/references/scroll-engine.md:107-124`).
  Verify: `npm run preview -- scroll-scrub-stage` then `npm run shoot -- .preview/scroll-scrub-stage.html --out .shots/scroll-scrub-stage --sizes 1440x900,390x844 --scroll 0,900,1800` — Expect at 1440: square unrotated at 0, rotated ~180deg at 900, larger at 1800, progress bar growing; at 390 the stage is static (no pin) and content is stacked.

- [ ] **Step 3: Write `scroll-reveal`** — category `scroll`, deps `[none]`, aliases `[reveal-on-scroll, fade-up, waypoint]`, related `[scroll-scrub-stage]`.
  Numbers *(measured)*: presets `up` = `translateY(4rem)`, `scale` = `translateY(120px) scale(.8)` with `transform-origin: 50% 0`, `right` = `translateX(12.5rem)`; `opacity .9s` and `transform 1.1s` with `--ease-expo: cubic-bezier(.16,1,.3,1)`; stagger `calc(var(--i) * 80ms)`; `IntersectionObserver` with `rootMargin: '0px 0px -8% 0px'`; re-hide only when the element is back **below** the viewport (`boundingClientRect.top > 0`). Role mapping: headings/paragraphs → up; buttons/cards → scale; horizontal rows → right.
  Code base: `LEO/references/scroll-engine.md:76-96`.
  React: `export default function ScrollReveal({ preset = "up", children }: { preset?: "up" | "scale" | "right"; children?: React.ReactNode })` — wraps children; with no children, renders a demo column of 6 cards using all three presets.
  Vanilla: demo of all three presets with `data-reveal` attributes.
  Accessibility: reduced motion → elements visible immediately (no transform); content must be visible if JS fails (add `.js` class on `<html>` before hiding).
  Variants: **gsap** (`toggleActions: 'play none none reverse'`, start `top 92%`).
  Verify: `npm run preview -- scroll-reveal` then `npm run shoot -- .preview/scroll-reveal.html --out .shots/scroll-reveal --sizes 1440x900,390x844 --scroll 0,900` and `npm run shoot -- .preview/scroll-reveal.html --out .shots/scroll-reveal-rm --sizes 1440x900 --scroll 900 --reduced-motion` — Expect: items in view are revealed, items below are hidden at 0; under reduced motion everything is visible.

- [ ] **Step 4: Index, validate, verify, React build** — `npm run index && npm run validate` (0 errors); run all Verify commands and read the JPGs; `npm run harness -- smooth-scroll scroll-scrub-stage scroll-reveal && cd harness && npm run build && cd ..`.

- [ ] **Step 5: Commit**

```bash
git add skills
git commit -m "vocab: smooth-scroll, scroll-scrub-stage, scroll-reveal" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 10: 3D hero pieces — `typographic-tunnel`, `depth-warp-gallery`

**Files:**
- Create: `skills/typographic-tunnel/SKILL.md`, `skills/depth-warp-gallery/SKILL.md`
- Sources: `LEO/references/effects.md:18-98`, `LEO/SKILL.md` §Gotchas ("Opacity flattens 3D"), `BRX/Hero.tsx`

**Interfaces:**
- Consumes: `scroll-scrub-stage` (progress `p` of a 300dvh stage), helpers `clamp`, `lerp`, `smooth`, `fract`.
- Produces: entries `typographic-tunnel`, `depth-warp-gallery`.

- [ ] **Step 1: Write `typographic-tunnel`** — category `scroll`, deps `[none]`, aliases `[word-tunnel, 3d-text-tunnel, type-tunnel-hero]`, related `[scroll-scrub-stage, depth-warp-gallery]`.
  Numbers *(measured)*: hero `height: 300dvh; margin-bottom: -35vh`; `.tunnel` owns `perspective: 1000px` **and** the opacity; `.tunnel__walls` owns `transform-style: preserve-3d` and the transform; wall depth `1800px`; side walls `font-size: 40vh; font-stretch: 62%`, top `21vw`, bottom `17vw`, `font-stretch: 125%`, weight 900, line-height .78; wall rotations `rotateY(90deg)` (left, origin `0 50%`), `rotateY(-90deg)` (right, origin `100% 50%`), `rotateX(-90deg)` (top, origin `50% 0`), `rotateX(90deg)` (bottom, origin `50% 100%`), `backface-visibility: hidden`; depth-fog masks (sides `#000 30% → transparent 90%`, top/bottom `#000 25% → transparent 80%`); scroll: `w = clamp(p / 0.333)` → `translate3d(0,0,500w px) rotate(45w deg) scale(1 + 0.6w)`, opacity `1 - w` (scrollY 0→600 at 900px viewport). Reference used an SVG plane with `scale 1→2.5`; with real 3D text use `1→1.6` (note why).
  Gotcha section text (in Mobile & performance or Accessibility): opacity / filter / mask / `will-change: opacity` / `overflow: hidden` inside the preserve-3d chain flattens it and 90°-rotated walls vanish.
  Demo words: top "YOUR BRAND", left "YOUR IDEAS", right "YOUR TOOLS", bottom "YOURS TO CREATE"; accent `#6e60ee`; headline + two buttons centred.
  Static mode (<1024px, reduced motion): three stacked wordmarks, no tunnel.
  React: `export default function TypographicTunnel({ words }: { words?: { top: string; left: string; right: string; bottom: string } })`.
  Verify: `npm run preview -- typographic-tunnel` then `npm run shoot -- .preview/typographic-tunnel.html --out .shots/typographic-tunnel --sizes 1440x900,390x844 --scroll 0,150,600` — Expect: at 0 four walls frame the headline (not blank); at 150 walls twisting/fading; at 600 tunnel gone; at 390 stacked wordmarks, no overflow.

- [ ] **Step 2: Write `depth-warp-gallery`** — category `scroll`, deps `[none]`, aliases `[image-fly-through, 3d-scatter-gallery, warp-images]`, related `[typographic-tunnel, scroll-scrub-stage]`.
  Numbers *(measured)*: container `position: fixed` (inside the stage) `perspective: 1000px`; 15 items, 120–200px wide, radius `.5rem`, inner image `scale(1.03)`; per item `a = i * 2.39996` (golden angle), `phase = fract(i * 0.618)`, `dist = 55 + (i % 5) * 9` (vw/vh), `zMax = 300 + (i % 4) * 190` px (must stay < perspective), `sMax = 1 + (i % 4) * 0.95`; container opacity `smooth(.2,.45,p) * (1 - smooth(.86,1,p))`; `local = clamp((p - 0.18) / 0.82) * 1.25` (1.25 cycles); `t = fract(phase + local)`; transform `translate3d(cos(a)*t*dist vw, sin(a)*t*dist*.6 vh, t*zMax px) scale(lerp(.55, sMax, t))`; opacity `smooth(0,.12,t) * (1 - smooth(.72,1,t))` (invisible at the wrap point). Sampled reference range: z 0→~990px, scale ~.56→~3.9.
  Demo media: 15 gradient tiles (`linear-gradient(135deg, hsl(i*24 80% 60%), hsl(i*24+40 80% 40%))`), 4:5.
  Static mode: first six tiles in a 3-column grid.
  React: `export default function DepthWarpGallery({ count = 15 }: { count?: number })` — includes its own 300dvh sticky stage so it works alone.
  Verify: `npm run preview -- depth-warp-gallery` then `npm run shoot -- .preview/depth-warp-gallery.html --out .shots/depth-warp-gallery --sizes 1440x900,390x844 --scroll 0,800,1400` — Expect: nothing at 0 (fades in from p .2), tiles spread at different depths/sizes at 800 and 1400 with no tile larger than the viewport; 390 shows a grid.

- [ ] **Step 3: Index, validate, verify, React build** — as in Task 9 Step 4 with `typographic-tunnel depth-warp-gallery`.

- [ ] **Step 4: Commit**

```bash
git add skills
git commit -m "vocab: typographic-tunnel, depth-warp-gallery" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 11: Media and feature rows — `scale-in-media`, `focus-scale-rows`

**Files:**
- Create: `skills/scale-in-media/SKILL.md`, `skills/focus-scale-rows/SKILL.md`
- Sources: `LEO/references/effects.md:100-162`, `LEO/references/components.md:60-63`, `LEO/references/scroll-engine.md:20`, `BRX/Showreel.tsx`, `BRX/Services.tsx`

**Interfaces:**
- Consumes: helpers `clamp`, `lerp`, `smooth`, `easeOut`.
- Produces: entries `scale-in-media`, `focus-scale-rows`.

- [ ] **Step 1: Write `scale-in-media`** — category `scroll`, deps `[none]`, aliases `[showreel-scale, video-grow-on-scroll]`, related `[scroll-reveal]`.
  Numbers *(measured)*: `p = easeOut(clamp((innerHeight - rect.top) / (innerHeight * .9)))`; `--s: lerp(.82, 1, p)`; `--r: lerp(2.5, 1, p) rem`; frame `aspect-ratio: 16/9; overflow: hidden; border-radius: var(--r); transform: scale(var(--s))`; video `muted loop playsinline`, play/pause via `IntersectionObserver`; clip cross-fade `opacity .3s`; round arrow buttons `3rem`, black fill, `1px rgb(255 255 255/.25)` border, `:hover { scale: .9 }`, vertically centred on the edges; chip ("Unmute") white pill, black text, `padding: .6rem 1rem`, bottom-right.
  Demo media: animated CSS gradient instead of a video (`background-size: 200% 200%` + `@keyframes` shift, 8s), with a comment showing where `<video>` goes.
  React: `export default function ScaleInMedia({ src }: { src?: string })` — `src` given → `<video>`, else the gradient.
  Verify: `npm run preview -- scale-in-media` then `npm run shoot -- .preview/scale-in-media.html --out .shots/scale-in-media --sizes 1440x900,390x844 --scroll 0,500,1000` (demo page puts 100vh of space above the frame) — Expect: frame smaller with bigger radius at 500 than at 1000, near full width at 1000.

- [ ] **Step 2: Write `focus-scale-rows`** — category `scroll`, deps `[none]`, aliases `[synchronized-feature-rows, center-focus-sections]`, related `[scale-in-media, typewriter-pill]`.
  Numbers *(measured)*: signed distance `d = (rect.top + rect.height/2 - innerHeight/2) / innerHeight`; `--s = 1 - .1 * clamp(|d|)`; `--o = 1 - smooth(.3, .85, |d|)`; skip rows more than 200px off-screen; row `min-height: 100vh; display: flex; align-items: center; gap: 4rem`; copy column 34%; media frame radius `2rem`, image Ken Burns `14s ease-in-out infinite alternate`; reference measured scale ≈ .91→1→.91 and opacity ≈ .08→1→.08 as a row passes.
  Variant **skewed-banner** *(measured)*: banner is a sibling of the clipped frame (so it overhangs), `left: -12%; right: -6%; top: 58%`, solid accent background, black text, line-height .82, `transform: rotate(-9deg) translateX(var(--bx))` with `--bx = -d * 18%`; one accent per row (hot pink `#ff3386`, yellow `#ffc533`, green `#03e65b`, cyan `#33d0ff`).
  React: `export default function FocusScaleRows({ rows }: { rows?: { title: string; body: string; banner: string; color: string }[] })` — demo 3 rows.
  Static mode (<1024px, reduced motion): no scale/opacity, rows stack (copy above media).
  Verify: `npm run preview -- focus-scale-rows` then `npm run shoot -- .preview/focus-scale-rows.html --out .shots/focus-scale-rows --sizes 1440x900,390x844 --scroll 0,450,900` — Expect: the row centred in the viewport is full size/opacity and neighbours are smaller and dimmer; banner overhangs the card edges and drifts between shots.

- [ ] **Step 3: Index, validate, verify, React build** — with `scale-in-media focus-scale-rows`.

- [ ] **Step 4: Commit**

```bash
git add skills
git commit -m "vocab: scale-in-media, focus-scale-rows" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 12: `hex-prism-carousel`, `pill-tabs`

**Files:**
- Create: `skills/hex-prism-carousel/SKILL.md`, `skills/pill-tabs/SKILL.md`
- Sources: `LEO/references/effects.md:117-139`, `LEO/SKILL.md` §Gotchas ("Concave prism maths"), `LEO/references/components.md:84-91`, `LEO/assets/starter.html:586-622`, `BRX/StatsPrism.tsx`, `BRX/Industries.tsx`

**Interfaces:**
- Produces: entries `hex-prism-carousel`, `pill-tabs`.

- [ ] **Step 1: Write `hex-prism-carousel`** — category `component`, deps `[none]`, aliases `[concave-prism, 3d-stats-carousel, drum-carousel]`, related `[distance-scale-slider]`.
  Numbers *(measured)*: root `perspective: 40vw; height: min(62vw, 100vh); overflow: hidden; touch-action: pan-y; cursor: grab`; prism `--w: 50vw; transform-style: preserve-3d; transform: rotateY(var(--rot)); transition: transform 1.1s cubic-bezier(.16,1,.3,1)` (none while dragging); side `transform: rotateY(i*60deg) translateZ(calc(var(--w) * .866)) rotateY(180deg); backface-visibility: hidden`; apothem `w / (2·tan(π/n))` = `.866w` for n=6 — perspective (40vw) smaller than apothem (43.3vw) puts the camera inside; face 0 centred at `rot = 180`, slide k at `180 − k·60`; snap `rot = round((rot − 180)/60)*60 + 180`; drag `rot = startRot + dx * (60 / (innerWidth * .35))`; autoplay step every 3.5s, paused while dragging/hovering; stat number `font: 900 24vw/.8`, `font-stretch: 62%`, one accent colour per face; phones `--w: 80vw; perspective: 55vw`. Four stats on six faces: repeat two.
  Demo stats (generic): "12K+ Projects", "40 Countries", "98% Retention", "250+ Integrations".
  Accessibility: prev/next `<button>`s, `aria-roledescription="carousel"`, live region announcing the centred stat; reduced motion → no autoplay, snap without transition.
  React: `export default function HexPrismCarousel({ stats }: { stats?: { value: string; label: string; color: string }[] })`.
  Verify: `npm run preview -- hex-prism-carousel` then `npm run shoot -- .preview/hex-prism-carousel.html --out .shots/hex-prism-carousel --sizes 1440x900,390x844 --scroll 0 --click "[data-next]"` — Expect: three curved faces visible, centre face readable (not mirrored); after click the next stat is centred.

- [ ] **Step 2: Write `pill-tabs`** — category `component`, deps `[none]`, aliases `[segmented-control, sliding-tabs, tab-indicator]`, related `[masonry-prompt-cards]`.
  Numbers *(measured)*: track full-width, fully round, `1px rgb(255 255 255/.12)` border, `padding: .4rem`; equal-width tabs, weight 700, ~14px; indicator pill (accent `#6e60ee`) behind the active tab, `transition: transform .6s, width .6s cubic-bezier(.16,1,.3,1)`; position via `width = btn.offsetWidth; transform = translateX(btn.offsetLeft)`; panel text cross-fade `opacity .3s`; recompute on resize and `document.fonts.ready`.
  Accessibility: `role="tablist"` / `role="tab"` / `aria-selected` / `aria-controls`, `role="tabpanel"`; ArrowLeft/ArrowRight/Home/End move focus and selection; reduced motion → indicator jumps.
  Mobile: track scrolls horizontally (`overflow-x: auto`, no wrap); keep the active tab scrolled into view.
  React: `export default function PillTabs({ tabs, onChange }: { tabs?: { id: string; label: string; content: string }[]; onChange?: (id: string) => void })` — demo 5 tabs.
  Verify: `npm run preview -- pill-tabs` then `npm run shoot -- .preview/pill-tabs.html --out .shots/pill-tabs --sizes 1440x900,390x844 --scroll 0 --click "[role=tab]:nth-child(3)"` — Expect: indicator under tab 1, then under tab 3 with the panel text changed; at 390 the track scrolls without page overflow.

- [ ] **Step 3: Index, validate, verify, React build** — with `hex-prism-carousel pill-tabs`.

- [ ] **Step 4: Commit**

```bash
git add skills
git commit -m "vocab: hex-prism-carousel, pill-tabs" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 13: `masonry-prompt-cards`, `distance-scale-slider`, `tombstone-card`

**Files:**
- Create: `skills/masonry-prompt-cards/SKILL.md`, `skills/distance-scale-slider/SKILL.md`, `skills/tombstone-card/SKILL.md`
- Sources: `LEO/references/components.md:93-113`, `LEO/references/design-tokens.md` (tombstone surface line), `LEO/assets/starter.html:624-658`, `BRX/TeamSlider.tsx`

**Interfaces:**
- Consumes: `scroll-reveal` presets (`up`, `right`).
- Produces: entries `masonry-prompt-cards`, `distance-scale-slider`, `tombstone-card`.

- [ ] **Step 1: Write `masonry-prompt-cards`** — category `layout`, deps `[none]`, aliases `[prompt-cards, masonry-gallery]`, related `[pill-tabs, scroll-reveal]`.
  Numbers *(measured)*: CSS columns `columns: 3; column-gap: 1rem` (2 on phones), cards `break-inside: avoid; margin-bottom: 1rem; border-radius: 1rem; background: #111`; image at natural ratio; prompt text ~12px grey (`#999`); model tag bottom-left: neon green `#03e65b` bg, black text, weight 700, radius `.35rem`; cards reveal `up` (4rem) staggered by column (80ms).
  Demo: 9 cards with gradient "images" of varied ratios (1:1, 4:5, 3:4, 16:9), generic prompts, tags like "Model A".
  Variant: **grid-masonry** using `grid-template-rows: masonry` where supported, with columns fallback.
  React: `export default function MasonryPromptCards({ items }: { items?: { prompt: string; tag: string; ratio: string; hue: number }[] })`.
  Verify: `npm run preview -- masonry-prompt-cards` then `npm run shoot -- .preview/masonry-prompt-cards.html --out .shots/masonry-prompt-cards --sizes 1440x900,390x844 --scroll 0,600` — Expect: 3 columns with no gaps at 1440, 2 at 390, green tags bottom-left.

- [ ] **Step 2: Write `distance-scale-slider`** — category `component`, deps `[none]`, aliases `[center-focus-slider, snap-slider, coverflow-lite]`, related `[hex-prism-carousel, card-stack]`.
  Numbers *(measured)*: native scroller `overflow-x: auto; scroll-snap-type: x mandatory`, side padding so first/last can centre (`padding-inline: calc(50% - cardWidth/2)`); cards `22vw` (70vw on phones), radius `1rem`, image 4:5, name in display face in a rotating accent, role in grey; per scroll frame each card `scale = lerp(1, .85, t)`, `opacity = lerp(1, .45, t)` where `t = clamp(|cardCenter − scrollerCenter| / cardWidth)`; mouse drag-to-scroll (pointer events, disabled for touch which scrolls natively); arrow buttons for keyboard.
  Variant **pagination-bullets** *(measured)*: shown below 1280px; opacity by distance from active: 0 → 1, 1 → .7, 2 → .5, 3+ → .35; active bullet widens to a pill; `transition: width .75s, opacity .75s`.
  React: `export default function DistanceScaleSlider({ people }: { people?: { name: string; role: string; hue: number }[] })`.
  Verify: `npm run preview -- distance-scale-slider` then `npm run shoot -- .preview/distance-scale-slider.html --out .shots/distance-scale-slider --sizes 1440x900,390x844 --scroll 0 --click "[data-next]"` — Expect: centre card full size, side cards smaller and dimmer; after click the next card is centred.

- [ ] **Step 3: Write `tombstone-card`** — category `component`, deps `[none]`, aliases `[round-box, arch-card]`, related `[scroll-reveal]`.
  Numbers *(measured)*: bottom radii `15rem` below 768px, `17.5rem` from 768px, `20rem` from 1024px (`border-radius: 1.5rem 1.5rem 20rem 20rem` at desktop), `padding: 3rem 2rem 4rem`, `gap: 1rem`, centred column, `border: 1px solid rgb(255 255 255/.1)`, `background: linear-gradient(180deg, #0a0a0a 0%, #252525a6 100%)`, `backdrop-filter: blur(4px)`; content: logo mark, title ~28px bold, two lines grey copy, small secondary button; three in a row, reveal `right` (12.5rem) staggered 80ms; phones: horizontal free scroller.
  React: `export default function TombstoneCard({ cards }: { cards?: { logo: string; title: string; body: string; cta: string }[] })` — renders the row of three.
  Verify: `npm run preview -- tombstone-card` then `npm run shoot -- .preview/tombstone-card.html --out .shots/tombstone-card --sizes 1440x900,390x844 --scroll 0,700` — Expect: three arch-shaped cards with large bottom radius, revealed at 700; at 390 a horizontal scroller without page overflow.

- [ ] **Step 4: Index, validate, verify, React build** — with `masonry-prompt-cards distance-scale-slider tombstone-card`.

- [ ] **Step 5: Commit**

```bash
git add skills
git commit -m "vocab: masonry-prompt-cards, distance-scale-slider, tombstone-card" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 14: Buttons — `gooey-button`, `conic-ring-button`

**Files:**
- Create: `skills/gooey-button/SKILL.md`, `skills/conic-ring-button/SKILL.md`
- Sources: `LEO/references/components.md:18-58`, `LEO/references/design-tokens.md:86-97`, `LEO/assets/starter.html:672-732`, `BRX/GooeyButton.tsx`

**Interfaces:**
- Produces: entries `gooey-button`, `conic-ring-button`.

- [ ] **Step 1: Write `gooey-button`** — category `interaction`, deps `[none]`, aliases `[liquid-fill-button, blob-hover-button]`, related `[conic-ring-button, magnetic-button]` (add `magnetic-button` to related only after Task 18 exists — until then use `[conic-ring-button]`).
  Numbers *(measured)*: per-button `<canvas>` sized `calc(100% + 2px)` at `top/left: -1px`, `pointer-events: none`, under the label; per frame `r += (target − r) * .12`, centre `x/y += (tx/ty − x/y) * .2`, `t += 1/60`; outline 56 points with radius `r * (1 + .07·sin(3a + 6t) + .04·sin(5a − 4t))`; on `pointerenter` start at the local entry point with `target = hypot(w, h) * 1.05`; on `pointerleave` `target = 0` retracting toward the exit point; on keyboard focus grow from the centre; stop the rAF once `|target − r| < .5`; canvas scaled by `min(devicePixelRatio, 2)` and resized with ResizeObserver; button fully round, weight 500, padding `1rem 1.5rem` (large) / `.5rem 1.25rem` (small); primary = white bg/black text with light-tint blob; secondary = transparent/white text with white blob, label turns black after `.15s` (`transition: color .4s cubic-bezier(0,0,.2,1) .15s`); press `scale(.95)` over `.3s`.
  React: `export default function GooeyButton({ children = "Get started", variant = "primary", size = "lg", onClick }: { children?: React.ReactNode; variant?: "primary" | "secondary"; size?: "lg" | "sm"; onClick?: () => void })` — renders a `<button>`.
  Accessibility: real `<button>`/`<a>`; focus-visible ring; reduced motion → blob replaced by a plain background fade `.2s`.
  Mobile: no hover on touch — skip the canvas when `(hover: none)`; keep press scale.
  Verify: `npm run preview -- gooey-button` then `npm run shoot -- .preview/gooey-button.html --out .shots/gooey-button --sizes 1440x900,390x844 --scroll 0 --hover "[data-gooey]"` — Expect: hover shot shows the blob filling the first button.

- [ ] **Step 2: Write `conic-ring-button`** — category `interaction`, deps `[none]`, aliases `[light-ring-button, border-glow-button]`, related `[gooey-button]`.
  Numbers *(measured)*: masked `::before` ring `padding: 2px`, `background: conic-gradient(from var(--angle, 180deg), rgb(255 255 255/.35) 0deg, rgb(255 255 255/.05) 90deg, rgb(255 255 255/.35) 180deg, rgb(255 255 255/.05) 270deg, rgb(255 255 255/.35) 360deg)`, mask `linear-gradient(#fff 0 0) content-box exclude, linear-gradient(#fff 0 0)` (+ `-webkit-mask-composite: xor`); angle `atan2(py − cy, px − cx) · 180/π + 90` from **one** rAF-throttled `pointermove` listener for all visible buttons (IntersectionObserver keeps the visible set).
  Variant **press-scale** *(measured)*: wrapper `transition: transform .3s cubic-bezier(0,0,.2,1)`, `:active { transform: scale(.95) }` — applies to any button.
  Variant **registered-angle**: `@property --angle { syntax: '<angle>'; inherits: false; initial-value: 180deg }` + `transition: --angle .3s` for smooth turning.
  React: `export default function ConicRingButton({ children = "Learn more", onClick }: { children?: React.ReactNode; onClick?: () => void })`.
  Accessibility: ring is decorative; reduced motion → static angle.
  Verify: `npm run preview -- conic-ring-button` then `npm run shoot -- .preview/conic-ring-button.html --out .shots/conic-ring-button --sizes 1440x900,390x844 --scroll 0 --hover "[data-ring]"` — Expect: 2px ring visible; on hover the bright arc faces the pointer.

- [ ] **Step 3: Index, validate, verify, React build** — with `gooey-button conic-ring-button`.

- [ ] **Step 4: Commit**

```bash
git add skills
git commit -m "vocab: gooey-button, conic-ring-button" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 15: `liquid-glass-header`

**Files:**
- Create: `skills/liquid-glass-header/SKILL.md` and, because the displacement-map generator is long, `skills/liquid-glass-header/code/liquid-glass-header.html` + `skills/liquid-glass-header/code/LiquidGlassHeader.tsx` (referenced from the SKILL.md sections)
- Sources: `LEO/references/components.md:65-82`, `LEO/SKILL.md` §Gotchas ("Liquid glass is Chromium-only"), `LEO/assets/starter.html:518-585` (`liquidGlass(el, { radius = 20, blur = 12 })`), `BRX/Header.tsx`

**Interfaces:**
- Produces: entry `liquid-glass-header`; first entry using the `code/` mechanism (validator accepts `` `code/LiquidGlassHeader.tsx` `` and `` `code/liquid-glass-header.html` ``).

- [ ] **Step 1: Write the entry** — category `navigation`, deps `[none]`, aliases `[glass-header, frosted-nav, refracting-header]`, related `[gooey-button, conic-ring-button]`.
  Numbers *(measured)*: header transparent at top; glass layer behind content `rgb(0 0 0/.1)`, opacity flips to 1 after ~40px scroll with `transition: opacity .5s`; padding `.5rem .75rem` → `1.5rem 2rem` at ≥1280px; nav ~14px weight 500 with chevrons rotating on open; `backdrop-filter: url(#glass) blur(12px)` in Chromium; SVG filter: `feImage` (generated map the same size as the bar: black rect + red horizontal gradient + blue vertical gradient, difference blend, inset 50% grey rect blurred 6px) → `feDisplacementMap` scale −60 (keep R), −48 (keep G), −36 (keep B) → `feBlend screen` ×2; rebuild the map on resize (ResizeObserver); Safari/Firefox → plain `blur(12px)`.
  SKILL.md sections hold the explanation and the key CSS; **React** section says "Full component: `code/LiquidGlassHeader.tsx`" and **Vanilla** section says "Full demo: `code/liquid-glass-header.html`", each followed by the 15–25 most important lines inline in a ```` ```css ```` or ```` ```ts ```` block (not `tsx`/`html`, so the validator uses the file).
  `code/LiquidGlassHeader.tsx`: `"use client"`, `export default function LiquidGlassHeader({ links, logo }: { links?: string[]; logo?: string })`, port of `liquidGlass()` inside `useEffect` with cleanup; demo content below the header (200vh of gradient blocks) so the glass is visible.
  `code/liquid-glass-header.html`: full document with the same demo.
  Mobile: logo + one button + hamburger (menu opens a full-screen sheet; `aria-expanded`).
  Verify: `npm run preview -- liquid-glass-header` then `npm run shoot -- .preview/liquid-glass-header.html --out .shots/liquid-glass-header --sizes 1440x900,390x844 --scroll 0,200` — Expect: transparent at 0; glass bar with blurred/refracted content behind it at 200; at 390 hamburger layout, no overflow.

- [ ] **Step 2: Index, validate, verify, React build** — `npm run index && npm run validate`; Verify commands; `npm run harness -- liquid-glass-header && cd harness && npm run build && cd ..`.

- [ ] **Step 3: Commit**

```bash
git add skills
git commit -m "vocab: liquid-glass-header" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 16: `typewriter-pill`, `fit-text`, `velocity-marquee`

**Files:**
- Create: `skills/typewriter-pill/SKILL.md`, `skills/fit-text/SKILL.md`, `skills/velocity-marquee/SKILL.md`
- Sources: `LEO/references/effects.md:164-201`, `LEO/assets/starter.html:659-671`, `BRX/FitText.tsx`, `BRX/Marquee.tsx`

**Interfaces:**
- Consumes: `smooth-scroll` velocity (optional; falls back to `scrollY` delta).
- Produces: entries `typewriter-pill`, `fit-text`, `velocity-marquee`.

- [ ] **Step 1: Write `typewriter-pill`** — category `text`, deps `[none]`, aliases `[typing-prompt, typewriter-text]`, related `[focus-scale-rows]`.
  Numbers *(measured)*: type 45ms/char, hold 1.6s, delete 25ms/char, 400ms gap, then next prompt; caret `2px × 1em`, `animation: blink 1s steps(1) infinite` (`50% { opacity: 0 }`); pill `padding: 1rem 1.6rem; border-radius: 1.25rem; border: 1px solid rgb(255 255 255/.45); background: rgb(0 0 0/.25); backdrop-filter: blur(10px)`, ~28px, `white-space: nowrap`, absolutely centred near the bottom (`bottom: 12%`) of its media; start/stop with IntersectionObserver.
  Accessibility: full current prompt in `aria-label`, animated text `aria-hidden`; reduced motion → show each full prompt, swap every 3s with a fade.
  React: `export default function TypewriterPill({ prompts }: { prompts?: string[] })`.
  Verify: `npm run preview -- typewriter-pill` then `npm run shoot -- .preview/typewriter-pill.html --out .shots/typewriter-pill --sizes 1440x900,390x844 --scroll 0 --wait 1500` — Expect: partially typed prompt with caret in the glass pill; at 390 the pill fits (text may truncate with ellipsis, no overflow).

- [ ] **Step 2: Write `fit-text`** — category `text`, deps `[none]`, aliases `[fit-to-width, wordmark-fit, full-width-text]`, related `[]`.
  Numbers *(measured)*: set `font-size: 100px`, measure, then `fontSize = 100 * parent.clientWidth / el.getBoundingClientRect().width * .995 px`; run on load, `document.fonts.ready`, and `ResizeObserver(parent)`; element `display: inline-block; white-space: nowrap; font: 900 1em/.8 <display>; font-stretch: 125%`.
  Variant **css-only** *(estimated)*: container-query units (`container-type: inline-size` + `font-size: calc(100cqw / <char-count-factor>)`) when the text is fixed.
  React: `export default function FitText({ children = "WORDMARK" }: { children?: string })`.
  Verify: `npm run preview -- fit-text` then `npm run shoot -- .preview/fit-text.html --out .shots/fit-text --sizes 1440x900,390x844 --scroll 0` — Expect: wordmark spans the container edge to edge at both sizes, no overflow.

- [ ] **Step 3: Write `velocity-marquee`** — category `motion`, deps `[none]`, aliases `[logo-marquee, infinite-marquee, ticker]`, related `[smooth-scroll]`.
  Numbers *(measured)*: `mask-image: linear-gradient(90deg, transparent, #000 var(--fade), #000 calc(100% - var(--fade)), transparent)` with `--fade: 10rem`; content duplicated until > 2 viewports wide plus one `aria-hidden` clone; per frame `x -= .6 + min(|velocity| * .25, 12)`, wrap `if (x <= -w) x += w`, `translate3d(x px, 0, 0)` on track and clone; logos ~32px tall (`h-8`), gaps 15rem desktop (6rem phones); scrolling surges, then settles to base speed.
  Variant **css-only**: `@keyframes` translate −50% over 30s linear infinite, no velocity.
  Accessibility: pause on hover/focus; reduced motion → static row (no animation), still masked.
  React: `export default function VelocityMarquee({ items }: { items?: string[] })` — demo items are text logos ("NORTHWIND", "VELOCE", …) in the display face.
  Verify: `npm run preview -- velocity-marquee` then `npm run shoot -- .preview/velocity-marquee.html --out .shots/velocity-marquee --sizes 1440x900,390x844 --scroll 0,400` — Expect: faded edges; row shifted between shots; no page overflow (the track is clipped).

- [ ] **Step 4: Index, validate, verify, React build** — with `typewriter-pill fit-text velocity-marquee`.

- [ ] **Step 5: Commit**

```bash
git add skills
git commit -m "vocab: typewriter-pill, fit-text, velocity-marquee" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 17: `style-leonardo` and parity check

**Files:**
- Create: `skills/style-leonardo/SKILL.md`, `skills/style-leonardo/assets/starter.html` (copy of `LEO/assets/starter.html`)
- Scratch (gitignored): `.parity/old.html`, `.parity/new.html`, `.shots/parity-old/`, `.shots/parity-new/`
- Sources: `LEO/SKILL.md` (DNA, section catalogue, gotchas), `LEO/references/design-tokens.md` (all), `LEO/references/scroll-engine.md:98-105`, `LEO/references/verify.md:44-54`

**Interfaces:**
- Consumes: all 17 Phase 1 entries.
- Produces: `style-leonardo` with `metadata.uses` = `[smooth-scroll, scroll-scrub-stage, scroll-reveal, typographic-tunnel, depth-warp-gallery, scale-in-media, focus-scale-rows, hex-prism-carousel, pill-tabs, masonry-prompt-cards, distance-scale-slider, tombstone-card, gooey-button, conic-ring-button, liquid-glass-header, typewriter-pill, fit-text, velocity-marquee]`.

Note: that list has 18 names; the spec's "17 entri" heading undercounts its own table, which lists these same 18 (fixed in the spec in Task 1 Step 2).

- [ ] **Step 1: Write `skills/style-leonardo/SKILL.md`** from `templates/style.md`:
  - Frontmatter `name: style-leonardo`; description: "Build cinematic, dark, scroll-driven pages in the Leonardo.ai homepage look — 3D typographic tunnel hero, images flying through depth, concave stats prism, sticky scroll storytelling, gooey and light-ring buttons, liquid-glass header, heavy wide uppercase type with one neon accent at a time. Use when the user asks for a page "like Leonardo.ai", "Leonardo style", "gaya Leonardo", or an AI / generative / creative-tool landing page with bold black-and-neon scroll animation." (No `disable-model-invocation`.) `metadata.uses` as above; `sources: ["https://leonardo.ai (studied 2026-11)"]`; `updated: 2026-11-28`.
  - **Design DNA**: the seven points from `LEO/SKILL.md` "The design DNA", reworded tightly.
  - **Tokens**: everything from `LEO/references/design-tokens.md` (colours table and rules, fonts + Google Fonts link, fluid root, clamp type scale, spacing/radius/breakpoints, motion tokens, Tailwind v4 `@theme`). If this pushes the file past ~300 lines, move the token tables to `skills/style-leonardo/references/tokens.md` and keep a 20-line summary + link.
  - **Page recipe** table, in order: Header → `liquid-glass-header` + `gooey-button` / `conic-ring-button`; Hero → `scroll-scrub-stage` (300dvh) + `typographic-tunnel` (p 0→.333) + `depth-warp-gallery` (p .18→1); Showreel → `scale-in-media`; Stats → `hex-prism-carousel`; Feature rows ×2–4 → `focus-scale-rows` (skewed-banner variant) + `typewriter-pill`; "Built for …" → `pill-tabs` + `masonry-prompt-cards`; Stories → `distance-scale-slider`; Case studies → `tombstone-card` + `scroll-reveal` (`right`); Logos → `velocity-marquee`; Footer → `fit-text`; Everywhere → `scroll-reveal`, `smooth-scroll`. Tell the reader to call each entry (`/frontend-master:<entry>` or read `../<entry>/SKILL.md`) for its code, and to use `assets/starter.html` as the integrated single-file reference.
  - **Integration rules**: one Lenis + one rAF loop + cached layout (from `scroll-scrub-stage`); `html.is-static` below 1024px and under reduced motion swaps tunnel → stacked wordmark, warp → grid, unpins stages, stops autoplay; lazy-load below the hero, `content-visibility: auto` on long sections, pause off-screen videos/typewriters.
  - **Gotchas**: the seven from `LEO/SKILL.md` "Gotchas that cost time", plus the verify checklist from `LEO/references/verify.md:44-54`.

- [ ] **Step 2: Copy the starter**

Run: `mkdir -p skills/style-leonardo/assets && cp ~/.claude/skills/frontend-leonardo-ai/assets/starter.html skills/style-leonardo/assets/starter.html`

- [ ] **Step 3: Validate**

Run: `npm run index && npm run validate`
Expected: `0 errors`; INDEX.md `## styles` lists `style-leonardo`.

- [ ] **Step 4: Parity build**

Copy the old starter to `.parity/old.html`. Then, acting as a developer who only has `style-leonardo` and its entries (do **not** open `assets/starter.html` or `LEO/` for this step), build `.parity/new.html` as a single vanilla file following the Page recipe top to bottom, taking each section's code from its entry's Vanilla block.

- [ ] **Step 5: Screenshot both and compare**

```bash
npm run shoot -- .parity/old.html --out .shots/parity-old --sizes 1440x900,390x844 --scroll 0,300,600,1100,1800,2600,3600
npm run shoot -- .parity/new.html --out .shots/parity-new --sizes 1440x900,390x844 --scroll 0,300,600,1100,1800,2600,3600
```
Expected: both print `no errors`. Read each pair of JPGs; the same section and effect state must appear at the same scroll position (tunnel at 0/300, warp at 1100, showreel/prism later; static layout at 390). Copy is allowed to differ. For every mismatch, fix the **entry or the style recipe** (not `new.html` by hand), rebuild `new.html` from the fixed entry, and re-shoot.

- [ ] **Step 6: Commit**

```bash
git add skills
git commit -m "style: style-leonardo composed from vocabulary entries" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Phase 2 — Modern vocabulary

Common frontmatter for Phase 2 entries: `sources: ["general knowledge"]`, `motion-verified: false`, `updated: 2026-11-28`; all numbers *(estimated)*. Run each entry through the same five-step loop (write → index+validate → Verify + read JPGs → harness build → commit).

### Task 18: Pointer effects — `magnetic-button`, `tilt-card`, `spotlight-card`, `cursor-follower`

**Files:**
- Create: `skills/magnetic-button/SKILL.md`, `skills/tilt-card/SKILL.md`, `skills/spotlight-card/SKILL.md`, `skills/cursor-follower/SKILL.md`
- Modify: `skills/gooey-button/SKILL.md` (add `magnetic-button` to `related`)

**Interfaces:**
- Produces: entries `magnetic-button`, `tilt-card`, `spotlight-card`, `cursor-follower`. All four share: only active under `(hover: hover) and (pointer: fine)`; one rAF loop per component that stops when idle; reduced motion → no movement.

- [ ] **Step 1: Write `magnetic-button`** — category `interaction`, deps `[none]`, aliases `[magnet-button, cursor-pull-button]`, related `[gooey-button, cursor-follower]`.
  Numbers: activation zone = button rect expanded by 40px on each side; target offset = `(pointer − centre)`; button translate = `offset * .35`, label extra translate = `offset * .15` (label moves further, giving depth); follow with `lerp .15` per frame; on leave spring back via `transition: transform .7s cubic-bezier(.22,1.4,.36,1)`; max travel clamp 24px.
  React: `export default function MagneticButton({ children = "Let's talk", strength = 0.35 }: { children?: React.ReactNode; strength?: number })`.
  Verify: `npm run preview -- magnetic-button` then `npm run shoot -- .preview/magnetic-button.html --out .shots/magnetic-button --sizes 1440x900,390x844 --scroll 0 --hover "[data-magnetic]"` — Expect: hover shot shows the button displaced toward the pointer position Playwright uses (element centre → small or zero offset is acceptable; the demo also includes a variant button with `data-demo-offset` that renders a fixed 20px pull so the state is visible in a still).

- [ ] **Step 2: Write `tilt-card`** — category `interaction`, deps `[none]`, aliases `[3d-tilt, parallax-tilt-card, hover-tilt]`, related `[spotlight-card, card-stack]`.
  Numbers: `perspective: 900px` on the wrapper; max rotation 12deg on each axis (`rotateX = −ny * 12`, `rotateY = nx * 12`, `nx, ny ∈ [−1, 1]` from pointer position in the card); `scale(1.03)` on hover; follow `lerp .1`; inner content layer `translateZ(40px)` with `transform-style: preserve-3d`; glare `radial-gradient(circle at var(--gx) var(--gy), rgb(255 255 255/.22), transparent 60%)` with `mix-blend-mode: overlay`; reset `transition: transform .6s cubic-bezier(.16,1,.3,1)`; shadow offset follows tilt (`0 calc(20px + ny*10px) 40px rgb(0 0 0/.4)`).
  Gotcha: no `overflow: hidden`/opacity/filter on elements inside the preserve-3d chain (same flattening rule as `typographic-tunnel`); put the radius clip on the inner face.
  React: `export default function TiltCard({ title = "Tilt me", hue = 260 }: { title?: string; hue?: number })`.
  Verify: `npm run preview -- tilt-card` then `npm run shoot -- .preview/tilt-card.html --out .shots/tilt-card --sizes 1440x900,390x844 --scroll 0 --hover "[data-tilt-demo-corner]"` — Expect: hovering the demo's top-left corner hotspot shows the card tilted with glare toward that corner.

- [ ] **Step 3: Write `spotlight-card`** — category `interaction`, deps `[none]`, aliases `[glow-card, mouse-spotlight, border-glow-card]`, related `[bento-grid, tilt-card]`.
  Numbers: one `pointermove` listener on the **grid** writes `--x/--y` (px, relative to each card) to every card so the glow bleeds across neighbours' borders; fill `radial-gradient(400px circle at var(--x) var(--y), rgb(255 255 255/.10), transparent 40%)`; border via masked `::before` 1px with the same gradient at `.45` alpha; base card `background: #0b0b0b; border: 1px solid rgb(255 255 255/.08); border-radius: 1rem`; glow opacity 0 → 1 over `.4s` while the pointer is over the grid.
  React: `export default function SpotlightCard({ items }: { items?: { title: string; body: string }[] })` — renders a 3×2 grid of cards.
  Verify: `npm run preview -- spotlight-card` then `npm run shoot -- .preview/spotlight-card.html --out .shots/spotlight-card --sizes 1440x900,390x844 --scroll 0 --hover "[data-spotlight] > :nth-child(2)"` — Expect: glow centred on card 2 and faint glow on adjacent card borders.

- [ ] **Step 4: Write `cursor-follower`** — category `interaction`, deps `[none]`, aliases `[custom-cursor, cursor-ring, blob-cursor]`, related `[magnetic-button]`.
  Numbers: dot 8px follows the pointer exactly (transform per frame); ring 40px follows with `lerp .18`; states: over `[data-cursor="link"]` ring `scale(1.6)` + white fill + `mix-blend-mode: difference`; over `[data-cursor="text"]` ring becomes a `2px × 28px` bar; mousedown ring `scale(.8)`; leaving the window fades both to 0 over `.3s`; `pointer-events: none`, `position: fixed`, `z-index: 9999`; native cursor stays visible unless `hideNative` is set.
  Accessibility: purely decorative (`aria-hidden`); disabled on touch and under reduced motion (ring snaps with lerp 1 or is hidden).
  React: `export default function CursorFollower({ hideNative = false }: { hideNative?: boolean })` — renders the cursor plus a small demo area with link and text targets.
  Verify: `npm run preview -- cursor-follower` then `npm run shoot -- .preview/cursor-follower.html --out .shots/cursor-follower --sizes 1440x900 --scroll 0 --hover "[data-cursor=link]"` — Expect: enlarged difference-blended ring over the link.

- [ ] **Step 5: Update `gooey-button` related** — set `related: [conic-ring-button, magnetic-button]`.

- [ ] **Step 6: Index, validate, verify, React build** — with `magnetic-button tilt-card spotlight-card cursor-follower`.

- [ ] **Step 7: Commit**

```bash
git add skills
git commit -m "vocab: magnetic-button, tilt-card, spotlight-card, cursor-follower" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 19: Text effects — `text-scramble`, `split-text-reveal`, `animated-counter`

**Files:**
- Create: `skills/text-scramble/SKILL.md`, `skills/split-text-reveal/SKILL.md`, `skills/animated-counter/SKILL.md`

**Interfaces:**
- Produces: entries `text-scramble`, `split-text-reveal`, `animated-counter`.

- [ ] **Step 1: Write `text-scramble`** — category `text`, deps `[none]`, aliases `[decode-text, glitch-text, shuffle-text]`, related `[split-text-reveal]`.
  Numbers: charset `ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!<>-_\/[]{}=+*^?#`; total ≈ 800ms; for char i: `start = rand(0, .4) * D`, `end = start + rand(.3, .6) * D`; between start and end show a random glyph, re-rolled with probability .28 per frame; after end show the final char; spaces never scramble; in-progress glyphs at `opacity: .5`; trigger once on enter (IntersectionObserver threshold .6) and again on hover; monospace or `font-variant-numeric: tabular-nums` recommended to avoid width jitter.
  Accessibility: final text in `aria-label`, glyph spans `aria-hidden`; reduced motion → final text immediately.
  React: `export default function TextScramble({ text = "DESIGN VOCABULARY" }: { text?: string })`.
  Verify: `npm run preview -- text-scramble` then `npm run shoot -- .preview/text-scramble.html --out .shots/text-scramble --sizes 1440x900,390x844 --scroll 0 --wait 200` and `npm run shoot -- .preview/text-scramble.html --out .shots/text-scramble-done --sizes 1440x900 --scroll 0 --wait 1500` — Expect: mixed random glyphs at 200ms; final text at 1500ms.

- [ ] **Step 2: Write `split-text-reveal`** — category `text`, deps `[none]`, aliases `[line-reveal, word-reveal, char-stagger]`, related `[scroll-reveal, text-scramble]`.
  Numbers: modes `lines | words | chars`; each unit inside an `overflow: hidden` mask (`display: inline-block`, `padding-bottom: .1em` so descenders are not clipped); inner `translateY(110%)` (optionally `rotate(4deg)`) → `none`; duration `.9s cubic-bezier(.16,1,.3,1)`; stagger lines 120ms, words 60ms, chars 18ms; trigger once at IntersectionObserver threshold .3; lines mode re-splits on resize (debounced 150ms) by grouping words by `offsetTop`.
  Accessibility: original text in `aria-label` on the parent, split spans `aria-hidden`; reduced motion → whole block fades in over `.4s`.
  Variant **gsap-splittext**: GSAP 3.13+ ships SplitText for free; deps then `[gsap]`.
  React: `export default function SplitTextReveal({ text = "Motion that reads like language", mode = "words" }: { text?: string; mode?: "lines" | "words" | "chars" })`.
  Verify: `npm run preview -- split-text-reveal` then `npm run shoot -- .preview/split-text-reveal.html --out .shots/split-text-reveal --sizes 1440x900,390x844 --scroll 0,900 --wait 1400` — Expect: headline in view fully revealed; at 390 lines wrap without clipping descenders.

- [ ] **Step 3: Write `animated-counter`** — category `text`, deps `[none]`, aliases `[count-up, number-ticker, stat-counter]`, related `[hex-prism-carousel]`.
  Numbers: 0 → target over 1.8s with expo-out `1 − 2^(−10t)`; starts once at IntersectionObserver threshold .5; formatting `Intl.NumberFormat(locale, { maximumFractionDigits })` with decimals taken from the target; prefix/suffix (`+`, `%`, `K`); `font-variant-numeric: tabular-nums` and `min-width` in `ch` sized to the final string to stop layout shift.
  Accessibility: final value in `aria-label`; animated number `aria-hidden`; reduced motion → final value immediately.
  React: `export default function AnimatedCounter({ value = 12480, suffix = "+", label = "Projects shipped" }: { value?: number; suffix?: string; label?: string })`.
  Verify: `npm run preview -- animated-counter` then `npm run shoot -- .preview/animated-counter.html --out .shots/animated-counter --sizes 1440x900,390x844 --scroll 0 --wait 2500` — Expect: final values shown with separators and suffixes.

- [ ] **Step 4: Index, validate, verify, React build** — with `text-scramble split-text-reveal animated-counter`.

- [ ] **Step 5: Commit**

```bash
git add skills
git commit -m "vocab: text-scramble, split-text-reveal, animated-counter" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 20: Layout, scroll and background — `bento-grid`, `horizontal-scroll-section`, `parallax-layers`, `grain-overlay`

**Files:**
- Create: `skills/bento-grid/SKILL.md`, `skills/horizontal-scroll-section/SKILL.md`, `skills/parallax-layers/SKILL.md`, `skills/grain-overlay/SKILL.md`

**Interfaces:**
- Consumes: `scroll-scrub-stage` (progress and static mode pattern), `scroll-reveal`.
- Produces: entries `bento-grid`, `horizontal-scroll-section`, `parallax-layers`, `grain-overlay`.

- [ ] **Step 1: Write `bento-grid`** — category `layout`, deps `[none]`, aliases `[bento-box, feature-grid, tile-grid]`, related `[spotlight-card, scroll-reveal]`.
  Numbers: `grid-template-columns: repeat(4, 1fr); grid-auto-rows: minmax(11rem, auto); grid-auto-flow: dense; gap: 1rem`; tile spans `feature` 2×2, `wide` 2×1, `tall` 1×2, `small` 1×1; radius `1.5rem`, padding `1.5rem`, `background: #0f0f10; border: 1px solid rgb(255 255 255/.08)`; hover border `.2` alpha + `translateY(-2px)` over `.3s`; ≤1024px 2 columns (feature stays 2×2); ≤640px 1 column, all tiles `span 1`, rows auto; reveal `up` stagger 60ms.
  React: `export default function BentoGrid({ tiles }: { tiles?: { title: string; body: string; size: "feature" | "wide" | "tall" | "small"; hue: number }[] })` — demo 7 tiles.
  Verify: `npm run preview -- bento-grid` then `npm run shoot -- .preview/bento-grid.html --out .shots/bento-grid --sizes 1440x900,820x1180,390x844 --scroll 0` — Expect: no holes at 1440 (dense flow), 2 columns at 820, single column at 390.

- [ ] **Step 2: Write `horizontal-scroll-section`** — category `scroll`, deps `[none]`, aliases `[horizontal-scroll, sideways-scroll, pinned-horizontal-gallery]`, related `[scroll-scrub-stage]`.
  Numbers: wrapper height set in JS on measure to `trackWidth − innerWidth + innerHeight` px; stage `position: sticky; top: 0; height: 100dvh; overflow: hidden`; `x = −p * (trackWidth − innerWidth)` applied as `translate3d(x px, 0, 0)`; panels `width: 70vw` (desktop), `gap: 2rem`, `padding-inline: 8vw`; progress bar `scaleX(p)`; static mode (<1024px or reduced motion): wrapper height auto, track `overflow-x: auto; scroll-snap-type: x mandatory`, panels `85vw` with `scroll-snap-align: center`.
  React: `export default function HorizontalScrollSection({ panels }: { panels?: { title: string; hue: number }[] })` — demo 5 panels.
  Verify: `npm run preview -- horizontal-scroll-section` then `npm run shoot -- .preview/horizontal-scroll-section.html --out .shots/horizontal-scroll-section --sizes 1440x900,390x844 --scroll 0,900,1800` — Expect at 1440: panels shift left as scroll increases, progress bar grows; at 390 native horizontal scroller and no page overflow.

- [ ] **Step 3: Write `parallax-layers`** — category `scroll`, deps `[none]`, aliases `[parallax, depth-layers, scroll-parallax]`, related `[scroll-scrub-stage, smooth-scroll]`.
  Numbers: each layer has `data-speed` in `[−0.3, 0.6]`; `offset = (elementCenter − viewportCenter) * speed`, clamped to ±240px, applied as `translate3d(0, offset px, 0)`; only elements within one viewport of the screen are updated; layout cached (see `scroll-scrub-stage`); reduced motion → no transform.
  Variant **pointer-parallax**: layers move `± depth * 20px` with the pointer, `lerp .08`, only for `(pointer: fine)`.
  React: `export default function ParallaxLayers({ layers }: { layers?: { label: string; speed: number; hue: number }[] })` — demo hero with 4 layers.
  Verify: `npm run preview -- parallax-layers` then `npm run shoot -- .preview/parallax-layers.html --out .shots/parallax-layers --sizes 1440x900,390x844 --scroll 0,400` — Expect: layers in different relative positions between the two shots.

- [ ] **Step 4: Write `grain-overlay`** — category `background`, deps `[none]`, aliases `[noise-overlay, film-grain, noise-texture]`, related `[]`.
  Numbers: SVG `feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="4" stitchTiles="stitch"` on a 200×200 tile as a data URI background; overlay `position: fixed; inset: -100%; width: 300%; height: 300%` (room to jitter); `opacity: .08` on dark backgrounds, `.05` on light; `mix-blend-mode: overlay`; jitter `animation: grain 1s steps(8) infinite` translating between ±5% offsets; `pointer-events: none; z-index: 9999; aria-hidden="true"`; reduced motion → no jitter (static grain stays).
  Performance: transform-only animation on a fixed layer; drop the animation (keep static grain) if the page already runs heavy scroll effects.
  React: `export default function GrainOverlay({ opacity = 0.08 }: { opacity?: number })` — demo shows a gradient hero underneath.
  Verify: `npm run preview -- grain-overlay` then `npm run shoot -- .preview/grain-overlay.html --out .shots/grain-overlay --sizes 1440x900,390x844 --scroll 0` — Expect: visible fine grain over the gradient; no overflow (the overlay is fixed and clipped by the viewport — set `overflow: hidden` on the overlay's fixed wrapper if the shoot reports overflow).

- [ ] **Step 5: Index, validate, verify, React build** — with `bento-grid horizontal-scroll-section parallax-layers grain-overlay`.

- [ ] **Step 6: Commit**

```bash
git add skills
git commit -m "vocab: bento-grid, horizontal-scroll-section, parallax-layers, grain-overlay" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Phase 3 — Integration

### Task 21: Cross-links, README and full-collection check

**Files:**
- Modify: `skills/card-stack/SKILL.md` (`related: [distance-scale-slider, tilt-card]`), `README.md`
- Generated: `skills/vocab/INDEX.md`

**Interfaces:**
- Consumes: every entry.

- [ ] **Step 1: Fill `card-stack` related** — `related: [distance-scale-slider, tilt-card]`.

- [ ] **Step 2: Write `README.md`**

```markdown
# frontend-master

A growing vocabulary of modern UI components, animations and effects for Claude Code. Each entry is a skill you call by name; Claude builds it in your project (React/Next.js + Tailwind or vanilla HTML/CSS/JS) with numbers that make it feel right.

## Install (team)

```
/plugin marketplace add <git-url-of-this-repo>
/plugin install frontend-master@frontend-master
```
Get new entries later with `/plugin marketplace update` and restart Claude Code.

## Use

- `/frontend-master:card-stack` — build a specific entry.
- `/frontend-master:vocab` — browse the catalogue; or just describe what you want ("hero with split-text headline and a magnetic CTA") and the router finds the entries.
- `/frontend-master:style-leonardo` — a whole look composed from entries.
- `/frontend-master:learn-and-update <link | screenshot | video | code>` — study a reference and add entries (it proposes first and asks before committing).

## Develop

```
npm install            # playwright-core for screenshots
npm test               # script tests
npm run index          # regenerate skills/vocab/INDEX.md
npm run validate       # check every skill
npm run preview -- <entry>   # write .preview/<entry>.html
npm run shoot -- .preview/<entry>.html --out .shots/<entry>
npm run harness -- <entry> && cd harness && npm install && npm run build
claude -p --plugin-dir . "<prompt>"   # try the plugin without installing it
```
New entries start from `templates/entry.md`; styles from `templates/style.md`. Set `FRONTEND_MASTER_REPO` to this folder so `learn-and-update` writes here.

## Catalogue

See `skills/vocab/INDEX.md` (generated).
```

- [ ] **Step 3: Full checks**

Run, in order:
```bash
npm test
npm run index && npm run validate
npm run preview
npm run harness && cd harness && npm run build && cd ..
claude plugin validate .
```
Expected: tests pass; `33 skills · 0 errors` (30 entries + vocab + learn-and-update + style-leonardo); every entry produces a preview (exit 0); harness builds all 30 components; plugin validation exits 0. Any warnings for >300 lines: move code into `code/` for that entry and re-run.

- [ ] **Step 4: Commit**

```bash
git add README.md skills
git commit -m "docs: README and cross-links; full collection passes" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 22: Plugin loading, router and learner end-to-end

**Files:**
- Scratch only: a temp folder outside the repo, e.g. `$SCRATCH/fm-e2e/` (`mkdir` it fresh).

**Interfaces:**
- Consumes: the whole plugin.

- [ ] **Step 1: Inventory and context cost**

Run: `claude plugin details --help` to see whether it accepts a path. If it does, run `claude plugin details D:/learning/frontend-master`; if it only takes an installed name, run it as `claude plugin details frontend-master` after Step 6 (dev junction) — or, if the user declines Step 6, skip the cost figure and instead run `claude -p --plugin-dir D:/learning/frontend-master "List every skill whose name starts with frontend-master: and say which ones you can invoke yourself."`.
Expected: lists 33 skills (30 entries + vocab + learn-and-update + style-leonardo); the projected always-loaded token cost counts only `vocab`, `learn-and-update` and `style-leonardo` descriptions (entries are `disable-model-invocation`). If entries show up in the always-loaded cost, stop and report — the hybrid design depends on it.

- [ ] **Step 2: Explicit call works**

From the scratch folder:
```bash
claude -p --plugin-dir D:/learning/frontend-master "/frontend-master:card-stack Build it as a single index.html in this folder." --allowedTools "Read,Write,Edit,Glob,Grep"
```
Expected: `index.html` created containing the card-stack implementation (`data-next`, `translateY(`, `scale(`). Then `npm run shoot` (from the repo, pointing at the scratch file) prints `no errors`.

- [ ] **Step 3: Router finds entries from a vague request**

```bash
claude -p --plugin-dir D:/learning/frontend-master "Which frontend-master entries would you use for: a stack of cards the user flicks away one by one, and headline letters that unscramble into place? Answer with entry names only."
```
Expected: answer contains `card-stack` and `text-scramble`.

- [ ] **Step 4: Learner proposes, then stops**

```bash
FRONTEND_MASTER_REPO=D:/learning/frontend-master claude -p --plugin-dir D:/learning/frontend-master "/frontend-master:learn-and-update https://example.com — propose only." --allowedTools "Read,Glob,Grep,WebFetch"
```
Expected: a proposal table (likely few or no rows for this plain page, e.g. `exists`/none) and a question; **no file in the repo changed** (`git status` clean).

- [ ] **Step 5: Learner writes an approved entry (interactive) — ASK USER first**

Ask the user to pick one real reference (a URL with a distinctive effect, plus one screenshot). With their go-ahead, run `/frontend-master:learn-and-update <their reference>` in an interactive session started with `claude --plugin-dir D:/learning/frontend-master`, approve one row, and confirm: the new entry exists, `npm run validate` reports `0 errors`, INDEX.md lists it, and the skill asked before committing. Commit only if the user approves the entry.

- [ ] **Step 6: Optional persistent dev mode — ASK USER first**

If the user wants the plugin always loaded while developing: create a junction `C:\Users\ERLIT067\.claude\skills\frontend-master` → `D:\learning\frontend-master` (`New-Item -ItemType Junction -Path "$env:USERPROFILE\.claude\skills\frontend-master" -Target "D:\learning\frontend-master"`), restart Claude Code, and confirm `/frontend-master:vocab` resolves (`frontend-master@skills-dir`). Also offer to set `FRONTEND_MASTER_REPO` as a user environment variable (`[Environment]::SetEnvironmentVariable('FRONTEND_MASTER_REPO','D:\learning\frontend-master','User')`).

- [ ] **Step 7: Record results**

Append a short "Verified 2026-11-28" note to `README.md` §Develop listing what Steps 1–5 confirmed; commit:
```bash
git add README.md
git commit -m "docs: record end-to-end verification" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 23: Retire the old skill and publish — ASK USER for each step

**Files:**
- Delete (outside repo): `C:\Users\ERLIT067\.claude\skills\frontend-leonardo-ai\`

- [ ] **Step 1: Confirm parity evidence exists** — Task 17 Step 5 screenshots matched and the style validated. If not, stop.

- [ ] **Step 2: ASK USER — remove the old skill**

Tell the user: deleting `~/.claude/skills/frontend-leonardo-ai` (7 files) is permanent unless backed up; everything it contained now lives in `style-leonardo` + its 18 entries. Offer to move it to the scratch folder instead of deleting. On a clear yes, run the chosen command (move preferred):
```bash
mv ~/.claude/skills/frontend-leonardo-ai "$SCRATCH/frontend-leonardo-ai.bak"
```

- [ ] **Step 3: ASK USER — create the remote and push**

Ask which host/visibility they want (e.g. GitHub, private). On a yes with details:
```bash
gh repo create <owner>/frontend-master --private --source D:/learning/frontend-master --push
```
Then update `README.md` install line with the real URL, commit, push.

- [ ] **Step 4: Tell the team how to install** — give the user the two `/plugin` lines from the README with the real URL.
