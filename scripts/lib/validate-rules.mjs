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
