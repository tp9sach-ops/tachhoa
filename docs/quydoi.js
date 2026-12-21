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
(function(){['cankho.js','cankho2.js','cankho3.js'].forEach(function(f){var s=document.createElement('script');s.src=f+'?_='+Date.now();s.async=false;document.body.appendChild(s)})})();
/* Cân kho: ô "Thực tế" đủ rộng để thấy hết số; điện thoại thì ô đơn vị xuống dòng */
(function(){var s=document.createElement('style');s.textContent='#ck-t input[data-cq]{width:150px!important}@media(max-width:699px){#ck-t input[data-cq]{display:block;width:112px!important;margin-bottom:4px}}';document.head.appendChild(s)})();
/* Nạp mục Tồn kho (Tổng quan) và Bán */
(function(){['banhang_data.js','banhang.js'].forEach(function(f){var s=document.createElement('script');s.src=f+'?_='+Date.now();s.async=false;document.body.appendChild(s)})})();
