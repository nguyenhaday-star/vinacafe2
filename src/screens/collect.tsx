import { useState } from 'react'
import {
  BRIEF_ASK_LIMIT,
  BRIEF_FACTS,
  BRIEF_QS,
  CARDS,
  INTERVIEWS,
  INTERVIEW_THEMES,
  KIND_LABEL,
  METHODS,
  SOURCE_URL,
  START_BUDGET,
  type MethodId,
  type ReadQ,
} from '../content'
import { budgetLeft, fmt, metrics, readCard, readQsFor, rowsView } from '../game'
import { Btn, Meter, Modal, Win, Term } from '../ui'
import { CardView, Todo, type Ctx } from './common'
import { EN, t } from '../i18n'

// ---------------- Brief ----------------
export function Brief({ s, up, say, go }: Ctx) {
  const left = BRIEF_ASK_LIMIT - s.asked.length
  const ask = (id: string) => {
    if (s.asked.includes(id) || left <= 0) return
    up((st) => ({ asked: [...st.asked, id] }), `ask:${id}`)
    say(
      left === 2
        ? t('Câu trả lời đã thành thẻ bằng chứng trong Sổ tay. Em còn một câu.', 'The answer is now an evidence card in your Notebook. You have one question left.')
        : t('Hết lượt hỏi. Sang chọn phương pháp nghiên cứu.', 'No questions left. Move on to choosing research methods.'),
    )
  }
  return (
    <div className="stack">
      <Todo
        steps={[
          t('Đọc email và số liệu khách gửi.', 'Read the email and the figures the client sent.'),
          EN ? (
            <>
              Pick <b>2 of 3</b> questions to ask the client. Each answer becomes an <Term k="thẻ bằng chứng">evidence card</Term>. Once asked, it cannot be changed.
            </>
          ) : (
            <>
              Chọn <b>2 trong 3</b> câu để hỏi khách. Câu trả lời thành <Term k="thẻ bằng chứng" />. Đã hỏi thì không đổi được.
            </>
          ),
          t('Bấm "Sang chọn phương pháp".', 'Click "Go to methods".'),
        ]}
        note={t('Khách nói "chắc do khuyến mãi". Đó là giả định của khách, chưa phải sự thật.', 'The client says "it must be the promotions". That is their assumption, not a fact yet.')}
      />
      <Win title={t('Email: [Vinacafé] Số liệu 2017 và yêu cầu', 'Email: [Vinacafé] 2017 figures and request')} right={<span>{t('Ngày 1, 8:30', 'Day 1, 8:30')}</span>}>
        <div className="mail">
          <div className="mail-head">
            <div>
              <b>{t('Từ:', 'From:')}</b> {t('Chị Hạnh', 'Hạnh')} (<Term k="Research Manager" />)
            </div>
            <div>
              <b>{t('Gửi:', 'To:')}</b> {t('Trợ lý nghiên cứu', 'Research assistant')}
            </div>
          </div>
          <p>{t('Em ơi, khách là Vinacafé. Anh Đức bên Marketing vừa gửi số 2017:', 'Hi, our client is Vinacafé. Mr Đức from Marketing just sent the 2017 figures:')}</p>
          <div className="attach">
            <div className="attach-title">{t('Tệp đính kèm', 'Attachment')}: so_lieu_2017.txt</div>
            <ul>
              {BRIEF_FACTS.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <div className="src">
              {t('Nguồn:', 'Source:')}{' '}
              <a href={SOURCE_URL} target="_blank" rel="noreferrer">
                {t('The Leader, 4/2018', 'The Leader, Apr 2018')}
              </a>
            </div>
          </div>
          <p className="quote">
            {t(
              'Anh Đức: "Chúng tôi nghĩ chắc do khuyến mãi chưa đủ mạnh. Giúp chúng tôi xem nên đầu tư vào đâu trước cuối quý."',
              'Mr Đức: "We think our promotions are probably not strong enough. Help us decide where to invest before quarter end."',
            )}
          </p>
        </div>
      </Win>
      <Win
        title={t('Cuộc gọi 10 phút với khách', '10-minute call with the client')}
        right={<span data-testid="asks-left">{t(`Còn ${left} lượt hỏi`, `${left} questions left`)}</span>}
      >
        <div className="qlist">
          {BRIEF_QS.map((q) => {
            const asked = s.asked.includes(q.id)
            return (
              <div key={q.id} className={`qrow${asked ? ' qrow-asked' : ''}`}>
                <Btn small testId={`ask-${q.id}`} disabled={asked || left <= 0} onClick={() => ask(q.id)}>
                  {asked ? t('Đã hỏi', 'Asked') : t('Hỏi', 'Ask')}
                </Btn>
                <div>
                  <div>{q.q}</div>
                  {asked && <div className="answer">
                      {t('Anh Đức', 'Mr Đức')}: "{q.a}"
                    </div>}
                </div>
              </div>
            )
          })}
        </div>
        <div className="actions">
          <Btn primary testId="brief-next" disabled={left > 0} onClick={() => go('plan')}>
            {t('Sang chọn phương pháp', 'Go to methods')}
          </Btn>
          {left > 0 && <span className="muted">{t('Hỏi đủ 2 câu để đi tiếp.', 'Ask 2 questions to continue.')}</span>}
        </div>
      </Win>
    </div>
  )
}

// ---------------- Kế hoạch nghiên cứu ----------------
export function Plan({ s, up, say, go }: Ctx) {
  const left = budgetLeft(s)
  const toggle = (id: MethodId) => {
    if (s.methodsLocked) return
    up((st) => ({ methods: st.methods.includes(id) ? st.methods.filter((x) => x !== id) : [...st.methods, id] }), `method:${id}`)
  }
  const lock = () => {
    up({ methodsLocked: true }, `plan-lock:${s.methods.join('+')}`)
    say(t('Đã giao việc cho field team. Kết quả về rồi, em đọc kỹ từng báo cáo nhé.', 'The work went to the field team. Results are in; read each report carefully.'))
    go(s.methods.includes('survey') ? 'clean' : 'read')
  }
  return (
    <div className="stack">
      <Todo
        steps={[
          EN ? (
            <>
              Choose <b>exactly 2 methods</b>. The {START_BUDGET}-point budget only covers 2.
            </>
          ) : (
            <>
              Chọn <b>đúng 2 phương pháp</b>. Ngân sách {START_BUDGET} điểm chỉ đủ cho 2.
            </>
          ),
          t(
            'Mỗi phương pháp cho một loại bằng chứng khác nhau. Định lượng cho "bao nhiêu", định tính cho "vì sao".',
            'Each method gives a different kind of evidence. Quantitative gives "how many", qualitative gives "why".',
          ),
          t('Bấm "Chốt kế hoạch". Sau khi chốt, muốn đổi phải làm lại từ bước này.', 'Click "Lock the plan". After locking, changing it means redoing from this step.'),
        ]}
        note={
          EN ? (
            <>Leftover points are used when cleaning: each time you ask the <Term k="field team" /> to re-check a row costs 5 points.</>
          ) : (
            <>Điểm còn dư dùng ở bước làm sạch: mỗi lần nhờ <Term k="field team" /> kiểm tra lại một dòng tốn 5 điểm.</>
          )
        }
      />
      <Win title={t('Kế hoạch nghiên cứu', 'Research plan')} right={<span>{t('Ngân sách còn', 'Budget left')} {left}/{START_BUDGET}</span>}>
        <div className="budget-line">
          <Meter value={Math.max(0, left)} max={START_BUDGET} color={left < 0 ? 'red' : 'gold'} />
        </div>
        <div className="methods">
          {METHODS.map((m) => {
            const on = s.methods.includes(m.id)
            const cant = !on && (left < m.cost || s.methods.length >= 2)
            return (
              <button
                key={m.id}
                type="button"
                className={`method-card${on ? ' on' : ''}`}
                disabled={s.methodsLocked || cant}
                aria-pressed={on}
                data-testid={`method-${m.id}`}
                onClick={() => toggle(m.id)}
              >
                <span className="method-top">
                  <b>{m.name}</b>
                  <span className="method-cost">
                    {m.cost} {t('điểm', 'pts')}
                  </span>
                </span>
                <span className={`tag ${m.kind === 'Định lượng' ? 'tag-q' : 'tag-ql'}`}><Term k={m.kind}>{KIND_LABEL[m.kind]}</Term></span>
                <span className="method-gives">{m.gives}</span>
                <span className="muted small">{m.desc}</span>
                <span className="muted small">
                  {t('Bạn sẽ đọc', 'You will read')}: {m.read}
                </span>
              </button>
            )
          })}
        </div>
        <div className="actions">
          {s.methodsLocked ? (
            <Btn primary testId="plan-next" onClick={() => go(s.methods.includes('survey') ? 'clean' : 'read')}>
              {t('Tiếp tục', 'Continue')}
            </Btn>
          ) : (
            <Btn primary testId="plan-lock" disabled={s.methods.length !== 2} onClick={lock}>
              {t('Chốt kế hoạch', 'Lock the plan')}
            </Btn>
          )}
          {!s.methodsLocked && s.methods.length !== 2 && (
            <span className="muted">{t(`Chọn ${2 - s.methods.length} phương pháp nữa.`, `Choose ${2 - s.methods.length} more method(s).`)}</span>
          )}
        </div>
      </Win>
    </div>
  )
}

// ---------------- Báo cáo ----------------
function Bars({ rows, max, caption }: { rows: [string, number, string][]; max: number; caption: string }) {
  return (
    <div className="barchart" role="img" aria-label={caption}>
      {rows.map(([label, v, shown]) => (
        <div key={label} className="bar-row bar-row-wide">
          <span className="bar-label">{label}</span>
          <span className="bar-track">
            <span className="bar" style={{ width: `${Math.max(1, (v / max) * 100)}%` }} />
          </span>
          <span className="bar-val">{shown}</span>
        </div>
      ))}
      <div className="muted small">{caption}</div>
    </div>
  )
}

function MethodInfo({ who, how }: { who: string; how: string }) {
  return (
    <table className="kv compact method">
      <tbody>
        <tr>
          <th>{t('Đối tượng', 'Who')}</th>
          <td>{who}</td>
        </tr>
        <tr>
          <th>{t('Cách làm', 'How')}</th>
          <td>{how}</td>
        </tr>
      </tbody>
    </table>
  )
}

function SalesReport() {
  return (
    <>
      <MethodInfo
        who={t('Dữ liệu bán lẻ nội bộ toàn quốc, 2016-2017', 'Internal nationwide retail data, 2016-2017')}
        how={t('Doanh số theo nhóm tuổi người mua (thẻ thành viên) và chi khuyến mãi theo quý.', 'Sales by buyer age group (loyalty cards) and promotion spend by quarter.')}
      />
      <div className="table-wrap">
        <table className="grid compact">
          <caption>{t('Bảng 1. Chỉ số doanh số cà phê hòa tan theo nhóm tuổi (2016 = 100)', 'Table 1. Instant coffee sales index by age group (2016 = 100)')}</caption>
          <thead>
            <tr>
              <th>{t('Nhóm tuổi', 'Age group')}</th>
              <th className="num">2016</th>
              <th className="num">2017</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['18-24', 78],
              ['25-29', 84],
              ['30-39', 93],
              [t('40 trở lên', '40 and over'), 97],
            ].map(([g, v]) => (
              <tr key={g}>
                <td>{g}</td>
                <td className="num">100</td>
                <td className="num">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Bars
        caption={t('Bảng 2. Chi khuyến mãi theo quý năm 2017 (tỷ đồng)', 'Table 2. Promotion spend by quarter in 2017 (billion VND)')}
        max={40}
        rows={[
          ['Q1', 18, '18'],
          ['Q2', 24, '24'],
          ['Q3', 31, '31'],
          ['Q4', 38, '38'],
        ]}
      />
      <Bars
        caption={t('Bảng 3. Chỉ số doanh số cà phê hòa tan theo quý năm 2017 (Q1 = 100)', 'Table 3. Instant coffee sales index by quarter in 2017 (Q1 = 100)')}
        max={100}
        rows={[
          ['Q1', 100, '100'],
          ['Q2', 98, '98'],
          ['Q3', 96, '96'],
          ['Q4', 93, '93'],
        ]}
      />
      <p className="muted small">{t('Số liệu giả lập.', 'Simulated data.')}</p>
    </>
  )
}

function InterviewReport() {
  const [tick, setTick] = useState<Record<string, boolean>>({})
  const count = (t: string) => INTERVIEWS.filter((p) => tick[`${p.id}:${t}`]).length
  return (
    <>
      <MethodInfo
        who={t('8 người 18-25 tuổi, ai cũng từng uống cà phê hòa tan', '8 people aged 18-25, all of whom have drunk instant coffee')}
        how={t(
          'Phỏng vấn 1-1, 45 phút. Dưới đây là bản tóm tắt lời từng người. Đọc và tự đếm, không có bảng đếm sẵn.',
          '1-on-1 interviews, 45 minutes. Below are summaries of what each person said. Read and count yourself; there is no ready-made tally.',
        )}
      />
      <div className="transcripts">
        {INTERVIEWS.map((p) => (
          <div key={p.id} className="transcript" data-testid={`tr-${p.id}`}>
            <div className="transcript-head">
              <b>{p.id}</b> <span className="muted">{p.who}</span>
            </div>
            <p>"{p.quote}"</p>
          </div>
        ))}
      </div>
      <details className="tally">
        <summary>
          {EN ? (
            <>Theme counter (optional, like the <Term k="mã hóa" /> sheet at an agency)</>
          ) : (
            <>Công cụ đếm chủ đề (không bắt buộc, giống bảng <Term k="mã hóa" /> ở agency)</>
          )}
        </summary>
        <div className="table-wrap">
          <table className="grid compact">
            <thead>
              <tr>
                <th>{t('Người', 'Person')}</th>
                {INTERVIEW_THEMES.map((t) => (
                  <th key={t.id}>{t.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {INTERVIEWS.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  {INTERVIEW_THEMES.map((t) => (
                    <td key={t.id} className="center">
                      <input
                        type="checkbox"
                        aria-label={`${p.id} ${EN ? 'mentions' : 'nhắc tới'} ${t.label}`}
                        checked={!!tick[`${p.id}:${t.id}`]}
                        onChange={(e) => setTick((o) => ({ ...o, [`${p.id}:${t.id}`]: e.target.checked }))}
                      />
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th>{t('Tổng', 'Total')}</th>
                {INTERVIEW_THEMES.map((t) => (
                  <th key={t.id} className="center">
                    {count(t.id)}/8
                  </th>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </details>
      <p className="muted small">
        {t(
          '8 người là mẫu nhỏ: cho biết "vì sao", chưa cho biết "bao nhiêu phần trăm". Số liệu giả lập.',
          '8 people is a small sample: it tells you "why", not "what percentage". Simulated data.',
        )}
      </p>
    </>
  )
}

function ObserveReport() {
  return (
    <>
      <MethodInfo
        who={t('Khách dưới 30 tuổi mua đồ uống tại 3 cửa hàng tiện lợi gần trường đại học', 'Under-30 customers buying drinks at 3 convenience stores near a university')}
        how={t(
          '2 buổi tối 18h-21h. Không hỏi chuyện, chỉ đếm khách cầm gì và ghi sơ đồ kệ, bảng giá.',
          '2 evenings, 6-9pm. No talking to customers, just counting what they pick up and noting the shelf layout and prices.',
        )}
      />
      <div className="table-wrap">
        <table className="grid compact">
          <caption>{t('Phiếu đếm: khách dưới 30 tuổi lấy gì (số lượt)', 'Tally sheet: what under-30 customers took (purchases)')}</caption>
          <thead>
            <tr>
              <th>{t('Loại đồ uống', 'Drink type')}</th>
              <th className="num">{t('Cửa hàng 1', 'Store 1')}</th>
              <th className="num">{t('Cửa hàng 2', 'Store 2')}</th>
              <th className="num">{t('Cửa hàng 3', 'Store 3')}</th>
            </tr>
          </thead>
          <tbody>
            {[
              [t('Nước tăng lực lon lạnh', 'Cold canned energy drink'), 17, 15, 14],
              [t('Trà, nước ngọt lon', 'Canned tea, soft drinks'), 12, 14, 13],
              [t('Cà phê lon/chai lạnh', 'Cold canned/bottled coffee'), 8, 6, 7],
              [t('Khác', 'Other'), 3, 4, 3],
              [t('Cà phê gói hòa tan', 'Instant coffee sachets'), 2, 1, 1],
            ].map(([n, a, b, c]) => (
              <tr key={n as string}>
                <td>{n}</td>
                <td className="num">{a}</td>
                <td className="num">{b}</td>
                <td className="num">{c}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">{t('Tổng cộng 120 lượt mua. Tự tính phần trăm.', '120 purchases in total. Work out the percentages yourself.')}</p>
      <div className="shelfmap" aria-label={t('Sơ đồ kệ cửa hàng', 'Store shelf map')}>
        <div className="shelf-title">{t('Sơ đồ kệ (giống nhau ở cả 3 cửa hàng)', 'Shelf map (the same in all 3 stores)')}</div>
        <div className="shelf-grid">
          <div className="shelf shelf-door">{t('Cửa ra vào', 'Entrance')}</div>
          <div className="shelf shelf-cold">
            {t('Tủ mát cạnh quầy: tăng lực, trà lon, cà phê lon', 'Fridge by the till: energy drinks, canned tea, canned coffee')}
          </div>
          <div className="shelf shelf-cashier">{t('Quầy thu ngân', 'Till')}</div>
          <div className="shelf">{t('Kệ bánh kẹo', 'Snacks shelf')}</div>
          <div className="shelf">{t('Kệ mì gói', 'Instant noodles shelf')}</div>
          <div className="shelf shelf-dry">{t('Kệ khô cuối cửa hàng: cà phê gói, trà túi lọc', 'Dry shelf at the back: coffee sachets, tea bags')}</div>
        </div>
      </div>
      <table className="grid compact price-board">
        <caption>{t('Bảng giá ghi trên kệ', 'Shelf price board')}</caption>
        <tbody>
          <tr>
            <td>{t('Cà phê hòa tan, 1 gói', 'Instant coffee, 1 sachet')}</td>
            <td className="num">{t('3.500đ', '3,500 VND')}</td>
          </tr>
          <tr>
            <td>{t('Nước tăng lực, 1 lon', 'Energy drink, 1 can')}</td>
            <td className="num">{t('10.000đ', '10,000 VND')}</td>
          </tr>
          <tr>
            <td>{t('Cà phê lon lạnh', 'Cold canned coffee')}</td>
            <td className="num">{t('12.000đ', '12,000 VND')}</td>
          </tr>
        </tbody>
      </table>
      <p className="muted small">
        {t('Quan sát cho biết người ta làm gì, không cho biết họ nghĩ gì. Số liệu giả lập.', 'Observation shows what people do, not what they think. Simulated data.')}
      </p>
    </>
  )
}

function SurveyReport({ s }: { s: Ctx['s'] }) {
  const m = metrics(rowsView(s))
  return (
    <>
      <MethodInfo
        who={t('300 người 18-60 tuổi, mẫu online', '300 people aged 18-60, online sample')}
        how={t('Bảng hỏi 12 câu. Bảng dưới tính trên toàn mẫu sau khi áp quy tắc làm sạch của bạn.', '12-question questionnaire. The table below is computed on the full sample after applying your cleaning rules.')}
      />
      <div className="table-wrap">
        <table className="grid compact">
          <caption>{t('Kết quả theo nhóm tuổi', 'Results by age group')}</caption>
          <thead>
            <tr>
              <th>{t('Chỉ số', 'Measure')}</th>
              <th className="num">18-25</th>
              <th className="num">26-34</th>
              <th className="num">35+</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{t('Nhận ra logo và tên Vinacafé (%)', 'Recognise the Vinacafé logo and name (%)')}</td>
              <td className="num">92</td>
              <td className="num">95</td>
              <td className="num">98</td>
            </tr>
            <tr>
              <td>{t('Đã uống cà phê hòa tan trong tháng qua (%)', 'Drank instant coffee in the past month (%)')}</td>
              <td className="num">29</td>
              <td className="num">47</td>
              <td className="num">71</td>
            </tr>
            <tr>
              <td>{t('Đánh giá giá cả (1 = rất đắt, 5 = rất hợp lý)', 'Price rating (1 = very expensive, 5 = very reasonable)')}</td>
              <td className="num">{fmt(3.3)}</td>
              <td className="num">{fmt(3.4)}</td>
              <td className="num">{fmt(3.5)}</td>
            </tr>
            <tr>
              <td>{t('"Cà phê hòa tan là đồ của người lớn" (1-5, đồng ý)', '"Instant coffee is for older people" (1-5, agree)')}</td>
              <td className="num">{fmt(4.4)}</td>
              <td className="num">{fmt(3.6)}</td>
              <td className="num">{fmt(2.9)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <table className="grid compact">
        <caption>{t('Bảng tính nhanh từ 10 dòng bạn đã làm sạch', 'Quick calc from the 10 rows you cleaned')}</caption>
        <tbody>
          <tr>
            <td>{t('Số dòng đang dùng', 'Rows in use')}</td>
            <td className="num">{m.n}/10</td>
          </tr>
          <tr>
            <td>{t('Muốn mua lại, nhóm 18-25 (1-5)', 'Intent to rebuy, ages 18-25 (1-5)')}</td>
            <td className="num" data-testid="rebuy-young">
              {fmt(m.rebuyYoung)}
            </td>
          </tr>
        </tbody>
      </table>
      <p className="muted small">{t('Số liệu giả lập.', 'Simulated data.')}</p>
    </>
  )
}

const TAB: Record<MethodId, string> = t<Record<MethodId, string>>(
  { sales: 'Số bán hàng', interview: 'Phỏng vấn', survey: 'Khảo sát', observe: 'Quan sát' },
  { sales: 'Sales data', interview: 'Interviews', survey: 'Survey', observe: 'Observation' },
)

function ReadQBox({ s, up, q }: Pick<Ctx, 's' | 'up'> & { q: ReadQ }) {
  const done = s.reads[q.id]
  const [pick, setPick] = useState<number | undefined>(undefined)
  return (
    <div className={`readq${done !== undefined ? ' readq-done' : ''}`} data-testid={`readq-${q.id}`}>
      <div className="quiz-q">{q.q}</div>
      {done !== undefined ? (
        <CardView c={CARDS[readCard(s, q, done)]} testId={`card-${q.id}`}>
          <div className="muted small">{t('Đã ghi vào sổ tay.', 'Saved to your notebook.')}</div>
        </CardView>
      ) : (
        <>
          <div className="quiz-opts" role="radiogroup" aria-label={q.q}>
            {q.options.map((o, i) => (
              <label key={i} className={`opt${pick === i ? ' opt-on' : ''}`}>
                <input type="radio" name={`rq-${q.id}`} checked={pick === i} onChange={() => setPick(i)} data-testid={`rq-${q.id}-${i}`} />
                {o.label}
              </label>
            ))}
          </div>
          <Btn small primary disabled={pick === undefined} testId={`rq-${q.id}-save`} onClick={() => up((st) => ({ reads: { ...st.reads, [q.id]: pick as number } }), `read:${q.id}:${pick}`)}>
            {t('Ghi thẻ vào sổ tay', 'Save card to notebook')}
          </Btn>
        </>
      )}
    </div>
  )
}

export function Read({ s, up, say, go }: Ctx) {
  const [tab, setTab] = useState<MethodId | ''>('')
  const [ai, setAi] = useState<'closed' | 'open' | 'checked'>('closed')
  const cur = (tab && s.methods.includes(tab) ? tab : s.methods[0]) as MethodId
  const qs = readQsFor(s)
  const left = qs.filter((q) => s.reads[q.id] === undefined).length
  const surveyBlocked = cur === 'survey' && !s.cleanLocked
  const finish = () => {
    if (s.ai === 'none') setAi('open')
    else go('hyp')
  }
  return (
    <div className="stack">
      <Todo
        steps={[
          t('Mở từng báo cáo (2 tab), đọc bảng số hoặc lời người được phỏng vấn.', 'Open each report (2 tabs) and read the tables or what interviewees said.'),
          t(
            'Trả lời câu hỏi dưới mỗi báo cáo. Câu trả lời của bạn được ghi thành thẻ bằng chứng. Đọc sai thì thẻ ghi sai.',
            'Answer the questions under each report. Your answer is saved as an evidence card. Misread it and the card is wrong.',
          ),
          t('Ghi đủ thẻ thì bấm "Sang phân tích".', 'When all cards are saved, click "Go to analysis".'),
        ]}
        note={t(
          'Không có đáp án hiện ngay. Bạn sẽ biết thẻ nào đọc sai ở trang kết quả, giống như khi senior soát báo cáo.',
          'No answers are shown right away. You will find out which cards were misread on the results page, just like when a senior reviews your report.',
        )}
      />
      <Win title={t('Báo cáo nghiên cứu', 'Research reports')} right={<span data-testid="reads-left">{t(`Còn ${left} câu`, `${left} left`)}</span>}>
        <div className="tabs" role="tablist">
          {s.methods.map((id) => {
            const n = qs.filter((q) => q.method === id && s.reads[q.id] === undefined).length
            return (
              <Btn key={id} small pressed={cur === id} testId={`tab-${id}`} onClick={() => setTab(id)}>
                {TAB[id]} {n ? `(${n})` : '✓'}
              </Btn>
            )
          })}
        </div>
        <div className="tab-body" data-testid={`doc-${cur}`}>
          {surveyBlocked ? (
            <div className="alert">
              {t('File khảo sát chưa được làm sạch. Làm sạch trước rồi mới đọc kết quả.', 'The survey file has not been cleaned yet. Clean it before reading the results.')}
              <div className="actions">
                <Btn primary testId="go-clean" onClick={() => go('clean')}>
                  {t('Mở file thô', 'Open the raw file')}
                </Btn>
              </div>
            </div>
          ) : (
            <>
              {cur === 'sales' && <SalesReport />}
              {cur === 'interview' && <InterviewReport />}
              {cur === 'observe' && <ObserveReport />}
              {cur === 'survey' && <SurveyReport s={s} />}
              <h3 className="readq-title">{t('Câu hỏi đọc báo cáo', 'Report questions')}</h3>
              {qs
                .filter((q) => q.method === cur)
                .map((q) => (
                  <ReadQBox key={q.id} s={s} up={up} q={q} />
                ))}
            </>
          )}
        </div>
        <div className="actions">
          <Btn primary testId="read-next" disabled={left > 0} onClick={finish}>
            {t('Sang phân tích', 'Go to analysis')}
          </Btn>
          {left > 0 && (
            <span className="muted">{t(`Còn ${left} câu chưa ghi thẻ (xem cả tab còn lại).`, `${left} questions without a card yet (check the other tab too).`)}</span>
          )}
        </div>
      </Win>

      {ai !== 'closed' && (
        <Modal title={t('Trợ lý AI (công cụ nội bộ, bản thử)', 'AI assistant (internal tool, beta)')}>
          <p className="ai-msg">
            {EN ? (
              <>
                "I have read your reports. Quick summary: <b>about 62% of under-25s still want to buy again; the main problem is promotions</b>."
              </>
            ) : (
              <>
                "Mình đã đọc các báo cáo của bạn. Tóm tắt nhanh: <b>khoảng 62% người dưới 25 tuổi vẫn muốn mua lại; vấn đề chính là khuyến mãi</b>."
              </>
            )}
          </p>
          {ai === 'checked' ? (
            <>
              <p>
                {EN ? (
                  <>
                    You reopen the reports: no table produces 62%. The AI assistant <b>made up the number</b> and concluded exactly what the client assumed.
                  </>
                ) : (
                  <>
                    Bạn mở lại các báo cáo: không có bảng nào ra con số 62%. Trợ lý AI đã <b>bịa số</b> và kết luận theo đúng giả định của khách.
                  </>
                )}
              </p>
              <p className="muted small">
                {t(
                  'Ở agency, không đưa dữ liệu thô của khách lên AI công cộng, và luôn kiểm tra lại mọi con số AI đưa ra.',
                  'At an agency, never put raw client data into public AI tools, and always check every number an AI gives you.',
                )}
              </p>
              <div className="actions">
                <Btn
                  primary
                  testId="ai-close"
                  onClick={() => {
                    setAi('closed')
                    go('hyp')
                  }}
                >
                  {t('Sang phân tích', 'Go to analysis')}
                </Btn>
              </div>
            </>
          ) : (
            <div className="actions">
              <Btn
                testId="ai-check"
                onClick={() => {
                  setAi('checked')
                  up({ ai: 'checked' }, 'ai:checked')
                }}
              >
                {t('Đối chiếu với báo cáo', 'Check against the reports')}
              </Btn>
              <Btn
                testId="ai-use"
                onClick={() => {
                  setAi('closed')
                  up({ ai: 'used' }, 'ai:used')
                  say(t('Thẻ của AI đã vào sổ tay. Chị chưa thấy em kiểm tra số này.', 'The AI card is in your notebook. I did not see you check that number.'))
                  go('hyp')
                }}
              >
                {t('Ghi vào sổ tay', 'Add to notebook')}
              </Btn>
              <Btn
                testId="ai-ignore"
                onClick={() => {
                  setAi('closed')
                  up({ ai: 'ignored' }, 'ai:ignored')
                  go('hyp')
                }}
              >
                {t('Bỏ qua', 'Ignore')}
              </Btn>
            </div>
          )}
        </Modal>
      )}
    </div>
  )
}
