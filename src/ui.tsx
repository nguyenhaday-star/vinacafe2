import { GLOSSARY, type GlossaryKey } from './content'
import { t } from './i18n'
import { useState, type ReactNode } from 'react'

export function Win({
  title,
  right,
  children,
  className = '',
}: {
  title: string
  right?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`win ${className}`}>
      <div className="titlebar">
        <span>{title}</span>
        {right && <span className="titlebar-right">{right}</span>}
      </div>
      <div className="win-body">{children}</div>
    </section>
  )
}

export function Btn({
  children,
  onClick,
  disabled,
  primary,
  small,
  pressed,
  testId,
  title,
}: {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  primary?: boolean
  small?: boolean
  pressed?: boolean
  testId?: string
  title?: string
}) {
  return (
    <button
      type="button"
      className={`btn${primary ? ' btn-primary' : ''}${small ? ' btn-small' : ''}${pressed ? ' btn-pressed' : ''}`}
      onClick={onClick}
      disabled={disabled}
      data-testid={testId}
      title={title}
      aria-pressed={pressed}
    >
      {children}
    </button>
  )
}

export function Modal({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <Win title={title} className="modal">
        {children}
      </Win>
    </div>
  )
}

export function Meter({ value, max, color = 'gold' }: { value: number; max: number; color?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <span className="meter" aria-hidden="true">
      <span className={`meter-fill meter-${color}`} style={{ width: `${pct}%` }} />
    </span>
  )
}

export function Stars({ n, max = 3 }: { n: number; max?: number }) {
  return (
    <span className="stars" aria-label={`${n}/${max} ${t('sao tin cậy', 'stars')}`}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={i < n ? 'star on' : 'star'}>
          ★
        </span>
      ))}
    </span>
  )
}

/** Chú thích: hiện khi rê chuột hoặc khi chạm/bấm (điện thoại). */
export function Tip({ text, label = '?', align = 'left' }: { text: string; label?: string; align?: 'left' | 'right' }) {
  const [open, setOpen] = useState(false)
  return (
    <span className={`tip tip-${align}${open ? ' tip-open' : ''}`} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        className="tip-btn"
        aria-label={`${t('Giải thích', 'Explanation')}: ${text}`}
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation()
          setOpen((o) => !o)
        }}
      >
        {label}
      </button>
      <span className="tip-pop" role="tooltip">
        {text}
      </span>
    </span>
  )
}

/** Thuật ngữ ngành: gạch chân chấm, rê chuột hoặc chạm để xem nghĩa ngắn. */
export function Term({ k, children }: { k: GlossaryKey; children?: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <span className={`tip term${open ? ' tip-open' : ''}`} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        className="term-btn"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation()
          setOpen((o) => !o)
        }}
      >
        {children ?? GLOSSARY[k].label}
      </button>
      <span className="tip-pop" role="tooltip">
        {GLOSSARY[k].text}
      </span>
    </span>
  )
}
