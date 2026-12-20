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
function xemDoc(d,box){box.hidden=!box.hidden;if(box.hidden)return;
 box.innerHTML='<div class="kts"><table><tr><th>Hàng</th><th>Số lượng</th><th>Chi tiết nhập</th>'+(d.loai!=='kk'?'<th>Đơn giá</th><th>Thành tiền</th>':'')+'</tr>'+d.cur.rows.map(function(r){var it=item(r[0]);return '<tr><td><b>'+esc(it.n)+'</b><small>'+esc(it.g)+'</small></td><td>'+(r[2]==null&&r[3]?fn(r[3])+' '+un(r[4])+'<small>≈ '+fn(r[1])+' '+un(it.u)+'</small>':fn(r[1])+' '+un(it.u))+'</td><td>'+(r[3]&&r[2]!=null?fn(r[2]||0)+' '+un(it.u)+' + '+fn(r[3])+' '+un(r[4]):'')+'</td>'+(d.loai!=='kk'?(function(){var g=gOf(r);return '<td>'+(g!=null?fn(g,2)+' đ/'+un(it.u)+(r[5]==null?'<small>theo bảng giá</small>':''):'')+'</td><td>'+(g!=null?fn(r[1]*g,0)+' đ':'')+'</td>'})():'')+'</tr>'}).join('')+(d.loai!=='kk'?(function(){var t=0;d.cur.rows.forEach(function(r){var g=gOf(r);if(g!=null)t+=r[1]*g});return '<tr><td colspan="4"><b>Tổng tiền</b></td><td><b>'+fn(t,0)+' đ</b></td></tr>'})():'')+'</table></div>'}
/* ---------- soạn phiếu ---------- */
function allItems(){var a=D.items.concat(D.extra).map(function(r){return r[0]});(ED.cs||[]).forEach(function(c){if(a.indexOf(c[0])<0)a.push(c[0])});return a}
function newRow(c){var it=item(c);return {c:c,a:null,b:null,ub:it.subs.length?it.subs[0].u:'',g:null,gt:null,gs:null,gm:0,sel:0,bad:{}}}
/* Đơn giá: gt = số hiển thị theo đơn vị đang chọn; gs = giá trên đơn vị chuẩn (đã gõ tay, gm=1); gm=0 thì tự lấy từ bảng giá nhập.
   Lưu và xuất Excel luôn dùng giá trên đơn vị chuẩn (gStd). */
function r2(n){return Math.round(n*100)/100}
function gStd(c,r){if(!r.gm&&BG[c])return BG[c].p;return r.gs==null?null:r.gs}
function autoG(c,r){return BG[c]?r2(BG[c].p*fac(c,curU(c,r)||item(c).u)):null}
function syncG(c,r){if(!r.gm&&BG[c])r.gt=(r.a!=null||r.b!=null)?autoG(c,r):null}
function gOf(r){return r[5]!=null?r[5]:(BG[r[0]]?BG[r[0]].p:null)}
function unitsOf(c){var it=item(c);return [{u:it.u,f:1}].concat(it.subs)}
function curU(c,r){var it=item(c),L=unitsOf(c),has=function(u){return L.some(function(x){return x.u===u})};
 if(r.u&&has(r.u))return r.u;if(r.a==null&&r.b!=null&&r.ub&&has(r.ub))return r.ub;if(r.a!=null||r.b!=null)return it.u;
 var m=window.DV&&window.DV.mode?window.DV.mode():'le',p=null;try{p=window.DV&&window.DV.pick?window.DV.pick(c,m):null}catch(x){}return p&&has(p.u)?p.u:it.u}
function qOf(r){return r.a!=null?r.a:r.b}
function setQ(c,r,q){var u=curU(c,r),it=item(c);r.u=u;if(q==null){r.a=null;r.b=null;return}if(u===it.u){r.a=q;r.b=null}else{r.a=null;r.b=q;r.ub=u}}
function openEd(loai,d){var i=cn(),day=d?d.cur.day:$('ngay').value;ED={loai:loai,cn:i,day:day,k:d?d.k:uid(),k0:d?d.k:null,note:d?d.cur.note||'':'',rows:{},cs:d&&d.cur.cs?d.cur.cs.map(function(x){return x.slice()}):[],sel:false,q:'',g:'',G:null};
 ED.cs.forEach(function(c){CUS[c[0]]={c:c[0],n:c[1],u:c[2],g:'Sản phẩm thêm',k:'NVL',subs:[],custom:1}});
 if(d)d.cur.rows.forEach(function(r){var l=newRow(r[0]);l.a=r[2]!=null?r[2]:r[1];l.b=r[3]||null;if(r[4])l.ub=r[4];l.g=r[5]!=null?r[5]:null;if(r[2]==null&&r[3]){l.a=null;l.b=r[3];l.u=r[4]}else if(l.a!=null&&l.b!=null){l.a=r[1];l.b=null}l.gs=l.g;l.gm=(l.g!=null&&(!BG[r[0]]||Math.abs(l.g-BG[r[0]].p)>1e-6*Math.max(1,BG[r[0]].p)))?1:0;l.gt=l.gm?r4(l.g*fac(r[0],curU(r[0],l))):null;ED.rows[r[0]]=l});
 ED.G=gop(i,day,ED.k0);sub=loai;trang();window.scrollTo(0,0)}
