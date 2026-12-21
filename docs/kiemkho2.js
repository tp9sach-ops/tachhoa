/* Kiểm kho · hao hụt: nạp báo cáo tồn POS, nhập số thực tế, đối chiếu khớp / lệch,
   TRỪ hàng đã xuất chế biến (NVL thô dùng) và CỘNG thành phẩm chế biến chưa tạo file nhập hàng, lưu nhật ký hao hụt.
   Dùng chung báo cáo tồn của tab Cân kho (sự kiện pos) và nhật ký chế biến (sự kiện cbk).
   Sự kiện mới: hhk (một lần kiểm kho), xhhk (xóa). Không cần sửa Apps Script. */
(function(){
var D=window.KK_DATA,K=window.KKX,V=window.DV,C=window.CKX,N=window.NCX;if(!D||!K||!V||!C||!N)return;
var cn=0,nay=new Date(Date.now()+7*36e5).toISOString().slice(0,10),day=nay,tuBy={},trN=true,cgT=true,flt='all',sq='',dr={},msg=[],hOpen=false,giu=null,NM={};
function r4(n){return Math.round(n*1e4)/1e4}
function dm(s){return s?String(s).split('-').reverse().join('/'):''}
function nz(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase()}
function pnum(v){return N.pn(v)}
function money(n){return Math.round(n).toLocaleString('vi-VN')}
function ten(c){return V.cat[c]?K.item(c).n:(NM[c]||c)}
function bu(c){return V.cat[c]?K.item(c).u:''}
function un(c){return V.cat[c]?V.name(bu(c)):''}
function sl(c,q){return V.cat[c]?V.both(c,q):V.num(q)}
function base(c,u,q){return r4(V.toBase(c,u||bu(c),q))}
function gio(e){var t=e.at?new Date(e.at):null;return t&&!isNaN(t)?t.toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):''}
function allowed(){var m=window.TH_ME;return !m||m.role!=='nhanvien'||(m.quyen||[]).indexOf('kt')>=0}
function save(e,ok){e.id=Date.now()+'-'+Math.random().toString(36).slice(2,6);e.at=new Date().toISOString();e.day=e.day||day;
 google.script.run.withSuccessHandler(function(r){window.E=r;ok()}).withFailureHandler(function(x){msg=['❌ Lưu lỗi: '+((x&&x.message)||'mạng')];view()}).KHO_ghi(window.code,e)}
/* ---------- dữ liệu ---------- */
function pos(){return C.st().pos[cn]}
function tuV(P){return tuBy[cn]||P.day}
function hhs(){var m={};(window.E||[]).forEach(function(e){if(e.t==='hhk')m[e.k]=e;else if(e.t==='xhhk')delete m[e.k]});
 return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return String(b.at).localeCompare(String(a.at))})}
/* hàng đã xuất chế biến trong khoảng [từ ngày, ngày kiểm] */
function cbMove(P){var Z=N.snap(),a=tuV(P),b=day,M={},L=Z.cb.filter(function(e){return e.cn===cn&&e.day>=a&&e.day<=b}).sort(function(x,y){return x.day.localeCompare(y.day)||String(x.at).localeCompare(String(y.at))});
 function g(c){return M[c]=M[c]||{use:0,made:0,notes:[]}}
 L.forEach(function(e){var lk=Z.pk.some(function(d){return d.cb===e.k}),outs=(e.out||[]).map(function(r){return ten(r[0])}).join(', '),inps=(e.inp||[]).map(function(r){return ten(r[0])}).join(', ');
  (e.inp||[]).forEach(function(r){var m=g(r[0]);if(trN)m.use=r4(m.use+r[1]);m.notes.push({k:e.k,day:e.day,t:'inp',q:r[1],txt:outs,app:trN})});
  (e.out||[]).forEach(function(r){var m=g(r[0]),add=cgT&&!lk;if(add)m.made=r4(m.made+r[1]);m.notes.push({k:e.k,day:e.day,t:'out',q:r[1],txt:inps,lk:lk,app:add})})});
 return {M:M,L:L}}
