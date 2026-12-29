# Bàn giao 29/12/2026: Nấu thêm, mục 1 (bảng cố định theo sổ)

Repo tp9sach-ops/tachhoa (main), web https://tachhoa.vercel.app/order. Trả lời tiếng Việt.
Làm TỪNG MỤC, xong đẩy GitHub rồi báo, chờ "tiếp tục".

## Đã làm (docs/nauthem.js)
- 15 dòng cố định đúng thứ tự sổ "Báo cáo nấu" (mảng SO).
- Mỗi dòng: Tồn cuối, Bán hôm nay, Order CN1, Order CN2. Cần nấu = CN1 + CN2 + bán - tồn (âm = 0).
- Order khác đơn vị sổ thì báo, tự nhập.
- Bỏ ảnh cắt từng dòng. Ảnh sổ hiện ghim phía trên, chạm để phóng to.
- Bỏ quét Tesseract (đọc sai). Hiện nhập Tồn cuối bằng tay.

## Còn lại: mục 2, tự điền Tồn cuối (chờ người dùng chọn)
- A: đọc trên máy, không khóa. Thử PP-OCR trên ảnh 28/12 chỉ đúng khoảng một nửa.
- B: Gemini qua api/ với GEMINI_API_KEY trên Vercel (trước đây người dùng không muốn dùng khóa).
- Tồn cuối đúng trên ảnh 28/12, theo thứ tự: 521, 66, 60, 72, 162, 2,85, 31,2, 36,1, 46,1, 28, 24,3, 18,8, 16, 2, x.
