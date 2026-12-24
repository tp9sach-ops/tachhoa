/* Bỏ chữ "ưu tiên" và dấu ( ) trong phần đặt hàng. */
(function(){
/* dòng tên nhóm cuộn theo bảng, không ghim lên đầu (tránh chồng chữ) */
var s=document.createElement('style');s.textContent='#nh-card th[colspan]{position:static}';document.head.appendChild(s);
/* tin Zalo gọn: theo nhóm, mỗi món một dòng "Tên: đặt (tồn / bán)"; ghi đủ mọi món, món đủ hàng ghi đặt 0 */
var ICON={'CÀ PHÊ':'☕','TRÀ SỮA & TRÀ':'🥤','TOPPING':'🍮','SỐT, ĐƯỜNG & NGUYÊN LIỆU':'🥣'};
function hoa(t){return t.charAt(0).toUpperCase()+t.slice(1)}
function dv(t){return String(t).trim().replace(/(^| )(lít|l)$/i,'$1L').replace(/(^| )(Viên|Cục|Gói|Hộp|Chai|Lon|Bịch|Túi)$/,function(m,a,u){return a+u.toLowerCase()})}
/* hộp, chai, lon, bịch, túi, cây... đổi về kg, g, ml, L, cái theo quy cách của món; chưa có quy cách thì giữ nguyên */
function doi(ten,so,dvi){var goc=so+' '+dv(dvi),V=window.DV,N=window.NH_sheet;
 if(!V||!N||!/^(hộp|chai|lon|bịch|túi|cây|gói|bao)$/i.test(dvi.trim()))return goc;
 var c=N.ma('',ten),d=c&&N.dv(c,dvi),v=Number(so.replace(/\./g,'').replace(',','.'));if(!d||isNaN(v))return goc;
 /* đích: g, ml, kg, L, cái; món đếm lẻ thì ra viên, hạt, trái, miếng, cục */
 var TEN={GR:'g',ML:'ml',KG:'kg',LIT:'L',CAI:'cái',VIEN:'viên',HAT:'hạt',TRAI:'trái',MIENG:'miếng',CUC:'cục'},us=V.units(c),t=null;
 [V.norm(us[0].u)].concat(Object.keys(TEN)).some(function(k){if(TEN[k])t=us.filter(function(x){return V.norm(x.u)===k})[0]||null;return !!t});if(!t)return goc;
 var b=V.norm(t.u),q=V.toBase(c,d.u,v)/t.f,a=Math.abs(q),u=TEN[b];
 if((b==='GR'||b==='ML')&&a>=1000){q/=1000;u=b==='GR'?'kg':'L'}else if((b==='KG'||b==='LIT')&&a>0&&a<1){q*=1000;u=b==='KG'?'g':'ml'}
 return V.num(q,2)+' '+u}
function duoi(x){return x.slice(x.indexOf(' ')+1)}
function gon(t){var L=t.split('\n'),h=L[0].match(/^(CH [^:]+):(?: \(số bán ngày (\d\d\/\d\d)\/\d{4}\))?$/);if(!h)return t;
 var G={},thu=[],k='KHÁC',coTon=L.some(function(l){return /\( tồn /.test(l)});
 function them(x){if(!G[k]){G[k]=[];thu.push(k)}G[k].push('• '+x)}
 L.slice(1).forEach(function(l){var m;
  if((m=l.match(/^- (.+):$/))){k=m[1].toUpperCase();return}
  if((m=l.match(/^\d+\. (.+?) (…|-?[\d.,]+) ([^\d()]+?) \( tồn (-?[\d.,]+) ([^|]+?)(?: \| bán (.+?))? \)$/))){
   var d=m[2]==='…'?'':doi(m[1],m[2],m[3]),u=d?duoi(d):dv(m[3]),x=m[6]&&m[6].match(/^(\S+) (.+)$/);
   var q=[doi(m[1],m[4],m[5])].concat(x?[doi(m[1],x[1],x[2])]:[]).map(function(s){return duoi(s)===u?s.slice(0,s.indexOf(' ')):s});
   them(hoa(m[1])+': '+(d||'chưa tính')+' ('+q.join(' / ')+')');return}
  if((m=l.match(/^\d+\. (.+?) \( bán (\S+) (.+?) \)$/))){var s=doi(m[1],m[2],m[3]);them(hoa(m[1])+': '+(coTon?'chưa có tồn (bán '+s+')':s));return}
  if((m=l.match(/^\d+\. (.+)$/)))them(hoa(m[1])+': chưa có số bán')});
 var r=h[1]+' · '+(coTon?'ĐẶT HÀNG':'SỐ BÁN')+(h[2]?'\n📅 Số bán ngày '+h[2]:'')+(coTon?'\nSL đặt (tồn / bán)':'');
 thu.forEach(function(k){r+='\n\n'+(ICON[k]||'📦')+' '+k+'\n'+G[k].join('\n')});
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
