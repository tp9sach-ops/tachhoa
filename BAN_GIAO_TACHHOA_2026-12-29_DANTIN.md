# Bàn giao 29/12/2026: /order, mục "Dán tin Zalo"

- File mới `docs/dantin.js`, được chèn vào `order.html` qua `buildCommand` trong `vercel.json` (giống `nauthem.js`).
- Dán tin order -> bảng Món | Order | Tồn (cột Bán chỉ hiện khi tin có ghi bán) -> sao chép tin gọn.
- Đọc được dòng có hoặc không có dấu hai chấm, dòng "( tồn ...)" bị ngắt xuống hàng; "x" hoặc 0 xếp vào "Không order".
- Tin không ghi cửa hàng thì chọn tay.

## Còn tồn đọng
- Quét ảnh sổ (Nấu thêm) đọc sai nhiều chữ viết tay và tên hàng.
