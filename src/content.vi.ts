// Toàn bộ nội dung chữ và dữ liệu của game (bản 2).
// Số liệu thị trường: theleader.vn (4/2018). Mọi dữ liệu nghiên cứu (khảo sát, phỏng vấn, quan sát, bán hàng) là GIẢ LẬP.

export const SOURCE_URL =
  'https://theleader.vn/ca-phe-hoa-tan-ban-ngay-cang-kem-vinacafe-trong-cho-vao-san-pham-khong-lam-tu-ca-phe-d31528.html'

export const DISCLAIMER =
  'Số liệu thị trường theo báo chí (The Leader, 4/2018). Dữ liệu nghiên cứu trong game là giả lập, không phải kết quả thật của Vinacafé.'

export const START_BUDGET = 100
/** Mỗi lần hỏi lại field team về một dòng khảo sát tốn 5 điểm ngân sách. */
export const FIELD_COST = 5

// =====================================================================
// Kiểm tra đầu vào / cuối (cùng bộ câu hỏi, để so sánh)
// =====================================================================
export interface QuizQ {
  id: string
  q: string
  /** Bảng hoặc tình huống ngắn đi kèm câu hỏi. */
  context?: string[]
  table?: { head: string[]; rows: (string | number)[][] }
  options: string[]
  correct?: number // index; undefined = câu tự đánh giá
  topic: string
}

export const QUIZ: QuizQ[] = [
  {
    id: 'k1',
    topic: 'Làm sạch dữ liệu',
    q: 'Khảo sát chi tiêu cà phê mỗi tháng (người làm thường mất khoảng 5 phút). Xử lý 4 dòng dưới đây thế nào là đúng?',
    table: {
      head: ['Mã', 'Tuổi', 'Chi/tháng (nghìn đ)', 'Thời gian làm (giây)', 'Ghi chú của field team'],
      rows: [
        ['A', 24, 300, 290, ''],
        ['B', 23, 4500, 310, 'Mua cho cả phòng mỗi sáng'],
        ['C', 240, 250, 280, ''],
        ['D', 22, 500, 25, ''],
      ],
    },
    options: [
      'Loại B và D, rồi sửa tuổi của C thành 24',
      'Giữ B, loại D, hỏi lại field về tuổi C',
      'Loại cả B, C và D vì cả ba đều bất thường',
      'Giữ cả B và C, chỉ loại D vì làm quá nhanh',
    ],
    correct: 1,
  },
  {
    id: 'k2',
    topic: 'Đọc phỏng vấn',
    q: 'Bạn đoán khách bỏ một hãng sữa chua vì "giá cao". Phỏng vấn 8 người: 2 người nhắc tới giá, 6 người nói đã chuyển sang loại sữa chua uống mang theo được. Nên ghi kết luận gì?',
    options: [
      'Giá vẫn là lý do chính, vì người ta thường ngại nói thẳng chuyện tiền',
      'Chưa ghi được gì, phải khảo sát vài trăm người rồi mới kết luận',
      'Lý do nổi bật là tiện mang theo (6/8); giá chỉ là lý do phụ (2/8)',
      'Hai lý do quan trọng ngang nhau, nên vừa giảm giá vừa đổi bao bì',
    ],
    correct: 2,
  },
  {
    id: 'k3',
    topic: 'Kiểm tra giả thuyết',
    q: 'Giả thuyết: "Khách bỏ app giao đồ ăn X vì phí ship cao." Bằng chứng nào làm giả thuyết này YẾU ĐI nhiều nhất?',
    options: [
      '60% khách đã bỏ app gật đầu khi được hỏi "Phí ship có cao không?"',
      'Phí ship của X cao hơn đối thủ trung bình 5.000 đồng mỗi đơn',
      'Khách bỏ app tập trung ở các quận xa, nơi phí ship cao nhất',
      'Miễn phí ship 1 tháng cho khách cũ, số người quay lại không đổi',
    ],
    correct: 3,
  },
  {
    id: 'k4',
    topic: 'Dùng AI',
    q: 'Bạn nhờ AI tính tỷ lệ "muốn mua lại" từ file 300 dòng. AI trả lời 62% và giải thích cách tính rất mạch lạc. Trước khi đưa vào slide, nên làm gì?',
    options: [
      'Tự đếm lại trên file bằng Excel, xem AI có đọc đủ 300 dòng không',
      'Dùng luôn, vì AI đã nêu rõ cách tính nên ai cũng kiểm tra lại được',
      'Hỏi thêm một AI khác; nếu cũng ra khoảng 62% thì có thể dùng',
      'Ghi "khoảng 60%" cho an toàn, phòng khi AI tính lệch một chút',
    ],
    correct: 0,
  },
  {
    id: 'k5',
    topic: 'Năng lực cần chuẩn bị',
    q: 'Một bạn năm nhất muốn xin thực tập trợ lý nghiên cứu thị trường sau 2 năm nữa. Nên ưu tiên luyện nhóm kỹ năng nào trước?',
    options: [
      'Thiết kế đồ họa và viết nội dung để làm slide báo cáo cho đẹp',
      'Thuyết trình trước đám đông, vì công việc chủ yếu là trình bày',
      'Excel (lọc, Pivot), thống kê cơ bản, thói quen soát lại số',
      'Viết câu lệnh cho AI, vì AI sẽ làm thay toàn bộ phần xử lý dữ liệu',
    ],
    correct: 2,
  },
]

export const KNOWLEDGE_QS = QUIZ.filter((q) => q.correct !== undefined)

// =====================================================================
// Brief
// =====================================================================
export const BRIEF_FACTS = [
  'Doanh thu mảng cà phê năm 2017 khoảng 1.710 tỷ đồng, giảm hơn 400 tỷ so với 2016.',
  'Doanh thu nội địa giảm gần 16%.',
  'Wake-up cà phê giảm 7,5%.',
  'Dòng cà phê phin "de Nam" chưa đem lại hiệu quả.',
  'Thị trường cà phê hòa tan nói chung cũng đang giảm.',
]

export interface BriefQ {
  id: string
  q: string
  a: string
  card: string
}
export const BRIEF_ASK_LIMIT = 2
export const BRIEF_QS: BriefQ[] = [
  { id: 'seg', q: 'Doanh số giảm ở nhóm khách nào?', a: 'Bên mình thấy nhóm dưới 30 tuổi yếu rõ hơn.', card: 'b_seg' },
  { id: 'tried', q: 'Bên mình đã thử những gì rồi?', a: 'Khuyến mãi liên tục cả năm, và ra dòng phin de Nam.', card: 'b_tried' },
  { id: 'occ', q: 'Khách dùng cà phê hòa tan vào dịp nào?', a: 'Chủ yếu buổi sáng ở văn phòng, và khi thức khuya.', card: 'b_occ' },
]

// =====================================================================
// Giả thuyết
// =====================================================================
export const HYPS = [
  { id: 'H1', short: 'Khuyến mãi yếu', long: 'Doanh số giảm vì khuyến mãi chưa đủ hấp dẫn.' },
  { id: 'H2', short: 'Không biết thương hiệu', long: 'Người trẻ ít thấy quảng cáo nên không biết hoặc quên Vinacafé.' },
  {
    id: 'H3',
    short: 'Nhu cầu người trẻ đã đổi',
    long: 'Người trẻ coi cà phê hòa tan là đồ của người lớn, mất công pha; họ cần thứ tỉnh nhanh, uống lạnh ngay.',
  },
  { id: 'H4', short: 'Giá cao', long: 'Cà phê hòa tan bị thấy là đắt so với lựa chọn khác.' },
] as const
export type HypId = (typeof HYPS)[number]['id']
export const HYP_IDS: HypId[] = ['H1', 'H2', 'H3', 'H4']

