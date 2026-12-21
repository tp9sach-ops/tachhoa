/* Nâng cấp tháng 12/2026:
   1) Nhóm nút dưới thành 5 nút, bấm mở bảng trượt từ dưới lên
   2) Mục Chế biến (NVL thô -> thành phẩm), sổ chế biến xuất Excel, tạo file nhập hàng
   3) Thống kê xuất bán theo ngày của NVL + dự kiến đặt hàng ngày mai + chép dán Zalo
   4) Nút chọn đơn vị Chẵn / Lẻ và trang chỉnh đơn vị từng mã
   Dùng chung nhật ký sự kiện KHO_ghi/KHO_tai: cbk (phiếu chế biến), xcbk (xóa), dvo (đơn vị riêng của mã); phiếu nhập tạo từ chế biến là pk loai nhap có thuộc tính cb. */
(function(){
var D=window.KK_DATA,V=window.DV;if(!D||!V)return;
var CAT=V.cat,KHO=D.kho;
function g(i){return document.getElementById(i)}
function cnv(){return +g('cn').value}
function dayv(){return g('ngay').value}
function dmy(s){return s?s.split('-').reverse().join('/'):''}
function ymd(s){return s.replace(/-/g,'')}
function addDay(s,n){var d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function r4(n){return Math.round(n*1e4)/1e4}
function nz(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase()}
function uid(p){return p+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase()}
function gio(e){var t=e.at?new Date(e.at):null;return t&&!isNaN(t)?t.toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):''}
function it(c){return CAT[c]||{c:c,n:c,u:'',g:'Khác',k:''}}
function pn(s){s=String(s==null?'':s).trim().replace(/\s/g,'');if(s==='')return null;
 var t=s.split('+').map(function(p){if(p.indexOf(',')>=0)p=p.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(p))p=p.replace(/\./g,'');return /^\d*\.?\d+$/.test(p)?Number(p):NaN});
 return t.some(isNaN)?NaN:r4(t.reduce(function(a,b){return a+b},0))}
function ps(n){return n==null?'':String(n).replace('.',',')}
function bao(t){hoi(t,null,function(){})}
function post(e,cb){e.id=Date.now()+'-'+Math.random().toString(36).slice(2,6);e.at=new Date().toISOString();e.day=e.day||dayv();
 google.script.run.withSuccessHandler(function(r){E=r;if(cb)cb(r)}).withFailureHandler(loi).KHO_ghi(code,e)}
function loadX(cb){window.thLoadX(cb,function(){bao('Không tải được thư viện Excel, kiểm tra mạng')})}
function copyText(s,cb){function cu(){var a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy')}catch(x){}a.remove();cb(ok)}
 try{navigator.clipboard.writeText(s).then(function(){cb(true)},cu)}catch(x){cu()}}
function dlgx(h){var d=document.createElement('dialog');d.className='nc-dlg';d.innerHTML=h;document.body.appendChild(d);d.addEventListener('close',function(){d.remove()});d.addEventListener('click',function(e){if(e.target===d)d.close()});d.showModal();return d}
function ctrlSel(id,lab,opts,cur){return '<label>'+lab+'<select id="'+id+'">'+opts.map(function(o){return '<option value="'+o[0]+'"'+(String(o[0])===String(cur)?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></label>'}
/* ---------- ảnh chụp dữ liệu từ nhật ký ---------- */
function snap(){var pk={},cb={},pos={},ct={};
 E.forEach(function(e){if(e.t==='pk')pk[e.k]=e;else if(e.t==='xpk')delete pk[e.k];else if(e.t==='cbk')cb[e.k]=e;else if(e.t==='xcbk')delete cb[e.k];else if(e.t==='cte')ct[e.c]=e;else if(e.t==='xcte')delete ct[e.c];
  else if(e.t==='pos')pos[e.cn+'|'+e.day]=e;else if(e.t==='xpos'){var p=pos[e.cn+'|'+e.day];if(p&&p.id===e.ref)delete pos[e.cn+'|'+e.day]}});
 return {pk:Object.keys(pk).map(function(k){return pk[k]}),cb:Object.keys(cb).map(function(k){return cb[k]}),pos:pos,ct:ct}}
function key(e,l){return e.day+(l==='kk'?'2':'1')+String(e.at||'')}
/* tồn ước tính = số kiểm cuối ngày (hoặc tồn đầu kỳ) mới nhất + nhập mua + thành phẩm chế biến - NVL thô chế biến. Chưa trừ hàng bán. */
function tonUoc(Z,i,c,day,skipK){var best=null;
 Z.pk.forEach(function(d){if(d.cn!==i||d.day>day||(d.loai!=='tdk'&&d.loai!=='kk'))return;
  d.rows.forEach(function(r){if(r[0]!==c)return;var ky=key(d,d.loai);if(!best||ky>best.ky)best={ky:ky,v:r[1],bd:d.day,l:d.loai}})});
 if(!best)return null;var v=best.v,after=function(dy){return best.l==='kk'?dy>best.bd:dy>=best.bd};
 Z.pk.forEach(function(d){if(d.cn!==i||d.loai!=='nhap'||d.cb||d.day>day||!after(d.day))return;d.rows.forEach(function(r){if(r[0]===c)v+=r[1]})});
 Z.cb.forEach(function(e){if(e.cn!==i||e.k===skipK||e.day>day||!after(e.day))return;(e.out||[]).forEach(function(r){if(r[0]===c)v+=r[1]});(e.inp||[]).forEach(function(r){if(r[0]===c)v-=r[1]})});
 return {v:r4(v),bd:best.bd,l:best.l}}
function flow(Z,i,c,a,b){var v=0;
 Z.pk.forEach(function(d){if(d.cn!==i||d.loai!=='nhap'||d.cb||d.day<=a||d.day>b)return;d.rows.forEach(function(r){if(r[0]===c)v+=r[1]})});
 Z.cb.forEach(function(e){if(e.cn!==i||e.day<=a||e.day>b)return;(e.out||[]).forEach(function(r){if(r[0]===c)v+=r[1]});(e.inp||[]).forEach(function(r){if(r[0]===c)v-=r[1]})});return v}
window.NCX={snap:snap,tonUoc:tonUoc,pn:pn};
/* ---------- 1. nhóm nút dưới + bảng trượt từ dưới lên ---------- */
TAB.nv='Nhân viên';IC.nv='<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.7-4 3.2-6 6.5-6s5.8 2 6.5 6M17 11a3 3 0 1 0 0-6M18.5 14.2c2 .6 3.3 2.4 3.8 5.8"/>';TAB.cb='Chế biến';TAB.tkd='Xuất bán & đặt mai';TAB.dvu='Đơn vị chẵn/lẻ';
IC.cb='<path d="M6 3h12l-1 6a5 5 0 0 1-10 0z"/><path d="M12 14v7M8 21h8"/>';
IC.tkd='<path d="M4 20V10M10 20V4M16 20v-7M2 20h20"/>';
IC.hh='<path d="M9 3h6v3H9zM7 5H5v16h14V5h-2M9 13l2 2 4-4"/>';
IC.dvu='<path d="M3 17l4-10 4 10M4.5 14h5M14 7h7M14 12h7M14 17h7"/>';
var GRP=[['tq','Tổng quan','tq',['tq']],['ban','Bán','ban',['ban']],['kho','Kho','kho',['kho','kt','hh','ck','cb']],['dat','Đặt hàng','dat',['dh','tkd','dat','so']],['kh','Khác','dl',['dl','dvu','nv']]];
var ITEMS={kho:[['kho','Nhập hàng · Kiểm kê','Ghi nhanh hàng nhập, đếm tồn'],['kt','Kiểm tồn','Tồn đầu kỳ, nhập mua, kiểm cuối ngày, đối soát'],['ck','Chuyển kho','Chuyển hàng giữa 2 cửa hàng'],['hh','Kiểm kho · hao hụt','Tải tồn lên, nhập số thực tế, trừ hàng chế biến, nhật ký hao hụt'],['cb','Chế biến','NVL thô thành thành phẩm, sổ chế biến']],
 dat:[['dh','Đặt hàng ngày mai','Nạp số bán POS, đề xuất đặt, duyệt, chép Zalo'],['tkd','Xuất bán & đặt hàng mai','Thống kê theo ngày, dự kiến đặt, chép dán Zalo'],['dat','Gợi ý đặt theo mức cần','Mức cần tự đặt cho từng mã'],['so','Sổ nấu','Báo cáo nấu trong ngày']],
 kh:[['dl','Dữ liệu','Nạp file danh mục, công thức, giá bán'],['dvu','Đơn vị chẵn / lẻ','Xem và chỉnh đơn vị từng mã'],['nv','Nhân viên','Tài khoản, mật khẩu, phân quyền, nhóm hàng kiểm'],['@sp','Danh sách sản phẩm','Thêm, sửa, xóa, cập nhật từ file Excel'],['@ketca','Két tiền','Mở trang kết ca tiền'],['@out','Đăng xuất','Thoát tài khoản trên máy này']]};
var QMAP={hh:'kho',tq:'tq',ban:'ban',kho:'kho',ck:'ck',cb:'cb',dh:'dat',tkd:'dat',dat:'dat',so:'so',dl:'dl',dvu:'dl'};
function okT(t){var m=window.TH_ME;if(t==='nv')return !!m&&m.role==='admin';if(!m||m.role!=='nhanvien')return true;var q=m.quyen||[];
 if(t==='sp')return false;if(t==='kt'||t==='out')return true;if(t==='ketca')return ['ca','sg','tk','tq'].some(function(k){return q.indexOf(k)>=0});var k=QMAP[t];return !k||q.indexOf(k)>=0}
function grpOk(G){return G[3].some(okT)||(ITEMS[G[0]]||[]).some(function(x){return okT(x[0].replace('@',''))})}
function navHtml(){return (window.brandHtml?window.brandHtml():'<div class="brand">Tách Hoa</div>')+GRP.filter(grpOk).map(function(G){var on=G[3].indexOf(tab)>=0,one=G[3].length===1;
 return '<button '+(one?'data-tab="'+G[3][0]+'"':'data-grp="'+G[0]+'"')+' class="'+(on?'on':'')+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+IC[G[2]]+'</svg><span>'+G[1]+(one?'':' ▴')+'</span></button>'}).join('')}
function sheetEl(){var s=g('ncs');if(!s){s=document.createElement('div');s.id='ncs';s.className='ncs';s.innerHTML='<div class="bk"></div><div class="pn"></div>';document.body.appendChild(s)}return s}
function openSheet(k){var G=GRP.filter(function(x){return x[0]===k})[0];if(!G)return;var s=sheetEl();
 s.querySelector('.pn').innerHTML='<div class="hd"><b>'+G[1]+'</b><button data-nc="shut" aria-label="Đóng">✕</button></div>'+ITEMS[k].filter(function(x){return okT(x[0].replace('@',''))}).map(function(x){var sp=x[0].charAt(0)==='@';
  return '<button class="si'+(x[0]===tab?' on':'')+'" '+(sp?'data-nc="'+x[0].slice(1)+'"':'data-tab="'+x[0]+'" data-nc="shut"')+'><svg viewBox="0 0 24 24" aria-hidden="true">'+(IC[x[0]]||IC.dl)+'</svg><span><b>'+x[1]+'</b><small>'+x[2]+'</small></span></button>'}).join('');
 s.classList.add('on');requestAnimationFrame(function(){requestAnimationFrame(function(){s.classList.add('go')})})}
function shut(){var s=g('ncs');if(!s)return;s.classList.remove('go');setTimeout(function(){s.classList.remove('on')},250)}
/* ---------- 2. Chế biến ---------- */
var F=null,CBX={};
function openF(rec){var L=function(r){return {c:r[0],q:r[2]!=null?r[2]:r[1],u:r[3]||V.pick(r[0],'le').u,ttb:r[4]!=null?r[4]:null}};
 F=rec?{k:rec.k,k0:rec.k,cn:rec.cn,day:rec.day,note:rec.note||'',out:rec.out.map(L),inp:rec.inp.map(L)}:{k:uid('CB'),k0:null,cn:cnv(),day:dayv(),note:'',out:[],inp:[]};
if(rec)F.inp.forEach(function(l){l.m=true});
 ve();scrollTo(0,0)}
function recTable(e){var rows=function(L,w){return (L||[]).map(function(r){var neg=w==='inp'&&r[5]!=null&&r[5]<0;
  return '<tr><td><b>'+esc(it(r[0]).n)+'</b><small>'+(w==='inp'?'NVL thô':'Thành phẩm')+'</small></td><td>'+(r[4]==null?'–':V.show(r[0],r[4]))+'</td><td class="'+(w==='inp'?'neg':'pos')+'">'+(w==='inp'?'− ':'+ ')+V.show(r[0],r[1])+'</td><td class="'+(neg?'neg':'')+'">'+(r[5]==null?'–':V.show(r[0],r[5]))+'</td></tr>'}).join('')};
 return '<div class="tw" style="margin-top:8px"><table><tr><th>Hàng</th><th>Tồn trước</th><th>Xuất / Nhập</th><th>Còn lại / Tổng tồn</th></tr>'+rows(e.inp,'inp')+rows(e.out,'out')+'</table></div>'}
function vList(){var i=cnv(),Z=snap(),L=Z.cb.filter(function(e){return e.cn===i}).sort(function(a,b){return b.day.localeCompare(a.day)||String(b.at).localeCompare(String(a.at))});
 var h='<div class="nc-cd"><div class="nc-row"><div><b>Chế biến · '+esc(CN[i])+'</b><small>Chọn thành phẩm, NVL thô đã dùng và định lượng. Lưu xong có thể tạo luôn file nhập hàng.</small></div><div class="nc-ka"><button class="pri" data-nc="cbnew">+ Chế biến mới</button><button data-nc="cbxuat">Xuất sổ Excel</button></div></div>'+V.toggle()+'</div>';
 h+=vRec()+vSo(i);
 if(!L.length)return h+'<div class="nc-cd nc-mu">Chưa có phiếu chế biến nào cho cửa hàng này.</div>';
 return h+L.map(function(e){var lk=Z.pk.filter(function(d){return d.cb===e.k})[0];
  return '<div class="nc-cd" id="cb_'+e.k+'"'+(CBHL===e.k?' style="outline:3px solid var(--p)"':'')+'><div class="nc-row"><div><b>'+dmy(e.day)+' · '+e.out.map(function(r){return esc(it(r[0]).n)}).join(', ')+'</b><small>Thu được: '+e.out.map(function(r){return V.both(r[0],r[1])}).join('; ')+'</small><small>Định lượng dùng: '+dinhLuong(e)+'</small><small>'+e.inp.length+' NVL thô · '+esc(e.by||'?')+' lúc '+gio(e)+(e.note?' · '+esc(e.note):'')+'</small></div><span class="nc-pill '+(lk?'ok':'wn')+'">'+(lk?'Đã tạo nhập hàng':'Chưa tạo nhập hàng')+'</span></div>'+
  '<div class="nc-ka"><button data-nc="cbxem" data-k="'+e.k+'">'+(CBX[e.k]?'Ẩn sổ':'Xem sổ')+'</button><button data-nc="cbsua" data-k="'+e.k+'">Sửa</button><button data-nc="cbnhap" data-k="'+e.k+'">File nhập hàng</button><button class="del" data-nc="cbxoa" data-k="'+e.k+'">Xóa</button></div>'+(CBX[e.k]?recTable(e):'')+'</div>'}).join('')}
function unitOpts(c,sel){var s=V.info(c),a=s.le.concat(s.chan);if(!a.length)a=[{u:it(c).u,f:1}];
 return a.map(function(x){return '<option value="'+x.u+'"'+(x.u===sel?' selected':'')+'>'+esc(V.name(x.u))+(V.cls(x.u)==='chan'?' (chẵn)':' (lẻ)')+'</option>'}).join('')}
function lineHtml(w,j){var l=F[w][j],x=it(l.c);
 return '<div class="nc-ln" data-w="'+w+'" data-j="'+j+'"><div><b>'+esc(x.n)+'</b><small>'+esc(x.g)+' · đơn vị chuẩn '+esc(V.name(x.u))+'</small></div><button class="nc-x" data-nc="del" data-w="'+w+'" data-j="'+j+'" aria-label="Bỏ dòng">✕</button>'+
 '<div class="nc-q"><input inputmode="decimal" autocomplete="off" data-ncf="q" placeholder="'+(w==='out'?'số lượng đạt được':'số lượng dùng')+'" value="'+ps(l.q)+'" aria-label="Số lượng"><select data-ncf="u" aria-label="Đơn vị">'+unitOpts(l.c,l.u)+'</select></div>'+
 '<div class="nc-tt"><label>Tồn trước<input inputmode="decimal" autocomplete="off" data-ncf="tt" placeholder="tự tính"></label><div class="nc-res"></div></div>'+(w==='out'&&!F.std?recHint(l.c):'')+(w==='inp'&&l.auto&&!l.m?'<small style="grid-column:1/-1">Tự tính theo công thức chuẩn. Sửa số này chỉ áp dụng cho phiếu này.</small>':'')+(w==='inp'&&l.m&&!F.std?'<small class="warnx" style="grid-column:1/-1">Đã chỉnh tay cho lần này.</small>':'')+'</div>'}
function isAD2(){var m=window.TH_ME;return !m||m.role!=='nhanvien'}
function recHint(c){var r=snap().ct[c];return r?'<small style="grid-column:1/-1;color:#17692d">Có công thức chuẩn (cho '+V.num(r.oq)+' '+esc(V.name(r.ou))+'): '+r.inp.map(function(x){return esc(it(x[0]).n)}).join(', ')+'</small>':'<small class="warnx" style="grid-column:1/-1">Chưa có công thức chuẩn cho thành phẩm này.</small>'}
function applyRecipe(){if(F.std)return;var Z=snap(),need={};
 F.out.forEach(function(l){var r=Z.ct[l.c];if(!r||!(l.q>0))return;var k=l.q*V.f(l.c,l.u)/r.ob;r.inp.forEach(function(x){var n=need[x[0]]=need[x[0]]||{b:0,u:x[3]};n.b+=x[1]*k})});
 F.inp=F.inp.filter(function(l){return l.m||need[l.c]||!l.auto});
 Object.keys(need).forEach(function(c){var l=F.inp.filter(function(x){return x.c===c})[0],n=need[c];
  if(!l)F.inp.push({c:c,q:Math.round(n.b/V.f(c,n.u)*1e6)/1e6,u:n.u,ttb:null,auto:true});
  else if(!l.m){l.q=Math.round(n.b/V.f(c,l.u)*1e6)/1e6;l.auto=true}})}
function reF(w,j,t){var p=t?t.selectionStart:null;vCb();var n=document.querySelector('.nc-ln[data-w="'+w+'"][data-j="'+j+'"] [data-ncf="q"]');if(n){n.focus();if(p!=null)try{n.setSelectionRange(p,p)}catch(x){}}}
function stdOf(){var l=F.out[0];if(!l||!(l.q>0))return null;var inp=F.inp.filter(function(x){return x.q>0}).map(function(x){return [x.c,r4(x.q*V.f(x.c,x.u)),x.q,x.u]});
 return inp.length?{t:'cte',c:l.c,oq:l.q,ou:l.u,ob:r4(l.q*V.f(l.c,l.u)),inp:inp}:null}
function vRec(){var Z=snap(),ks=Object.keys(Z.ct).sort(function(a,b){return it(a).n.localeCompare(it(b).n,'vi')}),ad=isAD2();
 return '<details class="nc-cd"><summary style="cursor:pointer;font-weight:600">Công thức chuẩn ('+ks.length+')</summary><small>Nhập số lượng thành phẩm khi chế biến, NVL thô tự tính theo công thức. Sửa số trong một phiếu chỉ áp dụng cho phiếu đó, công thức chuẩn chỉ đổi khi bạn sửa ở đây.</small>'+
 (ad?'<div class="nc-ka"><button data-nc="rnew">+ Công thức mới</button></div>':'')+
 ks.map(function(c){var r=Z.ct[c];return '<div style="border-top:1px solid var(--ln);padding:6px 0"><b>'+esc(it(c).n)+'</b><small>Cho '+V.num(r.oq)+' '+esc(V.name(r.ou))+': '+r.inp.map(function(x){return esc(it(x[0]).n)+' '+V.num(x[2])+' '+esc(V.name(x[3]))}).join(' · ')+'</small>'+(ad?'<div class="nc-ka"><button data-nc="rsua" data-c="'+esc(c)+'">Sửa</button><button class="del" data-nc="rdel" data-c="'+esc(c)+'">Xóa</button></div>':'')+'</div>'}).join('')+'</details>'}
function vForm(){if(F.std)return '<div class="nc-cd"><h3>Công thức chuẩn</h3><small>Chọn 1 thành phẩm, nhập số lượng chuẩn và NVL thô dùng cho số lượng đó. Lưu xong, mọi lần chế biến sau tự tính theo tỉ lệ này.</small>'+V.toggle()+'</div>'+['out','inp'].map(function(w){return '<div class="nc-cd"><h3>'+(w==='out'?'1. Thành phẩm và số lượng chuẩn':'2. NVL thô dùng cho số lượng đó')+'</h3><div>'+F[w].map(function(_,j){return lineHtml(w,j)}).join('')+'</div><button data-nc="add" data-w="'+w+'">+ Chọn '+(w==='out'?'thành phẩm':'nguyên vật liệu thô')+'</button></div>'}).join('')+'<div class="nc-bar"><button data-nc="cbhuy">Hủy</button><button class="pri" data-nc="rstd">Lưu công thức chuẩn</button></div>';
 var sec=function(w,t){return '<div class="nc-cd"><h3>'+t+'</h3><div>'+F[w].map(function(_,j){return lineHtml(w,j)}).join('')+'</div><button data-nc="add" data-w="'+w+'">+ Chọn '+(w==='out'?'thành phẩm':'nguyên vật liệu thô')+'</button></div>'};
 return '<div class="nc-cd"><h3>'+(F.k0?'Sửa phiếu':'Phiếu')+' chế biến · '+esc(CN[F.cn])+'</h3><div class="nc-g2"><label>Ngày<input type="date" id="nc-day" value="'+F.day+'"></label><label>Ghi chú<input id="nc-note" value="'+esc(F.note)+'" placeholder="Không bắt buộc"></label></div>'+V.toggle()+'</div>'+
 sec('out','1. Thành phẩm chế biến (số lượng đạt được)')+sec('inp','2. Nguyên vật liệu thô dùng để chế biến (định lượng)')+
 '<div class="nc-cd"><b>Công thức chuẩn</b><small>NVL thô tự tính khi nhập số lượng thành phẩm. Sửa số ở trên chỉ áp dụng cho phiếu này.</small><div class="nc-ka"><button data-nc="rcalc">Tính lại theo công thức chuẩn</button>'+(isAD2()?'<button data-nc="rsave">Lưu làm công thức chuẩn</button>':'')+'</div></div>'+
 '<div class="nc-bar"><button data-nc="cbhuy">Hủy</button><button class="pri" data-nc="cbluu">Lưu chế biến</button></div>'}
function calc(w,j,Z){var l=F[w][j],f=V.f(l.c,l.u),qb=(l.q||0)*f,est=tonUoc(Z||snap(),F.cn,l.c,F.day,F.k0),tt=l.ttb!=null?l.ttb:(est?est.v:null);
 return {f:f,qb:qb,est:est,tt:tt,after:tt==null?null:(w==='inp'?tt-qb:tt+qb)}}
function paint(w,j,Z){var el=document.querySelector('.nc-ln[data-w="'+w+'"][data-j="'+j+'"]');if(!el)return;var l=F[w][j],r=calc(w,j,Z),ti=el.querySelector('[data-ncf="tt"]');
 if(document.activeElement!==ti)ti.value=r.tt==null?'':ps(r4(r.tt/r.f));
 el.querySelector('.nc-res').innerHTML=(r.est?'<small>Tồn ước tính từ '+(r.est.l==='kk'?'kiểm cuối ngày ':'tồn đầu kỳ ')+dmy(r.est.bd)+(l.ttb!=null?' (đang dùng số bạn nhập)':'')+'</small>':'<small class="warnx">Chưa có tồn đầu kỳ hoặc kiểm kho của mã này, hãy nhập tồn trước</small>')+
  (r.after==null?'':'<span class="'+(r.after<0?'neg':'')+'">'+(w==='inp'?'Còn lại: ':'Tổng tồn: ')+V.both(l.c,r.after)+(r.after<0?' · ÂM KHO':'')+'</span>')}
function recalcAll(){var Z=snap();['out','inp'].forEach(function(w){F[w].forEach(function(_,j){paint(w,j,Z)})})}
function vCb(){var h;try{h=F?vForm():vList()}catch(x){h='<div class="nc-cd">Lỗi hiển thị: '+esc(x.message)+'</div>';console.error(x)}
 g('m').innerHTML='<div class="nc">'+h+'</div>';if(F)recalcAll();
 if(CBHL&&!F){var el=g('cb_'+CBHL);if(el)el.scrollIntoView({block:'center'})}}
function picker(w){var q='',gs='',all=Object.keys(CAT).map(function(c){return CAT[c]}).filter(function(x){return x.k==='NVL'&&!x.off}).sort(function(a,b){return a.g.localeCompare(b.g,'vi')||a.n.localeCompare(b.n,'vi')}),grs=[];
 all.forEach(function(x){if(grs.indexOf(x.g)<0)grs.push(x.g)});
 var d=dlgx('<div class="hd"><b>'+(w==='out'?'Chọn thành phẩm chế biến':'Chọn NVL thô dùng để chế biến')+'</b><button data-x="1" aria-label="Đóng">✕</button></div><input type="search" class="sq" placeholder="Tìm tên hàng (gõ không dấu cũng được)" autocomplete="off"><div class="ch"></div><div class="lx"></div>');
 function draw(){d.querySelector('.ch').innerHTML=['']
  .concat(grs).map(function(x){return '<button data-g="'+esc(x)+'" class="'+(gs===x?'on':'')+'">'+esc(x||'Tất cả')+'</button>'}).join('');
  var L=all.filter(function(x){return(!gs||x.g===gs)&&(!q||nz(x.n+' '+x.c).indexOf(q)>=0)});
  d.querySelector('.lx').innerHTML=L.map(function(x){return '<button data-c="'+esc(x.c)+'"><b>'+esc(x.n)+'</b><small>'+esc(x.g)+' · '+esc(V.name(x.u))+'</small></button>'}).join('')||'<p class="nc-mu">Không có hàng nào khớp.</p>'}
 draw();
 d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.x){d.close();return}if(b.dataset.g!=null){gs=b.dataset.g;draw();return}if(b.dataset.c){addLine(w,b.dataset.c);d.close()}});
 d.querySelector('.sq').addEventListener('input',function(e){q=nz(e.target.value);draw()})}
function addLine(w,c){if(F.std&&w==='out')F.out=[];if(F[w].some(function(l){return l.c===c}))return;F[w].push({c:c,q:null,u:V.pick(c,V.mode()).u,ttb:null});vCb();
 var n=document.querySelector('.nc-ln[data-w="'+w+'"][data-j="'+(F[w].length-1)+'"] [data-ncf="q"]');if(n)n.focus()}
function luuCb(){var Z=snap(),mk=function(w){return F[w].map(function(l,j){return {l:l,j:j}}).filter(function(x){return x.l.q>0}).map(function(x){var r=calc(w,x.j,Z);
  return [x.l.c,r4(x.l.q*r.f),x.l.q,x.l.u,r.tt==null?null:r4(r.tt),r.after==null?null:r4(r.after)]})};
 var out=mk('out'),inp=mk('inp');
 if(!out.length||!inp.length)return bao('Cần ít nhất 1 thành phẩm và 1 NVL thô, mỗi dòng phải có số lượng.');
 var am=inp.filter(function(r){return r[5]!=null&&r[5]<0});
 var go=function(){var e={t:'cbk',k:F.k,cn:F.cn,day:F.day,note:F.note,out:out,inp:inp,op:F.k0?'sua':'moi'};
  post(e,function(){F=null;ve();hoi('Đã lưu chế biến. Tạo phiếu Nhập hàng cho '+out.length+' thành phẩm và tải file Excel nhập mua để cập nhật vào phần mềm bán hàng cho khớp số?',null,function(){taoNhap(e)})})};
 if(am.length)hoi(am.length+' NVL thô bị âm kho sau khi trừ ('+am.slice(0,3).map(function(r){return it(r[0]).n}).join(', ')+'). Có thể chưa nhập tồn đầu kỳ. Vẫn lưu?',null,go);else go()}
function xlsNhap(rec){loadX(function(){var H=['Mã hàng hóa (*)','Tên hàng hoá','Mã đơn vị tính (*)','Tên đơn vị tính','Số lượng (*)','Đơn giá','Giảm giá (%)','Tiền giảm giá','Vat','Tiền vat','Ghi chú','Tổng'],
 A=[H,['item_id','item_name','unit_id','unit_name','quantity','price','discount','discount_amount','vat','amount_vat','note','sub_total']].concat(rec.out.map(function(r){var x=it(r[0]),z=window.KKX?window.KKX.xrow(r,window.KKX.gia(r[0])||0,r[2]!=null&&r[3]?r[2]*V.f(r[0],r[3]):null):{u:x.u,q:r[1],g:0};return [r[0],x.n,z.u,V.name(z.u),z.q,z.g||0,'','','','','','']})),
 mau=[H,['SP001','Sản phẩm 1','DVT001','Đơn vị tính 1',1,10000,10,1000,10,null,'Ghi chú',null]],wb=XLSX.utils.book_new(),w1=XLSX.utils.aoa_to_sheet(A);
 w1['!cols']=A[0].map(function(){return {wch:22}});XLSX.utils.book_append_sheet(wb,w1,'Dữ liệu dùng để import');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(mau),'Dữ liệu mẫu');
 window.thWriteXlsx(wb,'NHAP_MUA_HANG_'+KHO[rec.cn].ma+'_'+ymd(rec.day)+'_CHE_BIEN.xlsx')})}
function mkNhap(rec,cb){var Z=snap(),ex=Z.pk.filter(function(d){return d.cb===rec.k})[0],
 e={t:'pk',k:ex?ex.k:uid('PK'),loai:'nhap',cn:rec.cn,day:rec.day,note:'Chế biến '+dmy(rec.day),cb:rec.k,cs:[],op:ex?'sua':'moi',chg:[],rows:rec.out.map(function(r){return [r[0],r[1],r[1],null,null,null]})};
 post(e,cb)}
function taoNhap(rec){mkNhap(rec,function(){xlsNhap(rec);tab='kt';ve();setTimeout(function(){var b=document.querySelector('[data-kk="sub"][data-k="nhap"]');if(b)b.click()},80)})}
/* ---- sổ định lượng + file nhập mua hàng theo khoảng ngày ---- */
var CBR=null,CBHL=null;
function rng(){if(!CBR){var d=dayv();CBR={a:d.slice(0,8)+'01',b:d}}return CBR}
function inRange(i){var r=rng();return snap().cb.filter(function(e){return e.cn===i&&e.day>=r.a&&e.day<=r.b}).sort(function(a,b){return a.day.localeCompare(b.day)||String(a.at).localeCompare(String(b.at))})}
function tongCb(L){var o={},p={};L.forEach(function(e){(e.out||[]).forEach(function(r){o[r[0]]=r4((o[r[0]]||0)+r[1])});(e.inp||[]).forEach(function(r){p[r[0]]=r4((p[r[0]]||0)+r[1])})});return {o:o,p:p}}
function dinhLuong(e){var a=(e.inp||[]).map(function(r){return esc(it(r[0]).n)+' '+(r[2]!=null&&r[3]?V.num(r[2])+' '+esc(V.name(r[3])):V.show(r[0],r[1]))}).join(' · ');
 if(e.out&&e.out.length===1&&e.out[0][2]>0&&e.out[0][3]){var q=e.out[0][2];a+='<small>Định mức cho 1 '+esc(V.name(e.out[0][3]))+' '+esc(it(e.out[0][0]).n)+': '+(e.inp||[]).map(function(r){return esc(it(r[0]).n)+' '+V.num(r4(r[1]/q))+' '+esc(V.name(it(r[0]).u))}).join(' · ')+'</small>'}
 return a}
function bangTong(M){var ks=Object.keys(M).sort(function(a,b){return it(a).n.localeCompare(it(b).n,'vi')});
 return ks.length?'<div class="tw"><table><tr><th>Hàng</th><th>Tổng</th></tr>'+ks.map(function(c){return '<tr><td style="text-align:left"><b>'+esc(it(c).n)+'</b></td><td>'+V.both(c,M[c])+'</td></tr>'}).join('')+'</table></div>':'<p class="nc-mu">Không có.</p>'}
function vSo(i){var r=rng(),L=inRange(i),T=tongCb(L),Z=snap(),chua=L.filter(function(e){return !Z.pk.some(function(d){return d.cb===e.k})}).length;
 return '<div class="nc-cd"><b>Sổ định lượng · xuất file nhập mua hàng</b><small>Mỗi lần chế biến được lưu vào nhật ký kho (NVL thô đã dùng, định lượng, thành phẩm thu được). Tab Kiểm kho và Cân kho dùng số này để trừ hàng đã xuất chế biến khi đối chiếu tồn.</small>'+
 '<div class="nc-g2 nc-gt"><label>Từ ngày<input type="date" id="cbr-a" value="'+r.a+'"></label><label>Đến ngày<input type="date" id="cbr-b" value="'+r.b+'"></label></div>'+
 '<p style="margin:8px 0 0"><b>'+L.length+' phiếu chế biến</b> · '+(chua?'<span class="warnx">'+chua+' phiếu chưa tạo nhập hàng</span>':'đã tạo nhập hàng đủ')+'</p>'+
 '<details style="margin-top:6px"><summary>Thành phẩm thu được (cần nhập vào phần mềm bán hàng)</summary>'+bangTong(T.o)+'</details>'+
 '<details style="margin-top:6px"><summary>NVL thô đã dùng (định lượng)</summary>'+bangTong(T.p)+'</details>'+
 '<div class="nc-ka"><button class="pri" data-nc="cbnhapall"'+(L.length?'':' disabled')+'>Tải file Excel nhập mua hàng ('+L.length+' phiếu)</button><button data-nc="cbxuat">Tải Excel nhật ký chế biến</button></div></div>'}
function nhapRange(){var i=cnv(),L=inRange(i);if(!L.length)return bao('Không có phiếu chế biến trong khoảng ngày này.');
 var Z=snap(),miss=L.filter(function(e){return !Z.pk.some(function(d){return d.cb===e.k})}),T=tongCb(L),
 rec={cn:i,day:rng().b,out:Object.keys(T.o).map(function(c){return [c,T.o[c],null,null,null,null]})};
 (function nx(){var e=miss.shift();if(!e){xlsNhap(rec);return ve()}mkNhap(e,nx)})()}
function buildSo(cs,rg){var Z=snap(),mon=dayv().slice(0,7),L=Z.cb.filter(function(e){return(cs==='all'||e.cn===+cs)&&(rg==='a'||e.day.slice(0,7)===mon)}).sort(function(a,b){return a.day.localeCompare(b.day)||String(a.at).localeCompare(String(b.at))});
 var A=[['Ngày','Cửa hàng','Mã phiếu','Loại','Mã hàng','Tên hàng','Số lượng (đơn vị nhập)','Đơn vị nhập','Quy đổi (đơn vị chuẩn)','Đơn vị chuẩn','Tồn trước','Xuất (dùng)','Nhập (thu được)','Còn lại / Tổng tồn','Ghi chú','Người lưu','Lúc lưu']],tot={};
 L.forEach(function(e){[['inp','NVL thô'],['out','Thành phẩm']].forEach(function(p){(e[p[0]]||[]).forEach(function(r){var x=it(r[0]);
  A.push([dmy(e.day),KHO[e.cn].ten,e.k,p[1],r[0],x.n,r[2],V.name(r[3]),r[1],V.name(x.u),r[4],p[0]==='inp'?r[1]:'',p[0]==='out'?r[1]:'',r[5],e.note||'',e.by||'',gio(e)]);
  var k=e.cn+'|'+r[0]+'|'+p[0];tot[k]=r4((tot[k]||0)+r[1])})})});
 var B=[['Cửa hàng','Mã hàng','Tên hàng','Loại','Tổng (đơn vị chuẩn)','Đơn vị chuẩn','Quy đổi chẵn / lẻ']];
 Object.keys(tot).sort().forEach(function(k){var a=k.split('|'),x=it(a[1]);B.push([KHO[+a[0]].ten,a[1],x.n,a[2]==='inp'?'Đã dùng':'Thu được',tot[k],V.name(x.u),V.both(a[1],tot[k])])});
 var C=[['Ngày','Cửa hàng','Mã phiếu','Thành phẩm','Số lượng thành phẩm','Đơn vị','NVL thô','Định lượng NVL (đơn vị nhập)','Đơn vị nhập','Định lượng (đơn vị chuẩn)','Định mức cho 1 đơn vị thành phẩm (đơn vị chuẩn)']];
 L.forEach(function(e){var o=e.out&&e.out.length===1&&e.out[0][2]>0?e.out[0]:null;(e.inp||[]).forEach(function(r){C.push([dmy(e.day),KHO[e.cn].ten,e.k,(e.out||[]).map(function(x){return it(x[0]).n}).join(', '),o?o[2]:'',o?V.name(o[3]):'',it(r[0]).n,r[2]!=null?r[2]:r[1],r[3]?V.name(r[3]):V.name(it(r[0]).u),r[1],o?r4(r[1]/o[2]):''])})});
 return {A:A,B:B,C:C,n:L.length}}
function xuatSo(){var d=dlgx('<div class="hd"><b>Xuất sổ chế biến</b><button data-x="1">✕</button></div><div class="nc-g2">'+ctrlSel('nx1','Cửa hàng',[['all','Cả 2 cửa hàng']].concat(KHO.map(function(k){return [k.cn,k.ten]})),cnv())+ctrlSel('nx2','Phạm vi',[['m','Tháng '+dayv().slice(5,7)+'/'+dayv().slice(0,4)],['a','Tất cả']],'m')+'</div><p class="nc-mu" id="nx3"></p><div class="nc-ft"><button class="pri" data-go="1">Tải file Excel</button></div>');
 function info(){var x=buildSo(d.querySelector('#nx1').value,d.querySelector('#nx2').value);d.querySelector('#nx3').textContent=x.n+' phiếu chế biến'+(x.n?'':' (chưa có dữ liệu: sẽ tải file mẫu trống)')}
 d.addEventListener('change',info);info();
 d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.x)return d.close();if(!b.dataset.go)return;
  var cs=d.querySelector('#nx1').value,rg=d.querySelector('#nx2').value,x=buildSo(cs,rg);
  loadX(function(){var wb=XLSX.utils.book_new(),w1=XLSX.utils.aoa_to_sheet(x.A),w2=XLSX.utils.aoa_to_sheet(x.B);
   w1['!cols']=x.A[0].map(function(h,j){return {wch:j===5?32:14}});w2['!cols']=x.B[0].map(function(h,j){return {wch:j===2?32:16}});
   XLSX.utils.book_append_sheet(wb,w1,'Sổ chế biến');XLSX.utils.book_append_sheet(wb,w2,'Tổng hợp');var w3=XLSX.utils.aoa_to_sheet(x.C);w3['!cols']=x.C[0].map(function(h,j){return {wch:j===3||j===6?30:16}});XLSX.utils.book_append_sheet(wb,w3,'Định lượng');
   window.thWriteXlsx(wb,'SO_CHE_BIEN_'+(rg==='a'?'TAT_CA':dayv().slice(0,7).replace('-',''))+'.xlsx');d.close()})})}
