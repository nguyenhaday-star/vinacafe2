// Trạng thái game, luật chơi và cách chấm điểm (bản 2).
import {
  BRIEF_QS,
  CARDS,
  EVIDENCE_PICKS,
  FIELD_COST,
  HYP_IDS,
  KEY_ROWS,
  KNOWLEDGE_QS,
  LAYERS,
  METHODS,
  PRODUCT_TO_HYP,
  QUIZ,
  READ_QS,
  ROWS,
  SHOULD_REMOVE,
  START_BUDGET,
  type Card,
  type HypId,
  type LayerId,
  type MethodId,
  type ReadQ,
  type Row,
} from './content'
import { t } from './i18n'

export type Phase =
  | 'intro'
  | 'pre'
  | 'brief'
  | 'plan'
  | 'clean'
  | 'read'
  | 'hyp'
  | 'rec'
  | 'result'
  | 'post'
  | 'feedback'
  | 'career'

export const STAGES = [
  { n: 1, label: t('Bắt đầu', 'Getting started') },
  { n: 2, label: t('Thu thập dữ liệu', 'Collecting data') },
  { n: 3, label: t('Phân tích', 'Analysis') },
  { n: 4, label: t('Khuyến nghị', 'Recommendation') },
  { n: 5, label: t('Kết quả và nhìn lại', 'Results and reflection') },
]

export const PHASES: { id: Phase; label: string; stage: number }[] = [
  { id: 'intro', label: t('Giới thiệu', 'Introduction'), stage: 1 },
  { id: 'pre', label: t('Kiểm tra đầu vào', 'Starting test'), stage: 1 },
  { id: 'brief', label: t('Nhận brief', 'Get the brief'), stage: 2 },
  { id: 'plan', label: t('Chọn phương pháp', 'Choose methods'), stage: 2 },
  { id: 'clean', label: t('Làm sạch khảo sát', 'Clean the survey'), stage: 2 },
  { id: 'read', label: t('Đọc báo cáo, ghi thẻ', 'Read reports, write cards'), stage: 2 },
  { id: 'hyp', label: t('Bảng giả thuyết', 'Hypothesis table'), stage: 3 },
  { id: 'rec', label: t('Khuyến nghị', 'Recommendation'), stage: 4 },
  { id: 'result', label: t('Kết quả', 'Results'), stage: 5 },
  { id: 'career', label: t('Nghề này cần gì', 'What this job needs'), stage: 5 },
  { id: 'post', label: t('Kiểm tra cuối', 'Final test'), stage: 5 },
  { id: 'feedback', label: t('Góp ý trang web', 'Website feedback'), stage: 5 },
]
export const phaseIndex = (p: Phase) => PHASES.findIndex((x) => x.id === p)

export type Verdict = 'keep' | 'reject' | 'unsure'
export type Mark = 1 | -1 | 0
export type SyncStage = 'pre' | 'game' | 'post' | 'feedback'
export type SyncStatus = 'idle' | 'sending' | 'ok' | 'error' | 'off'

export interface Feedback {
  ratings: Record<string, number>
  nps?: number
  hardest?: string
  improve: string
  learned?: string
  like: string
  reflect?: Record<string, string>
}

export interface GameState {
  v: 2
  sessionId: string
  code: string
  test: boolean
  consent: boolean
  startedAt: number
  phase: Phase
  maxPhase: number
  pre: Record<string, number>
  preDone: boolean
  asked: string[]
  methods: MethodId[]
  methodsLocked: boolean
  decisions: Record<string, 'keep' | 'remove'>
  reasons: Record<string, string>
  fieldAsked: string[]
  cleanLocked: boolean
  reads: Record<string, number>
  ai: 'none' | 'checked' | 'used' | 'ignored'
  matrix: Record<string, Partial<Record<HypId, Mark>>>
  verdicts: Partial<Record<HypId, Verdict>>
  mainHyp: HypId | ''
  layers: Partial<Record<LayerId, string>>
  picks: string[]
  recLocked: boolean
  post: Record<string, number>
  postDone: boolean
  feedback: Feedback
  feedbackDone: boolean
  hintsUsed: number
  phaseTime: Record<string, number>
  sync: Record<SyncStage, SyncStatus>
}

const KEY = 'insightlab-vinacafe-v2'

function rand(n: number, alphabet: string) {
  const buf = new Uint32Array(n)
  crypto.getRandomValues(buf)
  return Array.from(buf, (x) => alphabet[x % alphabet.length]).join('')
}
export function newSessionId() {
  return rand(24, 'abcdefghijkmnpqrstuvwxyz23456789')
}
export function newCode() {
  return 'VC-' + rand(5, 'ABCDEFGHJKMNPQRSTUVWXYZ23456789')
}

