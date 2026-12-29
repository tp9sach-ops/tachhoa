# Bàn giao Tách Hoa 29/12/2026: đọc ảnh sổ không dùng API key

Đọc kèm `BAN_GIAO_TACHHOA_2026-12-29_NAUTHEM.md`. Phần đọc ảnh và khóa Gemini trong file đó đã BỎ.

## Yêu cầu mới của Gp
Không dùng Gemini API key; muốn đọc số trên ảnh chính xác.

## Đã làm (`docs/nauthem.js`)
- Nút "1. Sao chép câu lệnh đọc ảnh" → Gp gửi ảnh + câu lệnh vào app Gemini hoặc ChatGPT → dán câu trả lời → "2. Điền vào bảng".
- Mỗi dòng: `Tên: số đơn vị`. Số không rõ ghi `?` (để trống, bắt người dùng nhập).
- Ảnh tải lên web chỉ để so số, không gửi đi đâu.
- `api/docso.js` còn trong repo nhưng không còn được gọi; có thể xóa nếu Gp đồng ý.

## Lưu ý
- `vercel.json` chèn `nauthem.js` vào `order.html` lúc build.
- Đã thử bằng jsdom với chữ dán giả. Chưa thử ảnh thật, điện thoại thật, trang đã triển khai.
- Order CN1/CN2 chỉ tự điền khi nhập trên cùng một máy.

## Việc tiếp theo
Gp thử với ảnh sổ thật; chỉnh câu lệnh và cách tách dòng theo kết quả. Hỏi Gp có nhập order trên 2 máy không.
Cuối phiên gửi file bàn giao `.md`; kiểm tra commit trước khi đẩy.
