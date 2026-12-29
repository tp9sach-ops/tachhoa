/* Trang chủ: nút xử lý nhanh to, nổi bật. (Trà sữa tính trong nhanhang.js, chung bảng đặt hàng.) */
(function(){
if(window.TS_ON)return;window.TS_ON=1;
function $(s){return document.querySelector(s)}
function home(){var go=$('#m .bh-go[data-nh]');if(!go||go.dataset.to)return;go.dataset.to=1;
 var M={dh:['🛒','Đặt hàng ngày mai','Xem số bán, tính số cần đặt'],kho:['📥','Nhập hàng','Ghi phiếu nhập kho'],zl:['💬','Nhập hàng từ Zalo','Dán tin nhắn, xuất file nhập mua']};
 [].forEach.call(go.querySelectorAll('button'),function(b){var a=M[b.dataset.bhgo||b.dataset.nh2];if(a)b.innerHTML='<i aria-hidden="true">'+a[0]+'</i><span><b>'+a[1]+'</b><small>'+a[2]+'</small></span>'})}
var hen=0;function ve1(){if(hen)return;hen=setTimeout(function(){hen=0;try{home()}catch(x){console.error(x)}})}
var B='#m .bh-go[data-nh]',D=B+' button[data-bhgo="dh"]',css=document.createElement('style');css.textContent=
B+'{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 0 16px}'+B+' button{display:flex;align-items:center;gap:12px;min-width:0;min-height:96px;padding:16px;text-align:left;border:0;border-radius:18px;color:#fff;background:linear-gradient(135deg,#1d6a94,#0f4263);box-shadow:0 6px 16px rgba(15,66,99,.28)}'+
B+' button *{pointer-events:none}'+B+' i{font-style:normal;font-size:34px;line-height:1}'+B+' span{display:block;min-width:0}'+B+' b{display:block;font-size:18px;line-height:1.25}'+B+' small{display:block;margin-top:4px;font-size:12.5px;font-weight:400;color:inherit;opacity:.85}'+
D+'{grid-column:1/-1;min-height:128px;background:linear-gradient(135deg,#f08a1d,#d9480f);box-shadow:0 10px 24px rgba(217,72,15,.38)}'+D+' i{font-size:52px}'+D+' b{font-size:26px}'+D+' small{font-size:14px}'+B+' button:active{transform:scale(.98)}'+
'@media(max-width:480px){'+B+' button:not([data-bhgo="dh"]){flex-direction:column;align-items:flex-start;gap:8px}'+B+' button:not([data-bhgo="dh"]) small{display:none}}';
document.head.appendChild(css);
new MutationObserver(ve1).observe(document.getElementById('m'),{childList:true,subtree:true});
ve1();
})();