function rowsList(P,cb){var seen={},R=[];P.rows.forEach(function(r){seen[r[0]]=1;if(r[3])NM[r[0]]=r[3];R.push({c:r[0],pos:r[1],val:r[2]||0})});
 Object.keys(cb.M).forEach(function(c){if(!seen[c])R.push({c:c,pos:0,val:0})});return R}
function giaB(x){var g=K.gia(x.c);if(g!=null&&g>0)return g;return x.pos>0&&x.val>0?x.val/x.pos:null}
function draft(){if(dr[cn])return dr[cn];var d={};try{var t=localStorage.getItem('hh_dem_'+cn);if(t)d=JSON.parse(t)||{}}catch(x){}return dr[cn]=d}
function keep(){try{localStorage.setItem('hh_dem_'+cn,JSON.stringify(dr[cn]||{}))}catch(x){}}
function calc(x,d,cb){var m=cb.M[x.c]||{use:0,made:0,notes:[]},exp=r4(x.pos-m.use+m.made),dd=d[x.c],q=dd?pnum(dd.q||''):null,o={exp:exp,m:m,st:'none'};
 if(q==null)return o;if(isNaN(q)||q<0){o.st='bad';return o}
 o.act=V.cat[x.c]?base(x.c,dd.u||bu(x.c),q):q;o.df=r4(o.act-exp);o.st=Math.abs(o.df)<=1e-4?'ok':(o.df<0?'thieu':'thua');return o}
function tong(R,cb){var d=draft(),t={n:0,ok:0,th:0,tu:0,vth:0,vtu:0,N:R.length,cb:0};
 R.forEach(function(x){var o=calc(x,d,cb);if(cb.M[x.c])t.cb++;if(o.st==='none'||o.st==='bad')return;t.n++;var g=giaB(x)||0;
  if(o.st==='ok')t.ok++;else if(o.st==='thieu'){t.th++;t.vth+=-o.df*g}else{t.tu++;t.vtu+=o.df*g}});return t}
/* ---------- giao diện ---------- */
function ketHtml(x,o){
 if(o.st==='none')return '<span style="color:#78909c">chưa đếm</span>';
 if(o.st==='bad')return '<b style="color:#c62828">số không hợp lệ</b>';
 if(o.st==='ok')return '<b style="color:#1b7f3b">✓ khớp</b>';
 var g=giaB(x),tt=g!=null?' · ≈ '+money(Math.abs(o.df)*g)+' đ':'';
 if(o.st==='thieu')return '<b style="color:#c62828">Không khớp · thiếu '+sl(x.c,-o.df)+'</b><small style="display:block">hao hụt'+tt+'</small>';
 return '<b style="color:#b26a00">Không khớp · thừa '+sl(x.c,o.df)+'</b><small style="display:block">thực tế nhiều hơn dự kiến'+tt+'</small>'}
function noteHtml(c,o){var m=o.m;if(!m.notes.length)return '';
 var h='<small style="display:block;color:#37717f;margin-top:3px">Dự kiến thực tế = tồn POS'+(m.use?' − '+sl(c,m.use)+' đã xuất chế biến':'')+(m.made?' + '+sl(c,m.made)+' thành phẩm chế biến':'')+' = <b>'+sl(c,o.exp)+'</b></small>';
 m.notes.forEach(function(n){h+='<small style="display:block;color:#455a64;border-left:3px solid #9ec5d3;padding-left:6px;margin-top:2px">'+
  (n.t==='inp'?'Đã xuất chế biến ngày '+dm(n.day)+': dùng <b>'+esc(sl(c,n.q))+'</b> để làm '+esc(n.txt)+(n.app?'':' <i>(không trừ)</i>'):
   'Chế biến ngày '+dm(n.day)+' thu được <b>'+esc(sl(c,n.q))+'</b> (từ '+esc(n.txt)+')'+(n.lk?' · đã tạo file nhập hàng, coi như đã nằm trong tồn POS':(n.app?' · chưa tạo file nhập hàng nên cộng vào dự kiến':'')))+
  ' <button data-hh="cb" data-k="'+esc(n.k)+'" data-d="'+n.day+'" style="padding:0 6px;font-size:11.5px;min-height:0">Xem nhật ký chế biến</button></small>'});
 return h}
