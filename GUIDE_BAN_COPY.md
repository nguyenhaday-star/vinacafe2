# Hướng dẫn: bản Insight Lab của riêng bạn + nhờ AI sửa

Làm lần lượt từ trên xuống. Xong phần A–C (khoảng 20 phút) là bạn chỉ việc ngồi gõ yêu cầu cho AI.
Mọi thứ dùng **tài khoản của bạn**: GitHub của bạn, Vercel của bạn, Claude của bạn. Không dùng link, khóa hay Google Sheet của bản gốc.

---

## A. Tạo repo của bạn (5 phút)

1. Mở email (hoặc chuông thông báo trên github.com) → bấm **Accept invitation** vào repo `ma-la-ye/vinacafe-career-sim`.
2. Mở https://github.com/ma-la-ye/vinacafe-career-sim
3. Bấm nút xanh **Use this template** (góc phải trên) → **Create a new repository**.
4. Điền:
   - **Owner**: chọn tài khoản của bạn (`nguyenhaday-star`).
   - **Repository name**: ví dụ `insightlab-cua-toi`.
   - Chọn **Private**.
5. Bấm **Create repository**. Đợi vài giây là có repo `https://github.com/<bạn>/insightlab-cua-toi`.
6. Nhắn cho chủ repo gốc "mình tạo xong rồi" để họ gỡ quyền của bạn. Từ giờ **chỉ làm trên repo của bạn**.

## B. Đưa web lên mạng bằng Vercel của bạn (5 phút)

1. Vào https://vercel.com/signup → chọn **Hobby** (miễn phí) → **Continue with GitHub** → đăng nhập GitHub của bạn.
2. Nếu Vercel hỏi quyền truy cập GitHub: chọn **Only select repositories** → chọn `insightlab-cua-toi` → **Install**.
3. Vào https://vercel.com/new → cạnh repo `insightlab-cua-toi` bấm **Import**.
4. Framework Preset: **Vite** (thường tự nhận). Không cần sửa gì khác → bấm **Deploy**.
5. Khoảng 1 phút sau có link dạng `https://insightlab-cua-toi.vercel.app`. Mở thử, chơi thử.
6. Nếu người khác mở link bị bắt đăng nhập: Project → **Settings → Deployment Protection** → tắt **Vercel Authentication** → Save.

Từ giờ: mỗi khi code trên nhánh `main` thay đổi, web tự cập nhật sau ~1 phút.

## C. Kết nối AI (Claude Code) vào repo của bạn (5–10 phút)

Claude Code là AI đọc và sửa code giúp bạn. Bạn chỉ cần gõ yêu cầu bằng tiếng Việt.
Cần tài khoản Claude của bạn có gói **Pro** trở lên (gói Free không có Claude Code).

**Cách 1, dễ nhất, chạy trên web (không cài gì):**
1. Vào https://claude.ai/code → đăng nhập tài khoản Claude của bạn.
2. Bấm **Connect GitHub** → đăng nhập GitHub của bạn → cho phép truy cập repo `insightlab-cua-toi`.
3. Chọn repo `insightlab-cua-toi` ở ô chọn repo.
4. Gõ yêu cầu vào ô chat (xem mẫu ở phần E) → Enter.
5. Claude sửa xong sẽ tạo một **Pull Request** (PR). Mở PR trên GitHub, Vercel sẽ gắn một link **Preview** để xem thử. Thấy ổn → bấm **Merge pull request** → web chính tự cập nhật.

**Cách 2, chạy trên máy của bạn (nếu muốn xem ngay khi sửa):**
1. Cài **Node.js** bản LTS: https://nodejs.org → tải bản LTS → Next liên tục.
2. Cài **Git**: https://git-scm.com/downloads → Next liên tục.
3. Cài Claude Code: mở **PowerShell** (Windows) hoặc **Terminal** (Mac), dán lệnh rồi Enter:
   - Windows: `irm https://claude.ai/install.ps1 | iex`
   - Mac: `curl -fsSL https://claude.ai/install.sh | bash`