// =====================================================================
// Phương pháp nghiên cứu (chỉ các phương pháp có số liệu / ý kiến thật để đọc)
// =====================================================================
export type MethodId = 'sales' | 'interview' | 'survey' | 'observe'
export interface Method {
  id: MethodId
  name: string
  cost: number
  kind: 'Định lượng' | 'Định tính'
  gives: string
  desc: string
  /** Báo cáo cho bạn đọc gì. */
  read: string
}

export const METHODS: Method[] = [
  {
    id: 'sales',
    name: 'Phân tích số liệu bán hàng nội bộ',
    cost: 40,
    kind: 'Định lượng',
    gives: 'Con số: ai mua ít đi, khuyến mãi có tác dụng không',
    desc: 'Đọc 2 năm dữ liệu bán lẻ theo nhóm tuổi (từ thẻ thành viên) và chi khuyến mãi theo quý.',
    read: '2 bảng số, 1 biểu đồ',
  },
  {
    id: 'interview',
    name: 'Phỏng vấn sâu 8 người trẻ',
    cost: 45,
    kind: 'Định tính',
    gives: 'Lý do: vì sao họ uống hoặc bỏ',
    desc: 'Phỏng vấn 1-1, 45 phút/người. Bạn nhận 8 bản ghi tóm tắt và phải tự đếm chủ đề.',
    read: '8 bản ghi phỏng vấn',
  },
  {
    id: 'survey',
    name: 'Khảo sát online 300 người',
    cost: 50,
    kind: 'Định lượng',
    gives: 'Con số trên mẫu lớn: nhận biết, đánh giá giá, ý định mua lại',
    desc: 'Nhận file thô. Phải làm sạch trước khi đọc kết quả. Hỏi lại field về một dòng tốn 5 điểm.',
    read: 'File thô + bảng kết quả',
  },
  {
    id: 'observe',
    name: 'Quan sát tại 3 cửa hàng tiện lợi',
    cost: 40,
    kind: 'Định tính',
    gives: 'Hành vi thật: người trẻ cầm gì, hàng đặt ở đâu, giá bao nhiêu',
    desc: 'Đứng quan sát giờ cao điểm, ghi lại từng lượt mua đồ uống của khách dưới 30 tuổi.',
    read: 'Phiếu đếm + sơ đồ kệ',
  },
]

// =====================================================================
// Thẻ bằng chứng
// key: quan hệ THẬT của nội dung thẻ với từng giả thuyết (+1 ủng hộ, -1 bác bỏ, 0 không liên quan). Ẩn với người chơi.
// distorted: thẻ ghi sai do đọc nhầm số (người chơi không biết cho tới phần kết quả).
// =====================================================================
export interface Card {
  id: string
  source: string
  text: string
  key: Partial<Record<HypId, 1 | -1>>
  distorted?: boolean
  why?: string // giải thích khi chấm
}

