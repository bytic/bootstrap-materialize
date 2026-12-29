import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import postcss from 'postcss'
import * as sass from 'sass'
import prefix from '../build/postcss.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const compile = async (options = '') => {
  const source = `@use "materialize"${options ? ` with (${options})` : ''};`
  const { css } = await sass.compileStringAsync(source, { loadPaths: [`${root}scss`, `${root}node_modules`] })
  return postcss([prefix()]).process(css, { from: undefined }).css
}

test('default build', async t => {
  const css = await compile()

  await t.test('prefixes every custom property', () => {
    assert.deepEqual(css.match(/(?:var\(|^\s*)--(?!bs-)[\w-]+/gm), null)
  })

  await t.test('has the Material additions', () => {
    for (const name of ['btn-raised', 'btn-fab', 'form-control-filled', 'form-floating-outlined', 'card-elevated', 'elevation-5', 'line-clamp-6', 'typography-title-lg', 'ripple', 'btn-xl', 'btn-split', 'menu-fab', 'toolbar', 'nav-rail', 'nav-bar', 'progress-wavy', 'loading-indicator', 'shape-cookie', 'density-compact']) {
      assert.match(css, new RegExp(`\\.${name}\\b`), name)
    }
  })

  await t.test('matches the committed dist files', async () => {
    const dist = await readFile(`${root}dist/css/materialize.css`, 'utf8')
    assert.ok(dist.endsWith(`${css.replace(/^@charset "[^"]*";\n/, '')}\n`), 'dist is out of date, run `npm run build`')
  })
})

test('options merge with the defaults', async () => {
  const css = await compile(`
    $primary: #6750a4,
    $spacer: 1.25rem,
    $card-tokens: (--card-border-radius: 3px),
    $theme-colors: ("info": ("contrast": rebeccapurple))
  `)

  assert.match(css, /--bs-primary-base: #6750a4/, 'theme color')
  assert.match(css, /--bs-spacer: 1\.25rem/, 'Bootstrap option')
  assert.match(css, /--bs-card-border-radius: 3px/, 'component token')
  assert.match(css, /--bs-card-bg: var\(--bs-bg-surface\)/, 'other card tokens stay')
  assert.match(css, /--bs-info-contrast: rebeccapurple/, 'nested theme key')
  assert.match(css, /--bs-info-base: #00838f/, 'other theme keys stay')
})

test('page transitions are opt-in', async () => {
  assert.doesNotMatch(await compile(), /@view-transition/)
  assert.match(await compile('$enable-view-transitions: true'), /@view-transition/)
})

test('the JavaScript bundle has Bootstrap and Ripple, and no imports', async () => {
  for (const file of ['materialize.js', 'materialize.min.js']) {
    const js = await readFile(`${root}dist/js/${file}`, 'utf8')
    assert.doesNotMatch(js, /^import /m)
    const [, exported] = js.match(/export\s*\{([^}]*)\}/)
    for (const name of ['Dialog', 'Drawer', 'Menu', 'Tooltip', 'Ripple']) {
      assert.match(exported, new RegExp(`\\b${name}\\b`), `${file}: ${name}`)
    }
  }
})
