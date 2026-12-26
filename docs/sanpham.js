/* Danh sách sản phẩm: thêm / sửa / xóa (ẩn) / cập nhật từ file Excel. Lưu bằng sự kiện 'sp' {rows:[[mã,tên,ĐVT,loại,nhóm,1|0]]}, dòng sau đè dòng trước.
   File này chạy NGAY SAU danhmuc.js để các mục khác dựng danh mục đã cập nhật. Bản sao lưu trên máy: localStorage 'th_sp'.
   "Xóa" chỉ ẩn khỏi danh sách chọn (r[6]=0), phiếu cũ vẫn hiện đúng tên. */
(function(){
var D=window.KK_DATA;if(!D)return;
if(!D.donvi.CUON)D.donvi.CUON='Cuộn';
if(!D.donvi.BAO)D.donvi.BAO='Bao';
var OPT=null;
/* đã ngừng kinh doanh theo "Danh sách hàng hoá (15)": kem nhãn, Nắp quai nhám */
var NGUNG=[['3DQTT3M8X6BA'],['CCDCNAPUAYNHAM']],CUR={};
function find(c){var i,L=[D.items,D.extra];for(var k=0;k<2;k++)for(i=0;i<L[k].length;i++)if(L[k][i][0]===c)return L[k][i];return null}
NGUNG.forEach(function(x){var r=find(x[0]);if(r)r[6]=0});
/* mã mới trong phần mềm bán hàng */
if(!find('4XA7A3GND6BR'))D.items.push(['4XA7A3GND6BR','Nước đá','GR','Gram','NVL','Đường - Đá']);
function apply(rows){rows.forEach(function(a){var r=find(a[0]);
 if(!r){r=[a[0]];(a[3]==='DD'?D.extra:D.items).push(r)}
 r[1]=a[1];r[2]=a[2];r[3]=D.donvi[a[2]]||a[2];r[4]=a[3];r[5]=a[4];r[6]=a[5]?1:0;CUR[a[0]]=a;
 /* cập nhật ngay danh mục đang dùng, không cần tải lại trang */
 if(window.DV)window.DV.cat[a[0]]={c:a[0],n:r[1],u:r[2],g:r[5],k:r[4],off:!a[5],us:null}})}
var saved='{}';
try{saved=localStorage.getItem('th_sp')||'{}';var o=JSON.parse(saved);apply(Object.keys(o).map(function(c){return o[c]}))}catch(x){saved='{}'}
function bar(){if(document.getElementById('spbar'))return;var d=document.createElement('div');d.id='spbar';
 d.style.cssText='position:fixed;left:12px;right:12px;top:10px;z-index:2147483000;background:#08283c;color:#fff;border-radius:12px;padding:10px 14px;display:flex;gap:10px;align-items:center;justify-content:space-between;font-size:14px';
 d.innerHTML='<span>Danh sách sản phẩm đã thay đổi. Tải lại để các mục khác cập nhật.</span><button style="flex:none;background:#fff;color:#08283c;border:0;border-radius:8px;padding:6px 12px;font-weight:700">Tải lại</button>';
 d.querySelector('button').onclick=function(){location.reload()};document.body.appendChild(d)}
function sync(E){if(!Array.isArray(E))return;var o={};E.forEach(function(e){if(e&&e.t==='sp')(e.rows||[]).forEach(function(a){o[a[0]]=a})});
 var s=JSON.stringify(o);if(s===saved)return;
 /* máy chủ chưa có sự kiện nào thì không xóa bản trên máy */
 if(s==='{}')return;
 saved=s;try{localStorage.setItem('th_sp',s)}catch(x){}apply(Object.keys(o).map(function(c){return o[c]}));bar()}

/* ---------- giao diện ---------- */
var d=null,q='',gr='',het=false,PV=null,SUA=null;
function esc2(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function nz(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase()}
var LOAI={NVL:'Nguyên vật liệu',CCDC:'Công cụ dụng cụ',DD:'Đường - Đá',TP:'Thành phẩm'};
function all(){return D.items.concat(D.extra)}
function row(r){return [r[0],r[1],r[2],r[4],r[5],r[6]===0?0:1]}
function groups(){var g=[];all().forEach(function(r){if(g.indexOf(r[5])<0)g.push(r[5])});if(g.indexOf('Thành phẩm')<0)g.push('Thành phẩm');return g.sort(function(a,b){return a.localeCompare(b,'vi')})}
function msg(t){var e=d&&d.querySelector('.sp-msg');if(e)e.textContent=t}
function luu(rows,xong){msg('Đang lưu…');
 google.script.run.withSuccessHandler(function(r){E=r;sync(r);apply(rows);xong()}).withFailureHandler(function(x){msg('Chưa lưu được: '+x.message)})
 .KHO_ghi(code,{t:'sp',rows:rows,id:Date.now()+'-'+Math.random().toString(36).slice(2,6)})}
function sel(id,o,cur){return '<select id="'+id+'">'+o.map(function(x){return '<option value="'+esc2(x[0])+'"'+(x[0]===cur?' selected':'')+'>'+esc2(x[1])+'</option>'}).join('')+'</select>'}
function ve(){var h='<div class="hd"><b>Danh sách sản phẩm</b><button data-s="dong" aria-label="Đóng">✕</button></div><div class="sp-msg" style="color:var(--bad)"></div>';
 if(PV)h+=vPV();else if(SUA)h+=vForm();else h+='<div class="sp-ka"><button class="pri" data-s="them">+ Thêm sản phẩm</button><button data-s="file">Cập nhật từ file Excel</button></div>'+
  '<input type="search" id="spq" placeholder="Tìm tên hoặc mã" value="'+esc2(q)+'" style="width:100%">'+
  '<div class="sp-ka">'+sel('spg',[['','Tất cả nhóm']].concat(groups().map(function(g){return [g,g]})),gr)+'<label><input type="checkbox" id="sph"'+(het?' checked':'')+' style="min-height:0"> Đã xóa</label></div><div id="spl" class="sp-l"></div>';
 d.innerHTML=h;if(!PV&&!SUA)ds()}
function ds(){var k=nz(q),n='',L=all().filter(function(r){return (r[6]===0)===het&&(!gr||r[5]===gr)&&(!k||nz(r[1]+' '+r[0]).indexOf(k)>=0)})
  .sort(function(a,b){return a[5].localeCompare(b[5],'vi')||a[1].localeCompare(b[1],'vi')});
 d.querySelector('#spl').innerHTML=L.map(function(r){var h='';if(r[5]!==n){n=r[5];h='<h4>'+esc2(n)+'</h4>'}
  return h+'<div class="sp-r"><span><b>'+esc2(r[1])+'</b><small>'+esc2(r[0])+' · '+esc2(D.donvi[r[2]]||r[2])+' · '+esc2(LOAI[r[4]]||r[4])+'</small></span>'+
   (het?'<button data-s="lai" data-c="'+esc2(r[0])+'">Dùng lại</button>':'<button data-s="sua" data-c="'+esc2(r[0])+'">Sửa</button><button data-s="xoa" data-c="'+esc2(r[0])+'" style="color:var(--bad)">Xóa</button>')+'</div>'}).join('')||'<p>Không có sản phẩm.</p>'}
function vForm(){var r=SUA.r,dv=Object.keys(D.donvi).map(function(u){return [u,D.donvi[u]]});
 return '<div class="sp-f"><label>Tên sản phẩm<input id="f-n" value="'+esc2(r?r[1]:OPT&&OPT.ten||'')+'"></label>'+
 '<label>Mã hàng (giống mã trên phần mềm bán hàng)<input id="f-c" value="'+esc2(r?r[0]:'')+'"'+(r?' disabled':'')+'></label>'+
 '<label>Đơn vị chuẩn'+sel('f-u',dv,r?r[2]:OPT&&OPT.u&&D.donvi[OPT.u]?OPT.u:'GR')+'</label><label>Loại'+sel('f-k',Object.keys(LOAI).map(function(k){return [k,LOAI[k]]}),r?r[4]:'NVL')+'</label>'+
 '<label>Nhóm'+sel('f-g',groups().map(function(g){return [g,g]}),r?r[5]:'Topping - Thạch - Trái cây')+'</label></div>'+
 '<div class="sp-ka"><button data-s="huy">Hủy</button>'+(OPT&&r?'<button data-s="xoasp" style="color:var(--bad)">Xóa sản phẩm</button>':'')+'<button class="pri" data-s="luu">Lưu</button></div>'}

/* ---------- cập nhật từ file "Danh sách hàng hoá" ----------
   Cột (từ dòng 3): A mã · B tên · C ĐVT · E theo dõi · K loại (0 NVL, 1 thành phẩm, 2/4 CCDC) · Q đang hoạt động (1/0). */
function doc(rows){var F={},n=0,ok=0;rows.slice(2).forEach(function(r){var c=String(r[0]==null?'':r[0]).trim();if(!c||!r[1])return;n++;
  if(r[16]===0||r[16]===1||r[16]==='0'||r[16]==='1')ok++;F[c]=r});
 var cu=all(),co=cu.filter(function(x){return F[x[0]]}).length;
 if(!n||ok<n*0.95||co<cu.length*0.5)throw new Error('File không đúng mẫu "Danh sách hàng hoá" (cột A mã, B tên, C đơn vị, K loại, Q trạng thái). Chưa thay đổi gì.');
 var out=[];Object.keys(F).forEach(function(c){var r=F[c],on=+r[16]===1,x=find(c),ten=String(r[1]).replace(/\s+/g,' ').trim(),u=String(r[2]||'').trim();
  if(!x){if(!on)return;var k=+r[10]===1?'TP':(+r[10]===4||+r[10]===2)?'CCDC':'NVL';
   out.push({loai:'Thêm mới',chon:k!=='TP',a:[c,ten,u,k,k==='TP'?'Thành phẩm':k==='CCDC'?'Túi - Bọc - Hộp - Giấy':'Topping - Thạch - Trái cây',1]});return}
  var cur=x[6]===0?0:1;
  if(!on&&cur)out.push({loai:'Ngừng hoạt động (xóa khỏi danh sách)',chon:true,a:[c,x[1],x[2],x[4],x[5],0]});
  else if(on&&(x[1]!==ten||x[2]!==u||!cur))out.push({loai:'Đổi tên / đơn vị / dùng lại',chon:true,a:[c,ten,u,x[4],x[5],1],cu:x[1]+' · '+x[2]+(cur?'':' · đã xóa')})});
 return out}
function vPV(){var h='',nhom='';PV.sort(function(a,b){return a.loai.localeCompare(b.loai,'vi')||a.a[1].localeCompare(b.a[1],'vi')});
 if(!PV.length)return '<p>File khớp với danh sách hiện tại, không có gì cần đổi.</p><div class="sp-ka"><button data-s="huy">Quay lại</button></div>';
 PV.forEach(function(p,i){if(p.loai!==nhom){nhom=p.loai;var m=PV.filter(function(x){return x.loai===nhom});
   h+='<h4>'+esc2(nhom)+' ('+m.length+') <button data-s="tatca" data-l="'+esc2(nhom)+'">Chọn / bỏ tất cả</button></h4>'}
  h+='<label class="sp-r"><input type="checkbox" data-i="'+i+'"'+(p.chon?' checked':'')+' style="min-height:0"><span><b>'+esc2(p.a[1])+'</b><small>'+esc2(p.a[0]+' · '+(D.donvi[p.a[2]]||p.a[2])+' · '+(LOAI[p.a[3]]||p.a[3])+(p.cu?' · trước: '+p.cu:''))+'</small></span></label>'});
 return '<p>Kiểm tra rồi bấm Áp dụng. Thành phẩm (món bán) mặc định không chọn.</p><div class="sp-l">'+h+'</div><div class="sp-ka"><button data-s="huy">Hủy</button><button class="pri" data-s="apdung">Áp dụng mục đã chọn</button></div>'}
function chonFile(){var i=document.createElement('input');i.type='file';i.accept='.xlsx,.xls';i.onchange=function(){var f=i.files[0];if(!f)return;msg('Đang đọc file…');
 window.thLoadX(function(){f.arrayBuffer().then(function(b){var w=XLSX.read(b);PV=doc(XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]],{header:1,range:0}));ve()}).catch(function(x){msg(x.message)})},function(){msg('Không tải được thư viện Excel')})};i.click()}

