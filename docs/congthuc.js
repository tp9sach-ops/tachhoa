/* Kho & công thức kiểu SauCop: ① NL thô ② Chế biến ③ Pha chế ④ Kiểm kho ⑤ Tổng tồn ⑥ Bộ bao bì.
   Dữ liệu vẫn là nhật ký sự kiện trong Google Sheet (KHO_ghi / KHO_tai), không đổi backend.
   Dòng công thức: [mã NL, đơn vị chính, lượng theo đơn vị chính, đơn vị hiển thị]. */
(function(){
/* ---------- dựng số liệu từ nhật ký ---------- */
window.tinh=function(){
 S={qd:{},von:{},items:{},ct:{},meta:{},cb:{},bb:{},gia:{},par:{},ton:[{},{}],dung:[{},{}],ngayBan:[{},{}],hh:[],so:{},log:[],ck:[],hao:[]};
 var bo={};E.forEach(function(e){if(e.t==='huy')bo[e.ref]=1});
 var all=E.filter(function(e){return !bo[e.id]&&e.t!=='huy'}),luc=new Map();
 function qd(rows){rows.forEach(function(r){var l=S.qd[r[0]]=(S.qd[r[0]]||[]).filter(function(x){return U(x[0])!==U(r[1])||U(x[1])!==U(r[2])});l.push([r[1],r[2],r[3]])})}
 all.forEach(function(e){
  if(e.t==='dm')e.rows.forEach(function(r){S.items[r[0]]=r});
  if(e.t==='qd')qd(e.rows);else if(e.qd)qd(e.qd);
  if(e.t==='von')e.rows.forEach(function(r){S.von[r[0]]=r[1]});else if(e.von)e.von.forEach(function(r){S.von[r[0]]=r[1]});
  if(e.t==='ct'){var m={};e.rows.forEach(function(r){(m[r[0]]=m[r[0]]||{ten:r[1],nvl:[]}).nvl.push([r[3],r[4],r[5],r[6]])});
   Object.keys(m).forEach(function(k){S.ct[k]=m[k]});
   if(e.meta)Object.keys(e.meta).forEach(function(k){S.meta[k]=e.meta[k]});
   if(e.gia)Object.keys(e.gia).forEach(function(k){S.gia[k]=e.gia[k]})}
  if(e.t==='xct'){delete S.ct[e.k];delete S.meta[e.k]}
  if(e.t==='cb')S.cb[e.k]=e;if(e.t==='xcb')delete S.cb[e.k];
  if(e.t==='bb')S.bb[e.k]=e;if(e.t==='xbb')delete S.bb[e.k];
  if(e.t==='gia'||e.t==='par')S[e.t][e.k]=e.v;if(e.t==='so')S.so[e.day+'|'+e.k]=e.v;
  /* phiếu bán trừ kho theo công thức tại lúc bán: sửa/xóa công thức không làm đổi tồn cũ */
  if(e.t==='ban'){var s={};e.lines.forEach(function(l){if(S.ct[l[0]])s[l[0]]=S.ct[l[0]].nvl});luc.set(e,s)}
 });
 var d=$('ngay').value,dk=[{},{}];
 all.filter(function(e){return e.lines&&e.day<=d}).sort(function(a,b){return a.day.localeCompare(b.day)}).forEach(function(e){
  var t=S.ton[e.cn],add=function(i,c,q){S.ton[i][c]=(S.ton[i][c]||0)+q},dung=function(c,x){dk[e.cn][c]=(dk[e.cn][c]||0)+x},rows=[];
  S.log.push(e);
  e.lines.forEach(function(l){var c=l[0],q=l[1];
   if(e.t==='ton')t[c]=base(c,l[2],q);
   if(e.t==='kiem'){if(t[c]!=null&&e.day===d)S.hh.push([e.cn,c,t[c]-q]);rows.push([c,t[c]==null?null:t[c],q,dk[e.cn][c]||0]);delete dk[e.cn][c];t[c]=q}
   if(e.t==='nhap'){add(e.cn,c,q);if(e.cb&&q<0)dung(c,-q)}
   if(e.t==='hao'){add(e.cn,c,-q);S.hao.push({day:e.day,cn:e.cn,c:c,q:q,why:e.why||'Hao hụt'})}
   if(e.t==='chuyen'){add(e.cn,c,-q);add(1-e.cn,c,q)}
   if(e.t==='ban')((luc.get(e)||{})[c]||(S.ct[c]||{}).nvl||[]).forEach(function(n){var x=base(n[0],n[1],n[2])*q;add(e.cn,n[0],-x);dung(n[0],x);
    if((new Date(d)-new Date(e.day))<7*864e5){S.dung[e.cn][n[0]]=(S.dung[e.cn][n[0]]||0)+x;S.ngayBan[e.cn][e.day]=1}})});
  if(e.t==='kiem'){S.ck.push({e:e,rows:rows});rows.forEach(function(r){if(r[1]!=null&&Math.abs(r[1]-r[2])>1e-9)S.hao.push({day:e.day,cn:e.cn,c:r[0],q:r[1]-r[2],why:'Kiểm kho'})})}
 });
};

/* ---------- tiện ích ---------- */
var buoc='raw',tim='',loai='',ky='month';
TAB.cthuc='Công thức';IC.cthuc='<path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h3"/>';
function cn(){return +$('cn').value}
function fq(n){return (Math.round((+n||0)*1000)/1000).toLocaleString('vi-VN',{maximumFractionDigits:3})}
function fd(n){n=+n||0;return (Math.abs(n)<100?Math.round(n*100)/100:Math.round(n)).toLocaleString('vi-VN')}
function num(s){s=String(s||'').trim().replace(/\s/g,'');if(s.indexOf(',')>=0)s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s)&&s[0]!=='0')s=s.replace(/\./g,'');return Number(s)||0}
function nz(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase()}
function uid(p){return p+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase()}
function von(rc){return rc.reduce(function(t,n){return t+base(n[0],n[1],n[2])*(S.von[n[0]]||0)},0)}
function thieuGia(rc){return rc.filter(function(n){return !S.von[n[0]]}).length}
function duoc(rc,i){var n=Infinity,lim='';rc.forEach(function(r){var q=base(r[0],r[1],r[2]);if(!(q>0))return;var k=Math.floor(Math.max(0,S.ton[i][r[0]]||0)/q+1e-9);if(k<n){n=k;lim=r[0]}});return n===Infinity?{n:0,lim:''}:{n:n,lim:lim}}
function cacDv(c){var b=dv(c),B=U(b),r=[[b,1]],them=function(u,k){if(!r.some(function(x){return U(x[0])===U(u)}))r.push([u,k])};
 if(B==='GR'||B==='G')them('KG',1000);if(B==='KG')them('GR',.001);if(B==='ML')them('L',1000);if(B==='L')them('ML',.001);
 quy(c).forEach(function(x){them(x[0],x[1])});return r}
function heso(c,u){var x=cacDv(c).filter(function(y){return U(y[0])===U(u)})[0];return x?x[1]:1}
function dong(n){var b=base(n[0],n[1],n[2]),u=n[3]||dv(n[0])||n[1];return fq(b/heso(n[0],u))+' '+u}
function laCB(c){return !!S.cb[c]}
function laBB(c){return /bao bi|^ly\b|^nap\b|ong hut|tui|hop giay|muong|thia/.test(nz(nhom(c))+'|'+nz(ten(c)))}
function phan(c){return laCB(c)?'cb':laBB(c)?'bb':'raw'}
function gui(e){ghi(e)}
function bao(t){hoi(t,null,function(){})}
function ln(a,b,c){return '<div class="kl"><span>'+a+'</span><b class="'+(c||'')+'">'+b+'</b></div>'}
function nut(a,k,t,c){return '<button type="button" class="'+(c||'')+'" data-cv="'+a+'" data-k="'+esc(k==null?'':k)+'">'+t+'</button>'}
function ngayVN(s){return s.split('-').reverse().join('/')}

/* hộp thoại xếp chồng */
function mo(h){var d=document.createElement('dialog');d.className='md';d.innerHTML=h;d.addEventListener('close',function(){d.remove()});document.body.appendChild(d);d.showModal();return d}
function q(d,s){return d.querySelector(s)}

