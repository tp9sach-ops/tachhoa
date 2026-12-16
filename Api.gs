// ---------- API cho trang web trên GitHub + nhật ký kho ----------
var API=['dangNhap','dangXuat','doiPin','taiDuLieu','thongKe','luuSoLieu','luuKetCa','xoaCa','xoaNgay','chotSo','soThang','datMin','suaMon','nhapDanhMuc','suaNV','KHO_tai','KHO_ghi'];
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
function KHO_tai(t){
  user_(t);var s=nk_();if(!s.getLastRow())return [];
  return s.getDataRange().getValues().map(function(r){return JSON.parse(r.map(function(c){return String(c).slice(1)}).join(''))});
}
function KHO_ghi(t,e){
  var u=user_(t);
  if(u.VaiTro==='nhanvien'&&['dm','ct','ton','gia'].indexOf(e.t)>=0)throw new Error('Chỉ quản lý được nạp file hoặc sửa giá');
  e.by=u.Ten;
  var j=JSON.stringify(e),p=[];for(var i=0;i<j.length;i+=45000)p.push('~'+j.slice(i,i+45000));
  var l=LockService.getScriptLock();l.waitLock(20000);
  try{nk_().appendRow(p);SpreadsheetApp.flush()}finally{l.releaseLock()}
  return KHO_tai(t);
}
