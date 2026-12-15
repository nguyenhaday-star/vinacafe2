// POST /api/session: lưu kết quả một chặng của một phiên.
// Chỉ lưu mã phiên và câu trả lời. Không lưu tên, email, IP hay thông tin trình duyệt.
import { putJson } from './_lib/store.js'

const STAGES = new Set(['pre', 'game', 'post', 'feedback'])
const MAX_BYTES = 40_000

function bad(msg, status = 400) {
  return Response.json({ ok: false, error: msg }, { status })
}

export async function POST(request) {
  const text = await request.text()
  if (text.length > MAX_BYTES) return bad('too large', 413)
  let body
  try {
    body = JSON.parse(text)
  } catch {
    return bad('invalid json')
  }
  const { sessionId, code, stage, data } = body ?? {}
  if (typeof sessionId !== 'string' || !/^[a-z0-9]{16,40}$/.test(sessionId)) return bad('invalid session')
  if (typeof code !== 'string' || !/^VC-[A-Z0-9]{5}$/.test(code)) return bad('invalid code')
  if (!STAGES.has(stage)) return bad('invalid stage')
  if (typeof data !== 'object' || data === null) return bad('invalid data')
  const saved = await putJson(`sessions/${sessionId}/${stage}.json`, {
    sessionId,
    code,
    test: body.test === true,
    lang: body.lang === 'en' ? 'en' : 'vi',
    stage,
    data,
    receivedAt: new Date().toISOString(),
  })
  return Response.json({ ok: true, saved })
}

export function GET() {
  return bad('method not allowed', 405)
}