var st=document.createElement('style');st.textContent=[
'.so td,.so th{text-align:right}.so td:first-child,.so th:first-child{text-align:left}',
'.chip{display:inline-block;border:1px solid var(--ln);border-radius:8px;padding:4px 10px;margin:0 6px 6px 0}',
'.kst{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:12px}',
'.kst button{display:flex;align-items:center;gap:8px;text-align:left;padding:8px;min-height:48px;font-size:13px;line-height:1.2;min-width:0}',
'.kst em{font-style:normal;flex:none;width:24px;height:24px;border-radius:50%;background:var(--so);color:var(--p);display:grid;place-items:center;font-size:12px}',
'.kst .on em{background:var(--on);color:var(--p)}',
'.kact{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}.kact>*{flex:1 1 150px}',
'.ks{width:100%;margin-bottom:8px}.kch{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.kch button{min-height:34px;padding:4px 12px;border-radius:99px;font-size:13px;font-weight:500}',
'.kg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:10px}',
'.kc{background:var(--c);border:1px solid var(--ln);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:10px;min-width:0}',
'.kh{display:flex;gap:10px;align-items:center}.kh>div:not(.ki){flex:1;min-width:0}.kh b{display:block;font-size:16px;overflow-wrap:anywhere}.kh small,.kc p small{color:var(--mu)}',
'.ki{width:56px;height:56px;border-radius:12px;background:var(--so);color:var(--p);display:grid;place-items:center;font-weight:800;font-size:20px;flex:none;overflow:hidden}.ki img{width:100%;height:100%;object-fit:cover}',
'.ing{margin:0;padding:0;list-style:none;border-top:1px solid var(--ln)}.ing li{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px dashed var(--ln);font-size:14px}.ing li b{white-space:nowrap}',
'.kp{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.kp span{background:var(--so);border-radius:10px;padding:6px;font-size:11px;color:var(--mu);min-width:0}.kp b{display:block;color:var(--ink);font-size:14px;overflow-wrap:anywhere}',
'.kb{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:6px}.kb button{min-height:38px;font-size:13px;padding:4px 6px}',
'.red{color:var(--bad)}button.del{color:var(--bad)}',
'.kl{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid var(--ln)}.kl:last-child{border:0}.kl b{text-align:right}',
'.ke{color:var(--mu);text-align:center;padding:22px 10px;border:1px dashed var(--ln);border-radius:12px}',
'dialog.md{width:min(560px,calc(100vw - 20px));max-height:92dvh;padding:16px;border-radius:16px;box-sizing:border-box}',
'dialog.md::backdrop,#dl::backdrop{background:rgba(10,25,35,.45)}',
'dialog.md h3{font-size:18px;margin:0 0 12px}dialog.md label{display:block;font-size:13px;color:var(--mu);margin:10px 0 4px}',
'dialog.md input:not([type=file]),dialog.md select,dialog.md textarea{width:100%;margin:0;min-width:0}dialog.md textarea{font:inherit;font-size:16px;color:inherit;background:var(--c);border:1px solid var(--ln);border-radius:9px;padding:8px;resize:vertical}',
'.stp{font-weight:700;margin:18px 0 8px}',
'.ir{border:1px solid var(--ln);border-radius:12px;padding:8px;margin-bottom:8px}',
'.ir .t{display:flex;gap:6px}.ir .t button:first-child{flex:1;text-align:left;min-width:0;overflow-wrap:anywhere}.ir .t button:last-child{flex:none;width:42px}',
'.ir .b{display:grid;grid-template-columns:minmax(0,1fr) 110px;gap:6px;margin-top:6px}.ir small{display:block;color:var(--mu);margin-top:4px}',
'.sr{display:grid;grid-template-columns:minmax(0,1fr) 72px 42px;gap:6px;margin-bottom:6px}.sr button,.sr input{padding:6px}',
'.ksum{background:var(--so);border-radius:12px;padding:4px 12px}',
'.kf{display:flex;gap:8px;margin-top:16px;position:sticky;bottom:-16px;background:var(--c);padding:10px 0 calc(4px + env(safe-area-inset-bottom))}.kf button{flex:1}',
'.pg{display:flex;flex-direction:column;gap:6px;max-height:48dvh;overflow:auto}.pg button{text-align:left;font-weight:500}.pg button small{display:block;color:var(--mu);font-weight:400}.pg .gh{font-weight:700;margin-top:8px;color:var(--p)}',
'.ckr{border-bottom:1px solid var(--ln);padding:10px 0}.ckr small{display:block;color:var(--mu);margin-bottom:6px}.cki{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:6px;align-items:center}.ckd{font-size:13px;margin-top:4px}',
'.dn{display:flex;align-items:center;gap:16px;flex-wrap:wrap}.dn i{width:130px;height:130px;border-radius:50%;flex:none;-webkit-mask:radial-gradient(circle,transparent 42px,#000 43px);mask:radial-gradient(circle,transparent 42px,#000 43px)}.dn>div{flex:1 1 190px}.dn s{display:inline-block;width:12px;height:12px;border-radius:4px;margin-right:6px}',
'.sv{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:12px}.sv div{background:var(--c);border:1px solid var(--ln);border-radius:12px;padding:10px;font-size:12px;color:var(--mu)}.sv b{display:block;font-size:19px;color:var(--p);margin:2px 0}',
'.rt td:first-child{min-width:140px;max-width:220px;white-space:normal}.rt td{white-space:nowrap}.rt td small{display:block}.rt tr[data-cv]{cursor:pointer}',
'.run{font-size:19px;line-height:1.5;min-height:120px}.tmr{font-size:44px;font-weight:800;text-align:center;color:var(--p);font-variant-numeric:tabular-nums}',
'@media(max-width:560px){.kst{grid-template-columns:repeat(2,1fr)}}',
'@media(max-width:480px){nav button{font-size:9.5px}nav button span{overflow-wrap:anywhere}}'].join('\n');
document.head.appendChild(st);

