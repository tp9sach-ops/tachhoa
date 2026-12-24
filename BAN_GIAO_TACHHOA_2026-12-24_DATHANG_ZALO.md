# Bàn giao: Tách Hoa – trang chủ, đặt hàng, nhập từ Zalo (24/12/2026)

## Prompt cho phiên sau (dán nguyên văn)
Repo https://github.com/tp9sach-ops/tachhoa (nhánh main). Trả lời tiếng Việt. Đọc docs/nhanhang.js và file bàn giao này trước, sửa đúng phạm vi, kiểm tra thật rồi mới báo xong, đẩy lên GitHub, cuối phiên gửi file bàn giao kèm prompt như file này.
Yêu cầu gốc: trang chủ bỏ cảnh báo hết hàng, đưa "Đi nhanh tới" lên đầu, bỏ nút Tồn kho chi tiết / Kiểm kê bốc mẫu / Nạp số bán; làm lại Đặt hàng ngày mai (chọn hàng hiển thị, popup hỏi tồn và đơn vị, up file số bán, tin Zalo có số bán); dán tin Zalo thành bảng nhập hàng có số lượng, giá, sửa được và nhớ, xuất file nhập mua cho iPOS.

## Đã làm (đã đẩy lên main)
- docs/nhanhang.js (mới): toàn bộ phần trên. Trang chủ được chỉnh bằng cách sửa giao diện sau khi banhang.js vẽ (MutationObserver), không sửa banhang.js.
- docs/quydoi.js: thêm một dòng cuối để nạp nhanhang.js.
- Sự kiện KHO_ghi mới: dhl (danh sách hàng), tn (tồn), al (tên hàng đã sửa).
- Nhận tên hàng bằng từ điển viết tắt và so khớp từ, KHÔNG gọi AI.

## Chưa kiểm tra / còn lại
- Chưa thử trên web thật, lưu lên Google Sheet, iPhone, nhập file vào iPOS.
- Đã thử: bộ đọc tin Zalo và phần chỉnh trang chủ/đặt hàng bằng dữ liệu giả (jsdom).
- Phô mai viên chưa có giá nhập.
