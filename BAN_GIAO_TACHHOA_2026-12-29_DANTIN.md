# Bàn giao 29/12/2026: /order, mục "Dán tin Zalo"

- File mới `docs/dantin.js`, được chèn vào `order.html` qua `buildCommand` trong `vercel.json` (giống `nauthem.js`).
- Luồng: dán tin CN thứ nhất -> "Tiếp tục" CN còn lại -> "Tạo tin 2 CH" (tin tổng `tinChung`, có nút Nấu thêm). Cũng tạo được tin 1 CH.
- Dữ liệu ghi vào `order_mai_0/1` như nhập tay, cờ `dan:1` nghĩa là lấy số order trong tin (không tính bán + 4 L - tồn). Bịch = làm tròn lên (L / 4,6) từng cửa hàng rồi cộng.
- Tên viết tắt được ánh xạ sang danh mục trong bảng `TEN` của `dantin.js`; tên lạ vào nhóm "Hàng từ tin Zalo".
- Món không phải trà sữa mà order 0 hoặc x không đưa vào tin tổng.

## Còn tồn đọng
- Quét ảnh sổ (Nấu thêm) đọc sai nhiều chữ viết tay và tên hàng.