function R(c){return ED.rows[c]||(ED.rows[c]=newRow(c))}
function lineOf(c){var r=ED.rows[c];return r?{c:c,a:r.a,b:r.b,ub:r.ub,g:gStd(c,r),bad:Object.keys(r.bad).length>0}:{c:c}}
function warnsOf(c){var G=ED.G;return canhBao(ED.loai,lineOf(c),ctxOf(ED.loai,ED.cn,ED.day,c,ED.k0,G))}
function rowHtml(c){var it=item(c),r=ED.rows[c]||{},G=ED.G,ag=(syncG(c,r),autoG(c,r)),ex0=ED.loai==='kk'?'':'',ex=ED.loai==='kk'?'<small class="khn">'+(G.O[c]!=null?'Tồn đầu kỳ '+fn(G.O[c])+(G.N[c]?' + nhập '+fn(G.N[c]):''):'Chưa có tồn đầu kỳ')+(G.P&&G.P[c]!=null?' · POS '+fn(G.P[c]):'')+'</small>':'';
 var subSel=it.subs.length?'<select data-f="ub" aria-label="Đơn vị phụ">'+it.subs.map(function(s){return '<option value="'+s.u+'"'+(s.u===r.ub?' selected':'')+'>'+un(s.u)+'</option>'}).join('')+'</select>':'';
 return '<div class="kr" data-r="'+esc(c)+'" data-g="'+esc(it.g)+'" data-s="'+esc(nz(it.n+' '+c))+'">'+(ED.sel?'<label class="kcb"><input type="checkbox" data-f="sel"'+(r.sel?' checked':'')+'></label>':'')+
  '<div class="kn"><b>'+esc(it.n)+'</b><small>Đơn vị chuẩn: '+un(it.u)+(it.custom?' · sản phẩm thêm':'')+'</small>'+ex+'<small class="keq"></small>'+(ED.loai!=='kk'?'<small class="ktt"></small>':'')+'</div>'+
  '<div class="kqi kq"><input data-f="a" inputmode="decimal" autocomplete="off" placeholder="0" value="'+ps(qOf(r))+'" aria-label="Số lượng"><select data-f="u" aria-label="Đơn vị">'+unitsOf(c).map(function(x){return '<option value="'+esc(x.u)+'"'+(x.u===curU(c,r)?' selected':'')+'>'+un(x.u)+'</option>'}).join('')+'</select></div>'+
  (ED.loai!=='kk'?'<div class="kqi kgi"><input data-f="g" inputmode="decimal" autocomplete="off" placeholder="'+(ag!=null?ps(ag):'giá')+'" value="'+ps(r.gt)+'" aria-label="Đơn giá"><span class="ku">đ/'+un(curU(c,r))+'</span></div>':'')+
  '<button type="button" class="kdx" data-kk="xdong" aria-label="Xóa dòng" title="Xóa số của dòng này">✕</button><div class="kw"></div></div>'}
function vEd(){var e=ED,h='<div class="cd"><h3>'+(e.k0?'Sửa phiếu ':'Phiếu ')+LOAI[e.loai]+' · '+esc(kho(e.cn).ten)+'</h3><div class="ck2"><label>Ngày<input type="date" id="kdy" value="'+e.day+'"></label><label>Ghi chú<input id="knote" value="'+esc(e.note)+'" placeholder="Không bắt buộc"></label></div></div>';
 h+=(window.DV&&window.DV.toggle?window.DV.toggle():'')+'<div class="ksx"><div class="kpr"><span id="kpg"></span></div><input type="search" class="ks2" id="kq" placeholder="Tìm tên hàng (gõ không dấu cũng được)" value="'+esc(e.q)+'" autocomplete="off"><div class="kchp" id="kch"></div><div class="ksb" id="ksb"></div></div>';
 h+='<div id="kl">'+allItems().map(rowHtml).join('')+'</div><div class="kv" id="kvn" hidden>Không có hàng nào khớp.</div>';
 h+='<div class="kbar"><button data-kk="huyed">Hủy</button><button class="pri" data-kk="luued">Lưu phiếu</button></div>';return h}
function loc2(){var e=ED,q=nz(e.q),n=0,tot=0,cnt={},fill={},w=0,mon=0;
 allItems().forEach(function(c){var it=item(c),r=e.rows[c],has=r&&(r.a!=null||r.b!=null),ok=(!q||nz(it.n+' '+c).indexOf(q)>=0)&&(q||!e.g||it.g===e.g);
  cnt[it.g]=(cnt[it.g]||0)+1;if(has){fill[it.g]=(fill[it.g]||0)+1;n++;var l0=lineOf(c),t0=tong(l0);if(e.loai!=='kk'&&l0.g!=null&&t0!=null)mon+=t0*l0.g}tot++;
  var row=document.querySelector('.kr[data-r="'+(window.CSS&&CSS.escape?CSS.escape(c):c)+'"]');if(row){row.hidden=!ok;if(ok)w++;var ws=warnsOf(c);row.classList.toggle('pk',ws.length>0);row.classList.toggle('has',!!has);var eq=row.querySelector('.keq');if(eq){var tt=has?tong(lineOf(c)):null;eq.textContent=(tt!=null&&curU(c,r)!==it.u)?'≈ '+fn(tt)+' '+un(it.u):''}var rr=r||{},ku=row.querySelector('.ku'),gi=row.querySelector('[data-f=g]');syncG(c,rr);if(ku)ku.textContent='đ/'+un(curU(c,rr));if(gi){var ag=autoG(c,rr);gi.placeholder=ag!=null?ps(ag):'giá';if(!rr.gm&&document.activeElement!==gi)gi.value=ps(rr.gt)}var tk=row.querySelector('.ktt');if(tk){var lg=has?lineOf(c):null,tq=lg?tong(lg):null;tk.textContent=(lg&&lg.g!=null&&tq!=null)?(rr.gm?'':'Giá theo bảng giá nhập · ')+'Thành tiền '+fn(tq*lg.g,0)+' đ':''}var x=row.querySelector('.kw');x.innerHTML=ws.map(function(y){return '<span class="'+(y[0]==='err'?'er':'wn')+'">⚠ '+esc(y[1])+'</span>'}).join('')}});
 $('kvn').hidden=w>0;var pg=$('kpg');pg.innerHTML='<b>'+n+'</b> / '+tot+' mã đã nhập'+(e.loai!=='kk'&&mon?' · Tổng tiền <b>'+fn(mon,0)+'</b> đ':'');pg.parentNode.style.setProperty('--p2',(tot?n/tot*100:0)+'%');
 $('kch').innerHTML='<button data-kk="gr" data-k="" class="'+(!e.g?'on':'')+'">Tất cả<i>'+n+'/'+tot+'</i></button>'+Object.keys(cnt).sort(function(a,b){return GR.indexOf(a)-GR.indexOf(b)}).map(function(g){return '<button data-kk="gr" data-k="'+esc(g)+'" class="'+(e.g===g?'on':'')+'">'+esc(g)+'<i>'+(fill[g]||0)+'/'+cnt[g]+'</i></button>'}).join('');
 var ns=Object.keys(e.rows).filter(function(c){return e.rows[c].sel}).length;
 $('ksb').innerHTML='<button data-kk="them">+ Thêm sản phẩm</button><button data-kk="selmode" class="'+(e.sel?'on':'')+'">'+(e.sel?'Thoát chọn nhiều':'Chọn nhiều')+'</button>'+(e.sel?'<button data-kk="selall">Chọn nhóm đang xem</button><button data-kk="seln">Bỏ chọn</button><span>Đã chọn '+ns+'</span><button data-kk="bsua"'+(ns?'':' disabled')+'>Sửa số chung</button><button class="del" data-kk="bxoa"'+(ns?'':' disabled')+'>Xóa dòng chọn</button>':'')}