function rowHtml(x,d,cb){var c=x.c,dd=d[c]||{},o=calc(x,d,cb),su=dd.u||bu(c),us='';
 if(V.cat[c]){var si=V.info(c),a=si.le.concat(si.chan);us=a.length>1?'<select data-hu="'+esc(c)+'" style="max-width:86px">'+a.map(function(y){return '<option value="'+y.u+'"'+(y.u===su?' selected':'')+'>'+esc(V.name(y.u))+'</option>'}).join('')+'</select>':'<small>'+esc(V.name(bu(c)))+'</small>'}
 return '<tr data-c="'+esc(c)+'" data-n="'+esc(nz(ten(c)))+'"><td style="text-align:left"><div style="width:48vw;max-width:360px;white-space:normal;word-break:break-word"><b>'+esc(ten(c))+'</b><small style="display:block;color:'+(x.pos<0?'#c62828':'inherit')+'">Tồn POS: '+sl(c,x.pos)+'</small><span class="hh-nt">'+noteHtml(c,o)+'</span><div class="hh-k ck-m" style="margin-top:3px">'+ketHtml(x,o)+'</div></div></td>'+
 '<td style="white-space:nowrap"><input inputmode="decimal" autocomplete="off" data-hq="'+esc(c)+'" value="'+esc(dd.q||'')+'"> '+us+'</td><td class="hh-k ck-d" style="text-align:left;min-width:200px">'+ketHtml(x,o)+'</td></tr>'}
