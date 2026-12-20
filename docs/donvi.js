/* Popup: điện thoại = tấm trượt lên từ dưới, nền chỉ làm mờ nhẹ (vẫn thấy giao diện phía sau); máy tính = ngăn trượt ngang từ bên phải.
   Áp cho mọi popup: dialog.md (công thức), dialog.kd (kiểm kho), dialog.nc-dlg (nâng cấp), dialog#dl (hỏi nhanh). */
(function(){
var S='dialog.md,dialog.kd,dialog.nc-dlg,dialog#dl',s=document.createElement('style');
function k(x){return S.split(',').map(function(a){return a+x}).join(',')}
s.textContent=
k('')+'{position:fixed!important;inset:auto 0 0 0!important;margin:0!important;width:100%!important;max-width:100%!important;max-height:80dvh!important;box-sizing:border-box!important;overflow:auto;overscroll-behavior:contain;border-radius:20px 20px 0 0!important;padding:10px 16px calc(16px + env(safe-area-inset-bottom,0px))!important;box-shadow:0 -14px 40px rgba(8,40,60,.28)!important}'+
k('::before')+'{content:"";display:block;width:42px;height:4px;border-radius:4px;background:var(--ln,#cfd8dc);margin:0 auto 10px}'+
k('::backdrop')+'{background:rgba(8,40,60,.16)!important;backdrop-filter:blur(1.5px);-webkit-backdrop-filter:blur(1.5px)}'+
k('[open]')+'{animation:thUp .28s cubic-bezier(.2,.8,.2,1)!important}'+
'@keyframes thUp{from{transform:translateY(60px);opacity:0}to{transform:none;opacity:1}}'+
'@keyframes thSide{from{transform:translateX(70px);opacity:0}to{transform:none;opacity:1}}'+
'@media(min-width:700px){'+
 'dialog.md,dialog.kd,dialog.nc-dlg{inset:0 0 0 auto!important;width:min(520px,92vw)!important;max-width:min(520px,92vw)!important;height:100dvh!important;max-height:100dvh!important;border-radius:18px 0 0 18px!important;padding:18px 20px!important;box-shadow:-14px 0 40px rgba(8,40,60,.25)!important}'+
 'dialog.md::before,dialog.kd::before,dialog.nc-dlg::before{display:none}'+
 'dialog.md[open],dialog.kd[open],dialog.nc-dlg[open]{animation:thSide .28s cubic-bezier(.2,.8,.2,1)!important}'+
 'dialog#dl{inset:0!important;margin:auto!important;width:min(92vw,340px)!important;max-width:340px!important;height:fit-content!important;max-height:80dvh!important;border-radius:20px!important;padding:18px!important}'+
 '.ncs .pn{left:auto!important;right:0!important;top:0!important;width:min(420px,92vw)!important;max-width:min(420px,92vw)!important;height:100dvh!important;max-height:100dvh!important;margin:0!important;border-radius:18px 0 0 18px!important}.ncs:not(.go) .pn{transform:translateX(100%)!important}.ncs .pn .hd{border-radius:18px 0 0 0!important}'+
 'dialog#dl::before{display:none}dialog#dl[open]{animation:none!important}'+
'}'+
'.nc-dlg .lx button b,.nc-dlg .lx button small{display:block}.nc-dlg .lx button small{color:var(--mu);font-weight:400;margin-top:2px}'+
'.ncs.on{background:none!important;border:0!important;color:var(--ink,#0b2533)!important;box-shadow:none!important}'+
'.ncs .bk{background:rgba(8,40,60,.16)!important;backdrop-filter:blur(1.5px);-webkit-backdrop-filter:blur(1.5px)}.ncs .pn{color:var(--ink,#0b2533)}.ncs .pn .hd{color:#fff}.ncs .si{color:var(--ink,#0b2533)}'+
'.dvt{flex-wrap:nowrap!important}.dvt span{flex:none}.dvt button{min-width:0!important;padding:6px 10px!important}.dvt button small{white-space:nowrap;font-size:10.5px!important}.dvt button.on small{opacity:1!important;color:rgba(255,255,255,.9)}'+
'@media(prefers-reduced-motion:reduce){dialog[open]{animation:none!important}}';
document.head.appendChild(s);
})();
/* Đơn vị chẵn / lẻ cho từng mã hàng (dùng chung cho Chế biến, Thống kê đặt hàng, trang Kho).
   Lẻ: ML, Gram, Cái, Ống, Trái, Miếng, Viên, Cục, Tấm, Hạt, Ly, Phần...
   Chẵn: Hộp, Bịch, Chai, Kg, Lít, Cây, Bình, Thùng, Lon, Khay, Gói...
   Mỗi mã có danh sách đơn vị lấy từ danh mục (đơn vị chuẩn của phần mềm bán hàng + bảng quy đổi).
   Quy tắc: đơn vị thuộc nhóm lẻ xếp vào Lẻ, còn lại xếp vào Chẵn; nếu mã chỉ có toàn đơn vị chẵn thì cái nhỏ nhất làm Lẻ.
   Có thể chỉnh riêng từng mã ở mục Khác > Đơn vị chẵn/lẻ (lưu chung cho mọi máy). */
