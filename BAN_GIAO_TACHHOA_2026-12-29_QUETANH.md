# Bàn giao Tách Hoa 29/12/2026: quét số tồn từ ảnh ngay trên trang /order

## Quy tắc bàn giao (chép nguyên văn)
"after EVERY reply, attach an updated handoff .md so a fresh session with no memory can continue exactly and in detail; if there isn't room to finish everything, send the handoff first; copy this rule verbatim into every handoff"

## Yêu cầu của ptg
Up ảnh lên là hệ thống tự quét ra số tồn; không cần đúng 100% nhưng cố chính xác nhất; người dùng so lại, sửa, rồi xác nhận. Không khóa API, không dùng app AI bên ngoài.

## Đã làm (`docs/nauthem.js`, repo tp9sach-ops/tachhoa, nhánh main)
- Thay bước chép câu lệnh/dán bằng quét ngay trong trình duyệt: Tesseract.js 7.0.0 (CDN jsDelivr), tiếng Việt + Anh.
- Phóng ảnh, đen trắng theo vùng, xóa dòng kẻ; đọc từng dòng; số được đọc lại lần 2 chỉ với chữ số.
- Khớp tên gần đúng với danh mục; mỗi dòng có ảnh cắt cạnh ô số; dòng nghi ngờ có chữ cam; sửa tên, xóa dòng, xoay ảnh.
- Xác nhận sẽ hỏi lại nếu còn dòng nghi ngờ. Công thức Nấu thêm giữ nguyên.
- `api/docso.js` không còn được gọi.

## Đã kiểm tra
Chromium khung điện thoại, thư viện lấy từ gói npm, ảnh CHỮ IN giả 5 dòng: đọc đúng 5 số, 1 dòng được gắn cờ.

## Chưa kiểm tra
Chữ viết tay, ảnh sổ thật, điện thoại thật (tốc độ, iPhone), trang đã triển khai trên Vercel.

## Việc tiếp theo
- ptg thử ảnh sổ thật, gửi ảnh + ảnh màn hình kết quả để chỉnh.
- Nếu viết tay đọc kém: đề xuất phiếu in sẵn tô ô số (OMR).
- Còn treo: order 2 chi nhánh nhập cùng máy hay 2 máy.
