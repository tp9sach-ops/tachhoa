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
    /* khung nhập số lượng như trang tạo đơn khách sỉ: chạm cộng 1, giữ để mở */
    var d=document.createElement('dialog');
    d.style.cssText='width:100%;max-width:480px;margin:auto auto 0;border-radius:16px 16px 0 0;padding:16px';
    d.innerHTML='<b></b><div style="display:flex;gap:8px;margin:12px 0"><button data-a="-1" aria-label="Giảm" style="width:56px;font-size:24px">−</button><input inputmode="decimal" aria-label="Số lượng" style="flex:1;margin:0;min-width:0;text-align:center;font-size:24px;font-weight:700"><button data-a="1" aria-label="Tăng" style="width:56px;font-size:24px">+</button></div><div style="display:flex;gap:8px;margin-bottom:12px"><button data-a="5" style="flex:1">+5</button><button data-a="10" style="flex:1">+10</button><button data-a="20" style="flex:1">+20</button></div><div style="display:flex;gap:8px"><button data-bo style="flex:1">Bỏ chọn</button><button data-ok class="pri" style="flex:2">Xong</button></div>';
    document.body.appendChild(d);
    var o=d.querySelector('input'),xong,luc=0,hoi0=window.hoi;
    function dong(v){d.close();xong(v)}
    window.hoi=function(t,v,cb){
      if(t.indexOf('Số lượng ')!==0)return hoi0(t,v,cb);
      d.querySelector('b').textContent=t;o.value=v;xong=cb;luc=Date.now();d.showModal();o.blur();d.querySelector('[data-ok]').focus()};
    d.addEventListener('click',function(e){
      if(e.target===d){if(Date.now()-luc>400)dong(o.value.trim());return}
      var b=e.target.closest('button');if(!b)return;e.stopPropagation();
      if(b.dataset.a)o.value=String(Math.max(0,r3(so(o.value)+Number(b.dataset.a)))).replace('.',',');
      else dong(b.hasAttribute('data-bo')?'':o.value.trim())});
    o.addEventListener('keydown',function(e){if(e.key==='Enter')dong(o.value.trim())});
    /* sửa lỗi thanh "Lưu phiếu" không ẩn khi đổi tab */
    var st=document.createElement('style');st.textContent='[hidden]{display:none!important}.tk .bar input{flex:1;min-width:0}.tk .bar select{width:42%;min-width:0}@media(max-width:700px){.tk .tw{max-height:none}}';document.head.appendChild(st);
    /* Tổng quan: ghi rõ số mã âm kho, tìm và lọc nhóm trong bảng tồn */
    var tim='',loc='',ve0=window.ve;
    window.ve=function(){ve0();if(tab!=='tq')return;
      document.querySelectorAll('.st .card').forEach(function(c){
        CN.forEach(function(n,i){if(c.firstChild.textContent!=='Cần đặt '+n)return;
          var am=Object.keys(S.ton[i]).filter(function(m){return S.ton[i][m]<0}).length;
          if(am)c.insertAdjacentHTML('beforeend','<small class="bad">'+am+' mã đang âm kho, cần kiểm kê</small>')})});
      var card=[].filter.call(document.querySelectorAll('#m .card'),function(c){var h=c.querySelector('h3');return h&&h.textContent==='Tồn kho 2 cửa hàng'})[0];
      if(!card)return;card.classList.add('tk');
      var ma=Object.keys(S.items).filter(function(c){return S.ton[0][c]!=null||S.ton[1][c]!=null}),ds=ma.map(nhom).filter(function(v,i,x){return x.indexOf(v)===i});
      card.querySelector('h3').insertAdjacentHTML('afterend','<div class="bar"><input aria-label="Tìm hàng tồn" placeholder="Tìm tên hàng"><select aria-label="Nhóm hàng"><option value="">Tất cả nhóm</option>'+ds.map(function(g){return '<option>'+esc(g)+'</option>'}).join('')+'</select></div>');
      var o=card.querySelector('.bar input'),g=card.querySelector('.bar select'),tr=card.querySelectorAll('tr');
      o.value=tim;g.value=loc;
      function ap(){tim=o.value;loc=g.value;ma.forEach(function(c,i){if(tr[i+1])tr[i+1].hidden=!((!loc||nhom(c)===loc)&&ten(c).toLowerCase().indexOf(tim.toLowerCase())>=0)})}
      o.addEventListener('input',ap);g.addEventListener('change',function(e){e.stopPropagation();ap()});o.addEventListener('change',function(e){e.stopPropagation()});ap()};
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
