import { EVIDENCE_PICKS, HYPS, HYP_IDS, LAYERS, type HypId } from '../content'
import { heldCards, verdictLabel, type Mark, type Verdict } from '../game'
import { Btn, Win } from '../ui'
import { Todo, type Ctx } from './common'
import { EN, t } from '../i18n'

const MARKS: { v: Mark; label: string; sym: string }[] = [
  { v: 1, label: t('Ủng hộ', 'Supports'), sym: '+' },
  { v: 0, label: t('Không liên quan', 'Not related'), sym: '0' },
  { v: -1, label: t('Bác bỏ', 'Rejects'), sym: '−' },
]

export function Hyp({ s, up, go, say }: Ctx) {
  const cards = heldCards(s)
  const cellsLeft = cards.reduce((a, c) => a + HYP_IDS.filter((h) => s.matrix[c.id]?.[h] === undefined).length, 0)
  const setMark = (cid: string, h: HypId, v: Mark) =>
    up((st) => ({ matrix: { ...st.matrix, [cid]: { ...st.matrix[cid], [h]: v } } }), `mark:${cid}:${h}:${v}`)
  const fillRow = (cid: string) =>
    up(
      (st) => ({
        matrix: { ...st.matrix, [cid]: Object.fromEntries(HYP_IDS.map((h) => [h, st.matrix[cid]?.[h] ?? 0])) },
      }),
      `fill:${cid}`,
    )
  const tally = (h: HypId) => {
    let p = 0
    let n = 0
    for (const c of cards) {
      const m = s.matrix[c.id]?.[h]
      if (m === 1) p++
      if (m === -1) n++
    }
    return { p, n }
  }
  const allVerdicts = HYP_IDS.every((h) => s.verdicts[h])
  const kept = HYP_IDS.filter((h) => s.verdicts[h] === 'keep')
  const ready = cellsLeft === 0 && allVerdicts && !!s.mainHyp

  return (
    <div className="stack">
      <Todo
        steps={
          EN
            ? [
                <>
                  <b>Match cards:</b> for each card, go through the 4 hypotheses. If the card makes a hypothesis stronger choose <b>+</b> (supports), if it
                  makes it weaker choose <b>−</b> (rejects), if it says nothing about it choose <b>0</b>.
                </>,
                <>
                  <b>Conclude:</b> look at the totals row and choose for each hypothesis: Supported, Rejected, or Not enough evidence.
                </>,
                <>
                  <b>Settle</b> on one main hypothesis (it must be "Supported"), then move on to the recommendation.
                </>,
              ]
            : [
                <>
                  <b>Ghép thẻ:</b> với từng thẻ, xét lần lượt 4 giả thuyết. Thẻ làm giả thuyết mạnh lên thì chọn <b>+</b> (ủng hộ), làm yếu đi thì{' '}
                  <b>−</b> (bác bỏ), không nói gì về nó thì <b>0</b>.
                </>,
                <>
                  <b>Kết luận:</b> nhìn dòng tổng, chọn cho mỗi giả thuyết: Được ủng hộ, Bác bỏ, hoặc Chưa đủ bằng chứng.
                </>,
                <>
                  <b>Chốt</b> một giả thuyết chính (phải là giả thuyết "Được ủng hộ") rồi sang viết khuyến nghị.
                </>,
              ]
        }
      />
      <Win title={t('Cách đọc bảng (ví dụ ngoài tình huống)', 'How to read the table (an example outside the case)')}>
        {EN ? (
          <p className="small">
            Example hypothesis: <i>"The café sells slowly because it is hot."</i> The card <i>"In December it is cool and the café still sells as slowly as in June"</i>{' '}
            weakens it → <b>−</b>. The card <i>"The café just changed chef"</i> says nothing about the weather → <b>0</b>. A hypothesis is worth keeping when it has
            several <b>+</b> from different sources and no solid <b>−</b>. One good piece of weakening evidence is enough to doubt it.
          </p>
        ) : (
          <p className="small">
            Giả thuyết ví dụ: <i>"Quán bán chậm vì trời nóng."</i> Thẻ <i>"Tháng 12 trời mát, quán vẫn bán chậm như tháng 6"</i> làm giả thuyết
            yếu đi → <b>−</b>. Thẻ <i>"Quán mới đổi đầu bếp"</i> không nói gì về thời tiết → <b>0</b>. Một giả thuyết đáng giữ khi có nhiều{' '}
            <b>+</b> từ các nguồn khác nhau và không có <b>−</b> nào chắc chắn. Chỉ cần một bằng chứng tốt làm yếu đi là đủ để nghi ngờ.
          </p>
        )}
      </Win>
      <Win title={t('Giả thuyết đang xét', 'Hypotheses under review')}>
        <table className="grid compact">
          <tbody>
            {HYPS.map((h) => (
              <tr key={h.id}>
                <th className="nowrap">{h.id}</th>
                <td>
                  <b>{h.short}:</b> {h.long}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Win>
      <Win
        title={t('Bảng ghép thẻ bằng chứng × giả thuyết', 'Evidence cards × hypotheses')}
        right={<span data-testid="cells-left">{t(`Còn ${cellsLeft} ô`, `${cellsLeft} cells left`)}</span>}
      >
        {cards.length === 0 && <p className="muted">{t('Sổ tay chưa có thẻ nào.', 'Your notebook has no cards yet.')}</p>}
        <div className="table-wrap">
          <table className="grid matrix">
            <thead>
              <tr>
                <th>{t('Thẻ bằng chứng', 'Evidence card')}</th>
                {HYP_IDS.map((h) => (
                  <th key={h} className="center" title={HYPS.find((x) => x.id === h)?.long}>
                    {h}
                    <div className="muted small">{HYPS.find((x) => x.id === h)?.short}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cards.map((c) => (
                <tr key={c.id} data-testid={`mrow-${c.id}`}>
                  <td className="matrix-card">
                    <div className="card-src">{c.source}</div>
                    <div>{c.text}</div>
                    {HYP_IDS.some((h) => s.matrix[c.id]?.[h] === undefined) && (
                      <button type="button" className="linkbtn" data-testid={`fill-${c.id}`} onClick={() => fillRow(c.id)}>
                        {t('Ô còn trống = 0', 'Empty cells = 0')}
                      </button>
                    )}
                  </td>
                  {HYP_IDS.map((h) => {
                    const cur = s.matrix[c.id]?.[h]
                    return (
                      <td key={h} className="center">
                        <span className="seg" role="radiogroup" aria-label={`${c.text} ${t('với', 'vs')} ${h}`}>
                          {MARKS.map((m) => (
                            <button
                              key={m.v}
                              type="button"
                              className={`seg-b seg-${m.v === 1 ? 'p' : m.v === -1 ? 'n' : 'z'}${cur === m.v ? ' on' : ''}`}
                              aria-pressed={cur === m.v}
                              title={m.label}
                              aria-label={`${h}: ${m.label}`}
                              data-testid={`m-${c.id}-${h}-${m.v}`}
                              onClick={() => setMark(c.id, h, m.v)}
                            >
                              {m.sym}
                            </button>
                          ))}
                        </span>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th>{t('Tổng', 'Total')}</th>
                {HYP_IDS.map((h) => {
                  const t = tally(h)
                  return (
                    <th key={h} className="center nowrap" data-testid={`tally-${h}`}>
                      <span className="pos">+{t.p}</span> / <span className="neg">−{t.n}</span>
                    </th>
                  )
                })}
              </tr>
            </tfoot>
          </table>
        </div>
      </Win>
      <Win title={t('Kết luận từng giả thuyết', 'Verdict for each hypothesis')}>
        {cellsLeft > 0 && <p className="muted">{t('Điền hết bảng ghép thẻ trước khi kết luận.', 'Fill in the whole card table before concluding.')}</p>}
        <table className="grid compact verdicts">
          <tbody>
            {HYPS.map((h) => {
              const t = tally(h.id)
              return (
                <tr key={h.id}>
                  <th className="nowrap">
                    {h.id} <span className="muted small">(+{t.p} / −{t.n})</span>
                  </th>
                  <td>
                    {(['keep', 'reject', 'unsure'] as Verdict[]).map((v) => (
                      <Btn
                        key={v}
                        small
                        pressed={s.verdicts[h.id] === v}
                        disabled={cellsLeft > 0}
                        testId={`v-${h.id}-${v}`}
                        onClick={() => up((st) => ({ verdicts: { ...st.verdicts, [h.id]: v } }), `verdict:${h.id}:${v}`)}
                      >
                        {verdictLabel(v)}
                      </Btn>
                    ))}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <div className="mainhyp">
          <b>{t('Giả thuyết chính:', 'Main hypothesis:')}</b>{' '}
          {kept.length === 0 ? (
            <span className="muted">{t('Chưa có giả thuyết nào "Được ủng hộ".', 'No hypothesis is "Supported" yet.')}</span>
          ) : (
            kept.map((h) => (
              <Btn key={h} small pressed={s.mainHyp === h} testId={`main-${h}`} onClick={() => up({ mainHyp: h }, `main:${h}`)}>
                {h}: {HYPS.find((x) => x.id === h)?.short}
              </Btn>
            ))
          )}
        </div>
        <div className="actions">
          <Btn
            primary
            disabled={!ready}
            testId="hyp-next"
            onClick={() => {
              say(t('Giờ biến giả thuyết thành hành động. Mỗi tầng của khuyến nghị phải nối với bằng chứng.', 'Now turn the hypothesis into action. Every layer of the recommendation must link to evidence.'))
              go('rec')
            }}
          >
            {t('Chốt và sang khuyến nghị', 'Settle and go to recommendation')}
          </Btn>
        </div>
      </Win>
    </div>
  )
}

export function Rec({ s, up, go }: Ctx) {
  const cards = heldCards(s)
  const allLayers = LAYERS.every((L) => s.layers[L.id])
  const ready = allLayers && s.picks.length === EVIDENCE_PICKS
  const pick = (id: string) =>
    up((st) => {
      if (st.picks.includes(id)) return { picks: st.picks.filter((x) => x !== id) }
      if (st.picks.length >= EVIDENCE_PICKS) return {}
      return { picks: [...st.picks, id] }
    }, `pick:${id}`)
  const lbl = (id: (typeof LAYERS)[number]['id']) => LAYERS.find((L) => L.id === id)?.opts.find((o) => o.id === s.layers[id])?.label
  const main = HYPS.find((h) => h.id === s.mainHyp)

  return (
    <div className="stack">
      <Todo
        steps={[
          t(
            'Đi qua 8 tầng, mỗi tầng chọn một phương án. Các tầng phải khớp với nhau và với giả thuyết bạn đã chốt.',
            'Go through the 8 layers and pick one option in each. The layers must fit each other and the hypothesis you settled on.',
          ),
          t(`Chọn đúng ${EVIDENCE_PICKS} thẻ bằng chứng mạnh nhất để đỡ cho khuyến nghị.`, `Pick exactly ${EVIDENCE_PICKS} of your strongest evidence cards to back the recommendation.`),
          t('Đọc lại bản khuyến nghị ghép tự động, rồi bấm "Trình bày với khách".', 'Reread the auto-assembled recommendation, then click "Present to the client".'),
        ]}
        note={t(
          'Khuyến nghị được chấm theo từng tầng và theo độ nhất quán giữa các tầng, không chấm theo câu chữ.',
          'The recommendation is scored layer by layer and on how consistent the layers are, not on wording.',
        )}
      />
      {main && (
        <div className="callout">
          {t('Giả thuyết bạn chốt:', 'Your hypothesis:')} <b>{main.id}</b> {main.long}
        </div>
      )}
      <div className="layers">
        {LAYERS.map((L) => (
          <Win key={L.id} title={L.title}>
            <p className="muted small">{L.ask}</p>
            <div className="quiz-opts" role="radiogroup" aria-label={L.title}>
              {L.opts.map((o) => (
                <label key={o.id} className={`opt${s.layers[L.id] === o.id ? ' opt-on' : ''}`}>
                  <input
                    type="radio"
                    name={`layer-${L.id}`}
                    checked={s.layers[L.id] === o.id}
                    disabled={s.recLocked}
                    data-testid={`layer-${L.id}-${o.id}`}
                    onChange={() => up((st) => ({ layers: { ...st.layers, [L.id]: o.id } }), `layer:${L.id}:${o.id}`)}
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </Win>
        ))}
      </div>
      <Win title={t(`9. Bằng chứng kèm theo (chọn ${EVIDENCE_PICKS})`, `9. Supporting evidence (pick ${EVIDENCE_PICKS})`)} right={<span>{s.picks.length}/{EVIDENCE_PICKS}</span>}>
        <div className="quiz-opts">
          {cards.map((c) => (
            <label key={c.id} className={`opt${s.picks.includes(c.id) ? ' opt-on' : ''}`}>
              <input
                type="checkbox"
                checked={s.picks.includes(c.id)}
                disabled={s.recLocked || (!s.picks.includes(c.id) && s.picks.length >= EVIDENCE_PICKS)}
                data-testid={`pick-${c.id}`}
                onChange={() => pick(c.id)}
              />
              <span className="card-src inline">{c.source}:</span> {c.text}
            </label>
          ))}
        </div>
      </Win>
      <Win title={t('Bản khuyến nghị gửi khách (tự ghép từ lựa chọn của bạn)', 'Recommendation to the client (assembled from your choices)')}>
        <div className="memo" data-testid="memo">
          {EN ? (
            <p>
              <b>Proposal:</b> {lbl('product') ?? '…'}, targeting {lbl('target')?.toLowerCase() ?? '…'}, priced {lbl('price')?.toLowerCase() ?? '…'},
              sold via {lbl('channel')?.toLowerCase() ?? '…'}.
            </p>
          ) : (
            <p>
              <b>Đề xuất:</b> {lbl('product') ?? '…'}, nhắm vào {lbl('target')?.toLowerCase() ?? '…'}, giá{' '}
              {lbl('price')?.toLowerCase() ?? '…'}, bán qua {lbl('channel')?.toLowerCase() ?? '…'}.
            </p>
          )}
          <p>
            <b>{t('Thông điệp:', 'Message:')}</b> {lbl('message') ?? '…'}.
          </p>
          <p>
            <b>{t('Đo thành công bằng:', 'Success measured by:')}</b> {lbl('kpi') ?? '…'}. <b>{t('Triển khai:', 'Rollout:')}</b> {lbl('scale') ?? '…'}.
          </p>
          <p>
            <b>{t('Rủi ro cần lưu ý:', 'Risk to watch:')}</b> {lbl('risk') ?? '…'}.
          </p>
          <p>
            <b>{t('Căn cứ:', 'Evidence:')}</b>{' '}
            {s.picks.length ? s.picks.map((id) => cards.find((c) => c.id === id)?.text).join(' ') : '…'}
          </p>
        </div>
        <div className="actions">
          <Btn
            primary
            disabled={!ready}
            testId="rec-submit"
            onClick={() => {
              up({ recLocked: true }, 'rec:submit')
              go('result')
            }}
          >
            {t('Trình bày với khách', 'Present to the client')}
          </Btn>
          {s.recLocked && (
            <Btn testId="rec-edit" onClick={() => up({ recLocked: false }, 'rec:edit')}>
              {t('Sửa khuyến nghị', 'Edit recommendation')}
            </Btn>
          )}
          {!ready && <span className="muted">{t(`Chọn đủ 8 tầng và ${EVIDENCE_PICKS} bằng chứng.`, `Complete all 8 layers and ${EVIDENCE_PICKS} pieces of evidence.`)}</span>}
        </div>
      </Win>
    </div>
  )
}
