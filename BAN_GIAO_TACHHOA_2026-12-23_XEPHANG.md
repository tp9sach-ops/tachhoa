# Bàn giao 23/12: xếp hạng và phân loại ở mục Bán

## Đã làm (docs/banhang.js)
- File "NVL bán xuất" (GOOD_ISSUE_POS): mã NVL/CCDC trừ tồn thẳng theo mã (có quy đổi đơn vị), không tính là doanh thu.
  Mã chưa có trong danh mục (vd ly nhám 550, nắp nhám 500) vẫn hiện đúng tên, đơn vị theo file.
- Xếp hạng theo nhóm: Trà sữa / Topping / CCDC / Sữa-Trà-Cà phê / Sirup-Bột-Kem / Khác, loại A-B-C.
  Mã giá 0đ không xếp loại, có cảnh báo. Thay cho bảng Top 10 cũ.
- Tổng quan ghi "giá trị NVL xuất" thay vì doanh số khi số đã lưu là file NVL.
- Số bán đã lưu TRƯỚC bản này không tự tính lại (xóa rồi nạp lại nếu cần trừ tồn đúng).

## Đã kiểm
Chạy bằng Node với danh mục, quy đổi thật và file GOOD_ISSUE_POS8 (73 mã, 11.849.380đ). Chưa thử trên trình duyệt / Google Sheet thật.

## Còn lại
1. Trang chủ nút Nhập - Xuất - Kiểm, có hướng dẫn hiện sẵn dưới từng nút (bản trangchu.js phiên trước CHƯA lên GitHub, phải làm lại):
   Thêm tồn kho hiện tại (nạp 1 lần, dùng chung; riêng cân kho vẫn nạp từng file) · Nhập hàng hằng ngày ·
   Kiểm kho cuối ngày (chọn mục, hiện tồn, nhập thực tế, xuất file kiểm kê iPOS) · Kiểm kê kho ·
   Xuất chế biến · Nhập thành phẩm sau chế biến · Xuất hủy/xuất khác (lý do, xuất file iPOS).
   Mẫu iPOS: sheet "Dữ liệu dùng để import", dòng 1 tên cột tiếng Việt, dòng 2:
   item_id, item_name, unit_id, unit_name, wh_qty (kiểm kê) | quantity (xuất/nhập khác), note.
2. Xem lại giá vốn: với file trên, app tính 21.208.993đ, iPOS ghi 11.849.380đ (khác bảng giá, vd trà sữa olong 1.112.670đ / 292.461đ).