/* ---------- bộ chọn nguyên liệu ---------- */
var NH=[['cb','Đã chế biến'],['raw','Nguyên liệu thô'],['bb','Bao bì']];
function chon(opt,cb){
 var d=mo('<h3>'+esc(opt.title||'Chọn nguyên liệu')+'</h3><input type="search" class="ks" placeholder="Tìm tên (gõ không dấu cũng được)" autocomplete="off"><div class="kch"></div><div class="pg"></div><div class="kf"><button type="button" data-x>Đóng</button></div>'),s='',nh='';
 var B=opt.bo?Object.keys(S.bb):[];
 function ve1(){
  var L=Object.keys(S.items).filter(function(c){return !s||nz(ten(c)+' '+c).indexOf(nz(s))>=0}).sort(function(a,b){return ten(a).localeCompare(ten(b),'vi')}),h='';
  q(d,'.kch').innerHTML=[['','Tất cả']].concat(NH,B.length?[['bo','Bộ bao bì']]:[]).map(function(x){return '<button type="button" data-nh="'+x[0]+'" class="'+(nh===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('');
  if((!nh||nh==='bo')&&B.length){var bl=B.filter(function(k){return !s||nz(S.bb[k].name).indexOf(nz(s))>=0});if(bl.length)h+='<div class="gh">Bộ bao bì</div>'+bl.map(function(k){var b=S.bb[k];return '<button type="button" data-b="'+esc(k)+'">'+esc(b.name)+'<small>'+b.items.length+' món · '+fd(von(b.items))+' đ / ly, chạm để thêm cả bộ</small></button>'}).join('')}
  if(nh!=='bo')NH.forEach(function(g){if(nh&&nh!==g[0])return;var l=L.filter(function(c){return phan(c)===g[0]});if(!l.length)return;
   h+='<div class="gh">'+g[1]+' ('+l.length+')</div>'+l.map(function(c){return '<button type="button" data-c="'+esc(c)+'">'+esc(ten(c))+'<small>'+fd(S.von[c]||0)+' đ/'+esc(dv(c))+' · tồn '+fq(S.ton[cn()][c]||0)+' '+esc(dv(c))+'</small></button>'}).join('')});
  q(d,'.pg').innerHTML=h||'<div class="ke">Không có nguyên liệu phù hợp</div>'}
 d.addEventListener('input',function(e){if(e.target.type==='search'){s=e.target.value;ve1()}});
 d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var x=b.dataset;
  if(x.x!=null)d.close();else if(x.nh!=null){nh=x.nh;ve1()}
  else if(x.c!=null){d.close();cb([[x.c,dv(x.c),0,dv(x.c)]])}
  else if(x.b!=null){d.close();cb(S.bb[x.b].items.map(function(n){return n.slice()}))}});
 ve1();
}
/* danh sách dòng nguyên liệu có chọn đơn vị */
function dongNL(box,R,upd,opt){
 function gia(r){return S.von[r[0]]?'= '+fd(r[2]*S.von[r[0]])+' đ':'chưa có giá vốn'}
 function ve1(){box.innerHTML=R.length?R.map(function(r,i){var u=r[3]||dv(r[0]);return '<div class="ir" data-i="'+i+'"><div class="t"><button type="button" data-doi>'+esc(ten(r[0]))+'</button><button type="button" class="del" data-bot aria-label="Xóa dòng">✕</button></div><div class="b"><input inputmode="decimal" placeholder="Số lượng" aria-label="Số lượng '+esc(ten(r[0]))+'" value="'+(r[2]?fq(r[2]/heso(r[0],u)):'')+'"><select aria-label="Đơn vị">'+cacDv(r[0]).map(function(x){return '<option'+(U(x[0])===U(u)?' selected':'')+'>'+esc(x[0])+'</option>'}).join('')+'</select></div><small>'+gia(r)+'</small></div>'}).join(''):'<div class="ke">Chưa có nguyên liệu, bấm nút bên dưới để chọn</div>';upd()}
 box.addEventListener('input',function(e){var w=e.target.closest('.ir');if(!w||e.target.tagName!=='INPUT')return;var r=R[+w.dataset.i];r[2]=num(e.target.value)*heso(r[0],r[3]||dv(r[0]));q(w,'small').textContent=gia(r);upd()});
 box.addEventListener('change',function(e){var w=e.target.closest('.ir');if(!w||e.target.tagName!=='SELECT')return;var r=R[+w.dataset.i],v=num(q(w,'input').value);r[3]=e.target.value;r[2]=v*heso(r[0],r[3]);q(w,'small').textContent=gia(r);upd()});
 box.addEventListener('click',function(e){var w=e.target.closest('.ir');if(!w)return;var i=+w.dataset.i;
  if(e.target.closest('[data-bot]')){R.splice(i,1);ve1()}
  else if(e.target.closest('[data-doi]'))chon({title:'Đổi nguyên liệu'},function(a){R[i]=a[0];ve1()})});
 ve1();
 return function(){chon(opt||{},function(a){a.forEach(function(x){R.push(x)});ve1()})}
}
function sachNL(R){return R.filter(function(r){return r[0]&&r[2]>0}).map(function(r){return [r[0],dv(r[0]),r3(r[2]),r[3]||dv(r[0])]})}
/* trình sửa các bước: nội dung + số phút đếm ngược */
function buocUI(box,L,tuDong){
 function ve1(){box.innerHTML=L.map(function(x,i){return '<div class="sr" data-i="'+i+'"><input placeholder="Bước '+(i+1)+'" aria-label="Bước '+(i+1)+'" value="'+esc(x[0])+'"><input inputmode="decimal" placeholder="phút" aria-label="Số phút" value="'+(x[1]||'')+'"><button type="button" class="del" data-bot aria-label="Xóa bước">✕</button></div>'}).join('')+'<div class="kb"><button type="button" data-thembuoc>+ Thêm bước</button><button type="button" data-tu>Tự tạo từ nguyên liệu</button></div>'}
 box.addEventListener('input',function(e){var w=e.target.closest('.sr');if(!w)return;var x=L[+w.dataset.i];if(e.target.placeholder==='phút')x[1]=num(e.target.value);else x[0]=e.target.value});
 box.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-thembuoc')){L.push(['',0]);ve1()}
  else if(b.hasAttribute('data-bot')){L.splice(+b.parentNode.dataset.i,1);ve1()}
  else if(b.hasAttribute('data-tu')){tuDong().forEach(function(x){L.push(x)});ve1()}});
 ve1();
}
function sachBuoc(L){return L.filter(function(x){return String(x[0]).trim()}).map(function(x){return [String(x[0]).trim(),x[1]||0]})}
function tuBuoc(R,cuoi){return sachNL(R).map(function(n){return ['Cho '+dong(n)+' '+ten(n[0]),0]}).concat([[cuoi,0]])}
/* chạy từng bước, có đếm ngược */
function chayBuoc(tieude,L,nutXong,xong){
 if(!L.length){if(xong)xong();else bao('Công thức này chưa có các bước. Bấm Sửa để thêm.');return}
 var i=0,t=null,d=mo('<h3></h3><small></small><p class="run"></p><div class="tmr"></div><div class="kb"><button type="button" data-g>Bắt đầu đếm</button></div><div class="kf"><button type="button" data-l>Quay lại</button><button type="button" class="pri" data-t></button></div><div class="kf"><button type="button" data-x>Đóng</button></div>'),con=0;
 function dh(){q(d,'.tmr').textContent=Math.floor(con/60)+':'+('0'+con%60).slice(-2)}
 function ve1(){clearInterval(t);var x=L[i];q(d,'h3').textContent=tieude;q(d,'small').textContent='Bước '+(i+1)+' / '+L.length;q(d,'.run').textContent=x[0];
  con=Math.round((x[1]||0)*60);q(d,'.tmr').hidden=q(d,'[data-g]').parentNode.hidden=!con;dh();
  q(d,'[data-l]').disabled=!i;q(d,'[data-t]').textContent=i<L.length-1?'Bước tiếp':nutXong}
 d.addEventListener('close',function(){clearInterval(t)});
 d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var x=b.dataset;
  if(x.x!=null)d.close();else if(x.l!=null){i--;ve1()}
  else if(x.g!=null){clearInterval(t);var het=Date.now()+con*1000;t=setInterval(function(){con=Math.max(0,Math.round((het-Date.now())/1000));dh();if(!con){clearInterval(t);if(navigator.vibrate)navigator.vibrate(400)}},250)}
  else if(x.t!=null){if(i<L.length-1){i++;ve1()}else{d.close();if(xong)xong()}}});
 ve1();
}
function chonAnh(cb){var i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=function(){var f0=i.files[0];if(!f0)return;var u=URL.createObjectURL(f0),m=new Image();
 m.onload=function(){var c=document.createElement('canvas'),n=160;c.width=c.height=n;var s=Math.min(m.width,m.height);c.getContext('2d').drawImage(m,(m.width-s)/2,(m.height-s)/2,s,s,0,0,n,n);URL.revokeObjectURL(u);cb(c.toDataURL('image/jpeg',.7))};
 m.onerror=function(){bao('Không đọc được ảnh này')};m.src=u};i.click()}
function anh(k,t){var m=S.meta[k];return '<div class="ki">'+(m&&m.img?'<img alt="" src="'+esc(m.img)+'">':esc(String(t||'?').trim().charAt(0).toUpperCase()))+'</div>'}

/* ---------- thanh tìm + nhóm ---------- */
function thanh(ds){return '<input type="search" class="ks" id="ktim" placeholder="Tìm theo tên" value="'+esc(tim)+'" autocomplete="off">'+(ds?'<div class="kch">'+[''].concat(ds).map(function(x){return nut('loai',x,esc(x||'Tất cả'),loai===x?'on':'')}).join('')+'</div>':'')}
function loc1(){var s=nz(tim);document.querySelectorAll('#m [data-n]').forEach(function(r){r.hidden=r.dataset.n.indexOf(s)<0})}
document.addEventListener('input',function(e){if(e.target.id==='ktim'){tim=e.target.value;loc1()}});

/* ---------- ① nguyên liệu thô ---------- */
function bangNL(L){var i=cn(),tong=0;
 var rows=L.map(function(c){var v=S.ton[i][c]||0,qy=quy(c)[0],g=Math.max(0,v)*(S.von[c]||0),m=so(S.par[i+c]);tong+=g;
  return '<tr data-cv="nl" data-k="'+esc(c)+'" data-n="'+esc(nz(ten(c)))+'"><td><b>'+esc(ten(c))+'</b>'+(v<0?'<small class="red">Âm kho</small>':m&&v<=m?'<small class="red">Sắp hết</small>':'')+'</td>'+
   '<td>'+(qy?'<b>'+f(v/qy[1])+'</b> '+esc(qy[0])+'<small>1 '+esc(qy[0])+' = '+fq(qy[1])+' '+esc(dv(c))+'</small>':'–')+'</td>'+
   '<td class="'+(v<0?'red':'')+'"><b>'+fq(v)+'</b> '+esc(dv(c))+'</td>'+
   '<td>'+(S.von[c]?fd(S.von[c])+' đ/'+esc(dv(c))+(qy?'<small>'+fd(S.von[c]*qy[1])+' đ/'+esc(qy[0])+'</small>':''):'<small class="red">Chưa có</small>')+'</td>'+
   '<td>'+f(Math.round(g))+' đ</td></tr>'});
 return '<div class="so rt">'+bang(['Nguyên liệu','SL','Tổng lượng','Giá / đơn vị','Giá vốn tồn'],rows.concat(['<tr><td><b>Tổng ('+L.length+' mặt hàng)</b></td><td></td><td></td><td></td><td><b>'+f(Math.round(tong))+' đ</b></td></tr>']))+'</div>'}
