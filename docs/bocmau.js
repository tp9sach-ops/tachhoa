/* Phiếu kiểm kê BỐC MẪU NGẪU NHIÊN (đầu mục Tổng quan).
   Admin/quản lý: chọn nhiều hàng làm "rổ" -> bấm Bốc mẫu -> hệ thống bốc ngẫu nhiên N mặt hàng -> chọn giờ hoàn tất -> gửi.
   Mọi tài khoản đang mở app nhận popup đếm hàng (đếm mù, chưa thấy số sổ sách). Gửi xong hiện khớp / lệch, chênh lệch tiền.
   Sự kiện: bm (phiếu), xbm (xóa phiếu), bmk (một lần đếm của 1 người), xbmk. Số đếm trở thành mốc tồn mới (xem tonkho.js).
   Xuất Excel đúng mẫu nhập kiểm kê iPOS (6 cột / 4 cột) + sheet kết quả. */
(function(){
var V=window.DV,N=window.NCX,T=window.TKX,D=window.KK_DATA;if(!V||!T||!D)return;
var CN=window.CN||['CN1 30/4','CN2 NVC'];
function e(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function r4(n){return Math.round(n*1e4)/1e4}
function n2(v){return (Math.round(v*100)/100).toLocaleString('vi-VN')}
function n4(v){return (Math.round(v*1e4)/1e4).toLocaleString('vi-VN')}
function tien(v){return Math.round(v).toLocaleString('vi-VN')+'đ'}
function it(c){return V.cat[c]||{n:c,u:'',g:'Khác'}}
function nz(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase()}
function me(){return window.TH_ME||null}
function isAdm(){var m=me();return !m||m.role!=='nhanvien'}
function ten(){var m=me();return m&&m.ten?m.ten:'Quản trị'}
function dmy(s){return s?s.split('-').reverse().join('/'):''}
function gio(iso){var t=new Date(iso);return isNaN(t)?'':t.toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}
function homNay(){return new Date(Date.now()+252e5).toISOString().slice(0,10)}
function bao(t){hoi(t,null,function(){})}
function ghi(ev,ok){ev.id=Date.now()+'-'+Math.random().toString(36).slice(2,6);ev.at=new Date().toISOString();ev.day=ev.day||homNay();
 google.script.run.withSuccessHandler(function(r){window.E=r;if(ok)ok();refresh()}).withFailureHandler(function(x){bao('Chưa lưu được: '+(x&&x.message||x))}).KHO_ghi(window.code,ev)}
function refresh(){try{window.ve()}catch(x){console.error(x)}}
var pn=function(s){return N&&N.pn?N.pn(s):(s===''?null:Number(String(s).replace(',','.')))};
/* ---------- dữ liệu từ nhật ký ---------- */
function plans(){var E=window.E||[],bm={},bk={};
 E.forEach(function(x){if(x.t==='bm')bm[x.k]=x;else if(x.t==='xbm')delete bm[x.k];else if(x.t==='bmk')bk[x.k]=x;else if(x.t==='xbmk')delete bk[x.k]});
 var K=Object.keys(bk).map(function(k){return bk[k]}).sort(function(a,b){return String(a.at).localeCompare(String(b.at))});
 return Object.keys(bm).map(function(k){var b=bm[k],cnt={};
  K.filter(function(x){return x.bm===k}).forEach(function(x){x.rows.forEach(function(r){cnt[r[0]]={r:r,u:x.u||x.by,at:x.at}})});
  var done=b.items.filter(function(c){return cnt[c]}).length;
  return {b:b,cnt:cnt,done:done,total:b.items.length,full:done>=b.items.length&&b.items.length>0}})
 .sort(function(a,b){return String(b.b.at).localeCompare(String(a.b.at))})}
function ketQua(p){var rows=[],ok=0,th=0,tu=0,tt=0,tq=0,moi=0;
 p.b.items.forEach(function(c){var x=p.cnt[c];if(!x){rows.push({c:c,none:1});return}
  var sys=x.r[1],act=x.r[2],df=sys==null?null:r4(act-sys),g=T.von(c)||x.r[5]||0,tn=df==null?0:Math.round(df*g),
   st=df==null?'new':Math.abs(df)<=1e-4?'ok':df<0?'thieu':'thua';
  if(st==='ok')ok++;else if(st==='thieu'){th++;tt+=tn}else if(st==='thua'){tu++;tq+=tn}else moi++;
  rows.push({c:c,sys:sys,act:act,df:df,tn:tn,st:st,u:x.u,q:x.r[3],un:x.r[4],at:x.at})});
 return {rows:rows,ok:ok,thieu:th,thua:tu,moi:moi,tThieu:tt,tThua:tq,net:tt+tq,dem:ok+th+tu+moi}}
function han(p){var t=new Date(p.b.han);return isNaN(t)?0:t.getTime()}
function conLai(p){var d=han(p)-Date.now();if(!han(p))return '';if(d<0){var m=Math.round(-d/6e4);return '<b class="bm-r">QUÁ HẠN '+(m>=60?Math.floor(m/60)+'g ':'')+(m%60)+'p</b>'}
 var m=Math.round(d/6e4);return 'còn '+(m>=60?Math.floor(m/60)+'g ':'')+(m%60)+'p'}
function tt(p){return p.full?'<span class="bm-ok">✅ Đã hoàn tất</span>':(han(p)&&han(p)<Date.now()?'<span class="bm-r">⏰ Quá hạn · '+p.done+'/'+p.total+'</span>':'🟡 Đang chờ · '+p.done+'/'+p.total)}
/* ---------- panel đầu Tổng quan ---------- */
function panel(){var P=plans(),adm=isAdm(),h='<div class="bm-card"><div class="bm-hd"><div><h3>🎯 Phiếu kiểm kê bốc mẫu ngẫu nhiên</h3><small>Bốc ngẫu nhiên vài mặt hàng, nhân viên đếm thực tế, hệ thống báo khớp hay lệch và chi phí chênh lệch.</small></div>'+
 (adm?'<button class="pri" data-bm="new">+ Tạo phiếu bốc mẫu</button>':'')+'</div>';
 var L=P.filter(function(p){return adm||!p.full}).slice(0,adm?6:3);
 if(!L.length)h+='<p class="bm-em">Chưa có phiếu bốc mẫu'+(adm?'. Bấm "Tạo phiếu bốc mẫu" để bắt đầu.':'.')+'</p>';
 L.forEach(function(p){var b=p.b,r=p.done?ketQua(p):null;
  h+='<div class="bm-it"><div class="bm-t"><b>'+dmy(b.day)+' · '+e(CN[b.cn])+' · '+p.total+' mặt hàng</b><small>Hạn '+gio(b.han)+' · '+conLai(p)+' · tạo bởi '+e(b.by||'')+(b.note?' · '+e(b.note):'')+'</small></div><div class="bm-s">'+tt(p)+
  (r?'<small>'+r.ok+' khớp · '+(r.thieu+r.thua)+' lệch · chênh '+(r.net>0?'+':'')+tien(r.net)+'</small>':'')+'</div><div class="bm-b">'+
  (p.full?'':'<button class="pri" data-bm="dem" data-k="'+e(b.k)+'">Đếm ngay</button>')+(p.done?'<button data-bm="kq" data-k="'+e(b.k)+'">Xem kết quả</button>':'')+
  (adm&&p.done?'<button data-bm="x6" data-k="'+e(b.k)+'">Excel</button>':'')+(adm?'<button data-bm="xoa" data-k="'+e(b.k)+'">Xóa</button>':'')+'</div></div>'});
 return h+'</div>'}
/* ---------- tạo phiếu ---------- */
var C=null;
function hd(c){var r=D.items.filter(function(x){return x[0]===c})[0];return !r||r[6]!==0}
function pool(){return Object.keys(V.cat).filter(function(c){var x=V.cat[c];return x&&(x.k==='NVL'||x.k==='CCDC'||!x.k)&&x.n&&hd(c)}).sort(function(a,b){return String(it(a).g).localeCompare(String(it(b).g),'vi')||it(a).n.localeCompare(it(b).n,'vi')})}
function moiLuc(add){var d=new Date(Date.now()+add*6e4+252e5);return d.toISOString().slice(0,16)}
function dlg(h,cls){var d=document.createElement('dialog');d.className='nc-dlg '+(cls||'');d.innerHTML=h;document.body.appendChild(d);d.addEventListener('close',function(){d.remove()});d.addEventListener('click',function(ev){if(ev.target===d)d.close()});d.showModal();return d}
function moTao(){C={cn:0,sel:{},n:8,pick:[],han:moiLuc(120),note:'',q:''};vTao()}
function vTao(keep){var d=document.getElementById('bm-d');if(!d){d=dlg('','bm-dlg');d.id='bm-d'}
 var P=pool(),q=nz(C.q),L=P.filter(function(c){return !q||nz(it(c).n+' '+c).indexOf(q)>=0}),g='',nSel=Object.keys(C.sel).filter(function(c){return C.sel[c]}).length,grp={};
 P.forEach(function(c){grp[it(c).g]=1});
 var h='<h3>Tạo phiếu kiểm kê bốc mẫu</h3><div class="bm-g2"><label>Cửa hàng<select id="bm-cn">'+CN.map(function(n,i){return '<option value="'+i+'"'+(C.cn===i?' selected':'')+'>'+e(n)+'</option>'}).join('')+'</select></label>'+
 '<label>Hoàn tất trước<input type="datetime-local" id="bm-han" value="'+C.han+'"></label></div>'+
 '<p class="bm-h">1. Chọn các hàng làm rổ bốc mẫu <small>(không chọn gì = bốc trong tất cả hàng)</small></p>'+
 '<div class="bm-chips">'+Object.keys(grp).map(function(x){var all=P.filter(function(c){return it(c).g===x}),on=all.every(function(c){return C.sel[c]});return '<button class="'+(on?'on':'')+'" data-bm="grp" data-g="'+e(x)+'">'+e(x)+'</button>'}).join('')+'</div>'+
 '<div class="bm-bar"><input id="bm-q" placeholder="Tìm hàng" value="'+e(C.q)+'"><button data-bm="all">Chọn tất cả</button><button data-bm="none">Bỏ chọn</button></div>'+
 '<div class="bm-list">'+L.map(function(c){var x=it(c),o='';if(x.g!==g){g=x.g;o='<div class="bm-gh">'+e(g)+'</div>'}return o+'<label class="bm-ck"><input type="checkbox" data-bmc="'+e(c)+'"'+(C.sel[c]?' checked':'')+'> '+e(x.n)+'</label>'}).join('')+'</div>'+
 '<p class="bm-h">2. Bốc mẫu <small>(đã chọn '+(nSel||'tất cả '+P.length)+' hàng)</small></p><div class="bm-bar"><label>Số mặt hàng cần bốc <input type="number" min="1" id="bm-n" value="'+C.n+'" style="width:80px"></label><button class="pri" data-bm="boc">🎲 Bốc ngẫu nhiên</button></div>'+
 '<div class="bm-pk">'+(C.pick.length?C.pick.map(function(c){return '<span>'+e(it(c).n)+'</span>'}).join(''):'<small>Chưa bốc. Bấm "Bốc ngẫu nhiên".</small>')+'</div>'+
 '<label>Ghi chú (tuỳ chọn)<input id="bm-note" value="'+e(C.note)+'" placeholder="Ví dụ: kiểm đột xuất cuối ca"></label>'+
 '<div class="bm-ft"><button data-bm="huy">Hủy</button><button class="pri" data-bm="gui"'+(C.pick.length?'':' disabled')+'>Gửi phiếu cho mọi tài khoản ('+C.pick.length+' hàng)</button></div>';
 var sc=d.scrollTop;d.innerHTML=h;d.scrollTop=sc;if(!d.open)d.showModal();
 if(keep){var i=document.getElementById(keep);if(i){i.focus();try{i.setSelectionRange(i.value.length,i.value.length)}catch(x){}}}}
function boc(){var P=pool(),S=Object.keys(C.sel).filter(function(c){return C.sel[c]}),A=(S.length?S:P).slice(),n=Math.max(1,Math.min(+C.n||1,A.length));
 for(var i=A.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=A[i];A[i]=A[j];A[j]=t}
 C.pick=A.slice(0,n).sort(function(a,b){return it(a).n.localeCompare(it(b).n,'vi')});vTao()}
function gui(){if(!C.pick.length)return;var t=new Date(C.han);if(isNaN(t)||t.getTime()<Date.now()-6e4)return bao('Chọn giờ hoàn tất ở tương lai');
 var d=document.getElementById('bm-d');
 var ev={t:'bm',k:'BM'+Date.now().toString(36).toUpperCase(),cn:C.cn,day:homNay(),han:new Date(C.han+':00+07:00').toISOString(),note:C.note,items:C.pick.slice(),pool:Object.keys(C.sel).filter(function(c){return C.sel[c]}).length,by:ten()};
 if(d)d.close();snooze[ev.k]=Date.now();try{sessionStorage.setItem('bmz',JSON.stringify(snooze))}catch(x){}ghi(ev,function(){bao('Đã gửi phiếu bốc mẫu '+C.pick.length+' mặt hàng cho mọi tài khoản. Hạn hoàn tất '+gio(ev.han)+'.')})}
/* ---------- đếm (popup) ---------- */
var drafts={};
function dk(k){return 'bm_'+k}
function loadDr(k){try{return JSON.parse(localStorage.getItem(dk(k))||'{}')}catch(x){return {}}}
function saveDr(k,v){try{localStorage.setItem(dk(k),JSON.stringify(v))}catch(x){}}
function unitOpts(c,cur){var b=it(c).u,L=[[b,V.name?V.name(b):b]];(V.units(c)||[]).forEach(function(y){if(V.norm(y.u)!==V.norm(b)&&!L.some(function(z){return V.norm(z[0])===V.norm(y.u)}))L.push([y.u,V.name?V.name(y.u):y.u])});
 return L.map(function(o){return '<option value="'+e(o[0])+'"'+(V.norm(o[0])===V.norm(cur||b)?' selected':'')+'>'+e(o[1])+'</option>'}).join('')}
function moDem(k){var p=plans().filter(function(x){return x.b.k===k})[0];if(!p)return;var old=document.getElementById('bm-c');if(old)old.remove();
 var dr=loadDr(k),todo=p.b.items.filter(function(c){return !p.cnt[c]});if(!todo.length){return xemKq(k)}
 var h='<h3>🎯 Kiểm kê bốc mẫu · '+e(CN[p.b.cn])+'</h3><p class="bm-sub">Đếm thực tế từng mặt hàng rồi nhập số. Hạn hoàn tất <b>'+gio(p.b.han)+'</b> ('+conLai(p)+'). Số sổ sách chỉ hiện sau khi gửi.</p><div class="bm-cl">'+
 todo.map(function(c){var x=it(c),v=dr[c]||{};return '<div class="bm-row" data-c="'+e(c)+'"><div><b>'+e(x.n)+'</b><small>'+e(x.g)+'</small></div><input inputmode="decimal" placeholder="Số đếm (vd 3+2)" data-bmq="'+e(c)+'" value="'+e(v.q||'')+'"><select data-bmu="'+e(c)+'">'+unitOpts(c,v.u)+'</select></div>'}).join('')+'</div>'+
 '<div class="bm-ft"><button data-bm="later" data-k="'+e(k)+'">Để sau</button><button class="pri" data-bm="send" data-k="'+e(k)+'">Hoàn tất & gửi</button></div>';
 var d=dlg(h,'bm-dlg');d.id='bm-c';d.dataset.k=k;d.addEventListener('close',function(){if(d.dataset.sent!=='1'){snooze[k]=Date.now();try{sessionStorage.setItem('bmz',JSON.stringify(snooze))}catch(x){}}})}
function gui2(k){var p=plans().filter(function(x){return x.b.k===k})[0],d=document.getElementById('bm-c');if(!p||!d)return;
 var rows=[],bad=[],blank=0,Z=window.E;
 p.b.items.forEach(function(c){if(p.cnt[c])return;var qi=d.querySelector('[data-bmq="'+c.replace(/"/g,'\\"')+'"]'),ui=d.querySelector('[data-bmu="'+c.replace(/"/g,'\\"')+'"]');if(!qi)return;
  var q=pn(qi.value);if(q===null){blank++;return}if(isNaN(q)||q<0){bad.push(it(c).n);return}
  var u=ui.value,h=T.hs(c,u);if(h===null){bad.push(it(c).n+' (thiếu quy đổi '+u+')');return}
  var sys=T.ton(p.b.cn,c);rows.push([c,sys,r4(q*h),q,u,r4(T.von(c)||0)])});
 if(bad.length)return bao('Số không hợp lệ: '+bad.join(', '));
 if(!rows.length)return bao('Chưa nhập số đếm nào.');
 var go=function(){d.dataset.sent='1';d.close();try{localStorage.removeItem(dk(k))}catch(x){}
  ghi({t:'bmk',k:k+'~'+Date.now().toString(36),bm:k,cn:p.b.cn,day:homNay(),rows:rows,u:ten()},function(){setTimeout(function(){xemKq(k)},200)})};
 if(blank)hoi('Còn '+blank+' mặt hàng chưa nhập. Vẫn gửi phần đã nhập ('+rows.length+' hàng)? Hàng còn lại vẫn chờ người khác đếm.',null,go);else go()}
/* ---------- kết quả ---------- */
function kqHtml(p){var r=ketQua(p),b=p.b;
 var h='<h3>Kết quả bốc mẫu · '+e(CN[b.cn])+' · '+dmy(b.day)+'</h3><p class="bm-sub">'+tt(p)+' · hạn '+gio(b.han)+'</p><div class="bm-sum">'+
 '<div><small>Khớp</small><b class="bm-ok">'+r.ok+'</b></div><div><small>Lệch</small><b class="bm-r">'+(r.thieu+r.thua)+'</b></div><div><small>Thiếu (hao hụt)</small><b class="bm-r">'+tien(r.tThieu)+'</b></div><div><small>Thừa</small><b>'+tien(r.tThua)+'</b></div><div><small>Chênh lệch ròng</small><b class="'+(r.net<0?'bm-r':'')+'">'+(r.net>0?'+':'')+tien(r.net)+'</b></div></div>'+
 '<div class="bm-tw"><table><tr><th>Hàng</th><th>Sổ sách</th><th>Thực tế</th><th>Chênh lệch</th><th>Chi phí</th><th>Kết quả</th></tr>'+r.rows.map(function(x){var q=function(v){return v==null?'—':n4(v)+' '+e(it(x.c).u)};
  if(x.none)return '<tr class="bm-no"><td>'+e(it(x.c).n)+'</td><td colspan="4">Chưa đếm</td><td>⏳ Chờ</td></tr>';
  var lb={ok:'✅ Khớp',thieu:'❌ Thiếu',thua:'⚠️ Thừa',new:'🆕 Chưa có sổ sách'}[x.st];
  return '<tr class="bm-'+x.st+'"><td>'+e(it(x.c).n)+'<small>'+e(x.u||'')+' · '+gio(x.at)+'</small></td><td>'+q(x.sys)+'</td><td>'+q(x.act)+(x.un&&V.norm(x.un)!==V.norm(it(x.c).u)?'<small>nhập '+n4(x.q)+' '+e(x.un)+'</small>':'')+'</td><td>'+(x.df==null?'—':(x.df>0?'+':'')+n4(x.df)+' '+e(it(x.c).u))+'</td><td>'+(x.df==null?'—':(x.tn>0?'+':'')+tien(x.tn))+'</td><td>'+lb+'</td></tr>'}).join('')+'</table></div>'+
 '<p class="bm-nt"><small>Chi phí = chênh lệch × giá vốn (bảng giá nhập). Số đã đếm trở thành mốc tồn thực tế mới của app. Muốn iPOS khớp, tải Excel bên dưới và nhập vào mục kiểm kê của iPOS.</small></p>'+
 '<div class="bm-ft"><button data-bm="close">Đóng</button>'+(isAdm()?'<button data-bm="x6" data-k="'+e(b.k)+'">Excel nhập kiểm kê (6 cột)</button><button data-bm="x4" data-k="'+e(b.k)+'">Excel (4 cột)</button><button data-bm="xkq" data-k="'+e(b.k)+'">Excel kết quả</button>':'')+'</div>';return h}
function xemKq(k){var p=plans().filter(function(x){return x.b.k===k})[0];if(!p)return;var o=document.getElementById('bm-k');if(o)o.remove();var d=dlg(kqHtml(p),'bm-dlg');d.id='bm-k'}
/* ---------- Excel ---------- */
function xuat(k,loai){var p=plans().filter(function(x){return x.b.k===k})[0];if(!p)return;var r=ketQua(p),C2=r.rows.filter(function(x){return !x.none});if(!C2.length)return bao('Chưa có số đếm nào để xuất.');
 window.thLoadX(function(){var wb=XLSX.utils.book_new(),ma=D.kho[p.b.cn].ma,dy=p.b.day.replace(/-/g,'');
  function sh(n,A){var w=XLSX.utils.aoa_to_sheet(A);w['!cols']=A[0].map(function(){return {wch:22}});XLSX.utils.book_append_sheet(wb,w,n)}
  if(loai==='x6')sh('Dữ liệu dùng để import',[['Mã hàng hóa (*)','Tên hàng hoá','Mã đơn vị tính (*)','Tên đơn vị tính','Số lượng (*)','Ghi chú'],['item_id','item_name','unit_id','unit_name','wh_qty','note']].concat(C2.map(function(x){return [x.c,it(x.c).n,it(x.c).u,V.name?V.name(it(x.c).u):it(x.c).u,x.act,'Bốc mẫu '+dmy(p.b.day)]})));
  else if(loai==='x4'){var H=['Mã hàng hóa (*)','Tên hàng hoá','Mã đơn vị tính (*)','Số lượng (*)'];sh('Dữ liệu dùng để import',[H,['item_id','item_name','unit_id','quantity']].concat(C2.map(function(x){return [x.c,it(x.c).n,it(x.c).u,x.act]})));sh('Dữ liệu mẫu',[H,['SP001','Sản phẩm 1','DVT001',1]])}
  var A=[['Mã','Tên hàng','Nhóm','Đơn vị','Sổ sách','Thực tế','Chênh lệch','Đơn giá vốn','Chi phí chênh lệch','Kết quả','Người đếm','Giờ đếm']];
  r.rows.forEach(function(x){var lb={ok:'Khớp',thieu:'Thiếu',thua:'Thừa',new:'Chưa có sổ sách'}[x.st]||'Chưa đếm';A.push(x.none?[x.c,it(x.c).n,it(x.c).g,it(x.c).u,'','','','','',lb,'','']:[x.c,it(x.c).n,it(x.c).g,it(x.c).u,x.sys==null?'':x.sys,x.act,x.df==null?'':x.df,r4(T.von(x.c)||0),x.tn,lb,x.u||'',gio(x.at)])});
  A.push(['TỔNG','','','','','','','',r.net,'Khớp '+r.ok+' · Lệch '+(r.thieu+r.thua),'','']);sh('Kết quả bốc mẫu',A);
  window.thWriteXlsx(wb,(loai==='xkq'?'KET_QUA_BOC_MAU_':loai==='x6'?'NHAP_KIEM_KE_BOC_MAU_':'NHAP_KIEM_KE_4COT_BOC_MAU_')+ma+'_'+dy+'.xlsx')},function(){})}
/* ---------- popup tự động cho mọi tài khoản ---------- */
var snooze={};try{snooze=JSON.parse(sessionStorage.getItem('bmz')||'{}')}catch(x){}
function check(){if(!me()||!window.code||document.querySelector('dialog[open]'))return;var now=Date.now();
 var p=plans().filter(function(x){return !x.full&&(!snooze[x.b.k]||now-snooze[x.b.k]>(han(x)&&han(x)<now?3*6e4:10*6e4))})[0];if(p)moDem(p.b.k)}
function poll(){if(!me()||document.hidden||!window.code)return;google.script.run.withSuccessHandler(function(r){window.E=r;check();if(typeof tab!=='undefined'&&tab==='tq'&&!document.querySelector('dialog[open]'))refresh()}).withFailureHandler(function(){}).KHO_tai(window.code)}
setInterval(poll,45000);document.addEventListener('visibilitychange',function(){if(!document.hidden)poll()});
var ve0=window.ve;window.ve=function(){ve0();setTimeout(check,400);setTimeout(check,2500)};setInterval(check,15000);
/* ---------- sự kiện ---------- */
document.addEventListener('click',function(ev){var b=ev.target.closest('[data-bm]');if(!b)return;var a=b.dataset.bm,k=b.dataset.k;
 if(a==='new')moTao();
 else if(a==='huy'){var d=document.getElementById('bm-d');if(d)d.close();C=null}
 else if(a==='grp'){var g=b.dataset.g,L=pool().filter(function(c){return it(c).g===g}),on=L.every(function(c){return C.sel[c]});L.forEach(function(c){C.sel[c]=!on});C.pick=[];vTao()}
 else if(a==='all'){pool().forEach(function(c){C.sel[c]=true});C.pick=[];vTao()}
 else if(a==='none'){C.sel={};C.pick=[];vTao()}
 else if(a==='boc')boc();
 else if(a==='gui')gui();
 else if(a==='dem')moDem(k);
 else if(a==='later'){snooze[k]=Date.now();try{sessionStorage.setItem('bmz',JSON.stringify(snooze))}catch(x){}var d2=document.getElementById('bm-c');if(d2)d2.close()}
 else if(a==='send')gui2(k);
 else if(a==='kq')xemKq(k);
 else if(a==='close'){var d3=document.getElementById('bm-k');if(d3)d3.close()}
 else if(a==='x6'||a==='x4'||a==='xkq')xuat(k,a);
 else if(a==='xoa'){var p=plans().filter(function(x){return x.b.k===k})[0];hoi('Xóa phiếu bốc mẫu ngày '+(p?dmy(p.b.day):'')+'? Số đã đếm của phiếu này cũng không còn dùng làm mốc tồn.',null,function(){ghi({t:'xbm',k:k})})}});
document.addEventListener('input',function(ev){var t=ev.target;
 if(t.id==='bm-q'){C.q=t.value;vTao('bm-q')}else if(t.id==='bm-n')C.n=+t.value||1;else if(t.id==='bm-han')C.han=t.value;else if(t.id==='bm-note')C.note=t.value;
 else if(t.dataset&&(t.dataset.bmq!=null)){var d=document.getElementById('bm-c');if(!d)return;var dr=loadDr(d.dataset.k);(dr[t.dataset.bmq]=dr[t.dataset.bmq]||{}).q=t.value;saveDr(d.dataset.k,dr)}});
document.addEventListener('change',function(ev){var t=ev.target;
 if(t.id==='bm-cn')C.cn=+t.value;
 else if(t.dataset&&t.dataset.bmc!=null){C.sel[t.dataset.bmc]=t.checked;C.pick=[];vTao()}
 else if(t.dataset&&t.dataset.bmu!=null){var d=document.getElementById('bm-c');if(!d)return;var dr=loadDr(d.dataset.k);(dr[t.dataset.bmu]=dr[t.dataset.bmu]||{}).u=t.value;saveDr(d.dataset.k,dr)}});
var s=document.createElement('style');s.textContent='.bm-card{border:2px solid var(--p);background:var(--c);border-radius:14px;padding:12px;margin:0 0 14px}.bm-hd{display:flex;gap:10px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}.bm-hd h3{margin:0 0 2px}.bm-hd small,.bm-it small,.bm-sub,.bm-nt{color:var(--mu)}.bm-em{color:var(--mu);margin:10px 0 2px}'+
 '.bm-it{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 10px;border-top:1px solid var(--ln);padding:9px 0;margin-top:9px}.bm-it small{display:block}.bm-s{text-align:right}.bm-b{grid-column:1/3;display:flex;gap:6px;flex-wrap:wrap}.bm-b button{min-height:36px}.bm-ok{color:#1b7a3d;font-weight:700}.bm-r{color:var(--bad,#c0362c);font-weight:700}'+
 'dialog.bm-dlg{max-width:760px}.bm-dlg h3{margin:0 0 6px}.bm-g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bm-g2 label,.bm-dlg>label{display:block;font-size:13px;color:var(--mu)}.bm-g2 input,.bm-g2 select,.bm-dlg>label input{width:100%;box-sizing:border-box}.bm-h{margin:12px 0 4px;font-weight:700}.bm-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px}.bm-chips .on{background:var(--p);color:#fff}'+
 '.bm-bar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}.bm-bar input#bm-q{flex:1;min-width:120px}.bm-list{max-height:30vh;overflow:auto;border:1px solid var(--ln);border-radius:10px;padding:4px 8px}.bm-gh{font-weight:700;background:var(--so);margin:4px -8px 0;padding:3px 8px;font-size:13px}.bm-ck{display:block;padding:5px 0;margin:0!important;color:var(--ink)!important}.bm-pk{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.bm-pk span{background:var(--so);border:1px solid var(--p);border-radius:99px;padding:4px 10px;font-weight:600}'+
 '.bm-ft{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:12px;position:sticky;bottom:0;background:var(--c);padding:8px 0}.bm-ft .pri[disabled]{opacity:.5}.bm-row{display:grid;grid-template-columns:minmax(0,1fr) 120px 92px;gap:6px;align-items:center;border-top:1px solid var(--ln);padding:8px 0}.bm-row small{display:block;color:var(--mu)}.bm-row input,.bm-row select{width:100%;box-sizing:border-box;font-size:16px;padding:8px}'+
 '.bm-sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin:8px 0}.bm-sum>div{border:1px solid var(--ln);border-radius:10px;padding:8px}.bm-sum small{display:block;color:var(--mu)}.bm-sum b{font-size:18px}.bm-tw{overflow-x:auto}.bm-tw table{width:100%;border-collapse:collapse;font-size:14px}.bm-tw td,.bm-tw th{border:1px solid var(--ln);padding:6px 8px;text-align:left}.bm-tw small{display:block;color:var(--mu)}.bm-thieu td{background:#fdeae8}.bm-thua td{background:#fff6dc}.bm-ok td:last-child{color:#1b7a3d}.bm-no td{color:var(--mu)}'+
 '@media(max-width:560px){.bm-row{grid-template-columns:minmax(0,1fr) 100px 84px}.bm-g2{grid-template-columns:1fr}}';document.head.appendChild(s);
window.BMX={panel:panel,plans:plans,check:check};
})();