function visible(x,o,cb){if(flt==='all')return true;if(flt==='cb')return !!cb.M[x.c];if(flt==='dem')return o.st!=='none';if(flt==='lech')return o.st==='thieu'||o.st==='thua';if(flt==='chua')return o.st==='none';return true}
function sumHtml(R,cb){var t=tong(R,cb);return '<b>Đã đếm '+t.n+'/'+t.N+' mã</b> · <span style="color:#1b7f3b">khớp '+t.ok+'</span> · <span style="color:#c62828">thiếu '+t.th+(t.th?' (≈ '+money(t.vth)+' đ)':'')+'</span> · <span style="color:#b26a00">thừa '+t.tu+(t.tu?' (≈ '+money(t.vtu)+' đ)':'')+'</span> · '+t.cb+' mã có chế biến'}
function chip(k,t){return '<button data-hh="flt" data-f="'+k+'" class="'+(flt===k?'pri':'')+'" style="padding:3px 10px;min-height:0;font-size:13px">'+t+'</button> '}
function nhatKy(){var H=hhs();
 var h='<details id="hh-ls" class="nc-cd" style="padding:8px 12px"'+(hOpen?' open':'')+'><summary style="cursor:pointer;font-weight:600">Nhật ký hao hụt đã lưu ('+H.length+')</summary><p style="margin:6px 0"><button data-hh="xnk" class="pri" style="padding:3px 10px;min-height:0;font-size:13px"'+(H.length?'':' disabled')+'>Tải Excel nhật ký hao hụt (tất cả)</button></p>';
 if(!H.length)h+='<p class="nc-mu" style="margin:2px 0;font-size:12.5px">Chưa có lần kiểm kho nào được lưu.</p>';
 H.forEach(function(e){var t={ok:0,th:0,tu:0,vth:0,vtu:0};e.rows.forEach(function(r){var g=r[9]||0;if(Math.abs(r[6])<=1e-4)t.ok++;else if(r[6]<0){t.th++;t.vth+=-r[6]*g}else{t.tu++;t.vtu+=r[6]*g}});
  var le=e.rows.filter(function(r){return Math.abs(r[6])>1e-4}).sort(function(a,b){return a[6]-b[6]});
  h+='<div style="border-top:1px solid #dde5ea;padding:5px 0;font-size:12.5px;line-height:1.35"><b>'+esc(D.kho[e.cn].ten)+'</b> · kiểm ngày '+dm(e.day)+' · '+e.rows.length+' mã · <span style="color:#1b7f3b">khớp '+t.ok+'</span> · <span style="color:#c62828">thiếu '+t.th+(t.th?' ≈ '+money(t.vth)+' đ':'')+'</span> · <span style="color:#b26a00">thừa '+t.tu+(t.tu?' ≈ '+money(t.vtu)+' đ':'')+'</span><small style="display:block;color:#78909c">'+esc(gio(e))+' · '+esc(e.by||'?')+' · chế biến tính từ '+dm(e.tu)+(e.trN?' · đã trừ NVL thô':'')+(e.cgT?' · đã cộng thành phẩm chưa nhập':'')+'</small>'+
  (le.length?'<details><summary style="cursor:pointer">Xem '+le.length+' mã lệch</summary><div class="tw"><table><tr><th>Hàng</th><th>Dự kiến</th><th>Thực tế</th><th>Lệch</th></tr>'+le.map(function(r){var c=r[0];return '<tr><td style="text-align:left;white-space:normal"><b>'+esc(ten(c))+'</b>'+(r[2]||r[3]?'<small>chế biến: '+(r[2]?'− '+esc(sl(c,r[2])):'')+(r[3]?' + '+esc(sl(c,r[3])):'')+'</small>':'')+'</td><td>'+esc(sl(c,r[4]))+'</td><td>'+esc(sl(c,r[5]))+'</td><td style="color:'+(r[6]<0?'#c62828':'#b26a00')+'"><b>'+(r[6]<0?'−':'+')+esc(sl(c,Math.abs(r[6])))+'</b></td></tr>'}).join('')+'</table></div></details>':'')+
  '<div style="margin-top:3px"><button data-hh="mo" data-k="'+esc(e.k)+'" style="padding:2px 8px;font-size:12px;min-height:0">Mở lại</button> <button data-hh="xe" data-k="'+esc(e.k)+'" style="padding:2px 8px;font-size:12px;min-height:0">Tải Excel</button> <button class="del" data-hh="xoa" data-k="'+esc(e.k)+'" style="padding:2px 8px;font-size:12px;min-height:0">Xóa</button></div></div>'});
 return h+'</details>'}
