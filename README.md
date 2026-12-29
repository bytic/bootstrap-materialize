# Material Design for Bootstrap 5

This is the `5.x` branch, for Bootstrap 5. Version 6, for Bootstrap 6, is developed on `develop`.

## Install

```sh
npm install bytic-bootstrap-materialize@5
```

## Use the built files

`materialize-vendors` is Bootstrap compiled with the theme's variables, and `materialize` adds the theme's own styles. Load both:

```html
<link rel="stylesheet" href="node_modules/bytic-bootstrap-materialize/dist/css/materialize-vendors.css">
<link rel="stylesheet" href="node_modules/bytic-bootstrap-materialize/dist/css/materialize.css">
<script src="node_modules/bytic-bootstrap-materialize/dist/js/materialize-vendors.js"></script>
```

## Use the Sass files

Set your variables before the imports. Use Sass 1.x, with `node_modules` as a load path, because Bootstrap 5 is written with `@import`.

```scss
$primary: #6750a4;

@import "bytic-bootstrap-materialize/scss/materialize-vendors";
@import "bytic-bootstrap-materialize/scss/materialize";
```

## Work on the package

```sh
npm install
npm run watch  # rebuilds on change; open the pages in docs/
npm run build  # writes dist/, which is committed
```

## Releasing

Pushing a version tag such as `5.0.6` publishes that version to npm, through `.github/workflows/publish.yml`. The tag has to match the version in `package.json`. `npm version 5.0.6` updates the version and `dist/`, commits, and creates the tag.

#### Inspiration

- https://github.com/FezVrasta/bootstrap-material-design
- https://github.com/mdbootstrap/bootstrap-material-design
- https://github.com/Daemonite/material
- [Premium Templates](https://mdbootstrap.com/templates/)
- https://github.com/Orange-OpenSource/Orange-Boosted-Bootstrap/
