/* Nối trang web với Apps Script (chỉ để lưu dữ liệu vào Google Sheet) */
var API_URL='https://script.google.com/macros/s/AKfycbyj9X5f7YuxVOQLM0StYsKOFsdQPYdf7-GvU0VK8lJApg6SnjTS87GsOgfpKSxWxwoESA/exec';
window.google={script:{get run(){
  var ok,no,p=new Proxy({},{get:function(_,k){
    if(k==='withSuccessHandler')return function(f){ok=f;return p};
    if(k==='withFailureHandler')return function(f){no=f;return p};
    return function(){
      fetch(API_URL,{method:'POST',body:JSON.stringify({fn:k,args:[].slice.call(arguments)})})
      .then(function(r){return r.json()})
      .then(function(j){if('err' in j){if(no)no(new Error(j.err))}else if(ok)ok(j.ok)},
            function(){if(no)no(new Error('Chưa kết nối được máy chủ. Kiểm tra mạng và bản triển khai Apps Script'))});
    };
  }});
  return p;
}}};

/* Đăng nhập ở trang két tiền xong thì về trang Tổng quan */
(function(){
  function k(){try{return localStorage.getItem('th_t')}catch(x){return''}}
  if(/ketca/.test(location.pathname)){if(!k())var t=setInterval(function(){if(k()){clearInterval(t);location.replace('index.html')}},400);return}
  document.addEventListener('DOMContentLoaded',function(){
    /* sửa lỗi thanh "Lưu phiếu" không ẩn khi đổi tab */
    var st=document.createElement('style');st.textContent='[hidden]{display:none!important}.tk .bar input{flex:1;min-width:0}.tk .bar select{width:42%;min-width:0}@media(max-width:700px){.tk .tw{max-height:none}}';document.head.appendChild(st);
    var dn=window.dangNhap;window.dangNhap=function(){try{localStorage.removeItem('th_t')}catch(x){}dn()};
    /* nhận thêm mẫu "Báo cáo tồn kho hiện tại" làm tồn đầu kỳ */
    var nap0=window.nap;window.nap=function(file,loai){
      if(loai!=='ton'||!/^BAO/i.test(file.name))return nap0(file,loai);
      var chay=function(){file.arrayBuffer().then(function(buf){var w=XLSX.read(buf),r=XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]],{header:1});
        var a=r.findIndex(function(x){return x[0]==='Mã'});if(a<0)return hoi('File không đúng mẫu tồn kho',null,function(){});
        r=r.slice(a+1).filter(function(x){return x[0]&&typeof x[6]==='number'});
        ghi({t:'ton',cn:+$('cn').value,lines:r.map(function(x){return[String(x[0]),x[6],x[2]]})});hoi('Đã nạp '+r.length+' dòng',null,function(){})})};
      if(window.XLSX)return chay();var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=chay;s.onerror=loi;document.head.appendChild(s)};
    ve();
  });
})();