export function initialState(test = false): GameState {
  return {
    v: 2,
    sessionId: newSessionId(),
    code: newCode(),
    test,
    consent: false,
    startedAt: Date.now(),
    phase: 'intro',
    maxPhase: 0,
    pre: {},
    preDone: false,
    asked: [],
    methods: [],
    methodsLocked: false,
    decisions: {},
    reasons: {},
    fieldAsked: [],
    cleanLocked: false,
    reads: {},
    ai: 'none',
    matrix: {},
    verdicts: {},
    mainHyp: '',
    layers: {},
    picks: [],
    recLocked: false,
    post: {},
    postDone: false,
    feedback: { ratings: {}, improve: '', like: '' },
    feedbackDone: false,
    hintsUsed: 0,
    phaseTime: {},
    sync: { pre: 'idle', game: 'idle', post: 'idle', feedback: 'idle' },
  }
}

export function loadState(): GameState {
  const test = typeof location !== 'undefined' && new URLSearchParams(location.search).has('test')
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as GameState
      if (s.v === 2 && s.sessionId) {
        // Trạng thái "đang gửi" không còn đúng sau khi tải lại trang.
        const sync = { ...s.sync }
        for (const k of Object.keys(sync) as SyncStage[]) if (sync[k] === 'sending') sync[k] = 'error'
        return normalize({ ...initialState(test), ...s, sync, test: s.test || test })
      }
    }
  } catch {
    /* bỏ qua */
  }
  return initialState(test)
}
export function saveState(s: GameState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* bỏ qua */
  }
}
export function clearState() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* bỏ qua */
  }
}

// ---------------------------------------------------------------------
// Ngân sách, dữ liệu, thẻ
// ---------------------------------------------------------------------
export function spent(s: Pick<GameState, 'methods' | 'fieldAsked'>) {
  const m = s.methods.reduce((a, id) => a + (METHODS.find((x) => x.id === id)?.cost ?? 0), 0)
  return m + s.fieldAsked.length * FIELD_COST
}
export const budgetLeft = (s: Pick<GameState, 'methods' | 'fieldAsked'>) => START_BUDGET - spent(s)

export interface ViewRow extends Row {
  removed: boolean
  fixedAge: boolean
}
export function rowsView(s: Pick<GameState, 'decisions' | 'fieldAsked'>): ViewRow[] {
  return ROWS.map((r) => {
    const fixed = r.id === 'R05' && s.fieldAsked.includes('R05')
    return { ...r, age: fixed ? 50 : r.age, fixedAge: fixed, removed: s.decisions[r.id] === 'remove' }
  })
}
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
export function metrics(rows: ViewRow[]) {
  const used = rows.filter((r) => !r.removed)
  const young = used.filter((r) => r.age >= 18 && r.age <= 25)
  return {
    n: used.length,
    rebuy: avg(used.map((r) => r.rebuy)),
    rebuyYoung: avg(young.map((r) => r.rebuy)),
    adultYoung: avg(young.map((r) => r.adult)),
  }
}
export function fmt(n: number, d = 1) {
  return t(n.toFixed(d).replace('.', ','), n.toFixed(d))
}

/** Bảng đã sạch hoàn toàn chưa (loại đúng 4 dòng lỗi, giữ R08, R05 đã hỏi hoặc đã loại). */
export function cleanIsPerfect(s: GameState) {
  const removed = ROWS.filter((r) => s.decisions[r.id] === 'remove').map((r) => r.id)
  const wrongKeep = SHOULD_REMOVE.some((id) => !removed.includes(id))
  const wrongRemove = removed.some((id) => !SHOULD_REMOVE.includes(id) && id !== 'R05')
  return !wrongKeep && !wrongRemove
}

/** Câu hỏi đọc số động cho khảo sát: dựa trên bảng người chơi đã làm sạch. */
export function rebuyQ(s: GameState): ReadQ {
  const v = fmt(metrics(rowsView(s)).rebuyYoung)
  const opts = Array.from(new Set([v, fmt(3.4), fmt(4.1)])).slice(0, 3)
  return {
    id: 'rv4',
    method: 'survey',
    q: t(
      'Theo "Bảng tính nhanh" của bảng bạn vừa làm sạch, nhóm 18-25 muốn mua lại trung bình bao nhiêu (thang 1-5)?',
      'According to the "Quick calc" of the table you just cleaned, what is the average intent to rebuy for 18-25s (scale 1-5)?',
    ),
    options: opts.map((o) => ({ label: o, card: 'x_sv_rebuy' })),
    correct: 0,
  }
}
export function readQsFor(s: GameState): ReadQ[] {
  const qs = READ_QS.filter((q) => s.methods.includes(q.method))
  if (s.methods.includes('survey')) {
    const i = qs.findIndex((q) => q.id === 'rv5')
    qs.splice(i < 0 ? qs.length : i, 0, rebuyQ(s))
  }
  return qs
}
export function readCard(s: GameState, q: ReadQ, opt: number): string {
  if (q.id === 'rv4') return opt === 0 && cleanIsPerfect(s) ? 'e_sv_rebuy' : 'x_sv_rebuy'
  return q.options[opt]?.card
}
export function readIsCorrect(s: GameState, q: ReadQ): boolean {
  const a = s.reads[q.id]
  if (a === undefined) return false
  return a === q.correct
}

