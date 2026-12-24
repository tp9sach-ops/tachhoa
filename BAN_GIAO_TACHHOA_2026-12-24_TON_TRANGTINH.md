# Bàn giao: Tách Hoa – tồn từ trang tính, đơn vị, nút gạt (24/12/2026)

## Prompt cho phiên sau (dán nguyên văn)
Repo https://github.com/tp9sach-ops/tachhoa (main). Trả lời tiếng Việt, sửa đúng phạm vi, kiểm tra rồi đẩy lên GitHub. Đọc BAN_GIAO_TACHHOA_2026-12-24_TON_TRANGTINH.md, docs/nhanhang.js, docs/tonsheet.js, Sheet.gs trước.
Việc cần làm: <mô tả + ảnh>

## Đã làm
- docs/nhanhang.js: bảng Đặt hàng đọc trang tính (ngày gần nhất có số Xuất, lùi tối đa 14 ngày), Tồn = Đầu + Nhập - Xuất, theo đơn vị trên trang tính. Bảng nối mã MA và quy tắc đơn vị dvSheet nằm ở đây.
- Nút gạt "Tồn kho và gợi ý đặt hàng" (nhớ theo máy).
- Ẩn hàng ngừng hoạt động khỏi các danh sách; thêm mã mới và quy đổi mới theo "Danh sách hàng hoá (20)" ở đầu docs/nhanhang.js.
- docs/tonsheet.js: món không có trong file bán tính Xuất 0.
- Sheet.gs: công thức Tồn cuối đang để trống thì thay bằng Đầu + Nhập - Xuất. CẦN dán lại vào Apps Script và triển khai phiên bản mới.
- LƯU Ý: .github/workflows/deploy.yml chỉ đẩy Code.gs, Index.html, appsscript.json (clasp push -f), nếu chạy sẽ làm mất Api.gs và Sheet.gs trên Apps Script. Chưa sửa.

## Còn lại
- Chưa có quy cách: Trân châu 3Q (Túi), Vụn bánh Oreo (Túi), Xí muội (Kg). Whipping cream chưa có mã hàng.
- Cần xác nhận: BKMC = "Bột matcha pha kem"; SSCL = "Sirup socola"; Lon củ năng = Hộp 900g; Chai nước dừa = Hộp 1 lít; thạch pha lê đếm theo cục.
- Chưa làm: nút tải Excel kiểm kê theo trang tính.
- Mới thử bằng trình giả lập, chưa thử trên web thật.
