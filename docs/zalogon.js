/* Bỏ chữ "ưu tiên" và dấu ( ) trong phần đặt hàng. */
(function(){
/* dòng tên nhóm cuộn theo bảng, không ghim lên đầu (tránh chồng chữ) */
var s=document.createElement('style');s.textContent='#nh-card th[colspan]{position:static}';document.head.appendChild(s);
/* tin Zalo gọn: theo nhóm, mỗi món một dòng "Tên: đặt (tồn / bán)"; ghi đủ mọi món, món đủ hàng ghi đặt 0 */
var ICON={'CÀ PHÊ':'☕','TRÀ SỮA & TRÀ':'🥤','TOPPING':'🍮','SỐT, ĐƯỜNG & NGUYÊN LIỆU':'🥣'};
function hoa(t){return t.charAt(0).toUpperCase()+t.slice(1)}
function dv(t){return String(t).trim().replace(/(^| )(lít|l)$/i,'$1L').replace(/(^| )(Viên|Cục|Gói|Hộp|Chai|Lon|Bịch|Túi)$/,function(m,a,u){return a+u.toLowerCase()})}
/* mọi số lượng trong tin Zalo ghi theo đúng đơn vị của file GOOD_ISSUE_POS (g, ml, cái, cục...) */
var POS={};'35ME5VK3HWAN:ML 363QVG2RVBLP:ML 3A9VUM43LTB8:VIEN 3BUUPDRPESAT:ML 3JRT5LG94TAE:ML 3Q4EG3RHXDBX:CAI 3TKJ48RGZPAJ:ML 3WFM3Y78Z3BR:CAI 3YDTRH63ATA8:HAT 49582ZL7ZPAE:TAM 4JHD5DBCABBL:TRAI 4Q4GX6KXNYBN:GR 4XA7A3GND6BR:GR 4Z66AH5YAMB8:CUC 4ZCLLVMWYVA6:ONG 5F8C5N4YZZAW:ML 5JL4KTWMBEAU:GR 5UUQ82PSLDB5:CUC 5W2FLKBPEWBJ:ML 5YDTMM7ZUFAF:ML 6DYT7B8ELWAV:ML 6EGSDGJYBG9C:GR 6PNUVLNVK2B6:ML 6ZDZCJBUUQBF:ML 739R4NTRCEAY:GR 78DCN7NXL2BB:CAI 7BX2NKAZWXAX:ML 7GYV98X8QAA5:TRAI 7KP4LH4ZPXAU:HOP 7KYM5QBAMKAS:ML 7LCFG5VT4XAK:GR 86VNJ96LA7AV:ML 88RFMHR8PEBK:CAI 8U7GKMAT7SAG:GR 8USJZRZBTVBF:ML 8WHQJT472HBZ:ONG 9CFZWP8MTABX:ML 9UTTVUN58WAZ:ML A57JHSNLAB77:GR AKWJTAQH9A8L:CAI CCDCGIAY:CAI CCDCLY500:CAI CCDCLYNHUANHAM700:CAI CCDCMUONG:CAY CCDCNAPKHOAROI:CAI LPAKFPTWUANA:GR NAEC46ZSNBG5:ML NVL3Q:GR NVLDUONG:ML NVLDUONGDALGONA:GR NVLJERRY:CUC NVLKEMCHEESE:GR NVLKEMDECUOI:GR NVLMATCHA:GR NVLMUTNHOXANH:GR NVLMUTXOAI:GR NVLNUOCDUA:ML NVLPHALE:CUC NVLPHOMAIVIEN:VIEN NVLQUYTNGAM:MIENG NVLSIRUPNHOXANH:ML NVLSIRUPQUYT:ML NVLSIRUPSOCOLA:ML NVLSOCOLATRAIDAU:TRAI NVLSOTTM:GR NVLVUNBANH:GR NVLXOAISAYDEO:GR RQC7QG525BL3:CAI TH7T5LJ75B7G:GR'.split(' ').forEach(function(p){p=p.split(':');POS[p[0]]=p[1]});
var TEN={GR:'g',ML:'ml',KG:'kg',LIT:'L',CAI:'cái',VIEN:'viên',HAT:'hạt',TRAI:'trái',MIENG:'miếng',CUC:'cục',HOP:'hộp',TAM:'tấm',ONG:'ống',CAY:'cây'};
function dich(c){var V=window.DV,us=V.units(c),t=null;
 [POS[c],us[0]&&V.norm(us[0].u),'GR','ML','KG','LIT','CAI','VIEN','HAT','TRAI','MIENG','CUC'].some(function(k){if(k&&TEN[k]&&(k===POS[c]||k!=='HOP'))t=us.filter(function(x){return V.norm(x.u)===k})[0]||null;return !!t});return t}
/* goc: số theo đơn vị gốc trong danh mục; sai: sai số do làm tròn trước đó */
function viet(c,goc,sai){var V=window.DV,t=dich(c);if(!t)return '';
 var k=V.norm(t.u),q=goc/t.f,u=TEN[k],e=sai/t.f+1e-9;if(Math.abs(q-Math.round(q))<=e)q=Math.round(q);else if(Math.abs(q-Math.round(q*10)/10)<=e)q=Math.round(q*10)/10;
 if((k==='GR'||k==='ML')&&Math.abs(q)>=1000){q/=1000;u=k==='GR'?'kg':'L'}
 return V.num(q,4)+' '+u}
/* đổi số đang hiện (theo đơn vị trên bảng) sang đơn vị POS */
function doi(ten,so,dvi){var goc=so+' '+dv(dvi),V=window.DV,N=window.NH_sheet;if(!V||!N)return goc;
 var c=N.ma('',ten),v=Number(so.replace(/\./g,'').replace(',','.'));if(!c||isNaN(v))return goc;
 var k=V.norm(dvi),u={'4Q4GX6KXNYBN|LON':'HOP','NVLNUOCDUA|CHAI':'HOP'}[c+'|'+k]||(V.units(c).filter(function(x){return V.norm(V.name(x.u))===k})[0]||{}).u||(N.dv(c,dvi)||{}).u;
 return (u&&viet(c,V.toBase(c,u,v),0.005*V.toBase(c,u,1)))||goc}
/* số bán lấy thẳng từ lần nạp file mới nhất của cửa hàng, không lấy lại số đã làm tròn trên bảng */
function banNap(cn){var gi={},b=null;(window.E||[]).forEach(function(e){if(e.t==='gi')gi[e.cn+'|'+e.day]=e;else if(e.t==='xgi'){var p=gi[e.cn+'|'+e.day];if(p&&p.id===e.ref)delete gi[e.cn+'|'+e.day]}});
 Object.keys(gi).forEach(function(k){var e=gi[k];if(e.cn===cn&&(!b||e.day>b.day))b=e});var m={};if(b)b.rows.forEach(function(r){var c=r[0]==='NVLTSLAI'?'6PNUVLNVK2B6':r[0];m[c]=(m[c]||0)+r[1]});return m}
function duoi(x){return x.slice(x.indexOf(' ')+1)}
function gon(t){var cat=t.indexOf('\n\n🧾'),tong=cat<0?'':t.slice(cat),L=(cat<0?t:t.slice(0,cat)).split('\n'),h=L[0].match(/^(CH [^:]+):(?: \(số bán ngày (\d\d\/\d\d)\/\d{4}\))?$/);if(!h)return t;
 var B=banNap(/NVC/.test(h[1])?1:0);
 function ban(ten,so,dvi){var N=window.NH_sheet,c=N&&window.DV&&N.ma('',ten);return (c&&B[c]!=null&&viet(c,B[c],0.00005))||doi(ten,so,dvi)}
 var G={},thu=[],k='KHÁC',coTon=L.some(function(l){return /\( tồn /.test(l)});
 function them(x){if(!G[k]){G[k]=[];thu.push(k)}G[k].push('• '+x)}
 L.slice(1).forEach(function(l){var m;
  /* dòng gợi ý order của trà sữa: giữ nguyên, đi theo món ngay trên */
  if(/^ {3}/.test(l)){if(G[k])G[k][G[k].length-1]+='\n'+l;return}
  if((m=l.match(/^- (.+):$/))){k=m[1].toUpperCase();return}
  if((m=l.match(/^\d+\. (.+?) (…|-?[\d.,]+) ([^\d()]+?) \( tồn (-?[\d.,]+) ([^|]+?)(?: \| bán (.+?))? \)$/))){
   var d=m[2]==='…'?'':doi(m[1],m[2],m[3]),u=d?duoi(d):dv(m[3]),x=m[6]&&m[6].match(/^(\S+) (.+)$/);
   var q=[doi(m[1],m[4],m[5])].concat(x?[ban(m[1],x[1],x[2])]:[]);if(q.every(function(s){return duoi(s)===u}))q=q.map(function(s){return s.slice(0,s.indexOf(' '))});
   them(hoa(m[1])+': '+(d||'chưa tính')+' ('+q.join(' / ')+')');return}
  if((m=l.match(/^\d+\. (.+?) \( bán (\S+) (.+?) \)$/))){var s=ban(m[1],m[2],m[3]);them(hoa(m[1])+': '+(coTon?'chưa có tồn (bán '+s+')':s));return}
  if((m=l.match(/^\d+\. (.+)$/)))them(hoa(m[1])+': chưa có số bán')});
 var r=h[1]+' · '+(coTon?'ĐẶT HÀNG':'SỐ BÁN')+(h[2]?'\n📅 Số bán ngày '+h[2]:'')+(coTon?'\nSL đặt (tồn / bán)':'');
 thu.forEach(function(k){r+='\n\n'+(ICON[k]||'📦')+' '+k+'\n'+G[k].join('\n')});
 return r+tong}
function dat(el,v){if(el&&el.textContent!==v)el.textContent=v}
function sua(){var z=document.getElementById('nh-z');if(z&&z.value!==z._gon)z.value=z._gon=gon(z.value);
 [].forEach.call(document.querySelectorAll('#nh-card th[colspan]'),function(h){if(/^(ƯU TIÊN|HÀNG KHÁC)$/.test(h.textContent))h.parentNode.remove()});
 dat(document.querySelector('[data-nh2="ut"]'),'↕ Sắp xếp thứ tự');
 [].forEach.call(document.querySelectorAll('dialog h3,dialog option[value=""],dialog small'),function(e){dat(e,e.textContent.replace('Thứ tự ưu tiên','Thứ tự hiển thị').replace('Thêm hàng ưu tiên','Thêm hàng lên đầu').replace('Hàng ưu tiên luôn hiện, bỏ ở mục Sắp xếp ưu tiên.','Hàng xếp đầu luôn hiện, bỏ ở mục Sắp xếp thứ tự.'))})}
new MutationObserver(sua).observe(document.body,{childList:true,subtree:true});
document.addEventListener('change',function(){setTimeout(sua)});sua();
window.NH_gon=gon})();
;(function(){var s=document.createElement('script');s.src='tonsheet.js?_='+Date.now();document.body.appendChild(s)})();
