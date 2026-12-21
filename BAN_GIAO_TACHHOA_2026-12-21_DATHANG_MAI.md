# Bàn giao: Tách Hoa – Đặt hàng ngày mai từ số bán POS (21/12/2026)

## Yêu cầu của Giang
Nạp file GOOD_ISSUE_POS của 2 cửa hàng theo ngày, hệ thống lưu, thống kê từng ngày, lấy trung bình để dự kiến đặt hàng ngày hôm sau, có bảng rõ ràng (dựa trên số bán ngày nào, lý do), chép tin Zalo. Lưu xong có popup cho admin xem chi tiết và duyệt.

## Đã làm
- `docs/datmai.js` (mới): tab "Đặt hàng ngày mai" (`dh`, nhóm Đặt hàng, quyền `dat`).
  - Nạp file: chọn ngày + file CN1 (thường _1) + file CN2 (_2). Đổi về đơn vị chuẩn bằng `DV.toBase`. Cảnh báo mã lạ, thiếu quy đổi, file nghi nhầm cửa hàng, ngày đã có (thay thế).
  - Tính: lấy số bán N ngày (3/7/14) có file, ngày thiếu bị bỏ qua (không tính 0). Cách tính "TB + ưu tiên cùng thứ" (trung bình chung và trung bình các ngày cùng thứ với ngày giao trong 4 tuần, rồi lấy giữa). Cần = dự kiến x số ngày đặt đủ x (1+dự phòng). Đặt = cần - tồn ước tính, làm tròn lên theo chẵn/lẻ. Bỏ nhóm Đá (k=DD).
  - Tồn ước tính = `NCX.tonUoc` (nangcap.js) trừ số bán đã nạp sau lần kiểm gần nhất. Chưa có số kiểm thì ghi "chưa có", không trừ tồn.
  - Mỗi dòng có "Lý do" bấm mở; bảng "Số bán từng ngày".
  - Lưu đơn (`od`), popup chi tiết: tab từng cửa hàng + tab Tin Zalo, admin sửa số đặt, Duyệt (`dod`), Mở lại, Xóa (`xod`), Sao chép Zalo. Admin/quản lý tự thấy popup khi có đơn chờ duyệt (kiểm tra khi mở app và mỗi 60 giây).
- Sự kiện mới: `gi` (số bán 1 cửa hàng 1 ngày, rows [mã, SL đơn vị chuẩn]), `xgi`, `od`, `dod`, `xod`.
- `docs/nangcap.js`: xuất `window.NCX`, thêm `dh` vào nhóm/menu/quyền. `docs/api.js`: nạp `datmai.js`. `docs/index.html`: `api.js?v=18`.
- `Api.gs`: chỉ người có quyền `dat` nhận/ghi `gi xgi od`; chỉ admin/quản lý ghi `dod xod`.

## Việc Giang cần làm
- Dán lại `Api.gs` vào Apps Script > Triển khai > Phiên bản mới (để chặn quyền duyệt ở máy chủ). Chưa dán thì tính năng vẫn chạy, chỉ chưa chặn ở máy chủ.
- Mở lại trang bằng Ctrl+F5.

## Chưa kiểm tra / lưu ý
- Đã thử Chrome thật (390px) với dữ liệu giả và 2 file mẫu; chưa thử Apps Script thật, Zalo thật.
- Giả định file _1 = CN1 30/4, _2 = CN2 NVC (file không ghi cửa hàng); có thể đổi bằng ô chọn.
- Mã `Bọc` có đơn vị CAI nhưng danh mục chưa có quy đổi CAI-GR nên hiện theo Gram (app có cảnh báo khi nạp).
