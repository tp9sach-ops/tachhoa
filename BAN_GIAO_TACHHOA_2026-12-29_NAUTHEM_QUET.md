# Bàn giao 29/12/2026: Nấu thêm, tự điền Tồn cuối

Repo tp9sach-ops/tachhoa (main), web https://tachhoa.vercel.app/order.

- docs/nauthem.js: tải ảnh sổ -> POST /api/docso -> điền cột Tồn cuối (15 dòng cố định). Lỗi quét thì giữ số cũ, nhập tay.
- api/docso.js: Gemini (mặc định gemini-3.8-flash, đổi bằng GEMINI_MODEL). Cần GEMINI_API_KEY trên Vercel rồi Redeploy.
- Đã test với phản hồi Gemini GIẢ. Chưa đọc ảnh thật bằng Gemini, chưa thử điện thoại thật.
- Tồn cuối đúng trên ảnh 28/12: 521, 66, 60, 72, 162, 2,85, 31,2, 36,1, 46,1, 28, 24,3, 18,8, 16, 2, x(=0).
