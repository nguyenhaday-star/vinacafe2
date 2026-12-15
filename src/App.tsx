import { useCallback, useEffect, useRef, useState } from 'react'
import { DISCLAIMER, START_BUDGET } from './content'
import {
  PHASES,
  RESETTABLE,
  STAGES,
  budgetLeft,
  clearState,
  gamePayload,
  heldCards,
  initialState,
  loadState,
  normalize,
  phaseIndex,
  quizPayload,
  resetFrom,
  saveState,
  type GameState,
  type Phase,
  type SyncStage,
} from './game'
import { sendStage } from './sync'
import { CardView, type Ctx, type Patch } from './screens/common'
import { Career, Feedback, Intro, Quiz } from './screens/start'
import { Brief, Plan, Read } from './screens/collect'
import { Clean } from './screens/clean'
import { Hyp, Rec } from './screens/analyze'
import { Result } from './screens/result'
import { Btn, Meter, Modal, Win } from './ui'
import { EN, setLang, t } from './i18n'

const DEFAULT_ADVICE: Record<Phase, string> = t<Record<Phase, string>>(
  {
    intro: 'Chào em. Chị là Hạnh, Research Manager. Chị sẽ kèm em trong dự án này.',
    pre: 'Làm bài theo hiểu biết hiện tại, không cần tra cứu. Cuối buổi làm lại để thấy mình hiểu thêm gì.',
    brief: 'Khách đã có sẵn một giả định. Câu hỏi tốt là câu giúp em kiểm tra giả định đó.',
    plan: 'Tiền chỉ đủ cho 2 phương pháp. Em cần "bao nhiêu" hay "vì sao"? Tốt nhất là có cả hai.',
    clean: 'File thô nào cũng có lỗi. Nhưng đừng xóa một dòng chỉ vì nó khác số đông.',
    read: 'Đọc chậm. Một con số đọc nhầm sẽ thành một thẻ sai, và thẻ sai sẽ kéo cả khuyến nghị đi lệch.',
    hyp: 'Đừng chỉ tìm thẻ ủng hộ. Thẻ bác bỏ mới giúp em loại bớt giả thuyết.',
    rec: 'Khách cần một kế hoạch, không cần một câu khẩu hiệu. Các tầng phải nói cùng một câu chuyện.',
    result: 'Đọc kỹ từng dòng ✗. Đó là chỗ người mới đi làm hay sai nhất.',
    post: 'Câu hỏi giống lúc đầu. Trả lời theo những gì em hiểu bây giờ.',
    feedback: 'Góp ý thật lòng giúp nhóm làm trang này tốt hơn. Không ai biết em là ai.',
    career: 'Nếu em thấy thích, đây là những thứ nên bắt đầu học.',
  },
  {
    intro: 'Hi there. I am Hạnh, the Research Manager. I will coach you through this project.',
    pre: 'Answer with what you know now, no looking things up. You will retake it at the end to see what you learned.',
    brief: 'The client already has an assumption. A good question is one that helps you test it.',
    plan: 'The budget only covers 2 methods. Do you need "how many" or "why"? Ideally both.',
    clean: 'Every raw file has errors. But do not delete a row just because it differs from the majority.',
    read: 'Read slowly. One misread number becomes a wrong card, and a wrong card pulls the whole recommendation off course.',
    hyp: 'Do not only look for supporting cards. Rejecting cards are what let you rule hypotheses out.',
    rec: 'The client needs a plan, not a slogan. All the layers must tell the same story.',
    result: 'Read every ✗ line carefully. That is where newcomers most often go wrong.',
    post: 'Same questions as at the start. Answer with what you understand now.',
    feedback: 'Honest feedback helps the team improve this site. Nobody knows who you are.',
    career: 'If you enjoyed this, here is what to start learning.',
  },
)

