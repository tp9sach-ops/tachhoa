/* Cân kho: nạp báo cáo tồn kho POS (2 cửa hàng), nhập số thực tế, gợi ý số nhập vào tồn đầu kỳ. Có lịch sử nạp/đếm và xóa được. */
(function(){
var D=window.KK_DATA,K=window.KKX,V=window.DV;if(!D||!K||!V)return;
var cn=0,log=[],nay=new Date(Date.now()+7*36e5).toISOString().slice(0,10),day=nay;
/* báo cáo tồn đang chọn của từng cửa hàng (chọn file cũ); không chọn thì dùng file nạp sau cùng */
var sel={};try{sel=JSON.parse(localStorage.getItem('ck_sel'))||{}}catch(x){}
function setSel(i,id){if(id)sel[i]=id;else delete sel[i];try{localStorage.setItem('ck_sel',JSON.stringify(sel))}catch(x){}}
function r4(n){return Math.round(n*1e4)/1e4}
function dm(s){return s.split('-').reverse().join('/')}
function kho(s){var k=D.kho.filter(function(x){return String(s).indexOf(x.ma)>=0})[0];return k?k.cn:null}
function base(c,u,q){return r4(V.toBase(c,u||V.cat[c].u,q))}
function arr(m){return Object.keys(m).map(function(c){return [c,m[c]]})}
var NM={};
function ten(c){return V.cat[c]?K.item(c).n:(NM[c]||c)}
function sl(c,q){return V.num(q)+' '+(V.cat[c]?V.name(K.item(c).u):'')}
function rows(ws){return XLSX.utils.sheet_to_json(ws,{header:1,defval:null})}
function gio(e){var t=e.at?new Date(e.at):null;return t&&!isNaN(t)?t.toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):''}
function phieu(loai,i,d,key,m,note){return {t:'pk',k:'CK-'+loai+'-'+i+'-'+key,loai:loai,cn:i,day:d,note:note,cs:[],rows:arr(m).map(function(r){return [r[0],r[1],r[1],null,'',null]})}}
/* dựng từ nhật ký: báo cáo tồn đã nạp (pos, trừ cái đã xóa bằng xpos) và số thực tế đã lưu (pk kk có snap, trừ cái đã xóa bằng xpk) */
function st(){var s={pos:{},moi:{},kk:{},hist:[],kkh:[]},pl=[],km={};(window.E||[]).forEach(function(e){
 if(e.t==='pos')pl.push(e);
 else if(e.t==='xpos')pl=pl.filter(function(p){return !(p.id===e.ref&&p.cn===e.cn)});
 else if(e.t==='pk'&&e.snap&&String(e.k).indexOf('CK-kk-')===0)km[e.k]=e;
 else if(e.t==='xpk')delete km[e.k]});
 pl.forEach(function(e){s.pos[e.cn]=e;s.moi[e.cn]=e});
 pl.forEach(function(e){if(sel[e.cn]===e.id)s.pos[e.cn]=e});
 Object.keys(km).map(function(k){return km[k]}).sort(function(a,b){return String(a.at).localeCompare(String(b.at))}).forEach(function(e){s.kk[e.cn]=e;s.kkh.push(e)});
 s.hist=pl.slice().reverse();s.kkh.reverse();return s}
function save(e,ok){e.id=Date.now()+'-'+Math.random().toString(36).slice(2,6);e.at=new Date().toISOString();e.day=e.day||day;
 google.script.run.withSuccessHandler(function(r){window.E=r;ok()}).withFailureHandler(function(x){log.push('❌ Lưu lỗi: '+x.message);view()}).KHO_ghi(window.code,e)}
function chain(L,done){var e=L.shift();if(!e)return done();save(e,function(){chain(L,done)})}
/* ---------- nạp file: chỉ nhận báo cáo tồn kho hiện tại ---------- */
function read(wb,name){var R=rows(wb.Sheets[wb.SheetNames[0]]),a=String((R[0]||[])[0]||'');
 if(/BÁO CÁO TỒN KHO/i.test(a)){var out=[];wb.SheetNames.forEach(function(s){var i=kho(s);if(i==null)return;
   var L=rows(wb.Sheets[s]).filter(function(r){return r[0]&&typeof r[6]==='number'}).map(function(r){return [String(r[0]),r4(r[6]),r4(r[7]||0),String(r[1]||''),String(r[2]||'')]});
   setSel(i,null);day=nay;out.push({t:'pos',cn:i,rows:L,name:name});log.push('✅ '+name+': tồn kho '+D.kho[i].ten+', '+L.length+' mã')});
  if(!out.length)log.push('❌ '+name+': không có sheet nào khớp mã kho của 2 cửa hàng');return out}
 log.push('❌ '+name+': không phải file BÁO CÁO TỒN KHO HIỆN TẠI');return []}
function nap(files,after){var fin=after||view;log=['Đang đọc...'];fin();window.thLoadX(function(){Promise.all([].map.call(files,function(f){return f.arrayBuffer().then(function(b){return [f.name,XLSX.read(b)]})})).then(function(L){
  log=[];(function next(k){if(k>=L.length)return fin();chain(read(L[k][1],L[k][0]),function(){next(k+1)})})(0)})},function(){log=['❌ Không tải được thư viện Excel'];fin()})}
window.CKX={st:st,nap:nap,save:save,log:function(){return log},ten:ten,setSel:setSel,chonFile:function(id){var e=st().hist.filter(function(p){return p.id===id})[0];if(!e)return null;var moi=st().moi[e.cn]===e;setSel(e.cn,moi?null:id);return e}};
/* ---------- lịch sử + xóa ---------- */
function xoaPos(id){var e=st().hist.filter(function(p){return p.id===id})[0];if(!e)return;
 hoi('Xóa báo cáo tồn '+D.kho[e.cn].ten+' nạp lúc '+gio(e)+' ('+e.rows.length+' mã)? Nếu còn báo cáo nạp trước đó, app sẽ dùng lại báo cáo đó.',null,function(){
  save({t:'xpos',cn:e.cn,day:e.day,ref:e.id},function(){log=['✅ Đã xóa báo cáo tồn '+D.kho[e.cn].ten+' nạp lúc '+gio(e)];view()})})}
function xoaKk(k){var e=st().kkh.filter(function(p){return p.k===k})[0];if(!e)return;
 hoi('Xóa số thực tế '+D.kho[e.cn].ten+' ngày '+dm(e.day)+' ('+e.rows.length+' mã) đã lưu lúc '+gio(e)+'?',null,function(){
  save({t:'xpk',k:e.k,day:e.day},function(){log=['✅ Đã xóa số thực tế '+D.kho[e.cn].ten+' ngày '+dm(e.day)];try{localStorage.removeItem('ck_dem_'+e.cn)}catch(x){}dr[e.cn]=null;view()})})}
function chonFile(id){var s=st(),e=s.hist.filter(function(p){return p.id===id})[0];if(!e)return;
 var moi=s.moi[e.cn]===e;cn=e.cn;setSel(cn,moi?null:id);day=moi?nay:e.day;
 log=['✅ Đang dùng báo cáo tồn '+D.kho[cn].ten+' nạp lúc '+gio(e)+'. Ngày đếm: '+dm(day)+'.'];view()}
function nhapCua(e){var d={};e.rows.forEach(function(r){var x=e.nhap&&e.nhap[r[0]];d[r[0]]=x?{q:x.q,u:x.u}:{q:String(r[1]).replace('.',','),u:V.cat[r[0]]?K.item(r[0]).u:''}});return d}
function moKk(k){var s=st(),e=s.kkh.filter(function(p){return p.k===k})[0];if(!e)return;
 hoi('Mở lại số thực tế '+D.kho[e.cn].ten+' ngày '+dm(e.day)+' để xem, sửa và lưu? Số đang nhập dở của cửa hàng này sẽ được thay bằng số đã lưu.',null,function(){
  var p=s.hist.filter(function(x){return x.id===e.posId&&x.cn===e.cn})[0];cn=e.cn;day=e.day;
  if(p)setSel(cn,s.moi[cn]===p?null:p.id);dr[cn]=nhapCua(e);off[cn]={};keep();
  log=['✅ Đã mở số thực tế ngày '+dm(day)+' của '+D.kho[cn].ten+(p?'':'. Báo cáo tồn lúc đếm đã bị xóa, đang dùng báo cáo hiện tại')+'. Sửa xong bấm Lưu số thực tế.'];view()})}
var hOpen=false,hDay='';
function dong(t,e,btn,them){return '<div style="border-top:1px solid #dde5ea;padding:3px 0;display:flex;gap:6px;align-items:center;font-size:12.5px;line-height:1.3"><div style="flex:1;min-width:0">'+t+'</div>'+(them||'')+'<button class="del" '+btn+' style="padding:2px 8px;font-size:12px;min-height:0">Xóa</button></div>'}
var NUT='style="padding:2px 8px;font-size:12px;min-height:0"';
function lichSu(){var s=st(),f=function(e){return !hDay||e.day===hDay},H=s.hist.filter(f),Kk=s.kkh.filter(f),
 h='<details id="ck-ls" class="nc-cd" style="padding:8px 12px"'+(hOpen?' open':'')+'><summary style="cursor:pointer;font-weight:600">Lịch sử nạp file và số thực tế ('+s.hist.length+' · '+s.kkh.length+')</summary>'+
 '<p style="margin:6px 0"><label style="font-size:12.5px">Tìm theo ngày <input type="date" id="ck-hd" value="'+hDay+'"></label>'+(hDay?' <button data-ck="hd0" style="padding:2px 8px;font-size:12px;min-height:0">Xem tất cả</button>':'')+'</p>'+
 '<b style="font-size:12.5px">Báo cáo tồn đã nạp</b>';
 if(!H.length)h+='<p class="nc-mu" style="margin:2px 0;font-size:12.5px">Không có.</p>';
 else h+=H.map(function(e){var on=s.pos[e.cn]===e;return dong('<b>'+esc(D.kho[e.cn].ten)+'</b> · '+e.rows.length+' mã · '+esc(gio(e))+' · '+esc(e.by||'?')+(on?' <span style="color:#1b7f3b">· đang dùng</span>':'')+'<small style="display:block;color:#78909c;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(e.name||'')+'</small>',e,'data-ck="xp" data-id="'+esc(e.id)+'"',on?'':'<button data-ck="chon" data-id="'+esc(e.id)+'" '+NUT+'>Chọn</button>')}).join('');
 h+='<b style="font-size:12.5px;display:block;margin-top:6px">Số thực tế đã lưu</b>';
 if(!Kk.length)h+='<p class="nc-mu" style="margin:2px 0;font-size:12.5px">Không có.</p>';
 else h+=Kk.map(function(e){return dong('<b>'+esc(D.kho[e.cn].ten)+'</b> · ngày '+dm(e.day)+' · '+e.rows.length+' mã · '+esc(gio(e))+' · '+esc(e.by||'?'),e,'data-ck="xk" data-k="'+esc(e.k)+'"','<button data-ck="mo" data-k="'+esc(e.k)+'" '+NUT+'>Mở</button>')}).join('');
 return h+'</details>'}
var dr={},sq='',off={};
function offs(){return off[cn]||(off[cn]={})}
function pnum(v){var x=window.NCX&&window.NCX.pn?window.NCX.pn(v):(String(v).trim()===''?null:Number(String(v).replace(',','.')));return x}
function money(n){return Math.round(n).toLocaleString('vi-VN')}
function lsKey(){return 'ck_dem_'+cn}
function draft(){if(dr[cn])return dr[cn];var d={},s=st(),ok=false;
 try{var t=localStorage.getItem(lsKey());if(t){d=JSON.parse(t)||{};ok=true}}catch(x){}
 if(!ok&&s.kk[cn])d=nhapCua(s.kk[cn]);
 return dr[cn]=d}
function keep(){try{localStorage.setItem(lsKey(),JSON.stringify(dr[cn]))}catch(x){}}
function tongHtml(){var s=st(),A=0,Z=0,M=0,h='<div class="nc-cd" style="margin:0 0 8px;padding:10px;background:#eef6fa"><b>Tổng tồn kho theo file đã nạp</b>';
 D.kho.forEach(function(k){var P=s.pos[k.cn];if(!P){h+='<small style="display:block">'+esc(k.ten)+': chưa nạp</small>';return}
  var v=0,pos=0,neg=0;P.rows.forEach(function(r){v+=r[2]||0;if(r[1]>1e-6)pos++;else if(r[1]<-1e-6)neg++});A+=P.rows.length;Z+=neg;M+=v;
  h+='<small style="display:block">'+esc(k.ten)+': '+P.rows.length+' mã · còn hàng '+pos+' · <span style="color:#c62828">âm '+neg+'</span> · giá trị '+money(v)+' đ (file ngày '+dm(P.day)+')</small>'});
 return h+'<small style="display:block"><b>Cộng 2 cửa hàng: '+A+' dòng · '+Z+' dòng âm · giá trị '+money(M)+' đ</b></small></div>'}
function giaBase(c){var g=K.gia(c);if(g!=null&&g>0)return g;var P=st().pos[cn],r=P&&P.rows.filter(function(x){return x[0]===c})[0];return r&&r[1]>0&&r[2]>0?r[2]/r[1]:null}
function dgia(n){return (Math.round(n*100)/100).toLocaleString('vi-VN',{maximumFractionDigits:2})}
function quyHtml(c){if(!V.cat[c])return '';var b=K.item(c).u,bn=V.name(b),L=V.units(c).filter(function(x){return x.u!==b&&x.f>0}).sort(function(x,y){return y.f-x.f}),o=L.map(function(x){return x.f>=1?'1 '+V.name(x.u)+' = '+V.num(x.f)+' '+bn:'1 '+bn+' = '+V.num(1/x.f)+' '+V.name(x.u)});
 return o.length?'Quy đổi: '+o.map(esc).join(' · '):''}
function giaHtml(c,u){var g=giaBase(c);if(g==null||!V.cat[c])return 'Đơn giá: chưa có';u=u||K.item(c).u;return 'Đơn giá: <b>'+dgia(g*V.toBase(c,u,1))+' đ</b>/'+esc(V.name(u))}
function sugHtml(c,pos){var d=draft()[c]||{},q=pnum(d.q||'');
 if(q==null)return '<span style="color:#78909c">chưa đếm</span>';
 if(isNaN(q)||q<0)return '<b style="color:#c62828">số không hợp lệ</b>';
 var u=d.u||(V.cat[c]?K.item(c).u:''),act=V.cat[c]?base(c,u,q):q,df=r4(act-pos),show=function(x){return V.cat[c]?V.both(c,Math.abs(x)):V.num(Math.abs(x))};
 if(Math.abs(df)<=1e-4)return '<b style="color:#1b7f3b">✓ khớp</b>';
 if(df>0)var gb=giaBase(c),tt=gb!=null?' · ≈ '+money(df*gb)+' đ':'';return '<b style="color:#1b7f3b">Nhập + '+show(df)+'</b><small style="display:block">vào tồn đầu kỳ'+tt+'</small>';
 var gb2=giaBase(c),tt2=gb2!=null?' · ≈ '+money(-df*gb2)+' đ':'';return '<b style="color:#b26a00">Giảm '+show(df)+'</b><small style="display:block">POS đang cao hơn thực tế'+tt2+'</small>'}
function okq(x){var q=pnum((x&&x.q)||'');return q!=null&&!isNaN(q)&&q>=0}
function demCount(P){var n=0,l=0,ch=0,d=draft();P.rows.forEach(function(r){var x=d[r[0]];if(!x)return;var q=pnum(x.q||'');if(q==null||isNaN(q))return;n++;if(!offs()[r[0]])ch++;
 var a=V.cat[r[0]]?base(r[0],x.u||K.item(r[0]).u,q):q;if(Math.abs(a-r[1])>1e-4)l++});return {n:n,l:l,ch:ch}}
function demSum(P){var c=demCount(P);return 'Đã nhập số thực tế '+c.n+'/'+P.rows.length+' mã · '+c.l+' mã cần chỉnh tồn đầu kỳ · đã chọn xuất file '+c.ch+' mã'}
function viewDem(){var s=st(),P=s.pos[cn];if(!P)return '';var d=draft(),o=D.kho[cn],pk=s.kk[cn];
 var h='<div class="nc-cd"><h3>3. Nhập số thực tế · gợi ý tồn đầu kỳ</h3><p>Đi kiểm hàng thật rồi điền vào cột <b>Thực tế</b> (hết hàng ghi 0, chưa đếm để trống, có thể gõ 3+2). Cột cuối cho biết cần <b>nhập thêm bao nhiêu vào tồn đầu kỳ</b> để tồn trên phần mềm bán hàng bằng số thực tế (= thực tế − tồn hiện tại, vd tồn -2, thực tế 4 → nhập 6). Điền xong bấm Lưu, số đếm được giữ lại cho lần sau.</p>'+
 '<p><label>Ngày đếm <input type="date" id="ck-d3" value="'+day+'"></label> <input id="ck-s" placeholder="Tìm tên hàng" value="'+esc(sq)+'" style="width:160px"></p>'+
 (pk&&pk.snap&&P.id&&pk.posId&&pk.posId!==P.id?'<p class="warnx" style="color:#b26a00">Số đếm đã lưu ngày '+dm(pk.day)+' dựa trên báo cáo tồn khác báo cáo đang nạp. Gợi ý bên dưới tính theo báo cáo ĐANG NẠP, nên nạp báo cáo tồn xuất đúng lúc đếm.</p>':'')+
 '<p><b>Cửa hàng đang chọn: '+esc(o.ten)+'</b> (đổi cửa hàng ở nút phía trên)</p>'+(s.moi[cn]!==P?'<p style="color:#b26a00"><b>Đang dùng file cũ</b> nạp lúc '+esc(gio(P))+'. <button data-ck="chon" data-id="'+esc(s.moi[cn].id)+'">Về file mới nhất</button></p>':'')+'<p id="ck-sum"><b>'+demSum(P)+'</b></p><p><button data-ck="csall">Chọn tất cả đã đếm</button> <button data-ck="csnone">Bỏ chọn tất cả</button> <button class="pri" data-ck="xtdk">Tải file nhập iPOS (tồn đầu kỳ)</button> <button data-ck="xton">Tải Excel tồn cuối (đã chọn)</button></p><div class="tw"><table id="ck-t"><tr><th>Hàng</th><th>Thực tế</th><th class="ck-d">Cần nhập tồn đầu kỳ</th></tr>'+
 P.rows.map(function(r){var c=r[0],x=d[c]||{},bu=V.cat[c]?K.item(c).u:'',us='',su=x.u||bu;
  if(V.cat[c]){var si=V.info(c),a=si.le.concat(si.chan);us=a.length>1?'<select data-cu="'+esc(c)+'" style="max-width:86px">'+a.map(function(y){return '<option value="'+y.u+'"'+(y.u===su?' selected':'')+'>'+esc(V.name(y.u))+'</option>'}).join('')+'</select>':'<small>'+esc(V.name(bu))+'</small>'}
  else us='<small>'+esc(r[4]||'')+'</small>';
  return '<tr data-c="'+esc(c)+'" data-n="'+esc(nz(ten(c)))+'"><td style="text-align:left"><div style="width:48vw;max-width:340px;white-space:normal;word-break:break-word"><label style="display:flex;gap:6px;align-items:center;cursor:pointer"><input type="checkbox" data-cs="'+esc(c)+'"'+(offs()[c]?'':' checked')+(okq(x)?'':' disabled')+' title="Chọn để đưa vào file Excel"><b>'+esc(ten(c))+'</b></label><small style="display:block;color:'+(r[1]<0?'#c62828':'inherit')+'">Tồn: '+(V.cat[c]?sl(c,r[1]):V.num(r[1]))+'</small><small class="ck-p" style="display:block;color:#455a64">'+giaHtml(c,su)+'</small>'+(quyHtml(c)?'<small style="display:block;color:#37717f">'+quyHtml(c)+'</small>':'')+'<div class="ck-g ck-m" style="margin-top:3px">'+sugHtml(c,r[1])+'</div></div></td><td style="white-space:nowrap"><input inputmode="decimal" autocomplete="off" data-cq="'+esc(c)+'" value="'+esc(x.q||'')+'" style="width:58px"> '+us+'</td><td class="ck-g ck-d" style="text-align:left;min-width:230px">'+sugHtml(c,r[1])+'</td></tr>'}).join('')+'</table></div>'+
 '<p><button class="pri" data-ck="luud">Lưu số thực tế</button> <button data-ck="xtdk" class="pri">Tải file nhập iPOS (tồn đầu kỳ)</button> <button data-ck="xton">Tải Excel tồn cuối (đã chọn)</button></p></div>';
 return h}
function nz(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase()}
function posMap(){var m={},P=st().pos[cn];if(P)P.rows.forEach(function(r){m[r[0]]=r[1]});return m}
function luuDem(){var P=st().pos[cn];if(!P){log=['❌ Chưa có báo cáo tồn kho.'];return view()}
 var d=draft(),M={},bad=0,snap={},nhap={},co={};P.rows.forEach(function(r){co[r[0]]=1;var x=d[r[0]];if(!x)return;var q=pnum(x.q||'');if(q==null)return;if(isNaN(q)||q<0){bad++;return}
  M[r[0]]=r4(V.cat[r[0]]?base(r[0],x.u||K.item(r[0]).u,q):q);snap[r[0]]=r[1];nhap[r[0]]={q:x.q,u:x.u||(V.cat[r[0]]?K.item(r[0]).u:'')}});
 if(bad){log=['❌ Có '+bad+' ô số thực tế không hợp lệ, sửa trước khi lưu.'];return view()}
 if(!Object.keys(M).length){log=['❌ Chưa nhập số thực tế nào.'];return view()}
 var cu=st().kkh.filter(function(p){return p.cn===cn&&p.day===day})[0];
 if(cu)cu.rows.forEach(function(r){var c=r[0];if(co[c])return;M[c]=r[1];if(cu.snap)snap[c]=cu.snap[c];if(cu.nhap&&cu.nhap[c])nhap[c]=cu.nhap[c]});
 var e=phieu('kk',cn,day,day,M,'Đếm tại app (cân tồn đầu kỳ)');e.snap=snap;e.nhap=nhap;e.posId=P.id;e.posDay=P.day;
 save(e,function(){log=['✅ Đã lưu số thực tế '+D.kho[cn].ten+': '+e.rows.length+' mã, ngày '+dm(day)];view()})}
function xuatTon(){var P=st().pos[cn];if(!P)return;
 window.thLoadX(function(){var d=draft(),A=[],B=[],skip=0,ma=D.kho[cn].ma,wb=XLSX.utils.book_new();
  P.rows.forEach(function(r){var c=r[0],x=d[c];if(!x||offs()[c]||!okq(x))return;
   if(!V.cat[c]){skip++;return}var act=r4(base(c,x.u||K.item(c).u,pnum(x.q))),g=giaBase(c)||0,z=K.xrow([c,act],g,act);
   A.push([c,ten(c),z.u,V.name(z.u),z.q,z.g]);B.push([c,ten(c),V.name(K.item(c).u),r[1],act,r4(act-r[1])])});
  if(!A.length){log=['Chưa chọn mã nào đã nhập số thực tế để xuất.'];return view()}
  function sh(n,R){var w=XLSX.utils.aoa_to_sheet(R);w['!cols']=R[0].map(function(){return {wch:22}});XLSX.utils.book_append_sheet(wb,w,n)}
  sh('Dữ liệu dùng để import',[['Mã hàng hóa(*)','Tên hàng hoá','Mã đơn vị tính(*)','Tên đơn vị tính','Tồn cuối (số lượng)','Giá']].concat(A));
  sh('Chi tiết',[['Mã','Tên','Đơn vị chuẩn','Tồn POS hiện tại','Tồn cuối thực tế','Chênh lệch']].concat(B));
  log=['✅ Đã tạo file tồn cuối: '+A.length+' mã đã chọn'+(skip?', bỏ qua '+skip+' mã ngoài danh mục':'')];view();
  window.thWriteXlsx(wb,'TON_CUOI_'+ma+'_'+day.replace(/-/g,'')+'.xlsx')},function(){})}
/* File nhập tồn đầu kỳ vào iPOS, đúng mẫu MAU_NHAP_TON_DAU_KY: số lượng = "Cần nhập tồn đầu kỳ" (thực tế − tồn POS, chỉ mã > 0),
   đơn vị = đơn vị chuẩn của mã, đơn giá trên đúng đơn vị đó (bảng giá nhập, thiếu thì lấy giá trị ÷ số lượng trong báo cáo tồn). */
function xuatTdk(){var P=st().pos[cn];if(!P){return}
 window.thLoadExcelJS(function(){var d=draft(),up=[],giam=[],thieu=[],skip=0,ma=D.kho[cn].ma;
  P.rows.forEach(function(r){var c=r[0],x=d[c];if(!x||offs()[c]||!okq(x))return;
   if(!V.cat[c]){skip++;return}var df=r4(base(c,x.u||K.item(c).u,pnum(x.q))-r[1]);
   if(df<-1e-4){giam.push(ten(c));return}if(!(df>1e-4))return;
   var g=giaBase(c);if(g==null)thieu.push(ten(c));up.push([c,ten(c),K.item(c).u,df,g==null?0:Math.round(g*1e4)/1e4])});
  if(!up.length)return hoi('Không có mã nào cần nhập tồn đầu kỳ (chưa nhập số thực tế, chưa chọn, hoặc POS không thấp hơn thực tế).',null,function(){});
  var wb=new ExcelJS.Workbook(),H=['Mã hàng hóa(*)','Tên hàng hoá','Mã đơn vị tính(*)','Số lượng','Giá'];
  function sh(n,R,w){var s=wb.addWorksheet(n);R.forEach(function(x){s.addRow(x)});s.getColumn(1).width=w;
   s.getRow(1).eachCell(function(o){o.font={bold:true};o.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFE6E6E6'}}})}
  sh('Dữ liệu dùng để import',[H].concat(up),22);
  sh('Dữ liệu mẫu',[H,['AAA','Hàng hoá A','THUNG',10,10000]],20.83);
  sh('Danh sách hàng hoá',[['Mã hàng hóa','Tên hàng hoá','Mã đơn vị tính','Tên đơn vị tính']].concat(D.items.filter(function(r){return r[6]!==0&&(r[4]==='NVL'||r[4]==='CCDC')}).map(function(r){return [r[0],r[1],r[2],V.name(r[2])]})),20.83);
  wb.xlsx.writeBuffer().then(function(buf){
   window.thSave(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'NHAP_TON_DAU_KY_'+ma+'_'+day.replace(/-/g,'')+'.xlsx');
   var t='Đã tạo file nhập iPOS cho '+D.kho[cn].ten+': '+up.length+' mã.'+
    (thieu.length?' CHƯA CÓ ĐƠN GIÁ (đang để 0, điền tay trước khi nhập): '+thieu.join(', ')+'.':'')+
    (giam.length?' Không đưa vào file '+giam.length+' mã vì POS cao hơn thực tế (cần giảm): '+giam.join(', ')+'.':'')+
    (skip?' Bỏ qua '+skip+' mã ngoài danh mục.':'');
   log=['✅ '+t];view();hoi(t,null,function(){})}).catch(function(x){hoi('Không tạo được file: '+x.message,null,function(){})})})}
/* ---------- giao diện ---------- */
/* ---------- giao diện ---------- */
(function(){var s=document.createElement('style');s.textContent='.ck-d{display:none}@media(min-width:700px){.ck-d{display:table-cell}.ck-m{display:none}.ck-d b{font-size:16px}.ck-d small{font-size:12px}}';document.head.appendChild(s)})();
var giu=null;
function dangGo(){var a=document.activeElement;return a&&a.dataset&&a.dataset.cq!=null?[a.dataset.cq,a.selectionStart]:null}
function view(){if(tab!=='cankho')return;var f=giu||dangGo(),fc=f&&f[0],fp=f&&f[1],s=st(),P=s.pos[cn],h='<div class="nc"><div class="nc-cd"><h3>1. Nạp báo cáo tồn kho</h3><p>Chọn file <b>BAO_CAO_TON_KHO_HIEN_TAI</b> (xuất từ phần mềm bán hàng, mỗi cửa hàng một sheet). Nạp xong có thể xóa trong phần Lịch sử bên dưới.</p><input type="file" accept=".xlsx,.xls" id="ck-f">';
 h+=log.map(function(t){return '<p>'+esc(t)+'</p>'}).join('')+'</div>'+lichSu()+'<div class="nc-cd"><h3>2. Tồn kho hiện tại</h3>'+D.kho.map(function(k){return '<button data-ck="cn" data-i="'+k.cn+'" class="'+(k.cn===cn?'pri':'')+'">'+esc(k.ten)+'</button> '}).join('');
 if(!P)h+=tongHtml()+'<p>Chưa có báo cáo tồn kho của cửa hàng này.</p></div>';
 else{P.rows.forEach(function(r){if(r[3])NM[r[0]]=r[3]});
  h+=tongHtml()+'<details><summary>Xem chi tiết tồn hiện tại từng mã ('+esc(D.kho[cn].ten)+')</summary><div class="tw"><table><tr><th>Hàng</th><th>Tồn hiện tại</th></tr>'+P.rows.slice().sort(function(a,b){return a[1]-b[1]}).map(function(r){return '<tr><td style="text-align:left;white-space:normal"><b>'+esc(ten(r[0]))+'</b></td><td style="color:'+(r[1]<0?'#c62828':'inherit')+'"><b>'+sl(r[0],r[1])+'</b></td></tr>'}).join('')+'</table></div></details></div>';
  h+=viewDem()}
 document.getElementById('m').innerHTML=h+'</div>';
 var k=nz(sq);if(k)[].forEach.call(document.querySelectorAll('#ck-t tr[data-n]'),function(r){r.style.display=r.dataset.n.indexOf(k)>=0?'':'none'});
 giu=null;
 if(fc!=null)[].some.call(document.querySelectorAll('#ck-t [data-cq]'),function(i){if(i.dataset.cq!==fc)return false;i.focus({preventScroll:true});try{i.setSelectionRange(fp,fp)}catch(x){}return true})}
document.addEventListener('click',function(e){var b=e.target.closest('[data-ck]');if(!b)return;var a=b.dataset.ck;
 if(a==='tab'){tab='cankho';ve()}else if(a==='cn'){cn=+b.dataset.i;view()}else if(a==='luud')luuDem();else if(a==='xtdk')xuatTdk();else if(a==='xton')xuatTon();else if(a==='csall'||a==='csnone')chonHet(a==='csall');else if(a==='hd0'){hDay='';view()}else if(a==='xp')xoaPos(b.dataset.id);else if(a==='xk')xoaKk(b.dataset.k);else if(a==='chon')chonFile(b.dataset.id);else if(a==='mo')moKk(b.dataset.k)});
function lamMoi(c){var tr=document.querySelector('#ck-t tr[data-c="'+c.replace(/"/g,'\\"')+'"]'),P=st().pos[cn];if(!tr||!P)return;var m=posMap();var pe=tr.querySelector('.ck-p'),dd=draft()[c],cb=tr.querySelector('[data-cs]');if(cb)cb.disabled=!okq(dd);if(pe)pe.innerHTML=giaHtml(c,dd&&dd.u);[].forEach.call(tr.querySelectorAll('.ck-g'),function(x){x.innerHTML=sugHtml(c,m[c]||0)});var u=document.getElementById('ck-sum');if(u)u.innerHTML='<b>'+demSum(P)+'</b>';keep()}
function chonHet(v){var P=st().pos[cn];if(!P)return;var d=draft(),o=offs();P.rows.forEach(function(r){if(okq(d[r[0]]))o[r[0]]=!v});
 [].forEach.call(document.querySelectorAll('#ck-t [data-cs]'),function(cb){if(!cb.disabled)cb.checked=!o[cb.dataset.cs]});resum()}
function resum(){var P=st().pos[cn],u=document.getElementById('ck-sum');if(P&&u)u.innerHTML='<b>'+demSum(P)+'</b>'}
document.addEventListener('input',function(e){var t=e.target;
 if(t.dataset&&t.dataset.cq!=null){var d=draft(),c=t.dataset.cq;d[c]=d[c]||{q:'',u:V.cat[c]?K.item(c).u:''};d[c].q=t.value;lamMoi(c)}
 else if(t.id==='ck-s'){sq=t.value;var k=nz(sq);[].forEach.call(document.querySelectorAll('#ck-t tr[data-n]'),function(r){r.style.display=!k||r.dataset.n.indexOf(k)>=0?'':'none'})}});
document.addEventListener('change',function(e){var t=e.target;if(t.dataset&&t.dataset.cs!=null){offs()[t.dataset.cs]=!t.checked;return resum()}
 if(t.dataset&&t.dataset.cu!=null){var d=draft(),c=t.dataset.cu;d[c]=d[c]||{q:'',u:''};d[c].u=t.value;return lamMoi(c)}
 if(t.id==='ck-d3'){day=t.value||day;return}
 if(t.id==='ck-hd'){hDay=t.value;hOpen=true;return view()}
 if(t.id==='ck-f'&&t.files.length)nap(t.files);});
document.addEventListener('toggle',function(e){if(e.target&&e.target.id==='ck-ls')hOpen=e.target.open},true);
var old=window.ve;
window.ve=function(){giu=tab==='cankho'?dangGo():null;try{old()}catch(x){console.error(x)}var m=window.TH_ME,n=document.getElementById('nav');if(m&&m.role==='nhanvien')return;
 if(n&&!n.querySelector('[data-ck=tab]'))n.insertAdjacentHTML('beforeend','<button data-ck="tab" class="'+(tab==='cankho'?'on':'')+'"><svg viewBox="0 0 24 24"><path d="M12 4v16M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/></svg><span>Cân kho</span></button>');view()};
window.ve();
})();
/* Nạp mục Kiểm kho (đối chiếu tồn, trừ hàng chế biến, nhật ký hao hụt) */
(function(){var s=document.createElement('script');s.src='kiemkho2.js?_='+Date.now();document.body.appendChild(s)})();
