/* Tổng quan: bảng tồn kho + giá vốn. Bán: nạp GOOD_ISSUE POS từng cửa hàng, thống kê, trừ NVL theo công thức, gợi ý đặt mai. */
(function(){
var V=window.DV,N=window.NCX,B=window.BHD;if(!V||!N||!B)return;
var CN=window.CN||['CN1 30/4','CN2 NVC'],st={f:[],from:'',to:'',q:'',loc:'all'};
function e(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function n(v){return (Math.round(v*100)/100).toLocaleString('vi-VN')}
function tien(v){return Math.round(v).toLocaleString('vi-VN')+'đ'}
function it(c){return V.cat[c]||{n:c,u:'',g:'Khác'}}
/* 1 đơn vị u = bao nhiêu đơn vị chính; null nếu thiếu quy đổi */
function hs(c,u){var k=V.norm(u),b=V.norm(it(c).u),x=null;if(k===b)return 1;
 V.units(c).forEach(function(y){if(V.norm(y.u)===k)x=y.f});if(x)return x;
 var seen={},q=[[k,1]];while(q.length){var a=q.shift();if(a[0]===b)return a[1];if(seen[a[0]])continue;seen[a[0]]=1;
  (B.qd[c]||[]).forEach(function(r){var f=V.norm(r[0]),t=V.norm(r[1]);if(f===a[0])q.push([t,a[1]*r[2]]);else if(t===a[0])q.push([f,a[1]/r[2]])})}
 return null}
function von(c){var g=B.gia[c],h=g&&hs(c,g[0]);return h?g[1]/h:((window.S&&S.von&&S.von[c])||0)}
function sl(c,v){var best=null;V.units(c).forEach(function(y){if(y.f>1&&Math.abs(v)>=y.f&&(!best||y.f>best.f))best=y});
 return n(v)+' '+e(it(c).u)+(best?'<small> ≈ '+n(v/best.f)+' '+e(best.u)+'</small>':'')}
function gis(){var m={};E.forEach(function(x){if(x.t==='gi')m[x.cn+'|'+x.day+'|'+(x.from||x.day)]=x;else if(x.t==='xgi')Object.keys(m).forEach(function(k){if(m[k].id===x.ref)delete m[k]})});return Object.keys(m).map(function(k){return m[k]})}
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
function tonKho(){var list=[],tong=[0,0],dem={all:0,low:0,het:0,chua:0},G=gis();
 Object.keys(V.cat).forEach(function(c){var v=[0,1].map(function(i){return ton(null,G,i,c)}),s='ok',con=null;
  if(v[0]===null&&v[1]===null)s='chua';else{[0,1].forEach(function(i){if(v[i]===null)return;tong[i]+=Math.max(0,v[i])*von(c);var a=tb(G,i,c);if(a>0){var d=Math.max(0,v[i])/a;if(con===null||d<con)con=d}});
   if((v[0]||0)+(v[1]||0)<=0)s='het';else if(con!==null&&con<2||v.some(function(x){return x!==null&&x<=0}))s='low'}
  if(s!=='chua')dem.all++;if(s!=='ok')dem[s]++;list.push({c:c,v:v,s:s,con:con})});
 var f=list.filter(function(r){return (st.loc==='all'?r.s!=='chua':r.s===st.loc)&&(it(r.c).n+' '+r.c).toLowerCase().indexOf(st.q.toLowerCase())>=0})
  .sort(function(a,b){return String(it(a.c).g).localeCompare(String(it(b.c).g))||it(a.c).n.localeCompare(it(b.c).n,'vi')}),g='',rows=[];
 f.forEach(function(r){var c=r.c,x=it(c),t=(r.v[0]||0)+(r.v[1]||0);if(x.g!==g){g=x.g;rows.push('<tr class="bh-g"><td colspan="7">'+e(g)+'</td></tr>')}
  var q=function(i){return r.v[i]===null?'—':sl(c,r.v[i])+nguon(i,c)};
  rows.push(tr([e(x.n),q(0),q(1),r.s==='chua'?'—':'<b>'+sl(c,t)+'</b>',von(c)?n(von(c))+'đ/'+e(x.u):'<i>thiếu giá</i>',r.s==='chua'?'—':tien(Math.max(0,t)*von(c)),
   {het:'🔴 Hết',low:'🟡 Sắp hết',chua:'Chưa kiểm',ok:'🟢 Còn'}[r.s]+(r.con!==null?'<small> ~'+n(r.con)+' ngày</small>':'')],'bh-'+r.s))});
 return '<h3>Tồn kho hiện tại</h3><div class="bh-ks">'+card(CN[0],tien(tong[0]))+card(CN[1],tien(tong[1]))+card('Tổng giá trị tồn',tien(tong[0]+tong[1]))+'</div><div class="bh-f">'+
  [['all','Đang theo dõi'],['low','Sắp hết'],['het','Hết'],['chua','Chưa kiểm']].map(function(a){return '<button data-bhl="'+a[0]+'" class="'+(st.loc===a[0]?'on':'')+'">'+a[1]+' ('+dem[a[0]]+')</button>'}).join('')+
  '<input id="bh-q" placeholder="Tìm hàng" value="'+e(st.q)+'"></div><p class="bh-note"><small>Tồn = mốc mới nhất (báo cáo iPOS / số đếm thực tế / tồn đầu kỳ) + nhập mua + chế biến + chuyển kho − số bán theo công thức. Dòng nhỏ dưới số cho biết mốc và biến động đã tính.</small></p>'+
  tbl(['Hàng',CN[0],CN[1],'Tổng','Giá vốn','Giá trị','Tình trạng'],rows,'bh-st')+doiChieu()}
/* ---------- Bán ---------- */
function doc(file,i){if(!(st.from&&st.to&&st.to>=st.from))return hoi('Chọn từ ngày – đến ngày trước khi nạp file',null,function(){});file.arrayBuffer().then(function(buf){var w=XLSX.read(buf),r=XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]],{header:1});
 var sp=r.slice(2).filter(function(x){return x[0]&&Number(x[4])>0}).map(function(x){return [String(x[0]),x[1],x[3]||x[2],Number(x[4]),Number(x[6])||0]});
 if(!sp.length)return hoi('File không đúng mẫu GOOD_ISSUE_POS',null,function(){});st.f[i]={name:file.name,sp:sp};ve()})}
