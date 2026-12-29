# Bàn giao Tách Hoa, ngày 29/12/2026: mục "Nấu thêm"

## Dự án
- Repo: https://github.com/tp9sach-ops/tachhoa (nhánh main). Web tĩnh ở `docs/`, hàm máy chủ ở `api/`, Vercel: https://tachhoa.vercel.app (trang `/order`).
- Trả lời người dùng (Gp) bằng tiếng Việt. Kiểm tra commit mới nhất trước khi sửa và đẩy. Cuối phiên gửi file bàn giao `.md`.
- Commit tính năng: `faaeed5`.

## Yêu cầu của Gp
1. Nút "Nấu thêm" dưới "Order ngày mai", và cạnh nút sao chép của tin tổng 2 chi nhánh.
2. Tải ảnh sổ tồn (tồn cuối kho bếp) → hiện loại hàng và số tồn → người dùng kiểm tra, sửa → bấm xác nhận.
3. Gp viết: "Tồn kho bếp - order CN1 - order CN2 - số bán hôm nay = số cần phải nấu". Code tính phần thiếu: **cần nấu = order CN1 + order CN2 + bán hôm nay − tồn bếp**, âm thì bằng 0.
4. Bảng hiện rõ các số, sửa được; sau xác nhận hiện tin để sao chép gửi Zalo.

## Đã làm
- `docs/nauthem.js`: nút, bảng, đọc ảnh, tin Zalo. Lưu trên máy theo khóa `nau_YYYY-MM-DD` (không lưu ảnh).
- `api/docso.js`: đọc ảnh bằng Gemini (`gemini-3.8-flash`, đổi bằng biến `GEMINI_MODEL`).
- `vercel.json`: `buildCommand` dùng `sed` chèn `nauthem.js` vào `docs/order.html` lúc triển khai. File `order.html` trong repo KHÔNG có thẻ script này; thử trên máy phải tự chèn.

## Quy tắc đang dùng
- Trà sữa quy ra bịch: cốt trà theo loại và cốt sữa. 1 mẻ = 3200 ml cốt trà + 1400 ml cốt sữa = 4600 ml, làm tròn lên từng cửa hàng rồi cộng.
- Order ngày mai = bán + 4 L − tồn. Trà sữa lài = ô long nhài.
- Cột "Bán hôm nay" nhập tay. Đơn vị sổ khác đơn vị order thì cảnh báo, không tự đổi.

## Giới hạn
- Số order CN1/CN2 chỉ tự lấy được nếu nhập trên CÙNG một máy trong ngày (localStorage). Khác máy thì nhập tay vào bảng.
- Nút ở trang chủ lấy số của "Order ngày mai".
- `/api/docso` chỉ kiểm tra Origin, người ngoài có thể giả mạo và tốn hạn mức khóa Gemini.

## Kiểm tra đã làm
- `node --check` hai file; chạy thử bằng jsdom với số giả: nút hiện đúng, tin Nấu thêm tạo được.
- CHƯA thử: đọc ảnh thật, điện thoại thật, trang đã triển khai, trạng thái build Vercel của `faaeed5`.

## Việc tiếp theo
1. Gp tạo khóa tại Google AI Studio, thêm biến `GEMINI_API_KEY` trong Vercel (Settings → Environment Variables), rồi Redeploy.
2. Gp thử chụp sổ thật trên điện thoại; sửa theo kết quả đọc.
3. Hỏi Gp: order 2 cửa hàng nhập trên 1 hay 2 máy? Nếu 2 máy cần lưu chung (có thể qua Apps Script/Sheet sẵn có).
