/* Đặt hàng: nút gạt tồn kho, dòng quy đổi, lưu ảnh gửi Zalo. Không đổi số liệu. */
(function(){
var V=window.DV;if(!V)return;
var hien=true;try{hien=localStorage.getItem('dh_ton')!=='0'}catch(x){}
function $$(e,s){return [].slice.call(e.querySelectorAll(s))}
function tx(e){return e?e.textContent.trim():''}
function el(tag,cls,t){var e=document.createElement(tag);e.className=cls;if(t!=null)e.textContent=t;return e}
var MA={};Object.keys(V.cat).forEach(function(c){MA[V.cat[c].n]=c});
function quydoi(c,s){var m=String(s).match(/(-?[\d.]+(?:,\d+)?)\s+(.+)$/);if(!c||!m)return '';
 var u=V.units(c).filter(function(y){return V.name(y.u)===m[2]})[0];if(!u)return '';
 var q=parseFloat(m[1].replace(/\./g,'').replace(',','.'))*u.f;if(!q)return '';
 var L=V.both(c,q).split(' ≈ ').filter(function(p){return p!==m[1]+' '+m[2]});
 return L.length?'≈ '+L.join(' ≈ '):''}
function gat(){document.body.classList.toggle('dh-anton',!hien);$$(document,'.dh-gat input').forEach(function(i){i.checked=hien})}
function quet(){
 $$(document,'table.dhx tr[data-ten]:not([data-qd])').forEach(function(r){r.dataset.qd=1;
  var c=MA[r.dataset.ten],b=r.cells[1].querySelector('b'),t=r.querySelector('.dh-sh'),s=quydoi(c,tx(b));
  if(s)b.parentNode.insertBefore(el('small','dh-qd',s),b.nextSibling);
  if(t){var k=quydoi(c,tx(t));if(k)t.parentNode.insertBefore(el('small','dh-qd dh-qt',k),t.nextSibling)}});
 $$(document,'.dhx-tool:not([data-g2])').forEach(function(d){d.dataset.g2=1;
  var l=el('label','dh-gat');l.innerHTML='<input type="checkbox" role="switch"><i></i>Hiện tồn kho';d.appendChild(l);
  l.firstChild.onchange=function(e){e.stopPropagation();hien=this.checked;try{localStorage.setItem('dh_ton',hien?'1':'0')}catch(x){}gat()};gat()});
 $$(document,'.dhx-sum:not([data-g2])').forEach(function(d){d.dataset.g2=1;var b=el('button','dh-luuanh','📷 Lưu ảnh');b.type='button';b.onclick=function(){anh(d)};d.appendChild(b)})}
/* ---------- vẽ ảnh ---------- */
function anh(sum){
 var t=sum.parentNode.querySelector('table.dhx'),dlg=sum.closest('dialog');
 var shop=dlg?tx(dlg.querySelector('.ch button.on')):tx(sum.closest('.nc-cd').querySelector('h3'));
 var ngay=tx(t.querySelector('th.dh-sold small')),giao=(tx(dlg?dlg.querySelector('.hd b'):$$(sum.closest('.nc'),'.nc-cd>b').filter(function(e){return /ngày giao/.test(e.textContent)})[0]).match(/\d\d\/\d\d\/\d{4}/)||[''])[0];
 var R=[],g=null;$$(t,'tr[data-g]').forEach(function(r){if(r.hidden||r.classList.contains('dhx-no'))return;
  if(r.classList.contains('nc-gr')){g=tx(r);R.push({g:g});return}
  var c=r.cells,i=c[2].querySelector('input'),dat=c[2].querySelector('.dhx-dat'),ton=r.querySelector('.dh-sh'),q=c[1].querySelector('.dh-qd');
  var o=i?i.value+' '+tx(c[2]):tx(dat),qo=tx(c[2].querySelector('small'));
  R.push({n:r.dataset.ten,ton:hien&&ton?tx(ton):'',am:ton&&ton.classList.contains('am'),ban:tx(c[1].querySelector('b')),qb:tx(q),o:o,qo:qo})});
 if(!R.length)return;
 var W=1080,H=190,F='px Inter,system-ui,sans-serif',pages=[[]],y=0;
 function cv(){return document.createElement('canvas').getContext('2d')}
 var m=cv();
 function wrap(s,w,px,dam){m.font=(dam||400)+' '+px+F;var L=[],d='';String(s).split(' ').forEach(function(x){var n=d?d+' '+x:x;if(d&&m.measureText(n).width>w){L.push(d);d=x}else d=n});if(d)L.push(d);return L}
 R.forEach(function(r){
  if(r.g){r.h=66}else{r.A=wrap(r.n,370,30,700);r.T=r.ton?wrap(r.ton,370,24,500):[];r.B=r.qb?wrap(r.qb,300,21):[];r.C=r.qo?wrap(r.qo,270,21):[];
   r.h=Math.max(36*r.A.length+30*r.T.length,44+27*r.B.length,54+27*r.C.length)+32}
  if(y+r.h>1900&&pages[pages.length-1].length){pages.push([]);y=0}
  pages[pages.length-1].push(r);y+=r.h});
 var files=pages.map(function(P,k){
  var h=H+P.reduce(function(a,r){return a+r.h},0)+50,x=cv(),C=x.canvas;C.width=W;C.height=h;
  function box(a,b,w,c,mau){x.fillStyle=mau;x.fillRect(a,b,w,c)}
  function chu(s,a,b,px,mau,can,dam){x.font=(dam||400)+' '+px+F;x.fillStyle=mau;x.textAlign=can||'left';x.fillText(s,a,b)}
  box(0,0,W,h,'#fff');box(0,0,W,126,'#0f4263');box(0,126,W,4,'#d9b25f');
  chu('Đặt hàng Tách Hoa · '+shop,32,58,38,'#fff','left',800);
  chu((giao?'Giao '+giao+' · ':'')+'Số bán '+ngay+(pages.length>1?' · Trang '+(k+1)+'/'+pages.length:''),32,100,26,'#f3e6bd');
  box(420,130,340,h-180,'#eaf4fb');
  chu('Hàng',32,170,25,'#566d7d','left',700);chu('Số bán',590,170,25,'#566d7d','center',700);chu('Nên đặt',1048,170,25,'#566d7d','right',700);
  var y=H;P.forEach(function(r){
   if(r.g){box(0,y,W,66,'#1d6a94');chu(r.g,32,y+43,30,'#fff','left',800)}else{
    var a=y+46;r.A.forEach(function(s){chu(s,32,a,30,'#0f2433','left',700);a+=36});r.T.forEach(function(s){chu(s,32,a-4,24,r.am?'#a8241c':'#566d7d','left',500);a+=30});
    chu(r.ban,590,y+52,38,'#0f2433','center',800);r.B.forEach(function(s,i){chu(s,590,y+84+27*i,21,'#566d7d','center')});
    if(r.o){x.font='800 32'+F;var w=x.measureText(r.o).width+36;box(1048-w,y+18,w,50,'#1d6a94');chu(r.o,1030,y+54,32,'#fff','right',800)}
    else chu('Đủ hàng',1048,y+52,27,'#1e6b3a','right',700);
    r.C.forEach(function(s,i){chu(s,1048,y+96+27*i,21,'#566d7d','right')});
    box(24,y+r.h-2,W-48,2,'#d6e2ea')}
   y+=r.h});
  var bin=atob(C.toDataURL('image/png').split(',')[1]),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  return new File([u],'DatHang_'+shop.replace(/[^\wÀ-ỹ]+/g,'-')+(pages.length>1?'_'+(k+1):'')+'.png',{type:'image/png'})});
 xem(files)}
function xem(files){
 var d=el('dialog','nc-dlg dh-anh'),urls=files.map(function(f){return URL.createObjectURL(f)});
 d.innerHTML='<div class="dh-anhnut"><button class="pri" data-a="s">Chia sẻ Zalo</button><button data-a="l">Tải ảnh</button><button data-a="x">Đóng</button></div><small></small>'+urls.map(function(u){return '<img alt="Ảnh bảng đặt hàng" src="'+u+'">'}).join('');
 var note=d.querySelector('small');
 d.onclick=function(e){var a=e.target.dataset.a;if(!a)return;e.stopPropagation();
  if(a==='x')return d.close();
  if(a==='l')return files.forEach(function(f,i){var l=document.createElement('a');l.href=urls[i];l.download=f.name;d.appendChild(l);l.click();l.remove()});
  if(navigator.canShare&&navigator.canShare({files:files}))return navigator.share({files:files}).catch(function(x){if(x.name!=='AbortError')note.textContent='Không mở được bảng chia sẻ. Bấm Tải ảnh rồi gửi trong Zalo.'});
  note.textContent='Máy này không chia sẻ thẳng được. Bấm Tải ảnh rồi gửi trong Zalo.'};
 d.onclose=function(){urls.forEach(URL.revokeObjectURL);d.remove()};document.body.appendChild(d);d.showModal()}
var s=document.createElement('style'),P='table.dhx.dh-t';
s.textContent='.dh-qd{display:block;color:var(--mu);font-size:11.5px;line-height:1.35;margin-top:2px}'+
'.dh-gat{display:flex;align-items:center;gap:8px;font-weight:600;font-size:13px;cursor:pointer}.dhx-tool .dh-gat input{position:absolute;opacity:0;width:1px;flex:none}.dh-gat i{width:44px;height:26px;border-radius:99px;background:#b7c5cf;position:relative}.dh-gat i:after{content:"";position:absolute;width:20px;height:20px;border-radius:50%;background:#fff;top:3px;left:3px;transition:left .2s}.dh-gat input:checked+i{background:var(--p)}.dh-gat input:checked+i:after{left:21px}.dh-gat input:focus-visible+i{outline:2px solid var(--ink)}'+
'.dh-anton table.dhx .dh-sh,.dh-anton table.dhx .dh-qt,.dh-anton table.dhx .dh-why,.dh-anton .dhx-sum .a{display:none!important}'+
'.dh-luuanh{margin-left:auto;min-height:36px;padding:2px 14px;border-radius:99px}'+
P+' tr.nc-gr td{background:var(--p);color:#fff;border:0;border-radius:10px;padding:9px 14px}'+P+' tr[data-ten]:nth-child(even) td:not(.dh-sold){background:#f7fafc}'+P+' td:first-child>b{font-size:15.5px}'+
'dialog.dh-anh{width:min(560px,94vw);max-height:92vh;overflow:auto}.dh-anh img{display:block;width:100%;margin-top:10px;border:1px solid var(--ln);border-radius:10px}.dh-anhnut{display:flex;gap:8px;position:sticky;top:0;background:var(--c)}.dh-anhnut button{flex:1}';
document.head.appendChild(s);
new MutationObserver(quet).observe(document.body,{childList:true,subtree:true});quet();
})();
