/* Kiểm tồn: Tồn đầu kỳ · Nhập hàng đầu ngày · Kiểm kho cuối ngày · Đối soát với báo cáo tồn POS · Cảnh báo · Nhật ký.
   Lưu trong nhật ký sự kiện (KHO_ghi/KHO_tai): pk (phiếu, mỗi lần lưu/sửa), xpk (xóa phiếu), pos (báo cáo POS), xpos (gỡ POS).
   Người sửa/xóa/lưu do máy chủ gắn (e.by), thời gian e.at. Danh mục lấy từ danhmuc.js (tools/tao_danhmuc.py). */
(function(){
var D=window.KK_DATA;if(!D)return;
var LOAI={tdk:'Tồn đầu kỳ',nhap:'Nhập hàng đầu ngày',kk:'Kiểm kho cuối ngày'},INT={CAI:1,CAY:1,TRAI:1,VIEN:1,MIENG:1,CUC:1,LY:1,LON:1};
var SUB=[['tdk','Tồn đầu kỳ'],['nhap','Nhập hàng'],['kk','Kiểm cuối ngày'],['ds','Đối soát'],['cb','Cảnh báo'],['nk','Nhật ký']];
var sub='kk',ED=null,fk={tt:'',g:'',q:''},tolPct=0.5,pm='auto';
try{tolPct=+localStorage.getItem('kk_tol')||0.5;pm=localStorage.getItem('kk_pm')||'auto'}catch(x){}
var CAT={},CUS={},DV=D.donvi;
D.items.concat(D.extra).forEach(function(r){CAT[r[0]]={c:r[0],n:r[1],u:r[2],g:r[5],k:r[4],subs:[]}});
D.qd.forEach(function(r){var it=CAT[r[0]];if(!it)return;var f=null,u;
 if(r[2]===it.u){u=r[1];f=r[3]}else if(r[1]===it.u){u=r[2];f=1/r[3]}if(f==null||!u)return;
 if(!it.subs.some(function(s){return s.u===u}))it.subs.push({u:u,f:f})});
Object.keys(CAT).forEach(function(c){CAT[c].subs.sort(function(a,b){return (a.f<1)===(b.f<1)?(a.f<1?b.f-a.f:a.f-b.f):(a.f<1?-1:1)})});
/* bảng giá nhập (bangianhap.js): đổi giá của đơn vị trong bảng về giá trên đơn vị chuẩn; mã nhiều dòng lấy dòng tạo sau cùng */
var BG={};(window.KK_GIANHAP||[]).forEach(function(r){var it=CAT[r[0]];if(!it)return;var p=null,s=null;
 if(r[1]===it.u)p=r[2];else{s=it.subs.filter(function(x){return x.u===r[1]})[0];if(s&&s.f)p=r[2]/s.f}
 if(p==null)return;if(!BG[r[0]]||r[3]>BG[r[0]].t)BG[r[0]]={p:p,t:r[3]}});
var GR=[];D.items.concat(D.extra).forEach(function(r){if(GR.indexOf(r[5])<0)GR.push(r[5])});
function item(c){return CAT[c]||CUS[c]||{c:c,n:c,u:'',g:'Sản phẩm thêm',subs:[]}}
function un(u){return DV[u]||u||''}
function fac(c,u){var it=item(c);if(u===it.u)return 1;var s=it.subs.filter(function(x){return x.u===u})[0];return s?s.f:1}
function cn(){return +$('cn').value}
function kho(i){return D.kho[i==null?cn():i]}
function r4(n){return Math.round(n*1e4)/1e4}
function fn(n,d){if(n==null||isNaN(n))return '–';d=d==null?4:d;var p=Math.pow(10,d);return (Math.round(n*p)/p).toLocaleString('vi-VN',{maximumFractionDigits:d})}
function nz(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase()}
function dmy(s){return s?s.split('-').reverse().join('/'):''}
function gio(e){var t=e.at?new Date(e.at):null;return t&&!isNaN(t)?t.toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):''}
function uid(){return 'PK'+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase()}
function pn(s){s=String(s==null?'':s).trim().replace(/\s/g,'');if(s==='')return null;
 var t=s.split('+').map(function(p){if(p.indexOf(',')>=0)p=p.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(p))p=p.replace(/\./g,'');return /^\d*\.?\d+$/.test(p)?Number(p):NaN});
 return t.some(isNaN)?NaN:r4(t.reduce(function(a,b){return a+b},0))}