export interface HeldCard extends Card {
  from: string
}
export function heldCards(s: GameState): HeldCard[] {
  const out: HeldCard[] = []
  const seen = new Set<string>()
  const add = (id: string, from: string) => {
    if (!id || seen.has(id) || !CARDS[id]) return
    seen.add(id)
    out.push({ ...CARDS[id], from })
  }
  for (const q of BRIEF_QS) if (s.asked.includes(q.id)) add(q.card, 'brief')
  for (const q of readQsFor(s)) {
    const a = s.reads[q.id]
    if (a !== undefined) add(readCard(s, q, a), q.id)
  }
  if (s.ai === 'used') add('a_ai', 'ai')
  return out
}

// ---------------------------------------------------------------------
// Chuẩn hóa: các giá trị phụ thuộc luôn khớp với lựa chọn hiện tại
// ---------------------------------------------------------------------
export function normalize(s: GameState): GameState {
  const methods = s.methods.filter((m) => METHODS.some((x) => x.id === m))
  let next: GameState = { ...s, methods }
  if (!methods.includes('survey')) {
    next = { ...next, decisions: {}, reasons: {}, fieldAsked: [], cleanLocked: false }
  }
  const validQ = new Set(readQsFor(next).map((q) => q.id))
  const reads = Object.fromEntries(Object.entries(next.reads).filter(([k]) => validQ.has(k)))
  next = { ...next, reads }
  const held = new Set(heldCards(next).map((c) => c.id))
  const matrix = Object.fromEntries(Object.entries(next.matrix).filter(([k]) => held.has(k)))
  const picks = next.picks.filter((p) => held.has(p))
  const mainHyp = next.mainHyp && next.verdicts[next.mainHyp] === 'keep' ? next.mainHyp : ''
  return { ...next, matrix, picks, mainHyp }
}

const CLEARERS: { phase: Phase; clear: Partial<GameState> }[] = [
  { phase: 'brief', clear: { asked: [] } },
  { phase: 'plan', clear: { methods: [], methodsLocked: false } },
  { phase: 'clean', clear: { decisions: {}, reasons: {}, fieldAsked: [], cleanLocked: false } },
  { phase: 'read', clear: { reads: {}, ai: 'none' } },
  { phase: 'hyp', clear: { matrix: {}, verdicts: {}, mainHyp: '' } },
  { phase: 'rec', clear: { layers: {}, picks: [], recLocked: false } },
]
export const RESETTABLE = CLEARERS.map((c) => c.phase)

export function resetFrom(s: GameState, p: Phase): GameState {
  const start = CLEARERS.findIndex((c) => c.phase === p)
  if (start < 0) return s
  let next = { ...s }
  for (const c of CLEARERS.slice(start)) next = { ...next, ...c.clear }
  next.maxPhase = Math.min(next.maxPhase, phaseIndex(p))
  return normalize(next)
}

// ---------------------------------------------------------------------
// Chấm điểm (kiểu bảng điểm cân bằng: 5 mặt, tổng 100)
// ---------------------------------------------------------------------
export function quizScore(ans: Record<string, number>) {
  return KNOWLEDGE_QS.filter((q) => ans[q.id] === q.correct).length
}

export function expectedVerdict(cards: HeldCard[], h: HypId): Verdict {
  const net = cards.reduce((a, c) => a + (c.key[h] ?? 0), 0)
  if (net <= -1) return 'reject'
  if (net >= 2) return 'keep'
  return 'unsure'
}

export interface Line {
  ok: boolean | null // true = đúng, false = sai, null = chưa tối ưu
  text: string
}
export interface Dim {
  id: string
  label: string
  score: number
  max: number
  lines: Line[]
}

export function cleanPoints(s: GameState) {
  const lines: Line[] = []
  let pts = 0
  for (const id of KEY_ROWS) {
    const d = s.decisions[id] ?? 'keep'
    if (id === 'R05') {
      if (s.fieldAsked.includes('R05')) {
        pts += 2.5
        lines.push({ ok: true, text: t('R05 (tuổi 150): hỏi field trước, sửa được thành 50 và giữ dòng.', 'R05 (age 150): asked the field team first, corrected to 50 and kept the row.') })
      } else if (d === 'remove') {
        pts += 1
        lines.push({ ok: null, text: t('R05 (tuổi 150): loại thì an toàn, nhưng hỏi field sẽ cứu được một câu trả lời thật.', 'R05 (age 150): removing it is safe, but asking the field team would have saved a real answer.') })
      } else {
        lines.push({ ok: false, text: t('R05: giữ tuổi 150 trong bảng mà không kiểm tra.', 'R05: kept age 150 in the table without checking.') })
      }
    } else if (id === 'R08') {
      if (d === 'keep') {
        pts += 2.5
        lines.push({ ok: true, text: t('R08 (58 tuổi, tài xế): giữ đúng, ngoại lệ nhưng hợp lệ.', 'R08 (age 58, driver): rightly kept, an outlier but valid.') })
      } else lines.push({ ok: false, text: t('R08: loại nhầm một câu trả lời hợp lệ chỉ vì nó khác số đông.', 'R08: wrongly removed a valid answer just because it differs from the majority.') })
    } else {
      const label: Record<string, string> = t(
        {
          R04: 'R04 trùng với R03',
          R06: 'R06 chưa uống mà muốn mua lại 5/5',
          R07: 'R07 làm bài 24 giây',
          R10: 'R10 làm bài 22 giây, toàn mức 5',
        },
        {
          R04: 'R04 duplicates R03',
          R06: 'R06 never drank it yet wants to rebuy 5/5',
          R07: 'R07 took 24 seconds',
          R10: 'R10 took 22 seconds, all 5s',
        },
      )
      if (d === 'remove') {
        pts += 2.5
        lines.push({ ok: true, text: `${label[id]}: ${t('đã loại.', 'removed.')}` })
      } else lines.push({ ok: false, text: `${label[id]}: ${t('còn trong bảng, làm lệch kết quả.', 'still in the table, skewing the results.')}` })
    }
  }
  const others = ROWS.filter((r) => !KEY_ROWS.includes(r.id) && s.decisions[r.id] === 'remove').map((r) => r.id)
  if (others.length) {
    pts = Math.max(0, pts - 1.5 * others.length)
    lines.push({ ok: false, text: `${t('Loại nhầm dòng bình thường', 'Wrongly removed normal rows')}: ${others.join(', ')}.` })
  }
  return { pts, lines }
}