function onInput(t){var row=t.closest('.kr');if(!row)return;var c=row.dataset.r,f=t.dataset.f,r=R(c);
 if(f==='sel'){r.sel=t.checked?1:0;return loc2()}
 if(f==='u'){var gs0=gStd(c,r);r.u=t.value;setQ(c,r,qOf(r));if(r.gm&&r.gs!=null){r.gt=r4(r.gs*fac(c,r.u));var gi2=row.querySelector('[data-f=g]');if(gi2)gi2.value=ps(r.gt)}return loc2()}
 var v=pn(t.value);if(isNaN(v)){r.bad[f]=1;v=null}else delete r.bad[f];if(f==='a')setQ(c,r,v);else if(f==='g'){r.u=curU(c,r);r.gt=v;if(v==null){r.gm=0;r.gs=null}else{r.gm=1;r.gs=Math.round(v/(fac(c,r.u)||1)*1e6)/1e6}}else r[f]=v;loc2()}
function visibleCodes(){return [].slice.call(document.querySelectorAll('.kr')).filter(function(r){return !r.hidden}).map(function(r){return r.dataset.r})}
function checkSave(){var e=ED,rows=[],errs=0,warns=0;
 allItems().forEach(function(c){var r=e.rows[c];if(!r||(r.a==null&&r.b==null&&!Object.keys(r.bad).length))return;
  var ws=warnsOf(c);ws.forEach(function(w){w[0]==='err'?errs++:warns++});var t=tong(lineOf(c));if(t==null)return;rows.push([c,t,r.a,r.b||null,r.b?r.ub:null,gStd(c,r)]) });
 return {rows:rows,errs:errs,warns:warns}}
function luuEd(){var e=ED,s=checkSave();if(!s.rows.length)return bao('Chưa nhập số nào. Nhập ít nhất một mã trước khi lưu.');
 if(s.errs)return bao('Có '+s.errs+' lỗi (hàng đang nền hồng, chữ đỏ). Sửa rồi lưu lại.');
 var go=function(){var prev=e.k0&&build().docs[e.k0]?build().docs[e.k0].cur:null,chg=[];
  if(prev){var pm2={};prev.rows.forEach(function(r){pm2[r[0]]=r});var nm={};s.rows.forEach(function(r){nm[r[0]]=r;var p=pm2[r[0]];if(!p)chg.push('+ '+item(r[0]).n+' '+fn(r[1])+' '+un(item(r[0]).u));else if(Math.abs(p[1]-r[1])>1e-9||p[5]!==r[5])chg.push('~ '+item(r[0]).n+' '+fn(p[1])+' → '+fn(r[1])+' '+un(item(r[0]).u))});
   prev.rows.forEach(function(r){if(!nm[r[0]])chg.push('- '+item(r[0]).n+' (bỏ dòng '+fn(r[1])+')')});if(prev.day!==e.day)chg.push('Đổi ngày '+dmy(prev.day)+' → '+dmy(e.day));if((prev.note||'')!==e.note)chg.push('Đổi ghi chú')}
  var used=s.rows.map(function(r){return r[0]});
  luu({t:'pk',k:e.k,loai:e.loai,cn:e.cn,day:e.day,note:e.note,rows:s.rows,cs:e.cs.filter(function(c){return used.indexOf(c[0])>=0}),op:prev?'sua':'moi',chg:chg},function(){ED=null})};
 if(s.warns)hoi('Có '+s.warns+' cảnh báo (nghi sai số hoặc đơn vị). Vẫn lưu phiếu?',null,go);else go()}
function themSP(){var d=dlg('<form method="dialog"><h3>Thêm sản phẩm ngoài danh mục</h3><label>Tên sản phẩm<input id="tn" autocomplete="off"></label><label>Đơn vị chuẩn<select id="tu">'+['CAI','CHAI','HOP','THUNG','BICH','KG','GR','ML','L','CAY','TRAI','LY','KHAY','VIEN','PHAN'].map(function(u){return '<option value="'+u+'">'+un(u)+'</option>'}).join('')+'</select></label><p class="hint">Sản phẩm thêm chỉ lưu trong phiếu này, chưa có mã trên phần mềm bán hàng nên sẽ có cảnh báo.</p><div class="kft"><button value="">Hủy</button><button value="ok" class="pri">Thêm</button></div></form>');
 d.addEventListener('close',function(){if(d.returnValue!=='ok')return;var n=qs(d,'#tn').value.trim();if(!n)return;var c='TMP'+Date.now().toString(36).toUpperCase(),u=qs(d,'#tu').value;ED.cs.push([c,n,u]);CUS[c]={c:c,n:n,u:u,g:'Sản phẩm thêm',k:'NVL',subs:[],custom:1};ED.g='Sản phẩm thêm';ED.q='';trang();var r=document.querySelector('.kr[data-r="'+c+'"] input[data-f=a]');if(r)r.focus()})}
function suaNhieu(){var d=dlg('<form method="dialog"><h3>Sửa số chung cho các dòng đã chọn</h3><label>Số lượng (đơn vị chuẩn)<input id="bv" inputmode="decimal" autocomplete="off"></label><p class="hint">Để trống để xóa số của các dòng đã chọn.</p><div class="kft"><button value="">Hủy</button><button value="ok" class="pri">Áp dụng</button></div></form>');
 d.addEventListener('close',function(){if(d.returnValue!=='ok')return;var v=pn(qs(d,'#bv').value);if(isNaN(v))return bao('Số không hợp lệ');Object.keys(ED.rows).forEach(function(c){var r=ED.rows[c];if(r.sel){r.a=v;r.b=null;r.bad={}}});trang()})}
