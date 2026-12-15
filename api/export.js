// GET /api/export?key=...: tải 1 file Excel tổng hợp mọi phiên (đầu vào, cuối, lựa chọn trong game, góp ý).
// Cần khóa EXPORT_KEY. Phiên test (?test=1) bị loại, trừ khi thêm &include_test=1.
// SHEET_KEY (tùy chọn): khóa chỉ-xem, chỉ lấy CSV phiên thật, dùng trong Google Sheet chia sẻ công khai.
import { timingSafeEqual } from 'node:crypto'
import ExcelJS from 'exceljs'
import { listJson } from './_lib/store.js'

const Q = [
  ['k1', 'Làm sạch dữ liệu'],
  ['k2', 'Đọc phỏng vấn'],
  ['k3', 'Kiểm tra giả thuyết'],
  ['k4', 'Dùng AI'],
  ['k5', 'Năng lực cần chuẩn bị'],
]
const QSET = 5 // số câu của bộ đề hiện tại; phiên làm bộ đề cũ (8 hoặc 10 câu) không tính vào thống kê
const REFLECT = [
  ['r_best', 'Tự thấy làm tốt nhất'],
  ['r_weak', 'Tự thấy cần luyện nhất'],
  ['r_skill', 'Kỹ năng sẽ học trước'],
]
const RATINGS = [
  ['f_clear', 'Dễ dùng, biết làm gì tiếp (1-5)'],
  ['f_useful', 'Hiểu nghề hơn (1-5)'],
  ['f_real', 'Giống công việc thật (1-5)'],
  ['f_fun', 'Cuốn, muốn chơi tiếp (1-5)'],
]
const METHOD = { sales: 'Số bán hàng', interview: 'Phỏng vấn', survey: 'Khảo sát', observe: 'Quan sát' }
const DIMS = [
  ['data', 'Chất lượng dữ liệu (/20)'],
  ['read', 'Đọc số (/20)'],
  ['reason', 'Suy luận (/20)'],
  ['rec', 'Khuyến nghị (/30)'],
  ['res', 'Nguồn lực (/10)'],
]

const CSV_SHEETS = {
  summary: 'Tổng hợp',
  quiz: 'Kiểm tra đầu-cuối',
  game: 'Lựa chọn game',
  feedback: 'Góp ý',
  detail: 'Chi tiết từng phiên',
  stats: 'Thống kê',
}

function keyOk(given, envName = 'EXPORT_KEY') {
  const want = process.env[envName]
  if (!want || typeof given !== 'string') return false
  const a = Buffer.from(given)
  const b = Buffer.from(want)
  return a.length === b.length && timingSafeEqual(a, b)
}

const vnTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).slice(0, 16)
    : ''
const avg = (xs) => {
  const v = xs.filter((x) => typeof x === 'number' && !Number.isNaN(x))
  return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 100) / 100 : ''
}
const pct = (num, den) => (den ? Math.round((num / den) * 1000) / 10 : '')

function styleSheet(ws) {
  ws.getRow(1).font = { bold: true, color: { argb: 'FFF1E7C6' } }
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1D3B47' } }
  ws.getRow(1).alignment = { vertical: 'middle', wrapText: true }
  ws.getRow(1).height = 32
  ws.views = [{ state: 'frozen', xSplit: 1, ySplit: 1 }]
  if (ws.columnCount > 0) ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: ws.columnCount } }
}