function ps(n){return n==null?'':String(n).replace('.',',')}
function tong(l){if(l.a==null&&l.b==null)return null;return r4((l.a||0)+(l.b||0)*(l.ub?fac(l.c,l.ub):0))}
/* ---------- dựng dữ liệu từ nhật ký ---------- */
function build(){var docs={},pos={},lg=[];
 E.forEach(function(e){
  if(e.t==='pk'){var d=docs[e.k]||(docs[e.k]={k:e.k,loai:e.loai,cn:e.cn,hist:[],del:null});d.hist.push(e);d.cur=e;d.del=null;lg.push(e);
   (e.cs||[]).forEach(function(c){CUS[c[0]]={c:c[0],n:c[1],u:c[2],g:'Sản phẩm thêm',k:'NVL',subs:[],custom:1}})}
  else if(e.t==='xpk'){var d2=docs[e.k];if(d2){d2.hist.push(e);d2.del=e}lg.push(e)}
  else if(e.t==='pos'){pos[e.cn+'|'+e.day]=e;lg.push(e)}
  else if(e.t==='xpos'){var p=pos[e.cn+'|'+e.day];if(p&&p.id===e.ref)delete pos[e.cn+'|'+e.day];lg.push(e)}});
 var live=Object.keys(docs).map(function(k){return docs[k]}).filter(function(d){return !d.del});
 return {docs:docs,live:live,pos:pos,log:lg}}
function dsOf(loai,i){return build().live.filter(function(d){return d.loai===loai&&d.cn===i}).sort(function(a,b){return b.cur.day.localeCompare(a.cur.day)||String(b.cur.at).localeCompare(String(a.cur.at))})}
/* gộp theo kho + ngày: O tồn đầu kỳ mới nhất, N nhập mua từ đầu kỳ, K kiểm cuối ngày, P báo cáo POS */
function gop(i,d,skip){var B=build(),O={},N={},K={},od={};
 var sorted=function(l){return l.sort(function(a,b){return a.cur.day.localeCompare(b.cur.day)||String(a.cur.at).localeCompare(String(b.cur.at))})};
 sorted(B.live.filter(function(x){return x.loai==='tdk'&&x.cn===i&&x.cur.day<=d&&x.k!==skip})).forEach(function(x){x.cur.rows.forEach(function(r){O[r[0]]=r[1];od[r[0]]=x.cur.day})});
 B.live.filter(function(x){return x.loai==='nhap'&&x.cn===i&&x.cur.day<=d&&x.k!==skip}).forEach(function(x){x.cur.rows.forEach(function(r){if(od[r[0]]&&x.cur.day<od[r[0]])return;N[r[0]]=r4((N[r[0]]||0)+r[1])})});
 sorted(B.live.filter(function(x){return x.loai==='kk'&&x.cn===i&&x.cur.day===d&&x.k!==skip})).forEach(function(x){x.cur.rows.forEach(function(r){K[r[0]]=r[1]})});
 var p=B.pos[i+'|'+d];return {O:O,N:N,K:K,P:p?p.m||(p.m=toMap(p.rows)):null,pe:p}}
