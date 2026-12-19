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

/* ===== 1. Nhớ đăng nhập: chép mã đăng nhập ra cookie 400 ngày, mất localStorage vẫn tự khôi phục ===== */
(function(){
  var KEY='th_t',CK='th_tk',DIR=location.pathname.replace(/[^\/]*$/,'')||'/';
  function ckGet(){var m=document.cookie.match(/(?:^|;\s*)th_tk=([^;]*)/);return m?decodeURIComponent(m[1]):''}
  function ckSet(v){try{document.cookie=CK+'='+encodeURIComponent(v)+';max-age=34560000;path='+DIR+';SameSite=Lax'+(location.protocol==='https:'?';Secure':'')}catch(x){}}
  function ckDel(){try{document.cookie=CK+'=;max-age=0;path='+DIR}catch(x){}}
  var ls=null,t='';
  try{ls=window.localStorage;t=ls.getItem(KEY)||''}catch(x){ls=null}
  var c=ckGet();
  if(!t&&c){t=c;try{ls.setItem(KEY,c)}catch(x){}}
  if(t)ckSet(t);
  try{
    var si=Storage.prototype.setItem,ri=Storage.prototype.removeItem;
    Storage.prototype.setItem=function(k,v){si.apply(this,arguments);if(this===ls&&k===KEY)ckSet(v)};
    Storage.prototype.removeItem=function(k){ri.apply(this,arguments);if(this===ls&&k===KEY)ckDel()};
  }catch(x){}
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(x){}
})();

/* ===== 3. Luôn nền sáng: khóa color-scheme, bỏ mọi luật chế độ tối ===== */
(function(){
  if(!document.querySelector('meta[name=color-scheme]')){var m=document.createElement('meta');m.name='color-scheme';m.content='light';document.head.appendChild(m)}
  var s=document.createElement('style');s.textContent=':root{color-scheme:only light}html{background:#f2f6f8}';document.head.appendChild(s);
  window.xoaCheDoToi=function(){[].forEach.call(document.styleSheets,function(sh){try{var r=sh.cssRules;for(var i=r.length-1;i>=0;i--){if(r[i].media&&/prefers-color-scheme\s*:\s*dark/i.test(r[i].media.mediaText))sh.deleteRule(i)}}catch(x){}})};
  window.xoaCheDoToi();
})();