/* nhật ký của một phiếu hoặc toàn kho */
function mota(e){var n=e.t==='pk'?(e.op==='sua'?'Sửa phiếu':'Lưu phiếu')+' '+LOAI[e.loai]+' ('+e.rows.length+' mã)':e.t==='xpk'?'Xóa phiếu '+(LOAI[e.loai]||'')+(e.n?' ('+e.n+' mã)':''):e.t==='pos'?'Nạp báo cáo POS "'+esc(e.name||'')+'" ('+e.rows.length+' mã)':'Gỡ báo cáo POS';return n}
function nkHtml(L){return L.map(function(e){return '<div class="nk"><b>'+mota(e)+'</b><small>'+esc(e.by||'?')+' · '+gio(e)+' · ngày '+dmy(e.day)+'</small>'+(e.chg&&e.chg.length?'<ul>'+e.chg.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>':'')+'</div>'}).join('')||'<p class="hint">Chưa có.</p>'}
function nkPhieu(k){var d=build().docs[k];if(!d)return;dlg('<h3>Nhật ký phiếu '+LOAI[d.loai]+' '+dmy(d.cur.day)+'</h3><div class="knk">'+nkHtml(d.hist.slice().reverse())+'</div><div class="kft"><form method="dialog"><button class="pri">Đóng</button></form></div>')}
function vNk(){var i=cn(),B=build(),L=B.log.filter(function(e){return e.cn===i}).slice().reverse().slice(0,200);return '<div class="cd"><b>Nhật ký thao tác · '+esc(kho().ten)+'</b><p class="hint">Ai lưu, sửa, xóa phiếu và nạp báo cáo POS, lúc nào (200 thao tác gần nhất).</p>'+nkHtml(L)+'</div>'}
/* ---------- đối soát ---------- */
var TT={khop:['Khớp','ok'],lech:['Không khớp','er'],chua:['Chưa kiểm','mu'],thieu:['Thiếu dữ liệu','wn']};
function vDs(){var i=cn(),d=$('ngay').value,S2=doiSoat(i,d),c={khop:0,lech:0,chua:0,thieu:0};S2.rows.forEach(function(r){c[r.tt]++});
 var pe=S2.G.pe,h='<div class="cd"><div class="kr2"><div><b>Đối soát tồn kho · '+dmy(d)+'</b><small>Kho: '+esc(kho().ten)+'</small></div><div class="ka"><button class="pri" data-kk="pos">Nạp báo cáo POS</button>'+(pe?'<button class="del" data-kk="gopos">Gỡ POS</button>':'')+'<button data-kk="xds"'+(S2.rows.length?'':' disabled')+'>Xuất đối soát</button></div></div>'+
  '<p class="hint">Cần kiểm = tồn đầu kỳ + nhập mua - xuất bán. Xuất bán thực tế = tồn đầu kỳ + nhập mua - kiểm cuối ngày.</p>'+
  (pe?'<p class="hint">Báo cáo POS: '+esc(pe.name||'')+' · nạp bởi '+esc(pe.by||'?')+' lúc '+gio(pe)+' · '+pe.rows.length+' mã · kiểu '+(S2.xb?'chỉ có số âm do bán (xuất bán = -tồn POS)':'đã gồm tồn đầu kỳ + nhập mua')+'</p>':'<p class="hint kwr">Chưa nạp báo cáo tồn kho POS của ngày này. Bấm "Nạp báo cáo POS" và chọn file BAO_CAO_TON_KHO_HIEN_TAI.</p>')+
  '<div class="ck2"><label>Kiểu báo cáo POS<select id="kpm"><option value="auto"'+(pm==='auto'?' selected':'')+'>Tự nhận</option><option value="xb"'+(pm==='xb'?' selected':'')+'>Chỉ số âm do bán</option><option value="tk"'+(pm==='tk'?' selected':'')+'>Đã gồm tồn đầu kỳ + nhập</option></select></label><label>Sai số cho phép<select id="ktl">'+[0,0.5,1,2,5].map(function(t){return '<option value="'+t+'"'+(t===tolPct?' selected':'')+'>'+t+'%</option>'}).join('')+'</select></label></div></div>';
 h+='<div class="kst2">'+Object.keys(TT).map(function(k){return '<button data-kk="ftt" data-k="'+k+'" class="cd2 '+TT[k][1]+(fk.tt===k?' on':'')+'"><b>'+c[k]+'</b>'+TT[k][0]+'</button>'}).join('')+'</div>';
 h+='<div class="ck2" style="margin:8px 0"><select id="kfg"><option value="">Tất cả nhóm mã</option>'+GR.map(function(g){return '<option'+(fk.g===g?' selected':'')+'>'+esc(g)+'</option>'}).join('')+'</select><input type="search" id="kfq" placeholder="Tìm hàng" value="'+esc(fk.q)+'" autocomplete="off"></div>';
 var q=nz(fk.q),L=S2.rows.filter(function(r){return (!fk.tt||r.tt===fk.tt)&&(!fk.g||item(r.c).g===fk.g)&&(!q||nz(item(r.c).n+' '+r.c).indexOf(q)>=0)});
 if(!S2.rows.length)return h+'<div class="cd kv">Chưa có dữ liệu. Nhập tồn đầu kỳ, nhập mua, kiểm cuối ngày hoặc nạp báo cáo POS.</div>';
 return h+'<div class="kts"><table class="kds"><tr><th>Hàng</th><th>Tồn đầu kỳ</th><th>Nhập mua</th><th>Xuất bán (POS)</th><th>Cần kiểm</th><th>Kiểm thực tế</th><th>Chênh lệch</th><th>Xuất bán thực tế</th><th>Kết quả</th></tr>'+L.map(function(r){var it=item(r.c),u=un(it.u);
  return '<tr class="t-'+r.tt+'"><td><b>'+esc(it.n)+'</b><small>'+u+' · '+esc(it.g)+(r.gh.length?' · '+esc(r.gh.join('; ')):'')+'</small></td><td>'+fn(r.o)+'</td><td>'+fn(r.n)+'</td><td>'+fn(r.xuat)+'</td><td>'+fn(r.can)+'</td><td>'+fn(r.k)+'</td><td class="'+(r.diff?'neg':'')+'">'+(r.diff>0?'+':'')+fn(r.diff)+'</td><td>'+fn(r.xtt)+'</td><td><span class="pill '+TT[r.tt][1]+'">'+TT[r.tt][0]+'</span></td></tr>'}).join('')+'</table></div>'}
function vCb(){var i=cn(),L=[];dsOf('tdk',i).concat(dsOf('nhap',i),dsOf('kk',i)).forEach(function(d){canhBaoDoc(d).forEach(function(w){L.push(w)})});
 var S2=doiSoat(i,$('ngay').value),lech=S2.rows.filter(function(r){return r.tt==='lech'}).length,h='<div class="cd"><b>Cảnh báo · '+esc(kho().ten)+'</b><p class="hint">Gồm các số nghi sai trong phiếu đã lưu và các mã không khớp khi đối soát ngày đang chọn.</p></div>';
 if(lech)h+='<div class="cd cw"><b>'+lech+' mã không khớp khi đối soát ngày '+dmy($('ngay').value)+'</b><div class="ka"><button data-kk="sub" data-k="ds">Xem đối soát</button></div></div>';
 if(!L.length&&!lech)return h+'<div class="cd kv">Không có cảnh báo nào. ✓</div>';
 return h+L.map(function(w){var it=item(w.c);return '<div class="cd cw '+(w.lv==='err'?'ce':'')+'"><b>'+esc(it.n)+'</b><small>'+LOAI[w.d.loai]+' ngày '+dmy(w.d.cur.day)+' · lưu bởi '+esc(w.d.cur.by||'?')+' lúc '+gio(w.d.cur)+'</small><span class="'+(w.lv==='err'?'er':'wn')+'">⚠ '+esc(w.m)+'</span><div class="ka"><button data-kk="sua" data-k="'+w.d.k+'">Sửa phiếu</button></div></div>'}).join('')}
/* ---------- nạp báo cáo POS ---------- */
function napPos(){var d=dlg('<h3>Nạp báo cáo tồn kho POS</h3><p class="hint">Chọn file BAO_CAO_TON_KHO_HIEN_TAI (.xlsx). Hệ thống nhận sheet theo mã kho và gắn vào ngày '+dmy($('ngay').value)+'.</p><input type="file" id="pf" accept=".xlsx,.xls"><div class="kft"><form method="dialog"><button>Đóng</button></form></div>');
 qs(d,'#pf').addEventListener('change',function(ev){var f=ev.target.files[0];if(!f)return;loadX(function(){f.arrayBuffer().then(function(buf){var wb=XLSX.read(buf),out=[];
  wb.SheetNames.forEach(function(sn){var k=D.kho.filter(function(x){return sn.indexOf(x.ma)===0})[0];if(!k)return;
   var rows=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:null}),m=[];rows.forEach(function(r){if(r[0]&&typeof r[6]==='number'&&String(r[0]).length>1)m.push([String(r[0]),r4(r[6])])});if(m.length)out.push({k:k,rows:m})});
  if(!out.length){d.close();return bao('Không thấy sheet nào có mã kho '+D.kho.map(function(k){return k.ma}).join(' hoặc ')+'. Kiểm tra lại file.')}
  d.close();hoi('Nạp báo cáo POS ngày '+dmy($('ngay').value)+': '+out.map(function(o){return o.k.ten+' ('+o.rows.length+' mã)'}).join(' và ')+'. Đồng ý?',null,function(){luu(out.map(function(o){return {t:'pos',cn:o.k.cn,day:$('ngay').value,rows:o.rows,name:f.name}}))})})})})}
/* ---------- xuất Excel ---------- */
function xuatDlg(l){var d=dlg('<h3>Xuất Excel · '+LOAI[l]+'</h3><label>Chọn mã kho<select id="xk">'+D.kho.map(function(k){return '<option value="'+k.cn+'"'+(k.cn===cn()?' selected':'')+'>'+k.ma+' · '+esc(k.ten)+'</option>'}).join('')+'</select></label>'+(l==='nhap'?'<label>Phạm vi<select id="xp"><option value="day">Chỉ ngày đang chọn ('+dmy($('ngay').value)+')</option><option value="all">Tất cả các ngày</option></select></label>':'')+'<div id="xi" class="hint"></div><div class="kft"><form method="dialog"><button>Hủy</button></form><button class="pri" id="xg">Tải file Excel</button></div>');
 function rows(){var i=+qs(d,'#xk').value,all=l==='nhap'&&qs(d,'#xp').value==='all',m={},ord=[],day=$('ngay').value;
  if(l==='tdk'){var G=gop(i,'9999-12-31');Object.keys(G.O).forEach(function(c){m[c]={q:G.O[c],g:null};ord.push(c)});build().live.filter(function(x){return x.loai==='tdk'&&x.cn===i}).sort(function(a,b){return a.cur.day.localeCompare(b.cur.day)}).forEach(function(x){x.cur.rows.forEach(function(r){if(m[r[0]]&&r[5]!=null)m[r[0]].g=r[5]})})}
  else build().live.filter(function(x){return x.loai==='nhap'&&x.cn===i&&(all||x.cur.day===day)}).forEach(function(x){x.cur.rows.forEach(function(r){var k=r[0]+'|'+(gOf(r)||0);if(!m[k]){m[k]={c:r[0],q:0,g:gOf(r)};ord.push(k)}m[k].q=r4(m[k].q+r[1])})});
  return {i:i,r:ord.map(function(k){var o=m[k];o.c=o.c||k;if(o.g==null&&BG[o.c])o.g=BG[o.c].p;return o})}}
 function info(){var x=rows();qs(d,'#xi').textContent='Số mã hàng: '+x.r.length+(x.r.length?'':' (chưa có dữ liệu: sẽ tải file mẫu trống để điền)')}
 d.addEventListener('change',info);info();
 qs(d,'#xg').addEventListener('click',function(){var x=rows();loadX(function(){var wb=XLSX.utils.book_new(),ma=D.kho[x.i].ma,dy=ymd($('ngay').value),A,mau,name;
  if(l==='tdk'){A=[['Mã hàng hóa(*)','Tên hàng hoá','Mã đơn vị tính(*)','Số lượng','Giá']].concat(x.r.map(function(o){var it=item(o.c);return [o.c,it.n,it.u,o.q,o.g==null?0:o.g]}));mau=[A[0],['AAA','Hàng hoá A','THUNG',10,10000]];name='MAU_NHAP_TON_DAU_KY_'+ma+'_'+dy+'.xlsx'}
  else{var H=['Mã hàng hóa (*)','Tên hàng hoá','Mã đơn vị tính (*)','Tên đơn vị tính','Số lượng (*)','Đơn giá','Giảm giá (%)','Tiền giảm giá','Vat','Tiền vat','Ghi chú','Tổng'];
   A=[H,['item_id','item_name','unit_id','unit_name','quantity','price','discount','discount_amount','vat','amount_vat','note','sub_total']].concat(x.r.map(function(o){var it=item(o.c);return [o.c,it.n,it.u,un(it.u),o.q,o.g==null?0:o.g,'','','','','','']}));
   mau=[H,['SP001','Sản phẩm 1','DVT001','Đơn vị tính 1',1,10000,10,1000,10,null,'Ghi chú',null]];name='NHAP_MUA_HANG_'+ma+'_'+dy+'.xlsx'}
  var w1=XLSX.utils.aoa_to_sheet(A);w1['!cols']=A[0].map(function(){return {wch:22}});XLSX.utils.book_append_sheet(wb,w1,'Dữ liệu dùng để import');
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(mau),'Dữ liệu mẫu');save(wb,name);d.close()})})}
function xuatPhieu(k){var d=build().docs[k];if(!d)return;var l=d.loai,ma=kho(d.cn).ma,dy=ymd(d.cur.day),R2=d.cur.rows;
 loadX(function(){var wb=XLSX.utils.book_new(),A,mau,name;
  if(l==='nhap'){var H=['Mã hàng hóa (*)','Tên hàng hoá','Mã đơn vị tính (*)','Tên đơn vị tính','Số lượng (*)','Đơn giá','Giảm giá (%)','Tiền giảm giá','Vat','Tiền vat','Ghi chú','Tổng'];
   A=[H,['item_id','item_name','unit_id','unit_name','quantity','price','discount','discount_amount','vat','amount_vat','note','sub_total']].concat(R2.map(function(r){var it=item(r[0]),g=gOf(r);return [r[0],it.n,it.u,un(it.u),r[1],g==null?0:g,'','','','','','']}));
   mau=[H,['SP001','Sản phẩm 1','DVT001','Đơn vị tính 1',1,10000,10,1000,10,null,'Ghi chú',null]];name='NHAP_MUA_HANG_'+ma+'_'+dy+'.xlsx'}
  else if(l==='tdk'){A=[['Mã hàng hóa(*)','Tên hàng hoá','Mã đơn vị tính(*)','Số lượng','Giá']].concat(R2.map(function(r){var it=item(r[0]),g=gOf(r);return [r[0],it.n,it.u,r[1],g==null?0:g]}));
   mau=[A[0],['AAA','Hàng hoá A','THUNG',10,10000]];name='MAU_NHAP_TON_DAU_KY_'+ma+'_'+dy+'.xlsx'}
  else{A=[['Mã hàng hóa(*)','Tên hàng hoá','Mã đơn vị tính(*)','Số lượng']].concat(R2.map(function(r){var it=item(r[0]);return [r[0],it.n,it.u,r[1]]}));
   mau=[A[0],['AAA','Hàng hoá A','THUNG',10]];name='KIEM_KHO_'+ma+'_'+dy+'.xlsx'}
  var w1=XLSX.utils.aoa_to_sheet(A);w1['!cols']=A[0].map(function(){return {wch:22}});
  XLSX.utils.book_append_sheet(wb,w1,'Dữ liệu dùng để import');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(mau),'Dữ liệu mẫu');save(wb,name)})}
