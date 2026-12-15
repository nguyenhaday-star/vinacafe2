import type { ReactNode } from 'react'
import type { GameState, Phase, SyncStage } from '../game'
import type { Card } from '../content'
import { t } from '../i18n'

export type Patch = Partial<GameState> | ((s: GameState) => Partial<GameState>)
export interface Ctx {
  s: GameState
  up: (p: Patch, ev?: string) => void
  say: (m: string) => void
  go: (p: Phase) => void
  restart: () => void
  send: (stage: SyncStage, data: unknown) => void
}

/** Khung "Việc cần làm bây giờ" ở đầu mỗi màn hình. */
export function Todo({ steps, note }: { steps: ReactNode[]; note?: ReactNode }) {
  return (
    <div className="todo" data-testid="todo">
      <div className="todo-title">{t('Việc cần làm bây giờ', 'What to do now')}</div>
      <ol>
        {steps.map((x, i) => (
          <li key={i}>{x}</li>
        ))}
      </ol>
      {note && <div className="todo-note">{note}</div>}
    </div>
  )
}

export function CardView({ c, children, testId }: { c: Card; children?: ReactNode; testId?: string }) {
  return (
    <div className="card" data-testid={testId}>
      <div className="card-src">{c.source}</div>
      <div className="card-text">{c.text}</div>
      {children}
    </div>
  )
}

export function Scale5({
  value,
  onChange,
  name,
  low = t('Không đồng ý', 'Disagree'),
  high = t('Rất đồng ý', 'Strongly agree'),
  from = 1,
  to = 5,
}: {
  value?: number
  onChange: (v: number) => void
  name: string
  low?: string
  high?: string
  from?: number
  to?: number
}) {
  const vals = Array.from({ length: to - from + 1 }, (_, i) => from + i)
  return (
    <div className="scale">
      <span className="scale-end">{low}</span>
      <span className="scale-vals" role="radiogroup">
        {vals.map((v) => (
          <label key={v} className={`scale-v${value === v ? ' on' : ''}`} data-testid={`${name}-${v}`}>
            <input type="radio" name={name} checked={value === v} onChange={() => onChange(v)} />
            {v}
          </label>
        ))}
      </span>
      <span className="scale-end">{high}</span>
    </div>
  )
}
