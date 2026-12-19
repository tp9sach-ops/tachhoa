#!/usr/bin/env python3
"""Tạo docs/banggia.js từ file "Danh sách bảng giá nhập" của phần mềm bán hàng.
Dùng: python3 tools/tao_banggia.py DS_BANG_GIA_NHAP.xlsx > docs/banggia.js
Mỗi dòng: [đơn vị tính của giá, đơn giá, từ ngày, đến ngày, ngày cập nhật, [mã kho áp dụng]] (ngày dạng ISO).
Web tự đổi giá về đơn vị chuẩn của hàng bằng bảng quy đổi trong danhmuc.js."""
import sys, json, re, openpyxl
def iso(s, t=False):
    m = re.match(r"(\d+)/(\d+)/(\d{4})(?:\s+(\d+):(\d+))?", str(s or "").strip())
    if not m: return ""
    d, mo, y = int(m[1]), int(m[2]), int(m[3])
    r = "%04d-%02d-%02d" % (y, mo, d)
    return r + ("T%02d:%02d" % (int(m[4] or 0), int(m[5] or 0)) if t else "")
wb = openpyxl.load_workbook(sys.argv[1], data_only=True)
out = {}
for r in wb["Dữ liệu"].iter_rows(min_row=2, values_only=True):
    if not r[2] or r[10] != "Đang hoạt động" or not isinstance(r[5], (int, float)): continue
    kho = [k.strip() for k in str(r[9] or "").split(",") if k.strip()]
    out.setdefault(r[2], []).append([r[4], r[5], iso(r[7]), iso(r[8]), iso(r[13], True), kho])
for c, L in out.items():  # bỏ dòng trùng hệt nhau (cùng đơn vị, giá, ngày, kho), giữ dòng cập nhật mới nhất
    L.sort(key=lambda x: x[4], reverse=True)
    out[c] = [x for i, x in enumerate(L) if not any(x[:4] == y[:4] and x[5] == y[5] for y in L[:i])]
sys.stdout.write("window.KK_GIA=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