function view(){if(tab!=='hh')return;var m=document.getElementById('m');if(!m)return;
 if(!allowed()){m.innerHTML='<div class="nc"><div class="nc-cd nc-mu">Bạn không có quyền kiểm kho.</div></div>';return}
 var f=giu,s=C.st(),P=s.pos[cn],h='<div class="nc"><div class="nc-cd"><h3>Kiểm kho · hao hụt</h3><p>Tải báo cáo <b>tồn kho hiện tại</b> từ phần mềm bán hàng lên, đi đếm hàng thật rồi nhập số vào cột <b>Thực tế</b>. App so với tồn POS, <b>đã trừ hàng xuất chế biến</b>, báo <b>khớp / không khớp / lệch bao nhiêu</b> và lưu nhật ký hao hụt.</p>'+
 D.kho.map(function(k){return '<button data-hh="cn" data-i="'+k.cn+'" class="'+(k.cn===cn?'pri':'')+'">'+esc(k.ten)+'</button> '}).join('')+
 '<p style="margin:8px 0 2px"><b>1. Nạp báo cáo tồn kho</b> (file BAO_CAO_TON_KHO_HIEN_TAI, dùng chung với tab Cân kho)</p><input type="file" accept=".xlsx,.xls" id="hh-f">'+msg.map(function(t){return '<p>'+esc(t)+'</p>'}).join('')+'</div>';
 if(!P){h+='<div class="nc-cd nc-mu">Chưa có báo cáo tồn kho của '+esc(D.kho[cn].ten)+'. Hãy nạp file ở bước 1.</div>'+nhatKy()+'</div>';m.innerHTML=h;return}
 var cb=cbMove(P),R=rowsList(P,cb),d=draft(),a=tuV(P);
 h+='<div class="nc-cd"><p style="margin:0"><b>Đang dùng báo cáo tồn '+esc(D.kho[cn].ten)+'</b> nạp lúc '+esc(gio(P))+' ('+P.rows.length+' mã)'+(s.moi[cn]!==P?' · <span style="color:#b26a00">file cũ</span> <button data-hh="moi" data-id="'+esc(s.moi[cn].id)+'" style="padding:2px 8px;font-size:12px;min-height:0">Về file mới nhất</button>':'')+'</p><small>Muốn dùng file cũ: vào tab Cân kho › Lịch sử › Chọn.</small>'+
 '<div class="nc-g2 nc-gt"><label>Ngày kiểm<input type="date" id="hh-d" value="'+day+'"></label><label>Tính chế biến từ ngày<input type="date" id="hh-tu" value="'+a+'"></label></div>'+
 '<label class="nc-ck"><input type="checkbox" id="hh-trn"'+(trN?' checked':'')+'> Trừ NVL thô đã xuất chế biến khỏi tồn POS</label>'+
 '<label class="nc-ck"><input type="checkbox" id="hh-cgt"'+(cgT?' checked':'')+'> Cộng thành phẩm chế biến chưa tạo file nhập hàng</label>'+
 '<small>Mặc định tính các phiếu chế biến từ ngày nạp báo cáo tồn đến ngày kiểm. Nếu báo cáo tồn đã gồm cả hàng chế biến trước đó thì để đúng ngày, tránh trừ hai lần.</small>'+
 '<p style="margin:8px 0 0"><b>'+cb.L.length+' phiếu chế biến</b> trong khoảng '+dm(a)+' - '+dm(day)+' <button data-hh="xcb" style="padding:2px 8px;font-size:12px;min-height:0">Tải Excel nhật ký chế biến</button> <button data-hh="cb0" style="padding:2px 8px;font-size:12px;min-height:0">Mở nhật ký chế biến</button></p></div>';
 h+='<div class="nc-cd"><h3>2. Nhập số thực tế · đối chiếu</h3><p id="hh-sum">'+sumHtml(R,cb)+'</p><p>'+chip('all','Tất cả')+chip('cb','Có chế biến')+chip('dem','Đã đếm')+chip('lech','Lệch')+chip('chua','Chưa đếm')+' <input id="hh-s" placeholder="Tìm tên hàng" value="'+esc(sq)+'" style="width:150px"></p>'+
 '<p><button class="pri" data-hh="luu">Lưu kiểm kho · nhật ký hao hụt</button> <button data-hh="xkq">Tải Excel kết quả</button></p>'+
 '<div class="tw"><table id="hh-t"><tr><th>Hàng</th><th>Thực tế</th><th class="ck-d">Kết quả</th></tr>'+R.filter(function(x){return visible(x,calc(x,d,cb),cb)}).map(function(x){return rowHtml(x,d,cb)}).join('')+'</table></div>'+
 '<p><button class="pri" data-hh="luu">Lưu kiểm kho · nhật ký hao hụt</button> <button data-hh="xkq">Tải Excel kết quả</button></p></div>'+nhatKy()+'</div>';
 m.innerHTML=h;var k=nz(sq);if(k)[].forEach.call(document.querySelectorAll('#hh-t tr[data-n]'),function(r){r.style.display=r.dataset.n.indexOf(k)>=0?'':'none'});
 if(f)[].some.call(document.querySelectorAll('#hh-t [data-hq]'),function(i){if(i.dataset.hq!==f[0])return false;i.focus({preventScroll:true});try{i.setSelectionRange(f[1],f[1])}catch(x){}return true});giu=null}
