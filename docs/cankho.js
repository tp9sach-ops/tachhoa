/* Cân kho: chọn nhiều file một lần, app tự nhận loại, lưu, cảnh báo, tạo file cân kho. */
(function(){
var D=window.KK_DATA,K=window.KKX,V=window.DV;if(!D||!K||!V)return;
var cn=0,log=[],days=1,day=new Date(Date.now()+7*36e5).toISOString().slice(0,10),wait=[];
var TRUNG={NVLTSGAO:'5YDTMM7ZUFAF',NVLTSOLONG:'3BUUPDRPESAT'},SAIKG={NVLKEMCHEESE:1,NVL3Q:1};
function r4(n){return Math.round(n*1e4)/1e4}
function dm(s){return s.split('-').reverse().join('/')}
function iso(s){var m=String(s||'').match(/(\d\d)\/(\d\d)\/(\d{4})/);return m?m[3]+'-'+m[2]+'-'+m[1]:day}
function kho(s){var k=D.kho.filter(function(x){return String(s).indexOf(x.ma)>=0})[0];return k?k.cn:null}
function base(c,u,q){return r4(V.toBase(c,u||V.cat[c].u,q))}
function sum(m,c,q){m[c]=r4((m[c]||0)+q)}
function arr(m){return Object.keys(m).map(function(c){return [c,m[c]]})}
function ten(c){return V.cat[c]?K.item(c).n:c}
function sl(c,q){return V.num(q)+' '+(V.cat[c]?V.name(K.item(c).u):'')}
function rows(ws){return XLSX.utils.sheet_to_json(ws,{header:1,defval:null})}
function phieu(loai,i,d,key,m,note){return {t:'pk',k:'CK-'+loai+'-'+i+'-'+key,loai:loai,cn:i,day:d,note:note,cs:[],rows:arr(m).map(function(r){return [r[0],r[1],r[1],null,'',null]})}}
function st(){var s={pos:{},tdk:{},nm:{},kk:{},ct:null,sale:{}};(window.E||[]).forEach(function(e){
 if(e.t==='pos')s.pos[e.cn]=e;else if(e.t==='pk'&&e.loai==='tdk')s.tdk[e.cn]=e;else if(e.t==='pk'&&e.snap)s.kk[e.cn]=e;
 else if(e.t==='ckn')s.nm[e.cn+'|'+e.so]=e;else if(e.t==='ctp')s.ct=e;else if(e.t==='gi')s.sale[e.cn]=e});return s}
function save(e,ok){e.id=Date.now()+'-'+Math.random().toString(36).slice(2,6);e.at=new Date().toISOString();e.day=e.day||day;
 google.script.run.withSuccessHandler(function(r){window.E=r;ok()}).withFailureHandler(function(x){log.push('❌ Lưu lỗi: '+x.message);view()}).KHO_ghi(window.code,e)}
function chain(L,done){var e=L.shift();if(!e)return done();save(e,function(){chain(L,done)})}
/* ---------- nhận loại file ---------- */
function read(wb,name){var R=rows(wb.Sheets[wb.SheetNames[0]]),a=String((R[0]||[])[0]||''),h=(R[0]||[]).map(String);
 if(/BÁO CÁO TỒN KHO/i.test(a)){var out=[];wb.SheetNames.forEach(function(s){var i=kho(s);if(i==null)return;
   var L=rows(wb.Sheets[s]).filter(function(r){return r[0]&&typeof r[6]==='number'}).map(function(r){return [String(r[0]),r4(r[6])]});
   out.push({t:'pos',cn:i,rows:L,name:name});log.push('✅ '+name+': tồn kho '+D.kho[i].ten+', '+L.length+' mã')});return {p:1,ev:out}}
 if(/Phiếu nhập mua/i.test(a)){var ev=[],n=0,fake=0;wb.SheetNames.forEach(function(s){var X=rows(wb.Sheets[s]),i=null,d=day,m={},on=false,bu=false;
   X.forEach(function(r){if(r[0]==='Kho nhập')i=kho(r[1]);if(r[0]==='Thời gian nhập')d=iso(r[1]);
    if(r[0]==='#'){on=true;return}var c=r[1];if(on&&typeof r[0]==='number'&&V.cat[c]){sum(m,c,base(c,r[3],r[5]));if(/cân kho/i.test(r[11]||''))bu=true}});
   if(i==null)return;n++;ev.push({t:'ckn',cn:i,so:s,day:d,bu:bu,rows:arr(m)});if(bu)fake++;else ev.push(phieu('nhap',i,d,s,m,'Phiếu '+s))});
  log.push('✅ '+name+': '+n+' phiếu nhập'+(fake?' ('+fake+' phiếu cân kho âm, không tính là hàng mua)':''));return {p:1,ev:ev}}
 if(a==='Sản phẩm'){var ct=R.slice(2).filter(function(r){return r[0]&&r[3]&&r[12]!=='Ngừng hoạt động'}).map(function(r){return [r[0],r[3],r[5],r[6]]});
  log.push('✅ '+name+': công thức, '+ct.length+' dòng');return {p:0,ev:[{t:'ctp',rows:ct}]}}
 if(a==='Mã'&&h.indexOf('Số lượng')>=0){wait.push({name:name,rows:R.slice(2).filter(function(r){return r[0]&&r[4]>0}),cn:''});return {p:2,ev:[]}}
 if(/^Mã hàng/.test(a)){var dem=wb.SheetNames[0]==='Đếm kho',M={},d2=day,q=h.indexOf('Số lượng'),kc=h.indexOf('Mã kho'),skip=0;
  R.slice(1).forEach(function(r){var c=r[0];if(!c||typeof r[q]!=='number')return;if(!V.cat[c]){skip++;return}
   var i=kc>=0?kho(r[kc]):null;if(i==null)i=dem?kho(name):cn;M[i]=M[i]||{};sum(M[i],c,base(c,r[2],r[q]));if(!dem&&r[9])d2=iso(r[9])});
  var o=[];Object.keys(M).forEach(function(i){i=+i;var P=st().pos[i],e=phieu(dem?'kk':'tdk',i,dem?day:d2,dem?day:'goc',M[i],'Nạp từ '+name);
   if(dem){if(!P){log.push('❌ '+name+': chưa có báo cáo tồn kho của '+D.kho[i].ten+', nạp báo cáo cùng lúc.');return}e.snap={};P.rows.forEach(function(r){e.snap[r[0]]=r[1]})}
   o.push(e);log.push('✅ '+name+': '+(dem?'số đếm ':'tồn đầu kỳ ')+D.kho[i].ten+', '+e.rows.length+' mã'+(skip?' (bỏ qua '+skip+')':''))});return {p:dem?3:1,ev:o}}
 log.push('❌ '+name+': không nhận ra loại file');return {p:9,ev:[]}}
function nap(files){log=['Đang đọc...'];view();window.thLoadX(function(){Promise.all([].map.call(files,function(f){return f.arrayBuffer().then(function(b){return [f.name,XLSX.read(b)]})})).then(function(L){
  log=[];var rank=function(w){var a=String((rows(w.Sheets[w.SheetNames[0]])[0]||[])[0]);return /BÁO CÁO/.test(a)?0:w.SheetNames[0]==='Đếm kho'?2:1};
  L.sort(function(x,y){return rank(x[1])-rank(y[1])});
  (function next(k){if(k>=L.length)return view();var x=read(L[k][1],L[k][0]);chain(x.ev,function(){next(k+1)})})(0)})},function(){log=['❌ Không tải được thư viện Excel'];view()})}
function luuBan(){var s=st(),ct={};(s.ct?s.ct.rows:[]).forEach(function(r){(ct[r[0]]=ct[r[0]]||[]).push(r)});
 if(wait.some(function(w){return w.cn===''})){log=['❌ Chọn cửa hàng cho từng file xuất bán.'];return view()}
 var by={};wait.forEach(function(w){var i=+w.cn,o=by[i]=by[i]||{m:{},mon:0,miss:0};
  function add(c,u,q){c=TRUNG[c]||c;if(!V.cat[c])return;if(u==='KG'&&SAIKG[c])u='GR';sum(o.m,c,base(c,u,q/days))}
  w.rows.forEach(function(r){var c=r[0];if(ct[c]){o.mon++;ct[c].forEach(function(x){add(x[1],x[2],x[3]*r[4])})}else if(V.cat[TRUNG[c]||c])add(c,r[2],r[4]);else o.miss++})});
 log=[];var ev=Object.keys(by).map(function(i){var o=by[i];log.push('✅ Xuất bán '+D.kho[i].ten+': '+arr(o.m).length+' nguyên liệu'+(o.mon?', 🔴 '+o.mon+' món POS chưa trừ nguyên liệu (đã tính theo công thức)':'')+(o.miss?', bỏ qua '+o.miss+' dòng (món chưa có công thức hoặc mã lạ)':''));return {t:'gi',cn:+i,day:day,rows:arr(o.m),name:'Cân kho'}});
 wait=[];chain(ev,view)}
/* ---------- phân tích ---------- */
function phanTich(){var s=st(),P=s.pos[cn];if(!P)return null;var T={},N={},kk=s.kk[cn];
 if(s.tdk[cn])s.tdk[cn].rows.forEach(function(r){T[r[0]]=r[1]});
 Object.keys(s.nm).forEach(function(k){var e=s.nm[k];if(e.cn===cn)e.rows.forEach(function(r){sum(N,r[0],r[1])})});
 return P.rows.map(function(r){var c=r[0],q=r[1],t=T[c],n=N[c]||0,dem=null;if(kk)kk.rows.forEach(function(x){if(x[0]===c)dem=x[1]});
  var o={c:c,q:q,t:t,n:n,d:dem!=null&&kk.snap[c]!=null?r4(dem-kk.snap[c]):null,lv:0,why:'',how:''};
  if(q<-1e-6){o.lv=2;o.why='Âm: đã xuất bán nhiều hơn số đã nhập';o.how=(t==null?'Chưa có tồn đầu kỳ. ':'Kiểm tra phiếu nhập còn thiếu và quy đổi đơn vị. ')+'Nạp file bù về 0, sau đó đếm thực tế.'}
  else if(s.tdk[cn]&&t!=null&&q>t+n+1e-3){o.lv=1;o.why='Lệch: tồn POS cao hơn tồn đầu kỳ + nhập '+sl(c,r4(q-t-n));o.how='Có thể nhập trùng phiếu, sai đơn vị, hoặc còn phiếu nhập chưa nạp. Đếm lại mã này.'}
  return o}).sort(function(a,b){return b.lv-a.lv||a.q-b.q})}
/* ---------- xuất file ---------- */
function xuat(kieu){window.thLoadX(function(){var L=phanTich(),ma=D.kho[cn].ma,wb=XLSX.utils.book_new(),name;
 function sh(n,A){var w=XLSX.utils.aoa_to_sheet(A);w['!cols']=A[0].map(function(){return {wch:22}});XLSX.utils.book_append_sheet(wb,w,n)}
 function z(c,q){var x=K.xrow([c,q],K.gia(c)||0,q);return x}
 function mua(A){return [['Mã hàng hóa (*)','Tên hàng hoá','Mã đơn vị tính (*)','Tên đơn vị tính','Số lượng (*)','Đơn giá','Giảm giá (%)','Tiền giảm giá','Vat','Tiền vat','Ghi chú','Tổng'],['item_id','item_name','unit_id','unit_name','quantity','price','discount','discount_amount','vat','amount_vat','note','sub_total']].concat(A.map(function(r){var x=z(r[0],r[1]);return [r[0],ten(r[0]),x.u,V.name(x.u),x.q,x.g,'','','','',r[2],'']}))}
 var am=L.filter(function(o){return o.q<-1e-6&&V.cat[o.c]});
 if(kieu==='nm'){sh('Dữ liệu dùng để import',mua(am.map(function(o){return [o.c,-o.q,'Nhập cân kho âm']})));name='NHAP_MUA_VE_0_'}
 else if(kieu==='tdk'){sh('Dữ liệu dùng để import',[['Mã hàng hóa(*)','Tên hàng hoá','Mã đơn vị tính(*)','Số lượng','Giá']].concat(am.map(function(o){var x=z(o.c,-o.q);return [o.c,ten(o.c),x.u,x.q,x.g]})));name='TON_DAU_KY_VE_0_'}
 else if(kieu==='dem'){sh('Đếm kho',[['Mã hàng hóa(*)','Tên hàng hoá','Mã đơn vị tính(*)','Số lượng','Tồn POS tham khảo']].concat(L.filter(function(o){return V.cat[o.c]}).map(function(o){return [o.c,ten(o.c),K.item(o.c).u,null,o.q]})));name='PHIEU_DEM_'}
 else{var up=L.filter(function(o){return o.d>1e-4}),down=L.filter(function(o){return o.d<-1e-4});
  if(up.length)sh('Dữ liệu dùng để import',mua(up.map(function(o){return [o.c,o.d,'Cân theo số đếm']})));
  if(down.length)sh('Can xuat giam',[['Mã','Tên','Đơn vị','Số cần giảm']].concat(down.map(function(o){return [o.c,ten(o.c),V.name(K.item(o.c).u),-o.d]})));
  if(!up.length&&!down.length){log=['Số đếm khớp, không cần cân.'];return view()}name='CAN_THEO_DEM_'}
 window.thWriteXlsx(wb,name+ma+'_'+day.replace(/-/g,'')+'.xlsx')},function(){})}
/* ---------- giao diện ---------- */
function view(){if(tab!=='cankho')return;var s=st(),L=phanTich(),h='<div class="nc"><div class="nc-cd"><h3>1. Nạp file</h3><p>Chọn <b>tất cả file cùng lúc</b>: báo cáo tồn kho, nhập mua, tồn đầu kỳ, xuất bán (GOOD_ISSUE), công thức, phiếu đếm.</p><input type="file" multiple accept=".xlsx,.xls" id="ck-f">';
 if(wait.length)h+='<h4>Chọn cửa hàng cho file xuất bán</h4>'+wait.map(function(w,j){return '<p>'+esc(w.name)+' ('+w.rows.length+' dòng)<br><select data-w="'+j+'"><option value="">Chọn cửa hàng</option>'+D.kho.map(function(k){return '<option value="'+k.cn+'"'+(String(k.cn)===w.cn?' selected':'')+'>'+esc(k.ten)+'</option>'}).join('')+'</select></p>'}).join('')+'<p><label>Ngày bán cuối <input type="date" id="ck-d" value="'+day+'"></label> <label>File gộp mấy ngày <input type="number" min="1" id="ck-n" value="'+days+'" style="width:70px"></label></p><button class="pri" data-ck="ban">Lưu số bán</button>';
 h+=log.map(function(t){return '<p>'+esc(t)+'</p>'}).join('')+'</div><div class="nc-cd"><h3>2. Tồn kho hiện tại</h3>'+D.kho.map(function(k){return '<button data-ck="cn" data-i="'+k.cn+'" class="'+(k.cn===cn?'pri':'')+'">'+esc(k.ten)+'</button> '}).join('');
 if(!L)h+='<p>Chưa có báo cáo tồn kho của cửa hàng này.</p></div>';
 else{var P=s.pos[cn],am=L.filter(function(o){return o.lv===2}).length,le=L.filter(function(o){return o.lv===1}).length;
  h+='<p>Theo báo cáo nạp ngày '+dm(P.day)+' (đã trừ xuất bán): <b style="color:#c62828">'+am+' mã âm</b>, <b style="color:#b26a00">'+le+' mã lệch</b>, '+(L.length-am-le)+' mã còn lại.'+(s.tdk[cn]?'':'<br><b style="color:#c62828">Chưa có tồn đầu kỳ.</b>')+'</p><div class="tw"><table><tr><th>Hàng</th><th>Tồn hiện tại</th></tr>'+L.map(function(o){return '<tr'+(o.lv===2?' style="background:#fdecea"':o.lv?' style="background:#fff4e0"':'')+'><td style="text-align:left;white-space:normal"><b>'+esc(ten(o.c))+'</b><small style="display:block">Đầu kỳ '+(o.t==null?'–':sl(o.c,o.t))+' · nhập '+sl(o.c,o.n)+'</small>'+(o.why?'<small style="display:block">'+esc(o.why)+'. '+esc(o.how)+'</small>':'')+'</td><td style="color:'+(o.q<0?'#c62828':'inherit')+'"><b>'+sl(o.c,o.q)+'</b></td></tr>'}).join('')+'</table></div></div>';
  h+='<div class="nc-cd"><h3>3. Cân kho</h3><ol><li>Kho âm: tải file về 0 (<b>chỉ chọn một trong hai</b>) và import vào phần mềm bán hàng một lần. Sau đó xuất lại báo cáo tồn và nạp.</li><li>Tải phiếu đếm, đếm thực tế (hết hàng ghi 0, chưa đếm để trống). Nạp phiếu cùng báo cáo tồn xuất đúng lúc đếm, không đổi tên file.</li><li>Tải file cân theo số đếm và import. Bán tiếp sau lúc đếm không làm sai số chênh.</li></ol>'+(am?'<button data-ck="nm">File nhập mua về 0</button> <button data-ck="tdk">File tồn đầu kỳ về 0</button> ':'')+'<button data-ck="dem">Phiếu đếm thực tế</button> '+(s.kk[cn]?'<button data-ck="can">File cân theo số đếm</button> ':'')+'<button data-ck="dh" class="pri">Sang dự kiến đặt hàng</button></div>'}
 document.getElementById('m').innerHTML=h+'</div>'}
document.addEventListener('click',function(e){var b=e.target.closest('[data-ck]');if(!b)return;var a=b.dataset.ck;
 if(a==='tab'){tab='cankho';ve()}else if(a==='cn'){cn=+b.dataset.i;view()}else if(a==='ban')luuBan();else if(a==='dh'){tab='dh';ve()}else xuat(a)});
document.addEventListener('change',function(e){var t=e.target;if(t.id==='ck-f'&&t.files.length)nap(t.files);else if(t.dataset.w)wait[t.dataset.w].cn=t.value;else if(t.id==='ck-d')day=t.value||day;else if(t.id==='ck-n')days=Math.max(1,+t.value||1)});
var old=window.ve;
window.ve=function(){try{old()}catch(x){console.error(x)}var m=window.TH_ME,n=document.getElementById('nav');if(m&&m.role==='nhanvien')return;
 if(n&&!n.querySelector('[data-ck=tab]'))n.insertAdjacentHTML('beforeend','<button data-ck="tab" class="'+(tab==='cankho'?'on':'')+'"><svg viewBox="0 0 24 24"><path d="M12 4v16M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/></svg><span>Cân kho</span></button>');view()};
window.ve();
})();