function vRaw(){
 var A=Object.keys(S.items).filter(function(c){return !laCB(c)}),ds=A.map(nhom).filter(function(v,i,a){return a.indexOf(v)===i}).sort();
 if(loai&&ds.indexOf(loai)<0)loai='';
 var L=A.filter(function(c){return !loai||nhom(c)===loai}).sort(function(a,b){return ten(a).localeCompare(ten(b),'vi')});
 return '<div class="kact">'+nut('nlmoi','','+ Nguyên liệu thô','pri')+nut('nhap','','Nhập hàng')+'</div>'+thanh(ds)+(L.length?bangNL(L)+'<p class="hint">Chạm vào một dòng để sửa giá, quy cách, mức cảnh báo hoặc ghi hao hụt.</p>':'<div class="ke">Chưa có nguyên liệu. Bấm + Nguyên liệu thô, hoặc nạp Danh sách hàng hóa ở tab Dữ liệu.</div>')}
function suaNL(c){
 var it=c&&S.items[c],qy=c&&quy(c)[0],i=cn();
 var d=mo('<h3>'+(it?'Sửa nguyên liệu':'Thêm nguyên liệu thô')+'</h3>'+
  '<label>Tên nguyên liệu</label><input id="a1" value="'+esc(it?it[1]:'')+'" placeholder="VD: Đường, Sữa đặc, Trà đen">'+
  '<label>Phân loại</label><input id="a2" value="'+esc(it?nhom(c):'')+'" placeholder="VD: Trà, Sữa, Bao bì">'+
  '<label>Đơn vị chính</label>'+(it?'<input id="a3" disabled value="'+esc(dv(c))+'">':'<select id="a3">'+['GR','KG','ML','L','Cái','Gói','Chai','Hộp'].map(function(u){return '<option>'+u+'</option>'}).join('')+'</select>')+
  '<div class="stp">Quy cách đóng gói (không bắt buộc)</div>'+
  '<label>Tên gói</label><input id="a4" list="apk" value="'+esc(qy?qy[0]:'')+'" placeholder="VD: BỊCH, CHAI, HỘP"><datalist id="apk"><option>BỊCH<option>CHAI<option>HỘP<option>TÚI<option>GÓI<option>LON<option>THÙNG<option>HŨ</datalist>'+
  '<label>1 gói chứa bao nhiêu đơn vị chính</label><input id="a5" inputmode="decimal" value="'+(qy?fq(qy[1]):'')+'" placeholder="VD: 1.000">'+
  '<div class="stp">Giá mua</div>'+
  '<label>Giá mua (đ)</label><input id="a6" inputmode="decimal" value="'+(it&&S.von[c]?fq(S.von[c]):'')+'" placeholder="VD: 25.000">'+
  '<label>Cho số lượng (theo đơn vị chính)</label><input id="a7" inputmode="decimal" value="1" placeholder="VD: 1.000">'+
  '<div class="ksum" id="a8" style="margin-top:10px"></div>'+
  (it?'':'<label>Tồn hiện có tại '+CN[i]+'</label><input id="a9" inputmode="decimal" placeholder="0">')+
  '<label>Cảnh báo khi tồn tại '+CN[i]+' còn từ</label><input id="a10" inputmode="decimal" value="'+(it&&S.par[i+c]?fq(S.par[i+c]):'')+'" placeholder="0">'+
  (it?'<div class="kb" style="margin-top:12px">'+nut('hao',c,'Ghi hao hụt')+'</div>':'')+
  '<div class="kf"><button type="button" data-x>Hủy</button><button type="button" class="pri" data-luu>Lưu</button></div>');
 function upd(){var sl=num(q(d,'#a7').value),g=sl?num(q(d,'#a6').value)/sl:0,u=q(d,'#a3').value,ps=num(q(d,'#a5').value),p=q(d,'#a4').value.trim();
  q(d,'#a8').innerHTML=ln('Giá vốn / '+esc(u),fd(g)+' đ')+(p&&ps?ln('Giá / '+esc(p),fd(g*ps)+' đ'):'')}
 d.addEventListener('input',upd);upd();
 d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.dataset.cv==='hao')d.close();
  if(b.hasAttribute('data-x'))d.close();
  if(!b.hasAttribute('data-luu'))return;
  var n=q(d,'#a1').value.trim();if(!n)return bao('Nhập tên nguyên liệu');
  var k=c||uid('NL'),u=q(d,'#a3').value,row=it?it.slice():[k,n,u,'','','',0],g2=q(d,'#a2').value.trim();
  row[1]=n;if(g2&&(!it||g2!==nhom(c)))row[3]=g2;
  var ev={t:'dm',rows:[row]},sl=num(q(d,'#a7').value),gia=sl?num(q(d,'#a6').value)/sl:0,p=q(d,'#a4').value.trim(),ps=num(q(d,'#a5').value);
  if(gia>0)ev.von=[[k,Math.round(gia*1e4)/1e4]];
  if(p&&ps>0&&U(p)!==U(u))ev.qd=[[k,p,u,ps]];
  var muc=num(q(d,'#a10').value),t0=it?0:num(q(d,'#a9').value),them=[];
  if(muc!==so(S.par[i+k]||0))them.push({t:'par',k:i+k,v:muc});
  if(t0>0)them.push({t:'ton',cn:i,lines:[[k,t0,u]]});
  d.close();ghiNhieu([ev].concat(them))});
}
/* ghi lần lượt, sự kiện sau chỉ gửi khi sự kiện trước đã lưu xong */
function ghiNhieu(L){var j=0;(function tiep(){var e=L[j++];if(!e)return ve();
 e.id=Date.now()+'-'+Math.random().toString(36).slice(2,6);e.day=e.day||$('ngay').value;
 google.script.run.withSuccessHandler(function(r){E=r;tiep()}).withFailureHandler(function(x){ve();loi(x)}).KHO_ghi(code,e)})()}
function ghiHao(c){
 var i=cn(),d=mo('<h3>Ghi hao hụt: '+esc(ten(c))+'</h3><p>Tồn '+CN[i]+': <b>'+fq(S.ton[i][c]||0)+' '+esc(dv(c))+'</b></p><label>Số lượng hao</label><div class="ir" style="border:0;padding:0"><div class="b" style="margin:0"><input id="h1" inputmode="decimal"><select id="h2" aria-label="Đơn vị">'+cacDv(c).map(function(x){return '<option>'+esc(x[0])+'</option>'}).join('')+'</select></div></div><label>Lý do</label><input id="h3" placeholder="Đổ, hỏng, hết hạn"><div class="kf"><button type="button" data-x>Hủy</button><button type="button" class="pri" data-luu>Lưu</button></div>');
 d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-x'))d.close();
  if(b.hasAttribute('data-luu')){var x=num(q(d,'#h1').value)*heso(c,q(d,'#h2').value);if(!(x>0))return bao('Nhập số lượng hao');d.close();gui({t:'hao',cn:i,why:q(d,'#h3').value.trim()||'Hao hụt',lines:[[c,r3(x)]]})}});
}

/* ---------- ② chế biến ---------- */
function vCB(){
 var K=Object.keys(S.cb),i=cn();
 return '<div class="kact">'+nut('cbsua','','+ Công thức chế biến','pri')+'</div>'+(K.length?thanh()+'<div class="kg">'+K.map(function(k){var c=S.cb[k],g=von(c.rc);
  return '<div class="kc" data-n="'+esc(nz(ten(k)))+'"><div class="kh"><div class="ki">'+esc(ten(k).charAt(0).toUpperCase())+'</div><div><b>'+esc(ten(k))+'</b><small>1 mẻ ra '+fq(c.y)+' '+esc(dv(k))+' · tồn '+fq(S.ton[i][k]||0)+' '+esc(dv(k))+'</small></div></div>'+
   '<ul class="ing">'+c.rc.map(function(n){return '<li><span>'+esc(ten(n[0]))+'</span><b>'+esc(dong(n))+'</b></li>'}).join('')+'</ul>'+
   '<div class="kp"><span>Cost / mẻ<b>'+fd(g)+' đ</b></span><span>Cost / '+esc(dv(k))+'<b>'+fd(g/c.y)+' đ</b></span><span>Làm được<b>'+f(duoc(c.rc,i).n)+' mẻ</b></span></div>'+
   '<div class="kb">'+nut('che',k,'Chế biến','pri')+nut('cbsua',k,'Sửa')+nut('cbnb',k,'Nhân bản')+nut('cbxoa',k,'Xóa','del')+'</div></div>'}).join('')+'</div>':'<div class="ke">Chưa có công thức chế biến.<br>VD: Cốt trà dâu = Dâu 500 GR + Đường 200 GR, ra 1.500 ML.</div>')}
