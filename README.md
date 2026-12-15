# Insight Lab: Ngày đầu ở agency (Vinacafé)

> Muốn làm bản copy riêng (repo, Vercel, lưu trữ của bạn)? Đọc [GUIDE_BAN_COPY.md](GUIDE_BAN_COPY.md). Biến môi trường cần có: xem `.env.example`.

Game mô phỏng công việc Market Research Assistant (MVP) cho môn KDOE441 Career Decoder. Người chơi là thực tập sinh agency, giúp Vinacafé tìm lý do doanh thu cà phê hòa tan giảm năm 2017.

Số liệu thị trường theo [The Leader, 4/2018](https://theleader.vn/ca-phe-hoa-tan-ban-ngay-cang-kem-vinacafe-trong-cho-vao-san-pham-khong-lam-tu-ca-phe-d31528.html). Mọi dữ liệu nghiên cứu trong game là giả lập.

## Chạy
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # ra thư mục dist/
```

## Kiểm thử tự động
```bash
npm run build && npx vite preview --port 4173 &
node scripts/playthrough.mjs http://localhost:4173/ /tmp/shots
```
Script chơi 6 lượt (3 kết cục, bỏ qua nghiên cứu, mua tối đa + trễ lịch, quay lại thu thêm + tải lại trang, dùng số AI, làm sạch quá tay) và một lượt trên iPhone.

## Cấu trúc
- `src/content.vi.ts`: toàn bộ chữ, dữ liệu, đáp án (bản Việt); `src/content.en.ts` bản Anh; `src/content.ts` chọn ngôn ngữ.
- `src/game.ts`: trạng thái, tính chỉ số, thẻ bằng chứng, kết cục, xuất file.
- `src/screens.tsx`: 11 màn hình. `src/App.tsx`: khung giao diện.
- Trạng thái lưu trong `localStorage`, mỗi lượt có mã ẩn danh `P-XXXXXX`. Màn cuối tải kết quả JSON/CSV.

Xem `DESIGN.md` cho tham chiếu thiết kế.

## Bản 2: đánh giá hiệu quả và file Excel

- Flow 5 chặng: Bắt đầu (mã phiên + kiểm tra đầu vào) → Thu thập (brief, 2 phương pháp, làm sạch, đọc báo cáo ra thẻ) → Phân tích (bảng thẻ × giả thuyết) → Khuyến nghị 8 tầng → Kết quả (bảng điểm 5 mặt, mô phỏng, chuyện thật), kiểm tra cuối, góp ý, thông tin nghề.
- Mỗi phiên chỉ có mã ngẫu nhiên (VC-xxxxx). Kết quả từng chặng gửi về `POST /api/session`, lưu ở Vercel Blob **private** (`sessions/<id>/<chặng>.json`). Không lưu tên, email, IP.
- Tải Excel tổng hợp: `/api/export?key=<EXPORT_KEY>` (xem khóa trong Vercel → Settings → Environment Variables). Thêm `&include_test=1` để gồm phiên test (mở web với `?test=1`).
- Test: `npm run build && EXPORT_KEY=k LOCAL_STORE_DIR=/tmp/x node scripts/server.mjs 4321` rồi `EXPORT_KEY=k node scripts/playthrough.mjs http://localhost:4321/ [thư_mục_ảnh]`.