function xuatDs(){var i=cn(),dy=$('ngay').value,S2=doiSoat(i,dy);loadX(function(){var A=[['Mã','Hàng','Nhóm','Đơn vị','Tồn đầu kỳ','Nhập mua','Xuất bán (POS)','Cần kiểm','Kiểm thực tế','Chênh lệch','Xuất bán thực tế','Kết quả','Ghi chú']].concat(S2.rows.map(function(r){var it=item(r.c);return [r.c,it.n,it.g,un(it.u),r.o,r.n,r.xuat,r.can,r.k,r.diff,r.xtt,TT[r.tt][0],r.gh.join('; ')]}));
 var wb=XLSX.utils.book_new(),w=XLSX.utils.aoa_to_sheet(A);w['!cols']=A[0].map(function(h,j){return {wch:j===1?34:14}});XLSX.utils.book_append_sheet(wb,w,'Đối soát');save(wb,'DOI_SOAT_TON_'+kho(i).ma+'_'+ymd(dy)+'.xlsx')})}
/* ---------- sự kiện ---------- */
document.addEventListener('click',function(e){if(tab!=='kt')return;var b=e.target.closest('[data-kk]');if(!b)return;var a=b.dataset.kk,k=b.dataset.k,i=cn();
 switch(a){
  case 'kho':$('cn').value=k;ED=null;ve();break;
  case 'sub':sub=k;ED=null;ve();break;
  case 'moi':openEd(sub);break;
  case 'xem':var dc=build().docs[k];xemDoc(dc,b.closest('.cd').querySelector('.kx'));break;
  case 'sua':var d2=build().docs[k];if(d2){sub=d2.loai;openEd(d2.loai,d2)}break;
  case 'nkp':nkPhieu(k);break;
  case 'xoa':var d3=build().docs[k];hoi('Xóa cả phiếu '+LOAI[d3.loai]+' ngày '+dmy(d3.cur.day)+' ('+d3.cur.rows.length+' mã)? Hệ thống ghi lại tên người xóa và thời gian.',null,function(){luu({t:'xpk',k:k,loai:d3.loai,cn:d3.cn,day:d3.cur.day,n:d3.cur.rows.length})});break;
  case 'xuat':xuatDlg(sub);break;
  case 'xphieu':xuatPhieu(k);break;
  case 'huyed':if(Object.keys(ED.rows).some(function(c){return ED.rows[c].a!=null||ED.rows[c].b!=null}))hoi('Bỏ phiếu đang nhập, không lưu?',null,function(){ED=null;ve()});else{ED=null;ve()}break;
  case 'luued':luuEd();break;
  case 'them':themSP();break;
  case 'gr':ED.g=k;ED.q='';var qi=$('kq');if(qi)qi.value='';loc2();break;
  case 'selmode':ED.sel=!ED.sel;trang();break;
  case 'selall':visibleCodes().forEach(function(c){R(c).sel=1});trang();break;
  case 'seln':Object.keys(ED.rows).forEach(function(c){ED.rows[c].sel=0});trang();break;
  case 'bsua':suaNhieu();break;
  case 'bxoa':var sl=Object.keys(ED.rows).filter(function(c){return ED.rows[c].sel});hoi('Xóa số của '+sl.length+' dòng đã chọn khỏi phiếu?',null,function(){sl.forEach(function(c){delete ED.rows[c]});trang()});break;
  case 'xdong':var c2=b.closest('.kr').dataset.r;delete ED.rows[c2];trang();break;
  case 'pos':napPos();break;
  case 'gopos':var pe=gop(i,$('ngay').value).pe;hoi('Gỡ báo cáo POS ngày '+dmy($('ngay').value)+' của '+kho().ten+'?',null,function(){luu({t:'xpos',cn:i,day:pe.day,ref:pe.id})});break;
  case 'ftt':fk.tt=fk.tt===k?'':k;ve();break;
  case 'xds':xuatDs();break}});