window.NCX.xuatSo=xuatSo;
window.NCX.goCb=function(k,cnx,day){CBHL=k;F=null;if(cnx!=null&&g('cn'))g('cn').value=cnx;if(day){var r=rng();if(day<r.a)r.a=day;if(day>r.b)r.b=day}tab='cb';ve()};
window.NCX.cbIn=function(cnx,a,b){return snap().cb.filter(function(e){return e.cn===cnx&&e.day>=a&&e.day<=b})};
/* ---------- 3. Thống kê xuất bán theo ngày + đặt hàng ngày mai ---------- */
var TK={days:7,cover:1,buf:0,src:'auto',all:false};
function pmode(P){var pm='auto';try{pm=localStorage.getItem('kk_pm')||'auto'}catch(x){}if(pm!=='auto')return pm;var v=Object.keys(P).map(function(c){return P[c]}),dg=v.filter(function(x){return x>0}).length;return dg<=v.length*0.1?'xb':'tk'}
function stat(Z,i){var to=dayv(),from=addDay(to,-(TK.days-1)),days=[],d0=from;while(d0<=to){days.push(d0);d0=addDay(d0,1)}
 var P={},B={},K={},Pd={},Bd={},Kd={},A=window.S;
 days.forEach(function(d){var p=Z.pos[i+'|'+d];if(!p)return;var m={};p.rows.forEach(function(r){m[r[0]]=r[1]});if(pmode(m)!=='xb')return;Pd[d]=1;Object.keys(m).forEach(function(c){if(m[c]<0)(P[c]=P[c]||{})[d]=r4(-m[c])})});
 if(A&&A.log)A.log.forEach(function(e){if(e.t!=='ban'||e.cn!==i||e.day<from||e.day>to)return;Bd[e.day]=1;
  e.lines.forEach(function(l){((A.ct[l[0]]||{}).nvl||[]).forEach(function(n){var x=(A.items[n[0]]?base(n[0],n[1],n[2]):V.toBase(n[0],n[1],n[2]))*l[1],m=B[n[0]]=B[n[0]]||{};m[e.day]=r4((m[e.day]||0)+x)})})});
 var pts={};Z.pk.forEach(function(d){if(d.cn!==i||(d.loai!=='tdk'&&d.loai!=='kk'))return;d.rows.forEach(function(r){(pts[r[0]]=pts[r[0]]||[]).push({end:d.loai==='kk'?d.day:addDay(d.day,-1),v:r[1],l:d.loai,ky:key(d,d.loai)})})});
 Object.keys(pts).forEach(function(c){var a=pts[c].sort(function(x,y){return x.end.localeCompare(y.end)||x.ky.localeCompare(y.ky)});
  for(var j=1;j<a.length;j++){var A0=a[j-1],B0=a[j];if(B0.l!=='kk')continue;var n=Math.round((new Date(B0.end)-new Date(A0.end))/864e5);if(n<1)continue;
   var u=A0.v+flow(Z,i,c,A0.end,B0.end)-B0.v;
   for(var k=1;k<=n;k++){var dy=addDay(A0.end,k);if(dy<from||dy>to)continue;Kd[dy]=1;if(u>0)(K[c]=K[c]||{})[dy]=r4(u/n)}}});
 var src={},act=[];days.forEach(function(d){var s=null;
  if(TK.src==='auto')s=Pd[d]?'pos':Bd[d]?'ban':Kd[d]?'kk':null;else s=({pos:Pd,ban:Bd,kk:Kd}[TK.src][d])?TK.src:null;if(s){src[d]=s;act.push(d)}});
 var MP={pos:P,ban:B,kk:K},use={};
 Object.keys(MP).forEach(function(s){Object.keys(MP[s]).forEach(function(c){Object.keys(MP[s][c]).forEach(function(d){if(src[d]===s)(use[c]=use[c]||{})[d]=MP[s][c][d]})})});
 var rows=Object.keys(use).map(function(c){var tot=0;Object.keys(use[c]).forEach(function(d){tot+=use[c][d]});tot=r4(tot);
  var avg=act.length?tot/act.length:0,need=avg*TK.cover*(1+TK.buf/100),t=tonUoc(Z,i,c,to),ton=t?t.v:null,od=Math.max(0,need-(ton||0)),ch=V.pick(c,'chan'),le=V.pick(c,'le'),txt='',ob=0;
  if(od>1e-6){if(ch.u!==le.u&&ch.f>le.f){var pk=Math.ceil(od/ch.f-1e-9);ob=pk*ch.f;txt=V.num(pk)+' '+V.name(ch.u)}else{var q2=Math.ceil(od-1e-9);ob=q2*le.f;txt=V.num(q2)+' '+V.name(le.u)}}
  return {c:c,n:it(c).n,g:it(c).g,use:use[c],tot:tot,avg:avg,need:need,ton:ton,od:od,ob:ob,txt:txt}}).sort(function(a,b){return a.g.localeCompare(b.g,'vi')||a.n.localeCompare(b.n,'vi')});
 return {days:days,act:act,src:src,rows:rows}}
