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
