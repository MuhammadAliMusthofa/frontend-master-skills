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
     transform/opacity only where possible; demo media = CSS gradients or inline SVG; no brand names, logos, copy or paid fonts.
     React: one tsx fence, "use client", `export default function <PascalName>`, every prop optional with demo defaults.
     Imports only: react, lenis, lenis/react, motion/react, gsap, gsap/ScrollTrigger — and only those listed in deps.
     Vanilla: one html fence, full document from <!DOCTYPE html>; CDNs only https://unpkg.com/lenis@1.3.29/dist/lenis.min.js
     and https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js (+ /dist/ScrollTrigger.min.js). -->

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
