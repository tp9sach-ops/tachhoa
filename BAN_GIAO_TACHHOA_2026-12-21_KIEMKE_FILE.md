# Bàn giao: Tách Hoa – Kiểm kê cuối ngày theo file iPOS (21/12/2026)
- `docs/kiemke.js` (MỚI): Kiểm tồn › Kiểm cuối ngày › "Kiểm kê theo file iPOS". Tải file kiểm kê (mã, tên, ĐVT, số lượng tồn), nhập thực tế theo nhóm hàng, hao hụt + chi phí (đơn giá bảng giá nhập), trừ hàng xuất chế biến (tắt được), lưu (`kke`/`xkke`).
- Xuất: mẫu nhập kiểm kê 6 cột (giống FILE_NHAP_MAU_KIEM_KE), mẫu 4 cột (FILE_NHAP_MAU_KIEM_KE_2), Excel hao hụt. Chỉ gồm mã đã đếm.
- Đã thử trình duyệt với file thật của người dùng, máy chủ giả. Chưa thử nhập vào iPOS.
- Chưa sửa: bảng quy đổi trong FILE_NHAP_MAU_KIEM_KE_2 khác app (NVLDECUOIMIX 1 Bịch = 330 g, app 640 g; app thiếu một số quy tắc như Đường đen 1 ML = 1,46 g, Nước đá 1 Bao = 20000 g). Chờ xác nhận.