document.addEventListener('input',function(e){if(tab!=='kt')return;var t=e.target;
 if(t.id==='kq'&&ED){ED.q=t.value;loc2();return}
 if(t.id==='kfq'){fk.q=t.value;var p=t.selectionStart;ve();var n=$('kfq');if(n){n.focus();n.setSelectionRange(p,p)}return}
 if(t.id==='knote'&&ED){ED.note=t.value;return}
 if(ED&&t.dataset&&t.dataset.f&&t.dataset.f!=='ub'&&t.dataset.f!=='sel')onInput(t)});
document.addEventListener('change',function(e){if(tab!=='kt')return;var t=e.target;
 if(t.id==='kdy'&&ED){ED.day=t.value;ED.G=gop(ED.cn,ED.day,ED.k0);loc2();return}
 if(t.id==='kpm'){pm=t.value;try{localStorage.setItem('kk_pm',pm)}catch(x){}ve();return}
 if(t.id==='ktl'){tolPct=+t.value;try{localStorage.setItem('kk_tol',tolPct)}catch(x){}ve();return}
 if(t.id==='kfg'){fk.g=t.value;ve();return}
 if(ED&&t.dataset&&(t.dataset.f==='ub'||t.dataset.f==='sel'))onInput(t)});
document.addEventListener('keydown',function(e){if(tab!=='kt'||!ED||e.key!=='Enter')return;var t=e.target;if(!t.matches||!t.matches('.kr input[data-f]'))return;e.preventDefault();
 var L=[].slice.call(document.querySelectorAll('.kr:not([hidden]) input[data-f=a]')),j=L.indexOf(t.closest('.kr').querySelector('input[data-f=a]'));if(L[j+1])L[j+1].focus()});
