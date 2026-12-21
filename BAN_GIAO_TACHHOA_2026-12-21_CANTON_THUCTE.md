# Bàn giao: Tách Hoa – Nhập số thực tế và gợi ý tồn đầu kỳ (21/12/2026)

## Quy tắc làm việc của ptg (chép nguyên văn, áp dụng cho mọi bàn giao)
- Sau MỖI câu trả lời, đính kèm file bàn giao .md đã cập nhật để phiên mới không có trí nhớ vẫn tiếp tục chính xác và chi tiết; nếu không đủ chỗ làm hết thì gửi file bàn giao trước.
- Sửa mã: đưa đoạn "tìm" đầy đủ (không viết tắt, không "...") để dán vào ô tìm của trình soạn thảo, rồi mã thay thế đầy đủ.
- Cần xem phần mã nào thì hỏi ptg gửi.

## Yêu cầu của ptg
Có file báo cáo tồn kho POS (BAO_CAO_TON_KHO_HIEN_TAI, 2 sheet = 2 cửa hàng). Cần mục để nạp file, hiện tổng tồn, ptg đi kiểm thực tế và điền số, hệ thống gợi ý số cần nhập vào tồn đầu kỳ để khớp. Ví dụ: tồn POS -2, thực tế 4 → nhập 6 (= thực tế − tồn hiện tại).

## Đã làm (chỉ sửa `docs/cankho.js`, tab "Cân kho")
- Nạp file: dùng luôn bước 1 có sẵn (chọn file, app nhận sheet theo mã kho ZDD5R2G8N97Z = TÁCH HOA/CN1, ZQGM1JBQ9KJX = NVC/CN2). Sự kiện `pos` nay giữ thêm giá trị tiền, tên, đơn vị: rows [mã, SL, tổng tiền, tên, đơn vị] (code cũ chỉ đọc r[0], r[1] nên không ảnh hưởng).
- Khối "Tổng tồn kho theo file đã nạp" (`tongHtml`): mỗi cửa hàng số mã, còn hàng, âm, giá trị; cộng 2 cửa hàng. Bảng chi tiết cũ gập vào `<details>`.
- Mục mới "3. Nhập số thực tế · gợi ý tồn đầu kỳ" (`viewDem`): mỗi mã có ô số thực tế (gõ được 3+2, dấu phẩy) + chọn đơn vị (Chai/Lít/ML...), đổi về đơn vị chuẩn bằng `base()`. Gợi ý = thực tế − tồn POS: dương → "Nhập + X" (hiện đủ đơn vị bằng `V.both`), âm → "Giảm X (POS cao hơn thực tế)", bằng → khớp. Có ô tìm tên, đếm "đã nhập a/N mã". Bản nháp giữ trong localStorage `ck_dem_<cn>`.
- Nút "Lưu số thực tế": ghi phiếu `pk` loai `kk` có `snap` (tồn POS lúc đếm) giống luồng phiếu đếm cũ, nên nút "File cân theo số đếm" và Kiểm tồn dùng chung được. Thêm `posId`, `posDay`. Cùng ngày + cùng cửa hàng thì ghi đè.
- Nút "Tải file tồn đầu kỳ gợi ý (Excel)" (`xuatTdk`): sheet "Dữ liệu dùng để import" (Mã, Tên, Mã đơn vị, Số lượng, Giá, đơn vị chẵn nhất) cho mã cần nhập thêm; sheet "Can giam" cho mã POS cao hơn thực tế. Mã ngoài danh mục (vd Nước đá 4XA7A3GND6BR) bị bỏ khỏi file.
- Mục "4. Cân kho" là phần cũ đánh số lại. Không sửa Api.gs, không cần dán lại Apps Script. `cankho.js` được nạp kèm `?_=Date.now()` nên Ctrl+F5 là đủ.

## Kiểm tra
- Chrome thật (420px), API giả, file thật của ptg: nạp 2 sheet (83 và 82 mã), nhập mứt dâu 4 (tồn -40) → Nhập +44 ML; phô mai tươi 0 → +0,722 Khay; rich 1+2 → +3,767 Hộp; lưu tạo 1 phiếu `pk kk` 3 mã; tải được file Excel đúng nội dung.
- Chưa thử Apps Script thật; chưa thử import file vào iPOS.

## Lưu ý
- Số gợi ý tính theo báo cáo đang nạp: nên xuất báo cáo tồn đúng lúc đếm rồi nạp (nếu nạp báo cáo khác sau khi lưu số đếm sẽ có cảnh báo).
- Giá trị tiền trong "Tổng tồn kho" chỉ có với báo cáo nạp sau bản này (báo cáo cũ không có tiền).
- Dòng "Chưa có tồn đầu kỳ" (đỏ) ở mục 2 là của luồng cũ (tồn đầu kỳ trong app), không liên quan file gợi ý.

