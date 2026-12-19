# Design System

Visual tokens, typography, spacing, and layout choices used across `ledgerdash`.

## Typography

* **UI / body:** Plus Jakarta Sans (weights `400`, `600`)
* **Display / headings (optional):** Newsreader or Fraunces (serif)

Plus Jakarta Sans was chosen for its legibility at small UI sizes without defaulting to Inter or system stacks. Pairing it with an optional serif display face creates clear hierarchy contrast between headings and body text.

### Type Scale

All sizes are `rem`-based across five levels:

| Token | Size | Line height | Weight | Usage |
| --- | --- | --- | --- | --- |
| `text-sm` | `0.875rem` (14px) | `1.5` | `400` | Secondary UI, captions, tables |
| `text-base` | `1rem` (16px) | `1.5` | `400` | Body copy |
| `text-lg` | `1.25rem` (20px) | `1.35` | `600` | Section headings |
| `text-xl` | `1.75rem` (28px) | `1.25` | `600` | Page titles |
| `text-2xl` | `2.25rem` (36px) | `1.2` | `600` | Landing page main heading |

Tables and numeric metrics use `font-variant-numeric: tabular-nums` so values align cleanly vertically. Font weights are limited to `400` and `600`.

## Color (OKLCH)

The palette uses tinted neutrals paired with a single primary accent. OKLCH provides perceptually uniform lightness steps, keeping contrast predictable across surfaces and text.

```css
:root {
  --neutral-50:    oklch(97% 0.01 250);   /* page background */
  --neutral-100:   oklch(94% 0.01 250);   /* subtle surface */
  --neutral-200:   oklch(88% 0.01 250);   /* hairline borders */
  --neutral-500:   oklch(50% 0.015 250);  /* secondary text */
  --neutral-700:   oklch(32% 0.02 250);   /* primary text */
  --primary:       oklch(55% 0.15 250);   /* accent: CTA, active, key indicator */
  --primary-hover: oklch(40% 0.12 250);
}
```

Color balance roughly follows a **60-30-10** split: neutral backgrounds, text/borders, and the single accent color for interactive emphasis.

## Spacing & Radii

* **Base unit:** `4px`
* **Scale:** `4, 8, 12, 16, 24, 32, 48, 64`
* **Page gutters:** `16px` mobile, `24px` tablet, `32px` desktop
* **Max content width:** `72ch` for prose, `1200px` for dashboard views
* **Border radii:** `6px` default, `8px` for larger containers, `9999px` for pill badges

## Borders & Elevation

Separation relies primarily on hairline borders (`1px solid var(--neutral-200)`) rather than heavy drop shadows. Subtle elevation (`0 1px 2px rgb(0 0 0 / 0.05)`) is reserved for raised surfaces so borders and shadows are not stacked on the same element.

## Motion

Transitions are kept brief and functional, with no page-load or decorative animations:

* **Hover / focus transitions:** `150ms`
* **State changes (panels, view swaps):** `300ms`
* **Easing:** `cubic-bezier(0.2, 0, 0, 1)`

## Interactive States

Interactive controls implement six states: default, `:hover`, `:focus-visible`, `:active`, `:disabled`, and loading. Keyboard navigation uses a high-contrast focus ring:

```css
:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}
```

## Layout

* **Alignment:** Left-aligned content and asymmetric grids over centered hero blocks.
* **Density & hierarchy:** Flat lists separated by `divide-y` hairline dividers rather than nested cards or multi-column card grids.
* **Surfaces:** Solid, high-contrast panels without translucent blur overlays.
* **Dashboard shell:** Left sidebar navigation paired with a right content area containing a compact stats row and a single-column list.