export function score(s: GameState) {
  const cards = heldCards(s)
  const dims: Dim[] = []

  // 1. Chất lượng dữ liệu (20)
  {
    const lines: Line[] = []
    let sc = 0
    const hasSurvey = s.methods.includes('survey')
    if (hasSurvey) {
      const c = cleanPoints(s)
      sc += c.pts
      lines.push(...c.lines)
    }
    const aiMax = hasSurvey ? 5 : 20
    if (s.ai === 'checked') {
      sc += aiMax
      lines.push({ ok: true, text: t('Đối chiếu con số 62% của AI với báo cáo và phát hiện AI bịa số.', 'Checked the AI’s 62% against the reports and caught the AI making up the number.') })
    } else if (s.ai === 'ignored') {
      sc += Math.round(aiMax * 0.4)
      lines.push({ ok: null, text: t('Bỏ qua bản tóm tắt của AI: an toàn, nhưng chưa kiểm tra vì sao nó sai.', 'Ignored the AI summary: safe, but you did not check why it was wrong.') })
    } else {
      lines.push({ ok: false, text: t('Dùng số 62% của AI mà không kiểm tra. Báo cáo không có số này.', 'Used the AI’s 62% without checking. No report contains this number.') })
    }
    if (!hasSurvey) lines.push({ ok: null, text: t('Bạn không chọn khảo sát nên phần làm sạch dữ liệu không được chấm.', 'You did not choose the survey, so data cleaning was not scored.') })
    dims.push({ id: 'data', label: t('Chất lượng dữ liệu', 'Data quality'), score: sc, max: 20, lines })
  }

  // 2. Đọc số (20)
  {
    const qs = readQsFor(s)
    const lines: Line[] = []
    let ok = 0
    for (const q of qs) {
      const a = s.reads[q.id]
      const card = a === undefined ? undefined : CARDS[readCard(s, q, a)]
      if (readIsCorrect(s, q) && !(q.id === 'rv4' && card?.distorted)) {
        ok++
        lines.push({ ok: true, text: `${q.q} → ${t('đúng.', 'correct.')}` })
      } else if (q.id === 'rv4' && readIsCorrect(s, q)) {
        ok += 0.5
        lines.push({ ok: null, text: t('Đọc đúng số trên bảng của bạn, nhưng bảng chưa sạch nên số mua lại bị đội lên.', 'You read your table correctly, but the table was not clean so the rebuy figure is inflated.') })
      } else {
        lines.push({ ok: false, text: `${q.q} → ${card?.why ?? t('chưa trả lời.', 'not answered.')}` })
      }
    }
    dims.push({ id: 'read', label: t('Đọc số và đọc ý kiến', 'Reading numbers and opinions'), score: qs.length ? (ok / qs.length) * 20 : 0, max: 20, lines })
  }

  // 3. Suy luận giả thuyết (20)
  {
    const lines: Line[] = []
    let cells = 0
    let right = 0
    const wrongCells: string[] = []
    for (const c of cards) {
      for (const h of HYP_IDS) {
        cells++
        const want = c.key[h] ?? 0
        const got = s.matrix[c.id]?.[h] ?? 0
        if (want === got) right++
        else wrongCells.push(t(`"${short(c.text)}" với ${h}: nên là ${markLabel(want)}, bạn ghi ${markLabel(got)}`, `"${short(c.text)}" vs ${h}: should be ${markLabel(want)}, you marked ${markLabel(got)}`))
      }
    }
    const matrixPts = cells ? (right / cells) * 10 : 0
    lines.push({
      ok: wrongCells.length === 0 ? true : right / Math.max(1, cells) >= 0.8 ? null : false,
      text: t(`Bảng ghép thẻ: đúng ${right}/${cells} ô.`, `Card table: ${right}/${cells} cells correct.`),
    })
    for (const w of wrongCells.slice(0, 4)) lines.push({ ok: false, text: w })
    if (wrongCells.length > 4) lines.push({ ok: false, text: t(`... và ${wrongCells.length - 4} ô khác.`, `... and ${wrongCells.length - 4} more cells.`) })

    let vOk = 0
    for (const h of HYP_IDS) {
      const want = expectedVerdict(cards, h)
      const got = s.verdicts[h]
      if (got === want) vOk++
      else
        lines.push({
          ok: false,
          text: t(
            `${h}: với các thẻ bạn có, kết luận hợp lý là "${verdictLabel(want)}", bạn chọn "${got ? verdictLabel(got) : 'chưa chọn'}".`,
            `${h}: with the cards you hold, the reasonable verdict is "${verdictLabel(want)}"; you chose "${got ? verdictLabel(got) : 'nothing'}".`,
          ),
        })
    }
    const verdictPts = (vOk / 4) * 5
    let truth = 0
    if (s.mainHyp === 'H3') {
      truth += 3
      lines.push({ ok: true, text: t('Chốt H3 (nhu cầu người trẻ đã đổi): khớp với nhiều nguồn độc lập.', 'Settled on H3 (young people’s needs changed): matches several independent sources.') })
    } else lines.push({ ok: false, text: t(`Chốt ${s.mainHyp || '(chưa chốt)'}; bằng chứng mạnh nhất lại chỉ về H3.`, `Settled on ${s.mainHyp || '(none)'}; the strongest evidence points to H3.`) })
    if (s.verdicts.H1 === 'reject') truth += 1
    if (s.verdicts.H2 !== 'keep') truth += 0.5
    if (s.verdicts.H4 !== 'keep') truth += 0.5
    dims.push({ id: 'reason', label: t('Suy luận giả thuyết', 'Hypothesis reasoning'), score: matrixPts + verdictPts + truth, max: 20, lines })
  }

  // 4. Khuyến nghị (30)
  const rec = recScore(s, cards)
  dims.push({ id: 'rec', label: t('Khuyến nghị', 'Recommendation'), score: Math.round(((rec.raw * 30) / REC_RAW_MAX) * 10) / 10, max: 30, lines: rec.lines })

  // 5. Dùng nguồn lực (10)
  {
    const lines: Line[] = []
    let sc = 0
    const kinds = new Set(s.methods.map((m) => METHODS.find((x) => x.id === m)?.kind))
    if (kinds.size === 2) {
      sc += 6
      lines.push({ ok: true, text: t('Kết hợp một nguồn định lượng (con số) với một nguồn định tính (lý do, hành vi).', 'Combined a quantitative source (numbers) with a qualitative one (reasons, behaviour).') })
    } else {
      sc += 3
      lines.push({ ok: null, text: t('Hai phương pháp cùng loại: thiếu hoặc "con số", hoặc "lý do".', 'Both methods are the same type: missing either "numbers" or "reasons".') })
    }
    if (s.asked.includes('tried')) {
      sc += 4
      lines.push({ ok: true, text: t('Hỏi khách "đã thử gì", giúp kiểm tra giả định "do khuyến mãi" ngay từ đầu.', 'Asked the client "what have you tried", which tests the "it is the promotions" assumption from the start.') })
    } else if (s.asked.includes('seg')) {
      sc += 2
      lines.push({ ok: null, text: t('Hỏi "giảm ở nhóm nào" là tốt; câu "đã thử gì" sẽ kiểm tra được giả định của khách.', 'Asking "which group fell" is good; "what have you tried" would test the client’s assumption.') })
    } else lines.push({ ok: false, text: t('Hai câu hỏi brief chưa giúp kiểm tra giả định của khách.', 'Your two brief questions did not test the client’s assumption.') })
    dims.push({ id: 'res', label: t('Dùng nguồn lực', 'Use of resources'), score: sc, max: 10, lines })
  }

  for (const d of dims) d.score = Math.round(d.score * 10) / 10
  const total = Math.round(dims.reduce((a, d) => a + d.score, 0))
  return { dims, total, rank: rankFor(total), rec }
}

