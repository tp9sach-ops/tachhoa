/* Bỏ chữ "ưu tiên" và dấu ( ) trong phần đặt hàng. */
(function(){
/* dòng tên nhóm cuộn theo bảng, không ghim lên đầu (tránh chồng chữ) */
var s=document.createElement('style');s.textContent='#nh-card th[colspan]{position:static}';document.head.appendChild(s);
function gon(t){return t.split('\n').filter(function(l){return l.indexOf('★')!==0}).map(function(l){
 l=l.replace(/^(\d+\. .+?) (…|-?[\d.,]+) ([^\d()]+?) \( tồn ([^|]+?)(?: \| bán (.+?))? \)$/,function(m,a,d,u,t,b){return a+': đặt '+d+' '+u+' - tồn '+t+(b?' - bán '+b:'')})
  .replace(/^(\d+\. .+?) \( bán (.+?) \)$/,'$1: bán $2').replace(/\s*\(\s*/g,' - ').replace(/\s*\)/g,'');
 return /^- .+:$/.test(l)?'\n'+l.slice(2,-1).toUpperCase():l}).join('\n').replace(/\n{3,}/g,'\n\n')}
function dat(el,v){if(el&&el.textContent!==v)el.textContent=v}
function sua(){var z=document.getElementById('nh-z');if(z&&z.value!==z._gon)z.value=z._gon=gon(z.value);
 [].forEach.call(document.querySelectorAll('#nh-card th[colspan]'),function(h){if(/^(ƯU TIÊN|HÀNG KHÁC)$/.test(h.textContent))h.parentNode.remove()});
 dat(document.querySelector('[data-nh2="ut"]'),'↕ Sắp xếp thứ tự');
 [].forEach.call(document.querySelectorAll('dialog h3,dialog option[value=""],dialog small'),function(e){dat(e,e.textContent.replace('Thứ tự ưu tiên','Thứ tự hiển thị').replace('Thêm hàng ưu tiên','Thêm hàng lên đầu').replace('Hàng ưu tiên luôn hiện, bỏ ở mục Sắp xếp ưu tiên.','Hàng xếp đầu luôn hiện, bỏ ở mục Sắp xếp thứ tự.'))})}
new MutationObserver(sua).observe(document.body,{childList:true,subtree:true});
document.addEventListener('change',sua);sua();
window.NH_gon=gon})();
;(function(){var s=document.createElement('script');s.src='tonsheet.js?_='+Date.now();document.body.appendChild(s)})();