function zaloText(Z,shops){var t='ĐẶT HÀNG - TÁCH HOA\nNgày giao: '+dmy(addDay(dayv(),1))+'\n';
 shops.forEach(function(i){var L=stat(Z,i).rows.filter(function(r){return r.txt});t+='\n■ '+CN[i]+' ('+L.length+' mặt hàng)\n';var gr='';
  L.forEach(function(r){if(r.g!==gr){gr=r.g;t+='['+gr+']\n'}t+='- '+r.n+': '+r.txt+'\n'});if(!L.length)t+='(đủ hàng, không cần đặt thêm)\n'});
 return t+'\nCảm ơn!'}
var SRC={pos:'POS',ban:'Bán',kk:'Kiểm'};
function vTkd(){var Z=snap(),shops=TK.all?[0,1]:[cnv()],to=dayv(),
 h='<div class="nc-cd"><b>Xuất bán theo ngày & dự kiến đặt hàng ngày mai ('+dmy(addDay(to,1))+')</b><small>Xuất bán của NVL lấy theo thứ tự: báo cáo POS, phiếu Bán nhân công thức, rồi chênh lệch kiểm kho. Tồn hiện tại là số ước tính (chưa trừ hàng bán sau lần kiểm gần nhất).</small>'+
 '<div class="nc-g2 nc-gt">'+ctrlSel('tk-d','Thống kê',[[3,'3 ngày'],[7,'7 ngày'],[14,'14 ngày']],TK.days)+ctrlSel('tk-s','Nguồn số liệu',[['auto','Tự chọn'],['pos','Báo cáo POS'],['ban','Phiếu Bán x công thức'],['kk','Chênh lệch kiểm kho']],TK.src)+ctrlSel('tk-c','Đặt đủ cho',[[1,'1 ngày'],[2,'2 ngày'],[3,'3 ngày']],TK.cover)+ctrlSel('tk-b','Dự phòng thêm',[[0,'0%'],[10,'10%'],[20,'20%'],[30,'30%']],TK.buf)+'</div>'+
 '<label class="nc-ck"><input type="checkbox" id="tk-a"'+(TK.all?' checked':'')+'> Cả 2 cửa hàng</label>'+V.toggle()+'</div>';
 shops.forEach(function(i){var st=stat(Z,i);
  h+='<div class="nc-cd"><h3>Xuất bán NVL theo ngày · '+esc(CN[i])+'</h3>';
  if(!st.act.length)h+='<p class="nc-mu">Chưa có số liệu xuất bán trong '+TK.days+' ngày này. Hãy nạp báo cáo POS (Kiểm tồn › Đối soát), nhập phiếu Bán, hoặc kiểm kho cuối ngày.</p>';
  else{var gr='';h+='<div class="tw"><table><tr><th>Hàng</th>'+st.days.map(function(d){return '<th>'+dmy(d).slice(0,5)+(st.src[d]?'<small>'+SRC[st.src[d]]+'</small>':'<small>–</small>')+'</th>'}).join('')+'<th>Tổng</th><th>TB/ngày</th></tr>'+
   st.rows.map(function(r){var s='';if(r.g!==gr){gr=r.g;s='<tr class="nc-gr"><td colspan="'+(st.days.length+3)+'">'+esc(gr)+'</td></tr>'}
    return s+'<tr><td>'+esc(r.n)+'</td>'+st.days.map(function(d){return '<td>'+(r.use[d]?V.show(r.c,r.use[d]):'–')+'</td>'}).join('')+'<td><b>'+V.show(r.c,r.tot)+'</b></td><td>'+V.show(r.c,r.avg)+'</td></tr>'}).join('')+'</table></div>'}
  h+='</div>';
  var od=st.rows.filter(function(r){return r.txt});
  h+='<div class="nc-cd"><h3>Dự kiến đặt thêm · '+esc(CN[i])+'</h3>'+(od.length?'<div class="tw"><table><tr><th>Hàng</th><th>Tồn ước tính</th><th>Cần cho '+TK.cover+' ngày</th><th>Nên đặt</th></tr>'+od.map(function(r){return '<tr><td>'+esc(r.n)+'</td><td>'+(r.ton==null?'<span class="warnx">chưa có</span>':V.show(r.c,r.ton))+'</td><td>'+V.show(r.c,r.need)+'</td><td><b>'+esc(r.txt)+'</b><small>≈ '+V.both(r.c,r.ob)+'</small></td></tr>'}).join('')+'</table></div>':'<p class="nc-mu">'+(st.act.length?'Đủ hàng, chưa cần đặt thêm.':'Chưa đủ số liệu để dự kiến.')+'</p>')+'</div>'});
 h+='<div class="nc-cd"><h3>Văn bản dán Zalo</h3><textarea id="nc-zl" rows="12">'+esc(zaloText(Z,shops))+'</textarea><div class="nc-ka"><button class="pri" data-nc="tkcopy">Sao chép để dán Zalo</button>'+(navigator.share?'<button data-nc="tkshare">Chia sẻ</button>':'')+'</div><small>Có thể sửa trực tiếp nội dung trước khi sao chép.</small></div>';
 g('m').innerHTML='<div class="nc">'+h+'</div>'}
