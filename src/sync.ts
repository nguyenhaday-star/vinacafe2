// Gửi kết quả từng chặng về máy chủ. Chỉ gửi mã phiên, không gửi tên, email hay thông tin máy.
import type { GameState, SyncStage } from './game'
import { LANG } from './i18n'

export async function sendStage(s: GameState, stage: SyncStage, data: unknown): Promise<boolean> {
  try {
    const res = await fetch('/api/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ sessionId: s.sessionId, code: s.code, test: s.test, lang: LANG, stage, data }),
      keepalive: true,
    })
    return res.ok
  } catch {
    return false
  }
}