function toMap(rows){var m={};rows.forEach(function(r){m[r[0]]=r[1]});return m}
function pmode(P){if(!P)return 'tk';if(pm!=='auto')return pm;var v=Object.keys(P).map(function(c){return P[c]}),dg=v.filter(function(x){return x>0}).length;return dg<=v.length*0.1?'xb':'tk'}
function tol(can){return Math.max(0.001,Math.abs(can||0)*tolPct/100)}
function doiSoat(i,d){var G=gop(i,d),xb=pmode(G.P)==='xb',ks={};
 [G.O,G.N,G.K,G.P||{}].forEach(function(m){Object.keys(m).forEach(function(c){ks[c]=1})});
 var rows=Object.keys(ks).map(function(c){var o=G.O[c]==null?null:G.O[c],n=G.N[c]||0,p=G.P&&G.P[c]!=null?G.P[c]:null,k=G.K[c]==null?null:G.K[c],
  can=p==null?null:xb?(o==null?null:r4(o+n+p)):p,xuat=p==null?null:xb?r4(-p):(o==null?null:r4(o+n-p)),
  diff=k!=null&&can!=null?r4(k-can):null,xtt=k!=null&&o!=null?r4(o+n-k):null,tt,gh=[];
  if(k==null)tt=can!=null?'chua':'thieu';else if(can==null)tt='thieu';else tt=Math.abs(diff)<=tol(can)?'khop':'lech';
  if(o==null)gh.push('chưa có tồn đầu kỳ');if(G.P&&p==null)gh.push('không có trong báo cáo POS');
  if(xuat!=null&&xuat<-tol(p))gh.push('POS cao hơn tồn đầu kỳ + nhập');
  return {c:c,o:o,n:n,p:p,xuat:xuat,can:can,k:k,diff:diff,xtt:xtt,tt:tt,gh:gh}});
 var u={lech:0,chua:1,khop:2,thieu:3};rows.sort(function(a,b){return u[a.tt]-u[b.tt]||item(a.c).g.localeCompare(item(b.c).g,'vi')||item(a.c).n.localeCompare(item(b.c).n,'vi')});
 return {rows:rows,G:G,xb:xb}}
/* ---------- cảnh báo khi nhập ---------- */
function lichSu(loai,i,c,truoc,k){var v=[];build().live.forEach(function(d){if(d.loai!==loai||d.cn!==i||d.k===k||d.cur.day>=truoc)return;d.cur.rows.forEach(function(r){if(r[0]===c)v.push({t:r[1],g:r[5],day:d.cur.day})})});return v.sort(function(a,b){return a.day.localeCompare(b.day)})}
function canhBao(loai,l,x){var w=[],it=item(l.c),u=it.u,t=tong(l),fs=(it.subs||[]).map(function(y){return y.f<1?1/y.f:y.f}).concat([1000]);
 if(l.bad)w.push(['err','Chỉ được nhập số (không chữ, không số âm)']);
 if(t==null)return w;
 if((l.a!=null&&l.a<0)||(l.b!=null&&l.b<0))w.push(['err','Số âm không hợp lệ']);
 if(it.custom)w.push(['warn','Sản phẩm thêm ngoài danh mục chuẩn, kiểm tra mã trước khi nhập vào phần mềm']);
 if(l.b&&l.ub){var f=fac(l.c,l.ub);if(f<1&&l.b*f>=1)w.push(['warn','Phần lẻ '+fn(l.b)+' '+un(l.ub)+' đã đủ '+fn(l.b*f,2)+' '+un(u)+', hãy gộp vào ô chính (nghi sai đơn vị)'])}
 var lg=leGoi(l,it);if(lg)w.push(['warn',lg]);
 if(t>((u==='GR'||u==='ML')?300000:5000))w.push(['warn','Số rất lớn ('+fn(t)+' '+un(u)+'), kiểm tra lại đơn vị']);
 var hs=x.hist||[];if(hs.length&&t>0){var ref=hs[hs.length-1].t;if(ref>0){var r=t/ref;if(r>=5||r<=0.2){var kg=fs.some(function(f){return Math.abs(r/f-1)<0.12||Math.abs(r*f-1)<0.12});
  w.push(['warn',(kg?'Nghi nhầm đơn vị: ':'Chênh lớn so với lần trước: ')+fn(t)+' so với '+fn(ref)+' '+un(u)+' ('+dmy(hs[hs.length-1].day)+')'])}}}
 if(loai==='kk'&&x.O!=null){var mx=r4(x.O+(x.N||0));if(t>mx+tol(mx))w.push(['err','Nhiều hơn tồn đầu kỳ + nhập mua ('+fn(mx)+' '+un(u)+'), có thể sai số hoặc thiếu phiếu nhập'])}
 if(loai==='kk'&&x.can!=null&&Math.abs(t-x.can)>tol(x.can)&&x.can>0&&(t/x.can>=3||t/x.can<=1/3))w.push(['warn','Lệch rất nhiều so với số cần kiểm ('+fn(x.can)+' '+un(u)+')']);
 if(loai!=='kk'&&l.g!=null){if(l.g<0)w.push(['err','Đơn giá âm']);var gs=(x.hist||[]).filter(function(h){return h.g>0});
  if(l.g>0&&gs.length){var pg=gs[gs.length-1].g,rg=l.g/pg;if(rg>=3||rg<=1/3)w.push(['warn','Đơn giá lệch nhiều so với lần trước ('+fn(pg,0)+' đ), nghi sai đơn vị giá'])}}
 return w}
