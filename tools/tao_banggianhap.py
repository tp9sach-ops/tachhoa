# Dùng: python3 tools/tao_banggianhap.py "Danh_sách_bảng_giá_nhập.xlsx"  ->  ghi docs/bangianhap.js
import sys, json, openpyxl
ws = openpyxl.load_workbook(sys.argv[1], data_only=True)['Dữ liệu']
best = {}
for r in ws.iter_rows(min_row=2, values_only=True):
    if not r[2] or r[10] != 'Đang hoạt động': continue
    d, t = str(r[11]).split(' '); dd, mm, yy = d.split('/')
    k = yy + mm + dd + t.replace(':', '')
    key = (r[2], r[4])
    if key not in best or k > best[key][3]: best[key] = [r[2], r[4], r[5], k]
js = ("/* Bảng giá nhập: [mã hàng, mã đơn vị tính, đơn giá trên đơn vị đó, thời điểm tạo]. Mã có nhiều dòng thì lấy dòng tạo sau cùng.\n"
      "   Cập nhật: python3 tools/tao_banggianhap.py <file Excel Danh sách bảng giá nhập> */\n"
      "window.KK_GIANHAP=" + json.dumps(sorted(best.values()), ensure_ascii=False, separators=(',', ':')) + ";\n")
open('docs/bangianhap.js', 'w', encoding='utf-8').write(js)
print(len(best), 'dòng')