function suaCB(k,banSao){
 var c=k&&S.cb[k],R=c?c.rc.map(function(n){return [n[0],dv(n[0]),base(n[0],n[1],n[2]),n[3]||dv(n[0])]}):[],L=c&&c.steps?c.steps.map(function(x){return x.slice()}):[],cu=c&&!banSao?k:'';
 var d=mo('<h3>'+(cu?'Sửa':'Tạo')+' công thức chế biến</h3><div class="stp">1. Nguyên liệu sau chế biến (đầu ra)</div>'+
  '<label>Tên thành phẩm</label><input id="c1" value="'+esc(c?ten(k)+(banSao?' (bản sao)':''):'')+'" placeholder="VD: Cốt trà lài">'+
  '<label>1 mẻ thu được</label><div class="ir" style="border:0;padding:0"><div class="b" style="margin:0"><input id="c2" inputmode="decimal" value="'+(c?fq(c.y):'')+'"><select id="c3" aria-label="Đơn vị"'+(cu?' disabled':'')+'>'+['ML','GR','L','KG','Cái'].concat(c?[dv(k)]:[]).filter(function(v,j,a){return a.map(U).indexOf(U(v))===j}).map(function(u){return '<option'+(c&&U(u)===U(dv(k))?' selected':'')+'>'+esc(u)+'</option>'}).join('')+'</select></div></div>'+
  '<div class="stp">2. Nguyên liệu đầu vào (1 mẻ)</div><div id="c4"></div><div class="kb"><button type="button" data-them>+ Chọn nguyên liệu</button></div>'+
  '<div class="stp">3. Các bước thực hiện (hiện khi bấm Chế biến)</div><div id="c5"></div>'+
  '<div class="stp">4. Tổng giá cost</div><div class="ksum" id="c6"></div>'+
  '<div class="kf"><button type="button" data-x>Hủy</button><button type="button" class="pri" data-luu>Lưu công thức</button></div>');
 function upd(){var g=von(sachNL(R)),y=num(q(d,'#c2').value),u=esc(q(d,'#c3').value),t=thieuGia(sachNL(R));
  q(d,'#c6').innerHTML=ln('Tổng cost 1 mẻ',fd(g)+' đ')+ln('Thu được',y?fq(y)+' '+u:'–')+ln('Cost / '+u,y?fd(g/y)+' đ':'–')+(t?ln('Nguyên liệu chưa có giá vốn',t,'red'):'')}
 var them=dongNL(q(d,'#c4'),R,upd);
 buocUI(q(d,'#c5'),L,function(){return tuBuoc(R,'Khuấy đều, dán nhãn ngày làm và bảo quản')});
 d.addEventListener('input',upd);d.addEventListener('change',upd);
 d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-x'))d.close();if(b.hasAttribute('data-them'))them();
  if(!b.hasAttribute('data-luu'))return;
  var n=q(d,'#c1').value.trim(),y=num(q(d,'#c2').value),rc=sachNL(R);
  if(!n)return bao('Nhập tên thành phẩm');if(!(y>0))return bao('Nhập lượng thu được của 1 mẻ');if(!rc.length)return bao('Chọn ít nhất 1 nguyên liệu và nhập số lượng');
  var trung=Object.keys(S.items).filter(function(x){return nz(ten(x)).trim()===nz(n).trim()})[0];
  var id=cu||trung||uid('CB');
  if(!cu&&S.cb[id])return bao('Đã có công thức chế biến tên "'+n+'". Đặt tên khác hoặc bấm Sửa ở công thức đó.');
  if(rc.some(function(x){return x[0]===id}))return bao('Thành phẩm không thể là nguyên liệu của chính nó');
  var u=S.items[id]?dv(id):q(d,'#c3').value;
  if(S.items[id]&&!cu&&U(u)!==U(q(d,'#c3').value))return bao('"'+n+'" đã có trong kho với đơn vị '+u+'. Chọn đúng đơn vị '+u+' cho lượng thu được.');
  var row=S.items[id]?S.items[id].slice():[id,n,u,'Chế biến','','',0];row[1]=n;
  d.close();ghiNhieu([{t:'dm',rows:[row]},{t:'cb',k:id,y:y,rc:rc,steps:sachBuoc(L)}])});
}
function cheBien(k){
 var c=S.cb[k],i=cn();
 var d=mo('<h3>Chế biến: '+esc(ten(k))+'</h3><p class="hint">'+CN[i]+' · 1 mẻ ra '+fq(c.y)+' '+esc(dv(k))+'</p><label>Số mẻ</label><input id="r1" inputmode="decimal" value="1"><div id="r2" style="margin-top:12px"></div><div class="kf"><button type="button" data-x>Hủy</button><button type="button" class="pri" data-luu>Bắt đầu chế biến</button></div>');
 function upd(){var b=num(q(d,'#r1').value),thieu=false;
  q(d,'#r2').innerHTML='<div class="so">'+bang(['Nguyên liệu','Cần dùng','Tồn'],c.rc.map(function(n){var x=base(n[0],n[1],n[2])*b,t=S.ton[i][n[0]]||0;if(t<x)thieu=true;return '<tr><td>'+esc(ten(n[0]))+'</td><td>'+fq(x)+' '+esc(dv(n[0]))+'</td><td class="'+(t<x?'red':'')+'">'+fq(t)+'</td></tr>'}))+'</div>'+
   '<div class="ksum" style="margin-top:10px">'+ln('Thu được',fq(c.y*b)+' '+esc(dv(k)))+ln('Tổng cost',fd(von(c.rc)*b)+' đ')+'</div>'+(thieu?'<p class="red">Có nguyên liệu không đủ tồn. Vẫn chế biến được nhưng tồn sẽ âm.</p>':'')}
 d.addEventListener('input',upd);upd();
 d.addEventListener('click',function(e){var x=e.target.closest('button');if(!x)return;if(x.hasAttribute('data-x'))d.close();
  if(!x.hasAttribute('data-luu'))return;var b=num(q(d,'#r1').value);if(!(b>0))return bao('Nhập số mẻ');d.close();
  chayBuoc('Chế biến: '+ten(k)+' ('+fq(b)+' mẻ)',c.steps||[],'Hoàn tất, cập nhật kho',function(){
   var ra=c.y*b,ev={t:'nhap',cn:i,cb:k,b:b,lines:c.rc.map(function(n){return [n[0],-r3(base(n[0],n[1],n[2])*b)]}).concat([[k,r3(ra)]])};
   if(!thieuGia(c.rc)){var cu=Math.max(0,S.ton[0][k]||0)+Math.max(0,S.ton[1][k]||0),g=von(c.rc)*b;
    ev.von=[[k,Math.round((S.von[k]?(cu*S.von[k]+g)/(cu+ra):g/ra)*1e4)/1e4]]}
   gui(ev)})});
}

/* ---------- ③ pha chế ---------- */
function vPC(){
 var K=Object.keys(S.ct),i=cn(),ds=K.map(function(k){return (S.meta[k]||{}).cat||nhomMon(k)}).filter(function(v,j,a){return a.indexOf(v)===j}).sort();
 if(loai&&ds.indexOf(loai)<0)loai='';
 K=K.filter(function(k){return !loai||((S.meta[k]||{}).cat||nhomMon(k))===loai});
 return '<div class="kact">'+nut('pcsua','','+ Công thức pha chế','pri')+'</div>'+thanh(ds)+(K.length?'<div class="kg">'+K.map(function(k){var c=S.ct[k],g=von(c.nvl),gb=so(S.gia[k]),t=thieuGia(c.nvl),dk=duoc(c.nvl,i);
  return '<div class="kc" data-n="'+esc(nz(c.ten))+'"><div class="kh">'+anh(k,c.ten)+'<div><b>'+esc(c.ten)+'</b><small>'+esc((S.meta[k]||{}).cat||nhomMon(k))+' · giá bán '+f(gb)+' đ</small></div></div>'+
   '<ul class="ing">'+c.nvl.map(function(n){return '<li><span>'+esc(ten(n[0]))+'</span><b>'+esc(dong(n))+'</b></li>'}).join('')+'</ul>'+
   '<div class="kp"><span>Giá cost / ly<b>'+fd(g)+' đ</b></span><span>Lãi / ly<b class="'+(gb&&gb<g?'red':'')+'">'+(gb&&!t?fd(gb-g)+' đ ('+Math.round((gb-g)/gb*100)+'%)':'–')+'</b></span><span>Pha được<b>'+f(dk.n)+' ly</b></span></div>'+
   (t?'<small class="red">'+t+' nguyên liệu chưa có giá vốn nên chưa tính được lãi</small>':'')+(dk.lim&&!dk.n?'<small class="red">Hết trước: '+esc(ten(dk.lim))+'</small>':'')+
   '<div class="kb">'+nut('pcbuoc',k,'Hướng dẫn pha','pri')+nut('pcsua',k,'Sửa')+nut('pcchep',k,'Sao chép sang món')+nut('pcnb',k,'Nhân bản')+nut('pcxoa',k,'Xóa','del')+'</div></div>'}).join('')+'</div>':'<div class="ke">Chưa có công thức pha chế. Bấm + Công thức pha chế, hoặc nạp file Công thức ở tab Dữ liệu.</div>')}
