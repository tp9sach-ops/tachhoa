/* Cân kho: mục "Hàng chưa kiểm" dưới bảng nhập số, so với DANH SÁCH TỔNG hàng hóa đang hoạt động (NVL + CCDC, theo Danh sách sản phẩm).
   - Có tick file trong Lịch sử: chưa kiểm = mã trong danh sách tổng KHÔNG có trong file nào đã tick, tính riêng từng cửa hàng.
   - Không tick file: chưa kiểm = mã trong danh sách tổng chưa nhập số thực tế ở bảng đang mở.
   Bấm tên hàng (chữ đậm xanh) để tới ô nhập. */
(function(){
var M=document.getElementById('m'),D=window.KK_DATA;if(!M||!D)return;
function e2(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function tongDS(){return D.items.filter(function(r){return r[6]!==0&&(r[4]==='NVL'||r[4]==='CCDC')})}
/* file đã tick, gom theo cửa hàng: {cn:{n:số file, co:{mã:1}}} */
function daChon(){var S=window.CKSEL||{},s=window.CKX.st(),G={};
 function them(e){var g=G[e.cn]||(G[e.cn]={n:0,co:{}});g.n++;e.rows.forEach(function(r){g.co[r[0]]=1})}
 s.hist.forEach(function(e){if(S['p'+e.id])them(e)});s.kkh.forEach(function(e){if(S['k'+e.k])them(e)});return G}
function khoi(tieude,L,tong,oNhap){var G={};L.forEach(function(r){(G[r[5]]=G[r[5]]||[]).push(r)});
 var h='<h3>'+e2(tieude)+': '+L.length+'/'+tong+' mã</h3>';
 if(!L.length)return h+'<p style="color:#1b7f3b"><b>✓ Đã kiểm đủ danh sách tổng.</b></p>';
 return h+Object.keys(G).sort(function(a,b){return a.localeCompare(b,'vi')}).map(function(g){
  return '<p style="margin:8px 0 2px;color:#37717f"><b>'+e2(g)+' ('+G[g].length+')</b></p>'+G[g].sort(function(a,b){return a[1].localeCompare(b[1],'vi')}).map(function(r){var o=oNhap&&oNhap[r[0]];
   return '<div'+(o?' data-toi="'+e2(r[0])+'"':'')+' style="border-top:1px solid #dde5ea;padding:4px 0'+(o?';cursor:pointer':'')+'">'+(o?'<b style="color:#0b5c8a">'+e2(r[1])+'</b>':'<span>'+e2(r[1])+'</span>')+' <small style="color:#607d8b">'+e2(r[3])+'</small></div>'}).join('')}).join('')}
function ve(){var ls=M.querySelector('#ck-ls'),box=M.querySelector('#ck-chua');if(!ls||!window.CKX)return;
 var t=M.querySelector('#ck-t'),o={},nhap={};
 if(t)[].forEach.call(t.querySelectorAll('[data-cq]'),function(i){o[i.dataset.cq]=1;var v=i.value.trim();if(v!==''&&/^[\d.,+\s]+$/.test(v))nhap[i.dataset.cq]=1});
 var G=daChon(),cns=Object.keys(G),L=tongDS(),b=M.querySelector('[data-ck=cn].pri'),cn=b?b.dataset.i:'0',h='';
 if(cns.length)h=cns.map(function(k){var thieu=L.filter(function(r){return !G[k].co[r[0]]});
   return khoi('Hàng chưa kiểm · '+D.kho[k].ten+' ('+G[k].n+' file đã chọn)',thieu,L.length,k===cn?o:null)}).join('');
 else if(t)h=khoi('Hàng chưa kiểm',L.filter(function(r){return !nhap[r[0]]}),L.length,o);
 if(!h){if(box)box.remove();return}
 if(!box){box=document.createElement('div');box.id='ck-chua';box.className='nc-cd';
  if(t)t.closest('.nc-cd').insertAdjacentElement('afterend',box);else ls.parentNode.appendChild(box)}
 if(box._h!==h){box._h=h;box.innerHTML=h}}
document.addEventListener('input',function(e){if(e.target.dataset&&e.target.dataset.cq!=null)ve()});
document.addEventListener('change',function(e){if(e.target.dataset&&e.target.dataset.sel)setTimeout(ve)});
/* "Chọn tất cả / Bỏ chọn" đổi ô tick bằng mã nên phải vẽ lại sau cú bấm */
document.addEventListener('click',function(e){if(e.target.closest('[data-g]'))return void setTimeout(ve);
 var d=e.target.closest('[data-toi]');if(!d)return;
 [].some.call(M.querySelectorAll('#ck-t [data-cq]'),function(i){if(i.dataset.cq!==d.dataset.toi)return false;i.closest('tr').style.display='';i.scrollIntoView({block:'center'});i.focus({preventScroll:true});return true})},true);
new MutationObserver(ve).observe(M,{childList:true,subtree:true});ve();
})();

;(function(){var s=document.createElement('script');s.src='trasua.js?_='+Date.now();document.body.appendChild(s)})();
