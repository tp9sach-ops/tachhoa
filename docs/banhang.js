/* Tổng quan: bảng tồn kho + giá vốn. Bán: nạp GOOD_ISSUE POS từng cửa hàng, thống kê, trừ NVL theo công thức, gợi ý đặt mai. */
(function(){
var V=window.DV,N=window.NCX,B=window.BHD;if(!V||!N||!B)return;
var CN=window.CN||['CN1 30/4','CN2 NVC'],st={f:[],days:1,day:'',q:'',loc:'all'};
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
function gis(){var m={};E.forEach(function(x){var k=x.cn+'|'+x.day;if(x.t==='gi')m[k]=x;else if(x.t==='xgi'&&m[k]&&m[k].id===x.ref)delete m[k]});return Object.keys(m).map(function(k){return m[k]})}
function ton(Z,G,i,c){var t=N.tonUoc(Z,i,c,'9999-12-31');if(!t)return null;var v=t.v;
 G.forEach(function(g){if(g.cn!==i||!(t.l==='kk'?g.day>t.bd:g.day>=t.bd))return;g.rows.forEach(function(r){if(r[0]===c)v-=r[1]})});return v}
/* trung bình dùng mỗi ngày (7 lần nạp gần nhất) */
function tb(G,i,c){var a=G.filter(function(g){return g.cn===i}).sort(function(x,y){return x.day<y.day?1:-1}).slice(0,7),t=0,d=0;
 a.forEach(function(g){d+=g.days||1;g.rows.forEach(function(r){if(r[0]===c)t+=r[1]})});return d?t/d:0}
function card(a,b){return '<div class="bh-k"><small>'+a+'</small><b>'+b+'</b></div>'}
function tbl(h,rows){return '<div class="bh-w"><table><tr>'+h.map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr>'+rows.join('')+'</table></div>'}
function tr(a,cls){return '<tr class="'+(cls||'')+'"><td>'+a.join('</td><td>')+'</td></tr>'}
/* ---------- Tồn kho ---------- */
function tonKho(){var Z=N.snap(),G=gis(),list=[],tong=[0,0],dem={all:0,low:0,het:0,chua:0};
 Object.keys(V.cat).forEach(function(c){var v=[0,1].map(function(i){return ton(Z,G,i,c)}),s='ok',con=null;
  if(v[0]===null&&v[1]===null)s='chua';else{[0,1].forEach(function(i){if(v[i]===null)return;tong[i]+=Math.max(0,v[i])*von(c);var a=tb(G,i,c);if(a>0){var d=Math.max(0,v[i])/a;if(con===null||d<con)con=d}});
   if((v[0]||0)+(v[1]||0)<=0)s='het';else if(con!==null&&con<2||v.some(function(x){return x!==null&&x<=0}))s='low'}
  if(s!=='chua')dem.all++;if(s!=='ok')dem[s]++;list.push({c:c,v:v,s:s,con:con})});
 var f=list.filter(function(r){return (st.loc==='all'?r.s!=='chua':r.s===st.loc)&&(it(r.c).n+' '+r.c).toLowerCase().indexOf(st.q.toLowerCase())>=0})
  .sort(function(a,b){return String(it(a.c).g).localeCompare(it(b.c).g)||it(a.c).n.localeCompare(it(b.c).n,'vi')}),g='',rows=[];
 f.forEach(function(r){var c=r.c,x=it(c),t=(r.v[0]||0)+(r.v[1]||0);if(x.g!==g){g=x.g;rows.push('<tr class="bh-g"><td colspan="7">'+e(g)+'</td></tr>')}
  var q=function(v){return v===null?'—':sl(c,v)};
  rows.push(tr([e(x.n),q(r.v[0]),q(r.v[1]),r.s==='chua'?'—':'<b>'+sl(c,t)+'</b>',von(c)?n(von(c))+'đ/'+e(x.u):'<i>thiếu giá</i>',r.s==='chua'?'—':tien(Math.max(0,t)*von(c)),
   {het:'🔴 Hết',low:'🟡 Sắp hết',chua:'Chưa kiểm',ok:'🟢 Còn'}[r.s]+(r.con!==null?'<small> ~'+n(r.con)+' ngày</small>':'')],'bh-'+r.s))});
 return '<h3>Tồn kho hiện tại</h3><div class="bh-ks">'+card(CN[0],tien(tong[0]))+card(CN[1],tien(tong[1]))+card('Tổng giá trị tồn',tien(tong[0]+tong[1]))+'</div><div class="bh-f">'+
  [['all','Đang theo dõi'],['low','Sắp hết'],['het','Hết'],['chua','Chưa kiểm']].map(function(a){return '<button data-bhl="'+a[0]+'" class="'+(st.loc===a[0]?'on':'')+'">'+a[1]+' ('+dem[a[0]]+')</button>'}).join('')+
  '<input id="bh-q" placeholder="Tìm hàng" value="'+e(st.q)+'"></div>'+tbl(['Hàng',CN[0],CN[1],'Tổng','Giá vốn','Giá trị','Tình trạng'],rows)}
/* ---------- Bán ---------- */
function doc(file,i){file.arrayBuffer().then(function(buf){var w=XLSX.read(buf),r=XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]],{header:1});
 var sp=r.slice(2).filter(function(x){return x[0]&&Number(x[4])>0}).map(function(x){return [String(x[0]),x[1],x[3]||x[2],Number(x[4]),Number(x[6])||0]});
 if(!sp.length)return hoi('File không đúng mẫu GOOD_ISSUE_POS',null,function(){});st.f[i]={name:file.name,sp:sp};ve()})}