function short(t: string) {
  return t.length > 48 ? t.slice(0, 46) + '…' : t
}
export function markLabel(m: number) {
  return m === 1 ? t('Ủng hộ', 'Supports') : m === -1 ? t('Bác bỏ', 'Rejects') : t('Không liên quan', 'Not related')
}
export function verdictLabel(v: Verdict) {
  return v === 'keep' ? t('Được ủng hộ', 'Supported') : v === 'reject' ? t('Bác bỏ', 'Rejected') : t('Chưa đủ bằng chứng', 'Not enough evidence')
}

/** Điểm thô tối đa của khuyến nghị: tổng các tầng + 2 bằng chứng (5/thẻ) + nhất quán (5). */
const REC_RAW_MAX = LAYERS.reduce((a, L) => a + L.max, 0) + 15

export function recScore(s: GameState, cards = heldCards(s)) {
  const lines: Line[] = []
  let raw = 0
  for (const L of LAYERS) {
    const o = L.opts.find((x) => x.id === s.layers[L.id])
    if (!o) {
      lines.push({ ok: false, text: `${L.title} ${t('chưa chọn.', 'not chosen.')}` })
      continue
    }
    raw += o.pts
    lines.push({ ok: o.pts === L.max ? true : o.pts >= L.max / 2 ? null : false, text: `${L.title.replace(/^\d\. /, '')} ${o.label}: ${o.note}` })
  }
  const product = s.layers.product ?? ''
  const prodHyps = PRODUCT_TO_HYP[product] ?? []
  for (const id of s.picks.slice(0, EVIDENCE_PICKS)) {
    const c = cards.find((x) => x.id === id)
    if (!c) continue
    const supports = prodHyps.some((h) => c.key[h] === 1)
    if (c.distorted) lines.push({ ok: false, text: t(`Bằng chứng "${short(c.text)}" là thẻ đọc sai số. ${c.why ?? ''}`, `Evidence "${short(c.text)}" is a misread card. ${c.why ?? ''}`) })
    else if (supports) {
      raw += 5
      lines.push({ ok: true, text: t(`Bằng chứng "${short(c.text)}" đỡ được hành động bạn chọn.`, `Evidence "${short(c.text)}" supports the action you chose.`) })
    } else lines.push({ ok: false, text: t(`Bằng chứng "${short(c.text)}" không ủng hộ hành động bạn chọn.`, `Evidence "${short(c.text)}" does not support the action you chose.`) })
  }
  if (s.picks.length < EVIDENCE_PICKS) lines.push({ ok: false, text: t('Chưa đủ 2 bằng chứng kèm theo khuyến nghị.', 'Fewer than 2 pieces of evidence attached to the recommendation.') })
  if (s.mainHyp && prodHyps.includes(s.mainHyp)) {
    raw += 5
    lines.push({ ok: true, text: t(`Nhất quán: hành động đi theo giả thuyết bạn đã chốt (${s.mainHyp}).`, `Consistent: the action follows the hypothesis you settled on (${s.mainHyp}).`) })
  } else
    lines.push({
      ok: false,
      text: t(
        `Không nhất quán: bạn chốt ${s.mainHyp || '(chưa chốt)'} nhưng hành động lại giải quyết ${prodHyps.join('/') || 'một vấn đề khác'}.`,
        `Inconsistent: you settled on ${s.mainHyp || '(none)'} but the action addresses ${prodHyps.join('/') || 'a different problem'}.`,
      ),
    })
  // Kênh phải hợp với sản phẩm
  if ((product === 'C' || product === 'E') && (s.layers.channel === 'shelf' || s.layers.channel === 'tv')) {
    raw = Math.max(0, raw - 3)
    lines.push({ ok: false, text: t('Đồ uống lạnh, uống liền nhưng lại bán ở kệ khô/không đổi kênh: hai tầng đang mâu thuẫn.', 'A cold, ready-to-drink product sold on dry shelves / unchanged channels: these two layers contradict each other.') })
  }
  return { raw, lines }
}

