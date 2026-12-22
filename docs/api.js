/* Nối trang web với Apps Script (chỉ để lưu dữ liệu vào Google Sheet) */
var API_URL='https://script.google.com/macros/s/AKfycbyj9X5f7YuxVOQLM0StYsKOFsdQPYdf7-GvU0VK8lJApg6SnjTS87GsOgfpKSxWxwoESA/exec';
window.google={script:{get run(){
  var ok,no,p=new Proxy({},{get:function(_,k){
    if(k==='withSuccessHandler')return function(f){ok=f;return p};
    if(k==='withFailureHandler')return function(f){no=f;return p};
    return function(){
      fetch(API_URL,{method:'POST',body:JSON.stringify({fn:k,args:[].slice.call(arguments)})})
      .then(function(r){return r.json()})
      .then(function(j){if('err' in j){if(no)no(new Error(j.err))}else{if((k==='KHO_tai'||k==='KHO_ghi')&&window.SP)try{window.SP.sync(j.ok)}catch(x){console.error(x)}if(ok)ok(j.ok)}},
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

/* ===== 2. ZALO-OPEN (theo minigame2): mở trong Zalo thì hiện bảng "MỞ BẬ̀NG TRÌNH DUYỆT" ngay khi vào trang =====
   Android: intent:// mở trình duyệt mặc định. iPhone: x-safari-https:// mở Safari. Nếu sau ~1,6 giây trang vẫn còn ở Zalo thì hiện hướng dẫn bấm dấu ⋯ + nút Sao chép liên kết.
   Chọn "Tiếp tục trong Zalo": nhớ trong phiên, không hỏi lại. Thử trên máy tính: thêm ?zalo=1 vào link. Tắt hẳn: ?noz=1. */
(function(){
  'use strict';
  var UA=navigator.userAgent||'',Q=location.search;
  if(/[?&]noz=1/.test(Q))return;
  if(!(/Zalo/i.test(UA)||/[?&]zalo=1/.test(Q)))return;
  var IOS=/iPhone|iPad|iPod/i.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),AND=/Android/i.test(UA);
  var OV=null,opened=false;
  var MARK='<svg viewBox="226 46 400 400" width="64" height="64" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"><path d="M408 235C370 225 318 172 324 128C330 85 362 65 395 65C432 66 458 85 468 115"/><path d="M436 140C458 112 500 108 530 135C565 168 562 215 532 240C500 262 455 240 410 240"/><path d="M306 122C270 135 254 170 260 200C265 232 290 250 315 256"/><path d="M418 238C450 218 500 228 512 258C524 295 485 332 420 324"/><path d="M548 165C580 240 570 335 505 385C455 422 385 425 355 405C332 388 330 355 332 285"/><path d="M566 262C598 250 620 270 615 295C610 322 583 332 555 325"/><path d="M412 280L250 282C230 284 232 310 255 312L290 312"/><path d="M405 234L378 172M405 234L405 160M405 234L432 172M405 234L448 200"/></g><g fill="#fff"><circle cx="376" cy="168" r="13"/><circle cx="405" cy="155" r="13"/><circle cx="434" cy="168" r="13"/><circle cx="450" cy="198" r="13"/><circle cx="427" cy="381" r="20"/><circle cx="470" cy="355" r="18"/><circle cx="457" cy="382" r="10"/></g></svg>';

  function target(){return location.href.split('#')[0].replace(/([?&])zalo=1(&|$)/,function(m,a,b){return b?a:''}).replace(/[?&]$/,'')}
  function mk(tag,css,html){var e=document.createElement(tag);if(css)e.style.cssText=css;if(html!=null)e.innerHTML=html;return e}
  function copyText(t){
    try{var ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,t.length);document.execCommand('copy');ta.remove()}catch(e){}
    try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).catch(function(){})}catch(e){}
  }
  function remember(){try{sessionStorage.setItem('zl_ok','1')}catch(e){}}
  function remembered(){try{return sessionStorage.getItem('zl_ok')==='1'}catch(e){return false}}
  function close(){if(OV){OV.remove();OV=null}}
  window.addEventListener('pagehide',function(){opened=true});
  document.addEventListener('visibilitychange',function(){if(document.hidden)opened=true});

  function openExternal(hint){
    var u=target(),href,a,top=false;
    opened=false;
    try{top=window.top!==window}catch(e){top=true}
    if(AND)href='intent://'+u.replace(/^https?:\/\//i,'')+'#Intent;scheme='+(/^https:/i.test(u)?'https':'http')+';action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end';
    else if(IOS)href='x-safari-'+u;
    else{try{window.open(u,'_blank')}catch(e){}href=''}
    if(href){
      try{a=document.createElement('a');a.href=href;a.target=top?'_top':'_self';a.rel='noopener';a.style.display='none';document.body.appendChild(a);a.click();a.remove()}
      catch(e){try{location.href=href}catch(x){}}
    }
    setTimeout(function(){if(!opened&&hint)hint.style.display='block'},1600);
  }

  var BTN='display:block;width:100%;box-sizing:border-box;font:inherit;font-size:17px;font-weight:800;border:0;border-radius:16px;padding:14px 16px;margin:0 0 10px;cursor:pointer;touch-action:manipulation;';
  var GOLD=BTN+'color:#08283c;background:linear-gradient(#f0d58a,#d9b25f);border-bottom:5px solid #a9822f;';
  var GHOST=BTN+'color:#fff;background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.4);font-size:16px;';

  function show(){
    var browser=IOS?'Safari':'Chrome / trình duyệt';
    close();
    OV=mk('div','position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:22px;box-sizing:border-box;background:radial-gradient(circle at 20% 15%,#1b6290 0%,#0f4263 50%,#08283c 100%);font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#fff;text-align:center;overflow:auto');
    var box=mk('div','width:100%;max-width:360px');
    box.appendChild(mk('div','width:88px;height:88px;margin:0 auto 14px;border-radius:26px;background:#74a6c9;display:grid;place-items:center;box-shadow:0 14px 30px -10px rgba(0,0,0,.6),inset 0 0 0 1px rgba(255,255,255,.4)',MARK));
    box.appendChild(mk('h2','margin:0 0 10px;font-size:23px;line-height:1.25;font-weight:800;color:#f3e6bd','Mở bằng trình duyệt để dùng Tách Hoa'));
    box.appendChild(mk('p','margin:0 0 16px;font-size:15.5px;line-height:1.5;font-weight:500;color:#dcebf5','Bạn đang mở link trong <b>Zalo</b>. Zalo hay làm mất đăng nhập, lỗi hiển thị và không tải được file Excel. Bấm nút bên dưới để mở bằng <b>'+browser+'</b>.'));
    var hint=mk('div','display:none;margin:2px 0 12px;padding:12px;border-radius:12px;background:rgba(0,0,0,.28);font-size:14px;line-height:1.5;font-weight:500;color:#dcebf5;text-align:left','Chưa tự mở được? Bấm dấu <b>⋯</b> (hoặc <b>⋮</b>) ở góc trên bên phải của Zalo, chọn <b>«Mở bằng trình duyệt»</b>. Hoặc bấm <b>Sao chép liên kết</b> rồi dán vào '+browser+'.');
    var b1=mk('button',GOLD,'MỞ BẰNG TRÌNH DUYỆT'),b2=mk('button',GHOST,'Sao chép liên kết'),b3=mk('button','display:block;margin:6px auto 0;background:none;border:0;color:#bcd8e9;font:inherit;font-size:14px;font-weight:700;text-decoration:underline;padding:8px;cursor:pointer','Tiếp tục trong Zalo');
    b1.type=b2.type=b3.type='button';
    b1.onclick=function(){openExternal(hint)};
    b2.onclick=function(){copyText(target());b2.textContent='Đã sao chép – dán vào trình duyệt';hint.style.display='block'};
    b3.onclick=function(){remember();close()};
    box.appendChild(b1);box.appendChild(b2);box.appendChild(hint);box.appendChild(b3);
    OV.appendChild(box);document.body.appendChild(OV);
  }
  function start(){if(!remembered()||/[?&]zalo=1/.test(Q))show()}
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();

/* ===== 4. XUẤT EXCEL: thư viện chép sẵn trong repo (không phụ thuộc CDN) + tải file chắc chắn hơn ===== */
(function(){
  var BASE=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,'');
  var MIME='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  function nap(urls,test,ok,no){
    if(test())return ok();
    var i=0;(function th(){
      if(i>=urls.length)return no&&no();
      var s=document.createElement('script');s.src=urls[i++];
      s.onload=function(){test()?ok():th()};s.onerror=function(){s.remove();th()};document.head.appendChild(s);
    })();
  }
  window.thLoadX=function(ok,no){nap([BASE+'xlsx.full.min.js','https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js','https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'],function(){return !!window.XLSX},ok,no||function(){alert('Không tải được thư viện Excel, kiểm tra mạng')})};
  window.thLoadExcelJS=function(ok,no){nap([BASE+'exceljs.min.js','https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js','https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js'],function(){return !!window.ExcelJS},ok,no||function(){alert('Không tải được thư viện Excel, kiểm tra mạng')})};
  /* lưu file: iPhone dùng bảng chia sẻ; còn lại tải trực tiếp, kèm nút dự phòng nếu máy chặn tải */
  window.thSave=function(blob,name){
    var ua=navigator.userAgent||'',ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    function manual(){
      var u=URL.createObjectURL(blob),d=document.createElement('div');
      d.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(80px + env(safe-area-inset-bottom,0px));z-index:2147483000;background:#08283c;color:#fff;border-radius:14px;padding:12px 14px;font:14px/1.45 system-ui,sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.4)';
      d.innerHTML='File <b></b> đã tạo xong. Nếu máy chưa tự tải, bấm <a target="_blank" rel="noopener" style="color:#f3e6bd;font-weight:700">vào đây để mở / lưu file</a>. Nếu đang dùng Zalo, hãy mở trang bằng Chrome hoặc Safari. <button style="margin-left:6px;border:0;background:rgba(255,255,255,.18);color:#fff;border-radius:8px;padding:4px 10px">Đóng</button>';
      d.querySelector('b').textContent=name;var a=d.querySelector('a');a.href=u;a.download=name;
      d.querySelector('button').onclick=function(){d.remove()};document.body.appendChild(d);
      setTimeout(function(){d.remove();URL.revokeObjectURL(u)},60000);
    }
    function dl(){
      try{var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.style.display='none';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000)}catch(x){}
      manual();
    }
    try{
      var f=new File([blob],name,{type:blob.type||MIME});
      if(ios&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:name}).catch(function(e){if(e&&e.name!=='AbortError')dl()});return}
    }catch(x){}
    dl();
  };
  window.thWriteXlsx=function(wb,name){var b=XLSX.write(wb,{bookType:'xlsx',type:'array'});window.thSave(new Blob([b],{type:MIME}),name)};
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
        if(c in cart){var u=dvn(c),q=cart[c],qb=base(c,u,q),eq=tatca(c,qb,u),dn=window.KK_DATA&&window.KK_DATA.donvi;t=f4(q)+' '+((dn&&dn[u])||u)+(eq?' = '+eq:'')}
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
      window.thLoadX(chay,loi)};
    /* Nạp các file chức năng. KHÔNG còn số ?v= phải tăng tay: mỗi lần mở trang đều hỏi máy chủ file nào đã đổi
       (cache:'no-cache' = 304 nếu chưa đổi, đã đổi thì lấy bản mới ngay). Tải song song rồi chạy đúng thứ tự.
       File nào fetch không được thì nạp bằng thẻ script kèm mã chống cache. */
    (function(L){
      var T=[],dem=0;
      function xong(){window.xoaCheDoToi&&window.xoaCheDoToi()}
      function chay(k){
        if(k>=L.length){xong();return ve()}
        if(T[k]!=null){var s=document.createElement('script');s.textContent=T[k]+'\n//# sourceURL='+L[k];document.body.appendChild(s);xong();return chay(k+1)}
        var x=document.createElement('script');x.src=L[k]+'?_='+Date.now();x.onload=function(){xong();chay(k+1)};x.onerror=function(){chay(k+1)};document.body.appendChild(x);
      }
      if(!window.fetch)return chay(0);
      L.forEach(function(f,k){
        fetch(f,{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){T[k]=t},function(){}).then(function(){if(++dem===L.length)chay(0)});
      });
    })(['congthuc.js','danhmuc.js','sanpham.js','banggia.js','bangianhap.js','kiemkho.js','donvi.js','nangcap.js','nhanvien.js','datmai.js','quydoi.js','kiemke.js','banhang_data.js','tonkho.js','banhang.js','bocmau.js']);
    ve();
  });
})();