function lamMoi(c){var P=pos();if(!P)return;var cb=cbMove(P),R=rowsList(P,cb),x=R.filter(function(y){return y.c===c})[0],tr=document.querySelector('#hh-t tr[data-c="'+c.replace(/"/g,'\\"')+'"]');if(!x||!tr)return;
 var o=calc(x,draft(),cb);[].forEach.call(tr.querySelectorAll('.hh-k'),function(e){e.innerHTML=ketHtml(x,o)});var u=document.getElementById('hh-sum');if(u)u.innerHTML=sumHtml(R,cb);keep()}
/* ---------- lưu · mở · xóa ---------- */
function luu(){var P=pos();if(!P){msg=['❌ Chưa có báo cáo tồn kho.'];return view()}
 var cb=cbMove(P),R=rowsList(P,cb),d=draft(),rows=[],bad=0,co={};
 R.forEach(function(x){co[x.c]=1;var dd=d[x.c];if(!dd)return;var q=pnum(dd.q||'');if(q==null)return;if(isNaN(q)||q<0){bad++;return}
  var o=calc(x,d,cb),m=o.m;rows.push([x.c,x.pos,m.use,m.made,o.exp,o.act,o.df,q,dd.u||bu(x.c),r4(giaB(x)||0)])});
 if(bad){msg=['❌ Có '+bad+' ô số thực tế không hợp lệ, sửa trước khi lưu.'];return view()}
 if(!rows.length){msg=['❌ Chưa nhập số thực tế nào.'];return view()}
 var k='HH-'+cn+'-'+day,cu=hhs().filter(function(e){return e.k===k})[0];
 if(cu)cu.rows.forEach(function(r){if(!rows.some(function(y){return y[0]===r[0]}))rows.push(r)});
 var e={t:'hhk',k:k,cn:cn,day:day,posId:P.id,posDay:P.day,tu:tuV(P),trN:trN,cgT:cgT,rows:rows,cbl:cb.L.map(function(x){return [x.k,x.day,(x.out||[]).map(function(r){return ten(r[0])}).join(', ')]})};
 save(e,function(){msg=['✅ Đã lưu nhật ký kiểm kho '+D.kho[cn].ten+' ngày '+dm(day)+': '+rows.length+' mã'];view()})}
function moLai(k){var e=hhs().filter(function(x){return x.k===k})[0];if(!e)return;
 hoi('Mở lại kiểm kho '+D.kho[e.cn].ten+' ngày '+dm(e.day)+' để xem, sửa và lưu? Số đang nhập dở của cửa hàng này sẽ được thay bằng số đã lưu.',null,function(){
  cn=e.cn;day=e.day;tuBy[cn]=e.tu;trN=!!e.trN;cgT=!!e.cgT;var d={};e.rows.forEach(function(r){d[r[0]]={q:String(r[7]).replace('.',','),u:r[8]}});dr[cn]=d;keep();
  var p=C.st().hist.filter(function(x){return x.id===e.posId&&x.cn===e.cn})[0];if(p)C.chonFile(p.id);
  msg=['✅ Đã mở kiểm kho ngày '+dm(day)+(p?'':'. Báo cáo tồn lúc kiểm đã bị xóa, đang dùng báo cáo hiện tại')+'. Sửa xong bấm Lưu.'];view()})}
function xoa(k){var e=hhs().filter(function(x){return x.k===k})[0];if(!e)return;
 hoi('Xóa nhật ký kiểm kho '+D.kho[e.cn].ten+' ngày '+dm(e.day)+' ('+e.rows.length+' mã)?',null,function(){save({t:'xhhk',k:e.k,day:e.day},function(){msg=['✅ Đã xóa nhật ký kiểm kho ngày '+dm(e.day)];view()})})}
/* ---------- Excel ---------- */
function sh(wb,n,A,w){var s=XLSX.utils.aoa_to_sheet(A);s['!cols']=A[0].map(function(_,j){return {wch:(w&&w[j])||16}});XLSX.utils.book_append_sheet(wb,s,n)}
function kl(df){return Math.abs(df)<=1e-4?'Khớp':(df<0?'Thiếu (hao hụt)':'Thừa')}
function xuatKq(){var P=pos();if(!P)return;window.thLoadX(function(){var cb=cbMove(P),R=rowsList(P,cb),d=draft(),A=[['Mã','Tên hàng','Đơn vị chuẩn','Tồn POS','Đã xuất chế biến (trừ)','Thành phẩm chế biến (cộng)','Dự kiến thực tế','Thực tế đếm','Chênh lệch','Kết luận','Đơn giá','Giá trị chênh lệch','Ghi chú chế biến']];
  R.forEach(function(x){var o=calc(x,d,cb);if(o.st==='none'||o.st==='bad')return;var g=giaB(x)||0;
   A.push([x.c,ten(x.c),un(x.c),x.pos,o.m.use,o.m.made,o.exp,o.act,o.df,kl(o.df),r4(g),Math.round(o.df*g),o.m.notes.map(function(n){return (n.t==='inp'?'Ngày '+dm(n.day)+' dùng '+V.num(n.q)+' làm '+n.txt:'Ngày '+dm(n.day)+' thu '+V.num(n.q)+' từ '+n.txt)}).join('; ')])});
  if(A.length<2){msg=['Chưa nhập số thực tế nào để xuất.'];return view()}
  var B=[['Ngày','Mã phiếu chế biến','Thành phẩm','NVL thô dùng (định lượng)']];cb.L.forEach(function(e){B.push([dm(e.day),e.k,(e.out||[]).map(function(r){return ten(r[0])+' '+V.num(r[1])}).join(', '),(e.inp||[]).map(function(r){return ten(r[0])+' '+V.num(r[1])}).join(', ')])});
  var wb=XLSX.utils.book_new();sh(wb,'Kiểm kho',A,[14,32,12,12,14,14,14,12,12,16,10,14,60]);sh(wb,'Chế biến trong kỳ',B,[12,20,40,70]);
  window.thWriteXlsx(wb,'KIEM_KHO_'+D.kho[cn].ma+'_'+day.replace(/-/g,'')+'.xlsx')},function(){})}
function nkRows(H){var A=[['Ngày kiểm','Cửa hàng','Mã','Tên hàng','Đơn vị chuẩn','Tồn POS','Đã xuất chế biến (trừ)','Thành phẩm chế biến (cộng)','Dự kiến thực tế','Thực tế đếm','Chênh lệch','Kết luận','Đơn giá','Giá trị chênh lệch','Chế biến tính từ ngày']],T={};
  
 H.forEach(function(e){e.rows.forEach(function(r){var g=r[9]||0;A.push([dm(e.day),D.kho[e.cn].ten,r[0],ten(r[0]),un(r[0]),r[1],r[2],r[3],r[4],r[5],r[6],kl(r[6]),g,Math.round(r[6]*g),dm(e.tu)]);
  var t=T[e.cn+'|'+r[0]]=T[e.cn+'|'+r[0]]||{cn:e.cn,c:r[0],th:0,tu:0,n:0,v:0};t.n++;if(r[6]<-1e-4){t.th=r4(t.th-r[6]);t.v+=-r[6]*g}else if(r[6]>1e-4)t.tu=r4(t.tu+r[6])})});
 var B=[['Cửa hàng','Mã','Tên hàng','Đơn vị chuẩn','Số lần kiểm','Tổng hao hụt (thiếu)','Tổng thừa','Giá trị hao hụt']];
 Object.keys(T).map(function(k){return T[k]}).sort(function(a,b){return b.v-a.v}).forEach(function(t){B.push([D.kho[t.cn].ten,t.c,ten(t.c),un(t.c),t.n,t.th,t.tu,Math.round(t.v)])});return {A:A,B:B}}
function xuatNk(list,name){window.thLoadX(function(){var x=nkRows(list),wb=XLSX.utils.book_new();sh(wb,'Nhật ký hao hụt',x.A,[12,24,14,32,12,12,14,14,14,12,12,16,10,14,14]);sh(wb,'Tổng hợp theo mã',x.B,[24,14,32,12,10,16,12,14]);window.thWriteXlsx(wb,name)},function(){})}
/* ---------- sự kiện ---------- */
document.addEventListener('click',function(e){var b=e.target.closest('[data-hh]');if(!b)return;var a=b.dataset.hh;
 if(a==='cn'){cn=+b.dataset.i;view()}else if(a==='luu')luu();else if(a==='xkq')xuatKq();
 else if(a==='flt'){flt=b.dataset.f;view()}
 else if(a==='moi'){C.chonFile(b.dataset.id);view()}
 else if(a==='mo')moLai(b.dataset.k);else if(a==='xoa')xoa(b.dataset.k);
 else if(a==='xnk')xuatNk(hhs(),'NHAT_KY_HAO_HUT.xlsx');
 else if(a==='xe'){var z=hhs().filter(function(x){return x.k===b.dataset.k});if(z.length)xuatNk(z,'HAO_HUT_'+D.kho[z[0].cn].ma+'_'+z[0].day.replace(/-/g,'')+'.xlsx')}
 else if(a==='xcb'){if(N.xuatSo)N.xuatSo()}
 else if(a==='cb0'){N.goCb(null,cn,tuV(pos()||{day:day}))}
 else if(a==='cb'){N.goCb(b.dataset.k,cn,b.dataset.d)}});
document.addEventListener('input',function(e){var t=e.target;
 if(t.dataset&&t.dataset.hq!=null){var d=draft(),c=t.dataset.hq;d[c]=d[c]||{q:'',u:bu(c)};d[c].q=t.value;lamMoi(c)}
 else if(t.id==='hh-s'){sq=t.value;var k=nz(sq);[].forEach.call(document.querySelectorAll('#hh-t tr[data-n]'),function(r){r.style.display=!k||r.dataset.n.indexOf(k)>=0?'':'none'})}});
document.addEventListener('change',function(e){var t=e.target;if(tab!=='hh')return;
 if(t.dataset&&t.dataset.hu!=null){var d=draft(),c=t.dataset.hu;d[c]=d[c]||{q:'',u:''};d[c].u=t.value;return lamMoi(c)}
 if(t.id==='hh-d'){day=t.value||day;return view()}
 if(t.id==='hh-tu'){var P=pos();if(t.value&&P)tuBy[cn]=t.value;return view()}
 if(t.id==='hh-trn'){trN=t.checked;return view()}
 if(t.id==='hh-cgt'){cgT=t.checked;return view()}
 if(t.id==='hh-f'&&t.files.length){msg=[];C.nap(t.files,function(){msg=C.log().slice();view()})}});
document.addEventListener('toggle',function(e){if(e.target&&e.target.id==='hh-ls')hOpen=e.target.open},true);
(function(){var s=document.createElement('style');s.textContent='#hh-t input[data-hq]{width:150px!important}@media(max-width:699px){#hh-t input[data-hq]{display:block;width:112px!important;margin-bottom:4px}}';document.head.appendChild(s)})();
var old=window.ve;
window.ve=function(){var a=document.activeElement;giu=tab==='hh'&&a&&a.dataset&&a.dataset.hq!=null?[a.dataset.hq,a.selectionStart]:null;try{old()}catch(x){console.error(x)}if(tab==='hh')view()};
})();