/* ---------- 4. Trang chỉnh đơn vị chẵn / lẻ ---------- */
function vDvu(){var all=Object.keys(CAT).map(function(c){return CAT[c]}).filter(function(x){return !x.off}).sort(function(a,b){return a.g.localeCompare(b.g,'vi')||a.n.localeCompare(b.n,'vi')}),
 h='<div class="nc-cd"><b>Đơn vị chẵn / lẻ</b><small>Lẻ: ml, gram, cái, ống, trái, miếng, viên, cục, tấm... Chẵn: hộp, bịch, chai, kg, lít, cây, bình, thùng, lon... Chọn đơn vị ưu tiên cho từng mã, lưu chung cho mọi máy.</small>'+V.toggle()+'<input type="search" id="nc-dq" placeholder="Tìm tên hàng" autocomplete="off" style="width:100%;margin-top:8px"></div>';
 return h+all.map(function(x){var s=V.info(x.c),le=s.le[0],ch=s.chan[0],ok=s.le.length&&s.chan.length;
  var sel=function(w,L){return '<select data-ncdv="'+w+'" data-c="'+esc(x.c)+'"'+(L.length>1?'':' disabled')+'>'+(L.length?L.map(function(y){return '<option value="'+y.u+'">'+esc(V.name(y.u))+'</option>'}).join(''):'<option>–</option>')+'</select>'};
  return '<div class="nc-cd nc-dr" data-s="'+esc(nz(x.n+' '+x.c))+'"><b>'+esc(x.n)+'</b><small>'+esc(x.g)+' · đơn vị chuẩn phần mềm: '+esc(V.name(x.u))+(ok&&ch.f!==le.f?' · 1 '+esc(V.name(ch.u))+' = '+V.num(ch.f/le.f)+' '+esc(V.name(le.u)):'')+(ok?'':' · <span class="warnx">chưa có quy đổi chẵn/lẻ</span>')+'</small><div class="nc-g2"><label>Lẻ'+sel('le',s.le)+'</label><label>Chẵn'+sel('chan',s.chan)+'</label></div></div>'}).join('')}