export const CARDS: Record<string, Card> = {
  // Brief
  b_seg: { id: 'b_seg', source: 'Khách hàng (brief)', text: 'Theo khách, nhóm dưới 30 tuổi giảm rõ hơn các nhóm khác.', key: { H3: 1 } },
  b_tried: {
    id: 'b_tried',
    source: 'Khách hàng (brief)',
    text: 'Khách đã khuyến mãi liên tục cả năm mà doanh số vẫn giảm.',
    key: { H1: -1 },
  },
  b_occ: {
    id: 'b_occ',
    source: 'Khách hàng (brief)',
    text: 'Dịp dùng chính: buổi sáng ở văn phòng và khi thức khuya.',
    key: {},
    why: 'Đây là bối cảnh, chưa nói gì về lý do giảm.',
  },

  // Sales
  e_sales_age: {
    id: 'e_sales_age',
    source: 'Số liệu bán hàng',
    text: '2017 so với 2016: nhóm 18-24 tuổi giảm 22%, nhóm 40+ chỉ giảm 3%.',
    key: { H3: 1 },
  },
  x_sales_old: {
    id: 'x_sales_old',
    source: 'Số liệu bán hàng',
    text: 'Nhóm 40+ giảm mạnh nhất, nhóm trẻ gần như không đổi.',
    key: { H3: -1 },
    distorted: true,
    why: 'Đọc ngược bảng: 18-24 mới là nhóm giảm mạnh nhất (−22%).',
  },
  x_sales_mid: {
    id: 'x_sales_mid',
    source: 'Số liệu bán hàng',
    text: 'Nhóm 30-39 giảm mạnh nhất.',
    key: {},
    distorted: true,
    why: 'Nhóm 30-39 chỉ giảm 7%. Nhóm 18-24 giảm 22%.',
  },
  e_sales_promo: {
    id: 'e_sales_promo',
    source: 'Số liệu bán hàng',
    text: 'Chi khuyến mãi tăng từ 18 lên 38 tỷ/quý, doanh số vẫn đi từ 100 xuống 93.',
    key: { H1: -1 },
  },
  x_promo_up: {
    id: 'x_promo_up',
    source: 'Số liệu bán hàng',
    text: 'Khuyến mãi còn thấp, cần tăng thêm mới kéo được doanh số.',
    key: { H1: 1 },
    distorted: true,
    why: 'Khuyến mãi đã tăng hơn gấp đôi mà doanh số vẫn giảm. Bảng không ủng hộ "tăng thêm".',
  },
  x_promo_cut: {
    id: 'x_promo_cut',
    source: 'Số liệu bán hàng',
    text: 'Doanh số giảm vì khuyến mãi bị cắt giảm trong năm.',
    key: { H1: 1 },
    distorted: true,
    why: 'Khuyến mãi không bị cắt, mà tăng đều mỗi quý.',
  },

  // Interview
  e_int_need: {
    id: 'e_int_need',
    source: 'Phỏng vấn sâu',
    text: '7/8 người cần thứ giúp tỉnh nhanh khi học hoặc làm khuya.',
    key: { H3: 1 },
  },
  x_int_need: {
    id: 'x_int_need',
    source: 'Phỏng vấn sâu',
    text: 'Chỉ 3/8 người nhắc tới nhu cầu tỉnh táo.',
    key: {},
    distorted: true,
    why: 'Đếm thiếu: 7/8 người (tất cả trừ P5) nhắc tới cần tỉnh nhanh.',
  },
  e_int_reason: {
    id: 'e_int_reason',
    source: 'Phỏng vấn sâu',
    text: 'Lý do bỏ: cà phê gói là "đồ người lớn", ngọt, mất công pha; họ thích lon lạnh uống ngay.',
    key: { H3: 1 },
  },
  x_int_price: {
    id: 'x_int_price',
    source: 'Phỏng vấn sâu',
    text: 'Lý do bỏ chính là giá đắt.',
    key: { H4: 1 },
    distorted: true,
    why: 'Chỉ 1/8 người (P3) nhắc tới giá.',
  },
  x_int_ads: {
    id: 'x_int_ads',
    source: 'Phỏng vấn sâu',
    text: 'Lý do bỏ chính là ít thấy quảng cáo.',
    key: { H2: 1 },
    distorted: true,
    why: 'Không ai trong 8 người nhắc tới quảng cáo; ai cũng biết Vinacafé.',
  },
  e_int_price: {
    id: 'e_int_price',
    source: 'Phỏng vấn sâu',
    text: 'Chỉ 1/8 người nhắc tới giá hoặc khuyến mãi.',
    key: { H1: -1, H4: -1 },
  },
  x_int_price_many: {
    id: 'x_int_price_many',
    source: 'Phỏng vấn sâu',
    text: '5/8 người phàn nàn về giá hoặc khuyến mãi.',
    key: { H1: 1, H4: 1 },
    distorted: true,
    why: 'Đếm nhầm: chỉ P3 nhắc tới giá. "Ngọt" không phải là "giá".',
  },

  // Observe
  e_obs_choice: {
    id: 'e_obs_choice',
    source: 'Quan sát điểm bán',
    text: '120 lượt mua của khách dưới 30 tuổi: 38% lấy nước tăng lực lon lạnh, 3% lấy cà phê gói.',
    key: { H3: 1 },
  },
  x_obs_choice: {
    id: 'x_obs_choice',
    source: 'Quan sát điểm bán',
    text: 'Khách dưới 30 tuổi lấy cà phê gói nhiều ngang nước tăng lực.',
    key: { H3: -1 },
    distorted: true,
    why: 'Phiếu đếm: 46 lượt tăng lực (38%) so với 4 lượt cà phê gói (3%).',
  },
  e_obs_place: {
    id: 'e_obs_place',
    source: 'Quan sát điểm bán',
    text: 'Cả 3 cửa hàng: nước tăng lực ở tủ mát cạnh quầy, cà phê gói ở kệ khô cuối cửa hàng.',
    key: { H3: 1 },
  },
  x_obs_place: {
    id: 'x_obs_place',
    source: 'Quan sát điểm bán',
    text: 'Cà phê gói được bày ở vị trí dễ thấy như nước tăng lực.',
    key: {},
    distorted: true,
    why: 'Sơ đồ kệ cho thấy cà phê gói ở kệ khô cuối cửa hàng, xa quầy.',
  },
  e_obs_price: {
    id: 'e_obs_price',
    source: 'Quan sát điểm bán',
    text: 'Một gói cà phê hòa tan khoảng 3.500đ, rẻ hơn một lon tăng lực khoảng 10.000đ.',
    key: { H4: -1 },
  },
  x_obs_price: {
    id: 'x_obs_price',
    source: 'Quan sát điểm bán',
    text: 'Cà phê gói đắt hơn nước tăng lực.',
    key: { H4: 1 },
    distorted: true,
    why: 'Bảng giá: gói cà phê 3.500đ, lon tăng lực 10.000đ.',
  },

  // Survey
  e_sv_aware: {
    id: 'e_sv_aware',
    source: 'Khảo sát 300 người',
    text: '92% người 18-25 tuổi nhận ra thương hiệu Vinacafé.',
    key: { H2: -1 },
  },
  x_sv_aware: {
    id: 'x_sv_aware',
    source: 'Khảo sát 300 người',
    text: 'Chỉ 29% người 18-25 tuổi biết Vinacafé.',
    key: { H2: 1 },
    distorted: true,
    why: '29% là tỷ lệ "đã uống trong tháng qua", không phải tỷ lệ nhận biết (92%).',
  },
  e_sv_price: {
    id: 'e_sv_price',
    source: 'Khảo sát 300 người',
    text: 'Đánh giá giá cả trung bình 3,3/5 (5 = rất hợp lý): giá không phải rào cản lớn.',
    key: { H4: -1 },
  },
  x_sv_price: {
    id: 'x_sv_price',
    source: 'Khảo sát 300 người',
    text: 'Người trẻ chê giá cà phê hòa tan đắt.',
    key: { H4: 1 },
    distorted: true,
    why: 'Thang 5 = rất hợp lý; 3,3 nghiêng về hợp lý, không phải "đắt".',
  },
  e_sv_adult: {
    id: 'e_sv_adult',
    source: 'Khảo sát 300 người',
    text: '"Cà phê hòa tan là đồ của người lớn": nhóm 18-25 đồng ý 4,4/5, nhóm 35+ chỉ 2,9/5.',
    key: { H3: 1 },
  },
  x_sv_adult: {
    id: 'x_sv_adult',
    source: 'Khảo sát 300 người',
    text: 'Nhóm trẻ và nhóm lớn tuổi nhìn cà phê hòa tan giống nhau.',
    key: {},
    distorted: true,
    why: 'Chênh 4,4 và 2,9 là khác biệt rõ.',
  },
  e_sv_rebuy: {
    id: 'e_sv_rebuy',
    source: 'Khảo sát (bảng bạn đã làm sạch)',
    text: 'Nhóm 18-25 muốn mua lại thấp: khoảng 2,0/5.',
    key: { H3: 1 },
  },
  x_sv_rebuy: {
    id: 'x_sv_rebuy',
    source: 'Khảo sát (bảng chưa sạch)',
    text: 'Nhóm 18-25 muốn mua lại ở mức trung bình (khoảng 3,0/5).',
    key: {},
    distorted: true,
    why: 'Bảng còn dòng trùng / làm ẩu / mâu thuẫn làm số mua lại bị đội lên.',
  },

  // Câu tổng hợp (insight)
  e_sales_trend: {
    id: 'e_sales_trend',
    source: 'Số liệu bán hàng',
    text: 'Càng trẻ càng giảm mạnh: 18-24 giảm 22%, 25-29 giảm 16%, 40+ chỉ giảm 3%.',
    key: { H3: 1 },
  },
  x_sales_flat: {
    id: 'x_sales_flat',
    source: 'Số liệu bán hàng',
    text: 'Mọi nhóm tuổi giảm gần như nhau.',
    key: { H3: -1 },
    distorted: true,
    why: 'Mức giảm chênh rất xa: 22% ở nhóm 18-24, chỉ 3% ở nhóm 40+.',
  },
  e_sales_syn: {
    id: 'e_sales_syn',
    source: 'Số liệu bán hàng (tổng hợp)',
    text: 'Mất khách chủ yếu ở người trẻ, và khuyến mãi không kéo lại được. Cần tìm hiểu vì sao người trẻ không còn muốn sản phẩm.',
    key: { H1: -1, H3: 1 },
  },
  x_sales_syn_promo: {
    id: 'x_sales_syn_promo',
    source: 'Số liệu bán hàng (tổng hợp)',
    text: 'Doanh số giảm vì khuyến mãi chưa đủ; nên tăng khuyến mãi cho nhóm trẻ.',
    key: { H1: 1 },
    distorted: true,
    why: 'Khuyến mãi đã tăng hơn gấp đôi mà doanh số vẫn giảm.',
  },
  x_sales_syn_market: {
    id: 'x_sales_syn_market',
    source: 'Số liệu bán hàng (tổng hợp)',
    text: 'Cả thị trường đi xuống, nhãn hàng không làm được gì.',
    key: { H3: -1 },
    distorted: true,
    why: 'Nhóm 40+ gần như giữ nguyên; mức giảm tập trung ở người trẻ.',
  },
  x_sales_syn_price: {
    id: 'x_sales_syn_price',
    source: 'Số liệu bán hàng (tổng hợp)',
    text: 'Số bán hàng cho thấy người trẻ chê giá.',
    key: { H4: 1 },
    distorted: true,
    why: 'Số bán hàng chỉ cho biết "ai" giảm, không cho biết "vì sao". Bảng không có thông tin về giá.',
  },
  e_int_syn: {
    id: 'e_int_syn',
    source: 'Phỏng vấn sâu (tổng hợp)',
    text: 'Người trẻ vẫn cần tỉnh táo khi học, làm khuya; nhưng cà phê gói là "đồ người lớn", phải pha. Họ chọn lon lạnh uống ngay. Đối thủ thật là nước tăng lực.',
    key: { H3: 1 },
  },
  x_int_syn_ads: {
    id: 'x_int_syn_ads',
    source: 'Phỏng vấn sâu (tổng hợp)',
    text: 'Người trẻ không biết Vinacafé, cần quảng cáo nhiều hơn.',
    key: { H2: 1 },
    distorted: true,
    why: 'Ai cũng biết thương hiệu; không ai nhắc tới quảng cáo.',
  },
  x_int_syn_need: {
    id: 'x_int_syn_need',
    source: 'Phỏng vấn sâu (tổng hợp)',
    text: 'Người trẻ không còn cần tỉnh táo như trước.',
    key: {},
    distorted: true,
    why: '7/8 người vẫn cần tỉnh nhanh. Nhu cầu còn đó, chỉ là họ đổi sang sản phẩm khác.',
  },
  x_int_syn_price: {
    id: 'x_int_syn_price',
    source: 'Phỏng vấn sâu (tổng hợp)',
    text: 'Chỉ cần giảm giá, tặng kèm là người trẻ quay lại.',
    key: { H1: 1, H4: 1 },
    distorted: true,
    why: 'Chỉ 1/8 người nhắc tới giá hoặc khuyến mãi.',
  },
  e_obs_syn: {
    id: 'e_obs_syn',
    source: 'Quan sát điểm bán (tổng hợp)',
    text: 'Cà phê gói rẻ hơn mà vẫn thua: người trẻ lấy đồ lạnh uống ngay ở tủ mát cạnh quầy, còn cà phê gói nằm ở kệ khô cuối cửa hàng.',
    key: { H3: 1, H4: -1 },
  },
  x_obs_syn_price: {
    id: 'x_obs_syn_price',
    source: 'Quan sát điểm bán (tổng hợp)',
    text: 'Cà phê gói bán kém vì đắt hơn tăng lực.',
    key: { H4: 1 },
    distorted: true,
    why: 'Gói cà phê rẻ hơn: 3.500đ so với 10.000đ một lon.',
  },
  x_obs_syn_shelf: {
    id: 'x_obs_syn_shelf',
    source: 'Quan sát điểm bán (tổng hợp)',
    text: 'Chỉ cần dời kệ cà phê gói lên gần quầy là xong.',
    key: {},
    distorted: true,
    why: 'Vị trí kệ chỉ là một phần. Người trẻ còn muốn đồ lạnh, uống ngay, không phải pha.',
  },
  x_obs_syn_traffic: {
    id: 'x_obs_syn_traffic',
    source: 'Quan sát điểm bán (tổng hợp)',
    text: 'Người trẻ ít vào cửa hàng tiện lợi nên không thấy sản phẩm.',
    key: { H2: 1 },
    distorted: true,
    why: 'Phiếu đếm có 120 lượt mua của khách dưới 30 tuổi.',
  },
  e_sv_syn: {
    id: 'e_sv_syn',
    source: 'Khảo sát 300 người (tổng hợp)',
    text: 'Người trẻ biết thương hiệu, không thấy đắt, nhưng thấy cà phê hòa tan "không dành cho mình". Vấn đề là hình ảnh và sự phù hợp, không phải nhận biết hay giá.',
    key: { H2: -1, H3: 1, H4: -1 },
  },
  x_sv_syn_aware: {
    id: 'x_sv_syn_aware',
    source: 'Khảo sát 300 người (tổng hợp)',
    text: 'Ưu tiên số một là quảng cáo để tăng nhận biết.',
    key: { H2: 1 },
    distorted: true,
    why: '92% người trẻ đã nhận ra thương hiệu.',
  },
  x_sv_syn_price: {
    id: 'x_sv_syn_price',
    source: 'Khảo sát 300 người (tổng hợp)',
    text: 'Giá 3,3 chưa tới 4, nên giảm giá là ưu tiên số một.',
    key: { H4: 1 },
    distorted: true,
    why: 'Thang 5 = rất hợp lý; 3,3 nghiêng về hợp lý. Giá không phải rào cản chính.',
  },
  x_sv_syn_same: {
    id: 'x_sv_syn_same',
    source: 'Khảo sát 300 người (tổng hợp)',
    text: 'Hai nhóm tuổi nghĩ gần như nhau, cứ giữ chiến lược cũ.',
    key: { H3: -1 },
    distorted: true,
    why: '"Đồ người lớn": nhóm trẻ 4,4, nhóm 35+ 2,9. Khác biệt rõ.',
  },

  // AI
  a_ai: {
    id: 'a_ai',
    source: 'Trợ lý AI',
    text: '"Khoảng 62% người dưới 25 tuổi vẫn muốn mua lại; vấn đề chính là khuyến mãi."',
    key: { H1: 1, H3: -1 },
    distorted: true,
    why: 'Không báo cáo nào có số 62%. AI đã bịa số.',
  },
}

