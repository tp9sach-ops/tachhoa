/* Dán tin Zalo order -> bảng Order | Tồn (có Bán chỉ khi tin ghi) -> tin gọn. Dùng biến chung của order.html */
(function(){
var goc=ve,CHON=['Chưa rõ cửa hàng'].concat(CH);
function kho(){return 'dan_'+today()}
function doc(){try{return JSON.parse(localStorage.getItem(kho()))||{t:'',k:[]}}catch(z){return {t:'',k:[]}}}
var D=doc();
function luu(){try{localStorage.setItem(kho(),JSON.stringify(D))}catch(z){}}
function tachSL(s){var p={o:'',t:'',b:'',gc:''},m=s.match(/^([^(]*?)\s*(?:\(([^)]*)\)?)?\s*([^()]*)$/);
  if(!m){p.o=s;return p}p.o=m[1].trim();var la=[];
  (m[2]||'').split(/;|,(?!\d)/).forEach(function(x){x=x.trim();if(!x)return;var k=x.match(/^(tồn|bán)(?:\s+kho)?\s*:?\s*(.*)$/i);
    if(!k)la.push(x);else p[k[1].toLowerCase()==='tồn'?'t':'b']=k[2].trim()});
  var sau=(m[3]||'').replace(/^[\s.,;]+|[\s.,;]+$/g,'');if(sau)la.push(sau);p.gc=la.join(', ');return p}
function khong(v){return /^(x|×|0+([.,]0+)?(\s*[^\d\s.,][^\d]*)?)$/i.test(v.trim())}
function hopLe(v){return /^(x|×|\d+([.,]\d+)*(\s*[^\d\s][^\d]*)?)$/i.test(v.trim())}
/* dòng không có dấu hai chấm: "TS T.T 8L ( tồn 7,2L)" */
var KHONG_CHAM=/^(.*?[^\d\s.,])\s+((?:x|×|\d+(?:[.,]\d+)?)(?:\s*(?:lít|lit|ml|l|kg|gr|g|viên|v|túi|khay|chai|hộp|gói|bịch))?\s*\(\s*(?:tồn|bán).*)$/i;
/* nối dòng bị Zalo ngắt giữa ngoặc */
function noi(text){var a=[];String(text).normalize('NFC').split(/\r?\n/).forEach(function(l){var p=a.length-1;
  if(p>=0&&/\([^)]*$/.test(a[p])&&/^[^(:]*\)/.test(l.trim()))a[p]+=' '+l.trim();else a.push(l)});return a}
function phan(text){var ds=[],k=null;
  function moi(){k={ch:'',ten:'',dong:[],la:[]};ds.push(k)}
  noi(text).forEach(function(raw){
    var s=raw.replace(/[\u200b\ufeff]/g,'').replace(/\*\*/g,'').trim().replace(/^(?:[-*•+·▪–]\s*|\d{1,2}\s*[.)](?!\d)\s*)/,'').trim();
    if(!s)return;
    var m=s.match(/^([^:]{1,60}?)\s*[:：]\s*(.+)$/);
    if(!(m&&/\p{L}/u.test(m[1])&&/^(x(?!\p{L})|×|\d)/iu.test(m[2])))m=s.match(KHONG_CHAM);
    if(m){if(!k)moi();var p=tachSL(m[2]);p.n=m[1].trim();k.dong.push(p);return}
    if(/order|đặt hàng/i.test(s)){if(!k||k.dong.length)moi();
      if(/nvc/i.test(s))k.ch=CH[1];else if(/30\s*\/\s*4/.test(s))k.ch=CH[0];
      if(!k.ten)k.ten=/thêm/i.test(s)?'ORDER THÊM':'ORDER NGÀY MAI';return}
    if(/^\d{1,2}:\d{2}$/.test(s))return;
    if(/\d|:/.test(s)){if(!k)moi();k.la.push(raw.trim())}});
  return ds.filter(function(x){return x.dong.length||x.la.length})}
function coOrder(r){return r.o!==''&&!khong(r.o)}
function tin(k){var d=new Date(today()+'T00:00:00Z'),them=k.ten==='ORDER THÊM';if(!them)d.setUTCDate(d.getUTCDate()+1);
  function phu(r){var a=[];if(r.t)a.push('tồn '+r.t);if(r.b)a.push('bán '+r.b);if(r.gc)a.push(r.gc);return a.length?' ('+a.join(' · ')+')':''}
  var co=k.dong.filter(coOrder),ko=k.dong.filter(function(r){return !coOrder(r)});
  return (them?'⚡ ':'📦 ')+(k.ten||'ORDER NGÀY MAI')+' · TÁCH HOA\n'+(k.ch?'🏪 '+k.ch+'\n':'')+'📅 '+(them?'Ngày ':'Giao ngày ')+d.toISOString().slice(0,10).split('-').reverse().join('/')+'\n━━━━━━━━━━━━━━'+
    (co.length?'\n✅ CẦN ORDER\n'+co.map(function(r,i){return (i+1)+'. '+r.n+': '+r.o+phu(r)}).join('\n'):'')+
    (ko.length?'\n\n✔️ KHÔNG ORDER\n'+ko.map(function(r){return '• '+r.n+phu(r)}).join('\n'):'')}
function bang(){if(!D.k.length)return D.t?'<p>Không đọc được dòng nào. Mỗi món một dòng dạng: <b>Tên: số lượng (tồn số)</b></p>':'';
  return D.k.map(function(k,i){var ban=k.dong.some(function(r){return r.b}),
    td='style="border-top:1px solid #dbe7ee;padding:8px 4px;text-align:right"',trai='style="border-top:1px solid #dbe7ee;padding:8px 4px;text-align:left"',
    loi=k.dong.filter(function(r){return !r.o||!hopLe(r.o)}).map(function(r){return r.n+': '+(r.o||'trống')}).concat(k.la);
    return '<div class="it"><div class="f"><h3>'+e(k.ten||'ORDER NGÀY MAI')+' · '+k.dong.length+' món, cần order '+k.dong.filter(coOrder).length+'</h3><select style="width:100%" data-dch="'+i+'" aria-label="Cửa hàng">'+
    CHON.map(function(c,j){var v=j?c:'';return '<option value="'+v+'"'+(k.ch===v?' selected':'')+'>'+c+'</option>'}).join('')+'</select>'+
    (loi.length?'<div class="sg">⚠️ Kiểm tra lại các dòng:<br>'+loi.map(e).join('<br>')+'</div>':'')+
    '<table style="width:100%;border-collapse:collapse;margin:8px 0"><tr><th '+trai+'>Món</th><th '+td+'>Order</th><th '+td+'>Tồn</th>'+(ban?'<th '+td+'>Bán</th>':'')+'</tr>'+
    k.dong.map(function(r){return '<tr><td '+trai+'>'+e(r.n)+(r.gc?'<br><small>'+e(r.gc)+'</small>':'')+'</td><td '+td+'><b>'+(coOrder(r)?e(r.o):'—')+'</b></td><td '+td+'>'+e(r.t||'—')+'</td>'+(ban?'<td '+td+'>'+e(r.b||'—')+'</td>':'')+'</tr>'}).join('')+
    '</table><button class="pri" style="width:100%" data-dcp="'+i+'">📋 Sao chép gửi Zalo</button></div></div>'}).join('')}
ve=function(){
  if(st.p!=='dan'){goc();if(st.p==='home')$('m').insertAdjacentHTML('beforeend','<button class="big" style="background:#6b4bb0" data-dmo="1">📋 Dán tin Zalo</button>');return}
  $('b').innerHTML='';$('h').innerHTML='<button data-dve="1">‹</button><span>Tách Hoa · Dán tin Zalo</span>';
  $('m').innerHTML='<textarea id="dt" style="height:30vh" placeholder="Dán tin order vào đây (dán được nhiều tin một lúc)">'+e(D.t)+'</textarea><p><button data-dxoa="1">Xóa</button></p><div id="dk">'+bang()+'</div>'};
document.addEventListener('input',function(ev){if(ev.target.id!=='dt')return;D={t:ev.target.value,k:phan(ev.target.value)};luu();$('dk').innerHTML=bang()});
document.addEventListener('change',function(ev){var i=ev.target.dataset.dch;if(i==null)return;D.k[i].ch=ev.target.value;luu()});
document.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.dmo){D=doc();go('dan')}
  else if(d.dve)go('home');
  else if(d.dxoa){D={t:'',k:[]};luu();ve()}
  else if(d.dcp){var t=tin(D.k[d.dcp]),ok=function(){b.textContent='✓ Đã sao chép, mở Zalo và dán'},
    cu=function(){var z=document.createElement('textarea');z.value=t;document.body.appendChild(z);z.select();var x=document.execCommand('copy');z.remove();x?ok():prompt('Giữ để chép',t)};
    navigator.clipboard?navigator.clipboard.writeText(t).then(ok,cu):cu()}});
ve();
})();