4. Tải repo của bạn về và mở:
   ```bash
   git clone https://github.com/<bạn>/insightlab-cua-toi.git
   cd insightlab-cua-toi
   npm i
   npm run dev
   ```
   Mở http://localhost:5173 để xem game. Để cửa sổ này chạy.
5. Mở thêm một cửa sổ Terminal khác, `cd insightlab-cua-toi`, gõ `claude` → đăng nhập tài khoản Claude của bạn lần đầu.
6. Gõ yêu cầu (phần E). Sửa xong trang ở bước 4 tự tải lại. Ưng thì gõ: `commit và push lên main giúp mình` → Vercel tự cập nhật web.

## D. Bản đồ file (để nói cho AI biết sửa ở đâu)

| Muốn sửa | File |
| --- | --- |
| Chữ, câu hỏi, bộ dữ liệu, đáp án (tiếng Việt) | `src/content.vi.ts` |
| Bản tiếng Anh (cùng mã, cùng đáp án) | `src/content.en.ts` |
| Luật chơi, ngân sách, tính điểm, kết cục | `src/game.ts` |
| Giao diện từng chặng | `src/screens/*.tsx` |
| Màu sắc, font, kiểu dáng | `src/index.css`, `DESIGN.md` |
| Lưu kết quả, xuất Excel | `api/` |

Không cần nhớ: cứ nói ý muốn, AI tự tìm file.

## E. Câu lệnh mẫu để gõ cho AI

Bắt đầu phiên đầu tiên bằng câu này:
> Đọc README.md và GUIDE_BAN_COPY.md rồi tóm tắt cho mình game này chạy thế nào, gồm những chặng nào, nội dung nằm ở file nào.

Sửa nội dung:
> Đổi case từ Vinacafé sang một thương hiệu trà sữa giả định tên "Trà Mây". Giữ nguyên cấu trúc 5 chặng, sửa cả bản tiếng Việt và tiếng Anh.

> Thêm 2 dòng dữ liệu lỗi mới vào bảng làm sạch: một dòng trùng lặp, một dòng tuổi vô lý. Cập nhật đáp án tương ứng.

Sửa giao diện:
> Đổi màu chủ đạo sang xanh lá đậm, nút bấm to hơn trên điện thoại. Chụp ảnh trước và sau cho mình xem.

Sửa luật chơi:
> Tăng ngân sách ban đầu lên 120 và cho phép chọn 3 phương pháp nghiên cứu thay vì 2. Kiểm tra xem điểm tối đa có còn đúng không.

Kiểm tra:
> Chạy npm run build và chơi thử một lượt từ đầu đến cuối, báo mình chỗ nào lỗi.

Mẹo: mỗi lần chỉ nhờ **một** thay đổi, xem Preview, ưng rồi mới nhờ tiếp. Sai thì gõ "hoàn tác thay đổi vừa rồi".

## F. (Tùy chọn) Lưu kết quả người chơi vào kho của bạn

Chưa làm bước này game vẫn chạy bình thường, chỉ là kết quả không được lưu.

1. Trên Vercel, vào project của bạn → tab **Storage** → **Create** → **Blob** → đặt tên → chọn **Private** → **Create**.
2. Bấm **Connect Project** → chọn project của bạn → Connect. Vercel tự thêm biến `BLOB_READ_WRITE_TOKEN`.
3. **Settings → Environment Variables** → thêm `EXPORT_KEY` = một chuỗi dài bạn tự nghĩ (ví dụ 20 ký tự lộn xộn) → Save.
4. Tab **Deployments** → bản mới nhất → **⋯ → Redeploy**.
5. Tải Excel kết quả: `https://<web-của-bạn>.vercel.app/api/export?key=<EXPORT_KEY của bạn>`.

Danh sách biến xem file `.env.example`. **Không dán khóa vào code, không gửi khóa cho AI, không commit lên GitHub.**
