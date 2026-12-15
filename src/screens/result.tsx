import { useEffect } from 'react'
import { REFLECT, REVEAL, SOURCE_URL } from '../content'
import { clientReaction, gamePayload, heldCards, score, simulate, type Line } from '../game'
import { Btn, Meter, Win } from '../ui'
import { Todo, type Ctx } from './common'
import { EN, t } from '../i18n'

const num = (n: number) => t(String(n).replace('.', ','), String(n))

function Lines({ lines }: { lines: Line[] }) {
  return (
    <ul className="lines">
      {lines.map((l, i) => (
        <li key={i} className={l.ok === true ? 'l-ok' : l.ok === false ? 'l-bad' : 'l-mid'}>
          <span className="l-mark" aria-label={l.ok === true ? t('Đúng', 'Right') : l.ok === false ? t('Sai', 'Wrong') : t('Chưa tối ưu', 'Not optimal')}>
            {l.ok === true ? '✓' : l.ok === false ? '✗' : '△'}
          </span>
          {l.text}
        </li>
      ))}
    </ul>
  )
}

export function Result({ s, go, send, up }: Ctx) {
  const sc = score(s)
  const sim = simulate(s)
  const cards = heldCards(s)
  const recPts = sc.dims.find((d) => d.id === 'rec')?.score ?? 0
  const refl = s.feedback.reflect ?? {}
  const setRefl = (k: string, v: string) => up((st) => ({ feedback: { ...st.feedback, reflect: { ...(st.feedback.reflect ?? {}), [k]: v } } }), `reflect:${k}`)
  const reflDone = REFLECT.every((r) => refl[r.id])
  const weakest = [...sc.dims].sort((a, b) => a.score / a.max - b.score / b.max)[0]

  useEffect(() => {
    send('game', gamePayload(s))
    // Gửi lại mỗi khi mở trang kết quả (nếu người chơi quay lại sửa, bản mới ghi đè bản cũ).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="stack">
      <Todo
        steps={[
          t('Xem tổng điểm và điểm từng mặt. Mỗi dòng ✓ ✗ △ cho biết bạn đúng hay sai ở đâu.', 'See your total and each area score. Each ✓ ✗ △ line shows where you were right or wrong.'),
          t('Xem thị trường phản ứng thế nào với khuyến nghị của bạn, và Vinacafé ngoài đời đã làm gì.', 'See how the market reacts to your recommendation, and what Vinacafé did in real life.'),
          t('Trả lời 3 câu tự nhìn lại, rồi bấm "Xem nghề này cần chuẩn bị gì".', 'Answer 3 reflection questions, then click "See what this job needs".'),
        ]}
        note={t(
          'Muốn thử lại một bước? Bấm vào bước đó ở cột Tiến trình bên trái, đổi lựa chọn rồi quay lại đây.',
          'Want to retry a step? Click it in the Progress column on the left, change your choice, then come back here.',
        )}
      />
      <Win title={t('Bảng điểm', 'Scorecard')}>
        <div className="score-head">
          <div className="big-num" data-testid="total">
            {sc.total}
            <span className="muted">/100</span>
          </div>
          <div>
            <div className={`rank rank-${sc.rank.tone}`} data-testid="rank">
              {sc.rank.label}
            </div>
            <p className="client">{clientReaction(recPts)}</p>
          </div>
        </div>
        <table className="grid compact scorecard">
          <tbody>
            {sc.dims.map((d) => (
              <tr key={d.id} data-testid={`dim-${d.id}`}>
                <th>{d.label}</th>
                <td className="score-bar">
                  <Meter value={d.score} max={d.max} color={d.score / d.max >= 0.8 ? 'green' : d.score / d.max >= 0.5 ? 'gold' : 'red'} />
                </td>
                <td className="num nowrap">
                  {num(d.score)}/{d.max}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Win>
      {sc.dims.map((d) => (
        <Win key={d.id} title={`${d.label}: ${num(d.score)}/${d.max}`}>
          <Lines lines={d.lines} />
        </Win>
      ))}
      <Win title={t('Thị trường 6 tháng sau (mô phỏng)', 'The market 6 months later (simulation)')}>
        <table className="grid compact">
          <tbody>
            <tr>
              <td>{t('Doanh số mảng cà phê', 'Coffee sales')}</td>
              <td className={`num ${sim.sales > 0 ? 'pos' : 'neg'}`} data-testid="sim-sales">
                {sim.sales > 0 ? '+' : ''}
                {sim.sales}%
              </td>
            </tr>
            <tr>
              <td>{t('Tỷ lệ mua lại nhóm 18-25', 'Repeat purchase rate, ages 18-25')}</td>
              <td className={`num ${sim.young > 0 ? 'pos' : 'neg'}`}>
                {sim.young > 0 ? '+' : ''}
                {sim.young} {t('điểm %', 'pp')}
              </td>
            </tr>
            <tr>
              <td>{t('Rủi ro triển khai', 'Rollout risk')}</td>
              <td className="num">{sim.risk}</td>
            </tr>
          </tbody>
        </table>
        {sim.note && <p className="small">{sim.note}</p>}
        <p className="muted small">{t('Mô phỏng đơn giản để thấy lựa chọn của bạn dẫn tới đâu, không phải dự báo thật.', 'A simple simulation to show where your choices lead, not a real forecast.')}</p>
      </Win>
      <Win title={t('Soát lại sổ tay: thẻ nào ghi đúng?', 'Notebook review: which cards were right?')}>
        <ul className="lines">
          {cards.map((c) => (
            <li key={c.id} className={c.distorted ? 'l-bad' : 'l-ok'}>
              <span className="l-mark">{c.distorted ? '✗' : '✓'}</span>
              <b>{c.source}:</b> {c.text} {c.distorted && <span className="muted">({c.why})</span>}
            </li>
          ))}
        </ul>
      </Win>
      <Win title={t('Ngoài đời, Vinacafé đã làm gì?', 'What did Vinacafé do in real life?')}>
        <p>{REVEAL.lead}</p>
        <table className="grid compact">
          <tbody>
            {REVEAL.nums.map((n) => (
              <tr key={n.label}>
                <td>{n.label}</td>
                <td className="num">
                  <b>{n.value}</b>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="small">{REVEAL.note}</p>
        <p className="muted small">
          {t('Nguồn:', 'Source:')}{' '}
          <a href={SOURCE_URL} target="_blank" rel="noreferrer">
            {t('The Leader, 4/2018', 'The Leader, Apr 2018')}
          </a>
          . {t('Phần nghiên cứu trong game là giả lập để bạn luyện cách làm.', 'The research in the game is simulated so you can practise the method.')}
        </p>
      </Win>
      <Win title={t('Tự nhìn lại (bấm chọn, không tính điểm)', 'Reflection (click to choose, not scored)')}>
        {REFLECT.map((r) => (
          <div key={r.id} className="fb-row">
            <div className="quiz-q">{r.q}</div>
            <div className="quiz-opts">
              {r.options.map((o, i) => (
                <label key={o.value} className={`opt${refl[r.id] === o.value ? ' opt-on' : ''}`}>
                  <input type="radio" name={r.id} checked={refl[r.id] === o.value} data-testid={`${r.id}-${i}`} onChange={() => setRefl(r.id, o.value)} />
                  {o.label}
                </label>
              ))}
            </div>
          </div>
        ))}
        {refl.r_weak && weakest && (
          <p className="small">
            {EN ? 'Compared with your scorecard: your lowest area is' : 'So với bảng điểm: mặt thấp nhất của bạn là'} <b>{weakest.label}</b> ({num(weakest.score)}/
            {weakest.max}). {t('Có khớp với điều bạn tự thấy không?', 'Does that match how you see yourself?')}
          </p>
        )}
      </Win>
      <div className="actions">
        <Btn primary testId="to-career-r" disabled={!reflDone} onClick={() => go('career')}>
          {t('Xem nghề này cần chuẩn bị gì', 'See what this job needs')}
        </Btn>
      </div>
    </div>
  )
}