function click(e){if(e.target===d){d.close();return}var b=e.target.closest('button');if(!b||!b.dataset.s)return;var s=b.dataset.s,c=b.dataset.c;
 if(s==='dong')d.close();else if(s==='them'){SUA={r:null};ve()}else if(s==='sua'){SUA={r:find(c)};ve()}
 else if(s==='huy'){if(OPT)return d.close();SUA=PV=null;ve()}
 else if(s==='xoasp'){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Bấm lần nữa';return}var x=row(SUA.r);x[5]=0;luu([x],function(){xongForm(x[0])})}else if(s==='file')chonFile();
 else if(s==='xoa'){if(b.dataset.ok){var a=row(find(c));a[5]=0;luu([a],ve)}else{b.dataset.ok=1;b.textContent='Bấm lần nữa'}}
 else if(s==='lai'){var a2=row(find(c));a2[5]=1;luu([a2],ve)}
 else if(s==='tatca'){var m=PV.filter(function(p){return p.loai===b.dataset.l}),on=m.some(function(p){return !p.chon});m.forEach(function(p){p.chon=on});ve()}
 else if(s==='apdung'){var R=PV.filter(function(p){return p.chon}).map(function(p){return p.a});if(!R.length){msg('Chưa chọn mục nào');return}luu(R,function(){PV=null;ve()})}
 else if(s==='luu'){var g=function(i){return d.querySelector(i).value.trim()},ten=g('#f-n'),ma=SUA.r?SUA.r[0]:g('#f-c').toUpperCase();
  if(!ten){msg('Chưa nhập tên sản phẩm');return}if(!ma)ma='TH'+Date.now().toString(36).toUpperCase();
  if(!SUA.r&&find(ma)){msg('Mã '+ma+' đã có trong danh sách');return}
  luu([[ma,ten,g('#f-u'),g('#f-k'),g('#f-g'),SUA.r&&SUA.r[6]===0?0:1]],function(){if(OPT)return xongForm(ma);SUA=null;ve()})}}
function xongForm(c){var cb=OPT.cb;d.close();cb(c)}
/* mở thẳng ô thêm / sửa từ màn hình khác: {c:mã cần sửa, ten, u, cb(mã)} */
function mo(o){OPT=o&&o.cb?o:null;var m=window.TH_ME;if(m&&m.role==='nhanvien')return;
 if(!document.getElementById('spcss')){var s=document.createElement('style');s.id='spcss';s.textContent='.sp-ka{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0;align-items:center}.sp-l{max-height:52vh;overflow:auto}.sp-l h4{margin:12px 0 4px}.sp-r{display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--ln);padding:8px 0}.sp-r span{flex:1;min-width:0}.sp-r small{display:block;color:var(--mu);font-size:12px}.sp-r button{flex:none;min-height:34px;padding:4px 10px}.sp-l label.sp-r{display:flex;flex-direction:row;margin:0;color:var(--ink);text-align:left}.sp-l label.sp-r input{width:20px;height:20px;flex:none;margin:0;padding:0}.sp-ka label{display:flex;gap:6px;align-items:center;margin:0}.sp-ka input[type=checkbox]{width:20px;height:20px;margin:0}.sp-ka select{width:auto;flex:1}.sp-f label{display:block;font-size:13px;color:var(--mu);margin-bottom:8px}.sp-f input,.sp-f select{display:block;width:100%;margin-top:4px}';document.head.appendChild(s)}
 d=document.createElement('dialog');d.className='nc-dlg';document.body.appendChild(d);q='';gr='';het=false;PV=SUA=null;
 if(OPT){var c=OPT.c,x=c&&find(c),v=c&&window.DV&&window.DV.cat[c];SUA={r:x||(v?[c,v.n,v.u,D.donvi[v.u]||v.u,v.k,v.g,1]:null)}}
 var el=d;d.addEventListener('close',function(){el.remove()});d.addEventListener('click',click);
 d.addEventListener('input',function(e){if(e.target.id==='spq'){q=e.target.value;ds()}});
 d.addEventListener('change',function(e){var t=e.target;if(t.id==='spg'){gr=t.value;ds()}else if(t.id==='sph'){het=t.checked;ds()}else if(t.dataset.i!=null)PV[+t.dataset.i].chon=t.checked});
 ve();d.showModal();
 google.script.run.withSuccessHandler(function(r){E=r;sync(r);if(!PV&&!SUA&&d.isConnected)ve()}).withFailureHandler(function(x){msg(x.message)}).KHO_tai(code)}
window.SP={sync:sync,mo:mo,doc:doc};
})();