function tinhBan(sp){var u={},thieu=[],ly=0,dt=0;sp.forEach(function(p){if(V.norm(p[2])===V.norm('LY'))ly+=p[3];dt+=p[4];var ct=B.ct[p[0]];if(!ct){thieu.push(p[1]+' (chưa có công thức)');return}
 ct.forEach(function(r){var h=hs(r[0],r[1]);if(h===null){thieu.push(it(r[0]).n+' (thiếu quy đổi '+r[1]+')');return}u[r[0]]=(u[r[0]]||0)+r[2]*h*p[3]})});
 return {u:u,ly:ly,dt:dt,mon:sp.reduce(function(a,p){return a+(p[4]>0?p[3]:0)},0),thieu:thieu}}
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
 h+=tbl(['','Số ly','Tổng món bán','Doanh thu','Giá vốn NVL'],[0,1,2].map(function(i){var rs=i<2?[R[i]]:R,cost=0;rs.forEach(function(r){if(r)Object.keys(r.u).forEach(function(c){cost+=r.u[c]*von(c)})});
  return tr(i<2?[CN[i]].concat(R[i]?[n(R[i].ly),n(R[i].mon),tien(R[i].dt),tien(cost)]:['—','—','—','—']):['<b>Tổng 2 CH</b>',n(sum('ly')),n(sum('mon')),'<b>'+tien(sum('dt'))+'</b>',tien(cost)])}));
 var m={};data.forEach(function(d,i){if(d)d.sp.forEach(function(p){var o=m[p[0]]=m[p[0]]||{n:p[1],q:[0,0],t:0};o.q[i]+=p[3];o.t+=p[4]})});
 var mon=Object.keys(m).map(function(k){return m[k]}).filter(function(o){return o.t>0}).sort(function(a,b){return b.q[0]+b.q[1]-a.q[0]-a.q[1]});
 var bm=function(a){return tbl(['#','Món',CN[0],CN[1],'Tổng','Doanh thu'],a.map(function(o,k){return tr([k+1,e(o.n),n(o.q[0]),n(o.q[1]),'<b>'+n(o.q[0]+o.q[1])+'</b>',tien(o.t)])}))};
 h+='<h3>Top 10 bán chạy</h3>'+bm(mon.slice(0,10))+'<details><summary>Tất cả '+mon.length+' món</summary>'+bm(mon)+'</details>';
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
function gan(){var M=document.getElementById('m');if(!M||(tab!=='tq'&&tab!=='ban'))return;var d=document.getElementById('bh');if(!d){d=document.createElement('div');d.id='bh';M.insertBefore(d,M.firstChild)}
 d.innerHTML=tab==='tq'?(window.BMX?BMX.panel():'')+tonKho():banHang()}