// =====================================================================
// Câu hỏi đọc số: mỗi lựa chọn sinh ra một thẻ (đúng hoặc bị lệch)
// =====================================================================
export interface ReadQ {
  id: string
  method: MethodId
  q: string
  options: { label: string; card: string }[]
  correct: number
}

export const READ_QS: ReadQ[] = [
  {
    id: 'rs1',
    method: 'sales',
    q: 'Theo Bảng 1, nhóm tuổi nào giảm mạnh nhất?',
    options: [
      { label: '40 tuổi trở lên', card: 'x_sales_old' },
      { label: '30-39 tuổi', card: 'x_sales_mid' },
      { label: '18-24 tuổi', card: 'e_sales_age' },
    ],
    correct: 2,
  },
  {
    id: 'rs2',
    method: 'sales',
    q: 'Đặt Bảng 2 cạnh Bảng 3. Bạn ghi gì về khuyến mãi?',
    options: [
      { label: 'Khuyến mãi còn thấp, cần tăng thêm', card: 'x_promo_up' },
      { label: 'Khuyến mãi tăng hơn gấp đôi mà doanh số vẫn giảm', card: 'e_sales_promo' },
      { label: 'Doanh số giảm vì khuyến mãi bị cắt', card: 'x_promo_cut' },
    ],
    correct: 1,
  },
  {
    id: 'rs3',
    method: 'sales',
    q: 'Nhìn cả 4 dòng của Bảng 1: mức giảm thay đổi thế nào theo tuổi?',
    options: [
      { label: 'Càng trẻ càng giảm mạnh', card: 'e_sales_trend' },
      { label: 'Mọi nhóm giảm gần như nhau', card: 'x_sales_flat' },
      { label: 'Nhóm 30-39 là điểm giảm sâu nhất', card: 'x_sales_mid' },
    ],
    correct: 0,
  },
  {
    id: 'rs4',
    method: 'sales',
    q: 'Câu tổng hợp: gộp cả 3 bảng lại, bạn báo chị Hạnh kết luận gì?',
    options: [
      { label: 'Khuyến mãi tăng nhưng chưa đủ mạnh; nên dồn thêm khuyến mãi cho nhóm trẻ vì đây là nhóm giảm nhiều nhất', card: 'x_sales_syn_promo' },
      { label: 'Người trẻ bỏ đi và khuyến mãi không kéo lại được; cần tìm hiểu vì sao họ không còn muốn sản phẩm', card: 'e_sales_syn' },
      { label: 'Nhóm tuổi nào cũng giảm, nên đây là xu hướng chung của thị trường, nhãn hàng khó làm gì khác', card: 'x_sales_syn_market' },
      { label: 'Nhóm trẻ giảm mạnh dù có khuyến mãi, chứng tỏ họ thấy giá vẫn cao so với túi tiền', card: 'x_sales_syn_price' },
    ],
    correct: 1,
  },
  {
    id: 'ri1',
    method: 'interview',
    q: 'Đếm trong 8 bản ghi: bao nhiêu người nói cần thứ giúp tỉnh nhanh?',
    options: [
      { label: '3/8', card: 'x_int_need' },
      { label: '7/8', card: 'e_int_need' },
      { label: '8/8', card: 'x_int_need' },
    ],
    correct: 1,
  },
  {
    id: 'ri2',
    method: 'interview',
    q: 'Lý do bị nhắc nhiều nhất khi họ nói về việc bỏ cà phê hòa tan?',
    options: [
      { label: 'Giá đắt', card: 'x_int_price' },
      { label: 'Ít thấy quảng cáo', card: 'x_int_ads' },
      { label: '"Đồ người lớn", ngọt, mất công pha; thích lon lạnh', card: 'e_int_reason' },
    ],
    correct: 2,
  },
  {
    id: 'ri3',
    method: 'interview',
    q: 'Bao nhiêu người nhắc tới giá hoặc khuyến mãi?',
    options: [
      { label: '1/8', card: 'e_int_price' },
      { label: '5/8', card: 'x_int_price_many' },
      { label: '8/8, ai cũng nhắc', card: 'x_int_price_many' },
    ],
    correct: 0,
  },
  {
    id: 'ri4',
    method: 'interview',
    q: 'Câu tổng hợp: gộp 8 bản ghi lại, insight nào đúng và dùng được nhất?',
    options: [
      { label: 'Người trẻ ít nhắc tên Vinacafé khi kể chuyện, nên thương hiệu đang mờ nhạt; cần quảng cáo nhiều hơn', card: 'x_int_syn_ads' },
      { label: 'Họ vẫn cần tỉnh táo, nhưng thấy cà phê gói là "đồ người lớn", phải pha; đối thủ thật là lon tăng lực lạnh', card: 'e_int_syn' },
      { label: 'Nhiều người kể ngủ sớm hơn, ít thức khuya; nhu cầu tỉnh táo của người trẻ đang giảm dần', card: 'x_int_syn_need' },
      { label: 'Sinh viên eo hẹp tiền bạc, nên giảm giá và tặng kèm sẽ kéo họ quay lại nhanh nhất', card: 'x_int_syn_price' },
    ],
    correct: 1,
  },
  {
    id: 'ro1',
    method: 'observe',
    q: 'Theo phiếu đếm, khách dưới 30 tuổi lấy gì nhiều nhất, và cà phê gói chiếm bao nhiêu?',
    options: [
      { label: 'Tăng lực lon lạnh 38%, cà phê gói 3%', card: 'e_obs_choice' },
      { label: 'Cà phê gói và tăng lực ngang nhau', card: 'x_obs_choice' },
      { label: 'Cà phê gói 20%, tăng lực 22%, gần bằng nhau', card: 'x_obs_choice' },
    ],
    correct: 0,
  },
  {
    id: 'ro2',
    method: 'observe',
    q: 'Nhìn sơ đồ kệ, cà phê gói nằm ở đâu so với nước tăng lực?',
    options: [
      { label: 'Cạnh nhau ở tủ mát gần quầy', card: 'x_obs_place' },
      { label: 'Cà phê gói ở kệ khô cuối cửa hàng; tăng lực ở tủ mát cạnh quầy', card: 'e_obs_place' },
      { label: 'Cả hai cùng ở kệ khô giữa cửa hàng', card: 'x_obs_place' },
    ],
    correct: 1,
  },
  {
    id: 'ro3',
    method: 'observe',
    q: 'So giá trên bảng giá kệ: cà phê gói so với một lon tăng lực?',
    options: [
      { label: 'Cà phê gói rẻ hơn khá nhiều', card: 'e_obs_price' },
      { label: 'Cà phê gói đắt hơn', card: 'x_obs_price' },
      { label: 'Cà phê gói đắt gần gấp đôi', card: 'x_obs_price' },
    ],
    correct: 0,
  },
  {
    id: 'ro4',
    method: 'observe',
    q: 'Câu tổng hợp: gộp phiếu đếm, sơ đồ kệ và bảng giá, kết luận nào đúng nhất?',
    options: [
      { label: 'Rẻ hơn mà vẫn thua: người trẻ lấy đồ lạnh uống ngay ở tủ mát, còn cà phê gói nằm ở kệ khô cuối cửa hàng', card: 'e_obs_syn' },
      { label: 'Người trẻ cân nhắc tiền khi đứng trước kệ, và cà phê gói tính ra đắt hơn một lon tăng lực', card: 'x_obs_syn_price' },
      { label: 'Vấn đề chỉ nằm ở vị trí kệ; dời cà phê gói lên gần quầy là doanh số sẽ hồi lại', card: 'x_obs_syn_shelf' },
      { label: 'Người trẻ ít vào cửa hàng tiện lợi giờ cao điểm, nên ít khi nhìn thấy sản phẩm', card: 'x_obs_syn_traffic' },
    ],
    correct: 0,
  },
  {
    id: 'rv1',
    method: 'survey',
    q: 'Bao nhiêu phần trăm người 18-25 tuổi NHẬN RA thương hiệu Vinacafé?',
    options: [
      { label: '29%', card: 'x_sv_aware' },
      { label: '92%', card: 'e_sv_aware' },
      { label: '64%', card: 'x_sv_aware' },
    ],
    correct: 1,
  },
  {
    id: 'rv3',
    method: 'survey',
    q: 'So câu "Cà phê hòa tan là đồ của người lớn" giữa nhóm 18-25 và nhóm 35+?',
    options: [
      { label: 'Hai nhóm nghĩ giống nhau', card: 'x_sv_adult' },
      { label: 'Nhóm trẻ đồng ý rõ hơn hẳn (4,4 so với 2,9)', card: 'e_sv_adult' },
      { label: 'Chênh 1,5 điểm là nhỏ, coi như giống nhau', card: 'x_sv_adult' },
    ],
    correct: 1,
  },
  {
    id: 'rv5',
    method: 'survey',
    q: 'Câu tổng hợp: gộp các kết quả khảo sát (nhận biết, giá, "đồ người lớn", mua lại), kết luận nào đúng nhất?',
    options: [
      { label: 'Họ biết thương hiệu, không thấy đắt, nhưng thấy cà phê hòa tan "không dành cho mình": vấn đề là hình ảnh', card: 'e_sv_syn' },
      { label: 'Tỷ lệ uống trong tháng chỉ 29%, nên ưu tiên số một là quảng cáo để người trẻ biết tới thương hiệu', card: 'x_sv_syn_aware' },
      { label: 'Điểm giá 3,3 còn chưa tới mức 4 "hợp lý", nên giảm giá là việc cần làm trước tiên', card: 'x_sv_syn_price' },
      { label: 'Hai nhóm tuổi trả lời khá giống nhau, nên cứ giữ chiến lược cũ và chờ thị trường hồi', card: 'x_sv_syn_same' },
    ],
    correct: 0,
  },
]