/* ===== 2. Đang mở trong Zalo: hiện nút chuyển sang trình duyệt ===== */
(function(){
  var ua=navigator.userAgent||'';
  if(!/zalo/i.test(ua))return;
  function chep(s,cb){
    function cu(){var a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy')}catch(x){}a.remove();cb(ok)}
    try{navigator.clipboard.writeText(s).then(function(){cb(true)},cu)}catch(x){cu()}
  }
  function banner(){
    try{if(sessionStorage.getItem('zl_off'))return}catch(x){}
    var st=document.createElement('style');
    st.textContent='#zlb{background:#fff3cd;color:#5a4300;font:14px/1.45 system-ui,sans-serif;padding:10px 12px;border-bottom:1px solid #e6c866;position:relative;z-index:99999}#zlb b{display:block;font-size:15px}#zlb div{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}#zlb button{font:inherit;font-weight:600;min-height:40px;padding:6px 12px;border:1px solid #c9a227;border-radius:9px;background:#fff;color:#5a4300}#zlb button.p{background:#1d6a94;border-color:#1d6a94;color:#fff}#zlb p{margin:8px 0 0}';
    document.head.appendChild(st);
    var d=document.createElement('div');d.id='zlb';
    d.innerHTML='<b>Bạn đang mở trong Zalo</b>Zalo hay làm mất đăng nhập và lỗi hiển thị. Nên mở bằng trình duyệt (Chrome, Safari).<div><button class="p" data-z="mo">Mở bằng trình duyệt</button><button data-z="chep">Sao chép liên kết</button><button data-z="ve">Để sau</button></div><p id="zlh" hidden></p>';
    document.body.insertBefore(d,document.body.firstChild);
    var h=d.querySelector('#zlh');
    function huong(){h.hidden=false;h.textContent='Nếu chưa tự mở được: bấm dấu ⋯ (góc trên bên phải của Zalo) rồi chọn "Mở bằng trình duyệt" hoặc "Mở bằng Safari". Hoặc bấm Sao chép liên kết rồi dán vào Chrome/Safari.'}
    d.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;var z=b.dataset.z,u=location.href;
      if(z==='mo'){
        if(/android/i.test(ua))location.href='intent://'+u.replace(/^https?:\/\//,'')+'#Intent;scheme='+location.protocol.replace(':','')+';action=android.intent.action.VIEW;end';
        else if(/iphone|ipad|ipod/i.test(ua))location.href=u.replace(/^http/,'googlechrome');
        else window.open(u,'_blank');
        setTimeout(huong,1200);
      }else if(z==='chep'){
        chep(u,function(ok){b.textContent=ok?'Đã chép, hãy dán vào trình duyệt':'Không chép được';if(!ok)huong()});
      }else if(z==='ve'){
        try{sessionStorage.setItem('zl_off','1')}catch(x){}d.remove();
      }
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',banner);else banner();
})();

/* Đăng nhập ở trang két tiền xong thì về trang Tổng quan */
(function(){
  function k(){try{return localStorage.getItem('th_t')}catch(x){return''}}
  if(/ketca/.test(location.pathname)){if(!k())var t=setInterval(function(){if(k()){clearInterval(t);location.replace('index.html')}},400);return}
  document.addEventListener('DOMContentLoaded',function(){
    /* sửa lỗi thanh "Lưu phiếu" không ẩn khi đổi tab */
    var st=document.createElement('style');st.textContent='[hidden]{display:none!important}.tk .bar input{flex:1;min-width:0}.tk .bar select{width:42%;min-width:0}@media(max-width:700px){.tk .tw{max-height:none}}';document.head.appendChild(st);
    /* dòng quy đổi khi gõ, chọn kho chuyển/nhận, căn thẳng hàng ô */
    var cs=document.createElement('style');cs.textContent='.lst .rw{display:grid;grid-template-columns:minmax(0,1fr) 104px 82px}.rw .u,.rw .dv{width:82px}.rw .qd{min-height:1.4em;color:var(--p);font-weight:700}.ck2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ck2 select{display:block;width:100%}@media(max-width:480px){.lst .rw{grid-template-columns:minmax(0,1fr) 84px 76px;gap:6px}.rw .qi,.rw .u,.rw .dv{width:100%}}@media(min-width:900px){.bar.cats{flex-wrap:wrap;overflow:visible}}';document.head.appendChild(cs);
    window.dvn=function(c){var q=quy(c)[0];return dvc[c]||(mode==='nhap'&&tab==='kho'&&q&&q[1]>1?q[0]:dv(c))};
    var cap0=window.capNhat;window.capNhat=function(){cap0();if(tab==='ban')return;
      document.querySelectorAll('.rw').forEach(function(r){var c=r.querySelector('[data-q]').dataset.q,o=r.querySelector('.qd'),t='';
        if(!o){o=document.createElement('small');o.className='qd';r.firstElementChild.appendChild(o)}
        if(c in cart){var u=dvn(c),q=cart[c],x=quy(c)[0];
          t=f(q)+' '+u+(U(u)!==U(dv(c))?' = '+f(base(c,u,q))+' '+dv(c):x?' ≈ '+f(q/x[1])+' '+x[0]:'')}
        o.textContent=t})};
    var ve0=window.ve;window.ve=function(){ve0();
      var b=document.querySelector('#m [data-cat]');if(b)b.parentNode.classList.add('cats');
      $('cn').hidden=tab==='ck';
      var d=document.querySelector('#m [data-dao]');if(!d)return;var cn=+$('cn').value;
      var chon=function(id,nhan,v){return '<label>'+nhan+'<select id="'+id+'">'+CN.map(function(n,i){return '<option value="'+i+'"'+(i===v?' selected':'')+'>'+n+'</option>'}).join('')+'</select></label>'};
      d.parentNode.innerHTML='<div class="ck2">'+chon('tu','Kho chuyển',cn)+chon('den','Kho nhận',1-cn)+'</div>'};
    document.addEventListener('change',function(e){var t=e.target;
      if(t.id==='tu'||t.id==='den'){$('cn').value=t.id==='tu'?+t.value:1-t.value;cart={};ve()}
      else if(t.dataset.dv!=null)capNhat()});
    var dn=window.dangNhap;window.dangNhap=function(){try{localStorage.removeItem('th_t')}catch(x){}dn()};
    /* nhận thêm mẫu "Báo cáo tồn kho hiện tại" làm tồn đầu kỳ */
    var nap0=window.nap;window.nap=function(file,loai){
      if(loai!=='ton'||!/^BAO/i.test(file.name))return nap0(file,loai);
      var chay=function(){file.arrayBuffer().then(function(buf){var w=XLSX.read(buf),r=XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]],{header:1});
        var a=r.findIndex(function(x){return x[0]==='Mã'});if(a<0)return hoi('File không đúng mẫu tồn kho',null,function(){});
        r=r.slice(a+1).filter(function(x){return x[0]&&typeof x[6]==='number'});
        ghi({t:'ton',cn:+$('cn').value,lines:r.map(function(x){return[String(x[0]),x[6],x[2]]})});hoi('Đã nạp '+r.length+' dòng',null,function(){})})};
      if(window.XLSX)return chay();var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=chay;s.onerror=loi;document.head.appendChild(s)};
    /* nạp lần lượt: công thức -> danh mục -> bảng giá -> kiểm tồn -> đơn vị -> nâng cấp (nhóm nút, chế biến, thống kê đặt hàng) */
    (function nap(L){var f=L.shift();if(!f){window.xoaCheDoToi&&window.xoaCheDoToi();return ve()}var x=document.createElement('script');x.src=f;x.onload=function(){window.xoaCheDoToi&&window.xoaCheDoToi();nap(L)};x.onerror=function(){nap(L)};document.body.appendChild(x)})(['congthuc.js?v=2','danhmuc.js?v=1','banggia.js?v=1','kiemkho.js?v=2','donvi.js?v=1','nangcap.js?v=1']);
    ve();
  });
})();
