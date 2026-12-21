# Bàn giao: Tách Hoa – Danh sách sản phẩm (21/12/2026)

## Đã làm
- `docs/sanpham.js` (MỚI), nạp ngay sau `danhmuc.js`. Menu Khác › Danh sách sản phẩm (admin, quản lý): thêm, sửa, xóa (ẩn, khôi phục được), cập nhật từ file Excel "Danh sách hàng hoá" có xem trước và tick chọn.
- Lưu bằng sự kiện `sp` {rows:[[mã,tên,ĐVT,loại,nhóm,1|0]]}; bản sao trên máy ở localStorage `th_sp`; có thay đổi thì hiện thanh "Tải lại".
- Sản phẩm đã xóa (r[6]=0) không còn trong danh sách chọn (Kiểm tồn, Chế biến, Đơn vị chẵn/lẻ, giao kiểm); phiếu cũ vẫn hiện tên.
- Ẩn sẵn 2 mã đã ngừng: 3DQTT3M8X6BA (kem nhãn), CCDCNAPUAYNHAM (Nắp quai nhám).
- `Api.gs`: chặn nhân viên ghi sự kiện `sp` (cần dán lại và triển khai thủ công; GitHub Actions không đẩy Api.gs).

## Đã thử
Chrome thật, API giả, file Excel giả: thêm, xóa, khôi phục, nhập file, tải lại trang vẫn giữ. Chưa thử với Apps Script thật và chưa thử với file "Danh sách hàng hoá (15)" thật (file không còn trong phiên). Bộ đọc file dùng cột A mã, B tên, C ĐVT, K loại, Q trạng thái, dữ liệu từ dòng 3.
