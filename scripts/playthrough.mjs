// Bot chạy thử toàn bộ: từ bài đầu vào, qua game, bài cuối, góp ý, tới file Excel tổng hợp.
// Dùng: EXPORT_KEY=... node scripts/playthrough.mjs [baseUrl] [shotDir]
// (baseUrl phải có /api: chạy scripts/server.mjs sau khi build, hoặc dùng link Vercel.)
import { createRequire } from 'node:module'
import { CARDS } from '../src/content.vi.ts'
const require = createRequire(import.meta.url)
const { chromium, devices } = require('playwright')
const ExcelJS = require('exceljs')

const BASE = (process.argv[2] || 'http://localhost:4321/').replace(/\/?$/, '/')
const SHOTS = process.argv[3] || ''
const KEY = process.env.EXPORT_KEY || ''
const errors = []
const results = []
const H = ['H1', 'H2', 'H3', 'H4']

function check(name, cond, detail = '') {
  results.push({ name, ok: !!cond, detail })
  if (!cond) errors.push(`${name} ${detail}`)
}
async function fresh(browser, { test = false, device } = {}) {
  const ctx = await browser.newContext(device ? { ...device } : { viewport: { width: 1366, height: 860 } })
  if (process.env.PLAY_LANG === 'en') await ctx.addInitScript(() => localStorage.setItem('insightlab-lang', 'en'))
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`))
  await page.goto(BASE + (test ? '?test=1' : ''))
  return page
}
const t = (page, id) => page.getByTestId(id)
const click = (page, id) => t(page, id).click()
async function shot(page, name) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true })
}
async function screen(page, id) {
  await t(page, `screen-${id}`).waitFor({ timeout: 5000 })
}

// ---- các bước ----
async function intro(page, consent = true) {
  const code = (await t(page, 'session-code').textContent()).trim()
  if (consent) await click(page, 'consent')
  await click(page, 'start')
  await screen(page, 'pre')
  return code
}
const CORRECT = { k1: 1, k2: 2, k3: 3, k4: 0, k5: 2 }
async function quiz(page, which, mode) {
  for (const [k, c] of Object.entries(CORRECT)) await click(page, `${which}-${k}-${mode === 'right' ? c : (c + 1) % 4}`)
  await click(page, `${which}-submit`)
}
async function brief(page, asks) {
  for (const a of asks) await click(page, `ask-${a}`)
  await click(page, 'brief-next')
  await screen(page, 'plan')
}
async function plan(page, methods) {
  for (const m of methods) await click(page, `method-${m}`)
  await click(page, 'plan-lock')
}
async function clean(page, mode) {
  await screen(page, 'clean')
  if (mode === 'perfect') {
    for (const r of ['R04', 'R06', 'R07', 'R10']) await click(page, `remove-${r}`)
    await t(page, 'reason-R04').selectOption('Trùng lặp')
    await t(page, 'reason-R06').selectOption('Mâu thuẫn')
    await click(page, 'ask-R05')
    if (await t(page, 'ask-R08').isEnabled()) await click(page, 'ask-R08')
  } else {
    await click(page, 'remove-R08')
  }
  await click(page, 'clean-lock')
  await click(page, 'clean-next')
}
async function read(page, mode, ai) {
  await screen(page, 'read')
  const tabs = await page.locator('[data-testid^="tab-"]').evaluateAll((els) => els.map((e) => e.dataset.testid.slice(4)))
  for (const tab of tabs) {
    await click(page, `tab-${tab}`)
    const qs = await page.locator('[data-testid^="readq-"]').evaluateAll((els) => els.map((e) => e.dataset.testid.slice(6)))
    for (const q of qs) {
      if (await t(page, `rq-${q}-save`).count() === 0) continue
      const n = await page.locator(`[data-testid^="rq-${q}-"]:not([data-testid$="-save"])`).count()
      const right = READ_RIGHT[q] ?? 0
      await click(page, `rq-${q}-${mode === 'right' ? right : (right + 1) % n}`)
      await click(page, `rq-${q}-save`)
    }
  }
  await click(page, 'read-next')
  if (ai === 'check') {
    await click(page, 'ai-check')
    await click(page, 'ai-close')
  } else await click(page, `ai-${ai}`)
  await screen(page, 'hyp')
}
const READ_RIGHT = { rs1: 2, rs2: 1, rs3: 0, rs4: 1, ri1: 1, ri2: 2, ri3: 0, ri4: 1, ro1: 0, ro2: 1, ro3: 0, ro4: 0, rv1: 1, rv3: 1, rv4: 0, rv5: 0 }

async function hyp(page, mode, forceMain) {
  const ids = await page.locator('[data-testid^="mrow-"]').evaluateAll((els) => els.map((e) => e.dataset.testid.slice(5)))
  const net = { H1: 0, H2: 0, H3: 0, H4: 0 }
  for (const id of ids) {
    if (mode === 'right') {
      for (const h of H) {
        const k = CARDS[id].key[h] ?? 0
        net[h] += k
        await click(page, `m-${id}-${h}-${k}`)
      }
    } else await click(page, `fill-${id}`)
  }
  const verdict = (h) => (net[h] <= -1 ? 'reject' : net[h] >= 2 ? 'keep' : 'unsure')
  for (const h of H) await click(page, `v-${h}-${mode === 'right' ? verdict(h) : h === forceMain ? 'keep' : 'unsure'}`)
  await click(page, `main-${forceMain}`)
  await click(page, 'hyp-next')
  await screen(page, 'rec')
  return ids
}
async function rec(page, layers, picks) {
  for (const [L, o] of Object.entries(layers)) await click(page, `layer-${L}-${o}`)
  for (const p of picks) await click(page, `pick-${p}`)
  await click(page, 'rec-submit')
  await screen(page, 'result')
  return Number((await t(page, 'total').textContent()).match(/\d+/)[0])
}
const BEST = { target: 'young', product: 'C', price: 'match', channel: 'cold', message: 'awake', kpi: 'rebuy', scale: 'pilot', risk: 'dist' }
const WORST = { target: 'office', product: 'A', price: 'premium', channel: 'tv', message: 'bogo', kpi: 'likes', scale: 'national', risk: 'none' }
async function finish(page, postMode, fb = true) {
  for (const r of ['r_best', 'r_weak', 'r_skill']) await click(page, `${r}-1`)
  await click(page, 'to-career-r')
  await screen(page, 'career')
  await click(page, 'to-post')
  await screen(page, 'post')
  await quiz(page, 'post', postMode)
  await t(page, 'post-score').waitFor()
  await click(page, 'to-feedback')
  await screen(page, 'feedback')
  if (!fb) return
  await click(page, 'fb-submit') // thiếu thông tin: phải báo lỗi, không đi tiếp
  check('feedback: chặn khi thiếu', await t(page, 'screen-feedback').isVisible())
  for (const r of ['f_clear', 'f_useful', 'f_real', 'f_fun']) await click(page, `${r}-4`)
  await click(page, 'nps-9')
  await t(page, 'fb-hardest').selectOption('Bảng giả thuyết')
  await t(page, 'fb-learned').fill('Bot: dữ liệu phải sạch trước khi kết luận.')
  await t(page, 'fb-improve').fill('Bot: nên có ví dụ cho bảng giả thuyết, chữ "quả" và ký tự ; , " để thử.')
  await t(page, 'fb-like').fill('Bot thích phần phỏng vấn')
  await click(page, 'fb-submit')
  await screen(page, 'career')
  await t(page, 'final-code').waitFor()
}
async function waitSynced(page, n) {
  await page.waitForFunction((n) => document.querySelector('[data-testid="sync"]')?.textContent?.includes(`Đã lưu ${n}/4`), n, { timeout: 8000 }).catch(() => {})
  return (await t(page, 'sync').textContent()).trim()
}
async function overflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
}

// ---- kịch bản ----
const run = async () => {
  const browser = await chromium.launch()
  const codes = {}

  // 1. Người chơi giỏi: bán hàng + phỏng vấn
  {
    const page = await fresh(browser)
    await shot(page, '01-intro')
    codes.expert = await intro(page)
    await shot(page, '02-pre')
    await quiz(page, 'pre', 'wrong')
    await screen(page, 'brief')
    await brief(page, ['seg', 'tried'])
    await plan(page, ['sales', 'interview'])
    check('expert: không có khảo sát thì bỏ qua làm sạch', await t(page, 'screen-read').isVisible())
    await shot(page, '03-read')
    await read(page, 'right', 'check')
    await hyp(page, 'right', 'H3')
    await shot(page, '04-hyp')
    const total = await rec(page, BEST, ['e_sales_age', 'e_int_need'])
    await shot(page, '05-result')
    check('expert: điểm ≥ 85', total >= 85, `(${total})`)
    await finish(page, 'right')
    await shot(page, '06-career')
    check('expert: gửi đủ 4 phần', (await waitSynced(page, 4)).includes('4/4'))
    await page.context().close()
  }

  // 2. Người chơi chọn khảo sát + quan sát, làm sạch chuẩn
  {
    const page = await fresh(browser)
    codes.cleaner = await intro(page)
    await quiz(page, 'pre', 'right')
    await brief(page, ['tried', 'occ'])
    await plan(page, ['survey', 'observe'])
    await shot(page, '07-clean')
    await clean(page, 'perfect')
    check('cleaner: ngân sách còn 0 sau 2 lần hỏi field', (await t(page, 'budget').textContent()).trim() === '0')
    await read(page, 'right', 'ignore')
    await hyp(page, 'right', 'H3')
    const total = await rec(page, BEST, ['e_obs_choice', 'e_sv_adult'])
    check('cleaner: điểm ≥ 75', total >= 75, `(${total})`)
    await finish(page, 'right')
    await waitSynced(page, 4)
    await page.context().close()
  }

  // 3. Người chơi yếu (chế độ test): đọc sai, tin AI, khuyến nghị lệch
  {
    const page = await fresh(browser, { test: true })
    codes.weak = await intro(page)
    await quiz(page, 'pre', 'wrong')
    await brief(page, ['occ', 'seg'])
    await plan(page, ['survey', 'sales'])
    await clean(page, 'bad')
    await read(page, 'wrong', 'use')
    await hyp(page, 'wrong', 'H1')
    const first2 = await page.locator('[data-testid^="pick-"]').evaluateAll((els) => els.slice(0, 2).map((e) => e.dataset.testid.slice(5)))
    const total = await rec(page, WORST, first2)
    check('weak: điểm < 50', total < 50, `(${total})`)
    const bad = await page.locator('.l-bad').count()
    check('weak: kết quả chỉ ra nhiều chỗ sai', bad >= 8, `(${bad} dòng ✗)`)
    await finish(page, 'wrong')
    await waitSynced(page, 4)
    await page.context().close()
  }

  // 4. Không đồng ý: chơi được nhưng không gửi gì
  {
    const page = await fresh(browser)
    codes.noconsent = await intro(page, false)
    await quiz(page, 'pre', 'right')
    await screen(page, 'brief')
    check('no-consent: không gửi', (await t(page, 'sync').textContent()).match(/Tắt|Off/))
    await page.context().close()
  }

  // 5. Điều hướng: làm lại từ bước kế hoạch hoàn tiền
  {
    const page = await fresh(browser)
    await intro(page, false)
    await quiz(page, 'pre', 'right')
    await brief(page, ['seg', 'tried'])
    await plan(page, ['sales', 'observe'])
    await click(page, 'step-plan')
    check('nav: ngân sách sau khi chọn 2 phương pháp = 20', (await t(page, 'budget').textContent()).trim() === '20')
    await click(page, 'reset-step')
    await click(page, 'confirm-reset')
    check('nav: làm lại thì hoàn ngân sách 100', (await t(page, 'budget').textContent()).trim() === '100')
    check('nav: bài đầu vào bị khóa', await (async () => {
      await click(page, 'step-pre')
      return t(page, 'pre-continue').isVisible()
    })())
    await page.context().close()
  }

  // 6. Điện thoại
  {
    const page = await fresh(browser, { device: devices['iPhone 13'] })
    codes.mobile = await intro(page)
    await quiz(page, 'pre', 'right')
    await brief(page, ['seg', 'tried'])
    await plan(page, ['interview', 'survey'])
    await clean(page, 'perfect')
    await read(page, 'right', 'check')
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/m1-hyp.png` })
    await hyp(page, 'right', 'H3')
    const total = await rec(page, BEST, ['e_int_need', 'e_sv_adult'])
    check('mobile: điểm ≥ 85', total >= 85, `(${total})`)
    const ov = await overflow(page)
    check('mobile: không tràn ngang', ov <= 1, `(${ov}px)`)
    await finish(page, 'right')
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/m2-career.png` })
    await waitSynced(page, 4)
    await page.context().close()
  }
  await browser.close()

  // ---- Excel ----
  if (!KEY) {
    errors.push('Thiếu EXPORT_KEY: bỏ qua kiểm tra Excel')
  } else {
    const wrong = await fetch(`${BASE}api/export?key=wrong`)
    check('excel: sai khóa bị từ chối', wrong.status === 401)
    const load = async (q) => {
      const r = await fetch(`${BASE}api/export?key=${encodeURIComponent(KEY)}${q}`)
      check(`excel${q}: tải được`, r.ok && (r.headers.get('content-type') || '').includes('spreadsheetml'))
      const wb = new ExcelJS.Workbook()
      await wb.xlsx.load(Buffer.from(await r.arrayBuffer()))
      return wb
    }
    const rowsOf = (ws) => {
      const head = ws.getRow(1).values
      const out = []
      ws.eachRow((row, i) => {
        if (i === 1) return
        const o = {}
        row.values.forEach((v, j) => (o[head[j]] = v))
        out.push(o)
      })
      return out
    }
    const wb = await load('')
    const sum = rowsOf(wb.getWorksheet('Tổng hợp'))
    const by = (c) => sum.find((r) => r['Mã phiên'] === c)
    const e = by(codes.expert)
    check('excel: có phiên expert', !!e)
    check('excel: expert đầu 0/5, cuối 5/5, tiến bộ 5', e && e['Đầu vào (/5)'] === 0 && e['Cuối (/5)'] === 5 && e['Tiến bộ (câu)'] === 5, JSON.stringify(e && [e['Đầu vào (/5)'], e['Cuối (/5)']]))
    check('excel: expert có góp ý nguyên văn', e && String(e['Góp ý cải tiến']).includes('"quả"'))
    check('excel: expert đủ 4 phần', e && e['Phần đã gửi'] === 'đầu, game, cuối, góp ý')
    const c = by(codes.cleaner)
    check('excel: cleaner đầu 5 cuối 5', c && c['Đầu vào (/5)'] === 5 && c['Cuối (/5)'] === 5)
    check('excel: phiên test bị loại mặc định', !by(codes.weak))
    check('excel: phiên không đồng ý không có', !by(codes.noconsent))
    check('excel: mobile có mặt', !!by(codes.mobile))
    const g = rowsOf(wb.getWorksheet('Lựa chọn game')).find((r) => r['Mã phiên'] === codes.cleaner)
    check('excel: cleaner loại đúng 4 dòng', g && g['Dòng đã loại'] === 'R04, R06, R07, R10', g && g['Dòng đã loại'])
    const qz = rowsOf(wb.getWorksheet('Kiểm tra đầu-cuối')).find((r) => r['Mã phiên'] === codes.expert)
    check('excel: expert câu Dùng AI sai→đúng', qz && qz['Dùng AI: trước'] === 'Sai' && qz['Dùng AI: sau'] === 'Đúng')
    check('excel: có sheet Thống kê', !!wb.getWorksheet('Thống kê'))
    const det = rowsOf(wb.getWorksheet('Chi tiết từng phiên')).filter((r) => r['Mã phiên'] === codes.cleaner)
    check('excel: chi tiết có lựa chọn đọc số + kết quả', det.some((r) => r['Bước'] === 'Đọc báo cáo' && r['Kết quả'] === 'Đúng'), `(${det.length} dòng)`)
    check('excel: chi tiết có 8 tầng khuyến nghị', det.filter((r) => r['Bước'] === 'Khuyến nghị').length >= 8)
    check('excel: chi tiết có thời gian từng bước', det.some((r) => r['Bước'] === 'Thời gian'))
    check('excel: chi tiết có câu đầu vào và cuối', det.filter((r) => r['Phần'] === 'Đầu vào').length >= 5 && det.filter((r) => r['Phần'] === 'Cuối').length >= 5)
    check('excel: tổng thời gian phiên có số', typeof c?.['Tổng thời gian cả phiên (phút)'] === 'number')
    const allNames = sum.map((r) => JSON.stringify(r)).join(' ')
    check('excel: không có email/IP', !/@|\d+\.\d+\.\d+\.\d+/.test(allNames))
    const wbT = await load('&include_test=1')
    const w = rowsOf(wbT.getWorksheet('Tổng hợp')).find((r) => r['Mã phiên'] === codes.weak)
    check('excel: include_test=1 có phiên weak', !!w)
    check('excel: weak tiến bộ 0', w && w['Tiến bộ (câu)'] === 0)
  }

  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name} ${r.detail}`)
  console.log('codes', JSON.stringify(codes))
  if (errors.length) {
    console.log('\nLỖI:\n' + errors.join('\n'))
    process.exit(1)
  }
  console.log('\nALL PASS')
}
run().catch((e) => {
  console.error(e)
  console.log(errors.join('\n'))
  process.exit(1)
})
