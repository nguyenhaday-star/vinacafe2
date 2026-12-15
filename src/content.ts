// Chọn nội dung theo ngôn ngữ. Bản gốc: content.vi.ts. Bản dịch: content.en.ts (chỉ chữ, cùng mã và đáp án).
import * as vi from './content.vi'
import * as en from './content.en'
import { EN } from './i18n'

export type { BriefQ, Card, HypId, Layer, LayerId, LayerOpt, Method, MethodId, QuizQ, ReadQ, Row } from './content.vi'
export {
  SOURCE_URL,
  START_BUDGET,
  FIELD_COST,
  BRIEF_ASK_LIMIT,
  HYP_IDS,
  ROWS,
  SHOULD_REMOVE,
  KEY_ROWS,
  PRODUCT_TO_HYP,
  EVIDENCE_PICKS,
} from './content.vi'

const pick = <T,>(a: T, b: T): T => (EN ? b : a)

export const DISCLAIMER = pick(vi.DISCLAIMER, en.DISCLAIMER)
export const QUIZ = pick(vi.QUIZ, en.QUIZ)
export const KNOWLEDGE_QS = QUIZ.filter((q) => q.correct !== undefined)
export const BRIEF_FACTS = pick(vi.BRIEF_FACTS, en.BRIEF_FACTS)
export const BRIEF_QS = pick(vi.BRIEF_QS, en.BRIEF_QS)
export const HYPS = pick<readonly { id: vi.HypId; short: string; long: string }[]>(vi.HYPS, en.HYPS)
export const METHODS = pick(vi.METHODS, en.METHODS)

export const CARDS: Record<string, vi.Card> = EN
  ? Object.fromEntries(Object.entries(vi.CARDS).map(([k, c]) => [k, { ...c, ...en.CARD_TEXT[k] }]))
  : vi.CARDS

export const READ_QS: vi.ReadQ[] = EN
  ? vi.READ_QS.map((q) => {
      const tr = en.READ_TEXT[q.id]
      return tr ? { ...q, q: tr.q, options: q.options.map((o, i) => ({ ...o, label: tr.options[i]?.label ?? o.label })) } : q
    })
  : vi.READ_QS

export const INTERVIEWS = pick(vi.INTERVIEWS, en.INTERVIEWS)
export const INTERVIEW_THEMES = EN
  ? vi.INTERVIEW_THEMES.map((th) => ({ ...th, label: en.INTERVIEW_THEME_LABEL[th.id] ?? th.label }))
  : vi.INTERVIEW_THEMES
export const OCC_LABEL = pick(vi.OCC_LABEL, en.OCC_LABEL)
/** Cột "Đã từng uống": dữ liệu gốc ghi Có/Chưa, chỉ đổi chữ hiển thị. */
export const DRANK_LABEL: Record<vi.Row['drank'], string> = EN ? { Có: 'Yes', Chưa: 'No' } : { Có: 'Có', Chưa: 'Chưa' }
export const KIND_LABEL: Record<vi.Method['kind'], string> = EN
  ? { 'Định lượng': 'Quantitative', 'Định tính': 'Qualitative' }
  : { 'Định lượng': 'Định lượng', 'Định tính': 'Định tính' }
export const FIELD_ANSWERS = pick(vi.FIELD_ANSWERS, en.FIELD_ANSWERS)
export const FIELD_DEFAULT = pick(vi.FIELD_DEFAULT, en.FIELD_DEFAULT)

/** Các lựa chọn được LƯU bằng tiếng Việt (để bảng tổng hợp đếm chung), chỉ đổi chữ hiển thị. */
const opts = (vals: string[], labels: string[]) => vals.map((v, i) => ({ value: v, label: EN ? labels[i] ?? v : v }))
export const REASONS = opts(vi.REASONS, en.REASONS)
export const FEEDBACK_PARTS = opts(vi.FEEDBACK_PARTS, en.FEEDBACK_PARTS)
export const REFLECT = vi.REFLECT.map((r, i) => ({ id: r.id, q: EN ? en.REFLECT_TEXT[i].q : r.q, options: opts(r.options, en.REFLECT_TEXT[i].options) }))
/** Hiện một giá trị đã lưu (tiếng Việt) bằng ngôn ngữ hiện tại. */
export const labelOf = (list: { value: string; label: string }[], v: string) => list.find((x) => x.value === v)?.label ?? v

export const LAYERS: vi.Layer[] = EN
  ? vi.LAYERS.map((L) => {
      const tr = en.LAYER_TEXT[L.id]
      return { ...L, title: tr.title, ask: tr.ask, opts: L.opts.map((o) => ({ ...o, ...tr.opts[o.id] })) }
    })
  : vi.LAYERS

export const REVEAL = pick(vi.REVEAL, en.REVEAL)
export const FEEDBACK_RATINGS = pick(vi.FEEDBACK_RATINGS, en.FEEDBACK_RATINGS)
export const CAREER = pick(vi.CAREER, en.CAREER)

export type GlossaryKey = keyof typeof vi.GLOSSARY
export const GLOSSARY: Record<GlossaryKey, { label: string; text: string }> = Object.fromEntries(
  (Object.keys(vi.GLOSSARY) as GlossaryKey[]).map((k) => [k, EN ? en.GLOSSARY_EN[k] : { label: k, text: vi.GLOSSARY[k] }]),
) as Record<GlossaryKey, { label: string; text: string }>
