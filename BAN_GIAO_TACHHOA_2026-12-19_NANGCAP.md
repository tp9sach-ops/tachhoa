# Bàn giao: Tách Hoa – đợt nâng cấp 7 yêu cầu (19/12/2026, phiên 2)

## Đã làm và đã đẩy lên main
| # | Yêu cầu | File | Trạng thái |
|---|---|---|---|
| 1 | Đăng nhập 1 lần, nhớ lâu | `docs/api.js`, `Code.gs` | Xong. Token chép ra localStorage + cookie 400 ngày, tự khôi phục khi mất localStorage. `MAX_THIET_BI` 5 -> 40 |
| 2 | Mở trong Zalo: nút chuyển sang trình duyệt | `docs/api.js` | Xong. Banner có nút Mở bằng trình duyệt (Android intent, iOS googlechrome), Sao chép liên kết, Để sau |
| 3 | Luôn nền sáng | `docs/api.js`, `index.html`, `ketca.html` | Xong. `color-scheme: only light`, bỏ luật `prefers-color-scheme:dark` |
| 4 | Đơn vị lẻ / chẵn + nút chọn | `docs/donvi.js`, `docs/nangcap.js` | Xong. Nút Lẻ/Chẵn ở Kho, Chuyển kho, Chế biến, Thống kê. Mục Khác > Đơn vị chẵn/lẻ chỉnh từng mã (lưu chung qua sự kiện `dvo`) |
| 5 | Gộp nút dưới, popup trượt từ dưới lên | `docs/nangcap.js` | Xong. 5 nút: Tổng quan, Bán, Kho, Đặt hàng, Khác |
| 6 | Mục Chế biến | `docs/nangcap.js` | Xong. Chọn thành phẩm + NVL thô + định lượng, tồn trước / còn lại / tổng tồn, sổ chế biến xuất Excel, lưu xong hỏi tạo phiếu Nhập hàng và tải file nhập mua |
| 7 | Thống kê xuất bán NVL theo ngày + đặt hàng mai + chép Zalo | `docs/nangcap.js` | Xong |

## Đã kiểm tra (jsdom giả lập, dữ liệu giả)
Nhóm nút + popup, tạo phiếu chế biến, tồn trước/còn lại, lưu, tạo phiếu nhập `cb`, xuất Excel (đã giả lập thư viện XLSX), bảng xuất bán theo ngày từ báo cáo POS, văn bản Zalo, trang đơn vị (87 mã), banner Zalo, cookie đăng nhập, không còn luật chế độ tối.
Lỗi tìm ra và đã sửa: mã có đơn vị chuẩn là đơn vị chẵn (vd Khay) bị đặt theo đơn vị lẻ (Viên).

## Việc Giang cần làm
- Dán lại `Code.gs` vào Apps Script rồi Triển khai > Quản lý bản triển khai > Phiên bản mới (để áp dụng nhớ 40 thiết bị). Phần web trên GitHub Pages tự cập nhật.
- Mở lại trang bằng Ctrl+F5 / xóa bộ nhớ đệm nếu còn thấy giao diện cũ.

## Chưa kiểm tra / còn làm
- Chưa chạy trên Apps Script thật và iPhone/Android thật (banner Zalo, nút mở trình duyệt, cookie trong Zalo WebView, nền sáng khi bật chế độ tối hệ điều hành).
- Chưa thử import file `NHAP_MUA_HANG_..._CHE_BIEN.xlsx` vào phần mềm bán hàng. File hiện để trống cột Đơn giá; cần nối `banggia.js` nếu muốn tự điền giá.
- Phiếu nhập tạo từ chế biến dùng số lượng theo đơn vị chuẩn của mã.
- Tồn dự kiến để đặt hàng là số ước tính (kiểm/tồn đầu kỳ + nhập + chế biến, chưa trừ hàng bán sau lần kiểm gần nhất).
- Trang Bán / Kho cũ (`index.html`) hiện đơn vị theo nút Lẻ/Chẵn qua `dvn`; chưa rà từng màn hình thật.
- `nangcap.js?v=1` trong `api.js`: nếu máy nào cache bản trước, tăng `v=2`.
