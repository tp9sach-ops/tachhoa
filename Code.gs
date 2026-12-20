
/*******************************************************************
 *  TÁCH HOA - Kết ca · Tồn kho · Báo cáo nấu · Thống kê · Cảnh báo
 *  Gắn vào 1 Google Sheet (Tiện ích mở rộng > Apps Script).
 *  Chạy hàm khoiTao() một lần, rồi Triển khai > Ứng dụng web.
 *  Đăng nhập mặc định: admin / 1234  (đổi PIN ngay)
 *  Tăng tốc: đọc 1 lần - ghi 1 lần, CacheService cho NhanVien + DanhMuc.
 *******************************************************************/

var TZ = 'Asia/Ho_Chi_Minh';
var HDR = {
  NhanVien: ['Ten', 'PIN', 'VaiTro', 'Token', 'Quyen', 'Hang'],
  DanhMuc:  ['Loai', 'Ten', 'DonVi', 'Min'],
  SoLieu:   ['Ngay', 'Loai', 'Ten', 'A', 'B', 'C', 'D', 'E', 'NguoiSua', 'Luc'],
  KetCa:    ['Ngay', 'CN', 'Ca', 'Dau', 'Mat', 'CK', 'Chi', 'Dem', 'ChenhLech', 'GhiChu', 'Nguoi', 'Luc', 'MenhGia'],
  ChotSo:   ['Ngay', 'Loai', 'Nguoi', 'Luc']
};
// Số thiết bị được nhớ đăng nhập cho mỗi tài khoản. Khi vượt quá, thiết bị cũ nhất bị bắt đăng nhập lại.
var MAX_THIET_BI = 40;

// Số liệu chép từ 2 sổ ngày 15/12/2026: kho = Tồn,Nhập · nấu = Tồn đầu,Công thức,Thành phẩm,CN1,CN2
var SO_15 = { kho: '17.96,5|8.023|12.449,5|9.337,5|8.264,3|17.685,3|3.475|31.59|58.198|33|17|55|1.905|5.184|7,5|1.62|161|100|8.996|4|4.975|4|2.3', nau: '293,10,310,155|50,1,50,75|23,0.5,23,46|32,9,92,57,1|54,3,162,54,54|2.1,5,1.191,2.1|41.6,9,10,20.8||27.4,15,20.4,27.4,4|32.2,26,36.95,39,4|21,20,26.5,33,4|28.25,8,11.4,13.7,5|5.7,16,21.8,10.6|38,,,5|400,1,400|,6,2.6' };
function napSoLieuSo() {
  napDanhMucSo();
  var ngay = '2026-12-15';
  sua_('SoLieu', function (v) {
    [['kho', SO_KHO], ['nau', SO_NAU]].forEach(function (p) {
      var so = SO_15[p[0]].split('|');
      p[1].split(',').forEach(function (s, i) {
        var ten = s.split(':')[0], a = so[i].split(',');
        var co = v.some(function (r) { return r[0] === ngay && r[1] === p[0] && r[2] === ten; });
        if (!co && so[i]) v.push([ngay, p[0], ten, a[0] || '', a[1] || '', a[2] || '', a[3] || '', a[4] || '', 'Trúc Vy', ngay + ' 00:00']);
      });
    });
    return v;
  });
}
// Tự nạp đúng 1 lần khi mở web
function napLanDau_() {
  var p = PropertiesService.getScriptProperties();
  if (p.getProperty('DA_NAP_SO')) return;
  khoiTao(); napSoLieuSo(); p.setProperty('DA_NAP_SO', '1');
}

function doGet() {
  napLanDau_();
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Tách Hoa')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// ---------- Sheet ----------
function sh_(n) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var s = ss.getSheetByName(n);
  if (!s) {
    s = ss.insertSheet(n);
    s.getRange(1, 1, 1, HDR[n].length).setValues([HDR[n]]).setFontWeight('bold');
    s.getRange(1, 1, s.getMaxRows(), HDR[n].length).setNumberFormat('@');
    s.setFrozenRows(1);
  } else if (HDR[n] && s.getLastColumn() < HDR[n].length) {
    // sheet cũ: bổ sung cột mới (Quyen, Hang)
    s.getRange(1, 1, 1, HDR[n].length).setValues([HDR[n]]).setFontWeight('bold');
    s.getRange(1, 1, s.getMaxRows(), HDR[n].length).setNumberFormat('@');
  }
  return s;
}
function now_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'); }
function clean_(v) { v = String(v == null ? '' : v); return /^[=+@]/.test(v) ? "'" + v : v; }

