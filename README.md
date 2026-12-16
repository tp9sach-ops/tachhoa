# Tách Hoa

Kết ca, tồn kho, báo cáo nấu, thống kê, cảnh báo. Chạy trên Google Apps Script, dữ liệu lưu ở Google Sheet.

- Web: https://script.google.com/macros/s/AKfycbyj9X5f7YuxVOQLM0StYsKOFsdQPYdf7-GvU0VK8lJApg6SnjTS87GsOgfpKSxWxwoESA/exec
- File cần có: `Code.gs`, `Index.html`, `appsscript.json`, `.github/workflows/deploy.yml`

## Cài tự triển khai (làm 1 lần)

1. Bật Apps Script API tại https://script.google.com/home/usersettings
2. Trên máy tính: `npm i -g @google/clasp@2.4.2` rồi `clasp login`
3. Vào repo > Settings > Secrets and variables > Actions, tạo 2 secret:
   - `CLASPRC_JSON`: toàn bộ nội dung file `~/.clasprc.json`
   - `SCRIPT_ID`: mở Apps Script từ Google Sheet > Cài đặt dự án > ID tập lệnh
4. Vào tab Actions > Trien khai Apps Script > Run workflow
