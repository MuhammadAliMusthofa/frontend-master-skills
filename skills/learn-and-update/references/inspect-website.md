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
