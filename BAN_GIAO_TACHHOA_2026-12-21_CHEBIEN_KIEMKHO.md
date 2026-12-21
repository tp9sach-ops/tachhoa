# Bàn giao: Tách Hoa – Sổ định lượng chế biến + Kiểm kho trừ hàng chế biến (21/12/2026)

## Yêu cầu của ptg
1. Phần Chế biến: sau khi chế biến, hàng dùng để chế biến (NVL thô) được lưu nhật ký định lượng thành sổ theo dõi, lưu trong kho để đối chiếu kiểm kho / cân kho; có mục xuất file Excel nhập mua hàng để tải về nhập hàng thành phẩm.
2. Mục Kiểm kho làm giống Cân kho: tải tồn kho hiện tại lên, nhập số thực tế, hiện khớp / không khớp / lệch bao nhiêu, lưu nhật ký hao hụt; có TRỪ hàng đã xuất chế biến; ghi chú rõ đã xuất ngày nào, chế biến cái gì, có link sang nhật ký chế biến; xuất Excel nhật ký chế biến.

## Đã làm
- `docs/nangcap.js` (Chế biến):
  - Mỗi phiếu có dòng "Định lượng dùng" (NVL thô + số lượng theo đơn vị đã nhập) và "Định mức cho 1 <đơn vị thành phẩm>" khi phiếu có đúng 1 thành phẩm. Phiếu có `id="cb_<mã phiếu>"`.
  - Khối mới đầu tab: "Sổ định lượng · xuất file nhập mua hàng": chọn Từ ngày / Đến ngày (mặc định từ đầu tháng), xem tổng thành phẩm thu được và tổng NVL thô đã dùng, nút "Tải file Excel nhập mua hàng (N phiếu)" (gộp thành phẩm của các phiếu trong khoảng, tự tạo phiếu Nhập hàng cho phiếu chưa tạo) và "Tải Excel nhật ký chế biến".
  - File nhập mua hàng nay điền đơn giá từ bảng giá nhập (trước đây luôn 0).
  - Excel sổ chế biến thêm sheet "Định lượng" (NVL dùng, định mức trên 1 đơn vị thành phẩm).
  - Mục menu mới trong nhóm Kho: "Kiểm kho · hao hụt" (tab `hh`). `window.NCX` thêm `xuatSo`, `goCb(k,cn,day)` (nhảy sang Chế biến, đánh dấu phiếu), `cbIn`.
- `docs/cankho.js`: `nap(files,after)` nhận callback; xuất `window.CKX` ({st,nap,save,log,ten,setSel,chonFile}); cuối file nạp `kiemkho2.js`. Cân kho giữ nguyên hành vi.
- `docs/kiemkho2.js` (MỚI) tab Kiểm kho · hao hụt:
  - Dùng chung báo cáo tồn (sự kiện `pos`) với Cân kho; có nút nạp riêng, chọn cửa hàng.
  - Dự kiến thực tế = tồn POS − NVL thô đã xuất chế biến + thành phẩm chế biến CHƯA tạo file nhập hàng (đã tạo thì coi như đã nằm trong POS). Khoảng chế biến tính từ ngày nạp báo cáo (sửa được ô "Tính chế biến từ ngày") đến ngày kiểm; hai ô tick bật/tắt trừ NVL thô, cộng thành phẩm.
  - Nhập số thực tế (gõ 3+2, đổi đơn vị): hiện ✓ khớp / không khớp, thiếu (hao hụt) hoặc thừa bao nhiêu, ≈ tiền. Dưới tên hàng có ghi chú: đã xuất chế biến ngày nào, để làm gì, nút "Xem nhật ký chế biến" (nhảy sang phiếu).
  - Lưu = sự kiện `hhk` {k:'HH-<cn>-<ngày>', rows:[[mã,tồn POS,dùng CB,thu CB,dự kiến,thực tế,lệch,số gõ,đơn vị,giá]]}, cùng ngày + cửa hàng thì ghi đè, giữ mã đã lưu trước. Xóa = `xhhk`. Mở lại để sửa. Không cần sửa Apps Script (Api.gs cho qua sự kiện lạ).
  - Excel: kết quả kiểm kho (kèm sheet chế biến trong kỳ), nhật ký hao hụt (tất cả hoặc từng lần, có sheet tổng hợp theo mã), nhật ký chế biến.
- Đã thử Chrome thật với API giả: trừ/cộng chế biến đúng, khớp/thiếu đúng, lưu nhật ký, tải 3 file Excel, link sang phiếu chế biến, tải file nhập gộp, giao diện điện thoại không tràn ngang. Chưa thử với Apps Script thật.

## Chưa làm / lưu ý
- Cập nhật danh sách sản phẩm từ file "Danh sách hàng hoá (15).xlsx" (bỏ sản phẩm ngừng hoạt động + mục quản lý thêm/sửa/xóa sản phẩm) CHƯA làm trong phiên này. Phát hiện lúc đối chiếu: 2 mã cũ đã ngừng (kem nhãn 3DQTT3M8X6BA, Nắp quai nhám CCDCNAPUAYNHAM), 3 NVL mới đang hoạt động (Nước đá, Nước nóng 70 độ C, Nước lọc) và nhiều thành phẩm mới (loại 1).
- Kiểm kho tính chế biến theo ngày; nếu báo cáo tồn đã gồm cả phiếu chế biến trước đó, đặt "Tính chế biến từ ngày" đúng ngày để tránh trừ hai lần.

## Cập nhật 17:00: công thức chuẩn chế biến
- `docs/nangcap.js`: sự kiện mới `cte` {c: mã thành phẩm, oq/ou/ob: số lượng chuẩn (đơn vị nhập / đơn vị / đơn vị chuẩn), inp:[[mã NVL, base, số nhập, đơn vị]]} và `xcte` (xóa). Mỗi thành phẩm một công thức, lưu mới thì thay cũ. Không cần sửa Apps Script.
- Tab Chế biến: khối gập "Công thức chuẩn (N)" có + Công thức mới / Sửa / Xóa (chỉ admin và quản lý). Form riêng `F.std`: chọn 1 thành phẩm + số lượng chuẩn + NVL thô, nút "Lưu công thức chuẩn".
- Phiếu chế biến: nhập số lượng (hoặc đổi đơn vị) thành phẩm thì NVL thô tự thêm/tính theo tỉ lệ (`applyRecipe`). Sửa số NVL thô nào thì dòng đó đánh dấu `m` (chỉ lần này, không đè khi đổi số thành phẩm), công thức chuẩn không đổi. Nút "Tính lại theo công thức chuẩn" bỏ các chỉnh tay; nút "Lưu làm công thức chuẩn" (admin/quản lý, cần đúng 1 thành phẩm) cập nhật chuẩn theo số đang nhập. Mở phiếu cũ để sửa thì coi mọi dòng NVL là chỉnh tay, không bị tự tính đè.
- Đã thử Chrome thật với API giả: lưu chuẩn, nhập 4 thành phẩm ra NVL gấp đôi, chỉnh tay mứt dâu giữ nguyên khi đổi số thành phẩm, phiếu lưu đúng số đã chỉnh, công thức chuẩn không đổi.