const HINTS: Partial<Record<Phase, [string, string]>> = t<Partial<Record<Phase, [string, string]>>>(
  {
    brief: [
      'Câu nào cho em biết giả định "do khuyến mãi" có đúng không?',
      'Câu "đã thử gì" cho biết khách đã khuyến mãi liên tục. Câu "giảm ở nhóm nào" chỉ ra nhóm cần tập trung. Câu "dịp nào" chỉ là bối cảnh.',
    ],
    plan: [
      'Một phương pháp định lượng (bán hàng, khảo sát) và một định tính (phỏng vấn, quan sát) bổ sung cho nhau.',
      'Khảo sát là cách duy nhất biết người trẻ có nhận ra thương hiệu không. Phỏng vấn cho lý do. Bán hàng cho biết khuyến mãi có tác dụng không.',
    ],
    clean: [
      'Thử từng bộ lọc. Một dòng giống hệt dòng khác, một tuổi vô lý, một người "chưa uống" mà vẫn muốn mua lại...',
      'Có 4 dòng nên loại, 1 dòng nên hỏi field trước khi quyết, và 1 dòng trông lạ nhưng là dữ liệu thật. Cột "Giây" rất đáng xem.',
    ],
    read: [
      'Với phỏng vấn, mở "Công cụ đếm chủ đề" và tick từng người. Với quan sát, tự cộng 3 cửa hàng rồi chia cho 120.',
      'Cẩn thận dòng "đã uống trong tháng" và "nhận ra thương hiệu" là hai chỉ số khác nhau. Thang giá: 5 là rất hợp lý.',
    ],
    hyp: [
      'Thẻ "khuyến mãi tăng mà doanh số vẫn giảm" làm H1 mạnh lên hay yếu đi?',
      'Thẻ chỉ có số khuyến mãi thì không nói gì về giá (H4). Một thẻ có thể liên quan tới 2 giả thuyết, ví dụ "chỉ 1/8 nhắc tới giá hoặc khuyến mãi".',
    ],
    rec: [
      'Mỗi tầng hỏi: lựa chọn này có dựa trên thẻ nào trong sổ tay không?',
      'Nếu đề xuất đồ uống lạnh, uống liền, thì kênh bán phải là nơi có tủ mát. Nghiên cứu nhỏ thì nên thử trước rồi mới mở rộng.',
    ],
  },
  {
    brief: [
      'Which question tells you whether the "it is the promotions" assumption is true?',
      '"What have you tried" reveals the client has run promotions non-stop. "Which group fell" shows where to focus. "When do they drink it" is only context.',
    ],
    plan: [
      'A quantitative method (sales, survey) and a qualitative one (interviews, observation) complement each other.',
      'The survey is the only way to know whether young people recognise the brand. Interviews give reasons. Sales data shows whether promotions work.',
    ],
    clean: [
      'Check row by row. A row identical to another, an impossible age, someone who "never drank it" yet wants to buy again...',
      'There are 4 rows to remove, 1 row to ask the field team about before deciding, and 1 row that looks odd but is real data. The "Sec" column is worth a look.',
    ],
    read: [
      'For interviews, open the "Theme counter" and tick each person. For observation, add up the 3 stores and divide by 120.',
      'Careful: "drank in the past month" and "recognise the brand" are two different measures. Price scale: 5 means very reasonable.',
    ],
    hyp: [
      'Does the card "promotions rose but sales still fell" make H1 stronger or weaker?',
      'A card that only has promotion figures says nothing about price (H4). One card can relate to 2 hypotheses, e.g. "only 1/8 mentioned price or promotions".',
    ],
    rec: [
      'For each layer ask: is this choice based on a card in your notebook?',
      'If you propose a cold, ready-to-drink product, the channel must have fridges. With small research, test first and expand later.',
    ],
  },
)

