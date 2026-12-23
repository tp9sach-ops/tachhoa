/* Đặt hàng ngày mai: giao diện mới + tìm và sắp xếp. Chỉ trang trí bảng do datmai.js vẽ, không đổi số liệu. */
(function(){
var S={sort:'nhom',q:''};
var OPT=[['nhom','Theo nhóm'],['ban-','Bán: cao → thấp'],['ban+','Bán: thấp → cao'],['dat','Cần đặt lên đầu'],['ten','Tên A → Z']];
function so(e){var m=e&&e.textContent.match(/-?[\d.]+(,\d+)?/);return m?parseFloat(m[0].replace(/\./g,'').replace(',','.')):0}
function khong(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase()}
function dung(t){
 t.dataset.ux=1;t.classList.add('dhx');t.parentNode.classList.add('dhx-w');
 var rows=[].slice.call(t.querySelectorAll('tr[data-g]')),max={},sl={},am=0,dat=0,du=0;
 function dv(r){return ((r.querySelector('.dh-sold b')||{}).textContent||'').replace(/[-\d.,\s]/g,'')}
 rows.forEach(function(r){if(r.classList.contains('nc-gr'))return;var u=dv(r);sl[u]=(sl[u]||0)+1;max[u]=Math.max(max[u]||0,so(r.querySelector('.dh-sold b')))});
 rows.forEach(function(r,i){r.dataset.i=i;if(r.classList.contains('nc-gr'))return;
  var c=r.cells,b=r.querySelector('.dh-sold b'),v=so(b),m=max[dv(r)],ton=r.querySelector('.dh-sh'),inp=c[2].querySelector('input'),o=c[2].querySelector('b');
  r.dataset.ban=v;r.dataset.ten=c[0].querySelector('b').textContent;
  var co=!!(inp||o);r.dataset.dat=co?1:0;co?dat++:du++;
  if(ton){var a=/-\s*\d/.test(ton.textContent);if(a)am++;ton.classList.add(a?'am':'on')}
  var bar=document.createElement('i');bar.className='dhx-bar';bar.innerHTML='<i style="width:'+(m?Math.round(v/m*100):0)+'%"></i>';if(sl[dv(r)]>1)c[1].appendChild(bar);
  if(!co)c[2].innerHTML='<span class="dhx-du">Đủ hàng</span>';else if(o)o.className='dhx-dat'});
 var d=document.createElement('div');d.className='dhx-sum';
 d.innerHTML='<span class="d"><b>'+dat+'</b> cần đặt</span><span class="u"><b>'+du+'</b> đủ hàng</span><span class="a"><b>'+am+'</b> tồn âm</span>';
 t.parentNode.parentNode.insertBefore(d,t.parentNode)}
function ap(root){
 [].forEach.call(root.querySelectorAll('table.dhx'),function(t){
  var all=[].slice.call(t.querySelectorAll('tr[data-g]')),end=t.querySelector('.dh-trong');if(!all.length)return;
  all.sort(function(a,b){var i=a.dataset.i-b.dataset.i,k=S.sort;if(k==='nhom')return i;
   var ga=a.classList.contains('nc-gr'),gb=b.classList.contains('nc-gr');if(ga||gb)return i;
   if(k==='ten')return a.dataset.ten.localeCompare(b.dataset.ten,'vi');
   if(k==='dat')return b.dataset.dat-a.dataset.dat||b.dataset.ban-a.dataset.ban;
   return (k==='ban-'?b.dataset.ban-a.dataset.ban:a.dataset.ban-b.dataset.ban)||i});
  var body=all[0].parentNode;all.forEach(function(r){
   var g=r.classList.contains('nc-gr');r.classList.toggle('dhx-no',g?(S.sort!=='nhom'||!!S.q):khong(r.dataset.ten).indexOf(khong(S.q))<0);body.insertBefore(r,end)})})}
function thanh(tabs){
 tabs.dataset.ux=1;var d=document.createElement('div');d.className='dhx-tool';
 d.innerHTML='<input type="search" placeholder="Tìm tên hàng" aria-label="Tìm tên hàng"><label>Sắp xếp<select>'+OPT.map(function(o){return '<option value="'+o[0]+'">'+o[1]+'</option>'}).join('')+'</select></label>';
 var i=d.querySelector('input'),s=d.querySelector('select'),root=tabs.closest('dialog')||document.getElementById('m');i.value=S.q;s.value=S.sort;
 i.oninput=function(){S.q=i.value.trim();ap(root)};s.onchange=function(e){e.stopPropagation();S.sort=s.value;ap(root)};
 tabs.parentNode.insertBefore(d,tabs.nextSibling)}
function quet(){
 var T=document.querySelectorAll('table.dh-t:not([data-ux])'),B=document.querySelectorAll('.dh-tabs:not([data-ux])');if(!T.length&&!B.length)return;
 [].forEach.call(T,dung);[].forEach.call(B,thanh);
 [document.getElementById('m')].concat([].slice.call(document.querySelectorAll('dialog.dh-dlg[open]'))).forEach(function(r){if(r)ap(r)})}
var c=document.createElement('style'),P='table.dhx.dh-t';
c.textContent='.dh-tabs button{border:1px solid var(--ln);font-weight:600}.dhx-tool{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.dhx-tool input{flex:1 1 180px;min-height:40px;border-radius:12px;padding:0 14px}.dhx-tool label{display:flex;align-items:center;gap:8px;color:var(--mu);font-size:13px}.dhx-tool select{min-height:40px;border-radius:12px;font-weight:600}'+
'.dhx-sum{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px;font-size:13px}.dhx-sum span{padding:4px 12px;border-radius:99px;background:var(--so)}.dhx-sum b{font-size:15px}.dhx-sum .d{background:var(--p);color:#fff}.dhx-sum .u{background:#e3f4e8;color:#1e6b3a}.dhx-sum .a{background:#fdeaea;color:#a8241c}'+
'.tw.dhx-w{max-height:none;overflow:visible;border:0;box-shadow:none;background:none}'+P+'{width:100%;border-collapse:separate;border-spacing:0;font-variant-numeric:tabular-nums}'+
P+' th{position:static;background:none;border:0;border-bottom:2px solid var(--ln);color:var(--mu);padding:6px 12px}'+P+' td{border:0;border-bottom:1px solid var(--ln);padding:12px;background:none;vertical-align:middle;text-align:left}'+
P+' td.dh-sold,'+P+' th.dh-sold{width:28%;background:var(--so);text-align:center}'+P+' td:last-child,'+P+' th:last-child{width:26%;text-align:right}'+P+' td.dh-sold b{font-size:21px;color:var(--ink)}'+
P+' tr:not(.nc-gr):hover td{background:var(--so)}'+P+' tr.nc-gr td{width:auto;text-align:left;padding:18px 4px 6px;font-size:15px;font-weight:800;color:var(--p);border-bottom:2px solid var(--p)}'+
P+' .dh-sh.am,'+P+' .dh-sh.on{display:inline-block;margin-top:3px;padding:1px 8px;border-radius:99px;background:#eef2f4}'+P+' .dh-sh.am{background:#fdeaea;color:#a8241c;font-weight:600}'+
'.dhx-bar{display:block;height:5px;margin:6px auto 0;max-width:150px;border-radius:9px;background:var(--ln);overflow:hidden}.dhx-bar i{display:block;height:100%;background:var(--p)}'+
'.dhx-dat{display:inline-block;padding:5px 14px;border-radius:10px;background:var(--p);color:#fff;font-size:15px}.dhx-du{display:inline-block;padding:3px 10px;border-radius:99px;background:#e3f4e8;color:#1e6b3a;font-size:12.5px;font-weight:600}'+P+' tr.dhx-no{display:none}'+
'@media(max-width:560px){'+P+' td{padding:10px 6px}'+P+' td.dh-sold b{font-size:17px}.dhx-dat{padding:4px 7px;font-size:12.5px;white-space:nowrap}}';
document.head.appendChild(c);
new MutationObserver(quet).observe(document.body,{childList:true,subtree:true});quet();
})();