var CACHED = { NhanVien: 1, DanhMuc: 1 };
function read_(n) {
  var c = CACHED[n] ? CacheService.getScriptCache().get('c_' + n) : null;
  if (c) return JSON.parse(c);
  var v = sh_(n).getDataRange().getDisplayValues(), h = v.shift();
  var out = v.map(function (r) { var o = {}; h.forEach(function (k, j) { o[k] = r[j]; }); return o; });
  if (CACHED[n]) { try { CacheService.getScriptCache().put('c_' + n, JSON.stringify(out), 600); } catch (e) {} }
  return out;
}
function bust_(n) { try { CacheService.getScriptCache().remove('c_' + n); } catch (e) {} }

// Đọc 1 lần, sửa trong bộ nhớ, ghi 1 lần (có khóa)
function sua_(name, fn) {
  var l = LockService.getScriptLock(); l.waitLock(20000);
  try {
    var s = sh_(name), v = s.getDataRange().getDisplayValues(), h = v.shift();
    v = [h].concat(fn(v)).map(function (r) { return r.map(clean_); });
    if (v.length > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), v.length - s.getMaxRows() + 200);
    s.getDataRange().clearContent();
    s.getRange(1, 1, v.length, h.length).setNumberFormat('@').setValues(v);
    SpreadsheetApp.flush();
  } finally { l.releaseLock(); bust_(name); }
}
function upsert_(v, n, row) {
  var k = row.slice(0, n).join('|');
  for (var i = 0; i < v.length; i++) if (v[i].slice(0, n).join('|') === k) { v[i] = row; return; }
  v.push(row);
}

// ---------- Khởi tạo ----------
function khoiTao() {
  Object.keys(HDR).forEach(sh_);
  var ss = SpreadsheetApp.getActiveSpreadsheet(), d = ss.getSheetByName('Sheet1');
  if (d && ss.getSheets().length > 1 && d.getLastRow() === 0) ss.deleteSheet(d);
  if (!read_('NhanVien').length) sh_('NhanVien').appendRow(['admin', '1234', 'admin', '']);
  if (!read_('DanhMuc').length) napDanhMucSo();
  bust_('NhanVien'); bust_('DanhMuc');
  return 'Đã khởi tạo xong';
}

// Danh mục đúng theo 2 sổ. Chạy 1 lần để thay danh mục cũ (giữ mức báo của món trùng tên).
var SO_KHO = 'Trà ô Long:kg,Trà Gạo Rang:kg,Trà Olong Lài:kg,Trà 1:kg,Trà 2:kg,Trà 3:kg,Trà trái cây:kg,Bột Sữa:kg,Đường cát trắng:kg,Trân châu hoàng kim:kg,Sữa tươi Vinamilk không đường:hộp,Sữa đặc:hộp,Bột gelatine:kg,Gạo rang nguyên chất:kg,Sữa Rich:hộp,Bột phomai cam:kg,Phomai con bò cười:viên,Trứng muối:trứng,Bột năng:kg,Syrup lá dứa:chai,Pha Lê:kg,Whipping:hộp,Cà Phê:kg';
var SO_NAU = 'Phô mai viên:viên,Thạch pha lê lá dứa:viên,Thạch pha lê trắng:viên,Thạch khúc bạch cam:viên,Khúc bạch đám mây:viên,Sốt trứng muối:kg,Nước đường:L,Trân châu:kg,Trà sữa truyền thống:L,Trà sữa ô lông nhài:L,Trà sữa ô lông:L,Trà sữa gạo rang:L,Trà trái cây:L,Sen:túi,Café:ml,Sốt khoai mật:kg';
function napDanhMucSo() {
  sua_('DanhMuc', function (v) {
    var cu = {}, out = [];
    v.forEach(function (r) { cu[r[0] + '|' + r[1]] = r[3]; });
    [['kho', SO_KHO], ['nau', SO_NAU]].forEach(function (p) {
      p[1].split(',').forEach(function (s) { var a = s.split(':'); out.push([p[0], a[0], a[1], cu[p[0] + '|' + a[0]] || '0']); });
    });
    return out;
  });
}