/* ---------- sự kiện ---------- */
document.addEventListener('click',function(e){var s0=e.target.closest('.ncs .bk');if(s0)return shut();
 var b=e.target.closest('[data-nc],[data-grp],[data-dvm]');if(!b)return;var d=b.dataset;
 if(d.grp){return openSheet(d.grp)}
 if(d.dvm){V.set(d.dvm);dvc={};return ve()}
 switch(d.nc){
  case 'shut':shut();break;
  case 'ketca':location.href='ketca.html';break;
  case 'sp':shut();if(window.SP)window.SP.mo();break;
  case 'out':shut();hoi('Đăng xuất khỏi máy này?',null,function(){dangNhap()});break;
  case 'cbnew':openF(null);break;
  case 'cbxuat':xuatSo();break;
  case 'cbnhapall':nhapRange();break;
  case 'rnew':F={k:uid('CT'),k0:null,std:true,cn:cnv(),day:dayv(),note:'',out:[],inp:[]};ve();scrollTo(0,0);break;
  case 'rsua':var rc=snap().ct[d.c];if(!rc)break;F={k:uid('CT'),k0:null,std:true,cn:cnv(),day:dayv(),note:'',out:[{c:rc.c,q:rc.oq,u:rc.ou,ttb:null}],inp:rc.inp.map(function(x){return {c:x[0],q:x[2],u:x[3],ttb:null,m:true}})};ve();scrollTo(0,0);break;
  case 'rdel':var rd=d.c;hoi('Xóa công thức chuẩn của '+it(rd).n+'? Các phiếu chế biến đã lưu không bị ảnh hưởng.',null,function(){post({t:'xcte',c:rd},function(){ve()})});break;
  case 'rstd':var sd=stdOf();if(!sd)return bao('Chọn thành phẩm có số lượng, và ít nhất 1 NVL thô có số lượng.');
   hoi('Lưu công thức chuẩn của '+it(sd.c).n+'? Các lần chế biến sau sẽ tính theo công thức này.',null,function(){post(sd,function(){F=null;ve()})});break;
  case 'rsave':if(F.out.length!==1)return bao('Công thức chuẩn chỉ lưu được khi phiếu có đúng 1 thành phẩm.');var s2=stdOf();if(!s2)return bao('Nhập số lượng thành phẩm và NVL thô trước khi lưu công thức.');
   hoi('Cập nhật công thức chuẩn của '+it(s2.c).n+' theo số đang nhập? Các lần chế biến sau sẽ tính theo công thức mới.',null,function(){post(s2,function(){vCb()})});break;
  case 'rcalc':F.inp.forEach(function(l){l.m=false});applyRecipe();vCb();break;
  case 'cbhuy':hoi('Bỏ phiếu chế biến đang nhập, không lưu?',null,function(){F=null;ve()});break;
  case 'cbluu':luuCb();break;
  case 'add':picker(d.w);break;
  case 'del':F[d.w].splice(+d.j,1);vCb();break;
  case 'cbxem':CBX[d.k]=!CBX[d.k];vCb();break;
  case 'cbsua':var r1=snap().cb.filter(function(x){return x.k===d.k})[0];if(r1)openF(r1);break;
  case 'cbnhap':var r2=snap().cb.filter(function(x){return x.k===d.k})[0];if(r2)taoNhap(r2);break;
  case 'cbxoa':var Z=snap(),r3=Z.cb.filter(function(x){return x.k===d.k})[0];if(!r3)break;
   hoi('Xóa phiếu chế biến ngày '+dmy(r3.day)+'? Phiếu nhập hàng đã tạo từ phiếu này cũng bị xóa.',null,function(){
    post({t:'xcbk',k:r3.k,cn:r3.cn,day:r3.day},function(){var lk=snap().pk.filter(function(x){return x.cb===r3.k})[0];
     if(lk)post({t:'xpk',k:lk.k,loai:'nhap',cn:lk.cn,day:lk.day,n:lk.rows.length},function(){ve()});else ve()})});break;
  case 'tkcopy':copyText(g('nc-zl').value,function(ok){b.textContent=ok?'Đã sao chép, mở Zalo và dán':'Máy không cho chép, hãy giữ vào ô văn bản để chép tay'});break;
  case 'tkshare':navigator.share({text:g('nc-zl').value}).catch(function(){});break}});