function tinhBan(sp){var u={},thieu=[],ly=0,dt=0;sp.forEach(function(p){if(V.norm(p[2])===V.norm('LY'))ly+=p[3];dt+=p[4];var ct=B.ct[p[0]];if(!ct){thieu.push(p[1]+' (chưa có công thức)');return}
 ct.forEach(function(r){var h=hs(r[0],r[1]);if(h===null){thieu.push(it(r[0]).n+' (thiếu quy đổi '+r[1]+')');return}u[r[0]]=(u[r[0]]||0)+r[2]*h*p[3]})});
 return {u:u,ly:ly,dt:dt,mon:sp.reduce(function(a,p){return a+(p[4]>0?p[3]:0)},0),thieu:thieu}}
function banHang(){var G=gis(),Z=N.snap(),day=st.day||new Date(Date.now()+252e5).toISOString().slice(0,10);st.day=day;
 var data=[0,1].map(function(i){if(st.f[i])return {sp:st.f[i].sp,days:st.days,moi:1};var g=G.filter(function(x){return x.cn===i&&x.day===day&&x.sp})[0];return g?{sp:g.sp,days:g.days||1}:null});
 var h='<h3>Số bán POS</h3><div class="bh-f"><label>Ngày bán <input type="date" id="bh-d" value="'+day+'"></label><label>File gồm mấy ngày <input type="number" min="1" id="bh-n" value="'+st.days+'"></label></div><div class="bh-ks">'+
  [0,1].map(function(i){return '<label class="bh-k">📄 File '+CN[i]+'<input type="file" accept=".xlsx" data-bhf="'+i+'"><small>'+(st.f[i]?e(st.f[i].name):'')+'</small></label>'}).join('')+'</div>';
 var R=data.map(function(d){return d&&tinhBan(d.sp)});if(!R[0]&&!R[1])return h+'<p>Chọn file để xem thống kê.</p>';
 if(st.f[0]||st.f[1])h+='<button id="bh-save" class="bh-save">Lưu số bán (trừ tồn kho)</button>';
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
   if(t!==null&&data[i].moi){var k=N.tonUoc(Z,i,c,'9999-12-31');if(k.l==='kk'?day>k.bd:day>=k.bd){t-=u[i];G.forEach(function(g){if(g.cn===i&&g.day===day)g.rows.forEach(function(r){if(r[0]===c)t+=r[1]})})}}
   var can=u[i]/data[i].days*1.2,o=can-Math.max(0,t||0);if(o>0)dat.push(tr([CN[i],e(it(c).n),sl(c,can),t===null?'chưa kiểm':sl(c,t),'<b>'+sl(c,Math.ceil(o))+'</b>']))})});
 h+='<h3>Nguyên vật liệu đã dùng</h3>'+tbl(['Nguyên vật liệu',CN[0],CN[1],'Tổng','Giá vốn'],nvl)+
  '<h3>Dự kiến đặt cho ngày mai</h3><p><small>Cần = lượng dùng trung bình 1 ngày + 20% dự phòng, trừ tồn. Hàng chưa kiểm được coi như tồn 0.</small></p>'+tbl(['Cửa hàng','Hàng','Cần','Tồn','Đặt'],dat);
 var th=R.reduce(function(a,r){return a.concat(r?r.thieu:[])},[]).filter(function(x,k,a){return a.indexOf(x)===k});
 if(th.length)h+='<details><summary>⚠️ '+th.length+' mục chưa tính được NVL</summary><p>'+th.map(e).join('<br>')+'</p></details>';return h}