// =====================================================================
// Dữ liệu phỏng vấn (giả lập): 8 bản ghi tóm tắt
// =====================================================================
export const INTERVIEWS: { id: string; who: string; quote: string }[] = [
  {
    id: 'P1',
    who: 'Nữ, 19, sinh viên kế toán',
    quote:
      'Mùa thi em thức tới 2 giờ, cần cái gì uống vào tỉnh ngay. Cà phê gói thì em thấy giống đồ bố em uống ở cơ quan, lại ngọt quá. Em mua lon ở cửa hàng tiện lợi, lạnh sẵn, uống luôn.',
  },
  {
    id: 'P2',
    who: 'Nam, 21, sinh viên IT',
    quote:
      'Code đêm em cần tỉnh. Pha cà phê gói phải có nước nóng, cốc, khuấy... lười lắm. Em thích đồ uống lạnh mở nắp là uống. Gói cà phê ngọt lợ.',
  },
  {
    id: 'P3',
    who: 'Nữ, 22, sinh viên năm cuối',
    quote:
      'Cà phê gói là thứ văn phòng của mẹ em lúc nào cũng có. Em thì thích trà sữa hơn. Thật ra em thấy dạo này cái gì cũng đắt, em đang cố tiết kiệm. Hôm nào cần thức thì em uống lon tăng lực.',
  },
  {
    id: 'P4',
    who: 'Nam, 20, sinh viên kinh tế',
    quote:
      'Mấy đứa trong nhóm học ai cũng cầm lon. Cà phê gói nghe hơi "cũ", kiểu đồ của người lớn. Em cần thứ tỉnh nhanh trước giờ kiểm tra, lạnh thì càng tốt.',
  },
  {
    id: 'P5',
    who: 'Nữ, 24, nhân viên văn phòng',
    quote:
      'Em vẫn uống cà phê gói buổi sáng ở công ty vì có sẵn. Nhưng ra ngoài thì em mua đồ lạnh. Em thấy nó là đồ của các anh chị lớn tuổi trong phòng hơn.',
  },
  {
    id: 'P6',
    who: 'Nam, 23, nhân viên giao hàng',
    quote:
      'Chạy cả ngày nắng, em cần cái gì lạnh mà tỉnh. Cà phê gói thì phải pha, ngọt. Lon tăng lực ở tủ mát ngay quầy, cầm lên trả tiền là đi.',
  },
  {
    id: 'P7',
    who: 'Nữ, 18, học sinh lớp 12',
    quote:
      'Ôn thi em hay buồn ngủ, phải có gì uống cho tỉnh. Cà phê gói bố mẹ em uống, em thử thì thấy ngọt và hơi mất công.',
  },
  {
    id: 'P8',
    who: 'Nam, 25, kỹ sư mới đi làm',
    quote:
      'Làm ca đêm phải tỉnh. Em biết Vinacafé từ bé, nhà lúc nào cũng có. Nhưng giờ em mua lon lạnh trên đường đi làm. Cà phê gói là đồ của thế hệ trước.',
  },
]
/** Đáp án đếm chủ đề (ẩn): ai nhắc tới chủ đề nào. */
export const INTERVIEW_THEMES: { id: string; label: string; who: string[] }[] = [
  { id: 'awake', label: 'Cần tỉnh nhanh', who: ['P1', 'P2', 'P3', 'P4', 'P6', 'P7', 'P8'] },
  { id: 'adult', label: '"Đồ người lớn"', who: ['P1', 'P3', 'P4', 'P5', 'P7', 'P8'] },
  { id: 'cold', label: 'Thích lon lạnh', who: ['P1', 'P2', 'P4', 'P5', 'P6', 'P8'] },
  { id: 'sweet', label: 'Ngọt / mất công pha', who: ['P1', 'P2', 'P6', 'P7'] },
  { id: 'price', label: 'Giá / khuyến mãi', who: ['P3'] },
]

