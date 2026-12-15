import { useMemo, useState } from 'react'
import { DRANK_LABEL, FIELD_ANSWERS, FIELD_COST, FIELD_DEFAULT, OCC_LABEL, REASONS, type Row } from '../content'
import { EN, t } from '../i18n'
import { budgetLeft, fmt, metrics, rowsView } from '../game'
import { Btn, Win, Term } from '../ui'
import { Todo, type Ctx } from './common'

type Filter = 'none' | 'age' | 'never' | 'fast' | 'dup'
const FILTERS: { id: Filter; label: string; formula: string }[] = [
  { id: 'none', label: t('Bỏ lọc', 'No filter'), formula: '' },
  { id: 'age', label: t('Tuổi > 100', 'Age > 100'), formula: '=B2>100' },
  { id: 'never', label: t('Chưa từng uống', 'Never drank'), formula: '=C2="Chưa"' },
  { id: 'fast', label: t('Làm bài < 60 giây', 'Under 60 seconds'), formula: '=H2<60' },
  { id: 'dup', label: t('Tô dòng trùng', 'Highlight duplicates'), formula: '=COUNTIFS(B:B,B2,C:C,C2,...,H:H,H2)>1' },
]
type SortKey = keyof Row
const COLS: { key: SortKey; label: string; letter: string }[] = [
  { key: 'id', label: t('Mã', 'ID'), letter: 'A' },
  { key: 'age', label: t('Tuổi', 'Age'), letter: 'B' },
  { key: 'drank', label: t('Đã từng uống', 'Ever drank'), letter: 'C' },
  { key: 'occ', label: t('Dịp', 'Occasion'), letter: 'D' },
  { key: 'price', label: t('Giá hợp lý', 'Fair price'), letter: 'E' },
  { key: 'adult', label: t('Đồ người lớn', 'For older people'), letter: 'F' },
  { key: 'rebuy', label: t('Mua lại', 'Rebuy'), letter: 'G' },
  { key: 'secs', label: t('Giây', 'Sec'), letter: 'H' },
]
const dupKey = (r: Row) => [r.age, r.drank, r.occ, r.price, r.adult, r.rebuy, r.secs].join('|')

