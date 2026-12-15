# DESIGN.md: Insight Lab (Vinacafé job-sim)

## Tham chiếu
- **Capitalism II / Capitalism Lab** (Enlight). Tôi không đọc được video YouTube được gửi (trang không tải được qua công cụ). Thay vào đó tôi dùng mô tả giao diện trong [Capitalism 2 English Manual](https://www.mogelpower.de/manuals/Capitalism_2_English_Manual.pdf), cùng các trang [MobyGames](https://www.mobygames.com/game/5578), [GOG](https://www.gog.com/en/game/capitalism_2) và [ModDB Capitalism Lab](https://www.moddb.com/games/capitalism-lab/images/capitalism-lab-screenshots3).
  - Những gì giữ lại từ game: **thanh trạng thái luôn hiện** (tiền, ngày, lãi/lỗ) → ở đây là *Ngân sách · Lịch · Tin cậy · Tin*; **cửa sổ chi tiết có thanh tiêu đề và nhiều bảng số dày**; **thanh tin chạy** (news ticker) báo sự kiện vừa xảy ra; **thanh công cụ bên trái** mở các báo cáo → ở đây là *Tiến trình*; **thanh đo màu** (vàng = giá, xanh = chất lượng, đỏ = thị phần) → thanh ngân sách vàng, thời gian xanh/đỏ, độ tin cậy giả thuyết vàng/xanh.
  - "Cố vấn" là cửa sổ cố định bên phải (chị Hạnh), giống cửa sổ thông tin/goal report của game, để người chơi luôn có hướng dẫn nhưng phải tự quyết.
- **Dấu hiệu "AI slop" cần tránh**: [pixelslop pattern catalog](https://cdn.jsdelivr.net/npm/pixelslop@0.3.8/dist/skill/resources/ai-slop-patterns.md), [Laith0003 ux-skill: anti AI slop ban list](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list), [dev.to: Tailwind indigo-500](https://dev.to/alanwest/why-every-ai-built-website-looks-the-same-blame-tailwinds-indigo-500-3h2p), [Builtin: AI design slop](https://builtin.com/articles/ai-design-slop-era).

## Quy tắc đã áp dụng
| Tránh (AI slop) | Làm thay vào đó |
|---|---|
| Gradient tím/xanh, chữ gradient | Màu phẳng: xám thép, xanh rêu đậm, vàng số liệu, xanh lá/đỏ cho trạng thái |
| Glassmorphism, bóng mờ mềm, bo góc mọi thứ | Viền vát 2px (bevel) kiểu Win9x, góc vuông 100%, không blur |
| Inter/Roboto, monospace "cho ngầu" | Tahoma/Verdana (có dấu tiếng Việt, đúng chất cuối 90s); monospace chỉ cho công thức Excel |
| Hero section, khẩu hiệu mơ hồ, số to + nhãn nhỏ | Trang đầu là "Hồ sơ dự án" dạng bảng key/value |
| Lưới card giống hệt nhau, card lồng card | Bảng dữ liệu dày, cửa sổ có thanh tiêu đề; thẻ bằng chứng là ô giấy phẳng |
| Emoji tiêu đề, icon vô nghĩa | Không emoji; chỉ ★ cho sao tin cậy và ✓/! trong nhận xét |
| Sparkline trang trí | Chỉ có một biểu đồ, dùng số thật (Wake-up 247: 791 → 1.225 tỷ) |
| Mọi nút đều là primary | Một nút chính mỗi màn (viền đậm), còn lại là nút thường |
| Văn bản chung chung | Mọi câu chữ gắn với tình huống Vinacafé, giọng chị Hạnh |
| Nền #000/#fff thuần | Giấy ngà #ebe7da, nền bàn #2e3d44 có lưới mảnh như bản đồ |

## Thiết kế trò chơi
- **Nguồn lực**: 100 điểm ngân sách; 4 phương pháp chính giá sát nhau (35-50 điểm) nên chỉ mua được 2, cùng lắm thêm cuộc gọi marketing 10 điểm. 3 sao tin cậy.
- **Thời gian, một đơn vị duy nhất là "buổi"** (sáng hoặc chiều). Lịch dự án 5 ngày = 10 buổi. Ngày 1-3 (6 buổi) để thu thập và kiểm tra dữ liệu; Ngày 4 dựng giả thuyết; Ngày 5 trình bày. Thanh lịch trên màn Kế hoạch và Làm sạch tô từng buổi đã dùng và báo "xong lúc ...". Vượt 6 buổi thì "trễ lịch", mất 1 sao một lần. Thanh trạng thái tách "Bây giờ" (vị trí trên lịch) và "Thu thập x/6 buổi" (quỹ thời gian).
- **Không có thua**: mất sao chỉ đổi lời nhận xét và kết cục, luôn đi tới cuối.
- **Hướng dẫn mà không mớm**: lời cố vấn đổi theo hành động; nút "Xin gợi ý" có 2 mức (gợi mở → rõ hơn), số lần xin được ghi lại; cảnh báo mềm khi bỏ qua bước (không hỏi khách, nhận định không có số).
- **Hệ quả có trọng lượng**: khảo sát trước phỏng vấn thì thiếu 2 cột (trừ khi trả thêm 10 điểm); hỏi field tốn thời gian; làm sạch sai thay đổi con số trên thẻ bằng chứng; dùng số AI bịa mất sao; độ tin cậy giả thuyết chỉ đếm thẻ liên quan, thẻ mâu thuẫn làm giảm.
- **Kết cục**: Thuyết phục (C + H3 mạnh + làm sạch chuẩn + không dùng số AI) · Một phần (C nhưng bằng chứng mỏng) · Hướng chưa đúng (A/B/D, kết quả mô phỏng).

## Responsive
- ≥1080px: 3 cột (tiến trình · màn chính · cố vấn).
- 720-1080px: cố vấn lên trên, 2 cột.
- <720px: 1 cột; tiến trình thành dải số ngang; bảng dữ liệu cuộn ngang, cột "Quyết định" đặt ngay sau "Mã" để luôn bấm được.

## Bản demo (cập nhật 6/12)
- **Quay lại và đổi lựa chọn**: bấm bước đã qua ở thanh Tiến trình, hoặc "◀ Bước trước". "Làm lại từ bước này" chỉ xóa bước hiện tại và các bước sau. Có nút "Hủy" cho phương pháp đã mua, "Bỏ" cho câu hỏi đã hỏi, "Sửa lại bảng" sau khi chốt dữ liệu. Ngân sách, số buổi và sao tin cậy luôn được tính lại từ lựa chọn hiện tại (`normalize` trong `game.ts`), nên hủy là hoàn đúng.
- **Kết quả nghiên cứu là số liệu để tự đọc** (`src/research.tsx`): mỗi phương pháp có khung "Đối tượng / Cách làm / Thời điểm", bảng và biểu đồ thanh (giả lập, khớp với câu chuyện), rồi mới tới các thẻ bằng chứng rút ra từ đó. Thẻ ghi sự thật có số, không ghi kết luận.
- **Chú thích**: nút "?" vàng, hiện khi rê chuột hoặc chạm. Bước giả thuyết có khung "Cách làm bước này" 4 bước. Bước khuyến nghị có khung hướng dẫn viết 3 dòng, ví dụ trung tính (tiệm bánh mì) không lộ đáp án.
