#!/usr/bin/env python3
"""Tạo docs/danhmuc.js từ file Excel của phần mềm bán hàng.
Dùng: python3 tools/tao_danhmuc.py DS_HANG_HOA_TONG_HOP.xlsx DS_QUY_DOI.xlsx FILE_NHAP_MUA_HANG.xlsx > docs/danhmuc.js
Đổi nhóm của một mã: sửa GHI_DE rồi chạy lại."""
import sys, json, unicodedata, openpyxl
NHOM = [("Ly - Nắp - Ống hút", ["ly ", "nap ", "ong hut", "muong"]),
        ("Túi - Bọc - Hộp - Giấy", ["boc", "tui ", "hop dung", "giay "]),
        ("Sữa - Trà - Cà phê", ["tra sua", "sua tuoi", "sua dac", "tra trai cay", "ca phe", "cafe", "nuoc dua", "yaourt"]),
        ("Sirup - Mứt - Sốt", ["sirup", "mut ", "xot ", "sot ", "caramel", "duong", "dalgona", "tac"]),
        ("Bột - Kem", ["matcha", "bot ", "kem ", "rich", "frappe"]),
        ("Topping - Thạch - Trái cây", [])]
GHI_DE = {"8U7GKMAT7SAG": "Topping - Thạch - Trái cây", "NVLQUYTNGAM": "Topping - Thạch - Trái cây",
          "LPAKFPTWUANA": "Topping - Thạch - Trái cây", "8WHQJT472HBZ": "Ly - Nắp - Ống hút"}
TEN_DV = {"PHAN":"Phần","LIT":"Lít","BINH":"Bình","HAT":"Hạt","ONG":"Ống","GOI1KG":"Gói 1kg","TAM":"Tấm","GOI":"Gói","KG":"Kg","GR":"Gram","ML":"ML","L":"Lít",
          "CAI":"Cái","CHAI":"Chai","BICH":"Bịch","HOP":"Hộp","KHAY":"Khay","VIEN":"Viên","TRAI":"Trái","MIENG":"Miếng","LON":"Lon","CUC":"Cục","CAY":"Cây","THUNG":"Thùng","LY":"Ly"}
KHO = [{"cn": 0, "ma": "ZDD5R2G8N97Z", "ten": "TÁCH HOA"}, {"cn": 1, "ma": "ZQGM1JBQ9KJX", "ten": "TÁCH HOA - NGUYỄN VĂN CỪ"}]
def kd(s):
    s = unicodedata.normalize("NFD", s.lower().replace("đ", "d"))
    return "".join(c for c in s if unicodedata.category(c) != "Mn")
def nhom(code, ten):
    if code in GHI_DE: return GHI_DE[code]
    t = kd(ten) + " "
    for g, ks in NHOM:
        if any(k in t for k in ks): return g
    return NHOM[-1][0]
def rows(f, sheet):
    wb = openpyxl.load_workbook(f, data_only=True)
    ws = wb[sheet] if sheet in wb.sheetnames else wb.worksheets[0]
    return list(ws.iter_rows(min_row=2, values_only=True))
def main(a, b, c):
    G = {r[0]: r for r in rows(c, "Danh sách hàng hoá") if r[0]}
    items = []
    for r in rows(a, "Danh sách hàng hoá"):
        if not r[0]: continue
        code, ten, u = r[0], " ".join(str(r[1]).split()), r[2]
        ccdc = code in G and G[code][4] == "Công cụ dụng cụ"
        items.append([code, ten, u, TEN_DV.get(u, r[3] or u), "CCDC" if ccdc else "NVL", nhom(code, ten)])
    have = {i[0] for i in items}
    extra = [[r[0], " ".join(str(r[1]).split()), r[2], TEN_DV.get(r[2], r[2]), "DD", "Đường - Đá"]
             for r in G.values() if r[0] not in have]
    qd = []
    for r in rows(b, "Dữ liệu"):
        # Chỉ lấy quy tắc "Đang hoạt động". Lưu ý: "Không hoạt động" cũng chứa chữ "hoạt" nên không được lọc theo chữ đó.
        if not r[0] or (len(r) > 4 and r[4] and kd(str(r[4])).strip() != "dang hoat dong"): continue
        for m in str(r[3] or "").split(","):
            m = m.strip()
            if m: qd.append([m, r[0], r[1], float(r[2])])
    # Bảng quy đổi phải đúng file phần mềm bán hàng (chỉ dòng đang hoạt động), không ghi đè tay ở đây.
    # Cần đổi một quy tắc thì sửa trên phần mềm bán hàng rồi xuất lại file.
    import datetime
    codes = {i[0] for i in items} | {i[0] for i in extra}
    for m in sorted({x[0] for x in qd} - codes):
        sys.stderr.write("CANH BAO: ma %s co quy doi nhung khong co trong danh muc hang hoa\n" % m)
    out = {"kho": KHO, "items": items, "extra": extra, "qd": qd, "qdAt": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z"), "donvi": TEN_DV}
    sys.stdout.write("window.KK_DATA=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
main(*sys.argv[1:4])
