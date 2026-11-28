# style-leonardo — design tokens

Values read from the live stylesheet (Nov 2026). Use them as-is for the look; swap the accent if the project has its own brand.

## Colour

| Token | Value | Role |
|---|---|---|
| `--black` | `#000` | page background, everywhere |
| `--white` | `#fff` | headings, primary button |
| `--leo-white` | `#ededed` | body copy on black |
| `--gray2` | `#999` | secondary copy, captions, footer links |
| `--light-gray` | `#d9d9d9` | dividers on light chips |
| `--purple` | `#6e60ee` | brand accent: tunnel words, footer wordmark, active tab, inline icons |
| `--purple-light` | `#a8a2f6` | hover tints |
| `--purple-400` / `--purple-600` | `#7c71f7` / `#523be7` | lighter / deeper purple |
| `--green` | `#03e65b` | `<strong>` in big headlines, model tags, stats |
| `--yellow` | `#ffc533` | stats, feature banners |
| `--hotpink` | `#ff3386` | stats, feature banners |
| `--pink` / `--pink2` | `#d591d5` / `#d25fff` | occasional accents |
| `--blue` | `#33d0ff` | stats |
| `--orange` / `--watermelon` | `#ff5d4b` | accents |

Rules: black background on every section (no grey bands). One accent per element; neon colours are used as solid fills or giant type, never blended into gradients. Glass surfaces are `rgb(0 0 0 / .1)` to `.25` with blur, borders `rgb(255 255 255 / .1)`.

Tombstone card surface: `linear-gradient(180deg, #0A0A0A 0%, #252525A6 100%)`, `border: 1px solid rgb(255 255 255 / .1)`, `backdrop-filter: blur(4px)`.

## Fonts

The reference uses proprietary faces. Use the free substitutes; do not ship the originals.

| Role | Reference face | Free substitute | Settings |
|---|---|---|---|
| Display (headlines, tunnel, wordmark) | custom heavy wide grotesk, 900 | **Archivo** variable (`wdth 62..125`, `wght 100..900`) | `font-weight:900; font-stretch:125%; text-transform:uppercase; line-height:.8–.95; letter-spacing:-.01em` |
| Condensed display (tunnel side walls, giant numbers) | condensed display 800–900 | Archivo at `font-stretch:62%` (or Anton / Big Shoulders Display) | weight 900 |
| Body / UI | a geometric humanist sans 400/500/700 | **DM Sans** (or Inter, Plus Jakarta Sans) | 500 for body on black reads better than 400 |

```html
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=DM+Sans:opsz,wght@9..40,400..700&display=swap" rel="stylesheet">
```

## Fluid root

Every rem scales with the viewport, so layouts scale like a poster:

```css
html { font-size: clamp(8px, 5.626vw, 25px); }          /* phones   */
@media (min-width: 640px)  { html { font-size: 2.42vw; } }   /* tablets  */
@media (min-width: 1160px) { html { font-size: .9375vw; } }  /* 13.5px at 1440, 18px at 1920 */
```

## Type scale (name = px at the 1440 design width)

Each is `clamp(min, Nrem, max)` with its own line-height:

