# Upgrade from 5.x to 6.0

Version 6 is a rewrite on Bootstrap 6. Bootstrap changed most class names and its JavaScript, so templates need edits. Version 5 stays available on the `5.x` branch.

## Files

| 5.x | 6.0 |
| --- | --- |
| `materialize-vendors.css` + `materialize.css` | `materialize.css` (or `.min.css`), Bootstrap included |
| `materialize-vendors.js` + `materialize.js` | `materialize.js` (or `.min.js`), loaded with `<script type="module">` |
| `$` / `window.bootstrap` | `import { Dialog } from 'bytic-bootstrap-materialize'` |

`data-bs-*` attributes still start most components with no JavaScript of your own.

## Markup changes from Bootstrap 6

| 5.x | 6.0 |
| --- | --- |
| `.btn .btn-primary` | `.btn-solid .theme-primary` |
| `.btn .btn-outline-primary`, `.btn-outline.btn-primary` | `.btn-outline .theme-primary` |
| `.alert-success`, `.text-bg-success` (badge) | `.alert .theme-success`, `.badge .theme-success` |
| `dark` and `light` colors | `inverse`, or a neutral surface such as `.bg-2` |
| `.modal`, `data-bs-toggle="modal"` | `<dialog class="dialog">`, `data-bs-toggle="dialog"` |
| `.offcanvas` | `<dialog class="drawer">`, `data-bs-toggle="drawer"` |
| `.dropdown-menu`, `.dropdown-item` | `.menu`, `.menu-item`, `data-bs-toggle="menu"` |
| `.form-select` | `.form-control` on the `<select>` |
| `.form-check-input` | `.check` or `.radio` on the input, inside `.form-field` |
| `.form-check.form-switch` | `<div class="switch"><input type="checkbox" role="switch"></div>` |
| `<input>` then `<label>` in `.form-floating` | `<label>` first, then the input |
| `.btn-check` on the input | `.btn-check` on the label, with the input inside |
| `.d-md-none`, `.col-md-6` | `.md:d-none`, `.md:col-6` |
| `xxl` breakpoint | `2xl`; `lg` is now 1024px and `xl` 1280px |
| Spacing `.p-3` = 1rem | `.p-5` = 1rem; the scale now has 12 steps |

## Classes of this package

| 5.x | 6.0 |
| --- | --- |
| `.btn-raised` | Same name, on any variant: `.btn-solid .theme-primary .btn-raised` |
| `.btn-flat` | `.btn-text` |
| `.btn-xs` | Same name, now from Bootstrap |
| `.materialize .form-control` | `.form-control-underline` on the control |
| `.textfield-box .form-control` | `.form-control-filled` on the control |
| `.form-switch-sm/md/lg/xl` | `.switch-sm`, default, `.switch-lg` |
| `form.row-mb-*` | A gap: `.vstack .gap-5`, or `.gy-*` on the row |
| `.nav-tabs.flat-tabs` | `.nav-tabs`; this is now the default look |
| `.carousel-indicators.indicators-pips` | Bootstrap's own indicators |
| `.shadow-1` to `.shadow-24`, `.shadow-xs` to `.shadow-xxl` | `.elevation-1` to `.elevation-5`, or Bootstrap's `.shadow-*` |
| `.btn-group` | Same name; buttons now have a small gap between them |
| `.shadow-soft-*`, `.shadow-strong-*` | `.shadow-*` with `.shadow-opacity-*` |
| `.typography-headline`, `.typography-title`, ... | `.typography-headline-md`, `.typography-title-lg`, ... |
| `.line-clamp-7` to `.line-clamp-20` | Set `$line-clamps: 20` |

## Sass

- Replace `@import` with `@use ".../scss/materialize" with (...)`.
- `$primary`, `$secondary`, `$success`, `$danger`, `$warning` and `$info` still exist. Component variables such as `$btn-font-weight` became tokens: `$button-tokens: (--btn-font-weight: 600)`.
- The Material palette variables (`$blue-500`, ...) are gone. Use custom properties such as `var(--blue-500)`.
- The functions `theme-color()`, `color()` and `color-yiq()` and the `hover`, `transition-*` and `typography-*` mixins are gone. Use CSS custom properties, plain CSS and the utility classes.