function nhomMon(k){var x=k.replace(/[\d-].*/,'');return {TS:'Trà sữa',TTC:'Trà trái cây',CF:'Cà phê',STM:'Sữa tươi - Matcha'}[x]||'Khác'}
function suaPC(k,banSao){
 var c=k&&S.ct[k],m=(k&&S.meta[k])||{},cu=c&&!banSao?k:'',img=m.img||'';
 function nap(rc){return rc.map(function(n){return [n[0],dv(n[0]),base(n[0],n[1],n[2]),n[3]||dv(n[0])]})}
 var R=c?nap(c.nvl):[],L=m.steps?m.steps.map(function(x){return x.slice()}):[];
 var khac=Object.keys(S.ct).filter(function(x){return x!==k});
 var d=mo('<h3>'+(cu?'Sửa':'Tạo')+' công thức pha chế</h3><div class="stp">1. Món bán</div>'+
  '<label>Tên món</label><input id="p1" value="'+esc(c?c.ten+(banSao?' (bản sao)':''):'')+'" placeholder="VD: Trà sữa ô long">'+
  '<label>Giá bán (đ)</label><input id="p2" inputmode="numeric" value="'+(S.gia[k]?f(so(S.gia[k])):'')+'" placeholder="VD: 25.000">'+
  '<label>Nhóm món</label><input id="p3" value="'+esc(m.cat||(k?nhomMon(k):''))+'" placeholder="VD: Trà sữa, Cà phê">'+
  '<label>Ảnh món</label><div class="kh"><div class="ki" id="p4"></div><div class="kb" style="flex:1"><button type="button" data-anh>Chọn ảnh</button><button type="button" data-boanh>Bỏ ảnh</button></div></div>'+
  '<div class="stp">2. Nguyên liệu cho 1 ly</div><div id="p5"></div><div class="kb"><button type="button" data-them>+ Chọn nguyên liệu</button>'+(khac.length?'<button type="button" data-lay>Lấy công thức từ món khác</button>':'')+'</div>'+
  '<div class="stp">3. Các bước pha 1 ly</div><div id="p6"></div>'+
  '<div class="stp">4. Giá cost và lợi nhuận</div><div class="ksum" id="p7"></div>'+
  '<div class="kf"><button type="button" data-x>Hủy</button><button type="button" class="pri" data-luu>Lưu công thức</button></div>');
 function veAnh(){q(d,'#p4').innerHTML=img?'<img alt="" src="'+esc(img)+'">':'?'}
 function upd(){var rc=sachNL(R),g=von(rc),gb=+q(d,'#p2').value.replace(/\D/g,''),t=thieuGia(rc),dk=duoc(rc,cn());
  q(d,'#p7').innerHTML=ln('Giá cost / ly',fd(g)+' đ')+ln('Giá bán',f(gb)+' đ')+ln('Lợi nhuận / ly',gb&&rc.length&&!t?fd(gb-g)+' đ ('+Math.round((gb-g)/gb*100)+'%)':'–',gb&&gb<g?'red':'')+ln('Pha được từ tồn '+CN[cn()],f(dk.n)+' ly'+(dk.lim?' (hết trước: '+esc(ten(dk.lim))+')':''))+(t?ln('Nguyên liệu chưa có giá vốn',t,'red'):'')}
 var them=dongNL(q(d,'#p5'),R,upd,{bo:1});
 buocUI(q(d,'#p6'),L,function(){return tuBuoc(R,'Khuấy đều, đóng nắp và giao khách')});veAnh();
 d.addEventListener('input',function(e){if(e.target.id==='p2'){var v=e.target.value.replace(/\D/g,'');e.target.value=v?f(+v):''}upd()});d.addEventListener('change',upd);
 d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-x'))d.close();if(b.hasAttribute('data-them'))them();
  if(b.hasAttribute('data-anh'))chonAnh(function(u){img=u;veAnh()});
  if(b.hasAttribute('data-boanh')){img='';veAnh()}
  if(b.hasAttribute('data-lay'))chonMon('Lấy công thức từ món nào?',khac,false,function(a){
   R.splice(0,R.length);nap(S.ct[a[0]].nvl).forEach(function(x){R.push(x)});
   q(d,'#p5').replaceWith(q(d,'#p5').cloneNode(false));them=dongNL(q(d,'#p5'),R,upd,{bo:1})});
  if(!b.hasAttribute('data-luu'))return;
  var n=q(d,'#p1').value.trim(),rc=sachNL(R),gb=+q(d,'#p2').value.replace(/\D/g,'');
  if(!n)return bao('Nhập tên món');if(!rc.length)return bao('Chọn ít nhất 1 nguyên liệu và nhập số lượng');
  var id=cu||uid('CT'),me={},gi={};me[id]={steps:sachBuoc(L),img:img,cat:q(d,'#p3').value.trim()};gi[id]=gb;
  d.close();gui({t:'ct',rows:rc.map(function(x){return [id,n,'',x[0],x[1],x[2],x[3]]}),meta:me,gia:gi})});
}
function chonMon(tieude,K,nhieu,cb){
 var d=mo('<h3>'+esc(tieude)+'</h3><input type="search" class="ks" placeholder="Tìm món"><div class="pg">'+K.map(function(k){return '<button type="button" data-m="'+esc(k)+'" data-n="'+esc(nz(S.ct[k].ten))+'">'+esc(S.ct[k].ten)+'</button>'}).join('')+'</div><div class="kf"><button type="button" data-x>Hủy</button>'+(nhieu?'<button type="button" class="pri" data-ok>Chép sang món đã chọn</button>':'')+'</div>');
 d.addEventListener('input',function(e){var s=nz(e.target.value);d.querySelectorAll('[data-m]').forEach(function(b){b.hidden=b.dataset.n.indexOf(s)<0})});
 d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-x'))d.close();
  else if(b.dataset.m!=null){if(nhieu)b.classList.toggle('on');else{d.close();cb([b.dataset.m])}}
  else if(b.hasAttribute('data-ok')){var a=[].map.call(d.querySelectorAll('[data-m].on'),function(x){return x.dataset.m});if(!a.length)return bao('Chọn ít nhất 1 món');d.close();cb(a)}});
}
function chepSang(k){var K=Object.keys(S.ct).filter(function(x){return x!==k});if(!K.length)return bao('Chưa có món nào khác. Dùng Nhân bản để tạo món mới.');
 chonMon('Chép công thức "'+S.ct[k].ten+'" sang',K,true,function(a){
  hoi('Công thức của '+a.length+' món sẽ bị thay bằng công thức "'+S.ct[k].ten+'". Tiếp tục?',null,function(){
   var rows=[],me={};a.forEach(function(x){S.ct[k].nvl.forEach(function(n){rows.push([x,S.ct[x].ten,'',n[0],n[1],n[2],n[3]])});var o=S.meta[x]||{};me[x]={steps:((S.meta[k]||{}).steps||[]),img:o.img||'',cat:o.cat||''}});
   gui({t:'ct',rows:rows,meta:me})})})}

/* ---------- ④ kiểm kho ---------- */
function vCK(){
 var i=cn(),H=S.ck.filter(function(x){return x.e.cn===i}).reverse();
 return '<div class="kact">'+nut('ckmoi','','Bắt đầu kiểm kho '+CN[i],'pri')+'</div><div class="card"><h3>Lịch sử kiểm kho '+CN[i]+'</h3>'+(H.length?'<div class="so rt">'+bang(['Ngày kiểm','Mặt hàng','Hao hụt'],H.map(function(x){var t=x.rows.reduce(function(s,r){return s+(r[1]==null?0:(r[1]-r[2])*(S.von[r[0]]||0))},0);
  return '<tr data-cv="ckxem" data-k="'+esc(x.e.id)+'"><td>'+ngayVN(x.e.day)+(x.e.by?'<small>'+esc(x.e.by)+'</small>':'')+'</td><td>'+x.rows.length+'</td><td class="'+(t>0?'red':'')+'">'+f(Math.round(t))+' đ</td></tr>'}))+'</div><p class="hint">Chạm vào một lần kiểm để xem chi tiết.</p>':'<p class="hint">Chưa có lần kiểm nào.</p>')+'</div>'}
