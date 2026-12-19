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
function units(c){var it=CAT[c];if(!it)return [];if(it.us)return it.us;var us=[{u:it.u,f:1}];
 D.qd.forEach(function(r){if(r[0]!==c)return;var u,f;if(r[2]===it.u&&r[1]!==it.u){u=r[1];f=r[3]}else if(r[1]===it.u&&r[2]!==it.u){u=r[2];f=1/r[3]}else return;
  if(!u||!f||us.some(function(x){return x.u===u}))return;us.push({u:u,f:f})});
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
