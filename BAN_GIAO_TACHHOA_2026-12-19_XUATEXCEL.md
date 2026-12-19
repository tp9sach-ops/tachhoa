# Bàn giao: Tách Hoa – sửa xuất Excel (19/12/2026, phiên 4)

## Đã làm và đã đẩy lên main (commit e8ae9f1)
- Chép sẵn thư viện vào repo: `docs/xlsx.full.min.js` (SheetJS 0.18.5) và `docs/exceljs.min.js` (ExcelJS 4.4.0). Không còn phụ thuộc CDN.
- `docs/api.js` thêm `thLoadX`, `thLoadExcelJS` (thử file trong repo, rồi jsDelivr, rồi cdnjs), `thSave` (iPhone dùng bảng chia sẻ; máy khác tải trực tiếp, có nút dự phòng nếu bị chặn), `thWriteXlsx`.
- `docs/kiemkho.js`, `docs/nangcap.js`, `docs/index.html`, `Index.html` đã gọi các hàm trên thay cho `XLSX.writeFile` và tải CDN trực tiếp.
- Đã thử bằng Chrome giả lập: tải được file .xlsx từ SheetJS và ExcelJS.

## Chưa làm / chưa kiểm tra
- Chưa thử xuất Excel trên Zalo thật, Android thật, iPhone thật.
- Chưa rà bằng mắt các màn sâu: Kiểm tồn, Chế biến, Thống kê (mới đổi biến màu và thẻ chung).
- Bảng Tổng quan trên điện thoại vẫn cuộn ngang (cột Tổng). Hướng làm: trong `docs/index.html` thêm `@media(max-width:600px)` thu `td:first-child,th:first-child{min-width:96px}`, giảm padding ô, thu `td input` còn khoảng 64px; phải xem bằng mắt rồi mới chốt.
- File Excel mẫu trong bộ tải lên (tồn đầu kỳ, nhập mua hàng, quy đổi đơn vị, danh sách hàng hóa) chưa được dùng để đối chiếu mẫu xuất.

## Lưu ý cho phiên sau
- Giữ nguyên tên biến CSS cũ, id `cn`, `ngay`, các lớp `.card .tw .bar .rw .st .cart`, lớp `.apphd`.
- Sửa mã theo kiểu find-and-replace, không thay cả file.
- Số phiên bản script: tăng `?v=` khi đổi `api.js`, `nangcap.js`, `kiemkho.js` để tránh cache cũ.