function kiemKho(){
 var i=cn(),dk={},L=Object.keys(S.items).sort(function(a,b){return ten(a).localeCompare(ten(b),'vi')});
 var d=mo('<h3>Kiểm kho '+CN[i]+'</h3><p class="hint">Nhập số đếm được theo đơn vị bạn chọn. Ô để trống là không kiểm. Bấm Khớp nếu đúng bằng hệ thống.</p><input type="search" class="ks" placeholder="Tìm tên hàng">'+
  L.map(function(c){var v=S.ton[i][c]||0;return '<div class="ckr" data-c="'+esc(c)+'" data-n="'+esc(nz(ten(c)))+'"><b>'+esc(ten(c))+'</b><small>Hệ thống: '+fq(v)+' '+esc(dv(c))+'</small><div class="cki"><input inputmode="decimal" placeholder="Thực tế" aria-label="Thực tế '+esc(ten(c))+'"><select aria-label="Đơn vị" style="width:92px">'+cacDv(c).map(function(x){return '<option>'+esc(x[0])+'</option>'}).join('')+'</select><button type="button" data-khop>Khớp</button></div><div class="ckd"></div></div>'}).join('')+
  '<label>Ghi chú</label><input id="k1"><div class="ksum" id="k2" style="margin-top:10px"></div><div class="kf"><button type="button" data-x>Hủy</button><button type="button" class="pri" data-luu>Lưu kiểm kho</button></div>');
 function upd(){var n=0,t=0;d.querySelectorAll('.ckr').forEach(function(w){var c=w.dataset.c,s=q(w,'input').value.trim(),o=q(w,'.ckd');
   if(s===''||/[^\d.,\s]/.test(s)){o.textContent=s?'Chỉ nhập số':'';o.className='ckd red';delete dk[c];return}
   var a=dk[c]!=null&&w.dataset.khop?dk[c]:r3(num(s)*heso(c,q(w,'select').value)),h=(S.ton[i][c]||0)-a,g=h*(S.von[c]||0);dk[c]=a;n++;t+=g;
   o.className='ckd'+(h>1e-9?' red':'');o.textContent=Math.abs(h)<1e-9?'Khớp':(h>0?'Hụt ':'Dư ')+fq(Math.abs(h))+' '+dv(c)+(S.von[c]?' · '+fd(Math.abs(g))+' đ':'')});
  q(d,'#k2').innerHTML=ln('Đã kiểm',n+' / '+L.length+' mã')+ln('Chi phí hao hụt',f(Math.round(t))+' đ',t>0?'red':'')}
 d.addEventListener('input',function(e){if(e.target.type==='search'){var s=nz(e.target.value);d.querySelectorAll('.ckr').forEach(function(w){w.hidden=w.dataset.n.indexOf(s)<0});return}
  var w=e.target.closest('.ckr');if(w)delete w.dataset.khop;upd()});
 d.addEventListener('change',function(e){var w=e.target.closest('.ckr');if(w){delete w.dataset.khop;upd()}});
 d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-x'))d.close();
  if(b.hasAttribute('data-khop')){var w=b.closest('.ckr'),c=w.dataset.c,v=S.ton[i][c]||0;q(w,'select').selectedIndex=0;q(w,'input').value=fq(Math.abs(v));dk[c]=v;w.dataset.khop=1;upd()}
  if(!b.hasAttribute('data-luu'))return;upd();
  var K=Object.keys(dk);if(!K.length)return bao('Chưa nhập số thực tế nào');
  hoi('Lưu kiểm kho '+K.length+' mã? Tồn kho sẽ cập nhật theo số thực tế.',null,function(){d.close();gui({t:'kiem',cn:i,note:q(d,'#k1').value.trim(),lines:K.map(function(c){return [c,dk[c]]})})})});
 upd();
}
function xemCK(id){var x=S.ck.filter(function(y){return y.e.id===id})[0];if(!x)return;var t=0;
 var rows=x.rows.map(function(r){var h=r[1]==null?null:r[1]-r[2],g=(h||0)*(S.von[r[0]]||0);t+=g;return '<tr><td>'+esc(ten(r[0]))+'<small>'+esc(dv(r[0]))+'</small></td><td>'+(r[1]==null?'–':fq(r[1]))+'</td><td>'+fq(r[2])+'</td><td>'+fq(r[3])+'</td><td class="'+(h>0?'red':'')+'">'+(h==null?'–':fq(h))+'</td><td>'+f(Math.round(g))+' đ</td></tr>'});
 var d=mo('<h3>Kiểm kho '+ngayVN(x.e.day)+'</h3><p class="hint">'+CN[x.e.cn]+(x.e.note?' · '+esc(x.e.note):'')+'</p><div class="ksum" style="margin-bottom:10px">'+ln('Tổng chi phí hao hụt',f(Math.round(t))+' đ',t>0?'red':'')+'</div><div class="so rt">'+bang(['Nguyên liệu','Hệ thống','Thực tế','Đã dùng','Hụt (+) / Dư (−)','Chi phí'],rows)+'</div><div class="kf"><button type="button" data-x>Đóng</button></div>');
 d.addEventListener('click',function(e){if(e.target.closest('[data-x]'))d.close()});
}

/* ---------- ⑤ tổng tồn ---------- */
var KY={day:'Ngày đang chọn','7':'7 ngày',month:'Tháng này',all:'Tất cả'};
function tuNgay(){var d=$('ngay').value;if(ky==='day')return d;if(ky==='month')return d.slice(0,8)+'01';if(ky==='7')return new Date(new Date(d)-6*864e5).toISOString().slice(0,10);return ''}
function vSum(){
 var i=cn(),A=Object.keys(S.items).filter(function(c){return S.ton[i][c]!=null}).sort(function(a,b){return ten(a).localeCompare(ten(b),'vi')}),
  R=A.filter(function(c){return !laCB(c)}),P=A.filter(laCB),gt=function(L){return L.reduce(function(t,c){return t+Math.max(0,S.ton[i][c])*(S.von[c]||0)},0)},rv=gt(R),pv=gt(P),tv=rv+pv,
  W=S.hao.filter(function(x){return x.cn===i&&x.day>=tuNgay()}),wv=0,WM={};
 W.forEach(function(x){var g=x.q*(S.von[x.c]||0);wv+=g;var m=WM[x.c]=WM[x.c]||{n:0,q:0,c:0};m.n++;m.q+=x.q;m.c+=g});
 var mon=Object.keys(S.ct).map(function(k){var n=duoc(S.ct[k].nvl,i);return {k:k,n:n.n,lim:n.lim,c:von(S.ct[k].nvl),g:so(S.gia[k])}}),
  ea=mon.reduce(function(t,x){return t+x.n},0),low=A.filter(function(c){var v=S.ton[i][c],m=so(S.par[i+c]);return v<=0||(m&&v<=m)}).length,
  pc=tv?rv/tv*100:0;
 var h='<div class="card"><h3>Tổng tồn kho '+CN[i]+'</h3><div class="dn"><i style="background:conic-gradient('+(tv?'var(--p) 0 '+pc+'%,#d99a2b '+pc+'% 100%':'var(--so) 0 100%')+')"></i><div>'+ln('<s style="background:var(--p)"></s>Nguyên liệu thô',f(Math.round(rv))+' đ')+ln('<s style="background:#d99a2b"></s>Nguyên liệu chế biến',f(Math.round(pv))+' đ')+ln('Tổng giá vốn',f(Math.round(tv))+' đ')+'</div></div></div>'+
 '<div class="sv"><div>Hao hụt · '+KY[ky]+'<b>'+f(Math.round(wv))+' đ</b>'+W.length+' dòng ghi</div><div>Sắp hết, hết hoặc âm kho<b>'+low+'</b>mặt hàng</div><div>Tổng số ly pha được<b>'+f(ea)+' ly</b>tính riêng từng món</div><div>Công thức<b>'+mon.length+' món</b>'+Object.keys(S.cb).length+' công thức chế biến</div></div>'+
 thanh()+'<div class="stp">Nguyên liệu thô</div>'+(R.length?bangNL(R):'<div class="ke">Chưa có tồn nguyên liệu thô</div>')+
 '<div class="stp">Nguyên liệu chế biến</div>'+(P.length?bangNL(P):'<div class="ke">Chưa có tồn nguyên liệu chế biến</div>')+
 '<div class="stp">Số sản phẩm dự kiến</div>'+(mon.length?'<div class="so rt">'+bang(['Món','Giá cost','Pha được','Hết trước','Giá vốn dự kiến'],mon.map(function(x){return '<tr data-n="'+esc(nz(S.ct[x.k].ten))+'"><td><b>'+esc(S.ct[x.k].ten)+'</b></td><td>'+fd(x.c)+' đ</td><td>'+f(x.n)+' ly</td><td>'+esc(x.lim?ten(x.lim):'–')+'</td><td>'+f(Math.round(x.n*x.c))+' đ</td></tr>'}))+'</div>':'<div class="ke">Chưa có công thức pha chế</div>')+
 '<div class="stp">Hao hụt</div><div class="kch">'+Object.keys(KY).map(function(x){return nut('ky',x,KY[x],ky===x?'on':'')}).join('')+'</div>'+
 (W.length?'<div class="so rt">'+bang(['Nguyên liệu','Số lần','Lượng hụt','Chi phí'],Object.keys(WM).sort(function(a,b){return WM[b].c-WM[a].c}).map(function(c){var m=WM[c];return '<tr><td><b>'+esc(ten(c))+'</b></td><td>'+m.n+'</td><td>'+fq(m.q)+' '+esc(dv(c))+'</td><td class="'+(m.c>0?'red':'')+'">'+f(Math.round(m.c))+' đ</td></tr>'}))+'</div><p class="hint">Số âm là kiểm kê dư so với hệ thống.</p>':'<div class="ke">Chưa có hao hụt trong kỳ này</div>');
 return h}