// ---------- Phiên + quyền ----------
// Mục được phép dùng. admin/quanly: tất cả. Nhân viên: theo cột Quyen; để trống = như trước đây (mọi mục trừ Dữ liệu); '-' = không mục nào.
var QUYEN_ALL = ['tq', 'ca', 'sg', 'tk', 'ban', 'kho', 'kt', 'ck', 'cb', 'dat', 'so', 'dl'];
function quyen_(u) {
  if (u.VaiTro === 'admin' || u.VaiTro === 'quanly') return QUYEN_ALL.slice();
  var raw = String(u.Quyen || '').trim();
  if (raw === '-') return [];
  var q = raw.split(',').filter(function (k) { return QUYEN_ALL.indexOf(k) >= 0; });
  return q.length ? q : QUYEN_ALL.filter(function (k) { return k !== 'dl'; });
}
function coQuyen_(u, k) { return quyen_(u).indexOf(k) >= 0; }
function hang_(u) { return String(u.Hang || '').split('|').filter(String); }
function thongTin(t) { var u = user_(t); return { ten: u.Ten, role: u.VaiTro, quyen: quyen_(u), hang: hang_(u) }; }
// Danh sách tài khoản để giao phiếu kiểm (admin/quản lý). Không trả PIN.
function dsNV(t) {
  user_(t, ['admin', 'quanly']);
  return read_('NhanVien').map(function (x) { return [x.Ten, x.VaiTro, quyen_(x).join(','), hang_(x).join('|')]; });
}
function user_(t, roles) {
  var u = null;
  if (t) read_('NhanVien').some(function (x) { if (String(x.Token).split(',').indexOf(t) >= 0) { u = x; return true; } });
  if (!u) throw new Error('PHIEN');
  if (roles && roles.indexOf(u.VaiTro) < 0) throw new Error('Bạn không có quyền thực hiện thao tác này');
  return u;
}
function dangNhap(ten, pin, ngay) {
  ten = String(ten || '').trim(); pin = String(pin || '').trim();
  var s = sh_('NhanVien'), v = s.getDataRange().getDisplayValues();
  for (var i = 1; i < v.length; i++) {
    if (v[i][0].toLowerCase() === ten.toLowerCase() && v[i][1] === pin) {
      var t = Utilities.getUuid(), ds = String(v[i][3]).split(',').filter(String);
      ds.push(t); if (ds.length > MAX_THIET_BI) ds = ds.slice(ds.length - MAX_THIET_BI);
      s.getRange(i + 1, 4).setNumberFormat('@').setValue(ds.join(','));
      bust_('NhanVien');
      return { token: t, data: taiDuLieu(t, ngay) };
    }
  }
  throw new Error('Sai tên hoặc PIN');
}
function dangXuat(t) {
  var s = sh_('NhanVien'), v = s.getDataRange().getDisplayValues();
  for (var i = 1; i < v.length; i++) {
    var ds = String(v[i][3]).split(','), k = ds.indexOf(t);
    if (k >= 0) { ds.splice(k, 1); s.getRange(i + 1, 4).setValue(ds.join(',')); bust_('NhanVien'); break; }
  }
}
function doiPin(t, cu, moi) {
  var u = user_(t); moi = String(moi || '').trim();
  if (String(u.PIN) !== String(cu)) throw new Error('PIN cũ không đúng');
  if (moi.length < 4) throw new Error('PIN mới tối thiểu 4 ký tự');
  sua_('NhanVien', function (v) { v.forEach(function (r) { if (r[0] === u.Ten) r[1] = moi; }); return v; });
}

// ---------- Tải dữ liệu (1 lần gọi = đủ cho mọi màn hình) ----------
function taiDuLieu(t, ngay) {
  var u = user_(t), dm = read_('DanhMuc'), cur = {}, prev = {}, last = {};
  if (!dm.length) { khoiTao(); dm = read_('DanhMuc'); }
  read_('SoLieu').forEach(function (r) {
    var k = r.Loai + '|' + r.Ten, o = { Ngay: r.Ngay, A: r.A, B: r.B, C: r.C, D: r.D, E: r.E };
    if (r.Ngay === ngay) cur[k] = o;
    if (r.Ngay < ngay && (!prev[k] || r.Ngay > prev[k].Ngay)) prev[k] = o;
    if (!last[k] || r.Ngay >= last[k].Ngay) last[k] = o;
  });
  var ca = read_('KetCa').sort(function (a, b) { return (b.Ngay + b.Luc).localeCompare(a.Ngay + a.Luc); }).slice(0, 80);
  var chot = {};
  read_('ChotSo').forEach(function (r) { if (r.Ngay === ngay) chot[r.Loai] = { Nguoi: r.Nguoi, Luc: r.Luc }; });
  return {
    chot: chot, ten: u.Ten, role: u.VaiTro, admin: u.VaiTro === 'admin', dm: dm, cur: cur, prev: prev, last: last, ca: ca,
    quyen: quyen_(u), hang: hang_(u),
    nv: u.VaiTro === 'admin' ? read_('NhanVien').map(function (x) { return [x.Ten, x.VaiTro, String(x.Quyen || ''), String(x.Hang || '')]; }) : []
  };
}