document.addEventListener('input',function(e){var t=e.target;
 if(t.id==='nc-note'&&F){F.note=t.value;return}
 if(t.id==='nc-dq'){var q=nz(t.value);document.querySelectorAll('.nc-dr').forEach(function(r){r.hidden=q&&r.dataset.s.indexOf(q)<0});return}
 var f=t.dataset&&t.dataset.ncf;if(!f||!F||f==='u')return;
 var ln=t.closest('.nc-ln'),w=ln.dataset.w,j=+ln.dataset.j,l=F[w][j],v=pn(t.value);
 if(f==='q'){l.q=(v==null||isNaN(v))?null:v;t.classList.toggle('bad',isNaN(v));if(w==='out'&&!F.std){applyRecipe();return reF(w,j,t)}if(w==='inp')l.m=true}
 else if(f==='tt'){if(t.value.trim()==='')l.ttb=null;else if(!isNaN(v))l.ttb=r4(v*V.f(l.c,l.u))}
 paint(w,j)});
document.addEventListener('change',function(e){var t=e.target,d=t.dataset||{};
 if(d.ncf==='u'&&F){var ln=t.closest('.nc-ln'),w=ln.dataset.w,j=+ln.dataset.j;F[w][j].u=t.value;if(w==='out'&&!F.std){applyRecipe();return reF(w,j)}paint(w,j);return}
 if(t.id==='nc-day'&&F){F.day=t.value;recalcAll();return}
 if(t.id==='cbr-a'||t.id==='cbr-b'){var rr=rng();if(t.value)rr[t.id==='cbr-a'?'a':'b']=t.value;vCb();return}
 if(d.ncdv){var row=t.closest('.nc-dr'),sl=row.querySelectorAll('select[data-ncdv]'),y=window.scrollY;
  post({t:'dvo',c:d.c,le:sl[0].value,chan:sl[1].value},function(){ve();scrollTo(0,y)});return}
 if(tab!=='tkd')return;
 if(t.id==='tk-d')TK.days=+t.value;else if(t.id==='tk-s')TK.src=t.value;else if(t.id==='tk-c')TK.cover=+t.value;else if(t.id==='tk-b')TK.buf=+t.value;else if(t.id==='tk-a')TK.all=t.checked;else return;
 ve()});
