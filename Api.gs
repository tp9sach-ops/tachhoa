// ---------- API cho trang web trên GitHub + nhật ký kho ----------
var API=['dangNhap','dangXuat','doiPin','taiDuLieu','thongKe','luuSoLieu','luuKetCa','xoaCa','xoaNgay','chotSo','soThang','datMin','suaMon','nhapDanhMuc','suaNV','thongTin','dsNV','KHO_tai','KHO_ghi'];
function doPost(e){
  var out;
  try{
    var q=JSON.parse(e.postData.contents);
    if(API.indexOf(q.fn)<0)throw new Error('Lệnh không hợp lệ');
    napLanDau_();
    out={ok:globalThis[q.fn].apply(null,q.args||[])};
  }catch(x){out={err:x.message}}
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function nk_(){var s=SpreadsheetApp.getActiveSpreadsheet();return s.getSheetByName('NhatKy')||s.insertSheet('NhatKy')}
function nkAll_(){
  var s=nk_();if(!s.getLastRow())return [];
  return s.getDataRange().getValues().map(function(r){return JSON.parse(r.map(function(c){return String(c).slice(1)}).join(''))});
}
// Giao phiếu kiểm kê: gv (giao: k, cn, day, han, note, asg:[{u,c:[mã]}]), xgv (xóa giao), dgv (duyệt v=1 / mở lại v=0).
// Phiếu nhân viên nhập là pk có gv (mã giao) + u (tên người kiểm), khóa k = gv~tên.
function dsGv_(L){var g={};L.forEach(function(e){if(e.t==='gv')g[e.k]=e;else if(e.t==='xgv')delete g[e.k]});return g}
function duyet_(L,k){var v=0;L.forEach(function(e){if(e.t==='dgv'&&e.k===k)v=e.v?1:0});return v}
// Nhân viên: không có quyền 'kt' thì không nhận dữ liệu kiểm tồn chung; chỉ nhận phần giao cho mình.
var SK_KT=['pk','xpk','pos','xpos'];
// Đặt hàng ngày mai: gi (số bán POS), xgi, od (đơn đề xuất), dod (duyệt), xod. Chỉ người có quyền 'dat' nhận; duyệt/xóa đơn chỉ admin hoặc quản lý.
var SK_DAT=['gi','xgi','od','dod','xod'];
function KHO_tai(t){
  var u=user_(t),L=nkAll_();
  if(u.VaiTro!=='nhanvien')return L;
  var g=dsGv_(L),kt=coQuyen_(u,'kt'),me=u.Ten;
  return L.filter(function(e){
    if(e.t==='gv'||e.t==='dgv'){var x=g[e.k];return !!x&&x.asg.some(function(a){return a.u===me})}
    if(e.t==='xgv')return false;
    if(e.t==='pk'&&e.gv)return e.u===me;
    if(e.t==='xpk'&&String(e.k).indexOf('~')>=0)return String(e.k).slice(-(me.length+1))==='~'+me;
    if(SK_KT.indexOf(e.t)>=0)return kt;
    if(SK_DAT.indexOf(e.t)>=0)return coQuyen_(u,'dat');
    return true;
  }).map(function(e){
    if(e.t!=='gv')return e;
    var c=JSON.parse(JSON.stringify(e));c.asg=c.asg.filter(function(a){return a.u===me});return c;
  });
}
function KHO_ghi(t,e){
  var u=user_(t),nv=u.VaiTro==='nhanvien';
  if(nv&&['dm','ct','ton','gia','sp'].indexOf(e.t)>=0)throw new Error('Chỉ quản lý được nạp file hoặc sửa giá');
  if(['gv','xgv','dgv'].indexOf(e.t)>=0){
    if(u.VaiTro==='nhanvien')throw new Error('Chỉ admin hoặc quản lý được giao và duyệt phiếu kiểm');
    if(e.t==='gv'){
      if(!e.k||!e.han||!e.day||!(e.asg&&e.asg.length))throw new Error('Thiếu thông tin phiếu giao (hạn, ngày, nhân viên)');
      var seen={};e.asg.forEach(function(a){
        if(!a.u||!a.c||!a.c.length)throw new Error('Mỗi nhân viên cần ít nhất một mặt hàng');
        a.c.forEach(function(c){if(seen[c])throw new Error('Mã '+c+' đang giao cho 2 người');seen[c]=1})});
    }
  }
  if(nv&&['dod','xod'].indexOf(e.t)>=0)throw new Error('Chỉ admin hoặc quản lý được duyệt hoặc xóa đơn đặt hàng');
  if(nv&&['bm','xbm','xbmk'].indexOf(e.t)>=0)throw new Error('Chỉ admin hoặc quản lý được tạo hoặc xóa phiếu bốc mẫu');
  if(nv&&['gi','xgi','od'].indexOf(e.t)>=0&&!coQuyen_(u,'dat'))throw new Error('Bạn không có quyền đặt hàng');
  if(nv&&e.t==='pk'&&!e.gv&&!coQuyen_(u,'kt'))throw new Error('Bạn không có quyền lập phiếu kiểm tồn');
  if(nv&&['xpk','pos','xpos'].indexOf(e.t)>=0&&!coQuyen_(u,'kt'))throw new Error('Bạn không có quyền kiểm tồn');
  if(nv&&['cbk','xcbk'].indexOf(e.t)>=0&&!coQuyen_(u,'cb'))throw new Error('Bạn không có quyền chế biến');
  if(nv&&e.t==='xpk'&&String(e.k).indexOf('~')>=0)throw new Error('Phiếu giao kiểm chỉ admin hoặc quản lý xóa được');
  if(e.t==='pk'&&e.gv){
    var L=nkAll_(),g=dsGv_(L)[e.gv],a=g&&g.asg.filter(function(x){return x.u===u.Ten})[0];
    if(!a)throw new Error('Phiếu kiểm này không giao cho bạn');
    if(duyet_(L,e.gv))throw new Error('Admin đã duyệt phiếu này, không sửa được nữa');
    if(e.k!==e.gv+'~'+u.Ten||e.loai!=='kk'||e.cn!==g.cn||e.day!==g.day)throw new Error('Phiếu không khớp với phiếu được giao');
    (e.rows||[]).forEach(function(r){if(a.c.indexOf(r[0])<0)throw new Error('Mã '+r[0]+' không nằm trong phần được giao')});
    e.cs=[];e.u=u.Ten;
  }
  e.by=u.Ten;e.at=new Date().toISOString();
  var j=JSON.stringify(e),p=[];for(var i=0;i<j.length;i+=45000)p.push('~'+j.slice(i,i+45000));
  var l=LockService.getScriptLock();l.waitLock(20000);
  try{nk_().appendRow(p);SpreadsheetApp.flush()}finally{l.releaseLock()}
  return KHO_tai(t);
}
