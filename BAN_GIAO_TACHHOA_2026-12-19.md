# Bàn giao: Tách Hoa – mục Kiểm tồn (19/12/2026)

## Đã làm (đã đẩy lên main)
- `docs/kiemkho.js`: mục **Kiểm tồn** (nằm sau tab Kho) gồm Tồn đầu kỳ, Nhập hàng, Kiểm cuối ngày, Đối soát, Cảnh báo, Nhật ký.
- `docs/danhmuc.js`: danh mục 83 mã + 4 mã Đá + quy đổi đơn vị, sinh bằng `tools/tao_danhmuc.py` từ các file Excel của phần mềm bán hàng.
- `docs/api.js`: nạp lần lượt congthuc.js, danhmuc.js, banggia.js, kiemkho.js.
- Không đổi backend (Code.gs, Api.gs): phiếu lưu bằng KHO_ghi/KHO_tai như các mục khác, người lưu/sửa/xóa do máy chủ gắn.

## Cách tính
- Cần kiểm = tồn đầu kỳ + nhập mua - xuất bán. Xuất bán thực tế = tồn đầu kỳ + nhập mua - kiểm cuối ngày.
- Báo cáo POS: nếu hầu hết số tồn là âm thì hiểu là chỉ có số bán (xuất bán = -tồn POS); chọn tay kiểu khác ở mục Đối soát.
- Sai số cho phép chọn 0 / 0,5 / 1 / 2 / 5 %.
- Mã kho: CN1 = ZDD5R2G8N97Z (TÁCH HOA), CN2 NVC = ZQGM1JBQ9KJX (TÁCH HOA - NGUYỄN VĂN CỪ).

## Đã kiểm tra (trình duyệt thật, dữ liệu giả, 390px)
Lưu / sửa / xóa phiếu, nhật ký, chọn nhiều + xóa, thêm sản phẩm ngoài danh mục, cảnh báo nghi sai đơn vị (hàng nền hồng), nạp file BAO_CAO_TON_KHO, đối soát, xuất 3 file Excel (tồn đầu kỳ, nhập mua, đối soát).

## Chưa kiểm tra
- Chưa chạy trên Apps Script thật với dữ liệu thật; chưa thử trên iPhone thật.
- Chưa import thử file Excel xuất ra vào phần mềm bán hàng.
- Muốn đổi nhóm của một mã: sửa GHI_DE trong tools/tao_danhmuc.py rồi chạy lại.

## Cập nhật: giá nhập tự quy đổi (mục 1)
- `docs/banggia.js` sinh từ file bảng giá nhập bằng `python3 tools/tao_banggia.py DS_BANG_GIA_NHAP.xlsx > docs/banggia.js`.
- Phiếu Tồn đầu kỳ / Nhập hàng / Kiểm cuối ngày tự điền đơn giá theo đơn vị chuẩn (giá theo ML, Viên, Gram... được quy đổi bằng bảng quy đổi), hiện "số lượng × đơn giá = thành tiền" ở từng dòng và tổng giá trị phiếu; sửa tay được, nút "Dùng bảng giá" để quay lại giá tự động.
- Nhiều dòng giá cho một mã: lấy dòng còn hiệu lực theo ngày phiếu, cập nhật mới nhất; không có dòng hợp lệ thì lấy dòng mới nhất và ghi "ngoài hạn".
- Giá lưu theo từng phiếu (đổi bảng giá sau không làm đổi phiếu cũ). Xuất Excel nhập mua / tồn đầu kỳ đã có cột đơn giá.
- 65/87 mã có giá; 22 mã không có trong bảng giá (nhập tay); 12 mã trong bảng giá không có trong danh mục nên bỏ qua.
- Còn lại: mục "Tồn kho hiện tại" (số cần kiểm = tồn đầu kỳ + nhập mua - xuất bán).