/* số lẻ ở đơn vị đếm (hộp, chai, khay, cái...): hướng dẫn đổi sang đơn vị nhỏ hơn và nhập số nguyên */
var MEAS={ML:1,GR:1,KG:1,L:1,LIT:1};
function leGoi(l,it){var q,u;if(l.b!=null&&l.ub){q=l.b;u=l.ub}else if(l.a!=null){q=l.a;u=it.u}else return null;
 if(MEAS[u]||Math.abs(q-Math.round(q))<1e-9)return null;
 var fu=fac(l.c,u),best=null,small=null;
 unitsOf(l.c).forEach(function(x){if(x.u===u||!(x.f<fu*(1-1e-9)))return;var v=q*fu/x.f;if(!small||x.f<small.x.f)small={x:x,v:v};if(v>=0.999&&(!best||x.f>best.x.f))best={x:x,v:v}});
 var b=best||small;
 if(!b)return 'Đang là số lẻ '+fn(q)+' '+un(u)+', nhưng '+un(u)+' đếm theo số nguyên. Hãy nhập '+(Math.floor(q)>0?Math.floor(q)+' hoặc '+Math.ceil(q):'1')+' vào ô số lượng.';
 var n=Math.round(b.v),ex=Math.abs(b.v-n)<=0.05;
 return 'Đang là số lẻ '+fn(q)+' '+un(u)+'. Hãy đổi ô đơn vị (bên phải ô số lượng) từ "'+un(u)+'" sang "'+un(b.x.u)+'" rồi nhập '+fn(n)+(ex?'':' (làm tròn, số thực là khoảng '+fn(b.v,2)+')')+'.'}
function ctxOf(loai,i,day,c,k,G){G=G||gop(i,day,k);var can=null;if(loai==='kk'&&G.P&&G.P[c]!=null){var xb=pmode(G.P)==='xb';can=xb?(G.O[c]==null?null:r4(G.O[c]+(G.N[c]||0)+G.P[c])):G.P[c]}
 return {hist:lichSu(loai,i,c,day,k),O:loai==='kk'&&G.O[c]!=null?G.O[c]:null,N:G.N[c]||0,can:can}}
function canhBaoDoc(d){var G=gop(d.cn,d.cur.day,d.k),out=[];
 d.cur.rows.forEach(function(r){var l={c:r[0],a:r[2],b:r[3],ub:r[4],g:r[5]};if(l.a==null&&l.b==null)l.a=r[1];
  canhBao(d.loai,l,ctxOf(d.loai,d.cn,d.cur.day,r[0],d.k,G)).forEach(function(w){out.push({c:r[0],lv:w[0],m:w[1],d:d})})});return out}