export function rankFor(total: number) {
  if (total >= 85) return { label: t('Sẵn sàng đi thực tập', 'Ready for an internship'), vi: 'Sẵn sàng đi thực tập', tone: 'good' }
  if (total >= 70) return { label: t('Vững, cần mài thêm', 'Solid, needs polishing'), vi: 'Vững, cần mài thêm', tone: 'ok' }
  if (total >= 50) return { label: t('Đang học việc', 'Still learning'), vi: 'Đang học việc', tone: 'mid' }
  return { label: t('Cần làm lại một vòng', 'Needs another round'), vi: 'Cần làm lại một vòng', tone: 'bad' }
}

/** Mô phỏng thị trường 6 tháng sau khi khách làm theo khuyến nghị. */
export function simulate(s: GameState) {
  const L = s.layers
  const base: Record<string, [number, number]> = { A: [3, 0], B: [1, 1], C: [16, 12], D: [2, 1], E: [7, 5] }
  let [sales, young] = base[L.product ?? ''] ?? [0, 0]
  const fit = L.product === 'C' || L.product === 'E'
  const tMul = fit ? ({ young: 1, all: 0.7, office: 0.35 } as Record<string, number>)[L.target ?? ''] ?? 0.5 : 1
  const cMul = fit ? ({ cold: 1, online: 0.65, shelf: 0.35, tv: 0.4 } as Record<string, number>)[L.channel ?? ''] ?? 0.5 : 1
  sales *= tMul * cMul
  young *= tMul * cMul
  let risk = t('Thấp', 'Low')
  let note = ''
  if (L.scale === 'national') {
    if (fit) {
      sales *= 0.7
      young *= 0.8
      risk = t('Cao', 'High')
      note = t('Tung toàn quốc ngay: 40% điểm bán chưa có tủ mát, hàng nằm sai chỗ, tồn kho cao.', 'Nationwide launch at once: 40% of outlets have no fridge, stock sits in the wrong place, inventory piles up.')
    } else {
      risk = t('Cao', 'High')
      note = t('Tung toàn quốc một hướng chưa được kiểm chứng: tốn kém mà không đổi được xu hướng.', 'Launching an untested idea nationwide: costly, and it does not change the trend.')
    }
  } else if (L.scale === 'wait') {
    sales = -4
    young = -3
    risk = t('Trung bình', 'Medium')
    note = t('Chờ 6 tháng: doanh số tiếp tục giảm, đối thủ chiếm thêm chỗ trong tủ mát.', 'Waiting 6 months: sales keep falling and rivals take more fridge space.')
  } else if (L.scale === 'pilot') {
    note = t('Chạy thử 1 thành phố trước: kết quả dưới đây là dự phóng nếu mở rộng sau pilot.', 'Pilot in 1 city first: the figures below project what happens if you expand after the pilot.')
  }
  if (L.product === 'A') note = (note ? note + ' ' : '') + t('Doanh số nhích lên trong đợt giảm giá rồi về như cũ; lợi nhuận mỏng đi.', 'Sales tick up during the discount and then fall back; margins get thinner.')
  if (L.product === 'D') note = (note ? note + ' ' : '') + t('Nhận biết thương hiệu tăng nhẹ nhưng tỷ lệ mua lại gần như không đổi.', 'Brand awareness rises slightly but repeat purchase barely changes.')
  if (L.product === 'B') note = (note ? note + ' ' : '') + t('Dòng phin mới bán chậm, giống de Nam.', 'The new filter line sells slowly, just like de Nam.')
  return { sales: Math.round(sales), young: Math.round(young), risk, note }
}

