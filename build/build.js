import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import * as esbuild from 'esbuild'
import { transform } from 'lightningcss'
import postcss from 'postcss'
import * as sass from 'sass'
import pkg from '../package.json' with { type: 'json' }
import prefix from './postcss.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const banner = `/*! Bytic Bootstrap Materialize v${pkg.version} | MIT | includes Bootstrap v${pkg.dependencies.bootstrap} (MIT) */`

export async function buildCss() {
  const { css } = await sass.compileAsync(`${root}scss/materialize.scss`, { loadPaths: [`${root}node_modules`] })
  const result = await postcss([prefix()]).process(css, { from: undefined })
  const { code } = transform({ filename: 'materialize.css', code: Buffer.from(result.css), minify: true })

  // Keep @charset, when present, as the very first bytes of the file
  const [, charset, body] = result.css.match(/^(@charset "[^"]*";\n)?([\s\S]*)$/)

  await mkdir(`${root}dist/css`, { recursive: true })
  await Promise.all([
    writeFile(`${root}dist/css/materialize.css`, `${charset ?? ''}${banner}\n${body}\n`),
    writeFile(`${root}dist/css/materialize.min.css`, `${charset?.trim() ?? ''}${banner}\n${code}\n`)
  ])
}

export async function buildJs() {
  const options = {
    entryPoints: [`${root}js/materialize.js`],
    bundle: true,
    format: 'esm',
    target: 'es2022',
    legalComments: 'eof',
    banner: { js: banner },
    logLevel: 'warning'
  }

  await Promise.all([
    esbuild.build({ ...options, outfile: `${root}dist/js/materialize.js` }),
    esbuild.build({ ...options, outfile: `${root}dist/js/materialize.min.js`, minify: true })
  ])
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await Promise.all([buildCss(), buildJs()])
  console.log('Built dist/css and dist/js')
}
