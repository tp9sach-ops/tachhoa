/* Bỏ chữ "ưu tiên" và dấu ( ) trong phần đặt hàng. */
(function(){
/* dòng tên nhóm cuộn theo bảng, không ghim lên đầu (tránh chồng chữ) */
var s=document.createElement('style');s.textContent='#nh-card th[colspan]{position:static}';document.head.appendChild(s);
/* tin Zalo gọn: theo nhóm, mỗi món một dòng "Tên: đặt (tồn / bán)"; đủ hàng và không có số bán gộp dòng cuối */
var ICON={'CÀ PHÊ':'☕','TRÀ SỮA & TRÀ':'🧋','TOPPING':'🍮','SỐT, ĐƯỜNG & NGUYÊN LIỆU':'🥣'};
function hoa(t){return t.charAt(0).toUpperCase()+t.slice(1)}
function dv(t){return String(t).trim().replace(/(^| )(lít|l)$/i,'$1L').replace(/(^| )(Viên|Cục|Gói|Hộp|Chai|Lon|Bịch|Túi)$/,function(m,a,u){return a+u.toLowerCase()})}
function gon(t){var L=t.split('\n'),h=L[0].match(/^(CH [^:]+):(?: \(số bán ngày (\d\d\/\d\d)\/\d{4}\))?$/);if(!h)return t;
 var G={},thu=[],du=[],trong=[],k='KHÁC',coTon=L.some(function(l){return /\( tồn /.test(l)});
 function them(x){if(!G[k]){G[k]=[];thu.push(k)}G[k].push('• '+x)}
 L.slice(1).forEach(function(l){var m;
  if((m=l.match(/^- (.+):$/))){k=m[1].toUpperCase();return}
  if((m=l.match(/^\d+\. (.+?) (…|-?[\d.,]+) ([^\d()]+?) \( tồn (-?[\d.,]+) ([^|]+?)(?: \| bán (.+?))? \)$/))){
   var u=dv(m[3]),b=m[6]?dv(m[6]):'';if(b.slice(-u.length-1)===' '+u)b=b.slice(0,-u.length-1);
   if(m[2]==='0')du.push(hoa(m[1]));else them(hoa(m[1])+': '+(m[2]==='…'?'chưa tính':m[2]+' '+u)+' ('+m[4]+(b?' / '+b:'')+')');return}
  if((m=l.match(/^\d+\. (.+?) \( bán (.+?) \)$/))){if(/^0 /.test(m[2]))trong.push(hoa(m[1]));else them(hoa(m[1])+': '+(coTon?'chưa có tồn (bán '+dv(m[2])+')':dv(m[2])));return}
  if((m=l.match(/^\d+\. (.+)$/)))trong.push(hoa(m[1]))});
 var r=h[1]+' · '+(coTon?'ĐẶT HÀNG':'SỐ BÁN')+(h[2]?'\n📅 Số bán ngày '+h[2]:'')+(coTon?'\nSL đặt (tồn / bán)':'');
 thu.forEach(function(k){r+='\n\n'+(ICON[k]||'📦')+' '+k+'\n'+G[k].join('\n')});
 if(du.length)r+='\n\n✅ Đủ hàng: '+du.join(', ');
 if(trong.length)r+='\n\n➖ Không có số bán: '+trong.join(', ');
 return r}
function dat(el,v){if(el&&el.textContent!==v)el.textContent=v}
function sua(){var z=document.getElementById('nh-z');if(z&&z.value!==z._gon)z.value=z._gon=gon(z.value);
 [].forEach.call(document.querySelectorAll('#nh-card th[colspan]'),function(h){if(/^(ƯU TIÊN|HÀNG KHÁC)$/.test(h.textContent))h.parentNode.remove()});
 dat(document.querySelector('[data-nh2="ut"]'),'↕ Sắp xếp thứ tự');
 [].forEach.call(document.querySelectorAll('dialog h3,dialog option[value=""],dialog small'),function(e){dat(e,e.textContent.replace('Thứ tự ưu tiên','Thứ tự hiển thị').replace('Thêm hàng ưu tiên','Thêm hàng lên đầu').replace('Hàng ưu tiên luôn hiện, bỏ ở mục Sắp xếp ưu tiên.','Hàng xếp đầu luôn hiện, bỏ ở mục Sắp xếp thứ tự.'))})}
new MutationObserver(sua).observe(document.body,{childList:true,subtree:true});
document.addEventListener('change',function(){setTimeout(sua)});sua();
window.NH_gon=gon})();
;(function(){var s=document.createElement('script');s.src='tonsheet.js?_='+Date.now();document.body.appendChild(s)})();
