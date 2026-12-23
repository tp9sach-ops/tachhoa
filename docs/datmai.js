/* Đặt hàng ngày mai từ số bán NVL của POS (file GOOD_ISSUE_POS).
   1) Nạp file xuất kho POS của từng cửa hàng theo ngày, lưu vào nhật ký sự kiện.
   2) Thống kê từng ngày, lấy trung bình số bán, dự kiến số cần đặt cho ngày giao (ngày sau), kèm lý do.
   3) Lưu đơn gửi duyệt; admin/quản lý có popup xem chi tiết, sửa số, duyệt, chép tin nhắn Zalo.
   Sự kiện (KHO_ghi/KHO_tai): gi (số bán 1 cửa hàng 1 ngày), xgi (gỡ), od (đơn đặt đề xuất), dod (duyệt v=1 / mở lại v=0, adj = số admin sửa), xod (xóa đơn). */
(function(){
var D=window.KK_DATA,V=window.DV,N=window.NCX;if(!D||!V||!N)return;
var CAT=V.cat,WD=['CN','T2','T3','T4','T5','T6','T7'];
function g(i){return document.getElementById(i)}
function cnv(){return +g('cn').value}
function dayv(){return g('ngay').value}
function dmy(s){return s?s.split('-').reverse().join('/'):''}
function dm(s){return s.slice(8)+'/'+s.slice(5,7)}
function addDay(s,n){var d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function wd(s){return WD[new Date(s+'T00:00:00Z').getUTCDay()]}
function dw(s){return wd(s)+' '+dm(s)}
function r4(n){return Math.round(n*1e8)/1e8}
function it(c){return CAT[c]||{c:c,n:c,u:'',g:'Khác',k:''}}
function shop(i){return (window.CN||['CN1 30/4','CN2 NVC'])[i]}
function gio(e){var t=e.at?new Date(e.at):null;return t&&!isNaN(t)?t.toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):''}
function bao(t){hoi(t,null,function(){})}
function isAdm(){var m=window.TH_ME;return !m||m.role!=='nhanvien'}
function post(e,cb){e.id=Date.now()+'-'+Math.random().toString(36).slice(2,6);e.at=new Date().toISOString();e.day=e.day||dayv();
 google.script.run.withSuccessHandler(function(r){window.E=r;if(cb)cb(r)}).withFailureHandler(loi).KHO_ghi(window.code,e)}
function copyText(s,cb){function cu(){var a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy')}catch(x){}a.remove();cb(ok)}
 try{navigator.clipboard.writeText(s).then(function(){cb(true)},cu)}catch(x){cu()}}
function dlgx(h){var d=document.createElement('dialog');d.className='nc-dlg dh-dlg';d.innerHTML=h;document.body.appendChild(d);d.addEventListener('close',function(){d.remove()});d.addEventListener('click',function(e){if(e.target===d)d.close()});d.showModal();return d}
function sel(id,lab,opts,cur){return '<label>'+lab+'<select id="'+id+'">'+opts.map(function(o){return '<option value="'+o[0]+'"'+(String(o[0])===String(cur)?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></label>'}
function num(n){return V.num(n)}
function nm(u){return V.name(u)}
/* ---------- cài đặt ---------- */
var DH={n:7,mode:'thu',cover:1,buf:10,all:false,day:null};
try{var sv=JSON.parse(localStorage.getItem('dh_set')||'{}');['n','mode','cover','buf','all'].forEach(function(k){if(sv[k]!=null)DH[k]=sv[k]})}catch(x){}
function saveSet(){try{localStorage.setItem('dh_set',JSON.stringify({n:DH.n,mode:DH.mode,cover:DH.cover,buf:DH.buf,all:DH.all}))}catch(x){}}
/* ---------- đọc nhật ký ---------- */
function sn(){var gi={},od={},ap={};(window.E||[]).forEach(function(e){
 if(e.t==='gi')gi[e.cn+'|'+e.day]=e;
 else if(e.t==='xgi'){var p=gi[e.cn+'|'+e.day];if(p&&p.id===e.ref)delete gi[e.cn+'|'+e.day]}
 else if(e.t==='od'){od[e.k]=e;delete ap[e.k]}
 else if(e.t==='xod'){delete od[e.k];delete ap[e.k]}
 else if(e.t==='dod'){var a=ap[e.k]=ap[e.k]||{v:0,adj:{}};a.v=e.v?1:0;a.by=e.by;a.at=e.at;if(e.adj)Object.keys(e.adj).forEach(function(x){a.adj[x]=e.adj[x]})}});
 Object.keys(gi).forEach(function(k){var e=gi[k];if(!e.m){e.m={};e.rows.forEach(function(r){e.m[r[0]]=(e.m[r[0]]||0)+r[1]})}});
 return {gi:gi,od:od,ap:ap}}
/* ---------- đọc file GOOD_ISSUE_POS ---------- */
function nz(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().trim()}
function parseFile(wb){var sn0=wb.SheetNames[0],rows=XLSX.utils.sheet_to_json(wb.Sheets[sn0],{header:1,defval:null}),cM=0,cU=2,cQ=4,hr=-1;
 for(var i=0;i<Math.min(rows.length,8)&&hr<0;i++){var r=rows[i]||[];r.forEach(function(x,j){var t=nz(x);if(t==='so luong'){cQ=j;hr=i}});
  if(hr===i)r.forEach(function(x,j){var t=nz(x);if(t==='ma'&&j<cQ)cM=j;if(t.indexOf('don vi')===0&&j<cQ)cU=j})}
 var m={},skip={},tot=0,nn=0,bad=[];
 rows.slice(hr<0?1:hr+1).forEach(function(r){var c=r[cM],q=r[cQ];if(c==null||typeof c!=='string'||c.trim()===''||typeof q!=='number'||!(q>0))return;c=c.trim();
  var u=String(r[cU]||'').trim();
  if(!CAT[c]){skip[c]=[(r[cM+1]||c),(skip[c]?skip[c][1]:0)+q];return}
  var us=V.units(c),n=V.norm(u),ok=!u||us.some(function(y){return V.norm(y.u)===n});if(!ok&&bad.indexOf(c)<0)bad.push(c);
  var qb=V.toBase(c,u||CAT[c].u,q);m[c]=(m[c]||0)+qb;nn++});
 var out=Object.keys(m).map(function(c){return [c,r4(m[c])]});
 return {rows:out,skip:Object.keys(skip).map(function(c){return skip[c][0]}),bad:bad.map(function(c){return it(c).n}),sheet:sn0}}
/* ---------- tính đề xuất ---------- */
function ton(S,Z,i,c,day){var t=N.tonUoc(Z,i,c,day);if(!t)return null;var v=t.v,x=0;
 Object.keys(S.gi).forEach(function(k){var e=S.gi[k];if(e.cn!==i||e.day>day)return;var af=t.l==='kk'?e.day>t.bd:e.day>=t.bd;if(!af)return;if(e.m[c]){v-=e.m[c];x++}});
 return {v:r4(v),bd:t.bd,l:t.l,x:x}}
function roundOrder(c,od){var ch=V.pick(c,'chan'),le=V.pick(c,'le');
 if(od<=1e-6)return {u:le.u,q:0,ob:0};
 if(ch.u!==le.u&&ch.f>le.f){var pk=Math.ceil(od/ch.f-1e-9);return {u:ch.u,q:pk,ob:pk*ch.f}}
 var q2=Math.ceil(od-1e-9);return {u:le.u,q:q2,ob:q2*le.f}}
function calc(S,Z,i,day,P){var used=[],same=[],giao=addDay(day,1),w=wd(giao),d0=addDay(day,-(P.n-1));
 while(d0<=day){if(S.gi[i+'|'+d0])used.push(d0);d0=addDay(d0,1)}
 d0=addDay(day,-27);while(d0<=day){if(S.gi[i+'|'+d0]&&wd(d0)===w)same.push(d0);d0=addDay(d0,1)}
 var useSame=P.mode==='thu'&&same.length>0,codes={};
 used.concat(same).forEach(function(d){Object.keys(S.gi[i+'|'+d].m).forEach(function(c){codes[c]=1})});
 var miss=[];d0=addDay(day,-(P.n-1));while(d0<=day){if(!S.gi[i+'|'+d0])miss.push(d0);d0=addDay(d0,1)}
 var rows=[];
 if(used.length)Object.keys(codes).forEach(function(c){
  if(it(c).k==='DD')return;
  var us=used.map(function(d){return S.gi[i+'|'+d].m[c]||0}),tot=us.reduce(function(a,b){return a+b},0),avg=tot/used.length,avgS=null,exp=avg;
  if(useSame){avgS=same.reduce(function(a,d){return a+(S.gi[i+'|'+d].m[c]||0)},0)/same.length;exp=(avg+avgS)/2}
  if(!(exp>1e-9))return;
  var need=exp*P.cover*(1+P.buf/100),t=ton(S,Z,i,c,day),tv=t?Math.max(0,t.v):0,od=Math.max(0,need-tv),rd=roundOrder(c,od);
  var why='Bán TB '+V.show(c,avg)+'/ngày ('+used.length+' ngày có số)';
  if(useSame)why+=' · '+w+' tuần trước ('+same.map(dm).join(', ')+') TB '+V.show(c,avgS)+' → dự kiến '+V.show(c,exp)+'/ngày';
  why+=' · đặt đủ '+P.cover+' ngày'+(P.buf?' +'+P.buf+'%':'')+' = cần '+V.show(c,need);
  why+=t?' · tồn ước tính '+V.show(c,t.v)+' (kiểm '+dm(t.bd)+(t.x?', đã trừ '+t.x+' ngày xuất':'')+')':' · chưa có số kiểm tồn nên chưa trừ tồn';
  why+=od>1e-6?' → cần đặt thêm '+V.show(c,od):' → đủ hàng, không cần đặt';
  rows.push({c:c,n:it(c).n,g:it(c).g,us:us,tot:tot,avg:avg,avgS:avgS,exp:exp,need:need,ton:t?t.v:null,od:od,u:rd.u,q:rd.q,ob:rd.ob,why:why})});
 rows.sort(xep);
 return {cn:i,used:used,same:useSame?same:[],miss:miss,rows:rows,giao:giao}}
/* ---------- phân nhóm để lọc: Topping, Trà sữa, NVL nấu, CCDC ---------- */
var NH=[['tp','Topping'],['ts','Trà sữa'],['nvl','NVL nấu'],['cc','CCDC']];
/* phân sẵn từng mã trong danh mục; mã không có ở đây thì đoán theo loại, tên */
var PL={};
[['tp','3A9VUM43LTB8 3YDTRH63ATA8 4JHD5DBCABBL 4Q4GX6KXNYBN 4Z66AH5YAMB8 5JL4KTWMBEAU 5UUQ82PSLDB5 7GYV98X8QAA5 7LCFG5VT4XAK 8U7GKMAT7SAG LPAKFPTWUANA NVL3Q NVLCONBOCUOI NVLDAMMAY NVLJERRY NVLPHALE NVLPHOMAIVIEN NVLQUYTNGAM NVLSOCOLATRAIDAU NVLVUNBANH NVLXOAISAYDEO TH7T5LJ75B7G'],
 ['ts','3BUUPDRPESAT 5YDTMM7ZUFAF 6PNUVLNVK2B6 7BX2NKAZWXAX 7KYM5QBAMKAS NVLTSLAI'],
 ['cc','8WHQJT472HBZ']].forEach(function(a){a[1].split(' ').forEach(function(c){PL[c]=a[0]})});
function nhom(c){if(PL[c])return PL[c];var x=it(c),t=' '+nz(x.n)+' ';
 if(x.k==='CCDC'||/^ (ly |nap |ong hut|muong|tui |boc |giay |hop dung)/.test(t))return 'cc';
 if(x.k!=='NVL')return 'nvl';
 if(/^ (sirup|siro|mut |sot |xot |bot |kem |sua |duong )/.test(t))return 'nvl';
 if(t.indexOf(' tra sua ')>=0)return 'ts';
 if(/tran chau|thach|pudding|flan|khuc bach|pho ?mai|banh |hat /.test(t)||/^Topping/.test(x.g))return 'tp';
 return 'nvl'}
function thuTu(c){var k=nhom(c);for(var i=0;i<NH.length;i++)if(NH[i][0]===k)return i;return 9}
function tenNhom(c){return NH[thuTu(c)][1]}
function xep(a,b){return thuTu(a.c)-thuTu(b.c)||it(a.c).n.localeCompare(it(b.c).n,'vi')}
function banNgay(r){return r.us&&r.us.length?r.us[r.us.length-1]:0}
function soCell(c,v,tb){return '<td class="dh-sold">'+(v?'<b>'+V.show(c,v)+'</b>':'<b class="dh-0">0</b>')+'<small>TB '+V.show(c,tb)+'</small></td>'}
function grRow(c){return '<tr class="nc-gr" data-g="'+nhom(c)+'"><td colspan="3">'+tenNhom(c)+'</td></tr>'}
var TRONG='<tr class="dh-trong" hidden><td colspan="3" class="nc-mu">Nhóm này không có mặt hàng.</td></tr>';
function thanhTab(codes){var n={all:0},seen={};codes.forEach(function(c){if(seen[c])return;seen[c]=1;n.all++;var k=nhom(c);n[k]=(n[k]||0)+1});
 return '<div class="dh-tabs">'+[['all','Tất cả']].concat(NH).map(function(a){return '<button type="button" data-nh="'+a[0]+'">'+a[1]+' <span>'+(n[a[0]]||0)+'</span></button>'}).join('')+'</div>'}
function loc_(root){if(!root)return;var k=DH.nh||'all';
 root.querySelectorAll('[data-nh]').forEach(function(b){var on=b.dataset.nh===k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 root.querySelectorAll('table.dh-t').forEach(function(t){var n=0;t.querySelectorAll('tr[data-g]').forEach(function(r){r.hidden=k!=='all'&&r.dataset.g!==k;if(!r.hidden)n++});
  var e=t.querySelector('.dh-trong');if(e)e.hidden=n>0||!t.querySelector('tr[data-g]')})}
/* ---------- xuất Excel ---------- */
function xuatExcel(giao,sheets,btn){var cu=btn.textContent;btn.disabled=true;btn.textContent='Đang tạo file...';
 function xong(){btn.disabled=false;btn.textContent=cu}
 window.thLoadExcelJS(function(){var wb=new ExcelJS.Workbook();
  sheets.forEach(function(s){var ws=wb.addWorksheet(shop(s.cn).replace(/[\\\/?*\[\]:]/g,'-').slice(0,31),{views:[{state:'frozen',ySplit:3}]});
   [6,18,34,12,14,12,14,12,12].forEach(function(w,i){ws.getColumn(i+1).width=w});
   ws.addRow(['ĐẶT HÀNG - '+shop(s.cn)]).font={bold:true,size:14};
   ws.addRow(['Ngày giao: '+dmy(giao)+' ('+wd(giao)+')'+(s.day?'   ·   Số bán ngày '+dmy(s.day):'')]);
   var H=ws.addRow(['STT','Mã hàng','Tên hàng','Nhóm','Số bán','ĐVT bán','Tồn ước tính','Nên đặt','ĐVT đặt']);
   H.eachCell(function(c){c.font={bold:true};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFE8E2F4'}}});
   s.rows.slice().sort(xep).forEach(function(x,i){var row=ws.addRow([i+1,x.c,it(x.c).n,tenNhom(x.c),r4(x.ban),nm(it(x.c).u),x.ton==null?'':r4(x.ton),x.q,x.q>0?nm(x.u):'']);
    row.getCell(5).font={bold:true};[5,7,8].forEach(function(j){row.getCell(j).numFmt='#,##0.##'})});
   ws.eachRow(function(row,n){if(n>=3)row.eachCell({includeEmpty:true},function(c){c.border={top:{style:'thin'},left:{style:'thin'},bottom:{style:'thin'},right:{style:'thin'}}})})});
  wb.xlsx.writeBuffer().then(function(buf){window.thSave(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'DAT_HANG_'+giao+'.xlsx');xong()},function(){xong();bao('Không tạo được file Excel')})},
 function(){xong();bao('Không tải được thư viện Excel, kiểm tra mạng')})}
/* ---------- tin nhắn Zalo ---------- */
function effLines(o,ap,loc){return o.shops.map(function(s){return {cn:s.cn,rows:s.rows.map(function(r){var k=s.cn+'|'+r.c,q=loc&&loc[k]!=null?loc[k]:(ap&&ap.adj[k]!=null?ap.adj[k]:r.q);return {r:r,c:r.c,u:r.u,q:q}}).filter(function(x){return x.q>0})}})}
function zalo(giao,L){var t='ĐẶT HÀNG - TÁCH HOA\nNgày giao: '+dmy(giao)+' ('+wd(giao)+')\n';
 L.forEach(function(s){t+='\n■ '+shop(s.cn)+' ('+s.rows.length+' mặt hàng)\n';var gr='';
  s.rows.slice().sort(xep).forEach(function(x){var G=tenNhom(x.c);if(G!==gr){gr=G;t+='['+gr+']\n'}t+='- '+it(x.c).n+': '+num(x.q)+' '+nm(x.u)+'\n'});if(!s.rows.length)t+='(đủ hàng, không cần đặt thêm)\n'});
 return t+'\nCảm ơn!'}
function nameCell(c,exp,ton,why){return '<b>'+esc(it(c).n)+'</b><small class="dh-sh">Tồn '+(ton==null?'<span class="warnx">chưa có</span>':V.show(c,ton))+'</small><details class="dh-why"><summary>Lý do</summary>'+esc(why)+'</details>'}
/* ---------- trang chính ---------- */
TAB.dh='Đặt hàng ngày mai';IC.dh='<path d="M3 5h2l2.2 10.2a1 1 0 0 0 1 .8h8.6a1 1 0 0 0 1-.8L20 8H6"/><circle cx="9" cy="20" r="1.2"/><circle cx="17" cy="20" r="1.2"/>';
function pendingList(S){return Object.keys(S.od).map(function(k){return S.od[k]}).filter(function(o){return !(S.ap[o.k]&&S.ap[o.k].v)}).sort(function(a,b){return String(b.at).localeCompare(String(a.at))})}
function lastDay(S){var m='';Object.keys(S.gi).forEach(function(k){if(S.gi[k].day>m)m=S.gi[k].day});return m}
function view(){var S=sn(),Z=N.snap(),day=DH.day||lastDay(S)||dayv(),P=DH,giao=addDay(day,1),h='',hasAny=Object.keys(S.gi).length>0;
 /* 1. nạp số bán + các ngày đã lưu */
 var ds={};Object.keys(S.gi).forEach(function(k){var e=S.gi[k];(ds[e.day]=ds[e.day]||{})[e.cn]=e});
 var dl=Object.keys(ds).sort().reverse().slice(0,14);
 h+='<div class="nc-cd"><div class="nc-row"><div><b>Số bán nguyên vật liệu (file GOOD_ISSUE_POS)</b><small>Nạp file xuất kho POS của từng cửa hàng theo ngày. Hệ thống lưu lại, thống kê từng ngày và tính trung bình để dự kiến đặt hàng.</small></div><button class="pri" data-dh="nap">Nạp file số bán</button></div>'+
  (dl.length?'<div class="tw dh-days"><table><tr><th>Ngày</th>'+[0,1].map(function(i){return '<th>'+esc(shop(i))+'</th>'}).join('')+'</tr>'+dl.map(function(d){return '<tr><td>'+wd(d)+' '+dmy(d)+'</td>'+[0,1].map(function(i){var e=ds[d][i];return '<td>'+(e?'✓ '+e.rows.length+' mã <button class="dh-x" data-dh="gogi" data-cn="'+i+'" data-d="'+d+'" title="Gỡ">✕</button>':'<span class="nc-mu2">chưa có</span>')+'</td>'}).join('')+'</tr>'}).join('')+'</table></div>':'<p class="nc-mu">Chưa nạp số bán ngày nào.</p>')+'</div>';
 /* 2. cài đặt đề xuất */
 h+='<div class="nc-cd"><b>Đề xuất đặt hàng cho ngày giao '+dmy(giao)+' ('+wd(giao)+')</b><small>Dựa trên số bán đã nạp tính đến hết ngày bên dưới. Đặt = nhu cầu dự kiến − tồn ước tính, làm tròn lên theo đơn vị chẵn/lẻ.</small>'+
  '<div class="nc-g2 nc-gt"><label>Số bán tính đến hết ngày<input type="date" id="dh-day" value="'+day+'"></label>'+sel('dh-n','Lấy số bán',[[3,'3 ngày gần nhất'],[7,'7 ngày gần nhất'],[14,'14 ngày gần nhất']],P.n)+
  sel('dh-m','Cách tính',[['thu','TB + ưu tiên cùng thứ'],['tb','Trung bình các ngày']],P.mode)+sel('dh-c','Đặt đủ cho',[[1,'1 ngày'],[2,'2 ngày'],[3,'3 ngày']],P.cover)+sel('dh-b','Dự phòng thêm',[[0,'0%'],[10,'10%'],[20,'20%'],[30,'30%']],P.buf)+'</div>'+
  '<label class="nc-ck"><input type="checkbox" id="dh-a"'+(P.all?' checked':'')+'> Hiện cả hàng đủ tồn (không cần đặt)</label>'+V.toggle()+'</div>';
 /* 3. kết quả từng cửa hàng */
 var R=[0,1].map(function(i){return calc(S,Z,i,day,P)}),ord={shops:[],giao:giao,day:day};
 var hien=function(r){return P.all?r.rows:r.rows.filter(function(x){return x.q>0||banNgay(x)>0})},XL=[];
 var ma=[];R.forEach(function(r){hien(r).forEach(function(x){ma.push(x.c)})});
 if(ma.length)h+=thanhTab(ma);
 R.forEach(function(r){var i=r.cn,L=r.rows.filter(function(x){return x.q>0}),show=hien(r),nb=r.used[r.used.length-1];
  if(show.length)XL.push({cn:i,day:nb,rows:show.map(function(x){return {c:x.c,ban:banNgay(x),ton:x.ton,q:x.q,u:x.u}})});
  h+='<div class="nc-cd"><h3>'+esc(shop(i))+'</h3>';
  if(!r.used.length){h+='<p class="nc-mu">Chưa có số bán trong '+P.n+' ngày tính đến '+dmy(day)+'. Hãy nạp file số bán cho cửa hàng này.</p></div>';return}
  h+='<div class="dh-src"><b>Dựa trên số bán các ngày:</b> '+r.used.map(function(d){return '<span class="nc-pill ok">'+dw(d)+'</span>'}).join(' ')+
   (r.miss.length?'<br><span class="warnx">Thiếu số bán: '+r.miss.map(dw).join(', ')+' (bỏ qua, không tính là 0)</span>':'')+
   (P.mode==='thu'?'<br><small>'+(r.same.length?'Ưu tiên cùng thứ '+wd(giao)+': '+r.same.map(dm).join(', '):'Chưa có số bán cùng thứ '+wd(giao)+' trong 4 tuần, dùng trung bình chung.')+'</small>':'')+'</div>';
  h+='<div class="tw"><table class="dh-t"><tr><th>Hàng</th><th class="dh-sold">Số bán<small>ngày '+dm(nb)+'</small></th><th>Nên đặt</th></tr>'+(show.length?show.map(function(x,j){var pv=show[j-1],s=!pv||nhom(pv.c)!==nhom(x.c)?grRow(x.c):'';
   return s+'<tr data-g="'+nhom(x.c)+'"><td>'+nameCell(x.c,x.exp,x.ton,x.why)+'</td>'+soCell(x.c,banNgay(x),x.avg)+'<td>'+(x.q>0?'<b>'+num(x.q)+' '+esc(nm(x.u))+'</b><small>≈ '+esc(V.both(x.c,x.ob))+'</small>':'–')+'</td></tr>'}).join('')+TRONG:'<tr><td colspan="3" class="nc-mu">Chưa có mặt hàng bán hoặc cần đặt.</td></tr>')+'</table></div>';
  h+='<details class="dh-dt"><summary>Số bán từng ngày ('+r.rows.length+' mã)</summary><div class="tw"><table><tr><th>Hàng</th>'+r.used.map(function(d){return '<th>'+dw(d)+'</th>'}).join('')+'<th>TB/ngày</th></tr>'+r.rows.map(function(x){return '<tr><td>'+esc(x.n)+'</td>'+x.us.map(function(v){return '<td>'+(v?V.show(x.c,v):'–')+'</td>'}).join('')+'<td><b>'+V.show(x.c,x.avg)+'</b></td></tr>'}).join('')+'</table></div></details></div>';
  ord.shops.push({cn:i,used:r.used,same:r.same,rows:L.map(function(x){return {c:x.c,q:x.q,u:x.u,ob:r4(x.ob),ton:x.ton,exp:r4(x.exp),us:x.us.map(r4),why:x.why}})})});
 var any=ord.shops.some(function(s){return s.rows.length}),zt=zalo(giao,ord.shops.map(function(s){return {cn:s.cn,rows:s.rows.map(function(r){return {c:r.c,u:r.u,q:r.q}})}}));
 if(ord.shops.length){
  h+='<div class="nc-cd"><h3>Tin nhắn Zalo (xem trước)</h3><textarea id="dh-zl" rows="10" readonly>'+esc(zt)+'</textarea><div class="nc-ka"><button class="pri" data-dh="luu"'+(any?'':' disabled')+'>Lưu đơn và gửi duyệt</button><button data-dh="cpz">Sao chép Zalo</button><button data-dh="xls">Xuất Excel</button></div><small>'+(any?'Sau khi lưu, admin sẽ thấy popup chi tiết để xem, sửa số và duyệt.':'Không có mặt hàng nào cần đặt.')+'</small></div>'}
 /* 4. đơn đã lưu */
 var OL=Object.keys(S.od).map(function(k){return S.od[k]}).sort(function(a,b){return String(b.at).localeCompare(String(a.at))}).slice(0,15);
 h+='<div class="nc-cd"><h3>Đơn đặt hàng đã lưu</h3>'+(OL.length?OL.map(function(o){var a=S.ap[o.k],ok=a&&a.v,cnt=o.shops.reduce(function(n,s){return n+effLines(o,a,null).filter(function(x){return x.cn===s.cn})[0].rows.length},0);
   return '<div class="dh-od"><div><b>Giao '+dmy(o.giao)+' ('+wd(o.giao)+')</b><small>Lập bởi '+esc(o.by||'?')+' lúc '+gio(o)+' · '+cnt+' dòng'+(ok?' · duyệt bởi '+esc(a.by||'?')+' lúc '+gio(a):'')+'</small></div><span class="nc-pill '+(ok?'ok':'wn')+'">'+(ok?'Đã duyệt':'Chờ duyệt')+'</span><button data-dh="xem" data-k="'+esc(o.k)+'">Xem</button></div>'}).join(''):'<p class="nc-mu">Chưa có đơn nào.</p>')+'</div>';
 CUR=ord;CURX=XL;
 g('m').innerHTML='<div class="nc">'+h+'</div>';loc_(g('m'))}
var CUR=null,CURX=[];
/* ---------- hộp thoại nạp file ---------- */
function napDlg(){var st={day:dayv(),f:[null,null]};
 var d=dlgx('<h3>Nạp số bán NVL từ POS</h3><p class="hint">Chọn file GOOD_ISSUE_POS (.xlsx) của từng cửa hàng và ngày của số bán. Có thể chỉ nạp một cửa hàng.</p>'+
  '<label>Ngày của số bán<input type="date" id="dn-d" value="'+st.day+'"></label>'+[0,1].map(function(i){return '<div class="dh-fb"><label>'+esc(shop(i))+' (thường là file _'+(i+1)+')<input type="file" id="dn-f'+i+'" accept=".xlsx,.xls"></label><div class="dh-st" id="dn-s'+i+'"></div></div>'}).join('')+
  '<div class="dh-st" id="dn-w"></div><div class="nc-ft"><button data-x="c">Hủy</button><button class="pri" id="dn-ok" disabled>Lưu số bán</button></div>');
 function q(s){return d.querySelector(s)}
 function refresh(){var any=st.f[0]||st.f[1],day=q('#dn-d').value,S=sn(),w='';
  [0,1].forEach(function(i){var f=st.f[i],el=q('#dn-s'+i);if(!f){el.innerHTML='';return}
   var t='<b>'+f.rows.length+' mã</b> có số bán'+(f.skip.length?'<br><span class="warnx">Bỏ qua '+f.skip.length+' mã chưa có trong danh mục: '+esc(f.skip.slice(0,6).join(', '))+(f.skip.length>6?'…':'')+'</span>':'')+(f.bad.length?'<br><span class="warnx">Chưa có quy đổi đơn vị, coi như đơn vị chuẩn: '+esc(f.bad.slice(0,5).join(', '))+'</span>':'');
   var nmz=f.name.match(/(?:^|[_\s-])([12])(?=\.[a-z]+$)/i);if(nmz&&+nmz[1]!==i+1)t+='<br><span class="warnx">Tên file có số '+nmz[1]+' nhưng đang chọn cho '+esc(shop(i))+'. Kiểm tra lại cho đúng cửa hàng.</span>';
   if(S.gi[i+'|'+day])t+='<br><span class="warnx">Ngày '+dmy(day)+' đã có số bán của cửa hàng này, sẽ được thay bằng file mới.</span>';el.innerHTML=t});
  q('#dn-ok').disabled=!any||!day}
 function rd(i){var f=q('#dn-f'+i).files[0];if(!f){st.f[i]=null;return refresh()}
  window.thLoadX(function(){f.arrayBuffer().then(function(buf){try{var wb=XLSX.read(buf),r=parseFile(wb);r.name=f.name;
    if(!r.rows.length){st.f[i]=null;q('#dn-s'+i).innerHTML='<span class="neg">Không thấy dòng số bán nào trong file này. Kiểm tra lại file.</span>';return refresh()}st.f[i]=r;refresh()}catch(x){st.f[i]=null;q('#dn-s'+i).innerHTML='<span class="neg">Không đọc được file: '+esc(x.message||'')+'</span>';refresh()}})},function(){bao('Không tải được thư viện Excel, kiểm tra mạng')})}
 q('#dn-f0').addEventListener('change',function(){rd(0)});q('#dn-f1').addEventListener('change',function(){rd(1)});q('#dn-d').addEventListener('change',refresh);
 q('[data-x]').addEventListener('click',function(){d.close()});
 q('#dn-ok').addEventListener('click',function(){var day=q('#dn-d').value,job=[];[0,1].forEach(function(i){if(st.f[i])job.push({t:'gi',cn:i,day:day,rows:st.f[i].rows,name:st.f[i].name,sk:st.f[i].skip.slice(0,12)})});if(!job.length||!day)return;
  q('#dn-ok').disabled=true;q('#dn-ok').textContent='Đang lưu...';
  (function next(k){if(k>=job.length){d.close();DH.day=null;return ve()}post(job[k],function(){next(k+1)})})(0)});
 refresh()}
/* ---------- popup chi tiết đơn ---------- */
var DIS={};try{DIS=JSON.parse(sessionStorage.getItem('dhp')||'{}')}catch(x){}
function markSeen(k){DIS[k]=1;try{sessionStorage.setItem('dhp',JSON.stringify(DIS))}catch(x){}}
function openDetail(k,note){var S=sn(),o=S.od[k];if(!o)return;markSeen(k);document.querySelectorAll('dialog.dh-dlg[open]').forEach(function(x){x.close();x.remove()});
 var ap=S.ap[k]||{v:0,adj:{}},adm=isAdm(),ok=!!ap.v,loc={},tabs=o.shops.map(function(s){return s.cn}),cur=tabs[0],mode='cn';
 var d=dlgx('<div id="dh-p"></div>');
 function eff(){return effLines(o,ap,loc)}
 function ztext(){return zalo(o.giao,eff())}
 function shopHtml(s){var L=eff().filter(function(x){return x.cn===s.cn})[0].rows,edit=adm&&!ok,h='<div class="dh-src"><b>Dựa trên số bán các ngày:</b> '+s.used.map(function(x){return '<span class="nc-pill ok">'+dw(x)+'</span>'}).join(' ')+(s.same&&s.same.length?'<br><small>Ưu tiên cùng thứ '+wd(o.giao)+': '+s.same.map(dm).join(', ')+'</small>':'')+'</div>';
  h+='<div class="tw"><table class="dh-t"><tr><th>Hàng</th><th class="dh-sold">Số bán<small>ngày '+dm(s.used[s.used.length-1])+'</small></th><th>Đặt</th></tr>';var gr='';
  s.rows.slice().sort(xep).forEach(function(r){var key=s.cn+'|'+r.c,q=loc[key]!=null?loc[key]:(ap.adj[key]!=null?ap.adj[key]:r.q),G=nhom(r.c);if(G!==gr){gr=G;h+=grRow(r.c)}
   h+='<tr data-g="'+G+'"><td>'+nameCell(r.c,r.exp,r.ton,r.why)+'</td>'+soCell(r.c,banNgay(r),r.us.reduce(function(a,b){return a+b},0)/(r.us.length||1))+'<td>'+(edit?'<input type="text" inputmode="decimal" class="dh-q" data-key="'+esc(key)+'" value="'+String(q).replace('.',',')+'"> '+esc(nm(r.u)):'<b>'+num(q)+' '+esc(nm(r.u))+'</b>'+(q!==r.q?'<small>đề xuất '+num(r.q)+'</small>':''))+'</td></tr>'});
  h+=s.rows.length?TRONG:'<tr><td colspan="3" class="nc-mu">Đủ hàng, không cần đặt thêm.</td></tr>';
  h+='</table></div>';
  if(s.rows.length)h+='<details class="dh-dt"><summary>Số bán từng ngày của các mặt hàng đặt</summary><div class="tw"><table><tr><th>Hàng</th>'+s.used.map(function(x){return '<th>'+dw(x)+'</th>'}).join('')+'</tr>'+s.rows.map(function(r){return '<tr><td>'+esc(it(r.c).n)+'</td>'+r.us.map(function(v){return '<td>'+(v?V.show(r.c,v):'–')+'</td>'}).join('')+'</tr>'}).join('')+'</table></div></details>';
  return h}
 function R(){var p=o.p||{},h='<div class="hd"><b>Đơn đặt hàng giao '+dmy(o.giao)+' ('+wd(o.giao)+')</b><button data-p="x">✕</button></div>'+
   (note?'<div class="dh-note">'+esc(note)+'</div>':'')+
   '<div class="nc-row"><small>Lập bởi '+esc(o.by||'?')+' lúc '+gio(o)+(p.n?' · TB '+p.n+' ngày'+(p.mode==='thu'?' + cùng thứ':'')+' · đủ '+p.cover+' ngày · dự phòng '+p.buf+'%':'')+(ok?'<br>Duyệt bởi '+esc(ap.by||'?')+' lúc '+gio(ap):'')+'</small><span class="nc-pill '+(ok?'ok':'wn')+'">'+(ok?'Đã duyệt':'Chờ duyệt')+'</span></div>'+
   '<div class="ch">'+tabs.map(function(i){return '<button data-p="t" data-i="'+i+'" class="'+(mode==='cn'&&cur===i?'on':'')+'">'+esc(shop(i))+'</button>'}).join('')+'<button data-p="z" class="'+(mode==='z'?'on':'')+'">Tin Zalo</button></div>';
  if(mode==='z')h+='<textarea id="dh-zp" rows="14">'+esc(ztext())+'</textarea><small>Có thể sửa nội dung trước khi sao chép.</small>';
  else h+=thanhTab(o.shops.filter(function(s){return s.cn===cur})[0].rows.map(function(r){return r.c}))+'<div class="dh-body">'+shopHtml(o.shops.filter(function(s){return s.cn===cur})[0])+'</div>';
  h+='<div class="nc-ft"><button data-p="cp">Sao chép Zalo</button><button data-p="xls">Xuất Excel</button>'+(adm&&!ok?'<button class="del" data-p="xoa">Xóa đơn</button><button class="pri" data-p="ok">Duyệt đơn</button>':'')+(adm&&ok?'<button data-p="re">Mở lại</button>':'')+'</div>';
  g('dh-p').innerHTML=h;loc_(g('dh-p'))}
 d.addEventListener('input',function(e){var t=e.target;if(!t.classList.contains('dh-q'))return;var v=window.NCX.pn?window.NCX.pn(t.value):Number(String(t.value).replace(',','.'));if(v==null||isNaN(v)||v<0){t.classList.add('bad');return}t.classList.remove('bad');loc[t.dataset.key]=v});
 d.addEventListener('click',function(e){var b=e.target.closest('[data-p]');if(!b)return;var a=b.dataset.p;
  if(a==='x')return d.close();
  if(a==='xls')return xuatExcel(o.giao,eff().map(function(s){var u=o.shops.filter(function(x){return x.cn===s.cn})[0].used;return {cn:s.cn,day:u[u.length-1],rows:s.rows.map(function(x){return {c:x.c,ban:banNgay(x.r),ton:x.r.ton,q:x.q,u:x.u}})}}),b);
  if(a==='t'){cur=+b.dataset.i;mode='cn';return R()}
  if(a==='z'){mode='z';return R()}
  if(a==='cp'){var ta=g('dh-zp'),tx=ta?ta.value:ztext();return copyText(tx,function(ok2){b.textContent=ok2?'Đã sao chép, mở Zalo và dán':'Máy không cho chép, mở tab Tin Zalo rồi giữ để chép'})}
  if(a==='ok'){var bad=d.querySelector('.dh-q.bad');if(bad)return bao('Có số đặt chưa hợp lệ, kiểm tra lại ô màu đỏ');
   var adj={},n=0;o.shops.forEach(function(s){s.rows.forEach(function(r){var key=s.cn+'|'+r.c;if(loc[key]!=null&&loc[key]!==r.q){adj[key]=loc[key];n++}})});
   b.disabled=true;return post({t:'dod',k:o.k,v:1,adj:n?adj:undefined,day:o.day},function(){ve();openDetail(o.k,'Đã duyệt đơn giao '+dmy(o.giao)+(n?' (có sửa '+n+' dòng)':'')+'. Bấm "Sao chép Zalo" để dán gửi nhà cung cấp.')})}
  if(a==='re')return post({t:'dod',k:o.k,v:0,day:o.day},function(){d.close();ve();openDetail(o.k)});
  if(a==='xoa')return d.close(),hoi('Xóa đơn đặt hàng giao '+dmy(o.giao)+'?',null,function(){post({t:'xod',k:o.k,day:o.day},function(){ve()})})});
 R();return d}
/* ---------- popup tự mở cho admin khi có đơn chờ duyệt ---------- */
function checkPending(){if(!window.TH_ME||!isAdm()||document.querySelector('dialog[open]'))return;var S=sn(),L=pendingList(S).filter(function(o){return !DIS[o.k]});if(!L.length)return;
 openDetail(L[0].k,'Có đơn đặt hàng mới chờ bạn duyệt'+(L.length>1?' (còn '+(L.length-1)+' đơn nữa trong mục Đặt hàng ngày mai)':'')+'.')}
function poll(){if(!window.TH_ME||!isAdm()||document.hidden||!window.code||document.querySelector('dialog[open]'))return;
 google.script.run.withSuccessHandler(function(r){window.E=r;checkPending();if(tab==='dh'&&!document.querySelector('dialog[open]'))view()}).withFailureHandler(function(){}).KHO_tai(window.code)}
setInterval(poll,60000);
/* ---------- sự kiện ---------- */
document.addEventListener('click',function(e){var t=e.target.closest('[data-nh]');if(t){DH.nh=t.dataset.nh;return loc_(t.closest('dialog')||g('m'))}});
document.addEventListener('click',function(e){var b=e.target.closest('[data-dh]');if(!b)return;var a=b.dataset.dh;
 if(a==='xls')return CURX.length?xuatExcel(CUR.giao,CURX,b):bao('Chưa có dữ liệu để xuất');
 if(a==='nap')return napDlg();
 if(a==='xem')return openDetail(b.dataset.k);
 if(a==='gogi'){var S=sn(),ev=S.gi[b.dataset.cn+'|'+b.dataset.d];if(!ev)return;return hoi('Gỡ số bán ngày '+dmy(ev.day)+' của '+shop(ev.cn)+'?',null,function(){post({t:'xgi',cn:ev.cn,day:ev.day,ref:ev.id},function(){ve()})})}
 if(a==='cpz'){var ta=g('dh-zl');return copyText(ta?ta.value:'',function(ok){b.textContent=ok?'Đã sao chép, mở Zalo và dán':'Máy không cho chép, giữ vào ô văn bản để chép tay'})}
 if(a==='luu'){if(!CUR||!CUR.shops.some(function(s){return s.rows.length}))return;b.disabled=true;b.textContent='Đang lưu...';
  var day=CUR.day,adm=isAdm(),o={t:'od',k:'DH'+Date.now().toString(36).toUpperCase(),day:day,giao:CUR.giao,p:{n:DH.n,mode:DH.mode,cover:DH.cover,buf:DH.buf},shops:CUR.shops};
  markSeen(o.k);post(o,function(){ve();openDetail(o.k,adm?'Đã lưu đơn. Xem chi tiết, sửa số nếu cần rồi bấm Duyệt đơn.':'Đã lưu đơn và gửi cho admin duyệt.')})}});
document.addEventListener('change',function(e){var t=e.target;if(tab!=='dh'||!t.id||t.id.indexOf('dh-')!==0)return;
 if(t.id==='dh-day'){if(!t.value)return;DH.day=t.value}else if(t.id==='dh-n')DH.n=+t.value;else if(t.id==='dh-m')DH.mode=t.value;else if(t.id==='dh-c')DH.cover=+t.value;else if(t.id==='dh-b')DH.buf=+t.value;else if(t.id==='dh-a')DH.all=t.checked;else return;
 saveSet();view()});
/* ---------- gắn vào trang ---------- */
var s0=document.createElement('style');s0.textContent=
'.dh-days{margin-top:10px;max-height:none}.dh-days td,.dh-days th{text-align:left}.dh-x{min-height:0;padding:0 6px;margin-left:4px;border:0;background:none;color:var(--mu);font-size:14px}.nc-mu2{color:var(--mu);font-size:12px}'+
'.dh-src{background:var(--so);border-radius:10px;padding:8px 10px;margin-bottom:8px;font-size:13.5px}.dh-src .nc-pill{display:inline-block;margin:2px 2px 0 0}'+
'.dh-t td:first-child,.dh-t th:first-child{text-align:left}.dh-t td small,.dh-t th small{display:block;color:var(--mu);font-size:11.5px;font-weight:400;line-height:1.35}.dh-t td:last-child{text-align:right;white-space:nowrap;vertical-align:top}.dh-sh{white-space:normal}.dh-why{white-space:normal;margin-top:2px;font-size:12px;color:var(--mu)}.dh-why summary{cursor:pointer;color:var(--p);font-size:12px}.dh-t td:first-child{white-space:normal}.dh-t td{vertical-align:top}'+
'.dh-dt{margin-top:8px}.dh-dt summary{cursor:pointer;color:var(--p);font-weight:600;padding:6px 0}'+
'.dh-od{display:flex;gap:8px;align-items:center;border-top:1px solid var(--ln);padding:8px 0}.dh-od>div{flex:1;min-width:0}.dh-od button{min-height:36px;padding:2px 12px}'+
'.dh-fb{margin-top:10px}.dh-fb input[type=file]{width:100%;margin-top:4px}.dh-st{font-size:13px;margin-top:4px}.dh-dlg label{display:block;font-size:13px;color:var(--mu)}.dh-dlg input[type=date]{width:100%;margin-top:4px}'+
'.dh-q{width:76px;text-align:right}.dh-q.bad{border-color:var(--bad);color:var(--bad)}.dh-note{background:#fff0d6;color:#6b4500;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:14px}'+
'dialog.dh-dlg{max-height:92vh;overflow:auto}dialog.dh-dlg textarea{width:100%;font:inherit;font-size:14px;padding:10px;border:1px solid var(--ln);border-radius:10px;background:var(--c);color:var(--ink);margin-top:8px}.dh-dlg .nc-ft{flex-wrap:wrap;position:sticky;bottom:0;background:var(--c);padding-top:8px}'+
'.dh-t .dh-sold{background:var(--so);text-align:center;vertical-align:top}.dh-t td.dh-sold b{display:block;font-size:18px;line-height:1.25}.dh-t td.dh-sold b.dh-0{color:var(--mu);font-weight:400}.dh-t td:last-child{white-space:normal}.dh-t tr[hidden]{display:none}'+
'.dh-tabs{display:flex;gap:6px;overflow-x:auto;padding:8px 0;position:sticky;top:0;z-index:5;background:var(--c)}.dh-tabs button{flex:0 0 auto;min-height:36px;padding:2px 12px;border-radius:999px}.dh-tabs button.on{background:var(--p);color:#fff;border-color:var(--p)}.dh-tabs span{opacity:.7;font-size:12px}';
document.head.appendChild(s0);
var o0=window.ve;
window.ve=function(){o0();try{if(tab==='dh')view();checkPending()}catch(x){console.error(x)}};
})();
