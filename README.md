# frontend-master

A growing vocabulary of modern UI components, animations and effects for Claude Code. Each entry is a skill you call by name; Claude builds it in your project (React/Next.js + Tailwind or vanilla HTML/CSS/JS) with the numbers that make it feel right — durations, easings, distances — plus accessibility, reduced-motion and mobile behaviour.

## Install (team)

```
/plugin marketplace add MuhammadAliMusthofa/frontend-master-skills
/plugin install frontend-master@frontend-master
```

Existing installations need one update through `/plugin` → **Marketplaces** → **frontend-master** → **Update marketplace** to receive the new update command. Run `/reload-plugins` if prompted.

After that, run `/frontend-master:auto update` whenever you want the latest GitHub commit. Reload with `/reload-plugins` or open a new session after updating. The plugin follows marketplace commits without a separate release version.

## Use

- `/frontend-master:card-stack` — build one specific entry.
- `/frontend-master:vocab` — browse the catalogue. Or just describe what you want ("a hero with a split-text headline and a magnetic CTA") and the `vocab` router finds the entries.
- `/frontend-master:style-leonardo` — a whole page look composed from entries.
- `/frontend-master:learn-and-update <link | screenshot | video | code>` — study a reference and add entries. It proposes first and asks before committing or pushing.
- `/frontend-master:auto update` — refresh the GitHub marketplace and update the installed plugin on demand.

Vocabulary entries are `disable-model-invocation: true`: they cost no context until called. Only `vocab`, `learn-and-update` and the `style-*` skills are always visible to Claude.

## Catalogue

30 entries + 1 style (generated list: `skills/vocab/INDEX.md`).

| Category | Entries |
|---|---|
| scroll | smooth-scroll, scroll-scrub-stage, scroll-reveal, typographic-tunnel, depth-warp-gallery, scale-in-media, focus-scale-rows, horizontal-scroll-section, parallax-layers |
| component | card-stack, hex-prism-carousel, pill-tabs, distance-scale-slider, tombstone-card |
| interaction | gooey-button, conic-ring-button, magnetic-button, tilt-card, spotlight-card, cursor-follower |
| text | typewriter-pill, fit-text, text-scramble, split-text-reveal, animated-counter |
| layout | masonry-prompt-cards, bento-grid |
| navigation | liquid-glass-header |
| motion | velocity-marquee |
| background | grain-overlay |
| styles | style-leonardo |

## Web demo gallery

```sh
npm run harness
npm --prefix harness install
npm --prefix harness run dev
```

Open `http://localhost:3100`, choose a demo, then select **Salin prompt** to copy its implementation prompt. Each demo can also open in its own tab. Run `npm run harness` again after changing or adding skills.

## Develop

```
npm install                          # playwright-core (screenshots only)
npm test                             # script tests (node:test)
npm run index                        # regenerate skills/vocab/INDEX.md
npm run validate                     # check every skill (frontmatter, sections, links, index)
npm run verify -- <entry...>         # run each entry's Verify commands (preview + screenshots)
npm run preview -- <entry>           # write .preview/<entry>.html from the vanilla code
npm run shoot -- <file|url> --out .shots/x [--sizes 1440x900,390x844] [--scroll 0,600] [--hover sel] [--click sel] [--press Key]
npm run harness -- <entry...>        # write the React components into harness/src/generated
cd harness && npm install && npm run build
claude -p --plugin-dir . "<prompt>"  # try the plugin without installing it
```

- New entries start from `templates/entry.md`; styles from `templates/style.md`.
- Long code lives in `skills/<entry>/code/` and is referenced from the entry's React / Vanilla sections.
- Set `FRONTEND_MASTER_REPO` to this folder so `learn-and-update` writes here (it also detects the repo when the plugin is loaded with `--plugin-dir`).
- `build-index.mjs`, `validate.mjs` and `scripts/lib/*` have no npm dependencies; Node ≥ 18.

## Verified (2026-11-28)

With the plugin loaded via `claude -p --plugin-dir .`:

- A session sees only `frontend-master:vocab`, `frontend-master:learn-and-update` and `frontend-master:style-leonardo` in its skill list — the 30 entries stay out of context until called (real always-on cost ≈ 540 tokens; `claude plugin details` over-estimates it as ~3.6k because it counts every description).
- `/frontend-master:card-stack` builds a working page from the entry (screenshot states matched its Verify list).
- A vague request ("cards flicked away one by one" + "letters that unscramble") is routed to `card-stack` and `text-scramble`.
- `learn-and-update` resolves the repo from the plugin root, proposes, and writes nothing until approved.
- All 30 vanilla demos and all 30 React components render at 1440×900 and 390×844 with no console errors and no horizontal overflow.
- `style-leonardo` rebuilt the original Leonardo-style starter from entries only, matching it section by section.