/* ---------- gắn vào trang ---------- */
var dvn0=window.dvn;
window.dvn=function(c){if(dvc[c])return dvc[c];if(tab!=='kho'&&tab!=='ck')return dvn0(c);
 var m=V.hasMode()?V.mode():(mode==='nhap'?'chan':'le'),ns=[dv(c)].concat(quy(c).map(function(x){return x[0]})),best=null,bf=0;
 ns.forEach(function(n){var nn=V.norm(n);if(V.cls(nn)!==m)return;var f=base(c,n,1);if(!best||(m==='le'?f<bf:V.prio(nn)<V.prio(V.norm(best)))){best=n;bf=f}});
 return best||dv(c)};
var s0=document.createElement('style');s0.textContent=
'.nc{max-width:980px;margin:0 auto;padding-bottom:90px}.nc-cd{background:var(--c);border:1px solid var(--ln);border-radius:14px;padding:12px 14px;margin-bottom:10px}.nc small,.nc-cd small{display:block;color:var(--mu);font-size:12px;margin-top:2px}.nc h3{margin:0 0 8px;font-size:16px}.nc-mu{color:var(--mu);text-align:center;padding:18px}'+
'.nc-row{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;flex-wrap:wrap}.nc-ka{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.nc-ka .del,.del{color:var(--bad)}.nc-pill{border-radius:99px;padding:3px 10px;font-size:12px;font-weight:700;white-space:nowrap}.nc-pill.ok{background:#dff3e4;color:#17692d}.nc-pill.wn{background:#fff0d6;color:#8a5a00}'+
'.nc-g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.nc-g2 label,.nc-tt label{display:block;font-size:13px;color:var(--mu)}.nc-g2 input,.nc-g2 select,.nc-tt input{width:100%;margin-top:4px}.nc-gt{margin-top:8px}.nc-ck{display:flex;gap:8px;align-items:center;margin:10px 0 0;font-size:14px}.nc-ck input{min-height:0;width:20px;height:20px}'+
'.nc textarea{width:100%;font:inherit;font-size:15px;padding:10px;border:1px solid var(--ln);border-radius:10px;background:var(--c);color:var(--ink)}'+
'.nc-ln{display:grid;grid-template-columns:minmax(0,1fr) 36px;gap:6px 8px;border:1px solid var(--ln);border-radius:12px;padding:10px;margin-bottom:8px}.nc-q{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:8px}.nc-q input{text-align:right;font-size:17px;width:100%}.nc-q select{width:100%}.nc-q input.bad{border-color:var(--bad);color:var(--bad)}.nc-tt{grid-column:1/-1;display:grid;grid-template-columns:130px minmax(0,1fr);gap:8px;align-items:center}.nc-res span{display:block;font-weight:600;font-size:13.5px}.nc-x{background:none;border:0;color:var(--mu);min-height:32px;padding:0}'+
'.neg{color:var(--bad);font-weight:700}.pos{color:#17692d;font-weight:700}.warnx{color:#8a5a00}.nc-gr td{background:var(--so)!important;font-weight:700;text-align:left!important}.tw th small{font-weight:400;font-size:10px;margin:0}'+
'.nc-bar{position:fixed;left:0;right:0;bottom:calc(64px + env(safe-area-inset-bottom));display:flex;gap:8px;padding:10px 12px;background:var(--bg);border-top:1px solid var(--ln);z-index:6;justify-content:center}.nc-bar button{flex:1;max-width:220px}'+
'.dvt{display:flex;gap:6px;align-items:stretch;flex-wrap:wrap;margin-top:10px}.dvt span{font-size:13px;color:var(--mu);align-self:center}.dvt button{flex:1;min-width:130px;text-align:left;line-height:1.25}.dvt button small{display:block;font-weight:400;opacity:.85;font-size:11px}.dvt button.on{background:var(--p);color:var(--on);border-color:var(--p)}'+
'.ncs{position:fixed;inset:0;z-index:60;display:none}.ncs.on{display:block}.ncs .bk{position:absolute;inset:0;background:rgba(0,0,0,.4);opacity:0;transition:opacity .25s}.ncs .pn{position:absolute;left:0;right:0;bottom:0;max-width:560px;margin:auto;background:var(--c);border-radius:18px 18px 0 0;padding:12px 14px calc(14px + env(safe-area-inset-bottom));transform:translateY(100%);transition:transform .25s ease-out;max-height:80vh;overflow:auto}.ncs.go .bk{opacity:1}.ncs.go .pn{transform:none}'+
'.hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.hd button{min-height:36px;padding:2px 10px}.ncs .si{display:flex;gap:12px;align-items:center;width:100%;text-align:left;border:0;border-bottom:1px solid var(--ln);border-radius:0;background:none;min-height:58px;padding:8px 4px;font-weight:400}.ncs .si svg{width:24px;height:24px;flex:none;stroke:var(--p);fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}.ncs .si b{display:block}.ncs .si small{display:block;color:var(--mu);font-size:12px}.ncs .si.on{background:var(--so)}'+
'dialog.nc-dlg{border:1px solid var(--ln);border-radius:18px 18px 0 0;padding:12px 14px;width:100%;max-width:560px;margin:auto auto 0;max-height:88vh;background:var(--c);color:var(--ink)}dialog.nc-dlg::backdrop{background:rgba(0,0,0,.4)}dialog.nc-dlg[open]{animation:ncup .25s ease-out}@keyframes ncup{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}'+
'.nc-dlg .sq{width:100%}.nc-dlg .ch{display:flex;gap:6px;overflow-x:auto;padding:8px 0}.nc-dlg .ch button{flex:none;white-space:nowrap;min-height:34px;padding:4px 10px}.nc-dlg .ch button.on{background:var(--p);color:var(--on);border-color:var(--p)}.nc-dlg .lx{max-height:52vh;overflow:auto}.nc-dlg .lx button{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid var(--ln);border-radius:0;background:none;min-height:48px;font-weight:400}.nc-dlg .lx small{color:var(--mu);font-size:12px}.nc-ft{display:flex;justify-content:flex-end;gap:8px;margin-top:10px}'+
'@media(min-width:900px){.nc-bar{left:220px;bottom:0}}@media(max-width:480px){.nc-tt{grid-template-columns:1fr}}';
document.head.appendChild(s0);
var o=window.ve;
window.ve=function(){if(!okT(tab)){var f=['tq','ban','kho','kt','so','dat','ck','cb','dh','tkd','dvu','dl'].filter(okT)[0];if(f)tab=f}o();
 try{V.loadOv(E);var n=g('nav');if(n)n.innerHTML=navHtml();
  if(tab==='cb')vCb();else if(tab==='tkd')vTkd();else if(tab==='nv'&&window.NVUI)window.NVUI.view();else if(tab==='dvu')g('m').innerHTML='<div class="nc">'+vDvu()+'</div>';
  if(tab==='dvu')document.querySelectorAll('select[data-ncdv]').forEach(function(s){var c=s.dataset.c,w=s.dataset.ncdv,L=V.info(c)[w];if(L[0])s.value=L[0].u});
  if((tab==='kho'||tab==='ck')&&!document.querySelector('#m .dvt'))g('m').insertAdjacentHTML('afterbegin',V.toggle())}
 catch(x){console.error(x)}};
})();
