/* Tính tồn kho hiện tại THỐNG NHẤT (dùng cho Tổng quan, Bán, Bốc mẫu).
   Với mỗi cửa hàng + mỗi mã: lấy MỐC MỚI NHẤT trong các nguồn
     - tồn đầu kỳ (pk tdk)                       đầu ngày  -> tính biến động từ ngày đó
     - báo cáo tồn iPOS (pos)                    cuối ngày nạp
     - số thực tế: pk kk, hhk (kiểm kho), kke (kiểm kê file), kiem (cũ), bmk (bốc mẫu)   cuối ngày kiểm
   rồi cộng/trừ các biến động SAU mốc:
     + nhập mua (pk nhap, không tính phiếu sinh từ chế biến), + thành phẩm chế biến, - NVL thô chế biến,
     +/- chuyển kho (chuyen), - số bán POS (gi) theo công thức, + nhập/ - bán kiểu cũ (nhap, ban).
   Mỗi kết quả ghi rõ mốc đã dùng để đối chiếu. */
(function(){
var V=window.DV,B=window.BHD;if(!V)return;
function r4(n){return Math.round(n*1e4)/1e4}
function it(c){return V.cat[c]||{n:c,u:'',g:'Khác'}}
/* 1 đơn vị u = bao nhiêu đơn vị chính */
function hs(c,u){var k=V.norm(u),b=V.norm(it(c).u),x=null;if(k===b)return 1;
 V.units(c).forEach(function(y){if(V.norm(y.u)===k)x=y.f});if(x)return x;
 if(!B)return null;var seen={},q=[[k,1]];while(q.length){var a=q.shift();if(a[0]===b)return a[1];if(seen[a[0]])continue;seen[a[0]]=1;
  (B.qd[c]||[]).forEach(function(r){var f=V.norm(r[0]),t=V.norm(r[1]);if(f===a[0])q.push([t,a[1]*r[2]]);else if(t===a[0])q.push([f,a[1]/r[2]])})}
 return null}
function von(c){var g=B&&B.gia[c],h=g&&hs(c,g[0]);return h?g[1]/h:((window.S&&S.von&&S.von[c])||0)}
var RK={tdk:1,pos:2,kk:3};
function gather(){
 var E=window.E||[],pk={},xpk={},pos={},hhk={},kke={},cb={},bmk={},kiem=[],oth=[],gi={},ban=[],bo={};
 E.forEach(function(e){if(e.t==='huy')bo[e.ref]=1});
 E.forEach(function(e){if(bo[e.id])return;var t=e.t;
  if(t==='pk')pk[e.k]=e;else if(t==='xpk')delete pk[e.k];
  else if(t==='pos')pos[e.cn+'|'+e.day+'|'+e.id]=e;else if(t==='xpos')delete pos[e.cn+'|'+e.day+'|'+e.ref];
  else if(t==='hhk')hhk[e.k]=e;else if(t==='xhhk')delete hhk[e.k];
  else if(t==='kke')kke[e.k]=e;else if(t==='xkke')delete kke[e.k];
  else if(t==='cbk')cb[e.k]=e;else if(t==='xcbk')delete cb[e.k];
  else if(t==='bmk')bmk[e.k]=e;else if(t==='xbmk')delete bmk[e.k];
  else if(t==='gi')gi[e.cn+'|'+e.day+'|'+(e.from||e.day)]=e;else if(t==='xgi')Object.keys(gi).forEach(function(k){if(gi[k].id===e.ref)delete gi[k]})
  else if(t==='kiem'||t==='nhap'||t==='chuyen'||t==='ban'||t==='ton')oth.push(e)});
 return {pk:vals(pk),pos:vals(pos),hhk:vals(hhk),kke:vals(kke),cb:vals(cb),bmk:vals(bmk),gi:vals(gi),oth:oth}}
function vals(o){return Object.keys(o).map(function(k){return o[k]})}
/* quy một số bán (gi) thành các ngày: gi có từ/đến thì chia đều theo ngày */
function ngayGi(g){var a=g.from||g.day,b=g.to||g.day,d=[],x=new Date(a+'T00:00:00Z'),y=new Date(b+'T00:00:00Z');
 if(isNaN(x)||isNaN(y)||y<x)return [g.day];for(;x<=y&&d.length<400;x.setUTCDate(x.getUTCDate()+1))d.push(x.toISOString().slice(0,10));return d}
/* bảng tồn cho cửa hàng i: {mã:{v,src,srcDay,mv:{nhap,cb,ban,ck},cnt}} ; day mặc định là hiện tại (không giới hạn) */
function build(Z,i,upto){upto=upto||'9999-12-31';var A={};
 function anchor(c,v,day,rank,at,label,extra){var key=day+rank+String(at||'');if(!A[c]||key>A[c].key)A[c]={key:key,v:v,day:day,rank:rank,label:label,extra:extra||{}}}
 Z.pk.forEach(function(d){if(d.cn!==i||d.day>upto)return;var rk=d.loai==='tdk'?1:d.loai==='kk'?3:0;if(!rk)return;
  d.rows.forEach(function(r){anchor(r[0],Number(r[1]),d.day,rk,d.at,rk===1?'Tồn đầu kỳ':'Số thực tế',{id:d.k})})});
 Z.pos.forEach(function(d){if(d.cn!==i||d.day>upto)return;d.rows.forEach(function(r){anchor(r[0],Number(r[1]),d.day,2,d.at,'Báo cáo tồn iPOS',{id:d.id})})});
 Z.hhk.forEach(function(d){if(d.cn!==i||d.day>upto)return;d.rows.forEach(function(r){if(r[5]!=null)anchor(r[0],Number(r[5]),d.day,3,d.at,'Kiểm kho',{id:d.k})})});
 Z.kke.forEach(function(d){if(d.cn!==i||d.day>upto)return;d.rows.forEach(function(r){if(r[6]!=null)anchor(r[0],Number(r[6]),d.day,3,d.at,'Kiểm kê',{id:d.k})})});
 Z.bmk.forEach(function(d){if(d.cn!==i||d.day>upto)return;d.rows.forEach(function(r){if(r[2]!=null)anchor(r[0],Number(r[2]),d.day,3,d.at,'Bốc mẫu',{id:d.k})})});
 Z.oth.forEach(function(d){if(d.cn!==i||d.day>upto)return;(d.lines||[]).forEach(function(l){
  if(d.t==='kiem')anchor(l[0],Number(l[1]),d.day,3,d.at,'Kiểm kê (cũ)');else if(d.t==='ton')anchor(l[0],Number(l[1]),d.day,1,d.at,'Tồn đầu kỳ (cũ)')})});
 var after=function(c,dy){var a=A[c];return a&&(a.rank===1?dy>=a.day:dy>a.day)};
 var R={};Object.keys(A).forEach(function(c){R[c]={v:A[c].v,src:A[c].label,srcDay:A[c].day,rank:A[c].rank,mv:{nhap:0,cb:0,ban:0,ck:0}}});
 function add(c,q,k){if(!R[c])return;R[c].v+=q;R[c].mv[k]+=q}
 Z.pk.forEach(function(d){if(d.loai!=='nhap'||d.cb||d.day>upto)return;if(d.cn!==i)return;d.rows.forEach(function(r){if(after(r[0],d.day))add(r[0],Number(r[1]),'nhap')})});
 Z.cb.forEach(function(e){if(e.cn!==i||e.day>upto)return;(e.out||[]).forEach(function(r){if(after(r[0],e.day))add(r[0],r[1],'cb')});(e.inp||[]).forEach(function(r){if(after(r[0],e.day))add(r[0],-r[1],'cb')})});
 Z.oth.forEach(function(d){if(d.day>upto)return;(d.lines||[]).forEach(function(l){var c=l[0],q=Number(l[1]);
  if(d.t==='nhap'&&d.cn===i&&after(c,d.day))add(c,q,'nhap');
  else if(d.t==='chuyen'&&after(c,d.day)){if(d.cn===i)add(c,-q,'ck');else if(1-d.cn===i)add(c,q,'ck')}
  else if(d.t==='ban'&&d.cn===i&&B&&B.ct[c]){B.ct[c].forEach(function(n){var h=hs(n[0],n[1]);if(h!==null&&after(n[0],d.day))add(n[0],-n[2]*h*q,'ban')})}})});
 Z.gi.forEach(function(g){if(g.cn!==i)return;var days=ngayGi(g).filter(function(y){return y<=upto}),n=ngayGi(g).length||1;
  (g.rows||[]).forEach(function(r){var c=r[0];if(!R[c])return;var k=days.filter(function(y){return after(c,y)}).length;if(k)add(c,-r[1]*k/n,'ban')})});
 Object.keys(R).forEach(function(c){R[c].v=r4(R[c].v);Object.keys(R[c].mv).forEach(function(k){R[c].mv[k]=r4(R[c].mv[k])})});
 return R}
var cache=null;
function all(upto){var E=window.E||[],key=E.length+'|'+(E.length?E[E.length-1].id:'')+'|'+(upto||'');
 if(cache&&cache.key===key)return cache.v;var Z=gather(),v=[build(Z,0,upto),build(Z,1,upto)];cache={key:key,v:v};return v}
window.TKX={all:all,von:von,hs:hs,
 ton:function(i,c,upto){var r=all(upto)[i][c];return r?r.v:null},
 info:function(i,c,upto){return all(upto)[i][c]||null},
 /* số lệch giữa app và báo cáo iPOS mới nhất của cửa hàng i: [{c,app,pos,df}] */
 lech:function(i){var Z=gather(),p=null;Z.pos.forEach(function(d){if(d.cn===i&&(!p||(d.day+String(d.at))>(p.day+String(p.at))))p=d});if(!p)return null;
  var R=all()[i],o=[];p.rows.forEach(function(r){var a=R[r[0]];if(!a)return;var df=r4(a.v-Number(r[1]));if(Math.abs(df)>1e-4){var q=Number(r[1]),h='';if(q>0&&a.v>0){var k=a.v/q,lg=Math.log10(k);if(Math.abs(lg-Math.round(lg))<0.02&&Math.abs(Math.round(lg))>=1)h=k>1?'Nghi nhập nhầm đơn vị: app gấp '+Math.round(k).toLocaleString('vi-VN')+' lần iPOS':'Nghi nhập nhầm đơn vị: app chỉ bằng 1/'+Math.round(1/k).toLocaleString('vi-VN')+' iPOS'}o.push({c:r[0],app:a.v,pos:q,df:df,src:a.src,hint:h})}});return {pos:p,rows:o,n:p.rows.length}}};
})();