var o=window.ve;window.ve=function(){o();try{gan()}catch(x){console.error(x)}};
document.addEventListener('click',function(ev){var t=ev.target;if(t.dataset&&t.dataset.bhl){st.loc=t.dataset.bhl;gan()}else if(t.id==='bh-save')luu()});
document.addEventListener('change',function(ev){var t=ev.target;if(t.dataset&&t.dataset.bhf)doc(t.files[0],+t.dataset.bhf);else if(t.id==='bh-d1'){st.from=t.value;if(st.to&&st.to<st.from)st.to='';st.f=[];gan()}else if(t.id==='bh-d2'){st.to=t.value;st.f=[];gan()}else if(t.id==='bh-q'){st.q=t.value;gan()}});
var s=document.createElement('style');s.textContent='#bh{max-width:980px;margin:0 auto 16px}.bh-ks{display:flex;gap:8px;flex-wrap:wrap}.bh-k{flex:1;min-width:150px;border:1px solid var(--ln);background:var(--c);border-radius:12px;padding:10px}.bh-k b{display:block;font-size:20px}.bh-k input{width:100%}.bh-f{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.bh-f .on{font-weight:700;border:2px solid}.bh-w{overflow-x:auto}.bh-w table{width:100%;border-collapse:collapse;background:var(--c);font-size:14px}.bh-w td,.bh-w th{border:1px solid var(--ln);padding:6px 8px;text-align:left}.bh-w small{display:block}.bh-g td{font-weight:700;background:var(--so)}.bh-het td:last-child{color:var(--bad);font-weight:700}.bh-save{width:100%;margin:10px 0;min-height:44px}.bh-per{border:1px solid var(--ln);background:var(--c);border-radius:12px;padding:10px;margin:8px 0}.bh-per label{font-size:13px;color:var(--mu)}.bh-per input{display:block}.bh-pr{background:var(--so);border-left:4px solid var(--p);border-radius:8px;padding:8px 10px;margin:10px 0}.bh-okk{color:#1b7a3d}.bh-bad{color:var(--bad,#c0362c)}.bh-off{opacity:.5}.bh-src{font-size:11px;color:var(--mu);line-height:1.25}.bh-note{margin:4px 0}.bh-dcw{margin-top:16px}.bh-dc{margin:6px 0}.bh-w.bh-st{overflow:visible}.bh-w.bh-st th{position:sticky;top:var(--hh,0px);z-index:3;background:#dbe9f2;box-shadow:0 1px 0 var(--ln)}@media(max-width:700px){.bh-w.bh-st table{font-size:12.5px}.bh-w.bh-st td,.bh-w.bh-st th{padding:5px 4px}}';document.head.appendChild(s);
if(window.E)window.ve();
})();
