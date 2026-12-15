// Lưu trữ kết quả: Vercel Blob (private) khi có BLOB_READ_WRITE_TOKEN, nếu không thì ghi file cục bộ (để test).
import { promises as fs } from 'node:fs'
import path from 'node:path'

const hasBlob = () => !!process.env.BLOB_READ_WRITE_TOKEN
const localDir = () => process.env.LOCAL_STORE_DIR || '/tmp/insightlab-store'
// Trên Vercel mà chưa có Blob token: tắt lưu kết quả (không ghi /tmp vì sẽ mất), game vẫn chạy bình thường.
const storageOff = () => !hasBlob() && !!process.env.VERCEL && !process.env.LOCAL_STORE_DIR

/** true nếu đã lưu, false nếu việc lưu đang tắt. */

export async function putJson(pathname, obj) {
  const body = JSON.stringify(obj)
  if (hasBlob()) {
    const { put } = await import('@vercel/blob')
    await put(pathname, body, {
      access: 'private',
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: 'application/json',
    })
    return true
  }
  if (storageOff()) return false
  const f = path.join(localDir(), pathname)
  await fs.mkdir(path.dirname(f), { recursive: true })
  await fs.writeFile(f, body)
  return true
}

async function listLocal(prefix) {
  const root = localDir()
  const out = []
  async function walk(dir) {
    let entries = []
    try {
      entries = await fs.readdir(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const e of entries) {
      const full = path.join(dir, e.name)
      if (e.isDirectory()) await walk(full)
      else if (e.name.endsWith('.json')) {
        const rel = path.relative(root, full).split(path.sep).join('/')
        if (rel.startsWith(prefix)) out.push({ pathname: rel, data: JSON.parse(await fs.readFile(full, 'utf8')) })
      }
    }
  }
  await walk(root)
  return out
}

/** Đọc mọi file JSON dưới một tiền tố. */
export async function listJson(prefix) {
  if (storageOff()) return []
  if (!hasBlob()) return listLocal(prefix)
  const { list, get } = await import('@vercel/blob')
  const blobs = []
  let cursor
  do {
    const page = await list({ prefix, cursor, limit: 1000 })
    blobs.push(...page.blobs)
    cursor = page.hasMore ? page.cursor : undefined
  } while (cursor)
  const out = []
  for (let i = 0; i < blobs.length; i += 25) {
    const batch = blobs.slice(i, i + 25)
    const got = await Promise.all(
      batch.map(async (b) => {
        try {
          const r = await get(b.pathname, { access: 'private', useCache: false })
          if (!r || r.statusCode !== 200) return null
          const text = await new Response(r.stream).text()
          return { pathname: b.pathname, data: JSON.parse(text) }
        } catch {
          return null
        }
      }),
    )
    out.push(...got.filter(Boolean))
  }
  return out
}
