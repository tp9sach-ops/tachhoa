/* Phiếu Kiểm tồn: dòng "Quy đổi" cố định dưới tên hàng, vd sữa đặc pha chế: 1 Hộp ≈ 0,995 Lít ≈ 1,2839 Kg ≈ 995 ML ≈ 1.284 Gram
   Dùng đúng bảng quy đổi của kiemkho.js (KKX.item). Chỉ thêm chữ vào giao diện, không đổi cách tính hay dữ liệu đã lưu. */
(function(){
var K=window.KKX,D=window.KK_DATA,M=document.getElementById('m');if(!K||!D||!M)return;
function dong(c){var it=K.item(c);if(!it||!it.subs||!it.subs.length)return '';
 var t=null;try{t=window.DV&&window.DV.pick?window.DV.pick(c,'chan'):null}catch(x){}
 if(!t||!(t.f>=1)||t.u===it.u){var L=[{u:it.u,f:1}].concat(it.subs).sort(function(a,b){return b.f-a.f});t=L[0]}
 var q=K.allEq(c,t.f,t.u);
 return q?'Quy đổi: 1 '+(D.donvi[t.u]||t.u)+' ≈ '+q:''}
function dan(){[].forEach.call(M.querySelectorAll('.kr[data-r] .kn'),function(n){
 if(n.querySelector('.kqd'))return;var t=dong(n.parentNode.dataset.r);if(!t)return;
 var s=document.createElement('small');s.className='kqd';s.textContent=t;n.insertBefore(s,n.querySelector('.keq'))})}
new MutationObserver(dan).observe(M,{childList:true,subtree:true});dan();
})();

/* Nạp mục Cân kho */
(function(){['cankho.js','cankho2.js','cankho3.js','datmai_ui.js','datmai_them.js'].forEach(function(f){var s=document.createElement('script');s.src=f+'?_='+Date.now();s.async=false;document.body.appendChild(s)})})();
/* Cân kho: ô "Thực tế" đủ rộng để thấy hết số; điện thoại thì ô đơn vị xuống dòng */
(function(){var s=document.createElement('style');s.textContent='#ck-t input[data-cq]{width:150px!important}@media(max-width:699px){#ck-t input[data-cq]{display:block;width:112px!important;margin-bottom:4px}}';document.head.appendChild(s)})();
/* Đồng bộ: máy này tự lấy dữ liệu người khác vừa nhập (mỗi 25 giây, khi mở lại tab, hoặc bấm nút ở góc phải).
   Chỉ vẽ lại màn hình khi không đang gõ dở; nếu đang gõ thì báo "có dữ liệu mới" và chờ. */
(function(){
var last=0,pend=false,busy=false,shown=0,pill=document.createElement('button');
pill.id='thsync';pill.type='button';
var s=document.createElement('style');s.textContent='#thsync{position:fixed;right:10px;top:calc(var(--hh,56px) + 6px);z-index:9;font:12px system-ui;padding:4px 10px;border-radius:99px;border:1px solid var(--ln,#cfd8dc);background:var(--c,#fff);color:var(--mu,#567);box-shadow:0 2px 8px rgba(0,0,0,.12);cursor:pointer}#thsync.new{background:#fff3cd;color:#7a5b00;border-color:#e0b100;font-weight:700}#thsync.err{color:#c62828}';document.head.appendChild(s);document.body.appendChild(pill);
function hm(){var d=new Date(last);return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
function paint(er){pill.className=er?'err':pend?'new':'';pill.textContent=er?'⚠️ Mất kết nối · thử lại':pend?'🔔 Có dữ liệu mới · bấm để cập nhật':'🔄 Đồng bộ '+(last?hm():'...')}
function safe(){var m=document.getElementById('m');if(!m)return true;if(document.querySelector('dialog[open]'))return false;var a=document.activeElement;
 if(a&&m.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return false;
 if(['tq','tonk','bm'].indexOf(window.tab)>=0)return true;
 var L=m.querySelectorAll('input:not([type=file]):not([type=date]):not([type=checkbox]):not([type=radio]),textarea');for(var i=0;i<L.length;i++)if(L[i].value)return false;return true}
function show(){if(typeof ve==='function')ve();pend=false;paint()}
function check(){var n=(window.E||[]).length;if(n!==shown){pend=true;if(safe())show()}}
var v0=window.ve;if(v0){window.ve=function(){shown=(window.E||[]).length;return v0.apply(this,arguments)}}
function pull(force){if(busy||!window.code||!window.E)return;if(!force&&document.visibilityState!=='visible')return;busy=true;
 google.script.run.withSuccessHandler(function(r){busy=false;last=Date.now();if(r&&r.length>=window.E.length){window.E=r;try{E=r}catch(x){}}check();paint()}).withFailureHandler(function(){busy=false;paint(1)}).KHO_tai(window.code)}
pill.onclick=function(){if(pend&&safe())show();else pull(true);if(pend&&!safe())window.hoi&&hoi('Bạn đang nhập dở. Lưu hoặc xong bước này rồi bấm lại để cập nhật.',null,function(){})};
setInterval(function(){check();if(pend&&safe())show();pull(false)},25000);
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')pull(true)});window.addEventListener('focus',function(){pull(true)});
window.thSync={pull:pull,state:function(){return {pend:pend,last:last}}};last=Date.now();shown=(window.E||[]).length;paint();
})();

;(function(){var s=document.createElement('script');var a=document.querySelector('script[src*="api.js"]');s.src=(a?a.src.replace(/[^\/]*$/,''):'')+'nhanhang.js?_='+Date.now();document.body.appendChild(s)})();
;(function(){var s=document.createElement('script');s.src='zalogon.js?_='+Date.now();document.body.appendChild(s)})();
