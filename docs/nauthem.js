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
  '</div><div class="sg" id="nk_'+i+'">'+ketQua(r)+'</div></div></div>'}).join('')||'<p>Chưa có hàng. Dán kết quả đọc ảnh hoặc bấm ＋ Thêm hàng.</p>'}
function tinNau(){var d=today().split('-').reverse().join('/'),a=N.rows.filter(function(r){return canNau(r)>0});
  return '🔥 NẤU THÊM · TÁCH HOA\n📅 Ngày '+d+'\n━━━━━━━━━━━━━━\n'+(a.length?a.map(function(r,i){return (i+1)+'. '+r.n+': '+vn(canNau(r))+' '+r.u}).join('\n'):'✔️ Tồn kho đủ, không cần nấu thêm')}
function lenh(){return 'Đọc ảnh sổ tồn kho viết tay. Mỗi loại hàng ghi 1 dòng đúng mẫu: Tên: số tồn cuối đơn vị. Số không đọc rõ thì ghi dấu ?, không đoán. Không viết gì thêm.'+(N.rows.length?' Tên nên khớp: '+N.rows.map(function(r){return r.n}).join('; ')+'.':'')}
function dien(text){var n=0,bo=[];
  String(text).split('\n').forEach(function(l){l=l.replace(/\*\*/g,'').replace(/^\s*(?:[-•*]|\d+[.)])\s+/,'').trim();if(!l)return;
    var m=l.match(/^(.+?)\s*[:=\t]\s*(\?|\d+(?:[.,]\d+)*)\s*([^\d]*)$/);if(!m){bo.push(l);return}
    var dv=m[3].trim().replace(/[.;]$/,''),t=m[2]==='?'?'':m[2];
    if(/^(ml|g|gr)$/i.test(dv)&&/^\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,'');
    var r=dong(m[1].trim(),dv);r.t=t;n++;
    r.canhBao=dv&&r.u&&khoa(dv)!==khoa(r.u)?'Sổ ghi đơn vị "'+dv+'", hãy đổi số tồn sang '+r.u:''});
  luu();$('nl').innerHTML=bang();
  $('nb').textContent='Đã điền '+n+' dòng. So lại từng số với ảnh.'+(bo.length?' Chưa đọc được: '+bo.join(' | '):'')}
function xemAnh(file){var i=$('ni');i.src=URL.createObjectURL(file);i.hidden=false;N.anh=i.src}
ve=function(){
  if(st.p!=='nau'&&st.p!=='nautin'){goc();
    if(st.p==='home')$('m').insertAdjacentHTML('beforeend','<button class="big" style="background:#2f7d4f" data-nau="mai">🔥 Nấu thêm</button>');
    if(st.p==='zalo'&&A)$('b').querySelector('.bar div').insertAdjacentHTML('beforeend','<button data-nau="'+st.mode+'">🔥 Nấu thêm</button>');
    return}
  $('h').innerHTML='<button data-nb>‹</button><span>Tách Hoa · Nấu thêm</span>';
  if(st.p==='nau'){$('m').innerHTML='<p><label class="big" style="text-align:center">📷 Xem ảnh sổ để so số<input type="file" accept="image/*" id="nf" hidden></label></p><p><button data-nl>1. Sao chép câu lệnh đọc ảnh</button></p><p><small>Mở app Gemini hoặc ChatGPT, gửi ảnh sổ kèm câu lệnh, rồi dán câu trả lời vào ô dưới.</small></p><textarea id="nd" style="height:120px" placeholder="Cốt sữa: 3 bịch"></textarea><button data-nd>2. Điền vào bảng</button><p id="nb"></p><img id="ni" alt="Ảnh sổ" style="width:100%;border-radius:12px"'+(N.anh?' src="'+N.anh+'"':' hidden')+'><p><small>Cần nấu = Order CN1 + Order CN2 + Bán hôm nay − Tồn bếp. Ô order và bán để trống tính là 0.</small></p><div id="nl">'+bang()+'</div><button data-nt>＋ Thêm hàng</button> <button data-nx>Xóa bảng</button>';
    $('b').innerHTML='<div class="bar"><div><button class="pri" data-nok>✅ Xác nhận đúng</button></div></div>'}
  else{$('m').innerHTML='<textarea id="z">'+e(tinNau())+'</textarea>';$('b').innerHTML='<div class="bar"><div><button data-nb>‹ Sửa</button><button class="pri" data-nc>📋 Sao chép gửi Zalo</button></div></div>'}};
document.addEventListener('change',function(ev){if(ev.target.id==='nf'&&ev.target.files[0])xemAnh(ev.target.files[0])});
document.addEventListener('input',function(ev){var d=ev.target.dataset;if(d.ni==null)return;N.rows[d.ni][d.nf]=ev.target.value;luu();$('nk_'+d.ni).innerHTML=ketQua(N.rows[d.ni])});
document.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.nau)mo(d.nau);
  else if('nl' in d){var x=lenh(),xong=function(){b.textContent='✓ Đã sao chép câu lệnh'};navigator.clipboard?navigator.clipboard.writeText(x).then(xong,function(){prompt('Chép câu lệnh',x)}):prompt('Chép câu lệnh',x)}
  else if('nd' in d)dien($('nd').value);
  else if('nb' in d)go(st.p==='nautin'?'nau':back);
  else if('nt' in d){var t=prompt('Tên hàng');if(!t)return;var u=prompt('Đơn vị (bịch, L, kg...)','bịch');dong(t.trim(),(u||'').trim());luu();$('nl').innerHTML=bang()}
  else if('nx' in d){if(confirm('Xóa toàn bộ bảng nấu thêm?')){N={rows:[]};luu();ve()}}
  else if('nok' in d){var loi=N.rows.filter(function(r){return canNau(r)===null}).map(function(r){return r.n});
    if(!N.rows.length)return alert('Bảng đang trống.');if(loi.length)return alert('Kiểm tra lại số ở:\n• '+loi.join('\n• '));go('nautin')}
  else if('nc' in d){var z=$('z'),ok=function(){b.textContent='✓ Đã sao chép, mở Zalo và dán'},cu=function(){z.select();document.execCommand('copy')?ok():b.textContent='Giữ vào ô chữ để chép'};navigator.clipboard?navigator.clipboard.writeText(z.value).then(ok,cu):cu()}});
ve();
})();