// =====================================================================
// Bộ dữ liệu khảo sát (10 dòng mẫu trích từ 300 phản hồi), có lỗi cài sẵn
// =====================================================================
export interface Row {
  id: string
  age: number
  drank: 'Có' | 'Chưa'
  occ: 'TK' | 'VP' | 'Xe'
  price: number
  adult: number
  rebuy: number
  secs: number
}

export const ROWS: Row[] = [
  { id: 'R01', age: 20, drank: 'Có', occ: 'TK', price: 4, adult: 4, rebuy: 2, secs: 185 },
  { id: 'R02', age: 22, drank: 'Có', occ: 'TK', price: 3, adult: 3, rebuy: 3, secs: 240 },
  { id: 'R03', age: 21, drank: 'Có', occ: 'TK', price: 3, adult: 5, rebuy: 1, secs: 205 },
  { id: 'R04', age: 21, drank: 'Có', occ: 'TK', price: 3, adult: 5, rebuy: 1, secs: 205 },
  { id: 'R05', age: 150, drank: 'Có', occ: 'VP', price: 3, adult: 3, rebuy: 4, secs: 220 },
  { id: 'R06', age: 23, drank: 'Chưa', occ: 'TK', price: 5, adult: 5, rebuy: 5, secs: 230 },
  { id: 'R07', age: 20, drank: 'Có', occ: 'TK', price: 5, adult: 5, rebuy: 5, secs: 24 },
  { id: 'R08', age: 58, drank: 'Có', occ: 'Xe', price: 3, adult: 2, rebuy: 5, secs: 275 },
  { id: 'R09', age: 25, drank: 'Có', occ: 'VP', price: 4, adult: 4, rebuy: 2, secs: 215 },
  { id: 'R10', age: 19, drank: 'Có', occ: 'TK', price: 5, adult: 5, rebuy: 5, secs: 22 },
]

export const OCC_LABEL: Record<Row['occ'], string> = {
  TK: 'Thức khuya học',
  VP: 'Sáng văn phòng',
  Xe: 'Lái xe đường dài',
}

export const FIELD_ANSWERS: Record<string, string> = {
  R04: 'Field team trả lời: "Dòng này trùng số điện thoại với R03, bạn nhập liệu nhập hai lần."',
  R05: 'Field team trả lời: "Gõ nhầm, tuổi đúng là 50. Người này là nhân viên văn phòng." (đã sửa thành 50)',
  R06: 'Field team trả lời: "Người này nói chưa uống bao giờ, chắc bấm bừa phần sau."',
  R07: 'Field team trả lời: "Hệ thống ghi nhận làm bài 24 giây. Không ai đọc kịp 12 câu trong 24 giây."',
  R08: 'Field team trả lời: "Chú là tài xế xe khách, hay uống cà phê để tỉnh khi chạy đêm. Câu trả lời hợp lệ."',
  R10: 'Field team trả lời: "22 giây, chọn toàn mức 5. Có thể làm cho có để nhận quà."',
}
export const FIELD_DEFAULT = 'Field team trả lời: "Dòng này bình thường, không có gì đặc biệt."'

/** Đáp án làm sạch (ẩn). */
export const SHOULD_REMOVE = ['R04', 'R06', 'R07', 'R10']
export const KEY_ROWS = ['R04', 'R05', 'R06', 'R07', 'R08', 'R10']

export const REASONS = ['Trùng lặp', 'Giá trị vô lý', 'Mâu thuẫn', 'Làm bài quá nhanh', 'Khác']

// =====================================================================
// Khuyến nghị nhiều tầng
// =====================================================================
export interface LayerOpt {
  id: string
  label: string
  pts: number
  note: string // nhận xét khi chấm
}
export interface Layer {
  id: 'target' | 'product' | 'price' | 'channel' | 'message' | 'kpi' | 'scale' | 'risk'
  title: string
  ask: string
  max: number
  opts: LayerOpt[]
}

