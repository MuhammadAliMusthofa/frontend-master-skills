import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { sectionText } from './collection.mjs';

const EXT = { html: '.html', tsx: '.tsx' };
const SECTION = { html: 'Vanilla HTML/CSS/JS', tsx: 'React / Next.js + Tailwind' };

export function firstFence(text, lang) {
  const m = text.match(new RegExp('^```' + lang + '[^\\n]*\\n([\\s\\S]*?)^```[ \\t]*$', 'm'));
  return m ? m[1] : null;
}

export function codeRef(text, lang) {
  const m = text.match(new RegExp('`(code/[A-Za-z0-9._-]+\\' + EXT[lang] + ')`'));
  return m ? m[1] : null;
}

export function extractCode(skill, skillDir, lang) {
  const sec = sectionText(skill.body ?? '', SECTION[lang]);
  if (sec == null) return null;
  const inline = firstFence(sec, lang);
  if (inline) return inline;
  const ref = codeRef(sec, lang);
  if (ref && existsSync(join(skillDir, ref))) return readFileSync(join(skillDir, ref), 'utf8');
  return null;
}