export default function App() {
  const [s, setS] = useState<GameState>(() => loadState())
  const [advice, setAdvice] = useState('')
  const [hintLevel, setHintLevel] = useState(0)
  const [notebook, setNotebook] = useState(false)
  const [confirmRestart, setConfirmRestart] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [toast, setToast] = useState('')
  const lastTs = useRef(Date.now())
  const lastPhase = useRef<Phase>(s.phase)

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(''), 7000)
    return () => window.clearTimeout(id)
  }, [toast])
  const say = useCallback((m: string) => {
    setAdvice(m)
    setToast(m)
  }, [])

  useEffect(() => saveState(s), [s])
  useEffect(() => {
    // Cộng thời gian đã ở bước trước.
    const now = Date.now()
    const prev = lastPhase.current
    const dt = Math.min(now - lastTs.current, 30 * 60 * 1000)
    lastTs.current = now
    lastPhase.current = s.phase
    if (prev !== s.phase) setS((st) => ({ ...st, phaseTime: { ...st.phaseTime, [prev]: (st.phaseTime[prev] ?? 0) + dt } }))
    setAdvice('')
    setToast('')
    setHintLevel(0)
    window.scrollTo(0, 0)
  }, [s.phase])

  const up = useCallback((p: Patch, _ev?: string) => {
    setS((st) => normalize({ ...st, ...(typeof p === 'function' ? p(st) : p) }))
  }, [])
  const go = useCallback((p: Phase) => {
    setS((st) => ({ ...st, phase: p, maxPhase: Math.max(st.maxPhase, phaseIndex(p)) }))
  }, [])
  const restart = useCallback(() => {
    clearState()
    setS((st) => initialState(st.test))
    setConfirmRestart(false)
  }, [])

  const sRef = useRef(s)
  sRef.current = s
  const send = useCallback((stage: SyncStage, data: unknown) => {
    const st = sRef.current
    if (!st.consent) {
      setS((x) => ({ ...x, sync: { ...x.sync, [stage]: 'off' } }))
      return
    }
    setS((x) => ({ ...x, sync: { ...x.sync, [stage]: 'sending' } }))
    void sendStage(st, stage, data).then((ok) => setS((x) => ({ ...x, sync: { ...x.sync, [stage]: ok ? 'ok' : 'error' } })))
  }, [])
  const resendFailed = () => {
    if (s.sync.pre === 'error') send('pre', quizPayload(s.pre))
    if (s.sync.game === 'error') send('game', gamePayload(s))
    if (s.sync.post === 'error') send('post', quizPayload(s.post))
    if (s.sync.feedback === 'error') send('feedback', s.feedback)
  }

  const ctx: Ctx = { s, up, say, go, restart, send }
  const phaseIdx = phaseIndex(s.phase)
  const phase = PHASES[phaseIdx]
  const hints = HINTS[s.phase]
  const cards = heldCards(s)
  const canGo = (idx: number) => {
    if (idx === phaseIdx || idx > s.maxPhase) return false
    const id = PHASES[idx].id
    if (id === 'clean' && !s.methods.includes('survey')) return false
    return true
  }
  const syncStates = Object.values(s.sync)
  const syncLabel = !s.consent
    ? t('Tắt (không đồng ý)', 'Off (no consent)')
    : syncStates.includes('error')
      ? t('Lỗi gửi', 'Send failed')
      : syncStates.includes('sending')
        ? t('Đang gửi...', 'Sending...')
        : syncStates.includes('ok')
          ? t(`Đã lưu ${syncStates.filter((x) => x === 'ok').length}/4 phần`, `Saved ${syncStates.filter((x) => x === 'ok').length}/4 parts`)
          : t('Chưa gửi', 'Not sent')

  const screen = (() => {
    switch (s.phase) {
      case 'intro':
        return <Intro {...ctx} />
      case 'pre':
        return <Quiz {...ctx} which="pre" />
      case 'brief':
        return <Brief {...ctx} />
      case 'plan':
        return <Plan {...ctx} />
      case 'clean':
        return <Clean {...ctx} />
      case 'read':
        return <Read {...ctx} />
      case 'hyp':
        return <Hyp {...ctx} />
      case 'rec':
        return <Rec {...ctx} />
      case 'result':
        return <Result {...ctx} />
      case 'post':
        return <Quiz {...ctx} which="post" />
      case 'feedback':
        return <Feedback {...ctx} />
      case 'career':
        return <Career {...ctx} />
    }
  })()

  return (
    <div className="app">
      <header className="menubar">
        <span className="brand">INSIGHT LAB</span>
        <span className="menu-sep" />
        <span className="menu-item hide-sm">{t('Khách: Vinacafé Biên Hòa', 'Client: Vinacafé Biên Hòa')}</span>
        <span className="menu-item hide-sm">{t('Dự án: Vì sao cà phê hòa tan giảm?', 'Project: Why is instant coffee declining?')}</span>
        <span className="menu-spacer" />
        <button
          type="button"
          className="menu-btn"
          data-testid="lang-toggle"
          lang={EN ? 'vi' : 'en'}
          title={EN ? 'Chuyển sang tiếng Việt' : 'Switch to English'}
          onClick={() => setLang(EN ? 'vi' : 'en')}
        >
          {EN ? 'Tiếng Việt' : 'English'}
        </button>
        <button type="button" className="menu-btn" data-testid="open-notebook" onClick={() => setNotebook(true)}>
          {t('Sổ tay', 'Notebook')} ({cards.length})
        </button>
        <button type="button" className="menu-btn" data-testid="open-restart" onClick={() => setConfirmRestart(true)}>
          {t('Phiên mới', 'New session')}
        </button>
      </header>

      <div className="body">
        <nav className="sidebar" aria-label={t('Tiến trình', 'Progress')}>
          <div className="side-title">{t('Tiến trình', 'Progress')}</div>
          {STAGES.map((st) => (
            <div key={st.n} className={`stage${phase.stage === st.n ? ' stage-cur' : ''}`}>
              <div className="stage-title">
                {t('Chặng', 'Stage')} {st.n}: {st.label}
              </div>
              <ol className="steps">
                {PHASES.map((p, idx) =>
                  p.stage !== st.n ? null : (
                    <li key={p.id} className={`step step-${idx === phaseIdx ? 'cur' : idx <= s.maxPhase ? 'past' : 'future'}`}>
                      <button
                        type="button"
                        className="step-btn"
                        disabled={!canGo(idx)}
                        data-testid={`step-${p.id}`}
                        onClick={() => go(p.id)}
                      >
                        <span className="step-label">{p.label}</span>
                        {p.id === 'clean' && s.methodsLocked && !s.methods.includes('survey') && <span className="step-day">{t('bỏ qua', 'skipped')}</span>}
                      </button>
                    </li>
                  ),
                )}
              </ol>
            </div>
          ))}
          <div className="side-note hide-sm">{t('Bấm vào bước đã qua để mở lại.', 'Click a completed step to reopen it.')}</div>
        </nav>

        <main className="main" data-testid={`screen-${s.phase}`}>
          <div className="screen-head">
            <span className="screen-stage">{t('Chặng', 'Stage')} {phase.stage}/5</span>
            <h1>{phase.label}</h1>
            <span className="head-spacer" />
            {phaseIdx >= 3 && phaseIdx <= 8 && (
              <Btn small testId="nav-back" onClick={() => go(PHASES[phaseIdx - 1].id === 'clean' && !s.methods.includes('survey') ? 'plan' : PHASES[phaseIdx - 1].id)}>
                ◀ {t('Bước trước', 'Previous step')}
              </Btn>
            )}
            {RESETTABLE.includes(s.phase) && (
              <Btn small testId="reset-step" onClick={() => setConfirmReset(true)}>
                {t('Làm lại từ bước này', 'Redo from this step')}
              </Btn>
            )}
          </div>
          {screen}
        </main>

        <aside className="advisor">
          <Win title={t('Cố vấn: chị Hạnh', 'Advisor: Hạnh')}>
            <div className="advisor-row">
              <div className="portrait" aria-hidden="true">
                <div className="portrait-face">H</div>
                <div className="portrait-cap">Research Mgr.</div>
              </div>
              <p className="advice" data-testid="advice" aria-live="polite">
                {advice || DEFAULT_ADVICE[s.phase]}
              </p>
            </div>
            {hints && (
              <div className="hint-box">
                {hintLevel > 0 && (
                  <ol className="hints">
                    {hints.slice(0, hintLevel).map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ol>
                )}
                {hintLevel < 2 && (
                  <Btn
                    small
                    testId="hint"
                    onClick={() => {
                      setHintLevel((l) => l + 1)
                      up((st) => ({ hintsUsed: st.hintsUsed + 1 }))
                    }}
                  >
                    {hintLevel === 0 ? t('Xin gợi ý', 'Get a hint') : t('Gợi ý rõ hơn', 'A clearer hint')}
                  </Btn>
                )}
              </div>
            )}
          </Win>
          {phaseIdx >= 2 && phaseIdx <= 7 && (
            <Win title={t('Bảng điều khiển', 'Dashboard')} className="hide-sm">
              <table className="kv compact">
                <tbody>
                  <tr>
                    <th>{t('Ngân sách', 'Budget')}</th>
                    <td>
                      <Meter value={Math.max(0, budgetLeft(s))} max={START_BUDGET} />
                      <span className="num-y">{budgetLeft(s)}</span>
                    </td>
                  </tr>
                  <tr>
                    <th>{t('Thẻ', 'Cards')}</th>
                    <td>
                      <span className="num-y">{cards.length}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </Win>
          )}
        </aside>
      </div>

      <footer className="statusbar">
        <div className="stat hide-sm">
          <span className="stat-k">{t('Chặng', 'Stage')}</span>
          <span className="stat-v">
            {phase.stage}/5 {STAGES[phase.stage - 1].label}
          </span>
        </div>
        <div className="stat">
          <span className="stat-k">{t('Ngân sách', 'Budget')}</span>
          <span className="stat-v" data-testid="budget">
            {budgetLeft(s)}
          </span>
        </div>
        <div className="stat hide-sm">
          <span className="stat-k">{t('Thẻ', 'Cards')}</span>
          <span className="stat-v">{cards.length}</span>
        </div>
        <div className="stat">
          <span className="stat-k">{t('Mã phiên', 'Session code')}</span>
          <span className="stat-v">{s.code}</span>
        </div>
        <div className="stat">
          <span className="stat-k">{t('Lưu', 'Saved')}</span>
          <span className={`stat-v${syncStates.includes('error') ? ' stat-bad' : ''}`} data-testid="sync">
            {syncLabel}
          </span>
          {s.consent && syncStates.includes('error') && (
            <button type="button" className="menu-btn" data-testid="resend" onClick={resendFailed}>
              {t('Gửi lại', 'Resend')}
            </button>
          )}
        </div>
      </footer>
      <div className="disclaimer">{DISCLAIMER}</div>

      {toast && (
        <button type="button" className="toast only-tablet" onClick={() => setToast('')}>
          <b>{t('Chị Hạnh', 'Hạnh')}:</b> {toast} <span className="toast-x">[x]</span>
        </button>
      )}

      {notebook && (
        <Modal title={t('Sổ tay: thẻ bằng chứng', 'Notebook: evidence cards')}>
          <div className="modal-scroll">
            {cards.length === 0 && <p className="muted">{t('Chưa có thẻ nào. Hỏi khách hoặc đọc báo cáo để ghi thẻ.', 'No cards yet. Ask the client or read reports to write cards.')}</p>}
            <div className="cards">
              {cards.map((c) => (
                <CardView key={c.id} c={c} />
              ))}
            </div>
          </div>
          <div className="actions">
            <Btn primary testId="close-notebook" onClick={() => setNotebook(false)}>
              {t('Đóng', 'Close')}
            </Btn>
          </div>
        </Modal>
      )}
      {confirmReset && (
        <Modal title={t('Làm lại từ bước này?', 'Redo from this step?')}>
          <p>
            {t(
              `Các lựa chọn ở bước "${phase.label}" và mọi bước sau đó sẽ bị xóa, ngân sách được hoàn lại. Các bước trước giữ nguyên.`,
              `Your choices in "${phase.label}" and every later step will be cleared and the budget refunded. Earlier steps stay as they are.`,
            )}
          </p>
          <div className="actions">
            <Btn
              testId="confirm-reset"
              onClick={() => {
                setS((st) => resetFrom(st, st.phase))
                setConfirmReset(false)
                setAdvice(t('Đã xóa lựa chọn từ bước này trở đi. Em làm lại nhé.', 'Choices from this step onward are cleared. Go ahead and redo it.'))
              }}
            >
              {t('Xóa và làm lại', 'Clear and redo')}
            </Btn>
            <Btn primary testId="cancel-reset" onClick={() => setConfirmReset(false)}>
              {t('Thôi', 'Cancel')}
            </Btn>
          </div>
        </Modal>
      )}
      {confirmRestart && (
        <Modal title={t('Bắt đầu phiên mới?', 'Start a new session?')}>
          <p>
            {t(
              `Phiên hiện tại (${s.code}) sẽ bị xóa khỏi trình duyệt này. Những phần đã gửi vẫn được giữ trong bảng tổng hợp.`,
              `The current session (${s.code}) will be removed from this browser. Parts already sent stay in the summary sheet.`,
            )}
          </p>
          <div className="actions">
            <Btn testId="confirm-restart" onClick={restart}>
              {t('Bắt đầu phiên mới', 'Start new session')}
            </Btn>
            <Btn primary testId="cancel-restart" onClick={() => setConfirmRestart(false)}>
              {t('Ở lại', 'Stay')}
            </Btn>
          </div>
        </Modal>
      )}
    </div>
  )
}
