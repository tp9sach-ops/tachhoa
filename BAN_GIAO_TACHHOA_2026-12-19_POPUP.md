# Bàn giao: Tách Hoa – popup, bảng điện thoại, đối chiếu Excel (19/12/2026, phiên 5)

## Đã làm (đã thử bằng Chrome thật 390px và 1280px, dữ liệu giả, không lỗi JS)
- `docs/donvi.js`: thêm khối CSS ở đầu file (IIFE riêng, vì phần sau của file có `return` sớm).
  - Điện thoại: mọi popup là tấm trượt lên từ dưới, nền chỉ mờ nhẹ (blur 1.5px) nên vẫn thấy giao diện phía sau.
  - Máy tính (>=700px): popup `dialog.md`, `dialog.kd`, `dialog.nc-dlg` và menu nhóm `.ncs .pn` mở ngang như ngăn kéo bên phải; `dialog#dl` (hỏi nhanh) ở giữa.
  - Sửa menu nhóm "Kho ▴ / Đặt hàng ▴ / Khác ▴": lớp `.on` của nút chọn làm nền xanh phủ kín và chữ trắng trên nền trắng. Đã ghi đè `.ncs.on`.
  - Thanh "Đơn vị tính Lẻ/Chẵn" xếp một hàng, chữ nhỏ đọc được khi đang chọn.
  - Danh sách chọn hàng: tên và nhóm hàng không còn dính liền.
- `docs/index.html`: `@media(max-width:600px)` ở cuối khối style: thu cột đầu, padding ô, ô nhập 64px; bảng Tổng quan vừa màn hình 390px, không cuộn ngang. Chú ý: phải đặt SAU dòng `td:first-child{...min-width:125px}`, đặt trước thì bị đè.
- `docs/danhmuc.js`: mã `7GYV98X8QAA5` (nhãn trái) đổi đơn vị chuẩn từ LON sang TRAI cho khớp 3 file mới của POS (nhập mua, tồn đầu kỳ, báo cáo tồn kho). Quy đổi LON->TRAI 37 và HOP->TRAI 39 vẫn đúng.
- Tăng phiên bản script: `api.js?v=9` (index.html, ketca.html), `donvi.js?v=2`, `danhmuc.js?v=2`.

## Đối chiếu xuất Excel với file mẫu
- Nhập mua hàng: sheet "Dữ liệu dùng để import" và "Dữ liệu mẫu", 12 cột, dòng 2 là khóa tiếng Anh (item_id...). Khớp 100% với FILE_NHAP_MAU_NHAP_MUA_HANG.
- Tồn đầu kỳ: 5 cột "Mã hàng hóa(*), Tên hàng hoá, Mã đơn vị tính(*), Số lượng, Giá" (không có dấu cách trước "(*)"). Khớp.
- Quy đổi đơn vị: 127 dòng trong file người dùng, đều có trong `D.qd` (app tách mỗi mã hàng thành một dòng nên có 162 dòng). Không lệch.
- Danh mục: app 87 mã, file POS 86 mã. Khác: `NVLKEMCHEESEMIX` (Bột kem cheese mix) có trong app, chưa có trong POS; file tổng hợp ghi "Bổ sung từ file nhập gửi A. Giang (chuẩn chưa có)". Nếu nhập file có mã này vào POS thì POS sẽ báo lỗi mã lạ; cần tạo mã đó trên POS trước hoặc bỏ khỏi file xuất.

## Chưa làm / cần người dùng thử
- Chưa thử trên Zalo, Android, iPhone thật (nút mở trình duyệt, xuất Excel, popup trượt lên).
- Bảng Sổ nấu và bảng Xuất bán theo ngày vẫn cuộn ngang trên điện thoại (nhiều cột, có cột đầu dính). Chấp nhận được, chưa đổi.
- `Index.html` gốc (Apps Script) chưa đổi popup; chỉ sửa bản `docs/` chạy trên GitHub Pages.

## Cách thử lại
- `cd docs && python3 -m http.server 8765`, Playwright chặn `script.google.com` và trả `{"ok":[...nhật ký sự kiện...]}` cho mọi lệnh, đặt `localStorage th_t=tok`, gọi `tab='kt';ve()` để đổi màn.
- Tên tab: tq, ban, kho, kt (Kiểm tồn), ck, cb (Chế biến), tkd (Thống kê đặt hàng), dat, so, dl, dvu.

## Quy tắc giữ nguyên
Biến CSS cũ (--bg --c --ink --mu --ln --p --on --so --bad), id `cn`/`ngay`, lớp `.card .tw .bar .rw .st .cart .apphd`; sửa kiểu find-and-replace; tăng `?v=` khi đổi script.

## Cập nhật (phiên 5, lần 2): xuất Excel khi chưa có dữ liệu
- `docs/kiemkho.js` (#xg) và `docs/nangcap.js` (xuất sổ chế biến) trước đây thoát im lặng khi không có dòng nào nên bấm "Tải file Excel" không có gì xảy ra. Đã bỏ chặn: chưa có dữ liệu thì tải file mẫu trống (đủ tiêu đề, 2 sheet "Dữ liệu dùng để import" và "Dữ liệu mẫu").
- Đã thử Chrome thật với nhật ký rỗng: tồn đầu kỳ, nhập mua hàng, sổ chế biến đều tải được; tiêu đề khớp file mẫu.
- Phiên bản: api.js?v=10, kiemkho.js?v=4, nangcap.js?v=4. Chưa thử trên Zalo/Android/iPhone thật.

## Cập nhật (phiên 5, lần 3): form phiếu Kiểm tồn dùng đơn vị chẵn/lẻ
- `docs/kiemkho.js`: mỗi dòng hàng trong phiếu chỉ còn 1 ô số lượng + 1 ô chọn đơn vị (đơn vị chuẩn + các đơn vị quy đổi). Đơn vị mặc định theo nút Lẻ/Chẵn (`DV.pick`), có nút Lẻ/Chẵn ngay trên form. Dưới tên hàng hiện "≈ x đơn vị chuẩn" khi chọn đơn vị khác đơn vị chuẩn. Bỏ ô "lẻ" + chọn đơn vị phụ cũ.
- Dạng lưu không đổi: `[mã, tổng(đơn vị chuẩn), a, b, ub, giá]`; đơn vị chuẩn thì a=số lượng, đơn vị khác thì b=số lượng, ub=đơn vị. Phiếu cũ có cả a và b được đọc lại thành tổng theo đơn vị chuẩn.
- Đã thử Chrome thật: chọn Chẵn thì mặc định Chai/Khay..., nhập 2 Chai = 2000 ML, 500 ML giữ nguyên, lưu đúng. Phiên bản kiemkho.js?v=5, api.js?v=11.
