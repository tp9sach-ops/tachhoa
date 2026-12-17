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
    var st=document.createElement('style');
    st.textContent=":root{--bg:#f7fafc;--p:#12557d;--so:#e6f1f8}@media(prefers-color-scheme:dark){:root{--bg:#0f1a21;--p:#6db8e0;--so:#213b4c}}"
    +"body{font-family:'Be Vietnam Pro',system-ui,sans-serif;font-size:14px}"
    +"header{background:linear-gradient(135deg,#12557d,#0b3a58);border:0;border-bottom:3px solid #c98a2c;flex-wrap:wrap;padding:9px 12px}header .brand{flex:1 0 100%;color:#fff;font-weight:800;font-size:16px}"
    +"main{max-width:1100px;padding:12px}.card{border-radius:14px;box-shadow:0 2px 8px rgba(11,58,88,.1)}"
    +".st{grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:11px}.st .card{position:relative;overflow:hidden;font-size:11.5px;font-weight:700;color:var(--mu);text-transform:uppercase;padding:16px}"
    +".st .card:before{content:'';position:absolute;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,#12557d,#c98a2c)}.st b{font-size:24px;font-weight:800;margin-top:4px}"
    +".bar button{border-radius:20px;min-height:36px;font-size:12.5px}"
    +".it{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px;line-height:1.25;padding:10px 5px}.it:active{transform:scale(.96)}"
    +".it i{font-style:normal;width:46px;height:46px;border-radius:50%;background:var(--so);color:var(--p);display:grid;place-items:center;font-weight:800;font-size:16px}"
    +".it u{text-decoration:none;position:absolute;top:3px;left:3px;width:28px;height:28px;border-radius:50%;border:1px solid var(--p);background:var(--c);display:grid;place-items:center;font-size:18px}"
    +"th{font-size:12px;text-transform:uppercase}nav button{border-radius:10px;font-weight:700}"
    +"@media(min-width:900px){body{padding-left:200px}nav{top:0;right:auto;width:200px;flex-direction:column;justify-content:flex-start;gap:4px;padding:14px 8px;background:#0b3a58;border:0}"
    +"nav button{flex:none;text-align:left;font-size:14px;padding:10px 12px;background:none;color:#dbeaf4}nav button.on{background:#c98a2c;color:#fff}.cart{left:200px;bottom:0}}";
    var f=document.createElement('link');f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700;800&display=swap';
    document.head.append(f,st);
    var h=document.querySelector('header');if(!h)return;
    h.insertAdjacentHTML('afterbegin','<b class="brand">🌸 Tách Hoa · Kho &amp; Kết ca</b>');
    var ic={tq:'📊 ',ban:'🧋 ',kho:'📦 ',so:'📒 ',dat:'🛒 ',dl:'📁 '};for(var i in ic)TAB[i]=ic[i]+TAB[i];
    var ve0=window.ve;window.ve=function(){ve0();document.querySelectorAll('[data-it]').forEach(function(b){
      var n=(b.childNodes[0]&&b.textContent||'').replace(/^[\d.,\s]+/,'').trim(),q=b.querySelector('b.q');if(q)n=n.replace(q.textContent,'').trim();
      b.insertAdjacentHTML('afterbegin',(b.dataset.it in cart?'<u data-tru>−</u>':'')+'<i>'+esc(n.slice(0,2).toUpperCase())+'</i>')})};
    ['pointerdown','click'].forEach(function(n){document.addEventListener(n,function(e){
      var u=e.target.closest('[data-tru]');if(!u)return;e.stopPropagation();
      if(n==='click'){var c=u.parentNode.dataset.it;if(cart[c]>1)cart[c]--;else delete cart[c];ve()}},true)});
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
