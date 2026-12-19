# Bàn giao: Tách Hoa – giao diện mới + mở từ Zalo (19/12/2026, phiên 3)

## Đã làm và đã đẩy lên main
| Việc | File | Ghi chú |
|---|---|---|
| Giao diện mới theo phong cách erp | `docs/index.html`, `docs/nangcap.js`, `Index.html`, `docs/ketca.html` | Thanh trên nền xanh đậm có logo góc trái (hiện cả trên điện thoại), bộ lọc cửa hàng/ngày ở hàng dưới; thanh nút dưới bo góc, nút đang chọn có nền; máy tính có menu trái tối, vạch vàng; thẻ số liệu có vạch màu trên cùng |
| Mở trong Zalo chuyển sang trình duyệt | `docs/api.js` | Làm theo `minigame2/zalo-open.js`: bảng toàn màn hình ngay khi vào, nút Mở bằng trình duyệt (Android intent, iPhone `x-safari-https`), Sao chép liên kết, Tiếp tục trong Zalo (nhớ trong phiên). Thử trên máy tính: `?zalo=1`, tắt: `?noz=1` |

## Giữ nguyên để không vỡ phiên trước
Tên biến CSS cũ (`--bg --c --ink --mu --ln --p --on --so --bad`), id `cn`, `ngay`, các lớp `.card .tw .bar .rw .st .cart`, chuỗi `<button class="ib" onclick="doiPin()">` (ketca.html cần để chèn nút Kho). Số phiên bản: `api.js?v=7`, `nangcap.js?v=2`.
Class thanh trên là `.apphd` (không dùng `.hd` vì nangcap.js đã dùng).

## Đã kiểm tra (Chrome thật, dữ liệu giả, 390px và 1280px)
Trang chính điện thoại + máy tính, trang Két tiền điện thoại, bảng Zalo giả lập user-agent Zalo Android, bấm Tiếp tục trong Zalo.

## Chưa kiểm tra
- Chưa thử trên Zalo thật / iPhone thật (nút mở trình duyệt, intent, x-safari).
- Chưa rà từng màn hình sâu (Kiểm tồn, Chế biến, Thống kê) bằng mắt sau khi đổi màu; chỉ đổi biến màu và thẻ.
- Bảng Tổng quan trên điện thoại vẫn cuộn ngang (cột Tổng).
- `Index.html` gốc đổi nên workflow tự triển khai Apps Script sẽ chạy.
