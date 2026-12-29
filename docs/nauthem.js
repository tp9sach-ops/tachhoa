/* Nấu thêm: cần nấu = order CN1 + order CN2 + bán hôm nay - tồn kho bếp. Dùng biến chung của order.html */
(function(){
var N=null,back='home',goc=ve;
function kho(){return 'nau_'+today()}
function luu(){try{localStorage.setItem(kho(),JSON.stringify({rows:N.rows}))}catch(z){}}
function khoa(s){return nz(String(s)).replace(/olong/g,'o long').replace(/[^a-z0-9]+/g,' ').trim()}
function dong(ten,dv){var k=khoa(ten),r=N.rows.filter(function(r){return khoa(r.n)===k})[0];
  if(!r){r={n:ten,u:dv||'',t:'',c1:'',c2:'',b:''};N.rows.push(r)}return r}
function chuan(q,u){if(u==='ML')return [q/1000,'L'];if(u==='L'||u==='LIT')return [q,'L'];if(u==='GR')return [q/1000,'kg'];if(u==='KG')return [q,'kg'];return [q,un(u)]}
/* lấy số order đã nhập hôm nay của 2 cửa hàng */
function layOrder(mode){
  if(![0,1].some(function(cn){try{return JSON.parse(localStorage.getItem('order_'+mode+'_'+cn)).d===today()}catch(z){return false}}))return; /* không có order: giữ số nhập tay */
  var cu=st.mode;st.mode=mode;
  N.rows.forEach(function(r){r.c1=r.c2=''});
  [0,1].forEach(function(cn){var s={},f=cn?'c2':'c1';
    try{var x=JSON.parse(localStorage.getItem('order_'+mode+'_'+cn));if(x&&x.d===today())s=x.s}catch(z){}
    function cong(ten,q,u){var r=dong(ten,u);if(!r.u)r.u=u;if(r.u!==u){r=dong(ten+' ('+u+')',u)}r[f]=Math.round(((+r[f]||0)+q)*1000)/1000}
    ITEMS.forEach(function(x){var o=s[x.c];if(!o)return;
      if(x.ts){var k=tinh(o);if(k&&k.bich){cong(cot(x),k.bich,'bịch');cong('Cốt sữa',k.bich,'bịch')}}
      else{var q=num(o.o,o.ou);if(q==null)return;var c=chuan(q,o.ou);cong(x.n,c[0],c[1])}})});
  st.mode=cu}
function mo(mode){back=st.p;try{N=JSON.parse(localStorage.getItem(kho()))}catch(z){N=null}
  if(!N)N={rows:[]};layOrder(mode);N.rows=N.rows.filter(function(r){return r.t!==''||r.c1!==''||r.c2!==''||r.b!==''});luu();go('nau')}
function so(v){v=String(v).trim().replace(',','.');return v===''?0:(isNaN(v)||+v<0?null:+v)}
function canNau(r){var t=String(r.t).trim()===''?null:so(r.t),a=so(r.c1),b=so(r.c2),c=so(r.b);
  if(t===null||a===null||b===null||c===null)return null;return Math.max(0,Math.round((a+b+c-t)*100)/100)}
function ketQua(r){var k=canNau(r);return k===null?'Chưa đủ số tồn hoặc số nhập sai':k?'Cần nấu: <b>'+vn(k)+' '+e(r.u)+'</b>':'Đủ, không cần nấu'}
var COT=[['t','Tồn bếp'],['c1','Order CN1'],['c2','Order CN2'],['b','Bán hôm nay']];
function bang(){return N.rows.map(function(r,i){return '<div class="it"><div class="f"><p><b>'+e(r.n)+'</b> '+(r.u?'('+e(r.u)+')':'')+(r.canhBao?'<br><small style="color:#b9460a">'+e(r.canhBao)+'</small>':'')+'</p><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">'+
  COT.map(function(c){return '<label><small>'+c[1]+'</small><input style="width:100%;min-width:0" inputmode="decimal" data-ni="'+i+'" data-nf="'+c[0]+'" value="'+e(r[c[0]])+'"></label>'}).join('')+
  '</div><div class="sg" id="nk_'+i+'">'+ketQua(r)+'</div></div></div>'}).join('')||'<p>Chưa có hàng. Tải ảnh sổ hoặc bấm ＋ Thêm hàng.</p>'}
function tinNau(){var d=today().split('-').reverse().join('/'),a=N.rows.filter(function(r){return canNau(r)>0});
  return '🔥 NẤU THÊM · TÁCH HOA\n📅 Ngày '+d+'\n━━━━━━━━━━━━━━\n'+(a.length?a.map(function(r,i){return (i+1)+'. '+r.n+': '+vn(canNau(r))+' '+r.u}).join('\n'):'✔️ Tồn kho đủ, không cần nấu thêm')}
function thuNho(file){return new Promise(function(ok,loi){var u=URL.createObjectURL(file),im=new Image();
  im.onload=function(){var k=Math.min(1,1800/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.85))};
  im.onerror=loi;im.src=u})}
function doc(file){var bao=$('nb');bao.textContent='Đang đọc ảnh...';
  thuNho(file).then(function(url){N.anh=url;$('ni').src=url;$('ni').hidden=false;
    return fetch('/api/docso',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({anh:url.split(',')[1],ten:N.rows.map(function(r){return r.n})})})})
  .then(function(r){return r.json()}).then(function(j){if(j.err)throw new Error(j.err);
    j.rows.forEach(function(x){if(!x.ten)return;var r=dong(x.ten,x.dv),t=String(x.ton==null?'':x.ton);r.t=t;
      r.canhBao=x.dv&&r.u&&khoa(x.dv)!==khoa(r.u)?'Sổ ghi đơn vị "'+x.dv+'", hãy đổi số tồn sang '+r.u:''});
    luu();$('nl').innerHTML=bang();bao.textContent='Đã đọc xong. Kiểm tra lại từng số trước khi xác nhận.'})
  .catch(function(x){bao.textContent=(x.message||'Không đọc được ảnh')+'. Bạn vẫn có thể nhìn ảnh và nhập số tay.'})}
