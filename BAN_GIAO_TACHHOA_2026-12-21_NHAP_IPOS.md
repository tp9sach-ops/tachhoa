# Bàn giao: Tách Hoa – Cân kho xuất file nhập iPOS (21/12/2026)
- Nút "Tải file nhập iPOS (tồn đầu kỳ)" (docs/cankho.js, `xuatTdk`), đúng mẫu MAU_NHAP_TON_DAU_KY (3 sheet).
- Số lượng = Cần nhập tồn đầu kỳ (thực tế − tồn POS, chỉ mã > 0, đã tick), đơn vị = đơn vị chuẩn, đơn giá trên đơn vị đó (bảng giá nhập; thiếu thì giá trị ÷ số lượng trong báo cáo tồn; vẫn thiếu thì 0 và báo tên).
- Thêm mã mới Nước đá 4XA7A3GND6BR (docs/sanpham.js). Danh mục đơn vị khớp mẫu.
- Đã thử trình duyệt với dữ liệu giả; chưa thử nhập thật vào iPOS.
