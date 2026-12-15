import { useState } from 'react'
import { CAREER, FEEDBACK_PARTS, FEEDBACK_RATINGS, KNOWLEDGE_QS, QUIZ, SOURCE_URL } from '../content'
import { quizPayload, quizScore, STAGES } from '../game'
import { Btn, Win, Term } from '../ui'
import { Scale5, Todo, type Ctx } from './common'
import { EN, t } from '../i18n'

// ---------------- Giới thiệu ----------------
export function Intro({ s, up, go }: Ctx) {
  return (
    <div className="stack">
      <Todo
        steps={[
          t('Đọc nhanh bạn sẽ làm gì trong 15-20 phút tới.', 'Skim what you will do in the next 15-20 minutes.'),
          t('Ghi lại mã phiên nếu muốn (không bắt buộc).', 'Note down your session code if you like (optional).'),
          t('Tích ô đồng ý rồi bấm "Bắt đầu".', 'Tick the consent box, then click "Start".'),
        ]}
      />
      <Win title={t('Insight Lab: một ngày làm trợ lý nghiên cứu thị trường', 'Insight Lab: a day as a market research assistant')}>
        {EN ? (
          <p>
            You play a <b>research assistant</b> at an <Term k="agency" />. The client is <b>Vinacafé Biên Hòa</b> in 2017: coffee revenue fell by
            more than 400 billion VND (
            <a href={SOURCE_URL} target="_blank" rel="noreferrer">
              The Leader, Apr 2018
            </a>
            ). The client thinks weak promotions are to blame. Your job: find the real reason, backed by data, and recommend a way forward.
          </p>
        ) : (
          <p>
            Bạn vào vai <b>trợ lý nghiên cứu</b> ở một <Term k="agency" />. Khách hàng là <b>Vinacafé Biên Hòa</b>, năm 2017: doanh
            thu cà phê giảm hơn 400 tỷ đồng (
            <a href={SOURCE_URL} target="_blank" rel="noreferrer">
              The Leader, 4/2018
            </a>
            ). Khách nghĩ lý do là khuyến mãi yếu. Việc của bạn: tìm lý do thật, có số liệu, và đề xuất hướng đi.
          </p>
        )}
        <table className="grid compact stages-table">
          <thead>
            <tr>
              <th>{t('Chặng', 'Stage')}</th>
              <th>{t('Bạn làm gì', 'What you do')}</th>
            </tr>
          </thead>
          <tbody>
            {(EN
              ? [
                  'Take a 5-question starting test (not counted in the game score).',
                  <>Get the <Term k="brief" />, choose 2 research methods, read the reports and write your own <Term k="thẻ bằng chứng" />.</>,
                  <>Match each card against each <Term k="giả thuyết" />: supports or rejects, then settle on a hypothesis.</>,
                  'Build an 8-layer recommendation: who, what, price, where, message, metric, rollout, risk.',
                  'See your detailed scorecard and the real story, take the final test, give feedback on the site.',
                ]
              : [
                  'Làm bài kiểm tra đầu vào 5 câu (không tính vào điểm game).',
                  <>Nhận <Term k="brief" />, chọn 2 phương pháp nghiên cứu, đọc báo cáo và tự ghi <Term k="thẻ bằng chứng" />.</>,
                  <>Ghép từng thẻ với từng <Term k="giả thuyết" />: ủng hộ hay bác bỏ, rồi chốt giả thuyết.</>,
                  'Ghép khuyến nghị 8 tầng: ai, làm gì, giá, ở đâu, nói gì, đo bằng gì, triển khai, rủi ro.',
                  'Xem bảng điểm chi tiết và chuyện thật ngoài đời, làm bài kiểm tra cuối, góp ý cho trang web.',
                ]
            ).map((row, i) => (
              <tr key={i}>
                <td className="nowrap">
                  {STAGES[i].n}. {STAGES[i].label}
                </td>
                <td>{row}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Win>
      <Win title={t('Phiên của bạn và quyền riêng tư', 'Your session and privacy')}>
        <div className="session-box">
          <span className="muted">{t('Mã phiên', 'Session code')}</span>
          <span className="session-code" data-testid="session-code">
            {s.code}
          </span>
          {s.test && <span className="tag tag-bad">{t('CHẾ ĐỘ TEST', 'TEST MODE')}</span>}
        </div>
        <ul className="plain">
          <li>{t('Không hỏi tên, email hay số điện thoại.', 'We never ask for your name, email or phone number.')}</li>
          <li>
            {t(
              'Bài kiểm tra đầu, bài kiểm tra cuối, lựa chọn trong game và góp ý được gắn với cùng mã phiên này, để so sánh trước và sau.',
              'The starting test, final test, in-game choices and feedback are linked to this same session code, to compare before and after.',
            )}
          </li>
          <li>{t('Nhóm nghiên cứu chỉ xem bảng tổng hợp theo mã phiên, không biết ai đã trả lời.', 'The research team only sees a summary by session code and does not know who answered.')}</li>
        </ul>
        <label className="consent">
          <input
            type="checkbox"
            checked={s.consent}
            data-testid="consent"
            onChange={(e) => up({ consent: e.target.checked }, `consent:${e.target.checked}`)}
          />
          {t('Mình đồng ý cho nhóm dùng câu trả lời ẩn danh để đánh giá trang web.', 'I agree that the team may use my anonymous answers to evaluate the website.')}
        </label>
        <p className="muted small">{t('Không đồng ý vẫn chơi được, nhưng kết quả sẽ không được gửi đi.', 'You can still play without agreeing, but your results will not be sent.')}</p>
        <div className="actions">
          <Btn primary testId="start" onClick={() => go('pre')}>
            {t('Bắt đầu', 'Start')}
          </Btn>
        </div>
      </Win>
    </div>
  )
}

// ---------------- Kiểm tra đầu vào / cuối ----------------
export function Quiz({ s, up, go, send, which }: Ctx & { which: 'pre' | 'post' }) {
  const ans = s[which]
  const done = QUIZ.every((q) => ans[q.id] !== undefined)
  const locked = which === 'pre' ? s.preDone : s.postDone
  const left = QUIZ.filter((q) => ans[q.id] === undefined).length

  if (locked) {
    if (which === 'pre')
      return (
        <Win title={t('Kiểm tra đầu vào', 'Starting test')}>
          <p>{t('Bạn đã nộp bài kiểm tra đầu vào. Bài này không sửa lại được để so sánh công bằng với bài cuối.', 'You have submitted the starting test. It cannot be changed, so the comparison with the final test stays fair.')}</p>
          <div className="actions">
            <Btn primary testId="pre-continue" onClick={() => go('brief')}>
              {t('Tiếp tục', 'Continue')}
            </Btn>
          </div>
        </Win>
      )
    return <QuizCompare s={s} go={go} />
  }

  return (
    <div className="stack">
      <Todo
        steps={
          which === 'pre'
            ? t(
                ['Trả lời 5 câu theo hiểu biết hiện tại. Không biết thì chọn câu bạn thấy hợp lý nhất.', 'Bấm "Nộp bài". Bài không tính vào điểm game.'],
                ['Answer 5 questions with what you know now. If unsure, pick the answer that seems most reasonable.', 'Click "Submit". It does not count toward the game score.'],
              )
            : t(
                ['Trả lời lại 5 câu giống lúc đầu, theo những gì bạn hiểu bây giờ.', 'Bấm "Nộp bài" để xem bạn tiến bộ ở câu nào.'],
                ['Answer the same 5 questions again, with what you understand now.', 'Click "Submit" to see where you improved.'],
              )
        }
      />
      <Win
        title={which === 'pre' ? t('Kiểm tra đầu vào (khoảng 3 phút)', 'Starting test (about 3 minutes)') : t('Kiểm tra cuối', 'Final test')}
        right={<span>{t(`Còn ${left} câu`, `${left} left`)}</span>}
      >
        <ol className="quiz">
          {QUIZ.map((q) => (
            <li key={q.id}>
              <div className="quiz-topic">{q.topic}</div>
              <div className="quiz-q">{q.q}</div>
              {q.table && (
                <div className="table-wrap">
                  <table className="grid compact">
                    <thead>
                      <tr>
                        {q.table.head.map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {q.table.rows.map((r, i) => (
                        <tr key={i}>
                          {r.map((c, j) => (
                            <td key={j} className={typeof c === 'number' ? 'num' : ''}>
                              {c}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className={`quiz-opts${q.correct === undefined ? ' quiz-opts-row' : ''}`} role="radiogroup" aria-label={q.q}>
                {q.options.map((o, i) => (
                  <label key={i} className={`opt${ans[q.id] === i ? ' opt-on' : ''}`}>
                    <input
                      type="radio"
                      name={`${which}-${q.id}`}
                      checked={ans[q.id] === i}
                      onChange={() => up((st) => ({ [which]: { ...st[which], [q.id]: i } }))}
                      data-testid={`${which}-${q.id}-${i}`}
                    />
                    {q.correct !== undefined && <b className="opt-letter">{'ABCD'[i]}.</b>} {o}
                  </label>
                ))}
              </div>
            </li>
          ))}
        </ol>
        <div className="actions">
          <Btn
            primary
            disabled={!done}
            testId={`${which}-submit`}
            onClick={() => {
              up(which === 'pre' ? { preDone: true } : { postDone: true }, `${which}:submit`)
              send(which, quizPayload(ans))
              if (which === 'pre') go('brief')
            }}
          >
            {t('Nộp bài', 'Submit')}
          </Btn>
          {!done && <span className="muted">{t(`Trả lời đủ ${QUIZ.length} câu để nộp.`, `Answer all ${QUIZ.length} questions to submit.`)}</span>}
        </div>
      </Win>
    </div>
  )
}

function QuizCompare({ s, go }: Pick<Ctx, 's' | 'go'>) {
  const a = quizScore(s.pre)
  const b = quizScore(s.post)
  const n = KNOWLEDGE_QS.length
  return (
    <div className="stack">
      <Todo
        steps={t(['Xem bạn đã hiểu thêm ở đâu.', 'Bấm "Góp ý cho trang web" (2 phút).'], ['See where you learned more.', 'Click "Give feedback on the site" (2 minutes).'])}
      />
      <Win title={t('Trước và sau khi chơi', 'Before and after playing')}>
        <div className="compare">
          <div>
            <div className="muted">{t('Đầu vào', 'Start')}</div>
            <div className="big-num" data-testid="pre-score">
              {a}/{n}
            </div>
          </div>
          <div className="compare-arrow">→</div>
          <div>
            <div className="muted">{t('Cuối', 'End')}</div>
            <div className="big-num" data-testid="post-score">
              {b}/{n}
            </div>
          </div>
          <div className={`compare-delta ${b - a > 0 ? 'good' : b - a < 0 ? 'bad' : ''}`}>
            {b - a > 0 ? `+${b - a}` : b - a} {t('câu', 'questions')}
          </div>
        </div>
        <table className="grid compact">
          <thead>
            <tr>
              <th>{t('Chủ đề', 'Topic')}</th>
              <th>{t('Đầu vào', 'Start')}</th>
              <th>{t('Cuối', 'End')}</th>
              <th>{t('Đáp án đúng', 'Correct answer')}</th>
            </tr>
          </thead>
          <tbody>
            {KNOWLEDGE_QS.map((q) => {
              const p = s.pre[q.id] === q.correct
              const o = s.post[q.id] === q.correct
              return (
                <tr key={q.id}>
                  <td>{q.topic}</td>
                  <td>{p ? <span className="tag tag-ok">{t('Đúng', 'Right')}</span> : <span className="tag tag-bad">{t('Sai', 'Wrong')}</span>}</td>
                  <td>{o ? <span className="tag tag-ok">{t('Đúng', 'Right')}</span> : <span className="tag tag-bad">{t('Sai', 'Wrong')}</span>}</td>
                  <td className="small">{q.options[q.correct as number]}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <div className="actions">
          <Btn primary testId="to-feedback" onClick={() => go('feedback')}>
            {t('Góp ý cho trang web', 'Give feedback on the site')}
          </Btn>
        </div>
      </Win>
    </div>
  )
}

// ---------------- Góp ý ----------------
export function Feedback({ s, up, go, send }: Ctx) {
  const f = s.feedback
  const set = (p: Partial<typeof f>) => up((st) => ({ feedback: { ...st.feedback, ...p } }))
  const [tried, setTried] = useState(false)
  const ok = FEEDBACK_RATINGS.every((r) => f.ratings[r.id]) && f.nps !== undefined && f.improve.trim().length >= 5 && (f.learned ?? '').trim().length >= 5
  if (s.feedbackDone)
    return (
      <Win title={t('Góp ý', 'Feedback')}>
        <p>{t(`Cảm ơn bạn, góp ý đã được ghi lại theo mã phiên ${s.code}.`, `Thank you, your feedback is saved under session code ${s.code}.`)}</p>
        <div className="actions">
          <Btn primary testId="to-career" onClick={() => go('career')}>
            {t('Hoàn tất', 'Finish')}
          </Btn>
        </div>
      </Win>
    )
  return (
    <div className="stack">
      <Todo
        steps={t(
          ['Chấm 4 câu và câu giới thiệu cho bạn bè.', 'Viết ít nhất một điều trang web nên cải tiến.', 'Bấm "Gửi góp ý".'],
          ['Rate the 4 statements and whether you would recommend it to a friend.', 'Write at least one thing the site should improve.', 'Click "Send feedback".'],
        )}
        note={t('Góp ý chỉ gắn với mã phiên, không ai biết bạn là ai. Cứ nói thẳng.', 'Feedback is linked only to your session code; nobody knows who you are. Be honest.')}
      />
      <Win title={t('Góp ý cho trang web', 'Feedback on the site')}>
        {FEEDBACK_RATINGS.map((r) => (
          <div key={r.id} className="fb-row">
            <div className="quiz-q">{r.q}</div>
            <Scale5 name={r.id} value={f.ratings[r.id]} onChange={(v) => set({ ratings: { ...f.ratings, [r.id]: v } })} />
          </div>
        ))}
        <div className="fb-row">
          <div className="quiz-q">{t('Bạn có giới thiệu trải nghiệm này cho một bạn năm nhất khác không?', 'Would you recommend this experience to another first-year student?')}</div>
          <Scale5 name="nps" value={f.nps} onChange={(v) => set({ nps: v })} from={0} to={10} low={t('Chắc chắn không', 'Definitely not')} high={t('Chắc chắn có', 'Definitely yes')} />
        </div>
        <div className="fb-row">
          <label className="quiz-q" htmlFor="fb-hard">
            {t('Phần nào khó hiểu hoặc rối nhất?', 'Which part was hardest to understand or most confusing?')}
          </label>
          <select id="fb-hard" data-testid="fb-hardest" value={f.hardest ?? ''} onChange={(e) => set({ hardest: e.target.value })}>
            <option value="">{t('(chọn)', '(choose)')}</option>
            {FEEDBACK_PARTS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div className="fb-row">
          <label className="quiz-q" htmlFor="fb-learned">
            {t('Điều quan trọng nhất bạn học được về nghề nghiên cứu thị trường là gì? (bắt buộc)', 'What is the most important thing you learned about market research as a job? (required)')}
          </label>
          <textarea
            id="fb-learned"
            rows={3}
            data-testid="fb-learned"
            value={f.learned ?? ''}
            maxLength={1500}
            onChange={(e) => set({ learned: e.target.value })}
            placeholder={t('Một câu cũng được, viết bằng lời của bạn.', 'One sentence is fine, in your own words.')}
          />
        </div>
        <div className="fb-row">
          <label className="quiz-q" htmlFor="fb-improve">
            {t('Trang web nên cải tiến gì? (bắt buộc)', 'What should the site improve? (required)')}
          </label>
          <textarea
            id="fb-improve"
            rows={3}
            data-testid="fb-improve"
            value={f.improve}
            maxLength={1500}
            onChange={(e) => set({ improve: e.target.value })}
            placeholder={t('Ví dụ: phần bảng giả thuyết cần ví dụ rõ hơn...', 'For example: the hypothesis table needs a clearer example...')}
          />
        </div>
        <div className="fb-row">
          <label className="quiz-q" htmlFor="fb-like">
            {t('Bạn thích phần nào nhất? (không bắt buộc)', 'Which part did you like most? (optional)')}
          </label>
          <textarea id="fb-like" rows={2} data-testid="fb-like" value={f.like} maxLength={1500} onChange={(e) => set({ like: e.target.value })} />
        </div>
        <div className="actions">
          <Btn
            primary
            testId="fb-submit"
            onClick={() => {
              setTried(true)
              if (!ok) return
              up({ feedbackDone: true }, 'feedback:submit')
              send('feedback', { ...f, improve: f.improve.trim(), learned: (f.learned ?? '').trim(), like: f.like.trim(), minutesTotal: Math.round(((Date.now() - s.startedAt) / 60000) * 10) / 10 })
              go('career')
            }}
          >
            {t('Gửi góp ý', 'Send feedback')}
          </Btn>
          {tried && !ok && (
            <span className="alert-inline">
              {t('Còn thiếu: chấm đủ các câu và viết ít nhất một góp ý cải tiến.', 'Missing: rate every item and write at least one improvement.')}
            </span>
          )}
        </div>
      </Win>
    </div>
  )
}

// ---------------- Thông tin ngành ----------------
export function Career({ s, restart, go }: Ctx) {
  return (
    <div className="stack">
      <Win title={t('Nghề Market Research Assistant', 'The Market Research Assistant job')}>
        <p>{CAREER.intro}</p>
        <h3>{t('Một ngày làm việc', 'A working day')}</h3>
        <ul className="plain">
          {CAREER.day.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
        <p className="muted small">
          {t(
            'Bạn vừa làm thử phần lớn các việc trên: đọc số, đếm chủ đề phỏng vấn, làm sạch dữ liệu, kiểm tra số của AI. Theo một chuyên viên nghiên cứu ở agency mà nhóm phỏng vấn, làm sạch và xử lý dữ liệu là việc tốn thời gian nhất của người mới.',
            'You just tried most of these tasks: reading numbers, counting interview themes, cleaning data, checking AI numbers. According to an agency researcher our team interviewed, cleaning and processing data is what takes newcomers the most time.',
          )}
        </p>
      </Win>
      <Win title={t('Kỹ năng cần học', 'Skills to learn')}>
        <table className="grid compact">
          <tbody>
            {CAREER.skills.map((k) => (
              <tr key={k.k}>
                <th>{k.k}</th>
                <td>{k.v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Win>
      <Win title={t('Lộ trình gợi ý', 'Suggested path')}>
        <ol>
          {CAREER.path.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ol>
        <p className="quiz-q">{t('3 việc làm ngay trong 30 ngày đầu', '3 things to do in your first 30 days')}</p>
        <ul>
          {CAREER.first30.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <p className="muted small">{CAREER.roadmapNote}</p>
      </Win>
      <Win title={t('Tài liệu và nguồn học', 'Resources')}>
        <ul className="plain">
          {CAREER.resources.map((r) => (
            <li key={r.url}>
              <a href={r.url} target="_blank" rel="noreferrer">
                {r.name}
              </a>
            </li>
          ))}
        </ul>
        <p>{CAREER.employers}</p>
      </Win>
      {!s.postDone ? (
        <Win title={t('Bước tiếp theo', 'Next step')}>
          <p>{t('Giờ làm lại bài kiểm tra 5 câu như lúc đầu để xem bạn đã hiểu thêm ở đâu.', 'Now retake the same 5-question test to see where you learned more.')}</p>
          <div className="actions">
            <Btn primary testId="to-post" onClick={() => go('post')}>
              {t('Làm bài kiểm tra cuối', 'Take the final test')}
            </Btn>
          </div>
        </Win>
      ) : !s.feedbackDone ? (
        <Win title={t('Bước tiếp theo', 'Next step')}>
          <div className="actions">
            <Btn primary testId="to-feedback-c" onClick={() => go('feedback')}>
              {t('Góp ý cho trang web (2 phút)', 'Give feedback on the site (2 minutes)')}
            </Btn>
          </div>
        </Win>
      ) : (
        <Win title={t('Kết thúc', 'The end')}>
          <p>
            {t('Cảm ơn bạn đã tham gia. Mã phiên:', 'Thank you for taking part. Session code:')} <b data-testid="final-code">{s.code}</b>.
          </p>
          <div className="actions">
            <Btn testId="restart-end" onClick={restart}>
              {t('Chơi lại với phiên mới', 'Play again with a new session')}
            </Btn>
          </div>
        </Win>
      )}
    </div>
  )
}