ve=function(){
  if(st.p!=='nau'&&st.p!=='nautin'){goc();
    if(st.p==='home')$('m').insertAdjacentHTML('beforeend','<button class="big" style="background:#2f7d4f" data-nau="mai">🔥 Nấu thêm</button>');
    if(st.p==='zalo'&&A)$('b').querySelector('.bar div').insertAdjacentHTML('beforeend','<button data-nau="'+st.mode+'">🔥 Nấu thêm</button>');
    return}
  $('h').innerHTML='<button data-nb>‹</button><span>Tách Hoa · Nấu thêm</span>';
  if(st.p==='nau'){$('m').innerHTML='<p><label class="big" style="text-align:center">📷 Tải ảnh sổ tồn<input type="file" accept="image/*" id="nf" hidden></label></p><p id="nb"></p><img id="ni" alt="Ảnh sổ" style="width:100%;border-radius:12px"'+(N.anh?' src="'+N.anh+'"':' hidden')+'><p><small>Cần nấu = Order CN1 + Order CN2 + Bán hôm nay − Tồn bếp. Ô order và bán để trống tính là 0.</small></p><div id="nl">'+bang()+'</div><button data-nt>＋ Thêm hàng</button> <button data-nx>Xóa bảng</button>';
    $('b').innerHTML='<div class="bar"><div><button class="pri" data-nok>✅ Xác nhận đúng</button></div></div>'}
  else{$('m').innerHTML='<textarea id="z">'+e(tinNau())+'</textarea>';$('b').innerHTML='<div class="bar"><div><button data-nb>‹ Sửa</button><button class="pri" data-nc>📋 Sao chép gửi Zalo</button></div></div>'}};
document.addEventListener('change',function(ev){if(ev.target.id==='nf'&&ev.target.files[0])doc(ev.target.files[0])});
document.addEventListener('input',function(ev){var d=ev.target.dataset;if(d.ni==null)return;N.rows[d.ni][d.nf]=ev.target.value;luu();$('nk_'+d.ni).innerHTML=ketQua(N.rows[d.ni])});
document.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.nau)mo(d.nau);
  else if('nb' in d)go(st.p==='nautin'?'nau':back);
  else if('nt' in d){var t=prompt('Tên hàng');if(!t)return;var u=prompt('Đơn vị (bịch, L, kg...)','bịch');dong(t.trim(),(u||'').trim());luu();$('nl').innerHTML=bang()}
  else if('nx' in d){if(confirm('Xóa toàn bộ bảng nấu thêm?')){N={rows:[]};luu();ve()}}
  else if('nok' in d){var loi=N.rows.filter(function(r){return canNau(r)===null}).map(function(r){return r.n});
    if(!N.rows.length)return alert('Bảng đang trống.');if(loi.length)return alert('Kiểm tra lại số ở:\n• '+loi.join('\n• '));go('nautin')}
  else if('nc' in d){var z=$('z'),ok=function(){b.textContent='✓ Đã sao chép, mở Zalo và dán'},cu=function(){z.select();document.execCommand('copy')?ok():b.textContent='Giữ vào ô chữ để chép'};navigator.clipboard?navigator.clipboard.writeText(z.value).then(ok,cu):cu()}});
ve();
})();
