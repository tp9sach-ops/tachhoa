# Bàn giao: Tách Hoa – hiển thị quy đổi đủ đơn vị + xuất Excel theo đơn vị chẵn nhất (20/12/2026)

## Đã làm (docs/)
- `kiemkho.js` (?v=14): hàm `allEq` liệt kê một số lượng ra MỌI đơn vị đã có quy tắc (vd 1 Bịch ≈ 0,1 Cây ≈ 300 Ống). Dùng ở Xem phiếu và dòng "≈" dưới ô nhập.
- `kiemkho.js`: `chanNhat` / `xrow` chọn đơn vị LỚN NHẤT cho ra số nguyên >= 1 khi xuất Excel (phiếu, xuất gộp, tồn đầu kỳ, kiểm kho). Đơn giá nhân theo hệ số nên Thành tiền không đổi. Chỉ dùng quy tắc thật trong bảng (`it.rsubs`), không tính Kg=1000 Gram / Lít=1000 ML ngầm hiểu; bỏ Lít/ML hoặc Kg/Gram bị lệch 1000 lần do quy tắc sai (vd Sữa tươi TH "1 Hộp = 1000 Lít"); mã tính Gram/Kg không đổi sang ML/Lít và ngược lại (vd Sirup socola).
- Số lượng chính xác lấy từ cột nhập tay của phiếu (a, b, ub) để không bị lỗi làm tròn 4 số lẻ (7 Ống = 0,0023 Cây).
- `donvi.js` (?v=4): `both()` liệt kê mọi đơn vị (Chế biến, Sổ chế biến, Thống kê).
- `nangcap.js` (?v=7): file nhập hàng tạo từ Chế biến dùng đơn vị chẵn nhất; "Nên đặt" ghi đủ đơn vị.
- `index.html`, `api.js` (?v=16): tồn kho và dòng gõ ở tab Kho liệt kê mọi đơn vị.
- Sửa mã kiểu find-and-replace; tăng `?v=` khi đổi các file này.

## Chưa làm
- Chưa thử trên trình duyệt thật. File Excel xuất ra đổi cả cột Mã đơn vị tính (vd BICH, ONG); cần thử import iPOS 1 lần.
- Quy tắc nạp thêm sau mốc `qdAt` (sự kiện `qd` trong nhật ký) chưa vào danh sách đơn vị khi xuất file / hiển thị ở Kiểm tồn (Kho và Tổng quan thì có).
- `Index.html` ở thư mục gốc (bản Apps Script cũ) không sửa.