export async function buildWorkbook(includeTest) {
  const files = await listJson('sessions/')
  const by = new Map()
  for (const f of files) {
    const d = f.data
    if (!d?.sessionId || !d.stage) continue
    if (!by.has(d.sessionId)) by.set(d.sessionId, { code: d.code, test: false })
    const s = by.get(d.sessionId)
    s[d.stage] = d
    s.test = s.test || d.test === true
    if (d.lang === 'en') s.lang = 'en'
  }
  const sessions = [...by.values()]
    .filter((s) => includeTest || !s.test)
    .map((s) => ({
      ...s,
      first: [s.pre, s.game, s.post, s.feedback].filter(Boolean).map((x) => x.receivedAt).sort()[0],
    }))
    .sort((a, b) => (a.first < b.first ? -1 : 1))

  const wb = new ExcelJS.Workbook()
  wb.creator = 'Insight Lab'
  wb.created = new Date()

  // 1. Hướng dẫn
  const info = wb.addWorksheet('Hướng dẫn')
  info.columns = [{ width: 28 }, { width: 90 }]
  info.addRows([
    ['Insight Lab: kết quả theo phiên', ''],
    ['Xuất lúc (giờ VN)', vnTime(new Date().toISOString())],
    ['Số phiên', sessions.length],
    ['Bảo mật', 'Mỗi dòng là một phiên ẩn danh (mã VC-xxxxx). Không có tên, email, IP. Bài đầu vào và bài cuối khớp nhau bằng mã phiên.'],
    ['Tổng hợp', 'Một dòng mỗi phiên: điểm đầu vào/cuối, tiến bộ, điểm game, đánh giá web, góp ý.'],
    ['Kiểm tra đầu-cuối', 'Đúng/sai từng câu trước và sau khi chơi.'],
    ['Lựa chọn game', 'Phương pháp, làm sạch, đọc số, giả thuyết, 8 tầng khuyến nghị, mô phỏng.'],
    ['Góp ý', 'Chấm điểm trang web và góp ý cải tiến (nguyên văn).'],
    ['Chi tiết từng phiên', 'Nhật ký từng phiên: mỗi dòng là một câu hỏi/lựa chọn, người chơi chọn gì, đúng hay sai, ghi chú vì sao, thời gian từng bước. Lọc cột "Mã phiên" để xem một phiên.'],
    ['Thống kê', 'Số liệu tổng: tiến bộ trung bình, % đúng từng câu trước/sau, đánh giá trung bình, NPS.'],
    ['Phiên test', includeTest ? 'ĐANG GỒM phiên test (?test=1).' : 'Đã loại phiên test (?test=1).'],
  ])
  info.getRow(1).font = { bold: true, size: 14 }
  info.getColumn(1).font = { bold: true }
  info.getColumn(2).alignment = { wrapText: true, vertical: 'top' }

  // 2. Tổng hợp
  const sum = wb.addWorksheet('Tổng hợp')
  sum.columns = [
    { header: 'Mã phiên', key: 'code', width: 12 },
    { header: 'Bắt đầu (giờ VN)', key: 'start', width: 17 },
    { header: 'Phần đã gửi', key: 'parts', width: 22 },
    { header: 'Đầu vào (/5)', key: 'pre', width: 10 },
    { header: 'Cuối (/5)', key: 'post', width: 10 },
    { header: 'Tiến bộ (câu)', key: 'gain', width: 10 },
    { header: 'Bộ đề', key: 'qset', width: 12 },
    { header: 'Ngôn ngữ', key: 'lang', width: 9 },
    { header: 'Điểm game (/100)', key: 'total', width: 10 },
    { header: 'Xếp loại', key: 'rank', width: 20 },
    ...DIMS.map(([k, l]) => ({ header: l, key: `d_${k}`, width: 11 })),
    { header: 'Giả thuyết chốt', key: 'main', width: 9 },
    { header: 'Phương pháp', key: 'methods', width: 22 },
    { header: 'Thời gian chơi game (phút)', key: 'minutes', width: 10 },
    { header: 'Tổng thời gian cả phiên (phút)', key: 'minutesTotal', width: 10 },
    ...RATINGS.map(([k, l]) => ({ header: l, key: k, width: 12 })),
    { header: 'Giới thiệu bạn bè (0-10)', key: 'nps', width: 10 },
    { header: 'Phần khó nhất', key: 'hardest', width: 22 },
    ...REFLECT.map(([k, l]) => ({ header: l, key: k, width: 24 })),
    { header: 'Điều quan trọng nhất học được', key: 'learned', width: 50 },
    { header: 'Góp ý cải tiến', key: 'improve', width: 50 },
    { header: 'Thích nhất', key: 'like', width: 40 },
  ]
  for (const s of sessions) {
    const g = s.game?.data
    const f = s.feedback?.data
    const pre = s.pre?.data
    const post = s.post?.data
    sum.addRow({
      code: s.code,
      start: vnTime(s.first),
      parts: ['pre', 'game', 'post', 'feedback'].filter((k) => s[k]).map((k) => ({ pre: 'đầu', game: 'game', post: 'cuối', feedback: 'góp ý' })[k]).join(', '),
      pre: pre?.score ?? '',
      post: post?.score ?? '',
      gain: pre && post ? post.score - pre.score : '',
      qset: pre || post ? ((pre ?? post).max === QSET ? `Mới (${QSET} câu)` : `Cũ (${(pre ?? post).max} câu)`) : '',
      lang: s.lang === 'en' ? 'English' : 'Tiếng Việt',
      total: g?.total ?? '',
      rank: g?.rank ?? '',
      ...Object.fromEntries(DIMS.map(([k]) => [`d_${k}`, g?.dims?.[k] ?? ''])),
      main: g?.mainHyp ?? '',
      methods: (g?.methods ?? []).map((m) => METHOD[m] ?? m).join(' + '),
      minutes: g?.minutes ?? '',
      minutesTotal: f?.minutesTotal ?? '',
      ...Object.fromEntries(RATINGS.map(([k]) => [k, f?.ratings?.[k] ?? ''])),
      nps: f?.nps ?? '',
      hardest: f?.hardest ?? '',
      ...Object.fromEntries(REFLECT.map(([k]) => [k, f?.reflect?.[k] ?? ''])),
      learned: f?.learned ?? '',
      improve: f?.improve ?? '',
      like: f?.like ?? '',
    })
  }
  sum.getColumn('improve').alignment = { wrapText: true, vertical: 'top' }
  sum.getColumn('learned').alignment = { wrapText: true, vertical: 'top' }
  sum.getColumn('like').alignment = { wrapText: true, vertical: 'top' }
  styleSheet(sum)

  // 3. Kiểm tra đầu-cuối
  const qz = wb.addWorksheet('Kiểm tra đầu-cuối')
  qz.columns = [
    { header: 'Mã phiên', key: 'code', width: 12 },
    { header: 'Nộp đầu vào', key: 'tpre', width: 17 },
    { header: 'Nộp bài cuối', key: 'tpost', width: 17 },
    ...Q.flatMap(([k, l]) => [
      { header: `${l}: trước`, key: `${k}a`, width: 11 },
      { header: `${l}: sau`, key: `${k}b`, width: 11 },
    ]),
  ]
  const mark = (q, k) => (q?.data?.correct?.[k] === undefined ? '' : q.data.correct[k] ? 'Đúng' : 'Sai')
  for (const s of sessions) {
    qz.addRow({
      code: s.code,
      tpre: vnTime(s.pre?.receivedAt),
      tpost: vnTime(s.post?.receivedAt),
      ...Object.fromEntries(Q.flatMap(([k]) => [[`${k}a`, mark(s.pre, k)], [`${k}b`, mark(s.post, k)]])),
    })
  }
  styleSheet(qz)

  // 4. Lựa chọn game
  const gm = wb.addWorksheet('Lựa chọn game')
  gm.columns = [
    { header: 'Mã phiên', key: 'code', width: 12 },
    { header: 'Hỏi khách', key: 'brief', width: 14 },
    { header: 'Phương pháp', key: 'methods', width: 22 },
    { header: 'Ngân sách còn', key: 'budget', width: 9 },
    { header: 'Dòng đã loại', key: 'removed', width: 20 },
    { header: 'Hỏi field', key: 'field', width: 14 },
    { header: 'Bẫy AI', key: 'ai', width: 9 },
    { header: 'Câu đọc số đúng', key: 'reads', width: 10 },
    { header: 'Thẻ đọc sai', key: 'distorted', width: 9 },
    { header: 'H1', key: 'H1', width: 9 },
    { header: 'H2', key: 'H2', width: 9 },
    { header: 'H3', key: 'H3', width: 9 },
    { header: 'H4', key: 'H4', width: 9 },
    { header: 'Chốt', key: 'main', width: 7 },
    { header: 'Đối tượng', key: 'target', width: 9 },
    { header: 'Sản phẩm', key: 'product', width: 9 },
    { header: 'Kênh', key: 'channel', width: 9 },
    { header: 'KPI', key: 'kpi', width: 9 },
    { header: 'Triển khai', key: 'scale', width: 10 },
    { header: 'Rủi ro', key: 'risk', width: 9 },
    { header: 'Bằng chứng kèm', key: 'picks', width: 26 },
    { header: 'Mô phỏng doanh số (%)', key: 'simSales', width: 11 },
    { header: 'Mô phỏng mua lại trẻ (điểm %)', key: 'simYoung', width: 12 },
    { header: 'Gợi ý đã dùng', key: 'hints', width: 9 },
    { header: 'Phút', key: 'minutes', width: 8 },
  ]
  const V = { keep: 'Giữ', reject: 'Bác bỏ', unsure: 'Chưa đủ' }
  for (const s of sessions) {
    const g = s.game?.data
    if (!g) continue
    const reads = Object.values(g.reads ?? {})
    gm.addRow({
      code: s.code,
      brief: (g.briefAsked ?? []).join(', '),
      methods: (g.methods ?? []).map((m) => METHOD[m] ?? m).join(' + '),
      budget: g.budgetLeft,
      removed: (g.removed ?? []).join(', '),
      field: (g.fieldAsked ?? []).join(', '),
      ai: g.ai,
      reads: `${reads.filter((x) => x === true).length}/${reads.length}`,
      distorted: g.distortedCards,
      ...Object.fromEntries(['H1', 'H2', 'H3', 'H4'].map((h) => [h, V[g.verdicts?.[h]] ?? ''])),
      main: g.mainHyp,
      ...(g.layers ?? {}),
      picks: (g.picks ?? []).join(', '),
      simSales: g.sim?.sales,
      simYoung: g.sim?.young,
      hints: g.hintsUsed,
      minutes: g.minutes,
    })
  }
  styleSheet(gm)

  // 5. Góp ý
  const fb = wb.addWorksheet('Góp ý')
  fb.columns = [
    { header: 'Mã phiên', key: 'code', width: 12 },
    { header: 'Gửi lúc', key: 't', width: 17 },
    ...RATINGS.map(([k, l]) => ({ header: l, key: k, width: 12 })),
    { header: 'Giới thiệu bạn bè (0-10)', key: 'nps', width: 10 },
    { header: 'Phần khó nhất', key: 'hardest', width: 22 },
    ...REFLECT.map(([k, l]) => ({ header: l, key: k, width: 26 })),
    { header: 'Điều quan trọng nhất học được', key: 'learned', width: 60 },
    { header: 'Góp ý cải tiến', key: 'improve', width: 60 },
    { header: 'Thích nhất', key: 'like', width: 45 },
  ]
  for (const s of sessions) {
    const f = s.feedback?.data
    if (!f) continue
    fb.addRow({
      code: s.code,
      t: vnTime(s.feedback.receivedAt),
      ...Object.fromEntries(RATINGS.map(([k]) => [k, f.ratings?.[k] ?? ''])),
      nps: f.nps ?? '',
      hardest: f.hardest ?? '',
      ...Object.fromEntries(REFLECT.map(([k]) => [k, f.reflect?.[k] ?? ''])),
      learned: f.learned ?? '',
      improve: f.improve ?? '',
      like: f.like ?? '',
    })
  }
  fb.getColumn('improve').alignment = { wrapText: true, vertical: 'top' }
  fb.getColumn('like').alignment = { wrapText: true, vertical: 'top' }
  styleSheet(fb)

  // 6. Chi tiết từng phiên: mỗi dòng là một lựa chọn và kết quả của nó
  const dt = wb.addWorksheet('Chi tiết từng phiên')
  dt.columns = [
    { header: 'Mã phiên', key: 'code', width: 12 },
    { header: 'Phần', key: 'part', width: 12 },
    { header: 'Bước', key: 'step', width: 18 },
    { header: 'Nội dung', key: 'item', width: 55 },
    { header: 'Lựa chọn', key: 'choice', width: 45 },
    { header: 'Kết quả', key: 'result', width: 13 },
    { header: 'Ghi chú', key: 'note', width: 60 },
  ]
  const fillRes = { Đúng: 'FFCFE0C4', Sai: 'FFECC9C2', 'Chưa tối ưu': 'FFF3E3B0' }
  for (const s of sessions) {
    const rows = []
    const push = (part, r) => rows.push({ code: s.code, part, step: r.step ?? '', item: r.item ?? '', choice: r.choice ?? '', result: r.result ?? '', note: r.note ?? '' })
    push('Phiên', { step: 'Thời điểm', item: 'Bắt đầu (giờ VN)', choice: vnTime(s.first) })
    for (const r of s.pre?.data?.detail ?? []) push('Đầu vào', { step: 'Kiểm tra đầu vào', ...r })
    if (s.pre) push('Đầu vào', { step: 'Kiểm tra đầu vào', item: 'Điểm', result: `${s.pre.data.score}/${s.pre.data.max}` })
    for (const r of s.game?.data?.detail ?? []) push('Game', r)
    for (const r of s.post?.data?.detail ?? []) push('Cuối', { step: 'Kiểm tra cuối', ...r })
    if (s.post) push('Cuối', { step: 'Kiểm tra cuối', item: 'Điểm', result: `${s.post.data.score}/${s.post.data.max}`, note: s.pre ? `Tiến bộ ${s.post.data.score - s.pre.data.score} câu` : '' })
    const f = s.feedback?.data
    if (f) {
      for (const [k, l] of RATINGS) push('Góp ý', { step: 'Đánh giá web', item: l, choice: String(f.ratings?.[k] ?? '') })
      push('Góp ý', { step: 'Đánh giá web', item: 'Giới thiệu bạn bè (0-10)', choice: String(f.nps ?? '') })
      push('Góp ý', { step: 'Đánh giá web', item: 'Phần khó nhất', choice: f.hardest ?? '' })
      for (const [k, l] of REFLECT) push('Góp ý', { step: 'Tự nhìn lại', item: l, choice: f.reflect?.[k] ?? '' })
      push('Góp ý', { step: 'Đánh giá web', item: 'Điều quan trọng nhất học được', choice: f.learned ?? '' })
      push('Góp ý', { step: 'Đánh giá web', item: 'Góp ý cải tiến', choice: f.improve ?? '' })
      push('Góp ý', { step: 'Đánh giá web', item: 'Thích nhất', choice: f.like ?? '' })
      push('Phiên', { step: 'Thời gian', item: 'Tổng thời gian cả phiên', choice: `${f.minutesTotal ?? ''} phút` })
    }
    for (const r of rows) {
      const row = dt.addRow(r)
      const c = fillRes[r.result]
      if (c) row.getCell('result').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: c } }
    }
  }
  for (const k of ['item', 'choice', 'note']) dt.getColumn(k).alignment = { wrapText: true, vertical: 'top' }
  styleSheet(dt)

  // 7. Thống kê
  const st = wb.addWorksheet('Thống kê')
  st.columns = [{ header: 'Chỉ số', key: 'k', width: 46 }, { header: 'Giá trị', key: 'v', width: 14 }, { header: 'Ghi chú', key: 'n', width: 50 }]
  const pres = sessions.filter((s) => s.pre)
  const posts = sessions.filter((s) => s.post)
  const both = sessions.filter((s) => s.pre && s.post && s.pre.data.max === QSET && s.post.data.max === QSET)
  const games = sessions.filter((s) => s.game)
  const fbs = sessions.filter((s) => s.feedback)
  const gains = both.map((s) => s.post.data.score - s.pre.data.score)
  const npsVals = fbs.map((s) => s.feedback.data.nps).filter((x) => typeof x === 'number')
  const nps = npsVals.length
    ? Math.round(((npsVals.filter((x) => x >= 9).length - npsVals.filter((x) => x <= 6).length) / npsVals.length) * 100)
    : ''
  st.addRows([
    { k: 'Số phiên', v: sessions.length },
    { k: 'Có bài đầu vào', v: pres.length },
    { k: 'Có bài cuối', v: posts.length },
    { k: 'Có cả hai (dùng để so sánh)', v: both.length },
    { k: 'Hoàn thành game', v: games.length },
    { k: 'Đã góp ý', v: fbs.length },
    { k: 'Điểm đầu vào TB (/5), phiên có cả hai bài (bộ đề mới)', v: avg(both.map((s) => s.pre.data.score)) },
    { k: 'Điểm cuối TB (/5), phiên có cả hai bài', v: avg(both.map((s) => s.post.data.score)) },
    { k: 'Tiến bộ TB (câu)', v: avg(gains), n: 'Cuối trừ đầu vào, cùng một phiên.' },
    { k: '% phiên tiến bộ', v: pct(gains.filter((x) => x > 0).length, gains.length) },
    { k: '% phiên giữ nguyên', v: pct(gains.filter((x) => x === 0).length, gains.length) },
    { k: '% phiên giảm', v: pct(gains.filter((x) => x < 0).length, gains.length) },
    { k: 'Điểm game TB (/100)', v: avg(games.map((s) => s.game.data.total)) },
    { k: 'Tổng thời gian TB cả phiên (phút)', v: avg(fbs.map((s) => s.feedback.data.minutesTotal)), n: 'Từ lúc mở web tới lúc gửi góp ý.' },
    ...DIMS.map(([k, l]) => ({ k: `  ${l} TB`, v: avg(games.map((s) => s.game.data.dims?.[k])) })),
    ...RATINGS.map(([k, l]) => ({ k: `${l} TB`, v: avg(fbs.map((s) => s.feedback.data.ratings?.[k])) })),
    { k: 'NPS (giới thiệu bạn bè)', v: nps, n: '% chấm 9-10 trừ % chấm 0-6. Từ -100 đến 100.' },
    { k: '', v: '' },
    { k: '% đúng từng câu (phiên có cả hai bài)', v: 'Trước → Sau' },
    ...Q.map(([k, l]) => ({
      k: `  ${l}`,
      v: `${pct(both.filter((s) => s.pre.data.correct?.[k]).length, both.length)}% → ${pct(both.filter((s) => s.post.data.correct?.[k]).length, both.length)}%`,
    })),
    { k: '', v: '' },
    { k: 'Phần khó nhất (số phiên chọn)', v: '' },
    ...Object.entries(
      fbs.reduce((m, s) => {
        const h = s.feedback.data.hardest || '(không chọn)'
        m[h] = (m[h] ?? 0) + 1
        return m
      }, {}),
    )
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => ({ k: `  ${k}`, v })),
  ])
  styleSheet(st)

  return { wb, count: sessions.length }
}