export function Clean({ s, up, say, go }: Ctx) {
  const filter = 'none' as Filter
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'id', dir: 1 })
  const rows = rowsView(s)
  const dupCount = useMemo(() => {
    const m: Record<string, number> = {}
    rows.forEach((r) => (m[dupKey(r)] = (m[dupKey(r)] ?? 0) + 1))
    return m
  }, [rows])
  const m = metrics(rows)
  const left = budgetLeft(s)

  if (!s.methods.includes('survey')) {
    return (
      <Win title={t('Làm sạch khảo sát', 'Clean the survey')}>
        <p>{t('Bạn không chọn khảo sát nên không có file thô để làm sạch.', 'You did not choose the survey, so there is no raw file to clean.')}</p>
        <div className="actions">
          <Btn primary testId="clean-skip" onClick={() => go('read')}>
            {t('Sang đọc báo cáo', 'Go to reports')}
          </Btn>
        </div>
      </Win>
    )
  }

  const visible = rows
    .filter((r) => {
      if (filter === 'age') return r.age > 100
      if (filter === 'never') return r.drank === 'Chưa'
      if (filter === 'fast') return r.secs < 60
      return true
    })
    .sort((a, b) => {
      const x = a[sort.key]
      const y = b[sort.key]
      return (x < y ? -1 : x > y ? 1 : 0) * sort.dir
    })
  const formula =
    FILTERS.find((f) => f.id === filter)?.formula ||
    (sort.key !== 'id' ? `${t('Sắp xếp theo cột', 'Sorted by column')} ${COLS.find((c) => c.key === sort.key)?.letter} (Data > Sort)` : '')
  const locked = s.cleanLocked
  const decide = (id: string, d: 'keep' | 'remove') => up((st) => ({ decisions: { ...st.decisions, [id]: d } }), `row:${id}:${d}`)
  const askField = (id: string) => {
    if (s.fieldAsked.includes(id) || left < FIELD_COST) return
    up((st) => ({ fieldAsked: [...st.fieldAsked, id] }), `field:${id}`)
    say(FIELD_ANSWERS[id] ?? FIELD_DEFAULT)
  }
  const removed = rows.filter((r) => r.removed).length

  return (
    <div className="stack">
      <Todo
        steps={[
          t(
            'Tự soát từng dòng. Bấm tiêu đề cột để sắp xếp nếu cần (ví dụ xếp theo Tuổi hay Giây).',
            'Check each row yourself. Click a column header to sort if needed (for example by Age or Sec).',
          ),
          EN ? (
            <>
              For each suspicious row: <b>Remove</b> (give a reason), <b>Keep</b>, or <b><Term k="Hỏi field" /></b> ({FIELD_COST} points each) if unsure.
            </>
          ) : (
            <>
              Với mỗi dòng đáng ngờ: <b>Loại</b> (ghi lý do), <b>Giữ</b>, hoặc <b><Term k="Hỏi field" /></b> ({FIELD_COST} điểm/lần) nếu chưa chắc.
            </>
          ),
          t('Bấm "Chốt bảng". Số liệu khảo sát ở bước sau sẽ tính trên bảng của bạn.', 'Click "Lock table". The survey figures in the next step are computed from your table.'),
        ]}
        note={t('Không phải dòng nào lạ cũng là lỗi. Loại nhầm dữ liệu thật cũng bị trừ điểm.', 'Not every odd row is an error. Removing real data by mistake also costs points.')}
      />
      <Win
        title={t('survey_raw.xlsx: 10 dòng mẫu (trích từ 300 phản hồi)', 'survey_raw.xlsx: 10 sample rows (from 300 responses)')}
        right={<span>{t('Ngân sách còn', 'Budget left')} {left}</span>}
      >
        <div className="formula-bar">
          <span className="fx">fx</span>
          <code>{formula || t('Bấm tiêu đề cột để sắp xếp', 'Click a column header to sort')}</code>
        </div>
        <p className="muted small only-sm">{t('Vuốt ngang bảng để xem đủ các cột.', 'Swipe the table sideways to see all columns.')}</p>
        <div className="table-wrap">
          <table className="grid sheet">
            <thead>
              <tr>
                {COLS.map((c) => (
                  <th key={c.key} className={c.key === 'id' ? '' : 'num'}>
                    <button
                      type="button"
                      className="th-btn"
                      onClick={() => setSort((o) => ({ key: c.key, dir: o.key === c.key ? ((o.dir * -1) as 1 | -1) : 1 }))}
                    >
                      <span className="col-letter">{c.letter}</span> {c.label}
                      {sort.key === c.key ? (sort.dir === 1 ? ' ▲' : ' ▼') : ''}
                    </button>
                  </th>
                ))}
                <th>{t('Quyết định', 'Decision')}</th>
                <th>{t('Lý do loại', 'Reason removed')}</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => {
                const isDup = filter === 'dup' && dupCount[dupKey(r)] > 1
                const d = s.decisions[r.id] ?? 'keep'
                return (
                  <tr key={r.id} className={`${r.removed ? 'row-removed' : ''}${isDup ? ' row-dup' : ''}`} data-testid={`row-${r.id}`}>
                    {COLS.map((c) => (
                      <td key={c.key} className={c.key === 'id' ? '' : 'num'}>
                        {c.key === 'occ' ? (
                          <abbr title={OCC_LABEL[r.occ]}>{r.occ}</abbr>
                        ) : c.key === 'age' && r.fixedAge ? (
                          <span title={t('Đã sửa theo field: 150 → 50', 'Corrected by field team: 150 → 50')}>50*</span>
                        ) : c.key === 'drank' ? (
                          DRANK_LABEL[r.drank]
                        ) : (
                          String(r[c.key])
                        )}
                      </td>
                    ))}
                    <td className="nowrap">
                      {locked ? (
                        <span className={d === 'remove' ? 'tag tag-bad' : 'tag'}>{d === 'remove' ? t('Loại', 'Remove') : t('Giữ', 'Keep')}</span>
                      ) : (
                        <>
                          <Btn small pressed={d === 'keep'} testId={`keep-${r.id}`} onClick={() => decide(r.id, 'keep')}>
                            {t('Giữ', 'Keep')}
                          </Btn>
                          <Btn small pressed={d === 'remove'} testId={`remove-${r.id}`} onClick={() => decide(r.id, 'remove')}>
                            {t('Loại', 'Remove')}
                          </Btn>
                          <Btn
                            small
                            testId={`ask-${r.id}`}
                            disabled={s.fieldAsked.includes(r.id) || left < FIELD_COST}
                            onClick={() => askField(r.id)}
                          >
                            {s.fieldAsked.includes(r.id) ? t('Đã hỏi', 'Asked') : t('Hỏi field', 'Ask field')}
                          </Btn>
                        </>
                      )}
                    </td>
                    <td>
                      {d === 'remove' ? (
                        <select
                          value={s.reasons[r.id] ?? ''}
                          disabled={locked}
                          aria-label={`${t('Lý do loại', 'Reason removed')} ${r.id}`}
                          data-testid={`reason-${r.id}`}
                          onChange={(e) => up((st) => ({ reasons: { ...st.reasons, [r.id]: e.target.value } }))}
                        >
                          <option value="">{t('(ghi lý do)', '(give a reason)')}</option>
                          {REASONS.map((x) => (
                            <option key={x.value} value={x.value}>
                              {x.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="muted">-</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="muted small">
          {t(
            'Dịp: TK = thức khuya học, VP = sáng văn phòng, Xe = lái xe đường dài. Thang 1-5: 1 = rất không đồng ý, 5 = rất đồng ý. "Giây" = thời gian làm bài (bảng hỏi 12 câu).',
            'Occasion: TK = studying late, VP = office mornings, Xe = long-distance driving. Scale 1-5: 1 = strongly disagree, 5 = strongly agree. "Sec" = time taken (12-question questionnaire).',
          )}
        </p>
        {s.fieldAsked.length > 0 && (
          <div className="fieldlog">
            <b>{t('Nhật ký hỏi field team', 'Field team log')}</b>
            <ul>
              {s.fieldAsked.map((id) => (
                <li key={id}>
                  {id}: {(FIELD_ANSWERS[id] ?? FIELD_DEFAULT).replace('Field: ', '')}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Win>
      <Win title={t('Bảng tính nhanh (tự cập nhật)', 'Quick calc (updates live)')}>
        <table className="grid compact">
          <tbody>
            <tr>
              <td>{t('Số dòng đang dùng', 'Rows in use')}</td>
              <td className="num">{m.n}/10</td>
            </tr>
            <tr>
              <td>{t('Muốn mua lại, cả mẫu (TB 1-5)', 'Intent to rebuy, whole sample (avg 1-5)')}</td>
              <td className="num">{fmt(m.rebuy)}</td>
            </tr>
            <tr>
              <td>{t('Muốn mua lại, nhóm 18-25 (TB 1-5)', 'Intent to rebuy, ages 18-25 (avg 1-5)')}</td>
              <td className="num">{fmt(m.rebuyYoung)}</td>
            </tr>
          </tbody>
        </table>
        <p className="muted small">
          {t('Công thức tương đương:', 'Equivalent formula:')} <code>=AVERAGEIFS(G:G,B:B,"&gt;=18",B:B,"&lt;=25")</code>
        </p>
        <div className="actions">
          {locked ? (
            <>
              <Btn primary testId="clean-next" onClick={() => go('read')}>
                {t('Sang đọc báo cáo', 'Go to reports')}
              </Btn>
              <Btn testId="clean-unlock" onClick={() =>
                  up(
                    (st) => ({ cleanLocked: false, reads: Object.fromEntries(Object.entries(st.reads).filter(([k]) => !k.startsWith('rv'))) }),
                    'clean-unlock',
                  )
                }>
                {t('Sửa lại bảng', 'Edit the table')}
              </Btn>
            </>
          ) : (
            <Btn
              primary
              testId="clean-lock"
              onClick={() => {
                up({ cleanLocked: true }, `clean-lock:${removed}`)
                say(t(`Đã chốt bảng: loại ${removed} dòng. Chị sẽ soát kỹ khi em nộp báo cáo.`, `Table locked: ${removed} rows removed. I will check it carefully when you hand in the report.`))
              }}
            >
              {t(`Chốt bảng (${removed} dòng loại)`, `Lock table (${removed} removed)`)}
            </Btn>
          )}
        </div>
      </Win>
    </div>
  )
}