/* ---------- ⑥ bộ bao bì ---------- */
function vBB(){var K=Object.keys(S.bb);
 return '<div class="kact">'+nut('bbsua','','+ Bộ bao bì','pri')+'</div>'+(K.length?'<div class="kg">'+K.map(function(k){var b=S.bb[k];return '<div class="kc"><div class="kh"><div><b>'+esc(b.name)+'</b><small>'+esc(b.grp||'Khác')+' · '+fd(von(b.items))+' đ / ly</small></div></div><ul class="ing">'+b.items.map(function(n){return '<li><span>'+esc(ten(n[0]))+'</span><b>'+esc(dong(n))+'</b></li>'}).join('')+'</ul><div class="kb">'+nut('bbsua',k,'Sửa')+nut('bbnb',k,'Nhân bản')+nut('bbxoa',k,'Xóa','del')+'</div></div>'}).join('')+'</div>':'<div class="ke">Chưa có bộ nào. Gom ly, nắp, ống hút, túi của 1 ly thành một bộ; khi làm công thức pha chế chọn bộ là thêm đủ.</div>')}
function suaBB(k,banSao){
 var b=k&&S.bb[k],cu=b&&!banSao?k:'',R=b?b.items.map(function(n){return n.slice()}):[];
 var d=mo('<h3>'+(cu?'Sửa':'Tạo')+' bộ bao bì</h3><label>Tên bộ</label><input id="b1" value="'+esc(b?b.name+(banSao?' (bản sao)':''):'')+'" placeholder="VD: Bộ ly trà size L"><label>Nhóm</label><select id="b2">'+['Trà','Cà phê','Khác'].map(function(g){return '<option'+(b&&b.grp===g?' selected':'')+'>'+g+'</option>'}).join('')+'</select><div class="stp">Bao bì trong bộ (cho 1 ly)</div><div id="b3"></div><div class="kb"><button type="button" data-them>+ Chọn bao bì</button></div><div class="ksum" id="b4" style="margin-top:12px"></div><div class="kf"><button type="button" data-x>Hủy</button><button type="button" class="pri" data-luu>Lưu</button></div>');
 var them=dongNL(q(d,'#b3'),R,function(){q(d,'#b4').innerHTML=ln('Giá cost cả bộ',fd(von(sachNL(R)))+' đ / ly')});
 d.addEventListener('click',function(e){var x=e.target.closest('button');if(!x)return;
  if(x.hasAttribute('data-x'))d.close();if(x.hasAttribute('data-them'))them();
  if(!x.hasAttribute('data-luu'))return;var n=q(d,'#b1').value.trim(),it=sachNL(R);
  if(!n)return bao('Nhập tên bộ');if(!it.length)return bao('Chọn ít nhất 1 bao bì và nhập số lượng');
  d.close();gui({t:'bb',k:cu||uid('BB'),name:n,grp:q(d,'#b2').value,items:it})});
}

/* ---------- trang Công thức ---------- */
var B=[['raw','NL thô',vRaw],['cb','Chế biến',vCB],['pc','Pha chế',vPC],['ck','Kiểm kho',vCK],['sum','Tổng tồn',vSum],['bb','Bộ bao bì',vBB]];
function trang(){var b=B.filter(function(x){return x[0]===buoc})[0];
 $('m').innerHTML='<div class="kst">'+B.map(function(x,j){return nut('buoc',x[0],'<em>'+(j+1)+'</em><span>'+x[1]+'</span>',x[0]===buoc?'on':'')}).join('')+'</div>'+b[2]();
 if(tim)loc1()}
function tq(){var m=$('m'),bar=m.firstElementChild,d=$('ngay').value,ch=xem<0?[0,1]:[xem];
 for(var i=0;i<3;i++)bar.nextElementSibling.remove();
 function dg(t,fn,dvi){var v=ch.map(fn);return '<tr><td>'+t+'</td>'+v.map(function(x){return '<td>'+f(Math.round(x))+dvi+'</td>'}).join('')+(ch.length>1?'<td><b>'+f(Math.round(v[0]+v[1]))+dvi+'</b></td>':'')+'</tr>'}
 function dem(i,fn){return Object.keys(S.ton[i]).filter(function(c){return fn(S.ton[i][c])}).length}
 function ban(i,k){var t=0;S.log.forEach(function(e){if(e.t==='ban'&&e.day===d&&e.cn===i)e.lines.forEach(function(l){t+=k?l[1]*(l[2]||0):l[1]})});return t}
 var u={};ch.forEach(function(i){Object.keys(S.ton[i]).forEach(function(c){var v=S.ton[i][c];if(v>0)u[U(dv(c))]=(u[U(dv(c))]||0)+v})});
 bar.insertAdjacentHTML('afterend','<div class="card"><div class="so">'+bang(['Chỉ số'].concat(ch.map(function(i){return CN[i]}),ch.length>1?['Tổng']:[]),[dg('Giá trị tồn',giatri,' đ'),dg('Mã còn hàng',function(i){return dem(i,function(v){return v>0})},''),dg('Mã âm kho',function(i){return dem(i,function(v){return v<0})},''),dg('Cần đặt',function(i){return canDat(i).length},''),dg('Doanh thu ngày',function(i){return ban(i,1)},' đ'),dg('Số ly bán',function(i){return ban(i)},'')])+'</div></div><div class="card"><h3>Số lượng tồn theo đơn vị</h3>'+Object.keys(u).sort().map(function(k){return '<span class="chip"><b>'+f(u[k])+'</b> '+esc(k)+'</span>'}).join('')+'</div>');
 /* phiếu hao hụt không có nhãn trong trang gốc */
 m.querySelectorAll('[data-huy]').forEach(function(b){var p=b.parentNode,t=p.firstChild;if(t&&t.nodeType===3&&t.data.indexOf('undefined')===0)t.data=t.data.replace('undefined','Hao hụt')})}
var o=ve;
window.ve=function(){o();if(tab==='cthuc')trang();if(tab==='tq')tq()};
document.addEventListener('click',function(e){var b=e.target.closest('[data-cv]');if(!b)return;var a=b.dataset.cv,k=b.dataset.k;
 switch(a){
  case 'buoc':buoc=k;tim='';loai='';ve();break;
  case 'loai':loai=k;ve();break;
  case 'ky':ky=k;ve();break;
  case 'nlmoi':suaNL('');break;
  case 'nl':suaNL(k);break;
  case 'hao':ghiHao(k);break;
  case 'nhap':tab='kho';mode='nhap';cart={};cat='';find='';ve();break;
  case 'cbsua':suaCB(k);break;
  case 'cbnb':suaCB(k,1);break;
  case 'cbxoa':hoi('Xóa công thức chế biến "'+ten(k)+'"? Tồn kho và lịch sử giữ nguyên.',null,function(){gui({t:'xcb',k:k})});break;
  case 'che':cheBien(k);break;
  case 'pcsua':suaPC(k);break;
  case 'pcnb':suaPC(k,1);break;
  case 'pcchep':chepSang(k);break;
  case 'pcbuoc':chayBuoc(S.ct[k].ten,(S.meta[k]||{}).steps||[],'Xong');break;
  case 'pcxoa':hoi('Xóa công thức "'+S.ct[k].ten+'"? Các phiếu bán cũ giữ nguyên.',null,function(){gui({t:'xct',k:k})});break;
  case 'ckmoi':kiemKho();break;
  case 'ckxem':xemCK(k);break;
  case 'bbsua':suaBB(k);break;
  case 'bbnb':suaBB(k,1);break;
  case 'bbxoa':hoi('Xóa bộ "'+S.bb[k].name+'"? Công thức đã dùng bộ này không đổi.',null,function(){gui({t:'xbb',k:k})});break;
 }});
ve();
})();