/* ---------- gắn vào trang ---------- */
var tb={};Object.keys(TAB).forEach(function(k){tb[k]=TAB[k];if(k==='kho')tb.kt='Kiểm tồn'});Object.keys(TAB).forEach(function(k){delete TAB[k]});Object.keys(tb).forEach(function(k){TAB[k]=tb[k]});
IC.kt='<path d="M9 4h6l1 2h3v14H5V6h3z"/><path d="M9 13l2 2 4-4"/>';
var s0=document.createElement('style');s0.textContent=
'.kk{max-width:980px;margin:0 auto;padding-bottom:110px}.kk .cd,.kk .cd2{background:var(--c);border:1px solid var(--ln);border-radius:14px;padding:12px 14px;margin-bottom:10px}.kk small{display:block;color:var(--mu);font-size:12px;margin-top:2px}.kk .hint{color:var(--mu);font-size:13px;margin:6px 0}.kk h3{margin:0 0 8px;font-size:16px}'+
'.kb2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}.kb2 button,.sg button,.kchp button,.ksb button,.ka button,.kbar button{font:inherit;border:1px solid var(--ln);background:var(--c);color:var(--ink);border-radius:10px;padding:8px 12px;cursor:pointer;min-height:40px}.kb2 button{text-align:left}.kb2 button.on,.sg button.on,.kchp button.on,.ksb button.on{background:var(--p);color:var(--on);border-color:var(--p)}.kb2 button.on small{color:inherit;opacity:.85}'+
'.sg{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:8px;-webkit-overflow-scrolling:touch}.sg button{white-space:nowrap;flex:none}.pri{background:var(--p)!important;color:var(--on)!important;border-color:var(--p)!important}.del{color:var(--bad)!important}'+
'.kr2{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;flex-wrap:wrap}.ka{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.kv{text-align:center;color:var(--mu);padding:24px}.kx{margin-top:8px}.kx[hidden]{display:none}'+
'.pill{display:inline-block;border-radius:99px;padding:3px 10px;font-size:12px;font-weight:700;white-space:nowrap}.pill.ok{background:#dff3e4;color:#17692d}.pill.wn{background:#fff0d6;color:#8a5a00}.pill.er{background:#fde0de;color:#a3261c}.pill.mu{background:var(--so);color:var(--mu)}'+
'.ck2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ck2 label{display:block;font-size:13px;color:var(--mu)}.ck2 input,.ck2 select,.kd input,.kd select{width:100%;box-sizing:border-box;font:inherit;padding:9px;border:1px solid var(--ln);border-radius:10px;background:var(--c);color:var(--ink);margin-top:4px}'+
'.ksx{position:sticky;top:0;z-index:5;background:var(--bg);padding:8px 0;margin:0 0 6px}.kpr{height:22px;border-radius:99px;background:var(--so);position:relative;overflow:hidden;margin-bottom:8px;font-size:12px;line-height:22px;text-align:center}.kpr:before{content:"";position:absolute;left:0;top:0;bottom:0;width:var(--p2,0);background:var(--p);opacity:.25}.kpr span{position:relative}'+
'.ks2{width:100%;box-sizing:border-box;font:inherit;padding:10px 12px;border:1px solid var(--ln);border-radius:12px;background:var(--c);color:var(--ink)}.kchp{display:flex;gap:6px;overflow-x:auto;padding:8px 0 4px}.kchp button{flex:none;white-space:nowrap;padding:6px 12px;min-height:36px}.kchp i{font-style:normal;font-size:11px;opacity:.75;margin-left:6px}.ksb{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:13px}.ksb button{padding:5px 10px;min-height:34px}.ksb button:disabled{opacity:.4}'+
'.kr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 32px;gap:6px 8px;align-items:center;background:var(--c);border:1px solid var(--ln);border-radius:12px;padding:10px;margin-bottom:8px}.kr[hidden]{display:none}.kr.has{border-left:4px solid var(--p)}.kr .kn{grid-column:1/3}.kr .kn b{font-size:15px}.kr .kdx{grid-column:3;grid-row:1;background:none;border:0;color:var(--mu);font-size:16px;cursor:pointer;min-height:32px}.kr:not(.has) .kdx{visibility:hidden}.kr .kcb{grid-column:1/-1}.kr .kw{grid-column:1/-1;font-size:12.5px}.kr .kw:empty{display:none}.kr .kw span{display:block;margin-top:2px}.kw .er{color:var(--bad);font-weight:700}.kw .wn{color:#c2185b}'+
'.kqi{display:flex;align-items:center;gap:6px;min-width:0}.kqi input{flex:1;min-width:0;width:100%;box-sizing:border-box;font:inherit;font-size:17px;padding:9px;border:1px solid var(--ln);border-radius:10px;background:var(--c);color:var(--ink);text-align:right;font-variant-numeric:tabular-nums}.kqi select{flex:none;max-width:84px;font:inherit;padding:8px 4px;border:1px solid var(--ln);border-radius:10px;background:var(--c);color:var(--ink)}.ku{flex:none;font-size:12.5px;color:var(--mu);min-width:34px}.kss.off{visibility:hidden}.kgi{grid-column:1/3}.kq{grid-column:1/3}.kq select{max-width:130px;min-width:84px}.keq{display:block;color:var(--p);font-weight:600}.ktt{display:block;color:#17692d;font-weight:700}.ktt:empty{display:none}.kts td small{display:block;font-weight:400}'+
'.kr.pk{background:#ffe3ef;border-color:#f06292;animation:kkpink 1.1s ease-in-out infinite}@keyframes kkpink{0%,100%{box-shadow:0 0 0 0 rgba(240,98,146,.0)}50%{box-shadow:0 0 0 4px rgba(240,98,146,.45)}}@media(prefers-color-scheme:dark){.kr.pk{background:#4a1c2e}.kw .wn{color:#ff8ab4}}@media(prefers-reduced-motion:reduce){.kr.pk{animation:none}}'+
'.kbar{position:fixed;left:0;right:0;bottom:var(--nh,64px);display:flex;gap:8px;padding:6px 12px;background:rgba(255,255,255,.94);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border-top:1px solid var(--ln);z-index:6;justify-content:center}.kbar button{flex:1;max-width:170px;min-height:40px;padding:6px 14px}@media(min-width:900px){.kbar{left:232px;bottom:0;padding:8px 24px;justify-content:flex-end}.kbar button{flex:none;min-width:120px}}'+
'.kts{overflow-x:auto;-webkit-overflow-scrolling:touch}.kts table{border-collapse:collapse;width:100%;font-size:13.5px;font-variant-numeric:tabular-nums}.kts th,.kts td{border:1px solid var(--ln);padding:6px 8px;text-align:right;white-space:nowrap}.kts th{background:var(--so);position:sticky;top:0}.kts td:first-child,.kts th:first-child{text-align:left;white-space:normal;min-width:150px;max-width:230px;position:sticky;left:0;background:var(--c)}.kts th:first-child{background:var(--so)}.kts td:last-child{text-align:center}.neg{color:var(--bad);font-weight:700}tr.t-lech td{background:#fff1f0}tr.t-lech td:first-child{background:#fff1f0}@media(prefers-color-scheme:dark){tr.t-lech td,tr.t-lech td:first-child{background:#3a1f1d}}'+
'.kst2{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:6px}.kst2 .cd2{text-align:center;cursor:pointer;font:inherit;color:var(--ink);padding:8px 4px}.kst2 b{display:block;font-size:20px}.kst2 .on{outline:2px solid var(--p)}.kst2 .ok b{color:#17692d}.kst2 .er b{color:var(--bad)}.kst2 .wn b{color:#8a5a00}.kwr{color:#8a5a00}'+
'.cw{border-left:4px solid #f06292!important}.cw.ce{border-left-color:var(--bad)!important}.cw .er{color:var(--bad);font-weight:700}.cw .wn{color:#c2185b;font-weight:600}.cw span{display:block;margin-top:4px}.nk{border-bottom:1px solid var(--ln);padding:8px 0}.nk ul{margin:4px 0 0;padding-left:18px;font-size:13px}.knk{max-height:60vh;overflow:auto}'+
'dialog.kd{border:1px solid var(--ln);border-radius:16px;padding:16px;max-width:min(94vw,460px);width:100%;background:var(--c);color:var(--ink)}dialog.kd::backdrop{background:rgba(0,0,0,.4)}.kd label{display:block;margin:8px 0;font-size:13px;color:var(--mu)}.kft{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}.kft form{display:contents}.kft button{font:inherit;padding:9px 16px;border:1px solid var(--ln);border-radius:10px;background:var(--c);color:var(--ink);cursor:pointer}'+
'@media(min-width:700px){.kr{grid-template-columns:minmax(180px,1.4fr) minmax(0,1fr) minmax(0,1fr) 32px}.kr .kn{grid-column:1}.kr .kdx{grid-column:4;grid-row:1}.kgi{grid-column:auto}.kq{grid-column:auto}.kr.has .kn{grid-column:1}}@media(max-width:640px){.kst2{grid-template-columns:repeat(2,1fr)}nav#nav{overflow-x:auto}}';
document.head.appendChild(s0);
var o=window.ve;window.ve=function(){o();if(tab==='kt')trang()};
})();