(function(){
var D=window.KK_DATA;if(!D)return;
var LE={ML:1,GR:1,CAI:1,ONG:1,TRAI:1,MIENG:1,VIEN:1,CUC:1,TAM:1,HAT:1,LY:1,PHAN:1},
CHAN={HOP:1,BICH:1,CHAI:1,KG:1,LIT:1,L:1,CAY:1,BINH:1,THUNG:1,LON:1,KHAY:1,GOI:1,GOI1KG:1},
PRI=['HOP','CHAI','BICH','BINH','LON','THUNG','CAY','KHAY','KG','LIT','L','GOI','GOI1KG'],
CAT={},OV={},M=null,CACHE={};
try{M=localStorage.getItem('kk_cl')||null}catch(x){}
D.items.concat(D.extra).forEach(function(r){CAT[r[0]]={c:r[0],n:r[1],u:r[2],g:r[5],k:r[4],us:null}});
function norm(u){u=String(u||'').trim().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/Đ/g,'D');return {GRAM:'GR',L:'LIT'}[u]||u}
function name(u){return D.donvi[u]||u||''}
function num(n,d){d=d==null?3:d;var p=Math.pow(10,d);return (Math.round(n*p)/p).toLocaleString('vi-VN',{maximumFractionDigits:d})}
function cls(u){return LE[u]?'le':CHAN[u]?'chan':'le'}
function prio(u){var p=PRI.indexOf(u);return p<0?99:p}
function units(c){var it=CAT[c];if(!it)return [];if(it.us)return it.us;var F={},ed=[],us=[{u:it.u,f:1}];F[it.u]=1;
 if(it.u==='GR'||it.u==='KG')ed.push([c,'KG','GR',1000]);if(it.u==='ML'||it.u==='LIT')ed.push([c,'LIT','ML',1000]);
 D.qd.forEach(function(r){if(r[0]===c&&r[3])ed.push(r)});
 for(var k=0,ch=true;ch&&k<8;k++){ch=false;ed.forEach(function(r){var a=r[1],b=r[2],q=r[3];
  if(F[b]!=null&&F[a]==null){F[a]=F[b]*q;ch=true}else if(F[a]!=null&&F[b]==null){F[b]=F[a]/q;ch=true}})}
 Object.keys(F).forEach(function(u){if(u!==it.u&&F[u]>0)us.push({u:u,f:F[u]})});
 return it.us=us}
function sortCh(a,b){return prio(a.u)-prio(b.u)||b.f-a.f}
function info(c){if(CACHE[c])return CACHE[c];var le=[],ch=[];
 units(c).forEach(function(x){(cls(x.u)==='le'?le:ch).push(x)});
 le.sort(function(a,b){return a.f-b.f});ch.sort(sortCh);
 if(!le.length&&ch.length>1){ch.sort(function(a,b){return a.f-b.f});le.push(ch.shift());ch.sort(sortCh)}
 var o=OV[c];if(o){[['le',le],['chan',ch]].forEach(function(p){var u=o[p[0]];if(!u)return;var i=-1;p[1].forEach(function(x,j){if(x.u===u)i=j});if(i>0)p[1].unshift(p[1].splice(i,1)[0])})}
 return CACHE[c]={le:le,chan:ch}}
function pick(c,m){var s=info(c),l=s[m];if(l.length)return l[0];var o=s[m==='le'?'chan':'le'];return o[0]||{u:CAT[c]?CAT[c].u:'',f:1}}
function f(c,u){var x=null;units(c).forEach(function(y){if(y.u===u)x=y});return x?x.f:1}
function toBase(c,u,q){var n=norm(u),x=null;units(c).forEach(function(y){if(norm(y.u)===n)x=y});return q*(x?x.f:1)}
function show(c,qb,m){var p=pick(c,m||mode());return num(qb/p.f)+' '+name(p.u)}
function both(c,qb){var l=pick(c,'le'),h=pick(c,'chan');if(l.u===h.u)return num(qb/l.f)+' '+name(l.u);return num(qb/h.f)+' '+name(h.u)+' ≈ '+num(qb/l.f)+' '+name(l.u)}
function mode(){return M||'le'}
function set(m){M=m==='chan'?'chan':'le';try{localStorage.setItem('kk_cl',M)}catch(x){}}
function toggle(){return '<div class="dvt" role="group" aria-label="Kiểu đơn vị"><span>Đơn vị tính:</span><button data-dvm="le" class="'+(mode()==='le'?'on':'')+'">Lẻ<small>ml · gr · cái · viên</small></button><button data-dvm="chan" class="'+(mode()==='chan'?'on':'')+'">Chẵn<small>hộp · chai · kg · thùng</small></button></div>'}
function loadOv(E){var o={};(E||[]).forEach(function(e){if(e.t==='dvo')o[e.c]={le:e.le,chan:e.chan}});OV=o;CACHE={}}
window.DV={cat:CAT,units:units,info:info,pick:pick,f:f,toBase:toBase,show:show,both:both,name:name,num:num,norm:norm,cls:cls,prio:prio,mode:mode,hasMode:function(){return !!M},set:set,toggle:toggle,loadOv:loadOv};
})();
