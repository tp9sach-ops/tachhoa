# Bàn giao: Tách Hoa – sửa giao diện (17/12/2026)

## Prompt cho phiên sau (dán nguyên văn)
Bạn là chuyên gia thiết kế web, UX/UI và lập trình web kết ca/CRM. Repo https://github.com/tp9sach-ops/tachhoa (nhánh main).
Yêu cầu gốc: "cách hiển thị, font chữ chưa chuyên nghiệp, kéo các ô bị chồng lên nhau, chữ chồng chéo, hiển thị không có khung; làm cho web đẹp, hiện đại, bắt mắt, chuyên nghiệp, dễ dùng hơn".
Trả lời tiếng Việt. Đọc code trước khi sửa, sửa đúng phạm vi, kiểm tra thật rồi mới báo xong. Cuối phiên gửi file bàn giao .md như file này.

## Cấu trúc
- Index.html: toàn bộ giao diện (CSS + JS), chạy trong Google Apps Script, gọi server qua google.script.run.
- Code.gs: backend, dữ liệu ở Google Sheet (NhanVien, DanhMuc, SoLieu, KetCa, ChotSo).
- .github/workflows/deploy.yml: push Code.gs/Index.html lên main là TỰ TRIỂN KHAI bản thật.
- docs/index.html nhúng web app; docs/odr.html là trang order riêng (Vercel).

## Đã làm (chỉ Index.html, CHƯA đẩy lên GitHub)
- Thay toàn bộ CSS; font Inter, chữ số đều cột.
- Bảng: viền đầy đủ, tiêu đề (thead) và cột tên món dính đúng khi cuộn.
- Sửa menu máy tính đè thanh trên; thanh trên và hàng Quản lý gọn trên điện thoại.
- Ô tiền Két tiền tự chèn dấu chấm (trước đây gõ 500.000 bị hiểu là 500).

## Đã kiểm tra
Chạy thử với dữ liệu GIẢ (2 món) ở bề rộng 360 và 1280: 6 tab không tràn ngang cả trang; nhập 500000 ra 500.000 đ.
Xem ảnh: tab Nấu (360, 1280), Két tiền (360). Lỗi JS duy nhất ở tab Thống kê do dữ liệu giả thiếu trường.

## Chưa kiểm tra / còn lại
- Chưa chạy trên Apps Script thật, iPhone thật, danh sách món đầy đủ, xuất Excel, in.
- Nên đổi PIN mặc định admin/1234; web mở cho mọi người (ANYONE_ANONYMOUS), đăng nhập chưa giới hạn số lần thử.
- Có thể làm tiếp: thay prompt()/confirm() bằng hộp thoại đẹp; chế độ thẻ cho bảng Nấu trên điện thoại.
