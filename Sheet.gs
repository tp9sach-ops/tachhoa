/* Trang tính tồn kho ngày: ghi Xuất, Tồn cuối = Tồn đầu + Nhập - Xuất. File này phải nằm SAU Api. */
API.push('KHO_sheet');
function KHO_sheet(t,q){
  var u=user_(t),P=PropertiesService.getScriptProperties(),key='sheet_'+(q.cn?1:0);
  if(q.a==='xem')return P.getProperty(key)||'';
  if(q.a==='luu'){
    if(u.VaiTro==='nhanvien')throw new Error('Chỉ admin hoặc quản lý được lưu link');
    if(!/^https:\/\/docs\.google\.com\/spreadsheets\/d\//.test(q.url))throw new Error('Link Google Sheet không hợp lệ');
    P.setProperty(key,q.url);return q.url;
  }
  if(u.VaiTro==='nhanvien'&&!coQuyen_(u,'dat'))throw new Error('Bạn không có quyền ghi trang tính');
  var url=P.getProperty(key);if(!url)throw new Error('Chưa lưu link trang tính cho cửa hàng này');
  var ss=SpreadsheetApp.openByUrl(url),gid=(url.match(/gid=(\d+)/)||[])[1];
  var s=ss.getSheets().filter(function(x){return String(x.getSheetId())===gid})[0]||ss.getSheets()[0];
  var l=LockService.getScriptLock();l.waitLock(20000);
  try{
    var rg=s.getDataRange(),V=rg.getValues(),D=rg.getDisplayValues(),F=rg.getFormulas();
    var d=-1,cot={};
    for(var j=0;j<D[0].length;j++)if(D[0][j].indexOf(q.ngay)>=0){d=j;break}
    if(d<0)throw new Error('Trang tính chưa có cột ngày '+q.ngay);
    for(var k=d;k<D[1].length&&(k===d||!D[0][k]);k++)cot[D[1][k].trim().toUpperCase()]=k;
    var a=cot['TỒN ĐẦU'],n=cot['NHẬP'],x=cot['XUẤT'],c=cot['TỒN CUỐI'];
    if(a==null||n==null||x==null||c==null)throw new Error('Ngày '+q.ngay+' thiếu cột Tồn đầu, Nhập, Xuất hoặc Tồn cuối');
    if(q.a==='doc')return V.map(function(r,i){return {row:i+1,ma:String(r[1]),ten:String(r[2]),dvt:String(r[3]),dau:r[a],nhap:r[n],xuat:r[x],cuoi:r[c]}}).slice(2).filter(function(r){return r.ten});
    var xong=0;
    q.rows.forEach(function(o){
      var i=o.row-1,r=V[i];
      if(!r||String(r[2])!==o.ten||r[a]===''||F[i][x])return;
      var cuoi=Math.round((Number(r[a])+Number(r[n]||0)-o.xuat)*1000)/1000;
      if(isNaN(cuoi))return;
      s.getRange(o.row,x+1).setValue(o.xuat);
      var oc=s.getRange(o.row,c+1);
      if(!F[i][c])oc.setValue(cuoi);
      else{SpreadsheetApp.flush();
        /* công thức có sẵn đang để trống (vd vì ô Nhập trống) thì thay bằng Đầu + Nhập - Xuất */
        if(oc.getDisplayValue()==='')oc.setFormula('='+s.getRange(o.row,a+1).getA1Notation()+'+N('+s.getRange(o.row,n+1).getA1Notation()+')-N('+s.getRange(o.row,x+1).getA1Notation()+')')}
      xong++;
    });
    return xong;
  }finally{l.releaseLock()}
}
/* Chạy một lần trong trình soạn Apps Script để cấp quyền mở trang tính */
function capQuyenSheet(){SpreadsheetApp.openByUrl('https://docs.google.com/spreadsheets/d/1pp7k0S1bzhZ1NR7EvALrAUXcrl4XyWzW4kFBP34xjr8/edit').getName()}