function luu(){var job=[0,1].filter(function(i){return st.f[i]});(function next(){if(!job.length){st.f=[];ve();return hoi('Đã lưu số bán, tồn kho đã trừ theo công thức',null,function(){})}
 var i=job.shift(),r=tinhBan(st.f[i].sp);
 google.script.run.withSuccessHandler(function(x){window.E=x;next()}).withFailureHandler(loi).KHO_ghi(window.code,{t:'gi',cn:i,day:st.day,days:st.days,id:Date.now()+'-'+i,at:new Date().toISOString(),name:st.f[i].name,sp:st.f[i].sp,rows:Object.keys(r.u).map(function(c){return [c,r.u[c]]})})})()}
/* ---------- gắn vào trang ---------- */
function gan(){var M=document.getElementById('m');if(!M||(tab!=='tq'&&tab!=='ban'))return;var d=document.getElementById('bh');if(!d){d=document.createElement('div');d.id='bh';M.insertBefore(d,M.firstChild)}
 d.innerHTML=tab==='tq'?tonKho():banHang()}
var o=window.ve;window.ve=function(){o();try{gan()}catch(x){console.error(x)}};
document.addEventListener('click',function(ev){var t=ev.target;if(t.dataset&&t.dataset.bhl){st.loc=t.dataset.bhl;gan()}else if(t.id==='bh-save')luu()});
document.addEventListener('change',function(ev){var t=ev.target;if(t.dataset&&t.dataset.bhf)doc(t.files[0],+t.dataset.bhf);else if(t.id==='bh-d'){st.day=t.value;gan()}else if(t.id==='bh-n'){st.days=Math.max(1,+t.value||1);gan()}else if(t.id==='bh-q'){st.q=t.value;gan()}});
var s=document.createElement('style');s.textContent='#bh{max-width:980px;margin:0 auto 16px}.bh-ks{display:flex;gap:8px;flex-wrap:wrap}.bh-k{flex:1;min-width:150px;border:1px solid var(--ln);background:var(--c);border-radius:12px;padding:10px}.bh-k b{display:block;font-size:20px}.bh-k input{width:100%}.bh-f{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.bh-f .on{font-weight:700;border:2px solid}.bh-w{overflow-x:auto}.bh-w table{width:100%;border-collapse:collapse;background:var(--c);font-size:14px}.bh-w td,.bh-w th{border:1px solid var(--ln);padding:6px 8px;text-align:left}.bh-w small{display:block}.bh-g td{font-weight:700;background:var(--so)}.bh-het td:last-child{color:var(--bad);font-weight:700}.bh-save{width:100%;margin:10px 0;min-height:44px}';document.head.appendChild(s);
if(window.E)window.ve();
})();
