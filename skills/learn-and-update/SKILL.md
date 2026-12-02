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

After a push, remind the user that marketplace installations can run `/frontend-master:auto update` and then `/reload-plugins` to load the new entries. Installations that do not have the command yet can update via `/plugin` → **Marketplaces** → **frontend-master** → **Update marketplace**.