export async function GET(request) {
  const url = new URL(request.url)
  if (!process.env.EXPORT_KEY) return Response.json({ ok: false, error: 'EXPORT_KEY chưa được cài' }, { status: 503 })
  const given = url.searchParams.get('key')
  const full = keyOk(given)
  // SHEET_KEY: khóa chỉ-xem cho Google Sheet chia sẻ công khai. Chỉ lấy được CSV phiên thật, không lấy được file Excel hay phiên test.
  const sheetOnly = !full && keyOk(given, 'SHEET_KEY')
  if (!full && !sheetOnly) return Response.json({ ok: false, error: 'Sai khóa' }, { status: 401 })
  if (sheetOnly && url.searchParams.get('format') !== 'csv') return Response.json({ ok: false, error: 'Khóa này chỉ dùng cho CSV' }, { status: 403 })
  const { wb } = await buildWorkbook(full && url.searchParams.get('include_test') === '1')
  // ?format=csv&sheet=summary|quiz|game|feedback|detail|stats: một sheet dạng CSV (cho Google Sheets =IMPORTDATA)
  if (url.searchParams.get('format') === 'csv') {
    const name = CSV_SHEETS[url.searchParams.get('sheet') ?? 'summary']
    const ws = name && wb.getWorksheet(name)
    if (!ws) return Response.json({ ok: false, error: 'sheet không có' }, { status: 400 })
    const esc = (v) => {
      if (v === null || v === undefined) return ''
      const t = typeof v === 'object' ? (v.text ?? v.result ?? JSON.stringify(v)) : String(v)
      return /[",\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t
    }
    const lines = []
    ws.eachRow({ includeEmpty: false }, (row) => {
      const vals = []
      for (let c = 1; c <= ws.columnCount; c++) vals.push(esc(row.getCell(c).value))
      lines.push(vals.join(','))
    })
    return new Response(lines.join('\n'), {
      headers: { 'content-type': 'text/csv; charset=utf-8', 'cache-control': 'no-store' },
    })
  }
  const buf = await wb.xlsx.writeBuffer()
  const stamp = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).slice(0, 16).replace(/[-: ]/g, '')
  return new Response(buf, {
    headers: {
      'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'content-disposition': `attachment; filename="insightlab-ket-qua-${stamp}.xlsx"`,
      'cache-control': 'no-store',
    },
  })
}