// Số liệu thô trong khoảng ngày để thống kê tiêu hao
function thongKe(t, tu, den) {
  var u0 = user_(t); if (!coQuyen_(u0, 'tk')) throw new Error('Bạn không có quyền xem thống kê');
  var rows = [];
  read_('SoLieu').forEach(function (r) {
    if (r.Ngay >= tu && r.Ngay <= den) rows.push([r.Ngay, r.Loai, r.Ten, r.A, r.B, r.C, r.D, r.E]);
  });
  var ca = read_('KetCa').filter(function (r) { return r.Ngay >= tu && r.Ngay <= den; });
  return { rows: rows, ca: ca };
}

// ---------- Ghi dữ liệu ----------
function ngayOk_(u, ngay) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(ngay))) throw new Error('Ngày không hợp lệ');
  var hq = Utilities.formatDate(new Date(Date.now() - 864e5), TZ, 'yyyy-MM-dd');
  if (u.VaiTro === 'nhanvien' && ngay < hq) throw new Error('Nhân viên chỉ sửa được hôm nay và hôm qua');
}
function luuSoLieu(t, ngay, loai, rows) {
  var u = user_(t); ngayOk_(u, ngay);
  if (!coQuyen_(u, 'sg')) throw new Error('Bạn không có quyền ghi sổ kho/nấu');
  if (loai !== 'kho' && loai !== 'nau') throw new Error('Loại không hợp lệ');
  var dem = 0, nowS = now_();
  sua_('SoLieu', function (v) {
    rows.forEach(function (x) {
      if (x.slice(1).join('') === '') v = v.filter(function (r) { return !(r[0] === ngay && r[1] === loai && r[2] === x[0]); });
      else upsert_(v, 3, [ngay, loai, x[0], x[1], x[2], x[3], x[4], x[5], u.Ten, nowS]);
      dem++;
    });
    return v;
  });
  return taiDuLieu(t, ngay);
}
function luuKetCa(t, d) {
  var u = user_(t); ngayOk_(u, d.ngay);
  if (!coQuyen_(u, 'ca')) throw new Error('Bạn không có quyền kết ca tiền');
  var n = function (x) { return Number(x) || 0; };
  var diff = n(d.dem) - (n(d.dau) + n(d.mat) - n(d.chi));
  sua_('KetCa', function (v) {
    upsert_(v, 3, [d.ngay, d.cn, d.ca, n(d.dau), n(d.mat), n(d.ck), n(d.chi), n(d.dem), diff, String(d.note || ''), u.Ten, now_(), String(d.mg || '')]);
    return v;
  });
  return taiDuLieu(t, d.ngay);
}
function xoaCa(t, ngay, cn, ca) {
  user_(t, ['admin', 'quanly']);
  sua_('KetCa', function (v) { return v.filter(function (r) { return !(r[0] === ngay && r[1] === cn && r[2] === ca); }); });
  return taiDuLieu(t, ngay);
}
function xoaNgay(t, ngay, loai) {
  user_(t, ['admin', 'quanly']);
  if (loai !== 'ca') sua_('ChotSo', function (v) { return v.filter(function (r) { return !(r[0] === ngay && r[1] === loai); }); });
  sua_(loai === 'ca' ? 'KetCa' : 'SoLieu', function (v) {
    return v.filter(function (r) { return !(r[0] === ngay && (loai === 'ca' || r[1] === loai)); });
  });
  return taiDuLieu(t, ngay);
}

// ---------- Kết ca từng sổ + xem theo tháng ----------
// Lưu toàn bộ số đang hiện trên sổ, rồi ghi tên người đăng nhập bấm kết ca
function chotSo(t, ngay, loai, rows) {
  var u = user_(t);
  luuSoLieu(t, ngay, loai, rows);
  sua_('ChotSo', function (v) { upsert_(v, 2, [ngay, loai, u.Ten, now_()]); return v; });
  return taiDuLieu(t, ngay);
}
function soThang(t, thang) {
  user_(t);
  var loc = function (r) { return String(r.Ngay).slice(0, 7) === thang; };
  return {
    rows: read_('SoLieu').filter(loc).map(function (r) { return [r.Ngay, r.Loai, r.Ten, r.A, r.B, r.C, r.D, r.E]; }),
    chot: read_('ChotSo').filter(loc)
  };
}