export function clientReaction(recPts: number) {
  if (recPts >= 26)
    return t(
      'Anh Đức (khách hàng): "Rõ ràng, có số, có bước làm. Tôi sẽ trình ban giám đốc phương án chạy thử."',
      'Mr Đức (client): "Clear, backed by numbers, with concrete steps. I will take the pilot plan to the board."',
    )
  if (recPts >= 18)
    return t(
      'Anh Đức: "Hướng đi có lý, nhưng tôi cần thấy rõ hơn vì sao chọn kênh và cách đo này."',
      'Mr Đức: "The direction makes sense, but I need to see more clearly why this channel and this metric."',
    )
  if (recPts >= 10)
    return t(
      'Anh Đức: "Tôi chưa thấy các phần nối với nhau. Bằng chứng nói một đằng, đề xuất làm một nẻo."',
      'Mr Đức: "I do not see how the parts connect. The evidence says one thing and the proposal does another."',
    )
  return t('Anh Đức: "Cái này bên tôi đã thử rồi. Tôi cần một hướng khác có cơ sở hơn."', 'Mr Đức: "We have already tried this. I need a different direction with a stronger basis."')
}

// ---------------------------------------------------------------------
// Dữ liệu gửi về máy chủ (ẩn danh, chỉ gắn với mã phiên)
// ---------------------------------------------------------------------
export function quizPayload(ans: Record<string, number>) {
  return {
    answers: Object.fromEntries(QUIZ.map((q) => [q.id, ans[q.id] ?? null])),
    correct: Object.fromEntries(KNOWLEDGE_QS.map((q) => [q.id, ans[q.id] === q.correct])),
    detail: QUIZ.map((q) => ({
      item: `${q.topic}: ${q.q}`,
      choice: ans[q.id] === undefined ? '' : q.options[ans[q.id]],
      result: q.correct === undefined ? 'Tự đánh giá' : ans[q.id] === q.correct ? 'Đúng' : 'Sai',
      note: q.correct === undefined ? '' : ans[q.id] === q.correct ? '' : `Đáp án: ${q.options[q.correct]}`,
    })),
    score: quizScore(ans),
    max: KNOWLEDGE_QS.length,
  }
}

export function gamePayload(s: GameState) {
  const sc = score(s)
  const sim = simulate(s)
  const qs = readQsFor(s)
  const cards = heldCards(s)
  return {
    total: sc.total,
    rank: sc.rank.vi,
    dims: Object.fromEntries(sc.dims.map((d) => [d.id, d.score])),
    methods: s.methods,
    briefAsked: s.asked,
    budgetLeft: budgetLeft(s),
    fieldAsked: s.fieldAsked,
    removed: Object.entries(s.decisions)
      .filter(([, d]) => d === 'remove')
      .map(([k]) => k),
    reads: Object.fromEntries(qs.map((q) => [q.id, s.reads[q.id] === undefined ? null : readIsCorrect(s, q)])),
    ai: s.ai,
    cards: cards.map((c) => c.id),
    distortedCards: cards.filter((c) => c.distorted).length,
    verdicts: s.verdicts,
    mainHyp: s.mainHyp,
    layers: s.layers,
    picks: s.picks,
    sim,
    detail: gameDetail(s, sc, sim),
    hintsUsed: s.hintsUsed,
    minutes: Math.round((Object.values(s.phaseTime).reduce((a, b) => a + b, 0) / 60000) * 10) / 10,
    phaseMinutes: Object.fromEntries(Object.entries(s.phaseTime).map(([k, v]) => [k, Math.round((v / 60000) * 10) / 10])),
  }
}

