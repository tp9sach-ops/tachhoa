/* Cân kho bổ sung: (1) iPOS THAY tồn đầu kỳ nên số ghi file = tồn đầu kỳ đang có + (thực tế - tồn POS); (2) chọn nhiều file trong Lịch sử để xuất 1 file tổng hợp. */
(function(){
var D=window.KK_DATA,K=window.KKX,V=window.DV,M=document.getElementById('m');if(!D||!K||!V||!M)return;
var TD0={1:{'6EGSDGJYBG9C':17280,'6DYT7B8ELWAV':11340,'7GYV98X8QAA5':2624}},SEL=window.CKSEL={};
function r4(n){return Math.round(n*1e4)/1e4}
function get(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch(x){return {}}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(x){}}
function cnNow(){var b=M.querySelector('[data-ck=cn].pri');return b?+b.dataset.i:0}
function td(cn,c){var x=get('ck_td_'+cn)[c];if(x)return {v:x[0],pos:x[1]};var v=(TD0[cn]||{})[c];return {v:v==null?null:v,pos:null}}
function num(s){s=String(s||'').trim();if(!s)return null;var v=window.NCX&&window.NCX.pn?window.NCX.pn(s):Number(s.replace(',','.'));return v==null||isNaN(v)||v<0?null:v}
function msg(t){window.hoi(t,null,function(){})}
function draftAct(cn,c){var x=get('ck_dem_'+cn)[c],q=x?num(x.q):null;return q==null?null:r4(V.toBase(c,x.u||K.item(c).u,q))}
/* A: mã -> {act, snap, pos} ; R: báo cáo tồn đã chọn */
function xuat(cn,A,R,ten){window.thLoadX(function(){
 var T={},up=[],tong=[],ct=[],am=[],da=[],moi=[],thieu=[],cho={},N={},G={};
 R.forEach(function(e){e.rows.forEach(function(r){T[r[0]]={ton:r[1],file:e.name};if(r[3])N[r[0]]=r[3];if(r[1]>0&&r[2]>0)G[r[0]]=r[2]/r[1];ct.push([e.name||'',e.at||'',r[0],r[3]||'',r[1],r[2]])})});
 Object.keys(Object.assign({},T,A)).forEach(function(c){var a=A[c],t=T[c],co=V.cat[c],n=co?K.item(c).n:(N[c]||c),u=co?K.item(c).u:'',q='';
  if(a&&co&&Math.abs(a.act-a.snap)>1e-4){var o=td(cn,c);
   if(o.pos&&o.pos===a.pos)da.push(n);else{var v=r4((o.v||0)+a.act-a.snap);
    if(v<0)am.push(n);else{var g=K.gia(c)||G[c]||0;if(!g)thieu.push(n);if(o.v==null)moi.push(n);q=v;up.push([c,n,u,v,Math.round(g*1e4)/1e4]);cho[c]=[v,a.pos]}}}
  tong.push([c,n,u,t?t.ton:(a?a.snap:''),a?a.act:'',a?r4(a.act-a.snap):'',q,t?t.file:''])});
 if(!tong.length)return msg('Không có dữ liệu để xuất.');
 var wb=XLSX.utils.book_new();
 function sh(n,H,L){var w=XLSX.utils.aoa_to_sheet([H].concat(L));w['!cols']=H.map(function(){return {wch:20}});XLSX.utils.book_append_sheet(wb,w,n)}
 if(up.length)sh('Dữ liệu dùng để import',['Mã hàng hóa(*)','Tên hàng hoá','Mã đơn vị tính(*)','Số lượng','Giá'],up);
 sh('Tổng hợp',['Mã','Tên','ĐVT','Tồn POS','Thực tế','Chênh lệch','Số ghi vào file iPOS','File tồn'],tong);
 if(ct.length)sh('Chi tiết theo file',['File','Thời điểm nạp','Mã','Tên','Tồn','Giá trị'],ct);
 window.thWriteXlsx(wb,ten+'_'+D.kho[cn].ma+'_'+new Date(Date.now()+7*36e5).toISOString().slice(0,10).replace(/-/g,'')+'.xlsx');
 if(up.length)put('ck_cho_'+cn,cho);dan();
 msg('Đã tạo file: '+up.length+' mã cần nhập iPOS.'+(moi.length?' Coi như CHƯA CÓ tồn đầu kỳ cũ, hãy kiểm tra trên iPOS: '+moi.join(', ')+'.':'')+(thieu.length?' Thiếu đơn giá: '+thieu.join(', ')+'.':'')+(am.length?' Không đưa vào (số ra âm): '+am.join(', ')+'.':'')+(da.length?' Đã nhập rồi, cần nạp báo cáo tồn mới: '+da.join(', ')+'.':''))},function(){})}
function mot(){var cn=cnNow(),P=window.CKX.st().pos[cn],A={};if(!P)return;
 var bo={};[].forEach.call(M.querySelectorAll('#ck-t [data-cs]'),function(x){if(!x.checked)bo[x.dataset.cs]=1});
 P.rows.forEach(function(r){var c=r[0],q=V.cat[c]&&!bo[c]?draftAct(cn,c):null;if(q!=null)A[c]={act:q,snap:r[1],pos:P.id}});
 if(!Object.keys(A).length)return msg('Chưa nhập số thực tế nào.');
 xuat(cn,A,[P],'NHAP_TON_DAU_KY')}
function nhieu(){var s=window.CKX.st(),byAt=function(a,b){return String(a.at).localeCompare(String(b.at))};
 var R=s.hist.filter(function(e){return SEL['p'+e.id]}),ids=R.map(function(e){return e.id});
 var C=s.kkh.filter(function(e){return SEL['k'+e.k]||ids.indexOf(e.posId)>=0});
 var all=R.concat(C);if(!all.length)return msg('Hãy tick chọn ít nhất một file.');
 var cn=all[0].cn;if(all.some(function(e){return e.cn!==cn}))return msg('Chỉ gộp file của cùng một cửa hàng.');
 var A={};C.sort(byAt).forEach(function(e){e.rows.forEach(function(r){if(e.snap&&e.snap[r[0]]!=null)A[r[0]]={act:r[1],snap:e.snap[r[0]],pos:e.posId}})});
 xuat(cn,A,R.sort(byAt),'TONG_HOP')}
function dan(){var ls=M.querySelector('#ck-ls');
 if(ls){[].forEach.call(ls.querySelectorAll('[data-ck=xp],[data-ck=xk]'),function(b){var row=b.parentNode;if(row.querySelector('[data-sel]'))return;
   var key=b.dataset.ck==='xp'?'p'+b.dataset.id:'k'+b.dataset.k,i=document.createElement('input');i.type='checkbox';i.dataset.sel=key;i.checked=!!SEL[key];row.insertBefore(i,row.firstChild)});
  if(!ls.querySelector('.ck-gop'))ls.querySelector('summary').insertAdjacentHTML('afterend','<p class="ck-gop" style="margin:6px 0"><button data-g="all">Chọn tất cả</button> <button data-g="none">Bỏ chọn</button> <button class="pri" data-g="xuat">Tải file tổng hợp</button></p>');
  var cn=cnNow(),p=ls.querySelector('.ck-gop'),co=Object.keys(get('ck_cho_'+cn)).length;
  if(co&&!p.querySelector('[data-g=ok]'))p.insertAdjacentHTML('beforeend',' <button data-g="ok">Đã nhập file vào iPOS</button>')}
 [].forEach.call(M.querySelectorAll('#ck-t tr[data-c]'),function(tr){var c=tr.dataset.c;if(!V.cat[c]||tr.querySelector('.ck-td'))return;var o=td(cnNow(),c);
  tr.cells[0].insertAdjacentHTML('beforeend','<small class="ck-td" style="display:block">Tồn đầu kỳ đang có trên iPOS: <input inputmode="decimal" data-td="'+c+'" value="'+(o.v==null?'':String(o.v).replace('.',','))+'" style="width:80px"> '+V.name(K.item(c).u)+'</small>')})}
document.addEventListener('click',function(e){
 if(e.target.closest('[data-ck=xtdk]')){e.stopPropagation();return mot()}
 var b=e.target.closest('[data-g]');if(!b)return;var a=b.dataset.g;
 if(a==='xuat')return nhieu();
 if(a==='ok'){var cn=cnNow();return window.hoi('Xác nhận file vừa tải đã nhập vào iPOS cho '+D.kho[cn].ten+'?',null,function(){put('ck_td_'+cn,Object.assign(get('ck_td_'+cn),get('ck_cho_'+cn)));put('ck_cho_'+cn,{});b.remove()})}
 [].forEach.call(M.querySelectorAll('[data-sel]'),function(i){i.checked=a==='all';SEL[i.dataset.sel]=i.checked})},true);
document.addEventListener('change',function(e){var t=e.target;if(!t.dataset)return;
 if(t.dataset.sel)SEL[t.dataset.sel]=t.checked;
 if(t.dataset.td){var cn=cnNow(),o=get('ck_td_'+cn),v=num(t.value);o[t.dataset.td]=[v,null];put('ck_td_'+cn,o)}});
new MutationObserver(dan).observe(M,{childList:true,subtree:true});dan();
})();
