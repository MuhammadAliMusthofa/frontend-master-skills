# Naming and classifying entries

## Names

- kebab-case English, 1–3 words, naming what is **seen**: `card-stack`, `text-scramble`, `liquid-glass-header`.
- No brand names (`leonardo-tunnel` ✗ → `typographic-tunnel` ✓), no vague praise (`cool-hover` ✗), no framework names (`react-marquee` ✗).
- Prefer the most common industry name; put the other names in `aliases` (e.g. `card-stack` aliases `stacked-cards`, `swipe-deck`).
- Reserved: `vocab`, `learn-and-update`, anything starting `style-`.

## Category (pick the one that best describes the core)

| Category | Core of the pattern | Examples |
|---|---|---|
| layout | arrangement of blocks | bento-grid, masonry-prompt-cards |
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
- Different structure or a different core motion (a card *fan* that rotates vs a card *stack* that offsets — close: variant; a 3D *prism* vs a flat *slider* — different: new entry) → **new**.
- When in doubt, propose it as a variant; the user can promote it.
