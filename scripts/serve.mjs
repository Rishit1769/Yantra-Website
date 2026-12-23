// Serves the static export the way a production host should: directory indexes,
// trailing-slash redirects, the exported 404 page and gzip for text.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, resolve, sep } from 'node:path'
import { gzipSync } from 'node:zlib'

const root = resolve(import.meta.dirname, '..', 'out')
const port = Number(process.env.PORT ?? 3181)
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
}
const compressible = new Set(['.html', '.js', '.css', '.txt', '.xml', '.json', '.svg'])

await stat(join(root, 'index.html')).catch(() => { throw new Error('No export found. Run pnpm build first.') })

createServer(async (request, response) => {
  const send = async (status, file) => {
    const extension = extname(file)
    let body = await readFile(file)
    const headers = {
      'content-type': types[extension] ?? 'application/octet-stream',
      'x-content-type-options': 'nosniff',
    }
    if (compressible.has(extension) && /\bgzip\b/.test(request.headers['accept-encoding'] ?? '')) {
      body = gzipSync(body)
      headers['content-encoding'] = 'gzip'
    }
    response.writeHead(status, headers).end(request.method === 'HEAD' ? undefined : body)
  }
  try {
    const { pathname } = new URL(request.url, 'http://localhost')
    let file = join(root, decodeURIComponent(pathname))
    if (file !== root && !file.startsWith(root + sep)) return await send(404, join(root, '404.html'))
    const info = await stat(file).catch(() => null)
    if (info?.isDirectory()) {
      if (!pathname.endsWith('/')) return response.writeHead(308, { location: `${pathname}/` }).end()
      file = join(file, 'index.html')
    }
    await send(200, file)
  } catch {
    await send(404, join(root, '404.html')).catch(() => response.writeHead(500).end())
  }
}).listen(port, '127.0.0.1', () => console.log(`Serving out/ at http://127.0.0.1:${port}`))
