// Serves the docs, rebuilds on change and reloads the browser: `npm start`
import { watch } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildCss, buildJs } from './build.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const port = Number(process.env.PORT ?? 3000)
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' }
const reloadScript = '<script>new EventSource("/~reload").onmessage = () => location.reload()</script>'
const browsers = new Set()

const run = async build => {
  try {
    await build()
    for (const browser of browsers) {
      browser.write('data: reload\n\n')
    }
  } catch (error) {
    console.error(error.message)
  }
}

const watchFolder = (folder, build) => {
  let timer
  watch(join(root, folder), { recursive: true }, () => {
    clearTimeout(timer)
    timer = setTimeout(run, 50, build)
  })
}

await run(() => Promise.all([buildCss(), buildJs()]))
watchFolder('scss', buildCss)
watchFolder('js', buildJs)
watchFolder('docs', () => {})

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost')

  if (pathname === '/~reload') {
    response.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' })
    browsers.add(response)
    request.on('close', () => browsers.delete(response))
    return
  }

  if (pathname === '/') {
    response.writeHead(302, { location: '/docs/index.html' }).end()
    return
  }

  try {
    const file = join(root, normalize(decodeURIComponent(pathname)))
    const content = await readFile(file)
    response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' })
    response.end(extname(file) === '.html' ? content + reloadScript : content)
  } catch {
    response.writeHead(404).end('Not found')
  }
}).listen(port, 'localhost', () => console.log(`http://localhost:${port}`))
