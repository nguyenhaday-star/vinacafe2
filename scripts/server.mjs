// Máy chủ thử cục bộ: phục vụ dist/ và chuyển /api/* tới đúng các hàm sẽ chạy trên Vercel.
// Dùng: EXPORT_KEY=... LOCAL_STORE_DIR=/tmp/x node scripts/server.mjs [port]
import http from 'node:http'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const port = Number(process.argv[2] || 4321)
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' }

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`)
  try {
    const m = url.pathname.match(/^\/api\/([a-z]+)$/)
    if (m) {
      const mod = await import(pathToFileURL(path.join(root, 'api', `${m[1]}.js`)).href)
      const handler = mod[req.method]
      if (!handler) {
        res.writeHead(405).end()
        return
      }
      const chunks = []
      for await (const c of req) chunks.push(c)
      const body = chunks.length ? Buffer.concat(chunks) : undefined
      const request = new Request(url, { method: req.method, headers: req.headers, body: req.method === 'GET' ? undefined : body })
      const r = await handler(request)
      res.writeHead(r.status, Object.fromEntries(r.headers))
      res.end(Buffer.from(await r.arrayBuffer()))
      return
    }
    let f = path.join(root, 'dist', decodeURIComponent(url.pathname))
    if (url.pathname.endsWith('/')) f = path.join(f, 'index.html')
    const data = await fs.readFile(f).catch(() => fs.readFile(path.join(root, 'dist', 'index.html')))
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'text/html; charset=utf-8' })
    res.end(data)
  } catch (e) {
    console.error(e)
    res.writeHead(500).end(String(e))
  }
})
server.listen(port, () => console.log(`http://localhost:${port}`))
