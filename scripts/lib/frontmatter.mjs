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
