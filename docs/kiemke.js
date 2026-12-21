/* Kiểm kho cuối ngày theo file kiểm kê của iPOS (nằm trong Kiểm tồn › Kiểm cuối ngày).
   Tải file (mã, tên, đơn vị, số lượng tồn) → nhập số thực tế → hao hụt, chi phí → xuất file đúng mẫu nhập kiểm kê.
   Dự kiến = tồn trong file − NVL thô đã xuất chế biến + thành phẩm chế biến chưa tạo file nhập hàng.
   Sự kiện: kke (một lần kiểm), xkke (xóa). Số đang nhập dở giữ trên máy: kke_<cửa hàng>. */
(function(){
var D=window.KK_DATA,K=window.KKX,V=window.DV,N=window.NCX;if(!D||!K||!V)return;
var S={},msg='',fil='all',sq='',grp='',hOpen=false,EXP=null;
function cn(){return +document.getElementById('cn').value}
function ngay(){return document.getElementById('ngay').value}
function dm(s){return s?String(s).split('-').reverse().join('/'):''}
function r4(n){return Math.round(n*1e4)/1e4}
function r6(n){return Math.round(n*1e6)/1e6}
function nz(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase()}
function money(n){return Math.round(n).toLocaleString('vi-VN')}
function pnum(v){if(N&&N.pn)return N.pn(v);v=String(v).trim().replace(',','.');return v===''?null:Number(v)}
function meta(r){var c=r[0],it=V.cat[c];return {c:c,n:it?it.n:r[1],u:r[2],g:it?it.g:'Ngoài danh mục',book:r[3]}}
function st(){var i=cn();if(S[i])return S[i];var s=null;try{s=JSON.parse(localStorage.getItem('kke_'+i)||'null')}catch(x){}return S[i]=s||{rows:[],d:{},name:'',day:ngay(),tu:ngay(),cb:true,note:''}}
function keep(){try{localStorage.setItem('kke_'+cn(),JSON.stringify(st()))}catch(x){}}
/* hệ số đổi đơn vị u sang đơn vị trong file */
function hs(m,u){if(!u||u===m.u||!V.cat[m.c])return 1;var f=V.toBase(m.c,m.u,1);return f?V.toBase(m.c,u,1)/f:1}
function donVi(m){var L=[m.u];if(V.cat[m.c])V.units(m.c).forEach(function(x){if(x.f>0&&L.indexOf(x.u)<0)L.push(x.u)});return L}
function gia(m){var g=K.gia(m.c);if(g==null||!V.cat[m.c])return null;return g*V.toBase(m.c,m.u,1)}
function cheBien(){var s=st(),M={};if(!s.cb||!N||!N.snap)return M;var Z=N.snap(),i=cn();
 Z.cb.forEach(function(e){if(e.cn!==i||e.day<s.tu||e.day>s.day)return;var lk=Z.pk.some(function(d){return d.cb===e.k});
  function g(c){return M[c]=M[c]||{use:0,made:0,t:[]}}
  (e.inp||[]).forEach(function(r){var x=g(r[0]);x.use+=r[1];x.t.push({k:e.k,day:e.day,q:r[1],w:'xuất dùng làm '+(e.out||[]).map(function(o){return V.cat[o[0]]?V.cat[o[0]].n:o[0]}).join(', ')})});
  if(!lk)(e.out||[]).forEach(function(r){var x=g(r[0]);x.made+=r[1];x.t.push({k:e.k,day:e.day,q:r[1],w:'thu được từ chế biến (chưa tạo file nhập hàng)'})})});
 return M}
function calc(r,CB){var m=meta(r),s=st(),x=s.d[m.c]||{},f=V.cat[m.c]?1/(V.toBase(m.c,m.u,1)||1):1,cb=CB[m.c],
 use=cb?r4(cb.use*f):0,made=cb?r4(cb.made*f):0,o={m:m,use:use,made:made,cb:cb,f:f,st:'none',u:x.u||m.u,q:x.q||''};
 o.exp=m.book==null?null:r6(m.book-use+made);var q=pnum(o.q);if(q==null)return o;
 if(isNaN(q)||q<0){o.st='bad';return o}
 o.act=r6(q*hs(m,o.u));var g=gia(m);o.g=g;if(o.exp==null){o.st='dem';return o}
 o.df=r6(o.act-o.exp);o.tien=g==null?0:o.df*g;o.st=Math.abs(o.df)<=1e-4?'ok':o.df<0?'thieu':'thua';return o}
function all(){var CB=cheBien();return st().rows.map(function(r){return calc(r,CB)})}
function so(q,u){return V.num(q)+' '+V.name(u)}
function ket(o){if(o.st==='none')return '<span style="color:#78909c">chưa đếm</span>';if(o.st==='bad')return '<b style="color:#c62828">số không hợp lệ</b>';
 if(o.st==='dem')return 'Đã đếm';if(o.st==='ok')return '<b style="color:#1b7f3b">✓ khớp</b>';
 var t=o.g==null?' · chưa có đơn giá':' · '+money(Math.abs(o.tien))+' đ';
 return o.st==='thieu'?'<b style="color:#c62828">Hao hụt '+so(-o.df,o.m.u)+t+'</b>':'<b style="color:#b26a00">Thừa '+so(o.df,o.m.u)+t+'</b>'}
function tong(L){var t={n:0,th:0,tu:0,vth:0,vtu:0,N:L.length};L.forEach(function(o){if(o.st==='none'||o.st==='bad')return;t.n++;if(o.st==='thieu'){t.th++;t.vth-=o.tien}else if(o.st==='thua'){t.tu++;t.vtu+=o.tien}});return t}
function sumHtml(L){var t=tong(L);return '<b>Đã đếm '+t.n+'/'+t.N+' mã</b> · <span style="color:#c62828">hao hụt '+t.th+' mã, '+money(t.vth)+' đ</span> · <span style="color:#b26a00">thừa '+t.tu+' mã, '+money(t.vtu)+' đ</span> · <b>chi phí chênh lệch ròng '+money(t.vth-t.vtu)+' đ</b>'}
function row(o){var m=o.m,us=donVi(m),note='';
 if(o.cb)note=o.cb.t.map(function(t){return '<small>Ngày '+dm(t.day)+': '+so(r4(t.q*o.f),m.u)+' '+esc(t.w)+' <button data-kke="cb" data-k="'+esc(t.k)+'" data-d="'+t.day+'">Xem</button></small>'}).join('')+'<small><b>Dự kiến còn '+(o.exp==null?'?':so(o.exp,m.u))+'</b></small>';
 return '<div class="kke-r" data-c="'+esc(m.c)+'" data-n="'+esc(nz(m.n+' '+m.c))+'"><div><b>'+esc(m.n)+'</b><small style="color:'+(m.book<0?'#c62828':'inherit')+'">Tồn: '+(m.book==null?'—':so(m.book,m.u))+'</small>'+note+'</div>'+
 '<div class="kke-i"><input inputmode="decimal" autocomplete="off" placeholder="thực tế" data-kkq="'+esc(m.c)+'" value="'+esc(o.q)+'">'+
 (us.length>1?'<select data-kku="'+esc(m.c)+'">'+us.map(function(u){return '<option value="'+esc(u)+'"'+(u===o.u?' selected':'')+'>'+esc(V.name(u))+'</option>'}).join('')+'</select>':'<span>'+esc(V.name(m.u))+'</span>')+'</div><div class="kke-k">'+ket(o)+'</div></div>'}
function saved(){var M={};(window.E||[]).forEach(function(e){if(e.t==='kke')M[e.k]=e;else if(e.t==='xkke')delete M[e.k]});return Object.keys(M).map(function(k){return M[k]}).filter(function(e){return e.cn===cn()}).sort(function(a,b){return b.day.localeCompare(a.day)})}
function loc(o){return (!grp||o.m.g===grp)&&(fil==='all'||(fil==='chua'&&o.st==='none')||(fil==='dem'&&o.st!=='none')||(fil==='lech'&&(o.st==='thieu'||o.st==='thua')))}
function sel(a,v,t){return '<button data-kke="fil" data-v="'+v+'" class="'+(fil===v?'pri':'')+'">'+t+'</button>'}
function html(){var s=st(),h='<div class="cd kke"><h3>Kiểm kê theo file iPOS</h3><p class="hint">Cửa hàng đang chọn: <b>'+esc(D.kho[cn()].ten)+'</b>. Tải file kiểm kê (có cột tồn kho), nhập số đếm thực tế, rồi xuất file nhập kiểm kê.</p><input type="file" id="kke-f" accept=".xlsx,.xls">'+(msg?'<p>'+esc(msg)+'</p>':'');
 var H=saved();h+='<details id="kke-h"'+(hOpen?' open':'')+'><summary>Các lần kiểm kê đã lưu ('+H.length+')</summary>'+H.map(function(e){var t={v:0,n:0};e.rows.forEach(function(r){if(r[7]!=null&&r[7]<-1e-4){t.n++;t.v-=r[7]*(r[8]||0)}});
  return '<div class="kke-s"><span><b>'+dm(e.day)+'</b> · '+e.rows.length+' mã · hao hụt '+t.n+' mã, '+money(t.v)+' đ<small>'+esc(e.by||'')+'</small></span><button data-kke="mo" data-k="'+esc(e.k)+'">Mở</button><button data-kke="xoa" data-k="'+esc(e.k)+'" class="del">Xóa</button></div>'}).join('')+'</details>';
 if(!s.rows.length)return h+'</div>';
 var L=all(),G=[];L.forEach(function(o){if(G.indexOf(o.m.g)<0)G.push(o.m.g)});G.sort(function(a,b){return a.localeCompare(b,'vi')});
 h+='<p class="hint">File: '+esc(s.name)+' · '+s.rows.length+' mã</p><div class="ck2"><label>Ngày kiểm<input type="date" id="kke-d" value="'+s.day+'"></label><label>Tính chế biến từ ngày<input type="date" id="kke-tu" value="'+s.tu+'"></label></div>'+
 '<label class="kke-c"><input type="checkbox" id="kke-cb"'+(s.cb?' checked':'')+'> Trừ hàng đã xuất chế biến</label><p id="kke-sum">'+sumHtml(L)+'</p>'+
 '<div class="kke-f">'+sel(0,'all','Tất cả')+sel(0,'chua','Chưa đếm')+sel(0,'dem','Đã đếm')+sel(0,'lech','Lệch')+'<select id="kke-g"><option value="">Tất cả nhóm</option>'+G.map(function(g){return '<option'+(g===grp?' selected':'')+'>'+esc(g)+'</option>'}).join('')+'</select><input type="search" id="kke-q" placeholder="Tìm tên hàng" value="'+esc(sq)+'"></div>';
 G.forEach(function(g){var R=L.filter(function(o){return o.m.g===g&&loc(o)});if(!R.length)return;h+='<div class="kke-g"><h4>'+esc(g)+' ('+R.length+')</h4>'+R.map(row).join('')+'</div>'});
 h+='<div class="kke-f"><button class="pri" data-kke="x6">Xuất file nhập kiểm kê</button><button data-kke="x4">Xuất mẫu 4 cột</button><button data-kke="luu">Lưu kiểm kê</button><button data-kke="hh">Excel hao hụt, chi phí</button><button data-kke="bo" class="del">Bỏ file</button></div><p class="hint">File nhập kiểm kê chỉ gồm các mã đã đếm, mã để trống không bị đưa về 0.</p></div>';
 setTimeout(tim,0);return h}
function tim(){var k=nz(sq);[].forEach.call(document.querySelectorAll('.kke-g'),function(g){var n=0;[].forEach.call(g.querySelectorAll('.kke-r'),function(r){var ok=!k||r.dataset.n.indexOf(k)>=0;r.hidden=!ok;if(ok)n++});g.hidden=!n})}
function ve(){var y=window.scrollY;window.ve();window.scrollTo(0,y)}
function bao(t){msg=t;ve();hoi(t,null,function(){})}
function doc(W){var w=W.Sheets['Dữ liệu dùng để import']||W.Sheets[W.SheetNames[0]],A=XLSX.utils.sheet_to_json(w,{header:1}),H=(A[0]||[]).map(nz);
 function col(k){for(var i=0;i<H.length;i++)if(H[i].indexOf(k)===0)return i;return -1}
 var c=col('ma hang'),t=col('ten hang'),u=col('ma don vi'),q=col('so luong'),R=[];
 if(c<0||u<0||q<0)throw new Error('File không đúng mẫu kiểm kê (cần cột Mã hàng hóa, Mã đơn vị tính, Số lượng)');
 A.slice(1).forEach(function(r){var m=String(r[c]==null?'':r[c]).trim();if(!m||m==='item_id')return;var v=r[q];
  R.push([m,String(r[t]||m).replace(/\s+/g,' ').trim(),String(r[u]||'').trim(),typeof v==='number'?v:(v==null||v===''?null:Number(String(v).replace(',','.')))])});
 if(!R.length)throw new Error('File không có dòng hàng hóa nào');
 if(R.every(function(r){return r[3]==null||isNaN(r[3])}))throw new Error('File này là mẫu trống, không có số lượng tồn. Hãy tải file kiểm kê có cột tồn kho.');
 R.forEach(function(r){if(isNaN(r[3]))r[3]=null});return R}
function xuat(cot){var L=all(),C=L.filter(function(o){return o.st!=='none'&&o.st!=='bad'});
 if(L.some(function(o){return o.st==='bad'}))return bao('Có ô số không hợp lệ, sửa trước khi xuất.');
 if(!C.length)return bao('Chưa nhập số thực tế nào.');
 window.thLoadX(function(){var wb=XLSX.utils.book_new(),ma=D.kho[cn()].ma,dy=st().day.replace(/-/g,'');
  function sh(n,A){var w=XLSX.utils.aoa_to_sheet(A);w['!cols']=A[0].map(function(){return {wch:22}});XLSX.utils.book_append_sheet(wb,w,n)}
  if(cot===6)sh('Dữ liệu dùng để import',[['Mã hàng hóa (*)','Tên hàng hoá','Mã đơn vị tính (*)','Tên đơn vị tính','Số lượng (*)','Ghi chú'],['item_id','item_name','unit_id','unit_name','wh_qty','note']].concat(C.map(function(o){return [o.m.c,o.m.n,o.m.u,V.name(o.m.u),o.act,st().note||'']})));
  else{var H=['Mã hàng hóa (*)','Tên hàng hoá','Mã đơn vị tính (*)','Số lượng (*)'],k=['item_id','item_name','unit_id','quantity'];
   sh('Dữ liệu dùng để import',[H,k].concat(C.map(function(o){return [o.m.c,o.m.n,o.m.u,o.act]})));sh('Dữ liệu mẫu',[H,['SP001','Sản phẩm 1','DVT001',1]]);
   sh('Danh sách hàng hoá',[['Mã hàng hóa','Tên hàng hoá','Mã đơn vị tính','Loại hàng hoá','Nhóm hàng hoá']].concat(L.map(function(o){var it=V.cat[o.m.c],cc=it&&it.k==='CCDC';return [o.m.c,o.m.n,o.m.u,cc?'Khác (Công cụ dụng cụ, ...)':'Nguyên vật liệu',cc?'Công cụ dụng cụ':'Nguyên vật liệu']})));
   sh('Quy đổi ĐVT',[['Từ đơn vị tính','Đến đơn vị tính','Tỷ lệ quy đổi','Hàng hoá áp dụng']].concat(D.qd.map(function(q){return [q[1],q[2],q[3],q[0]]})))}
  window.thWriteXlsx(wb,(cot===6?'NHAP_KIEM_KE_':'NHAP_KIEM_KE_4COT_')+ma+'_'+dy+'.xlsx')},function(){})}
function xuatHh(){var L=all().filter(function(o){return o.st!=='none'&&o.st!=='bad'});if(!L.length)return bao('Chưa nhập số thực tế nào.');
 window.thLoadX(function(){var A=[['Nhóm','Mã','Tên hàng','Đơn vị','Tồn trong file','Đã xuất chế biến','Thành phẩm chế biến','Dự kiến','Thực tế','Chênh lệch','Đơn giá','Chi phí hao hụt','Giá trị thừa']],a=0,b=0;
  L.sort(function(x,y){return x.m.g.localeCompare(y.m.g,'vi')}).forEach(function(o){var h=o.st==='thieu'?Math.round(-o.tien):0,t=o.st==='thua'?Math.round(o.tien):0;a+=h;b+=t;A.push([o.m.g,o.m.c,o.m.n,V.name(o.m.u),o.m.book,o.use,o.made,o.exp,o.act,o.df,o.g==null?'chưa có':r4(o.g),h,t])});
  A.push(['TỔNG','','','','','','','','','','',a,b]);var wb=XLSX.utils.book_new(),w=XLSX.utils.aoa_to_sheet(A);w['!cols']=A[0].map(function(){return {wch:18}});XLSX.utils.book_append_sheet(wb,w,'Hao hụt');
  window.thWriteXlsx(wb,'HAO_HUT_KIEM_KE_'+D.kho[cn()].ma+'_'+st().day.replace(/-/g,'')+'.xlsx')},function(){})}
function ghi(e,ok){e.id=Date.now()+'-'+Math.random().toString(36).slice(2,6);e.at=new Date().toISOString();
 google.script.run.withSuccessHandler(function(r){window.E=r;ok()}).withFailureHandler(function(x){bao('Chưa lưu được: '+x.message)}).KHO_ghi(window.code,e)}
function luu(){var s=st(),L=all(),C=L.filter(function(o){return o.st!=='none'&&o.st!=='bad'});if(!C.length)return bao('Chưa nhập số thực tế nào.');
 var i=cn();ghi({t:'kke',k:'KKE-'+i+'-'+s.day,cn:i,day:s.day,tu:s.tu,cb:s.cb,name:s.name,file:s.rows,d:s.d,
  rows:C.map(function(o){return [o.m.c,o.m.n,o.m.u,o.m.book,o.use,o.made,o.act,o.df==null?null:o.df,o.g==null?0:r4(o.g)]})},function(){bao('Đã lưu kiểm kê ngày '+dm(s.day)+': '+C.length+' mã.')})}
document.addEventListener('click',function(e){var b=e.target.closest('[data-kke]');if(!b)return;var a=b.dataset.kke;
 if(a==='fil'){fil=b.dataset.v;ve()}else if(a==='x6')xuat(6);else if(a==='x4')xuat(4);else if(a==='luu')luu();else if(a==='hh')xuatHh();
 else if(a==='bo')hoi('Bỏ file và các số đang nhập của '+D.kho[cn()].ten+'? Các lần đã lưu không bị xóa.',null,function(){S[cn()]=null;try{localStorage.removeItem('kke_'+cn())}catch(x){}msg='';ve()});
 else if(a==='mo'){var p=saved().filter(function(x){return x.k===b.dataset.k})[0];if(p)hoi('Mở lại kiểm kê ngày '+dm(p.day)+'? Số đang nhập dở sẽ được thay.',null,function(){S[cn()]={rows:p.file,d:p.d,name:p.name,day:p.day,tu:p.tu,cb:p.cb,note:''};keep();msg='Đã mở lại ngày '+dm(p.day);ve()})}
 else if(a==='xoa'){var z=saved().filter(function(x){return x.k===b.dataset.k})[0];if(z)hoi('Xóa lần kiểm kê ngày '+dm(z.day)+'?',null,function(){ghi({t:'xkke',k:z.k,day:z.day},ve)})}
 else if(a==='cb'&&N.goCb)N.goCb(b.dataset.k,cn(),b.dataset.d)});
document.addEventListener('input',function(e){var t=e.target;
 if(t.dataset&&t.dataset.kkq!=null){var s=st(),c=t.dataset.kkq;s.d[c]=s.d[c]||{};s.d[c].q=t.value;lam(c)}else if(t.id==='kke-q'){sq=t.value;tim()}});
function lam(c){keep();var L=all(),o=L.filter(function(x){return x.m.c===c})[0],r=document.querySelector('.kke-r[data-c="'+c.replace(/"/g,'\\"')+'"]');if(o&&r)r.querySelector('.kke-k').innerHTML=ket(o);var u=document.getElementById('kke-sum');if(u)u.innerHTML=sumHtml(L)}
document.addEventListener('change',function(e){var t=e.target,s;
 if(t.dataset&&t.dataset.kku!=null){s=st();var c=t.dataset.kku;s.d[c]=s.d[c]||{q:''};s.d[c].u=t.value;return lam(c)}
 if(!t.id||t.id.indexOf('kke-')!==0)return;s=st();
 if(t.id==='kke-f'){var f=t.files[0];if(!f)return;window.thLoadX(function(){f.arrayBuffer().then(function(b){var R=doc(XLSX.read(b));S[cn()]={rows:R,d:{},name:f.name,day:ngay(),tu:ngay(),cb:true,note:''};keep();msg='Đã nạp '+R.length+' mã.';fil='all';grp='';sq='';ve()}).catch(function(x){bao(x.message)})},function(){bao('Không tải được thư viện Excel')});return}
 if(t.id==='kke-g'){grp=t.value;return ve()}
 if(t.id==='kke-d'){s.day=t.value||s.day}else if(t.id==='kke-tu'){s.tu=t.value||s.tu}else if(t.id==='kke-cb'){s.cb=t.checked}else return;
 S[cn()]=s;keep();ve()});
document.addEventListener('toggle',function(e){if(e.target&&e.target.id==='kke-h')hOpen=e.target.open},true);
var css=document.createElement('style');css.textContent='.kke-r{display:grid;grid-template-columns:minmax(0,1fr) 180px;gap:4px 10px;border-bottom:1px solid var(--ln);padding:8px 0}.kke-r[hidden],.kke-g[hidden]{display:none}.kke-r small{display:block}.kke-r small button{min-height:0;padding:0 6px;font-size:11.5px}.kke-i{display:flex;gap:6px;align-items:start}.kke .kke-i input{width:100%;min-width:0;text-align:right;font-size:17px;margin:0}.kke .kke-i select{width:auto;max-width:88px;padding-left:6px;padding-right:2px;margin:0}.kke-k{grid-column:1/-1}.kke-g h4{margin:14px 0 2px}.kke-f{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.kke .kke-f select,.kke .kke-f input{width:auto;flex:1;min-width:130px;margin:0}.kke .kke-c{display:flex;gap:8px;align-items:center;margin:8px 0}.kke .kke-c input{width:20px;height:20px;margin:0;min-height:0}.kke-s{display:flex;gap:6px;align-items:center;padding:5px 0;font-size:13px}.kke-s span{flex:1}.kke-s small{display:block}';
document.head.appendChild(css);
window.KKF={html:html,doc:doc};
})();
