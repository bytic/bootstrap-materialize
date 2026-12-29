# Bootstrap Materialize

A Material Design 3 theme for [Bootstrap 6](https://getbootstrap.com), with light and dark mode.

> **Alpha.** Bootstrap 6 itself is still an alpha (6.0.0-alpha.2), and this package pins that exact version. For production, use the [`5.x` branch](https://github.com/bytic/bootstrap-materialize/tree/5.x), based on Bootstrap 5.3.

Coming from version 5? See [UPGRADE-6.0.md](UPGRADE-6.0.md).

## Use it

One stylesheet and one script. Both already include Bootstrap.

```html
<link rel="stylesheet" href="/path/to/dist/css/materialize.min.css">
<script type="module" src="/path/to/dist/js/materialize.min.js"></script>

<button type="button" class="btn-solid theme-primary">Save</button>
```

With a bundler:

```js
import 'bytic-bootstrap-materialize/css'
import { Dialog, Tooltip } from 'bytic-bootstrap-materialize'
```

## Change the colors

Every shade of a theme color comes from one value, and the text color on top is computed from it. You can change it with plain CSS, with no build:

```css
:root { --bs-primary-base: #6750a4; }
```

The same works for `accent`, `secondary`, `success`, `danger`, `warning` and `info`.

## Customize with Sass

```scss
@use "bytic-bootstrap-materialize/scss/materialize" with (
  $primary: #6750a4,
  $root-tokens: (--btn-shape: .5rem),
  $card-tokens: (--card-border-radius: .5rem),
);
```

- Maps are merged over the defaults, so pass only what you change. The full list is in [`scss/_config.scss`](scss/_config.scss).
- Bootstrap's own options, such as `$spacers`, `$breakpoints` and `$enable-shadows`, are accepted too.
- Point Sass at `node_modules` (`loadPaths`), and add the PostCSS plugin that gives custom properties the `--bs-` prefix. Bootstrap's JavaScript needs it:

```js
// postcss.config.js
import materialize from 'bytic-bootstrap-materialize/postcss'

export default { plugins: [materialize()] }
```

## What it adds to Bootstrap

| Class | What it does |
| --- | --- |
| `.btn-raised` | Shadow on any button variant |
| `.btn-fab` | Floating action button, with an icon or an icon and text |
| `.form-control-filled`, `.form-control-underline` | Text field styles; the default is outlined |
| `.form-floating-outlined` | Floating label that sits in the outline |
| `.card-elevated`, `.card-filled` | Card styles; the default is outlined |
| `.elevation-0` to `.elevation-5` | Material shadows |
| `.typography-{display,headline,title,body,label}-{lg,md,sm}` | Material type scale |
| `.line-clamp-1` to `.line-clamp-6` | Cut text after a number of lines |
| `.bg-surface`, `.bg-raised` | Surface colors |

Buttons, links in navigation and menu items show a ripple when pressed. Add `data-ripple="false"` to an element or a parent to turn it off, or call `Ripple.stop()`.

The theme asks for Roboto but does not load it. Load it yourself if you want it, or the system font is used.

## Browser support

The theme uses the CSS that Bootstrap 6 requires, such as `light-dark()`, `:has()` and relative colors. Follow [Bootstrap's browser list](https://getbootstrap.com).

## Work on the package

```sh
npm install
npm start      # component page on http://localhost:3000, reloads on change
npm run build  # writes dist/
npm test       # also fails when dist/ is out of date
```

`dist/` is committed, so run the build before you commit.
