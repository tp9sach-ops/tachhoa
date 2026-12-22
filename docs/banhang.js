/* Tổng quan: bảng tồn kho + giá vốn. Bán: nạp GOOD_ISSUE POS từng cửa hàng, thống kê, trừ NVL theo công thức, gợi ý đặt mai. */
(function(){
var V=window.DV,N=window.NCX,B=window.BHD;if(!V||!N||!B)return;
var CN=window.CN||['CN1 30/4','CN2 NVC'],st={f:[],from:'',to:'',q:'',loc:'all',shop:'all'};
function e(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function n(v){return (Math.round(v*100)/100).toLocaleString('vi-VN')}
function tien(v){return Math.round(v).toLocaleString('vi-VN')+'đ'}
/* mã có trong file POS nhưng chưa có trong danh mục: nhớ tên, đơn vị theo file */
var TEN={};
function it(c){return V.cat[c]||TEN[c]||{n:c,u:'',g:'Khác'}}
/* 1 đơn vị u = bao nhiêu đơn vị chính; null nếu thiếu quy đổi */
function hs(c,u){var k=V.norm(u),b=V.norm(it(c).u),x=null;if(k===b)return 1;
 V.units(c).forEach(function(y){if(V.norm(y.u)===k)x=y.f});if(x)return x;
 var seen={},q=[[k,1]];while(q.length){var a=q.shift();if(a[0]===b)return a[1];if(seen[a[0]])continue;seen[a[0]]=1;
  (B.qd[c]||[]).forEach(function(r){var f=V.norm(r[0]),t=V.norm(r[1]);if(f===a[0])q.push([t,a[1]*r[2]]);else if(t===a[0])q.push([f,a[1]/r[2]])})}
 return null}
function von(c){var g=B.gia[c],h=g&&hs(c,g[0]);return h?g[1]/h:((window.S&&S.von&&S.von[c])||0)}
function sl(c,v){var best=null;V.units(c).forEach(function(y){if(y.f>1&&Math.abs(v)>=y.f&&(!best||y.f>best.f))best=y});
 return n(v)+' '+e(it(c).u)+(best?'<small> ≈ '+n(v/best.f)+' '+e(best.u)+'</small>':'')}
function gis(){var m={};E.forEach(function(x){if(x.t==='gi')m[x.cn+'|'+x.day+'|'+(x.from||x.day)]=x;else if(x.t==='xgi')Object.keys(m).forEach(function(k){if(m[k].id===x.ref)delete m[k]})});return Object.keys(m).map(function(k){var g=m[k];(g.sp||[]).forEach(nho);return g})}
function ton(Z,G,i,c){return window.TKX?TKX.ton(i,c):null}
function ngayCong(a,b){return Math.max(1,Math.round((new Date(b+'T00:00:00Z')-new Date(a+'T00:00:00Z'))/864e5)+1)}
function dmy(s){return s?s.split('-').reverse().join('/'):''}
/* trung bình dùng mỗi ngày (7 lần nạp gần nhất) */
function tb(G,i,c){var a=G.filter(function(g){return g.cn===i}).sort(function(x,y){return x.day<y.day?1:-1}).slice(0,7),t=0,d=0;
 a.forEach(function(g){d+=g.days||1;g.rows.forEach(function(r){if(r[0]===c)t+=r[1]})});return d?t/d:0}
function card(a,b){return '<div class="bh-k"><small>'+a+'</small><b>'+b+'</b></div>'}
function tbl(h,rows,cls){return '<div class="bh-w '+(cls||'')+'"><table><tr>'+h.map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr>'+rows.join('')+'</table></div>'}
function tr(a,cls){return '<tr class="'+(cls||'')+'"><td>'+a.join('</td><td>')+'</td></tr>'}
/* ---------- Tồn kho ---------- */
function nguon(i,c){var x=window.TKX&&TKX.info(i,c);if(!x)return '';var m=x.mv,t=[];if(m.nhap)t.push((m.nhap>0?'+':'')+n(m.nhap)+' nhập');if(m.cb)t.push((m.cb>0?'+':'')+n(m.cb)+' chế biến');if(m.ck)t.push((m.ck>0?'+':'')+n(m.ck)+' chuyển');if(m.ban)t.push(n(m.ban)+' bán');
 return '<small class="bh-src">'+e(x.src)+' '+dmy(x.srcDay)+(t.length?' '+t.join(' ').replace(/ /g,' '):'')+'</small>'}
function doiChieu(){if(!window.TKX)return '';var h='';[0,1].forEach(function(i){var L=TKX.lech(i);if(!L)return h+='<p class="bh-dc"><b>'+CN[i]+'</b>: chưa nạp báo cáo tồn iPOS (vào Kho → Cân kho để nạp) nên chưa đối chiếu được.</p>';
  var rows=L.rows.sort(function(a,b){return Math.abs(b.df*von(b.c))-Math.abs(a.df*von(a.c))});
  h+='<details class="bh-dc"><summary><b>'+CN[i]+'</b>: '+(rows.length?'<span class="bh-bad">lệch '+rows.length+'/'+L.n+' mã</span> so với báo cáo iPOS đã nạp':'<span class="bh-okk">khớp 100% ('+L.n+' mã)</span> với báo cáo iPOS đã nạp')+' <small>(nạp '+dmy(L.pos.day)+')</small></summary>'+
  (rows.length?tbl(['Hàng','App','iPOS','Lệch','Giá trị lệch','Nguồn số của app'],rows.map(function(r){return tr([e(it(r.c).n),sl(r.c,r.app),sl(r.c,r.pos),(r.df>0?'+':'')+n(r.df)+' '+e(it(r.c).u),tien(r.df*von(r.c)),e(r.src)+(r.hint?'<small class="bh-bad">⚠️ '+e(r.hint)+'</small>':'')])}))+'<p><small>App lệch iPOS khi sau báo cáo có nhập, chế biến, bán chưa vào iPOS, hoặc đã có số đếm thực tế mới hơn báo cáo. Muốn iPOS khớp thực tế: Cân kho → tải file tồn đầu kỳ gợi ý rồi nhập vào iPOS.</small></p>':'')+'</details>'});
 return '<div class="bh-dcw"><h3>Đối chiếu app với iPOS</h3>'+h+'</div>'}
function phanTich(){var cols=st.shop==='all'?[0,1]:[+st.shop],list=[],tong=[0,0],dem={all:0,low:0,het:0,chua:0},G=gis();
 Object.keys(V.cat).forEach(function(c){var v=[0,1].map(function(i){return ton(null,G,i,c)}),s='ok',con=null;
  if(cols.every(function(i){return v[i]===null}))s='chua';else{cols.forEach(function(i){if(v[i]===null)return;tong[i]+=Math.max(0,v[i])*von(c);var a=tb(G,i,c);if(a>0){var d=Math.max(0,v[i])/a;if(con===null||d<con)con=d}});
   if(cols.reduce(function(a,i){return a+(v[i]||0)},0)<=0)s='het';else if(con!==null&&con<2||cols.some(function(i){return v[i]!==null&&v[i]<=0}))s='low'}
  if(s!=='chua')dem.all++;if(s!=='ok')dem[s]++;list.push({c:c,v:v,s:s,con:con})});
 return {cols:cols,list:list,tong:tong,dem:dem}}
/* Tổng quan nhanh: giá trị tồn, cảnh báo hết hàng, doanh số gần nhất, lối tắt */
function resumTq(){var shop=st.shop;st.shop='all';var P=phanTich();st.shop=shop;var G=gis(),h='<h3>Tổng quan nhanh</h3>';
 var low=P.list.filter(function(r){return r.s==='het'||r.s==='low'}).sort(function(a,b){return (a.s==='het'?0:1)-(b.s==='het'?0:1)||((a.con==null?99:a.con)-(b.con==null?99:b.con))});
 var ds=[0,1].map(function(i){var g=G.filter(function(x){return x.cn===i&&x.sp}).sort(function(a,b){return a.day<b.day?1:-1})[0];if(!g)return null;var r=tinhBan(g.sp);return {g:g,r:r}});
 h+='<div class="bh-ks">'+card('Giá trị tồn kho',tien(P.tong[0]+P.tong[1])+'<small>'+CN[0]+': '+tien(P.tong[0])+' · '+CN[1]+': '+tien(P.tong[1])+'</small>')+
  card('🔴 Hết hàng',P.dem.het+' mã')+card('🟡 Sắp hết (dưới 2 ngày)',P.dem.low+' mã')+card('Đang theo dõi',P.dem.all+' mã')+'</div>';
 h+='<h4>Doanh số gần nhất</h4><div class="bh-ks">'+ds.map(function(x,i){return x?card(CN[i]+' · '+dmy(x.g.from||x.g.day)+(x.g.to&&x.g.to!==(x.g.from||x.g.day)?'–'+dmy(x.g.to):''),(x.r.dt||!x.r.xuat?tien(x.r.dt):tien(x.r.xuat))+'<small>'+(x.r.dt||!x.r.xuat?n(x.r.ly)+' ly':'giá trị NVL xuất')+' · '+(x.g.days||1)+' ngày</small>'):card(CN[i],'Chưa nạp số bán')}).join('')+'</div>';
 h+='<h4>⚠️ Cảnh báo hàng cần đặt / sắp hết</h4>'+(low.length?tbl(['Hàng','Còn ở '+CN[0],'Còn ở '+CN[1],'Tình trạng'],low.slice(0,12).map(function(r){var c=r.c;return tr([e(it(c).n),r.v[0]===null?'—':sl(c,r.v[0]),r.v[1]===null?'—':sl(c,r.v[1]),{het:'🔴 Hết',low:'🟡 Sắp hết'}[r.s]+(r.con!==null?'<small> ~'+n(r.con)+' ngày</small>':'')],'bh-'+r.s)}))+(low.length>12?'<p><small>Còn '+(low.length-12)+' mã nữa, xem ở Tồn kho chi tiết.</small></p>':''):'<p class="bh-okk">Chưa có mặt hàng nào sắp hết.</p>');
 h+='<h4>Đi nhanh tới</h4><div class="bh-go">'+[['tonk','📦 Tồn kho chi tiết'],['bm','🎯 Kiểm kê bốc mẫu'],['ban','🧾 Nạp số bán'],['dh','🛒 Đặt hàng ngày mai'],['kho','📥 Nhập hàng']].map(function(x){return '<button data-bhgo="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>';
 return h}
function tonKho(){var P=phanTich(),cols=P.cols,list=P.list,tong=P.tong,dem=P.dem;
 var f=list.filter(function(r){return (st.loc==='all'?r.s!=='chua':r.s===st.loc)&&(it(r.c).n+' '+r.c).toLowerCase().indexOf(st.q.toLowerCase())>=0})
  .sort(function(a,b){return String(it(a.c).g).localeCompare(String(it(b.c).g))||it(a.c).n.localeCompare(it(b.c).n,'vi')}),g='',rows=[];
 f.forEach(function(r){var c=r.c,x=it(c),t=cols.reduce(function(a,i){return a+(r.v[i]||0)},0);if(x.g!==g){g=x.g;rows.push('<tr class="bh-g"><td colspan="'+(cols.length+5)+'">'+e(g)+'</td></tr>')}
  var q=function(i){return r.v[i]===null?'—':sl(c,r.v[i])+nguon(i,c)};
  rows.push(tr([e(x.n)].concat(cols.map(q),[r.s==='chua'?'—':'<b>'+sl(c,t)+'</b>',von(c)?n(von(c))+'đ/'+e(x.u):'<i>thiếu giá</i>',r.s==='chua'?'—':tien(Math.max(0,t)*von(c)),
   {het:'🔴 Hết',low:'🟡 Sắp hết',chua:'Chưa kiểm',ok:'🟢 Còn'}[r.s]+(r.con!==null?'<small> ~'+n(r.con)+' ngày</small>':'')]),'bh-'+r.s))});
 return '<h3>Tồn kho chi tiết</h3><div class="bh-f">'+[['all','Cả 2 cửa hàng'],['0',CN[0]],['1',CN[1]]].map(function(a){return '<button data-bhs="'+a[0]+'" class="'+(String(st.shop)===a[0]?'on':'')+'">'+a[1]+'</button>'}).join('')+'</div><div class="bh-ks">'+cols.map(function(i){return card(CN[i],tien(tong[i]))}).join('')+(cols.length>1?card('Tổng giá trị tồn',tien(tong[0]+tong[1])):'')+'</div><div class="bh-f">'+
  [['all','Đang theo dõi'],['low','Sắp hết'],['het','Hết'],['chua','Chưa kiểm']].map(function(a){return '<button data-bhl="'+a[0]+'" class="'+(st.loc===a[0]?'on':'')+'">'+a[1]+' ('+dem[a[0]]+')</button>'}).join('')+
  '<input id="bh-q" placeholder="Tìm hàng" value="'+e(st.q)+'"></div><p class="bh-note"><small>Tồn = mốc mới nhất (báo cáo iPOS / số đếm thực tế / tồn đầu kỳ) + nhập mua + chế biến + chuyển kho − số bán theo công thức. Dòng nhỏ dưới số cho biết mốc và biến động đã tính.</small></p>'+
  tbl(['Hàng'].concat(cols.map(function(i){return CN[i]}),['Tổng','Giá vốn','Giá trị','Tình trạng']),rows,'bh-st')+doiChieu()}
/* ---------- Bán ---------- */
function doc(file,i){if(!(st.from&&st.to&&st.to>=st.from))return hoi('Chọn từ ngày – đến ngày trước khi nạp file',null,function(){});file.arrayBuffer().then(function(buf){var w=XLSX.read(buf),r=XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]],{header:1});
 var sp=r.slice(2).filter(function(x){return x[0]&&Number(x[4])>0}).map(function(x){return [String(x[0]),x[1],x[3]||x[2],Number(x[4]),Number(x[6])||0]});
 if(!sp.length)return hoi('File không đúng mẫu GOOD_ISSUE_POS',null,function(){});st.f[i]={name:file.name,sp:sp};ve()})}
/* Dòng NVL / CCDC xuất (file "NVL bán xuất"): không có công thức, và là mã NVL/CCDC trong danh mục
   hoặc đơn vị không phải Ly/Phần. p = [mã, tên, đơn vị, số lượng, giá trị] */
var KHO=null;
function kho(c){if(!KHO){KHO={};((window.KK_DATA||{}).items||[]).forEach(function(x){KHO[x[0]]={loai:x[4],nhom:x[5]}})}return KHO[c]}
function laNvl(p){if(B.ct[p[0]])return false;var k=kho(p[0]);if(k)return k.loai==='NVL'||k.loai==='CCDC';var u=V.norm(p[2]);return u!==V.norm('LY')&&u!==V.norm('PHAN')}
function nho(p){if(!V.cat[p[0]]&&!B.ct[p[0]])TEN[p[0]]={n:p[1],u:p[2],g:'Chưa có trong danh mục'}}
function tinhBan(sp){var u={},thieu=[],ly=0,dt=0,xuat=0,mon=0,ma=0;sp.forEach(function(p){
 if(laNvl(p)){nho(p);xuat+=p[4];ma++;var h0=hs(p[0],p[2]);if(h0===null){thieu.push(it(p[0]).n+' (thiếu quy đổi '+p[2]+')');return}u[p[0]]=(u[p[0]]||0)+p[3]*h0;return}
 if(V.norm(p[2])===V.norm('LY'))ly+=p[3];dt+=p[4];if(p[4]>0)mon+=p[3];var ct=B.ct[p[0]];if(!ct){thieu.push(p[1]+' (chưa có công thức)');return}
 ct.forEach(function(r){var h=hs(r[0],r[1]);if(h===null){thieu.push(it(r[0]).n+' (thiếu quy đổi '+r[1]+')');return}u[r[0]]=(u[r[0]]||0)+r[2]*h*p[3]})});
 return {u:u,ly:ly,dt:dt,xuat:xuat,mon:mon,ma:ma,thieu:thieu}}
/* ---------- Xếp hạng, phân loại ---------- */
var LOAI=[['ts','🧋 Trà sữa'],['tp','🍡 Topping'],['cc','🥤 CCDC (ly, nắp, ống hút, bao bì)'],['st','🥛 Sữa · Trà · Cà phê khác'],['pc','🍯 Sirup · Mứt · Sốt · Bột · Kem'],['k','🍹 Khác']];
function loaiCua(o){var k=kho(o.c),t=String(o.n).toLowerCase().normalize('NFC');
 if(o.nvl){if((k&&(k.loai==='CCDC'||/^(Ly|Túi)/.test(k.nhom)))||/^(ly|nắp|ống hút|muỗng|túi|bọc|giấy|hộp)/.test(t))return 'cc';
  if(k&&/^Topping/.test(k.nhom))return 'tp';if(t.indexOf('trà sữa')>=0)return 'ts';if(k&&/^Sữa/.test(k.nhom))return 'st';return k?'pc':'k'}
 if(/^TP\d/.test(o.c)||V.norm(o.dv)===V.norm('PHAN')||t.indexOf('topping')>=0)return 'tp';
 return /^TS\d/.test(o.c)||t.indexOf('trà sữa')>=0?'ts':'k'}
function xepHang(data){var m={};data.forEach(function(d,i){if(d)d.sp.forEach(function(p){var o=m[p[0]]=m[p[0]]||{c:p[0],n:p[1],dv:p[2],q:[0,0],t:0,nvl:laNvl(p)};o.q[i]+=p[3];o.t+=p[4]})});
 var all=Object.keys(m).map(function(k){var o=m[k];o.l=loaiCua(o);return o});if(!all.length)return '';
 var h='<h3>Xếp hạng · phân loại</h3>';
 [false,true].forEach(function(nvl){var ds=all.filter(function(o){return o.nvl===nvl});if(!ds.length)return;
  var tong=ds.reduce(function(a,o){return a+o.t},0),cot=nvl?'Giá trị xuất':'Doanh thu',khong=ds.filter(function(o){return nvl&&!o.t});
  h+='<h4>'+(nvl?'Nguyên liệu, CCDC đã xuất':'Món đã bán')+' · '+ds.length+' mã · '+tien(tong)+'</h4>';
  h+='<p class="bh-note"><small>'+(nvl?'Xếp theo giá trị xuất (ML, Gram, Cái không so số lượng với nhau được).':'Xếp theo số lượng bán.')+' Loại A: nhóm đầu chiếm 80% '+cot.toLowerCase()+' của mỗi phân loại, B: 15% tiếp theo, C: còn lại.</small></p>';
  if(khong.length)h+='<p class="bh-bad">⚠️ '+khong.length+' mã có giá 0đ trong file iPOS nên chưa xếp loại được: '+khong.map(function(o){return e(o.n)}).join(', ')+'.</p>';
  LOAI.forEach(function(L){var a=ds.filter(function(o){return o.l===L[0]});if(!a.length)return;
   var sum=a.reduce(function(x,o){return x+o.t},0),luy=0;
   a.slice().sort(function(x,y){return y.t-x.t}).forEach(function(o){o.abc=o.t>0?(luy<sum*0.8?'A':luy<sum*0.95?'B':'C'):'—';luy+=o.t});
   a.sort(function(x,y){return nvl?y.t-x.t||(y.q[0]+y.q[1])-(x.q[0]+x.q[1]):(y.q[0]+y.q[1])-(x.q[0]+x.q[1])||y.t-x.t});
   h+='<details open><summary><b>'+L[1]+'</b> · '+a.length+' mã · '+tien(sum)+(tong>0?' ('+n(sum/tong*100)+'%)':'')+'</summary>'+
    tbl(['Hạng',nvl?'Hàng':'Món',CN[0],CN[1],'Tổng',cot,'Loại'],a.map(function(o,k){return tr([k+1,e(o.n),n(o.q[0]),n(o.q[1]),'<b>'+n(o.q[0]+o.q[1])+'</b> '+e(o.dv),tien(o.t),'<b>'+o.abc+'</b>'])}))+'</details>'})});
 return h}
function banHang(){var G=gis(),Z=N.snap(),ok=st.from&&st.to&&st.to>=st.from,day=st.to,days=ok?ngayCong(st.from,st.to):0;
 var data=[0,1].map(function(i){if(st.f[i])return {sp:st.f[i].sp,days:days,moi:1};if(!ok)return null;var g=G.filter(function(x){return x.cn===i&&x.day===day&&x.sp&&(x.from||x.day)===st.from})[0];return g?{sp:g.sp,days:g.days||1}:null});
 var h='<h3>Số bán POS</h3><div class="bh-per"><b>1. Chọn thời gian của file doanh số</b><div class="bh-f"><label>Từ ngày <input type="date" id="bh-d1" value="'+st.from+'"></label><label>Đến ngày <input type="date" id="bh-d2" value="'+st.to+'" min="'+st.from+'"></label></div>'+
  (ok?'<p class="bh-okk">Doanh số từ <b>'+dmy(st.from)+'</b> đến <b>'+dmy(st.to)+'</b> ('+days+' ngày)</p>':st.from&&st.to?'<p class="bh-bad">Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.</p>':'<p class="bh-bad">Chọn từ ngày – đến ngày trước, rồi mới nạp file.</p>')+'</div>'+
  '<p><b>2. Nạp file GOOD_ISSUE của từng cửa hàng</b></p><div class="bh-ks">'+
  [0,1].map(function(i){return '<label class="bh-k'+(ok?'':' bh-off')+'">📄 File '+CN[i]+'<input type="file" accept=".xlsx" data-bhf="'+i+'"'+(ok?'':' disabled')+'><small>'+(st.f[i]?e(st.f[i].name):'')+'</small></label>'}).join('')+'</div>';
 if(ok){var tr2=G.filter(function(g){var a=g.from||g.day,b=g.to||g.day;return a<=st.to&&b>=st.from&&!(g.day===st.to&&(g.from||g.day)===st.from)});
  if(tr2.length)h+='<p class="bh-bad">⚠️ Khoảng ngày này trùng với số bán đã lưu: '+tr2.map(function(g){return CN[g.cn]+' '+dmy(g.from||g.day)+(g.to&&g.to!==g.from?'–'+dmy(g.to):'')}).join('; ')+'. Lưu thêm sẽ bị trừ tồn hai lần cho các ngày trùng, hãy xóa/sửa khoảng cũ trước.</p>'}
 var R=data.map(function(d){return d&&tinhBan(d.sp)});if(!R[0]&&!R[1])return h+'<p>'+(ok?'Chọn file để xem thống kê.':'')+'</p>';
 h+='<div class="bh-pr">📅 Số liệu bán từ <b>'+dmy(st.from)+'</b> đến <b>'+dmy(st.to)+'</b> ('+days+' ngày)</div>';
 if(st.f[0]||st.f[1])h+='<button id="bh-save" class="bh-save">Lưu số bán '+dmy(st.from)+' – '+dmy(st.to)+' (trừ tồn kho)</button>';
 var sum=function(k){return R.reduce(function(a,r){return a+(r?r[k]:0)},0)};
 var coMon=sum('mon')>0||sum('dt')>0||!sum('ma'),coXuat=sum('ma')>0;
 var cot=function(r){var cost=0;Object.keys(r.u).forEach(function(c){cost+=r.u[c]*von(c)});return (coMon?[n(r.ly),n(r.mon),tien(r.dt)]:[]).concat(coXuat?[n(r.ma),tien(r.xuat)]:[],[tien(cost)])};
 var gop={u:{},ly:sum('ly'),mon:sum('mon'),dt:sum('dt'),ma:sum('ma'),xuat:sum('xuat')};R.forEach(function(r){if(r)Object.keys(r.u).forEach(function(c){gop.u[c]=(gop.u[c]||0)+r.u[c]})});
 var dau=(coMon?['Số ly','Tổng món bán','Doanh thu']:[]).concat(coXuat?['Số dòng NVL xuất','Giá trị xuất (iPOS)']:[],['Giá vốn NVL (app)']);
 h+=tbl([''].concat(dau),[0,1].map(function(i){return tr([CN[i]].concat(R[i]?cot(R[i]):dau.map(function(){return '—'})))}).concat(tr(['<b>Tổng 2 CH</b>'].concat(cot(gop)))));
 h+=xepHang(data);
 var codes={};R.forEach(function(r){if(r)Object.keys(r.u).forEach(function(c){codes[c]=1})});
 var nvl=[],dat=[];Object.keys(codes).sort(function(a,b){return it(a).n.localeCompare(it(b).n,'vi')}).forEach(function(c){var u=[0,1].map(function(i){return R[i]?R[i].u[c]||0:0});
  nvl.push(tr([e(it(c).n),sl(c,u[0]),sl(c,u[1]),'<b>'+sl(c,u[0]+u[1])+'</b>',tien((u[0]+u[1])*von(c))]));
  [0,1].forEach(function(i){if(!R[i]||!u[i])return;var t=ton(Z,G,i,c);
   /* số bán chưa lưu thì chưa trừ trong tồn */
   if(t!==null&&data[i].moi){var k=TKX.info(i,c);if(k.rank===1?day>=k.srcDay:day>k.srcDay){t-=u[i];G.forEach(function(g){if(g.cn===i&&g.day===day&&(g.from||g.day)===st.from)g.rows.forEach(function(r){if(r[0]===c)t+=r[1]})})}}
   var can=u[i]/data[i].days*1.2,o=can-Math.max(0,t||0);if(o>0)dat.push(tr([CN[i],e(it(c).n),sl(c,can),t===null?'chưa kiểm':sl(c,t),'<b>'+sl(c,Math.ceil(o))+'</b>']))})});
 h+='<h3>Nguyên vật liệu đã dùng</h3>'+tbl(['Nguyên vật liệu',CN[0],CN[1],'Tổng','Giá vốn'],nvl)+
  '<h3>Dự kiến đặt cho ngày mai</h3><p><small>Cần = lượng dùng trung bình 1 ngày + 20% dự phòng, trừ tồn. Hàng chưa kiểm được coi như tồn 0.</small></p>'+tbl(['Cửa hàng','Hàng','Cần','Tồn','Đặt'],dat);
 var th=R.reduce(function(a,r){return a.concat(r?r.thieu:[])},[]).filter(function(x,k,a){return a.indexOf(x)===k});
 if(th.length)h+='<details><summary>⚠️ '+th.length+' mục chưa tính được NVL</summary><p>'+th.map(e).join('<br>')+'</p></details>';return h}
function luu(){var job=[0,1].filter(function(i){return st.f[i]});(function next(){if(!job.length){st.f=[];ve();return hoi('Đã lưu số bán, tồn kho đã trừ theo công thức',null,function(){})}
 var i=job.shift(),r=tinhBan(st.f[i].sp);
 google.script.run.withSuccessHandler(function(x){window.E=x;next()}).withFailureHandler(loi).KHO_ghi(window.code,{t:'gi',cn:i,day:st.to,from:st.from,to:st.to,days:ngayCong(st.from,st.to),id:Date.now()+'-'+i,at:new Date().toISOString(),name:st.f[i].name,sp:st.f[i].sp,rows:Object.keys(r.u).map(function(c){return [c,r.u[c]]})})})()}
/* ---------- gắn vào trang ---------- */
function gan(){var M=document.getElementById('m');if(!M||['tq','ban','tonk','bm'].indexOf(tab)<0)return;var d=document.getElementById('bh');
 if(tab!=='ban'){M.innerHTML='';d=null}
 else if(!d&&!M.querySelector('#bh-old')){var old=document.createElement('details');old.id='bh-old';old.className='bh-old';old.innerHTML='<summary>Ghi bán thủ công từng món (cách cũ)</summary>';while(M.firstChild)old.appendChild(M.firstChild);M.appendChild(old)}
 if(!d){d=document.createElement('div');d.id='bh';M.insertBefore(d,M.firstChild)}
 d.innerHTML=tab==='tq'?resumTq():tab==='tonk'?tonKho():tab==='bm'?(window.BMX?BMX.panel():''):banHang()}
var o=window.ve;window.ve=function(){o();try{gan()}catch(x){console.error(x)}};
document.addEventListener('click',function(ev){var t=ev.target;if(t.dataset&&t.dataset.bhs!==undefined){st.shop=t.dataset.bhs;gan()}else if(t.dataset&&t.dataset.bhgo){window.tab=t.dataset.bhgo;window.ve();scrollTo(0,0)}else if(t.dataset&&t.dataset.bhl){st.loc=t.dataset.bhl;gan()}else if(t.id==='bh-save')luu()});
document.addEventListener('change',function(ev){var t=ev.target;if(t.dataset&&t.dataset.bhf)doc(t.files[0],+t.dataset.bhf);else if(t.id==='bh-d1'){st.from=t.value;if(st.to&&st.to<st.from)st.to='';st.f=[];gan()}else if(t.id==='bh-d2'){st.to=t.value;st.f=[];gan()}else if(t.id==='bh-q'){st.q=t.value;gan()}});
var s=document.createElement('style');s.textContent='#bh{max-width:980px;margin:0 auto 16px}.bh-ks{display:flex;gap:8px;flex-wrap:wrap}.bh-k{flex:1;min-width:150px;border:1px solid var(--ln);background:var(--c);border-radius:12px;padding:10px}.bh-k b{display:block;font-size:20px}.bh-k input{width:100%}.bh-f{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.bh-f .on{font-weight:700;border:2px solid}.bh-w{overflow-x:auto}.bh-w table{width:100%;border-collapse:collapse;background:var(--c);font-size:14px}.bh-w td,.bh-w th{border:1px solid var(--ln);padding:6px 8px;text-align:left}.bh-w small{display:block}.bh-g td{font-weight:700;background:var(--so)}.bh-het td:last-child{color:var(--bad);font-weight:700}.bh-save{width:100%;margin:10px 0;min-height:44px}.bh-per{border:1px solid var(--ln);background:var(--c);border-radius:12px;padding:10px;margin:8px 0}.bh-per label{font-size:13px;color:var(--mu)}.bh-per input{display:block}.bh-pr{background:var(--so);border-left:4px solid var(--p);border-radius:8px;padding:8px 10px;margin:10px 0}.bh-okk{color:#1b7a3d}.bh-bad{color:var(--bad,#c0362c)}.bh-off{opacity:.5}.bh-src{font-size:11px;color:var(--mu);line-height:1.25}.bh-note{margin:4px 0}.bh-dcw{margin-top:16px}.bh-dc{margin:6px 0}.bh-w.bh-st{overflow:visible}.bh-w.bh-st th{position:sticky;top:var(--hh,0px);z-index:3;background:#dbe9f2;box-shadow:0 1px 0 var(--ln)}@media(max-width:700px){.bh-w.bh-st table{font-size:12.5px}.bh-w.bh-st td,.bh-w.bh-st th{padding:5px 4px}}';document.head.appendChild(s);
var s2=document.createElement('style');s2.textContent='.bh-go{display:flex;gap:8px;flex-wrap:wrap}.bh-go button{min-height:44px;flex:1;min-width:150px}.bh-old{margin-top:16px;border:1px dashed var(--ln);border-radius:12px;padding:8px 12px}.bh-old>summary{cursor:pointer;font-weight:600;color:var(--mu)}#bh h4{margin:16px 0 6px}.bh-k small{display:block;font-weight:400;font-size:12px;color:var(--mu)}';document.head.appendChild(s2);
/* ---------- Menu 5 nhóm: Tổng quan · Tồn kho · Nhập/Chuyển · Chế biến/Đặt hàng/Cân kho · Bán ---------- */
var GRP=[['tq','Tổng quan','tq',['tq']],['tonk','Tồn kho','kho',[]],['nhap','Nhập · Chuyển','ck',[]],['sx','Chế biến · Đặt hàng','cb',[]],['ban','Bán','ban',['ban']],['kh','Khác','dl',[]]];
var ITEMS={
 tonk:[['tonk','Tồn kho chi tiết','XEM · Chọn cửa hàng, số lượng, giá vốn, hàng sắp hết, đối chiếu iPOS'],['kt:gv','Tạo phiếu kiểm kê','KIỂM · Giao nhân viên đếm theo nhóm hàng, đặt hạn hoàn tất'],['bm','Kiểm kê bốc mẫu','KIỂM · Bốc ngẫu nhiên vài mã, mọi tài khoản nhận popup đếm'],['kt:kk','Kiểm kho cuối ngày','KIỂM · Đếm thực tế rồi lưu số cuối ngày'],['hh','Kiểm kho · hao hụt','KIỂM · Nhập số thực tế, trừ hàng chế biến, nhật ký hao hụt'],['kt:ds','Đối soát với iPOS','ĐỐI SOÁT · So tồn app với báo cáo tồn iPOS'],['kt:cb','Cảnh báo kiểm kho','ĐỐI SOÁT · Mã lệch, mã chưa kiểm'],['kt:nk','Nhật ký kiểm kê','Các phiếu đã lưu']],
 nhap:[['kho','Nhập hàng nhanh','NHẬP · Ghi nhanh hàng mua về trong ngày'],['kt:nhap','Phiếu nhập hàng đầu ngày','NHẬP · Phiếu nhập, xuất Excel để nhập vào iPOS'],['ck','Chuyển hàng giữa 2 cửa hàng','CHUYỂN · Chuyển kho CN1 ⇄ CN2'],['kt:tdk','Nhập tồn đầu kỳ','NHẬP · Số tồn đầu kỳ của từng mã']],
 sx:[['cb','Chế biến','NVL thô thành thành phẩm, sổ chế biến'],['dh','Đặt hàng ngày mai','Nạp số bán POS, đề xuất đặt, duyệt, chép Zalo'],['tkd','Xuất bán & dự kiến đặt','Thống kê theo ngày, chép dán Zalo'],['dat','Gợi ý đặt theo mức cần','Mức cần tự đặt cho từng mã'],['so','Sổ nấu','Báo cáo nấu trong ngày'],['cankho','Cân kho','CÂN · Nạp báo cáo tồn iPOS, nhập số thực tế, file tồn đầu kỳ gợi ý']],
 kh:[['dl','Dữ liệu','Nạp file danh mục, công thức, giá bán'],['dvu','Đơn vị chẵn / lẻ','Xem và chỉnh đơn vị từng mã'],['nv','Nhân viên','Tài khoản, mật khẩu, phân quyền, nhóm hàng kiểm'],['@sp','Danh sách sản phẩm','Thêm, sửa, xóa, cập nhật từ file Excel'],['@ketca','Két tiền','Mở trang kết ca tiền'],['@out','Đăng xuất','Thoát tài khoản trên máy này']]};
var QMAP={hh:'kho',tq:'tq',tonk:'tq',bm:'tq',ban:'ban',kho:'kho',ck:'ck',cb:'cb',dh:'dat',tkd:'dat',dat:'dat',so:'so',dl:'dl',dvu:'dl'};
function mOk(t){var m=window.TH_ME,b=t.split(':')[0];if(b==='nv')return !!m&&m.role==='admin';if(!m||m.role!=='nhanvien')return true;var q=m.quyen||[];
 if(b==='sp'||b==='cankho')return false;if(b==='kt')return t==='kt:gv'||q.indexOf('kt')>=0;if(b==='out')return true;if(b==='ketca')return ['ca','sg','tk','tq'].some(function(k){return q.indexOf(k)>=0});var k=QMAP[b];return !k||q.indexOf(k)>=0}
function subNow(){var b=document.querySelector('.sg button.on');return b?b.dataset.k:''}
function itOn(x){var p=x[0].split(':');return p[0]===tab&&(p.length<2||subNow()===p[1])}
function mList(k){return (ITEMS[k]||[]).filter(function(x){return mOk(x[0].replace('@',''))})}
function navMenu(){return (window.brandHtml?window.brandHtml():'<div class="brand">Tách Hoa</div>')+GRP.filter(function(G){return G[3].some(mOk)||mList(G[0]).length}).map(function(G){var one=G[3].length===1,on=G[3].indexOf(tab)>=0||mList(G[0]).some(itOn);
 return '<button '+(one?'data-tab="'+G[3][0]+'"':'data-grp="'+G[0]+'"')+' class="'+(on?'on':'')+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+((window.IC&&(IC[G[2]]||IC.dl))||'')+'</svg><span>'+G[1]+(one?'':' ▴')+'</span></button>'}).join('')}
function openMenu(k){var G=GRP.filter(function(x){return x[0]===k})[0];if(!G)return;var s=document.getElementById('ncs');
 if(!s){s=document.createElement('div');s.id='ncs';s.className='ncs';s.innerHTML='<div class="bk"></div><div class="pn"></div>';document.body.appendChild(s)}
 s.querySelector('.pn').innerHTML='<div class="hd"><b>'+G[1]+'</b><button data-nc="shut" aria-label="Đóng">✕</button></div>'+mList(k).map(function(x){var sp=x[0].charAt(0)==='@',p=x[0].replace('@','').split(':');
  return '<button class="si'+(itOn(x)?' on':'')+'" '+(sp?'data-nc="'+p[0]+'"':'data-tab="'+p[0]+'"'+(p[1]?' data-sub="'+p[1]+'"':'')+' data-nc="shut"')+'><svg viewBox="0 0 24 24" aria-hidden="true">'+((window.IC&&(IC[p[0]]||IC.dl))||'')+'</svg><span><b>'+x[1]+'</b><small>'+x[2]+'</small></span></button>'}).join('');
 s.classList.add('on');requestAnimationFrame(function(){requestAnimationFrame(function(){s.classList.add('go')})})}
document.addEventListener('click',function(ev){var t=ev.target.closest?ev.target:null;if(!t)return;var g=t.closest('#nav [data-grp]');if(g){ev.stopImmediatePropagation();ev.preventDefault();openMenu(g.dataset.grp);return}
 var b=t.closest('[data-sub]');if(b&&b.dataset.tab)window.__ksub=b.dataset.sub},true);
var o2=window.ve;window.ve=function(){o2();try{var n=document.getElementById('nav');if(n)n.innerHTML=navMenu();
 if(window.__ksub&&tab==='kt'){var bt=document.querySelector('[data-kk="sub"][data-k="'+window.__ksub+'"]');window.__ksub=null;if(bt)bt.click()}}catch(x){console.error(x)}};
var s3=document.createElement('style');s3.textContent='#nav [data-ck=tab]{display:none!important}';document.head.appendChild(s3);
if(window.E)window.ve();
})();