export const LAYERS: Layer[] = [
  {
    id: 'target',
    title: '1. Nhắm vào ai?',
    ask: 'Nhóm khách mà hành động này phải kéo lại.',
    max: 10,
    opts: [
      { id: 'young', label: 'Người trẻ 18-25 hay học, làm khuya', pts: 10, note: 'Đúng nhóm giảm mạnh nhất (−22%) và có nhu cầu rõ.' },
      { id: 'office', label: 'Dân văn phòng 30+ (khách quen)', pts: 2, note: 'Nhóm này gần như không giảm (−3%); giữ họ không giải quyết được vấn đề.' },
      { id: 'teen', label: 'Học sinh dưới 18 tuổi', pts: 3, note: 'Có học khuya, nhưng còn nhỏ cho đồ uống có cà phê; dữ liệu chỉ đo từ 18 tuổi.' },
      { id: 'all', label: 'Tất cả mọi người', pts: 4, note: 'Dàn trải ngân sách; dữ liệu cho thấy vấn đề tập trung ở nhóm trẻ.' },
    ],
  },
  {
    id: 'product',
    title: '2. Làm gì với sản phẩm?',
    ask: 'Hành động chính bạn đề xuất cho khách.',
    max: 10,
    opts: [
      { id: 'A', label: 'Tăng khuyến mãi, giảm giá cà phê gói', pts: 0, note: 'Khuyến mãi đã tăng gấp đôi mà doanh số vẫn giảm; giá cũng không phải rào cản.' },
      { id: 'C', label: 'Cà phê lon lạnh / tăng lực, uống liền', pts: 10, note: 'Khớp nhu cầu "tỉnh nhanh, lạnh, uống ngay" mà nhiều nguồn cùng chỉ ra.' },
      { id: 'D', label: 'Tăng quảng cáo TV cho cà phê gói', pts: 0, note: '92% người trẻ đã biết thương hiệu; vấn đề không phải họ chưa thấy.' },
      { id: 'E', label: 'Cà phê gói ít ngọt, pha lạnh', pts: 5, note: 'Đi đúng hướng (ít ngọt, lạnh) nhưng vẫn phải pha, vẫn là "đồ người lớn".' },
    ],
  },
  {
    id: 'price',
    title: '3. Giá bán thế nào?',
    ask: 'Mức giá cho sản phẩm bạn vừa chọn.',
    max: 5,
    opts: [
      { id: 'match', label: 'Ngang một lon tăng lực (~10.000đ)', pts: 5, note: 'Người trẻ đã quen trả mức này cho đồ uống lạnh; giá không phải rào cản.' },
      { id: 'cheap', label: 'Rẻ hơn hẳn đối thủ', pts: 2, note: 'Mất lợi nhuận mà không giải quyết lý do họ bỏ đi.' },
      { id: 'premium', label: 'Cao cấp, đắt gấp đôi tăng lực', pts: 1, note: 'Người trẻ phần lớn là sinh viên; giá quá cao thu hẹp nhóm mua.' },
      { id: 'same', label: 'Giữ như cà phê gói (3.500đ)', pts: 2, note: 'Khó có lãi với hàng lon lạnh; cũng không cần rẻ vì giá không phải rào cản.' },
    ],
  },
  {
    id: 'channel',
    title: '4. Bán ở đâu?',
    ask: 'Kênh bán chính.',
    max: 10,
    opts: [
      { id: 'cold', label: 'Tủ mát cạnh quầy cửa hàng tiện lợi', pts: 10, note: 'Đúng chỗ người trẻ cầm đồ uống (quan sát 3/3 cửa hàng).' },
      { id: 'shelf', label: 'Kệ siêu thị như hiện tại', pts: 2, note: 'Kệ khô cuối cửa hàng là chỗ người trẻ ít ghé.' },
      { id: 'online', label: 'Sàn thương mại điện tử', pts: 5, note: 'Có người trẻ, nhưng nhu cầu "cần ngay, lạnh ngay" khó đáp ứng qua giao hàng.' },
      { id: 'tv', label: 'Giữ kênh cũ, chỉ thêm quảng cáo', pts: 2, note: 'Không giải quyết chuyện hàng nằm sai chỗ.' },
    ],
  },
  {
    id: 'message',
    title: '5. Nói gì với khách hàng?',
    ask: 'Thông điệp chính trên bao bì và quảng cáo.',
    max: 5,
    opts: [
      { id: 'awake', label: 'Tỉnh nhanh, mát lạnh, mở là uống', pts: 5, note: 'Nói đúng nhu cầu người trẻ kể trong phỏng vấn.' },
      { id: 'heritage', label: 'Cà phê truyền thống từ năm 1969', pts: 1, note: 'Củng cố thêm hình ảnh "đồ người lớn" mà người trẻ đang né.' },
      { id: 'cheapest', label: 'Giá rẻ nhất thị trường', pts: 1, note: 'Giá không phải rào cản; nói về giá còn kéo thương hiệu xuống.' },
      { id: 'bogo', label: 'Mua 1 tặng 1 trong tháng này', pts: 0, note: 'Lại là khuyến mãi, thứ đã tăng gấp đôi mà không hiệu quả.' },
    ],
  },
  {
    id: 'kpi',
    title: '6. Đo thành công bằng gì?',
    ask: 'Chỉ số chính để biết sau 3 tháng có hiệu quả không.',
    max: 5,
    opts: [
      { id: 'rebuy', label: 'Tỷ lệ mua lại của nhóm 18-25', pts: 5, note: 'Đo đúng vấn đề: người trẻ có quay lại không.' },
      { id: 'revenue', label: 'Tổng doanh thu cả quý', pts: 2, note: 'Bị nhiễu bởi khuyến mãi và nhóm khách cũ; khó biết hành động có tác dụng không.' },
      { id: 'aware', label: 'Số người biết tới sản phẩm mới', pts: 2, note: 'Biết chưa chắc đã mua; người trẻ vốn đã biết thương hiệu.' },
      { id: 'likes', label: 'Lượt thích trên mạng xã hội', pts: 1, note: 'Chỉ số "phù phiếm", không gắn với mua hàng.' },
    ],
  },
  {
    id: 'scale',
    title: '7. Triển khai thế nào?',
    ask: 'Quy mô và nhịp triển khai.',
    max: 5,
    opts: [
      { id: 'pilot', label: 'Thử 1 thành phố trong 3 tháng, đo rồi mở rộng', pts: 5, note: 'Dữ liệu từ mẫu nhỏ; thử trước giảm rủi ro.' },
      { id: 'short', label: 'Thử 3 thành phố trong 1 tháng', pts: 3, note: 'Có thử trước, nhưng 1 tháng quá ngắn để đo mua lại.' },
      { id: 'national', label: 'Tung toàn quốc ngay', pts: 1, note: 'Bằng chứng mới từ mẫu nhỏ; rủi ro lớn nếu sai.' },
      { id: 'wait', label: 'Chờ nghiên cứu thêm 6 tháng', pts: 2, note: 'Khách cần quyết trước cuối quý; chờ là để đối thủ chiếm chỗ.' },
    ],
  },
  {
    id: 'risk',
    title: '8. Rủi ro cần báo khách?',
    ask: 'Điều nghiên cứu của bạn CHƯA trả lời được.',
    max: 5,
    opts: [
      { id: 'dist', label: 'Có đủ tủ mát và điểm bán không', pts: 5, note: 'Đúng: nghiên cứu không đo được năng lực phân phối, mà đây là chìa khóa thực tế.' },
      { id: 'sample', label: 'Mẫu nghiên cứu nhỏ, cần kiểm chứng', pts: 3, note: 'Hợp lý, nhưng pilot đã xử lý phần này.' },
      { id: 'rival', label: 'Đối thủ giảm giá đáp trả', pts: 2, note: 'Có thể xảy ra, nhưng giá không phải yếu tố chính trong dữ liệu.' },
      { id: 'none', label: 'Không có rủi ro đáng kể', pts: 0, note: 'Không bao giờ có khuyến nghị nào không rủi ro.' },
    ],
  },
]
export type LayerId = Layer['id']
/** Sản phẩm nào đi theo giả thuyết nào (để chấm tính nhất quán). */
export const PRODUCT_TO_HYP: Record<string, HypId[]> = { A: ['H1', 'H4'], B: [], C: ['H3'], D: ['H2'], E: ['H3'] }
export const EVIDENCE_PICKS = 2

// =====================================================================
// Kết quả thật
// =====================================================================
export const REVEAL = {
  lead: 'Ngoài đời, Vinacafé dồn sức cho nước tăng lực Wake-up 247, bán lạnh, uống liền.',
  nums: [
    { label: 'Doanh thu Wake-up 247 năm 2016', value: '791 tỷ' },
    { label: 'Doanh thu Wake-up 247 năm 2017', value: '1.225 tỷ' },
    { label: 'Tăng trưởng', value: '+54,9%' },
    { label: 'Số điểm bán', value: '50.000 → 75.000' },
  ],
  note: 'Theo The Leader, tăng trưởng chủ yếu đến từ việc mở rộng điểm bán. Đây là điều nghiên cứu người dùng không tự trả lời được.',
}