/* ---------- tiện ích giao diện ---------- */
function dlg(h){var d=document.createElement('dialog');d.className='kd';d.innerHTML=h;d.addEventListener('close',function(){d.remove()});document.body.appendChild(d);d.showModal();return d}
function bao(t){hoi(t,null,function(){})}
function luu(L,cb){L=[].concat(L);var j=0;(function tiep(){var e=L[j++];if(!e){if(cb)cb();return ve()}
 e.id=Date.now()+'-'+Math.random().toString(36).slice(2,6);e.at=new Date().toISOString();e.day=e.day||$('ngay').value;
 google.script.run.withSuccessHandler(function(r){E=r;tiep()}).withFailureHandler(function(x){ve();loi(x)}).KHO_ghi(code,e)})()}
function loadX(cb){window.thLoadX(cb,function(){bao('Không tải được thư viện Excel, kiểm tra mạng')})}
function ymd(d){return d.replace(/-/g,'')}
function save(wb,name){window.thWriteXlsx(wb,name)}
function qs(d,s){return d.querySelector(s)}
/* ---------- trang chính ---------- */
function khoBar(){return '<div class="kb2">'+D.kho.map(function(k){return '<button data-kk="kho" data-k="'+k.cn+'" class="'+(k.cn===cn()?'on':'')+'">'+esc(k.ten)+'<small>Mã kho: '+k.ma+'</small></button>'}).join('')+'</div>'}
function trang(){var h='<div class="kk">';
 if(!ED)h+=khoBar()+'<div class="sg">'+SUB.map(function(x){return '<button data-kk="sub" data-k="'+x[0]+'" class="'+(sub===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div>';
 try{h+=ED?vEd():sub==='ds'?vDs():sub==='cb'?vCb():sub==='nk'?vNk():vList(sub)}catch(x){h+='<div class="cd">Lỗi hiển thị: '+esc(x.message)+'</div>';console.error(x)}
 $('m').innerHTML=h+'</div>';if(ED)loc2()}
var HINT={tdk:'Nhập số tồn của từng mã vào đầu kỳ. Số mới nhất của mỗi mã được dùng để đối soát và xuất Excel.',nhap:'Ghi hàng mua về đầu ngày. Có thể xuất ra Excel để nhập vào phần mềm bán hàng.',kk:'Đếm hàng thực tế cuối ngày. Hệ thống đối chiếu với tồn đầu kỳ + nhập mua - xuất bán.'};
function vList(l){var i=cn(),L=dsOf(l,i),h='<div class="cd"><div class="kr2"><div><b>'+LOAI[l]+'</b><small>Kho: '+esc(kho().ten)+' · Mã kho: '+kho().ma+'</small></div><div class="ka"><button class="pri" data-kk="moi">+ Phiếu mới</button><button data-kk="xuat">Xuất gộp nhiều phiếu</button></div></div><p class="hint">'+HINT[l]+'</p></div>';
 if(!L.length)return h+'<div class="cd kv">Chưa có phiếu nào cho kho này.</div>';
 return h+L.map(function(d){var w=canhBaoDoc(d).filter(function(x){return x.lv!=='info'}),e=d.cur,first=d.hist[0];
  return '<div class="cd" data-doc="'+d.k+'"><div class="kr2"><div><b>'+dmy(e.day)+' · '+e.rows.length+' mã</b>'+(e.note?'<small>Ghi chú: '+esc(e.note)+'</small>':'')+'<small>Lưu bởi '+esc(first.by||'?')+' lúc '+gio(first)+(d.hist.length>1?' · sửa gần nhất bởi '+esc(e.by||'?')+' lúc '+gio(e):'')+'</small></div>'+(w.length?'<span class="pill wn">⚠ '+w.length+'</span>':'<span class="pill ok">✓</span>')+'</div>'+
  '<div class="ka"><button data-kk="xem" data-k="'+d.k+'">Xem</button><button data-kk="xphieu" data-k="'+d.k+'">Xuất Excel</button><button data-kk="sua" data-k="'+d.k+'">Sửa</button><button data-kk="nkp" data-k="'+d.k+'">Nhật ký</button><button class="del" data-kk="xoa" data-k="'+d.k+'">Xóa</button></div><div class="kx" hidden></div></div>'}).join('')}
