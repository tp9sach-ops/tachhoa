/* Dán tin Zalo order: CN thứ nhất -> CN thứ hai -> tin tổng như order tay (cùng cách tính bịch, có Nấu thêm). Dùng biến chung của order.html */
(function(){
var goc=ve;
function kho(){return 'dan_'+today()}
function moiD(){return {s:0,t:['',''],cn:0}}
function doc(){try{var x=JSON.parse(localStorage.getItem(kho()));return x&&Array.isArray(x.t)?x:moiD()}catch(z){return moiD()}}
var D=doc();
function luu(){try{localStorage.setItem(kho(),JSON.stringify(D))}catch(z){}}
function tachSL(s){var p={o:'',t:'',b:'',gc:''},m=s.match(/^([^(]*?)\s*(?:\(([^)]*)\)?)?\s*([^()]*)$/);
  if(!m||s.indexOf('(')<0){p.o=s.replace(/[\s.,;]+$/,'');return p}p.o=m[1].trim();var la=[];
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
/* tên trong tin -> mã hàng trong danh mục, để 2 cửa hàng cộng chung một dòng */
var TEN={'gao':'5YDTMM7ZUFAF','gao rang':'5YDTMM7ZUFAF','nhai':'6PNUVLNVK2B6','o long nhai':'6PNUVLNVK2B6','lai':'6PNUVLNVK2B6','o long':'3BUUPDRPESAT',
 'tt':'7KYM5QBAMKAS','t t':'7KYM5QBAMKAS','truyen thong':'7KYM5QBAMKAS','tra tc':'7BX2NKAZWXAX','tra trai cay':'7BX2NKAZWXAX','nuoc duong':'NVLDUONG',
 'cf':'3JRT5LG94TAE','ca phe':'3JRT5LG94TAE','ca phe pha san':'3JRT5LG94TAE','pho mai vien':'NVLPHOMAIVIEN','pho mai tuoi':'3A9VUM43LTB8',
 'thach dua':'4Z66AH5YAMB8','thach la dua':'4Z66AH5YAMB8','thach pha le la dua':'4Z66AH5YAMB8','thach trang':'NVLPHALE','thach pha le':'NVLPHALE','thach pha le trang':'NVLPHALE',
 'jerry':'NVLJERRY','khuc bach jerry':'NVLJERRY','pho mai jerry':'NVLJERRY','trung muoi':'NVLSOTTM','sot trung muoi':'NVLSOTTM',
 'sen':'3YDTRH63ATA8','hat sen':'3YDTRH63ATA8','tac':'9CFZWP8MTABX','nho tuoi':'4JHD5DBCABBL'};
function khoaTen(n){return nz(n).replace(/olong/g,'o long').replace(/[^a-z0-9]+/g,' ').trim().replace(/^(ts|tra sua) /,'')}
G.push(['dan','📋','Hàng từ tin Zalo']);
var RIENG=[];try{RIENG=JSON.parse(localStorage.getItem('dan_items'))||[]}catch(z){}
function them(r){ITEMS.push({c:r.c,n:r.n,u:r.u,ts:false,g:'dan'})}
RIENG.forEach(them);
function timHang(n){var k=khoaTen(n),x=ITEMS.filter(function(i){return i.c===TEN[k]})[0]||ITEMS.filter(function(i){return khoaTen(i.n)===k})[0];return x||null}
var goc_dv=units;
units=function(x){var a=goc_dv(x).slice(),o=S[x.c];if(o)['ou','tu','bu'].forEach(function(f){if(o[f]!=null&&a.indexOf(o[f])<0)a.push(o[f])});return a};
/* "14 lít" -> {v:'14',u:'L'}; "1kg025" -> {v:'1,025',u:'KG'}; x -> 0 */
function sl(s,ts){s=String(s).trim().toLowerCase();
  if(s==='x'||s==='×')return {v:'0',u:ts?'L':''};
  var m=s.match(/^(\d+)\s*kg\s*(\d+)\s*(?:g|gr)?$/);
  if(m)return {v:String(+m[1]+(m[2].length===3?+m[2]/1000:+('0.'+m[2]))).replace('.',','),u:'KG'};
  m=s.match(/^(\d+(?:[.,]\d+)*)\s*([^\d]*)$/);if(!m)return null;
  var u=m[2].trim(),B={'lít':'LIT','lit':'LIT','l':'LIT','ml':'ML','kg':'KG','g':'GR','gr':'GR','v':'viên'};u=B.hasOwnProperty(u)?B[u]:u;
  if(ts){if(u==='')u='L';if(u==='LIT')u='L';if(u!=='L'&&u!=='ML')return null}
  return {v:m[1],u:u}}
/* 1 cửa hàng: gom mọi dòng thành dữ liệu order như nhập tay */
function gom(text){var s={},loi=[],moiHang=[],so=0;
  phan(text).forEach(function(k){loi=loi.concat(k.la);k.dong.forEach(function(r){
    var x=timHang(r.n),c=x?x.c:'dan:'+khoaTen(r.n),ts=!!(x&&x.ts),q=r.o?sl(r.o,ts):null,t=r.t?sl(r.t,ts):null,b=r.b?sl(r.b,ts):null;
    if(!q&&!(ts&&!r.o&&t&&b)){loi.push(r.n+': '+(r.o||'thiếu số order'));return}
    if(!ts&&x&&q&&q.u===''&&!/^(ML|GR|KG|L|LIT)$/.test(x.u))q.u=x.u; /* số không ghi đơn vị: hàng đếm cái lấy đơn vị danh mục */
    so++;
    if(!ts&&!+q.v.replace(',','.'))return; /* không order thì không đưa vào tin tổng */
    if(!x&&!moiHang.some(function(m){return m.c===c}))moiHang.push({c:c,n:r.n,u:q.u});
    var o={dan:q?1:0,ou:q?q.u:'L',tu:t?t.u:(q?q.u:'L'),bu:b?b.u:(q?q.u:'L')};if(q)o.o=q.v;if(t)o.t=t.v;if(b)o.b=b.v;
    var cu=s[c];if(!cu){s[c]=o;return}
    if(cu.ou!==o.ou||!q){loi.push(r.n+': ghi 2 lần khác đơn vị, chỉ lấy dòng đầu');return}
    cu.o=String(Math.round((num(cu.o,cu.ou)+num(o.o,o.ou))*1000)/1000).replace('.',',')})});
  return {s:s,loi:loi,moi:moiHang,so:so}}
function cnCua(i){return i?1-D.cn:D.cn}
function bang(){var i=D.s,k=phan(D.t[i]);if(!k.length)return D.t[i]?'<p>Không đọc được dòng nào. Mỗi món một dòng dạng: <b>Tên: số lượng (tồn số)</b></p>':'';
  var dong=[],g=gom(D.t[i]);k.forEach(function(x){dong=dong.concat(x.dong)});
  var ban=dong.some(function(r){return r.b}),td='style="border-top:1px solid #dbe7ee;padding:8px 4px;text-align:right"',trai='style="border-top:1px solid #dbe7ee;padding:8px 4px;text-align:left"';
  return '<div class="it"><div class="f"><h3>'+e(CH[cnCua(i)])+' · đọc được '+g.so+' món</h3>'+
    (g.loi.length?'<div class="sg">⚠️ Kiểm tra lại, các dòng này chưa được tính:<br>'+g.loi.map(e).join('<br>')+'</div>':'')+
    '<table style="width:100%;border-collapse:collapse;margin:8px 0"><tr><th '+trai+'>Món</th><th '+td+'>Order</th><th '+td+'>Tồn</th>'+(ban?'<th '+td+'>Bán</th>':'')+'</tr>'+
    dong.map(function(r){return '<tr><td '+trai+'>'+e(r.n)+(r.gc?'<br><small>'+e(r.gc)+'</small>':'')+'</td><td '+td+'><b>'+(r.o&&!khong(r.o)?e(r.o):'—')+'</b></td><td '+td+'>'+e(r.t||'—')+'</td>'+(ban?'<td '+td+'>'+e(r.b||'—')+'</td>':'')+'</tr>'}).join('')+'</table></div></div>'}
function thanh(){var i=D.s,khac=CH[1-D.cn].split(' ')[0];
  $('b').innerHTML='<div class="bar"><div>'+(i?'<button data-dlui="1">‹ '+CH[D.cn].split(' ')[0]+'</button><button class="pri" data-dtao="2">Tạo tin 2 CH</button>':'<button data-dtao="1">Tạo tin 1 CH</button><button class="pri" data-dtiep="1">＋ Tiếp tục '+khac+'</button>')+'</div></div>'}
function duoc(i){var g=gom(D.t[i]);
  if(!Object.keys(g.s).length){alert('Chưa đọc được món cần order của '+CH[cnCua(i)]+'.');return null}
  if(g.loi.length&&!confirm(CH[cnCua(i)]+' còn dòng chưa được tính:\n• '+g.loi.join('\n• ')+'\n\nVẫn tiếp tục?'))return null;
  return g}
function tao(n){var gs=[],i;for(i=0;i<n;i++){var g=duoc(i);if(!g)return;gs.push(g)}
  st.mode='mai';
  var tay=gs.map(function(g,i){st.cn=cnCua(i);load();return Object.keys(S).some(function(c){return !S[c].dan})?CH[st.cn]:''}).filter(Boolean);
  if(tay.length&&!confirm('Order nhập tay hôm nay của '+tay.join(', ')+' sẽ được thay bằng tin dán. Tiếp tục?'))return;
  gs.forEach(function(g,i){g.moi.forEach(function(m){if(!ITEMS.some(function(x){return x.c===m.c})){RIENG.push(m);them(m)}});st.cn=cnCua(i);S=g.s;save()});
  try{localStorage.setItem('dan_items',JSON.stringify(RIENG))}catch(z){}
  A=n===2?{cn:cnCua(0),S:gs[0].s}:null;st.cn=cnCua(n-1);S=gs[n-1].s;st.q='';st.g='sel';go('zalo')}
ve=function(){
  if(st.p!=='dan'){goc();if(st.p==='home')$('m').insertAdjacentHTML('beforeend','<button class="big" style="background:#6b4bb0" data-dmo="1">📋 Dán tin Zalo</button>');return}
  var i=D.s;$('h').innerHTML='<button data-dve="1">‹</button><span>Dán tin Zalo · '+e(CH[cnCua(i)])+'</span>';
  $('m').innerHTML='<h3>Bước '+(i+1)+'/2: tin của '+e(CH[cnCua(i)])+'</h3>'+(i?'':'<select id="dcn" style="width:100%;margin-bottom:8px" aria-label="Cửa hàng">'+CH.map(function(c,j){return '<option value="'+j+'"'+(D.cn===j?' selected':'')+'>'+c+'</option>'}).join('')+'</select>')+
    '<textarea id="dt" style="height:30vh" placeholder="Dán tin order của '+e(CH[cnCua(i)])+' vào đây">'+e(D.t[i])+'</textarea><p><button data-dxoa="1">Xóa hết 2 tin</button></p><div id="dk">'+bang()+'</div>';thanh()};
document.addEventListener('input',function(ev){if(ev.target.id!=='dt')return;D.t[D.s]=ev.target.value;
  if(!D.s){var k=phan(D.t[0]).filter(function(x){return x.ch})[0];if(k){D.cn=CH.indexOf(k.ch);luu();return ve()}}
  luu();$('dk').innerHTML=bang()});
document.addEventListener('change',function(ev){if(ev.target.id!=='dcn')return;D.cn=+ev.target.value;luu();ve()});
document.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.dmo){D=doc();go('dan')}
  else if(d.dve)go('home');
  else if(d.dxoa){D=moiD();luu();ve()}
  else if(d.dtiep){if(!duoc(0))return;D.s=1;luu();go('dan')}
  else if(d.dlui){D.s=0;luu();go('dan')}
  else if(d.dtao)tao(+d.dtao)});
ve();
})();
