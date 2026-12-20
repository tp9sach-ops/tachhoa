# Bàn giao: Tách Hoa – tài khoản nhân viên, phân quyền, giao phiếu kiểm kê (20/12/2026)

## Yêu cầu gốc của Giang
1. Xuất Excel từng phiếu (không xuất gộp tất cả).
2. Mục Nhân viên: tạo tài khoản + mật khẩu (PIN), sửa, xóa, phân quyền dùng app, phân quyền nhóm hàng được kiểm.
3. Admin tạo phiếu kiểm, chọn hạn hoàn tất; nhân viên vào app nhận thông báo dẫn tới phiếu; nhân viên chỉ thấy hàng được giao; lưu xong admin kiểm trên phiếu tổng; có thêm "người kiểm" và "thời gian" chỉ để xem/kiểm soát trong app, KHÔNG thêm vào file mẫu khi xuất Excel.

## Đã làm
| Việc | File | Ghi chú |
|---|---|---|
| Xuất Excel từng phiếu | `docs/kiemkho.js` | Đã có từ commit 9ab72d1 (nút "Xuất Excel" trên mỗi phiếu). Phiếu giao kiểm: mỗi người một nút + "Xuất Excel tổng" (đúng mẫu KIEM_KHO cũ, không có cột người kiểm/thời gian) |
| Tài khoản, PIN, sửa, xóa, quyền, nhóm hàng | `Code.gs` (suaNV, dsNV, thongTin, quyen_), `docs/nhanvien.js` (Kho > Khác > Nhân viên, chỉ admin) | Sheet NhanVien thêm cột `Quyen`, `Hang` (tự thêm cột cho sheet cũ). Đặt PIN mới cho ai thì máy của người đó phải đăng nhập lại |
| Giao phiếu kiểm, hạn, thông báo, phiếu tổng, duyệt | `Api.gs` (KHO_tai lọc theo người, KHO_ghi kiểm tra), `docs/kiemkho.js` (tab "Giao kiểm", banner, phiếu tổng, Duyệt/Mở lại) | Sự kiện nhật ký mới: `gv` (giao), `xgv` (xóa giao), `dgv` (duyệt v=1 / mở lại v=0). Phiếu nhân viên là `pk` có `gv`, `u`; khóa `k = gv~tên` |
| Ẩn mục theo quyền | `docs/nangcap.js` (okT), `Index.html` (okTab) | |

## Quy tắc
- Quyền (cột Quyen): `tq ban kho kt ck cb dat so dl ca sg tk`. admin/quản lý = tất cả. Nhân viên để trống = như trước (mọi mục trừ `dl`); `-` = không mục nào (chỉ làm phiếu được giao).
- Cột Hang: nhóm hàng được giao kiểm, ngăn cách `|`; trống = mọi nhóm. Chỉ lọc ở hộp thoại giao (máy chủ không biết nhóm hàng); máy chủ chặn bằng danh sách mã đã giao.
- Nhân viên chỉ nhận từ máy chủ phiếu giao của mình và phiếu mình nhập. Không có quyền `kt` thì không nhận phiếu/POS kiểm tồn chung. Nhập phiếu giao là kiểm mù (không hiện tồn sổ/POS), không thêm sản phẩm ngoài, ngày bị khóa.
- Số liệu chỉ tính vào kiểm kho cuối ngày/đối soát SAU KHI admin bấm Duyệt. Sau duyệt nhân viên không sửa được; admin bấm "Mở lại" để cho sửa.
- Máy chủ đặt `at` (thời gian) và `by` (người) cho mọi sự kiện.
- Máy chủ chặn theo quyền: kiểm tồn (kt), chế biến (cb), sổ kho/nấu (sg), kết ca (ca), thống kê (tk). Các mục còn lại (bán, nhập nhanh, chuyển kho, đặt hàng) mới ẩn ở giao diện, chưa chặn ở máy chủ.

## Đã kiểm tra
- Logic máy chủ chạy với dữ liệu giả: NV không giao/duyệt được, mã trùng bị chặn, mã ngoài phần giao bị chặn, giả mạo khóa phiếu bị chặn, sau duyệt không sửa, tạo/sửa/xóa tài khoản, giữ quyền khi để trống.
- Giao diện chạy trong jsdom: admin giao phiếu, NV thấy banner + chỉ mặt hàng được giao + không lộ tồn sổ, lưu, admin xem phiếu tổng và duyệt, trang Nhân viên, menu tài khoản không quyền.

## Việc Giang cần làm
- Dán lại `Code.gs` và `Api.gs` vào Apps Script > Triển khai > Quản lý bản triển khai > Phiên bản mới. Chưa làm thì web báo "máy chủ chưa là bản mới".
- Mở lại trang bằng Ctrl+F5 (đã tăng `kiemkho.js?v=10`, `nangcap.js?v=6`, `nhanvien.js?v=1`, `api.js?v=12`).

## Chưa kiểm tra / còn làm
- Chưa chạy trên Apps Script thật, iPhone/Android thật, Zalo thật (banner, hộp thoại giao phiếu, chọn ngày giờ hạn).
- Thông báo là banner khi mở app, tự cập nhật mỗi 60 giây khi app đang mở; chưa có thông báo đẩy khi app đóng.
- Chưa chặn ở máy chủ các mục: bán, nhập nhanh, chuyển kho, đặt hàng.
- Sửa phiếu giao khi NV đã nộp: hàng bị bỏ khỏi phần giao vẫn nằm trong phiếu NV đã nộp.

## Lưu ý cho phiên sau
- Sửa theo find-and-replace, không thay cả file; giữ tên biến CSS cũ và id `cn`, `ngay`.
- Tăng `?v=` khi đổi `api.js`, `kiemkho.js`, `nangcap.js`, `nhanvien.js`.