| Token | Value | LH | Typical use |
|---|---|---|---|
| `--text-12` | `clamp(8px,.66rem,20px)` | 1.25 | captions, tags, mobile body |
| `--text-14` | `clamp(8px,.77rem,22px)` | 1.25 | nav, small buttons |
| `--text-14-clamped` | `clamp(14px,.77rem,22px)` | 1.25 | nav (min 14px) |
| `--text-16` | `clamp(11px,.888rem,24px)` | 1.25 | |
| `--text-18-clamped` | `clamp(16px,1rem,26px)` | 1.33 | button labels |
| `--text-22` | `clamp(12px,1.2222rem,36px)` | 1.2 | body / lead on desktop |
| `--text-24` | `clamp(16px,1.3333rem,36px)` | 1.1 | |
| `--text-28` | `clamp(16px,1.5555rem,33px)` | 1 | prompt pill, card titles |
| `--text-40` | `clamp(16px,2.1925rem,52px)` | .92, ls -.01em | |
| `--text-46` | `clamp(24px,2.55rem,65px)` | 1.1 | feature headings, hero sub-headline |
| `--text-48` | `clamp(24px,2.6666rem,65px)` | .95, ls -.01em | |
| `--text-60` | `clamp(24px,3.23rem,75px)` | .9 | |
| `--text-90` | `clamp(32px,5rem,150px)` | .8 | section headlines |
| `--text-130` | `clamp(50px,7.2222rem,240px)` | .8 | "BUILT FOR MAKERS", case-study headline |
| `--text-220` | `clamp(60px,12.222rem,350px)` | .9 | giant display |
| `--text-250` | `clamp(60px,13.888rem,350px)` | .9 | giant display |

Responsive pattern the reference uses (Tailwind classes): `text-22 sm:text-28 xl:text-46` for feature headings, `text-12 sm:text-14 xl:text-22` for body, `text-22 sm:text-48 xl:text-130` for section headlines. Step down on phones; do not rely on rem alone.

## Spacing, radius, layout

- Base spacing unit `--spacing: .25rem` (Tailwind).
- Section rhythm `.section-spacing-top`: `margin-top` 4rem → 7.5rem (≥640) → 10rem (≥1160).
- Page gutters: 0.75rem (phone) → 1.5rem (sm) → 2rem (xl).
- Radius: `--radius: .625rem`; media cards `1rem–2rem`; scatter images `.5rem`; pills `999px`; tombstone `1.5rem 1.5rem 20rem 20rem` (12–17.5rem on smaller screens).
- Breakpoints: sm 640, md 768, lg 1024 (3D hero turns on), xl 1160, 2xl 1280 (pagination bullets hide).
- Containers: md 28rem, 3xl 48rem, 6xl 72rem, 7xl 80rem; feature copy column 34% wide.

## Motion tokens

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0,0,.2,1)` | button colour, press scale |
| `--ease-in-out` | `cubic-bezier(.4,0,.2,1)` | general |
| `--ease-expo` | `cubic-bezier(.16,1,.3,1)` | reveals, tab indicator, prism snap |
| button colour | `.3s ease-out`, label colour `.4s` with `.15s` delay | gooey fill reads first, text flips after |
| press | `active: scale(.95)` over `.3s` | every button |
| reveal | opacity `.3–.9s`, transform `~1.1s` expo, stagger 80ms | waypoint presets |
| pagination bullet | width/opacity `.75s` | carousels |

## Tailwind v4 `@theme`

```css
@import "tailwindcss";
@theme {
  --color-purple: #6e60ee; --color-purple-light: #a8a2f6;
  --color-green: #03e65b; --color-yellow: #ffc533; --color-hotpink: #ff3386;
  --color-blue: #33d0ff; --color-orange: #ff5d4b; --color-leo-white: #ededed; --color-gray2: #999;
  --font-display: "Archivo", sans-serif; --font-sans: "DM Sans", sans-serif;
  --text-12: clamp(8px,.66rem,20px);   --text-12--line-height: 1.25;
  --text-14: clamp(8px,.77rem,22px);   --text-14--line-height: 1.25;
  --text-18-clamped: clamp(16px,1rem,26px); --text-18-clamped--line-height: 1.33;
  --text-22: clamp(12px,1.2222rem,36px); --text-22--line-height: 1.2;
  --text-28: clamp(16px,1.5555rem,33px); --text-28--line-height: 1;
  --text-46: clamp(24px,2.55rem,65px);  --text-46--line-height: 1.1;
  --text-90: clamp(32px,5rem,150px);    --text-90--line-height: .8;
  --text-130: clamp(50px,7.2222rem,240px); --text-130--line-height: .8;
  --ease-expo: cubic-bezier(.16,1,.3,1);
  --breakpoint-xl: 1160px;
}
```