const PHASE_LABEL = Object.fromEntries(PHASES.map((p) => [p.id, p.label]))
const R = (ok: boolean | null) => (ok === true ? 'Đúng' : ok === false ? 'Sai' : 'Chưa tối ưu')

/** Nhật ký dễ đọc của cả phiên: mỗi dòng là một lựa chọn và kết quả của nó. */
export function gameDetail(s: GameState, sc: ReturnType<typeof score>, sim: ReturnType<typeof simulate>) {
  type D = { step: string; item: string; choice: string; result: string; note: string }
  const out: D[] = []
  const add = (step: string, item: string, choice: string, result = '', note = '') => out.push({ step, item, choice, result, note })
  for (const q of BRIEF_QS) if (s.asked.includes(q.id)) add('Nhận brief', 'Câu hỏi khách', q.q, '', `Khách trả lời: ${q.a}`)
  add(
    'Chọn phương pháp',
    'Phương pháp',
    s.methods.map((m) => METHODS.find((x) => x.id === m)?.name ?? m).join(' + '),
    '',
    `Ngân sách còn ${budgetLeft(s)}/${START_BUDGET}`,
  )
  if (s.methods.includes('survey')) {
    const c = cleanPoints(s)
    const removed = ROWS.filter((r) => s.decisions[r.id] === 'remove').map((r) => `${r.id}${s.reasons[r.id] ? ` (${s.reasons[r.id]})` : ''}`)
    add('Làm sạch khảo sát', 'Dòng đã loại', removed.join(', ') || '(không loại dòng nào)', `${c.pts}/15 điểm`)
    add('Làm sạch khảo sát', 'Hỏi field', s.fieldAsked.join(', ') || '(không hỏi)')
    for (const l of c.lines) add('Làm sạch khảo sát', 'Nhận xét', '', R(l.ok), l.text)
  }
  for (const q of readQsFor(s)) {
    const a = s.reads[q.id]
    const card = a === undefined ? undefined : CARDS[readCard(s, q, a)]
    add(
      'Đọc báo cáo',
      q.q,
      a === undefined ? '(chưa trả lời)' : q.options[a]?.label ?? '',
      readIsCorrect(s, q) && !card?.distorted ? 'Đúng' : 'Sai',
      card?.distorted ? card.why ?? '' : '',
    )
  }
  add('Đọc báo cáo', 'Bẫy AI (số 62%)', { checked: 'Đối chiếu với báo cáo', used: 'Ghi vào sổ tay', ignored: 'Bỏ qua', none: '' }[s.ai], s.ai === 'checked' ? 'Đúng' : s.ai === 'used' ? 'Sai' : 'Chưa tối ưu')
  const cards = heldCards(s)
  let cells = 0
  let right = 0
  for (const c of cards)
    for (const h of HYP_IDS) {
      cells++
      const want = c.key[h] ?? 0
      const got = s.matrix[c.id]?.[h] ?? 0
      if (want === got) right++
      else add('Bảng giả thuyết', `"${c.text}" × ${h}`, markLabel(got), 'Sai', `Nên là: ${markLabel(want)}`)
    }
  add('Bảng giả thuyết', 'Ô ghép đúng', `${right}/${cells}`)
  for (const h of HYP_IDS) {
    const want = expectedVerdict(cards, h)
    const got = s.verdicts[h]
    add('Bảng giả thuyết', `Kết luận ${h}`, got ? verdictLabel(got) : '', got === want ? 'Đúng' : 'Sai', got === want ? '' : `Hợp lý hơn: ${verdictLabel(want)}`)
  }
  add('Bảng giả thuyết', 'Giả thuyết chốt', s.mainHyp, s.mainHyp === 'H3' ? 'Đúng' : 'Sai')
  for (const L of LAYERS) {
    const o = L.opts.find((x) => x.id === s.layers[L.id])
    add('Khuyến nghị', L.title, o?.label ?? '', o ? `${o.pts}/${L.max}` : '', o?.note ?? '')
  }
  for (const id of s.picks) {
    const c = cards.find((x) => x.id === id)
    if (c) add('Khuyến nghị', 'Bằng chứng kèm', c.text, c.distorted ? 'Sai' : '', c.distorted ? c.why ?? '' : '')
  }
  for (const d of sc.dims) add('Kết quả', d.label, '', `${d.score}/${d.max}`)
  add('Kết quả', 'Tổng điểm', '', `${sc.total}/100`, sc.rank.label)
  add('Kết quả', 'Mô phỏng thị trường', `Doanh số ${sim.sales}%, mua lại nhóm trẻ ${sim.young} điểm %`, `Rủi ro ${sim.risk}`, sim.note)
  for (const [k, v] of Object.entries(s.phaseTime)) add('Thời gian', PHASE_LABEL[k] ?? k, `${Math.round((v / 60000) * 10) / 10} phút`)
  add('Thời gian', 'Gợi ý đã xin', String(s.hintsUsed))
  return out
}
