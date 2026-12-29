import prefixCustomProperties from 'postcss-prefix-custom-properties'

/**
 * PostCSS plugin that adds the `--bs-` prefix Bootstrap's JavaScript expects.
 * Needed only when you compile the Sass yourself.
 */
export default () => prefixCustomProperties({ prefix: 'bs-', ignore: [/^--bs-/] })
