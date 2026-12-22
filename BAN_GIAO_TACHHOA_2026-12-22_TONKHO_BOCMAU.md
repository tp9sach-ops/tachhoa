# Bàn giao: Tách Hoa – Tồn kho thống nhất, Bán theo khoảng ngày, Bốc mẫu kiểm kê (22/12/2026)

## Yêu cầu của ptg
1. Mục Bán: phải chọn từ ngày – đến ngày trước, để biết file là doanh số ngày nào.
2. Tổng quan: tiêu đề bảng tồn kho chạy theo khi cuộn.
3. Số tồn trên app phải khớp tồn thực tế và iPOS: gom mọi nguồn (tồn đầu kỳ, nhập mua, chế biến, bán, kiểm kho, số thực tế).
4. Đầu Tổng quan có mục "Phiếu kiểm kê bốc mẫu ngẫu nhiên": chọn nhiều hàng, bốc ngẫu nhiên, chọn giờ hoàn tất, mọi tài khoản nhận popup đếm, trả khớp/lệch + chênh lệch tiền, xuất Excel để nhập kiểm kê iPOS.

## Đã làm (đều trong docs/)
- `tonkho.js` (MỚI, `window.TKX`): mỗi cửa hàng + mỗi mã lấy MỐC mới nhất rồi cộng biến động sau mốc.
  - Mốc: tồn đầu kỳ `pk tdk` (đầu ngày), báo cáo iPOS `pos` (cuối ngày nạp), số thực tế (cuối ngày): `pk kk`, `hhk`, `kke`, `kiem` (cũ), `bmk` (bốc mẫu). Cùng ngày: thực tế > iPOS > tồn đầu kỳ, rồi theo giờ lưu.
  - Biến động sau mốc: nhập mua (`pk nhap` không có `cb`, và `nhap` cũ), chế biến (`cbk`: + thành phẩm, - NVL thô), chuyển kho (`chuyen` cũ), bán (`gi`, trừ theo công thức; `gi` có from/to thì chia đều theo ngày, chỉ trừ ngày sau mốc), `ban` cũ.
  - API: `TKX.ton(cn,mã)`, `TKX.info(cn,mã)` (mốc + biến động), `TKX.lech(cn)` (so với báo cáo iPOS mới nhất, có gợi ý "nghi nhầm đơn vị" khi lệch gấp 10^n lần).
- `banhang.js`: Tổng quan dùng `TKX`; mỗi ô tồn ghi mốc và biến động đã cộng/trừ; khối "Đối chiếu app với iPOS" (lệch bao nhiêu mã, giá trị lệch, nguồn số); tiêu đề bảng dính (`.bh-st th{position:sticky;top:var(--hh)}`, bảng không còn bọc overflow); tab Bán: bắt buộc chọn Từ ngày/Đến ngày (nút nạp file bị khóa tới khi chọn), hiện "Doanh số từ … đến … (N ngày)", cảnh báo khoảng ngày trùng số bán đã lưu; `gi` lưu thêm `from`, `to`, `days`, `day`=ngày kết thúc.
- `bocmau.js` (MỚI, `window.BMX`): panel đầu Tổng quan; tạo phiếu (admin/quản lý): chọn cửa hàng, giờ hoàn tất, chọn rổ hàng (theo nhóm/tìm/tất cả), số mặt hàng, "Bốc ngẫu nhiên", gửi. Popup đếm cho MỌI tài khoản (kể cả admin; người tạo được hoãn 10 phút), đếm mù, nhập kiểu 3+2 + chọn đơn vị, bản nháp lưu localStorage, "Để sau" nhắc lại sau 10 phút (3 phút khi quá hạn). Gửi xong hiện kết quả: Khớp/Thiếu/Thừa, chi phí = chênh lệch × giá vốn. Nhiều người đếm chia nhau được; phiếu hoàn tất khi đủ mã. Excel: 6 cột / 4 cột (mẫu nhập kiểm kê iPOS) + sheet "Kết quả bốc mẫu".
- Sự kiện mới: `bm` (phiếu), `xbm`, `bmk` (1 lần đếm: rows [mã, sổ sách lúc đếm, thực tế (đơn vị chuẩn), số gõ, đơn vị gõ, giá vốn]), `xbmk`.
- `Api.gs`: nhân viên không tạo/xóa được `bm`, `xbm`, `xbmk` (cần dán lại Api.gs vào Apps Script > Triển khai > Phiên bản mới; chưa dán thì tính năng vẫn chạy, chỉ giao diện ẩn nút).
- `api.js` nạp thêm `tonkho.js`, `bocmau.js` (v=22 trong index.html).

## Lưu ý / chưa kiểm
- Số tồn đúng khi nhật ký có mốc cho mã đó; mã chưa có mốc nào hiện "Chưa kiểm".
- Báo cáo iPOS được coi là tồn CUỐI ngày nạp: nạp giữa ngày thì số bán còn lại của ngày đó chưa trừ.
- Số đếm (kiểm kê/bốc mẫu) trở thành mốc mới; muốn iPOS khớp thì xuất Excel nhập kiểm kê vào iPOS rồi nạp lại báo cáo tồn.
- Đã thử Chrome thật với API giả (admin và nhân viên); chưa thử Apps Script thật, chưa nhập file vào iPOS.
- Dữ liệu thật có mã lệch lớn (vd Matcha 2.971 KG, giá trị 3,4 tỷ): nhiều khả năng nhập nhầm đơn vị (Gram thành Kg); khối đối chiếu sẽ cảnh báo khi có báo cáo iPOS.
