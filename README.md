# Bootstrap Materialize

A Material 3 Expressive theme for [Bootstrap 6](https://getbootstrap.com), with light and dark mode. `npm start` opens every component, and an example page.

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

The page and card backgrounds pick up a hint of the same color. The same variable exists for `accent`, `secondary`, `success`, `danger`, `warning` and `info`.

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
| `.btn-fab`, `.btn-fab-lg` | Floating action button, with an icon or an icon and text |
| `.menu-fab` | On the `.menu` of a floating action button: actions as separate pills |
| `.btn-split` | On a `.btn-group`: an action and a menu button |
| `.btn-xl` | A larger button size |
| `.toolbar`, `.toolbar-vibrant`, `.toolbar-vertical`, `.toolbar-floating` | A pill that holds buttons |
| `.nav-bar`, `.nav-rail` | Icon and label navigation: a row for phones, a column for wide screens |
| `.navbar-floating` | Rounded, translucent navbar |
| `.progress-wavy` | Progress as a moving wave |
| `.loading-indicator`, with `-sm`, `-lg`, `-contained` | Shape that keeps changing, for short waits |
| `.shape-{sunny,cookie,pentagon,oval,clover,flower,burst}` | Decorative shapes for icons, avatars and photos |
| `.form-control-auto` | Textarea that grows with its content |
| `.density-compact` | On any wrapper: tighter buttons, fields, tables and lists |
| `.typography-emphasized` | Heavier version of a type class |
| `.form-control-filled`, `.form-control-underline` | Text field styles; the default is outlined |
| `.form-floating-outlined` | Floating label that sits in the outline |
| `.card-elevated`, `.card-filled` | Card styles; the default is outlined |
| `.elevation-0` to `.elevation-5` | Material shadows |
| `.typography-{display,headline,title,body,label}-{lg,md,sm}` | Material type scale |
| `.line-clamp-1` to `.line-clamp-6` | Cut text after a number of lines |
| `.bg-surface`, `.bg-raised` | Surface colors |

### Motion and page transitions

Buttons change shape while pressed, and selected buttons in a group turn into pills. All of it follows the `prefers-reduced-motion` setting.

Set `$enable-view-transitions: true` to cross-fade between the pages of a site, with no JavaScript. It works on normal links in a server-rendered application.

### Ripple

Buttons, links in navigation and menu items show a ripple when pressed. Add `data-ripple="false"` to an element or a parent to turn it off, or call `Ripple.stop()`.

The theme asks for Roboto but does not load it. Load it yourself if you want it, or the system font is used.

## Browser support

Some details need a newer browser and fall back quietly: the themed list of a `<select>`, `.form-control-auto`, page transitions, and the sticky navbar that takes a tone on scroll.

The theme uses the CSS that Bootstrap 6 requires, such as `light-dark()`, `:has()` and relative colors. Follow [Bootstrap's browser list](https://getbootstrap.com).

## Work on the package

```sh
npm install
npm start      # component page on http://localhost:3000, reloads on change
npm run build  # writes dist/
npm test       # also fails when dist/ is out of date
```

`dist/` is committed, so run the build before you commit.

## Releasing

Pushing a version tag publishes the package to npm, through `.github/workflows/publish.yml`:

```sh
npm version 6.0.0-alpha.2       # updates package.json and dist/, commits, tags v6.0.0-alpha.2
git push --follow-tags
```

The tag has to match the version in `package.json`, with or without the `v`. Versions with a suffix, such as `6.0.0-alpha.2`, are published under the `next` tag on npm; the others become `latest`.

The workflow uses [trusted publishing](https://docs.npmjs.com/trusted-publishers), so there is no npm token to store. It needs one setup on npmjs.com, in the package settings: add GitHub Actions as a trusted publisher, with organization `bytic`, repository `bootstrap-materialize`, workflow `publish.yml`, and allow `npm publish`.