// ---------- Danh mục / nhân viên ----------
function datMin(t, loai, ten, min) {
  user_(t, ['admin', 'quanly']);
  sua_('DanhMuc', function (v) { v.forEach(function (r) { if (r[0] === loai && r[1] === ten) r[3] = String(Number(min) || 0); }); return v; });
}
// cu = tên cũ ('' là thêm mới); m = null là xóa; m = [ten, donvi, min]
function suaMon(t, loai, cu, m) {
  user_(t, ['admin', 'quanly']);
  sua_('DanhMuc', function (v) {
    if (m && m[0] !== cu && v.some(function (r) { return r[0] === loai && r[1] === m[0]; })) throw new Error('Tên món đã có');
    var i = v.map(function (r) { return r[0] + '|' + r[1]; }).indexOf(loai + '|' + cu);
    if (!m) { if (i >= 0) v.splice(i, 1); }
    else if (i >= 0) v[i] = [loai].concat(m); else v.push([loai].concat(m));
    return v;
  });
  if (m && cu && m[0] !== cu) sua_('SoLieu', function (v) {
    v.forEach(function (r) { if (r[1] === loai && r[2] === cu) r[2] = m[0]; }); return v;
  });
}
// Dán nhiều dòng: Loại | Tên | Đơn vị | Mức báo   (Loại: kho hoặc nau). Tab hoặc | đều được.
function nhapDanhMuc(t, text) {
  user_(t, ['admin', 'quanly']);
  var them = 0;
  sua_('DanhMuc', function (v) {
    String(text || '').split(/\r?\n/).forEach(function (ln) {
      var p = ln.split(/\t|\|/).map(function (x) { return x.trim(); });
      if (p.length < 2 || !p[1]) return;
      var loai = /^n/i.test(p[0]) ? 'nau' : 'kho';
      if (v.some(function (r) { return r[0] === loai && r[1] === p[1]; })) return;
      v.push([loai, p[1], p[2] || '', String(Number(p[3]) || 0)]); them++;
    });
    return v;
  });
  return them;
}
// Tạo / sửa / xóa tài khoản. quyen, hang: bỏ trống (undefined/null) = giữ nguyên; quyen '' = không cấp mục nào.
function suaNV(t, ten, pin, role, xoa, quyen, hang) {
  var me = user_(t, ['admin']);
  ten = String(ten || '').trim(); pin = String(pin || '').trim();
  if (!ten) throw new Error('Cần nhập tên đăng nhập');
  if (/[~,|]/.test(ten)) throw new Error('Tên không được chứa ~ , |');
  if (ten.toLowerCase() === String(me.Ten).toLowerCase()) throw new Error('Đổi tài khoản của chính bạn bằng nút Đổi PIN');
  if (!xoa && ['admin', 'quanly', 'nhanvien'].indexOf(role) < 0) throw new Error('Vai trò không hợp lệ');
  var q = null, h = null;
  if (quyen != null) {
    var ql = String(quyen).split(',').filter(function (k) { return QUYEN_ALL.indexOf(k) >= 0; });
    q = ql.length ? ql.join(',') : '-';
  }
  if (hang != null) h = String(hang).split('|').map(function (x) { return x.trim(); }).filter(String).join('|');
  sua_('NhanVien', function (v) {
    var i = v.map(function (r) { return String(r[0]).toLowerCase(); }).indexOf(ten.toLowerCase());
    if (xoa) { if (i >= 0) v.splice(i, 1); return v; }
    if (pin && pin.length < 4) throw new Error('PIN tối thiểu 4 ký tự');
    if (i < 0 && !pin) throw new Error('Tài khoản mới cần có PIN');
    var o = i >= 0 ? v[i] : ['', '', '', '', '', ''];
    var row = [i >= 0 ? o[0] : ten, pin || o[1], role, pin && i >= 0 ? '' : (o[3] || ''),
               q != null ? q : (o[4] || ''), h != null ? h : (o[5] || '')];
    if (i >= 0) v[i] = row; else v.push(row);
    return v;
  });
}
