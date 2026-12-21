# Bàn giao: Cân kho, mục "Hàng chưa kiểm" theo danh sách tổng (21/12/2026)
- docs/cankho3.js: danh sách tổng = KK_DATA.items loại NVL + CCDC đang hoạt động (r[6]!==0).
  Có tick file trong Lịch sử: chưa kiểm = mã không có trong file nào đã tick (báo cáo tồn hoặc số thực tế đã lưu), tách theo cửa hàng.
  Không tick: chưa kiểm = mã chưa nhập số thực tế ở bảng đang mở.
- docs/cankho2.js: chỉ đưa SEL ra window.CKSEL.
- cankho.js, cankho2.js, cankho3.js nạp từ cuối docs/quydoi.js.
- Đã thử bằng Chromium với dữ liệu giả. Chưa thử với file thật.
- Còn lại: thử trên file và iPOS thật; đồng bộ tồn đầu kỳ (ck_td_<cn>) lên Google Sheet.
