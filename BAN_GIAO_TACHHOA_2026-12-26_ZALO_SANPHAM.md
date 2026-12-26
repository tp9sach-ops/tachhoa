# Bàn giao: Tách Hoa – thêm/sửa/xóa sản phẩm trong "Nhập hàng từ Zalo" (26/12/2026)

## Prompt cho phiên sau
Repo https://github.com/tp9sach-ops/tachhoa (main, web tĩnh trong docs/). Đọc file này, docs/nhanhang.js (hàm zl, parse) và docs/sanpham.js (hàm mo). Trả lời tiếng Việt, sửa đúng phạm vi, sửa dạng tìm-và-thay, kiểm tra cú pháp và chạy thử trước khi đẩy lên GitHub.

## Đã làm (đã đẩy lên main: f613a9d, 6f8719b)
- Mỗi dòng phiếu: "+ SP mới" (điền sẵn tên, đơn vị), "Sửa / xóa SP", "Bỏ dòng". Mỗi cửa hàng có "+ Thêm dòng".
- "Xóa sản phẩm" là ẩn khỏi danh mục, khôi phục ở Khác › Danh sách sản phẩm.
- Đọc thêm đơn vị lon, cuộn, cây, cái, thùng, bao. Dòng "Bỏ qua" không còn mất khi đổi hàng.
- Nhân viên không thấy nút thêm/sửa sản phẩm.

## Đã thử / chưa thử
Đã thử bằng jsdom với API giả. Chưa thử trên web thật.