## Cập nhật chiều 21/12/2026: bỏ hết cách cân kho cũ + lịch sử có xóa
- `docs/cankho.js` viết lại gọn: tab Cân kho chỉ còn 4 phần: 1 Nạp báo cáo tồn kho (chỉ nhận file BÁO CÁO TỒN KHO HIỆN TẠI, 1 file 2 sheet), Lịch sử, 2 Tồn hiện tại (tổng + bảng gập), 3 Nhập số thực tế · gợi ý tồn đầu kỳ.
- ĐÃ BỎ: nạp phiếu nhập mua / tồn đầu kỳ / xuất bán GOOD_ISSUE / công thức / phiếu đếm trong tab này; file nhập mua về 0, tồn đầu kỳ về 0, phiếu đếm, file cân theo số đếm; phân tích lệch/âm cũ; nút "Sang dự kiến đặt hàng". Dữ liệu cũ (`ckn`, `ctp`, `gi` tên "Cân kho") còn trong nhật ký nhưng không còn code nào dùng. Đặt hàng ngày mai (`datmai.js`) có nạp số bán riêng, không ảnh hưởng.
- Lịch sử (phần giữa tab): danh sách báo cáo tồn đã nạp (cửa hàng, số mã, tên file, người nạp, giờ, nhãn "đang dùng") và danh sách số thực tế đã lưu; mỗi dòng có nút Xóa (hỏi xác nhận). Xóa báo cáo = sự kiện `xpos` {cn, day, ref=id}; nếu còn báo cáo nạp trước đó thì app dùng lại. Xóa số thực tế = `xpk` {k}. Api.gs đã chặn đúng quyền cho `xpos`/`xpk` (cần quyền `kt` với nhân viên), không phải sửa.
- Đã thử Chrome thật với API giả: nạp, lưu số đếm, xóa số đếm, xóa báo cáo đều đúng; cửa hàng không còn báo cáo thì hiện "chưa nạp".

## Cập nhật 14:05: cột "Cần nhập tồn đầu kỳ"
- `docs/cankho.js`: bảng mục 3 trên màn hình rộng (>=700px) có cột thứ 3 bên phải "Cần nhập tồn đầu kỳ" (chữ lớn, xanh = nhập thêm, cam = giảm, "✓ khớp"). Trên điện thoại vẫn hiện số gợi ý dưới tên hàng (2 cột) cho khỏi tràn ngang. Hai chỗ cùng class `.ck-g`, `lamMoi` cập nhật cả hai; CSS `.ck-d` (desktop) / `.ck-m` (mobile).

## Cập nhật 14:12: lịch sử gập + tìm theo ngày
- `docs/cankho.js` `lichSu()`: lịch sử là `<details id="ck-ls">` mặc định ĐÓNG (tiêu đề ghi số bản nạp · số bản đếm), bấm mũi tên mới sổ ra. Bên trong có ô "Tìm theo ngày" (`ck-hd`, lọc theo `e.day`, nút "Xem tất cả") và các dòng nhỏ gọn (font 12,5px: cửa hàng · số mã · giờ · người · đang dùng, tên file một dòng cắt bớt, nút Xóa nhỏ). Trạng thái mở/đóng giữ trong biến `hOpen` (không bị đóng lại khi app vẽ lại).

## Cập nhật 14:15: đơn giá theo đơn vị tính
- `docs/cankho.js`: dưới tên hàng có dòng "Đơn giá: X đ/<đơn vị đang chọn>", tự đổi khi đổi ô đơn vị (giá đơn vị chuẩn x hệ số `V.toBase(c,u,1)`; vd mứt dâu 98,39 đ/ML = 98.390 đ/Chai). Nguồn giá: `K.gia(c)` (bảng giá nhập `bangianhap.js`), nếu không có thì lấy tổng tiền / số lượng của báo cáo POS (chỉ khi tồn > 0), không có nữa thì ghi "chưa có". Cột gợi ý thêm "≈ thành tiền đ" (số cần nhập x giá) (`giaBase`, `giaHtml`, `dgia`). File Excel xuất vẫn dùng đúng giá theo đơn vị chẵn (`K.xrow`).

## Cập nhật 14:31: dòng "Quy đổi"
- `docs/cankho.js` `quyHtml(c)`: dưới đơn giá có dòng "Quy đổi: 1 Chai = 1.000 ML · 1 Lít = 1.000 ML ..." lấy từ `V.units(c)` (đơn vị lớn hơn chuẩn: 1 <đv> = f <chuẩn>; đơn vị nhỏ hơn chuẩn: 1 <chuẩn> = 1/f <đv>, vd 1 Khay = 54 Viên). Dữ liệu quy đổi lấy từ danhmuc.js nên sai quy đổi thì sửa ở file quy đổi, không sửa ở đây.

## Cập nhật 14:45: tải Excel tồn cuối, chọn từng mã
- `docs/cankho.js`: mỗi hàng có ô tick (trước tên hàng, mặc định tick; mờ/không tick được khi chưa nhập số thực tế). Trên bảng có nút "Chọn tất cả đã đếm", "Bỏ chọn tất cả", "Tải Excel tồn cuối (đã chọn)" (cũng có nút ở cuối bảng). Dòng tổng hiện "đã chọn xuất file N mã". Trạng thái bỏ tick giữ trong biến `off[cn]` (mất khi tải lại trang).
- `xuatTon()`: file `TON_CUOI_<mã kho>_<ngày>.xlsx`, sheet 1 "Dữ liệu dùng để import" (Mã, Tên, Mã đơn vị, Tên đơn vị, Tồn cuối (số lượng), Giá; đơn vị chẵn nhất qua `K.xrow`), sheet 2 "Chi tiết" (tồn POS hiện tại, tồn cuối thực tế, chênh lệch theo đơn vị chuẩn). Chỉ gồm mã đã nhập số thực tế và đang tick.
- Nút "Tải file tồn đầu kỳ gợi ý" cũng chỉ lấy các mã đang tick.
- Đã thử Chrome thật: bỏ tick 1 mã thì file thiếu mã đó; nút chọn/bỏ chọn tất cả cập nhật đúng.