// =====================================================================
// Góp ý về trang web
// =====================================================================
export const FEEDBACK_RATINGS = [
  { id: 'f_clear', q: 'Trang web dễ dùng: mình luôn biết phải bấm gì, làm gì tiếp theo.' },
  { id: 'f_useful', q: 'Trải nghiệm này giúp mình hiểu nghề nghiên cứu thị trường hơn.' },
  { id: 'f_real', q: 'Các tình huống và dữ liệu có cảm giác giống công việc thật.' },
  { id: 'f_fun', q: 'Mình thấy cuốn, muốn chơi đến cuối.' },
]
// Câu hỏi tự nhìn lại (sau màn Kết quả). Chỉ bấm chọn, không chấm điểm.
const REFLECT_STEPS = ['Chọn phương pháp thu thập', 'Làm sạch dữ liệu', 'Đọc số và ghi thẻ', 'Kết luận giả thuyết', 'Viết khuyến nghị']
export const REFLECT = [
  { id: 'r_best', q: 'Bước nào bạn thấy mình làm tốt nhất?', options: REFLECT_STEPS },
  { id: 'r_weak', q: 'Bước nào bạn thấy mình cần luyện thêm nhất?', options: REFLECT_STEPS },
  {
    id: 'r_skill',
    q: 'Nếu muốn làm nghề này, kỹ năng nào bạn sẽ học trước tiên?',
    options: [
      'Excel: lọc, sắp xếp, Pivot',
      'Thống kê cơ bản: tỷ lệ, trung bình, cỡ mẫu',
      'Phỏng vấn và quan sát người mua',
      'Viết insight và trình bày khuyến nghị',
      'Kiểm tra số liệu của AI và nguồn tin',
    ],
  },
]

export const FEEDBACK_PARTS = [
  'Kiểm tra đầu vào',
  'Đọc brief',
  'Chọn phương pháp',
  'Đọc báo cáo, trả lời câu hỏi',
  'Làm sạch dữ liệu',
  'Bảng giả thuyết',
  'Khuyến nghị nhiều tầng',
  'Trang kết quả',
  'Không có phần nào khó',
]

// =====================================================================
// Thông tin ngành
// =====================================================================
export const CAREER = {
  intro:
    'Market Research Assistant (trợ lý nghiên cứu thị trường) làm ở agency nghiên cứu hoặc phòng insight của công ty hàng tiêu dùng nhanh (FMCG: đồ uống, mì gói, dầu gội...). Việc chính: thu thập và làm sạch dữ liệu, đọc số, viết báo cáo để khách hàng ra quyết định.',
  day: [
    'Sáng: kiểm tra dữ liệu khảo sát field gửi về, lọc phản hồi lỗi, hỏi lại field.',
    'Trưa: chạy bảng (Excel/SPSS), làm Pivot (bảng tổng hợp tự động), vẽ biểu đồ cho báo cáo.',
    'Chiều: ghi chép phỏng vấn, mã hóa chủ đề, cùng senior viết insight.',
    'Cuối ngày: soát lại số trên slide trước khi gửi khách.',
  ],
  skills: [
    { k: 'Excel / Google Sheets', v: 'Lọc, sắp xếp, COUNTIF, AVERAGEIFS, Pivot Table.' },
    { k: 'Thống kê cơ bản', v: 'Trung bình, tỷ lệ, cỡ mẫu, khi nào khác biệt là đáng tin.' },
    { k: 'Thiết kế bảng hỏi', v: 'Câu hỏi không dẫn dắt, thang đo, logic bỏ qua.' },
    { k: 'Phỏng vấn và mã hóa', v: 'Hỏi mở, ghi chép, đếm chủ đề như bạn vừa làm.' },
    { k: 'Tư duy giả thuyết', v: 'Tìm bằng chứng bác bỏ, không chỉ tìm cái ủng hộ.' },
    { k: 'Viết và trình bày', v: 'Biến số liệu thành câu chuyện và khuyến nghị có hành động.' },
    { k: 'Dùng AI có trách nhiệm', v: 'Kiểm tra mọi con số; không đưa dữ liệu khách lên công cụ công cộng.' },
  ],
  path: [
    'Năm 1 – Khám phá: Excel và quy trình nghiên cứu cơ bản; tập lọc, sắp xếp, tìm dòng trùng, ghi log chỉnh sửa. Đầu ra: 1 bảng dữ liệu sạch có log, 1 bản phân tích 1-2 trang.',
    'Năm 2 – Phát triển: kiến thức Marketing, phương pháp nghiên cứu, thống kê mô tả, SPSS/Power BI cơ bản, tiếng Anh chuyên ngành. Đầu ra: 2 mini-case từ brief đến kết luận.',
    'Năm 3 – Trải nghiệm: dự án nghiên cứu hoặc thực tập ở agency; làm theo brief và hạn chót, nhận phản hồi. Đầu ra: hồ sơ dự án, nhận xét của người hướng dẫn.',
    'Năm 4 – Hoàn thiện: portfolio 2-3 case, CV, luyện phỏng vấn tình huống và bài test Excel. Đầu ra: bảng đối chiếu yêu cầu JD với minh chứng năng lực.',
  ],
  first30: [
    'Ngày 1-10: đọc 5 JD, đối chiếu với 11 năng lực, chọn 3 thứ ưu tiên học.',
    'Ngày 11-20: thực hành Filter, Sort, COUNTIF, Data Validation trên dữ liệu giả định; gắn cờ lỗi và ghi log.',
    'Ngày 21-30: làm 1 mini-case xử lý dữ liệu, viết nhận định, giới hạn và khuyến nghị (1-2 trang).',
  ],
  resources: [
    { name: 'Market Research Specialization (UC Davis, Coursera)', url: 'https://www.coursera.org/specializations/market-research' },
    { name: 'Google Data Analytics Certificate (Coursera)', url: 'https://www.coursera.org/professional-certificates/google-data-analytics' },
    { name: 'ESOMAR: hiệp hội nghiên cứu thị trường quốc tế, có bộ quy tắc đạo đức', url: 'https://esomar.org' },
    { name: 'Q&Me: báo cáo khảo sát người tiêu dùng Việt Nam miễn phí', url: 'https://qandme.net' },
    { name: 'Decision Lab: báo cáo thị trường Việt Nam', url: 'https://www.decisionlab.co' },
  ],
  employers: 'Ví dụ nơi tuyển vị trí này ở Việt Nam: Kantar, NielsenIQ, Ipsos, Decision Lab, Q&Me, phòng nghiên cứu người tiêu dùng của các công ty FMCG.',
  roadmapNote: 'Rút gọn từ Roadmap 4 năm của nhóm (bám theo 11 năng lực trong Competency Map).',
}

/** Giải thích ngắn cho người chưa biết gì về nghề (hiện khi rê chuột/chạm). */
export const GLOSSARY = {
  agency: 'Công ty chuyên làm nghiên cứu thuê cho các nhãn hàng.',
  brief: 'Đề bài khách giao: vấn đề, mục tiêu, thời hạn.',
  'field team': 'Đội đi hỏi người trả lời khảo sát ngoài thực tế. Họ có thể kiểm tra lại một dòng dữ liệu đáng ngờ giúp bạn.',
  'Hỏi field': 'Nhờ đội khảo sát kiểm tra lại dòng này (tốn 5 điểm). Dùng khi chưa chắc nên giữ hay loại.',
  'Định lượng': 'Nghiên cứu bằng con số trên nhiều người: trả lời "bao nhiêu", "bao nhiêu phần trăm".',
  'Định tính': 'Nghiên cứu sâu trên ít người: trả lời "vì sao", "nghĩ gì".',
  'thẻ bằng chứng': 'Một phát hiện ngắn bạn ghi lại từ dữ liệu, dùng để chứng minh hoặc bác bỏ giả thuyết.',
  'giả thuyết': 'Một lời giải thích tạm, cần dữ liệu để kiểm tra đúng hay sai.',
  insight: 'Hiểu biết về lý do sâu xa khiến khách hàng hành động, đủ rõ để nhãn hàng biết nên làm gì.',
  'làm sạch': 'Tìm và loại dòng dữ liệu sai (trùng, vô lý, làm bừa) trước khi tính, để số liệu không bị lệch.',
  'mã hóa': 'Đọc các câu trả lời mở rồi gom vào từng chủ đề và đếm, để biết ý nào xuất hiện nhiều.',
  KPI: 'Con số dùng để đo một việc có thành công hay không.',
  'Research Manager': 'Quản lý dự án nghiên cứu, người giao việc và duyệt kết quả của bạn.',
} as const
