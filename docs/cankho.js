/* Cân kho: nạp file POS / tồn đầu kỳ / nhập mua / số đếm, cảnh báo âm, tạo file cân kho.
   Dùng lại sự kiện pos, pk của mục Kiểm tồn (không đổi Apps Script). Chỉ admin, quản lý. */
(function(){
var D=window.KK_DATA,K=window.KKX,V=window.DV;if(!D||!K||!V)return;
var cn=0,msg='',dlg=null,LOAI={pos:'Báo cáo tồn POS',tdk:'Tồn đầu kỳ',nhap:'Nhập mua (hàng thật)',kk:'Số đếm thực tế'};
function today(){return new Date(Date.now()+7*36e5).toISOString().slice(0,10)}
function r4(n){return Math.round(n*1e4)/1e4}
function ten(c){return K.item(c).n}
function sl(c,q){return V.num(q)+' '+V.name(K.item(c).u)}
function data(){var pos=null,pk={};(window.E||[]).forEach(function(e){
 if(e.t==='pos'&&e.cn===cn&&(!pos||(e.day+e.at)>=(pos.day+pos.at)))pos=e;
 else if(e.t==='pk')pk[e.k]=e;else if(e.t==='xpk')delete pk[e.k]});
 var kk=null;Object.keys(pk).forEach(function(k){var e=pk[k];if(e.cn===cn&&e.snap&&(!kk||e.at>kk.at))kk=e});
 return {pos:pos,kk:kk}}
function am(p){return p?p.rows.filter(function(r){return r[1]<-1e-6}).map(function(r){return [r[0],r4(-r[1])]}):[]}
function lech(kk){if(!kk)return [];return kk.rows.filter(function(r){return kk.snap[r[0]]!=null}).map(function(r){return [r[0],r4(r[1]-kk.snap[r[0]]),r[1],kk.snap[r[0]]]}).filter(function(x){return Math.abs(x[1])>1e-4})}
/* ---------- đọc file ---------- */
function doc(wb,loai){var out=[],skip=0;
 if(loai==='pos'){wb.SheetNames.forEach(function(s){var k=D.kho.filter(function(x){return s.indexOf(x.ma)===0})[0];if(!k)return;
   var m=XLSX.utils.sheet_to_json(wb.Sheets[s],{header:1}).filter(function(r){return r[0]&&typeof r[6]==='number'}).map(function(r){return [String(r[0]),r4(r[6])]});if(m.length)out.push({cn:k.cn,rows:m})});
  return {out:out,skip:0}}
 var rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1}),h=(rows[0]||[]).map(String),
  cq=h.findIndex(function(x){return /^Số lượng/.test(x)}),cu=h.findIndex(function(x){return /^Mã đơn vị/.test(x)}),m={};
 if(!/^Mã hàng/.test(h[0]||'')||cq<0||cu<0)return {out:[],skip:0};
 rows.slice(1).forEach(function(r){var c=String(r[0]||'').trim(),q=r[cq];if(!c||c==='item_id'||typeof q!=='number'||q<0)return;
  if(!V.cat[c]){skip++;return}m[c]=r4((m[c]||0)+V.toBase(c,r[cu]||V.cat[c].u,q))});
 var L=Object.keys(m).map(function(c){return [c,m[c]]});if(L.length)out.push({cn:cn,rows:L});
 return {out:out,skip:skip}}
function ghi(list,done){var e=list.shift();if(!e)return done();
 e.id=Date.now()+'-'+Math.random().toString(36).slice(2,6);e.at=new Date().toISOString();
 google.script.run.withSuccessHandler(function(r){window.E=r;ghi(list,done)}).withFailureHandler(loi).KHO_ghi(window.code,e)}
function nap(f,loai,day){window.thLoadX(function(){f.arrayBuffer().then(function(b){var x=doc(XLSX.read(b),loai);
 if(!x.out.length){msg='Không đọc được "'+f.name+'". Kiểm tra lại loại file đã chọn.';return ve2()}
 var snap=null;if(loai==='kk'){var p=data().pos;if(!p||p.day!==day){msg='Hãy nạp báo cáo tồn POS ngày '+day+' (lấy đúng lúc đếm) trước, rồi nạp số đếm.';return ve2()}snap={};p.rows.forEach(function(r){snap[r[0]]=r[1]})}
 var list=x.out.map(function(o){if(loai==='pos')return {t:'pos',cn:o.cn,day:day,rows:o.rows,name:f.name};
  var e={t:'pk',k:'CK-'+loai+'-'+o.cn+'-'+day+'-'+f.name.replace(/\W/g,''),loai:loai,cn:o.cn,day:day,note:'Nạp từ '+f.name,cs:[],rows:o.rows.map(function(r){return [r[0],r[1],r[1],null,'',null]})};
  if(snap)e.snap=snap;return e});
 msg='Đã lưu '+f.name+': '+x.out.map(function(o){return D.kho[o.cn].ten+' '+o.rows.length+' mã'}).join(', ')+(x.skip?' (bỏ qua '+x.skip+' dòng ngoài danh mục)':'');
 ghi(list,ve2)})},function(){msg='Không tải được thư viện Excel, kiểm tra mạng';ve2()})}
/* ---------- xuất file ---------- */
function xuat(kieu){window.thLoadX(function(){var d=data(),ma=D.kho[cn].ma,wb=XLSX.utils.book_new(),name;
 function sheet(n,A){var w=XLSX.utils.aoa_to_sheet(A);w['!cols']=A[0].map(function(){return {wch:22}});XLSX.utils.book_append_sheet(wb,w,n)}
 function mua(L){return [['Mã hàng hóa (*)','Tên hàng hoá','Mã đơn vị tính (*)','Tên đơn vị tính','Số lượng (*)','Đơn giá','Giảm giá (%)','Tiền giảm giá','Vat','Tiền vat','Ghi chú','Tổng'],['item_id','item_name','unit_id','unit_name','quantity','price','discount','discount_amount','vat','amount_vat','note','sub_total']].concat(L.map(function(r){var z=K.xrow(r,K.gia(r[0])||0,r[1]);return [r[0],ten(r[0]),z.u,V.name(z.u),z.q,z.g,'','','','','','']}))}
 if(kieu==='zero'){sheet('Dữ liệu dùng để import',mua(am(d.pos)));name='NHAP_MUA_BU_VE_0_'+ma+'_'+d.pos.day}
 else if(kieu==='dem'){sheet('Đếm kho',[['Mã hàng hóa(*)','Tên hàng hoá','Mã đơn vị tính(*)','Số lượng']].concat(d.pos.rows.filter(function(r){return V.cat[r[0]]}).map(function(r){return [r[0],ten(r[0]),K.item(r[0]).u,null]})));name='PHIEU_DEM_'+ma+'_'+today()}
 else{var L=lech(d.kk),tang=L.filter(function(x){return x[1]>0}),giam=L.filter(function(x){return x[1]<0});
  if(tang.length)sheet('Dữ liệu dùng để import',mua(tang));
  if(giam.length)sheet('Can xuat giam',[['Mã','Tên','Đơn vị','Số cần giảm','Đếm thực tế','POS lúc đếm']].concat(giam.map(function(x){return [x[0],ten(x[0]),V.name(K.item(x[0]).u),-x[1],x[2],x[3]]})));
  name='CAN_THEO_SO_DEM_'+ma+'_'+d.kk.day}
 window.thWriteXlsx(wb,name+'.xlsx')},function(){msg='Không tải được thư viện Excel';ve2()})}
/* ---------- giao diện ---------- */
function ve2(){if(!dlg)return;var d=data(),A=am(d.pos),L=lech(d.kk);
 var h='<h3>Cân kho</h3>'+(msg?'<p class="hint"><b>'+esc(msg)+'</b></p>':'')+
 '<p>'+D.kho.map(function(k){return '<button data-cn="'+k.cn+'"'+(k.cn===cn?' class="pri"':'')+'>'+esc(k.ten)+'</button> '}).join('')+'</p>'+
 '<p><label>Loại file <select id="ck-l">'+Object.keys(LOAI).map(function(k){return '<option value="'+k+'">'+LOAI[k]+'</option>'}).join('')+'</select></label><br><label>Ngày <input type="date" id="ck-d" value="'+today()+'"></label><br><input type="file" id="ck-f" accept=".xlsx,.xls"></p>'+
 '<details><summary><b>Hướng dẫn cân kho</b></summary><ol><li>Nạp báo cáo tồn POS. Tải "File bù âm về 0", import vào phần mềm bán hàng. Đây là số bù, không nạp lại vào app như hàng mua thật.</li><li>Cuối ngày, ngừng bán và nhập: xuất báo cáo tồn POS mới, nạp vào app.</li><li>Tải phiếu đếm, đếm thực tế từng cửa hàng theo đúng đơn vị ghi trên phiếu. Mã hết hàng ghi 0, mã chưa đếm để trống.</li><li>Nạp số đếm (cùng ngày với báo cáo POS), tải "File cân theo số đếm" và import. Số chênh được chốt lúc đếm, nên import sau khi đã bán tiếp vẫn đúng. Chỉ import mỗi file một lần.</li><li>Xuất báo cáo POS mới để kiểm lại.</li></ol></details>';
 if(!d.pos)h+='<p>Chưa có báo cáo tồn POS của cửa hàng này.</p>';
 else h+='<h4>POS ngày '+d.pos.day.split('-').reverse().join('/')+': <span style="color:#c62828">'+A.length+' mã âm</span></h4>'+(A.length?'<ul>'+A.map(function(r){return '<li style="color:#c62828">'+esc(ten(r[0]))+': âm '+esc(sl(r[0],r[1]))+'</li>'}).join('')+'</ul><p class="hint">Nguyên nhân thường gặp: thiếu tồn đầu kỳ, chưa nhập mua, hoặc sai quy đổi đơn vị.</p><button data-x="zero">Tải file bù âm về 0</button> ':'')+'<button data-x="dem">Tải phiếu đếm</button>';
 if(d.kk)h+='<h4>Số đếm ngày '+d.kk.day.split('-').reverse().join('/')+': '+L.length+' mã lệch</h4><ul>'+L.map(function(x){return '<li>'+esc(ten(x[0]))+': '+(x[1]>0?'thiếu trên POS ':'POS dư ')+esc(sl(x[0],Math.abs(x[1])))+'</li>'}).join('')+'</ul>'+(L.length?'<button data-x="can">Tải file cân theo số đếm</button><p class="hint">Sheet "Can xuat giam" (nếu có) phải xuất giảm trên phần mềm, không import dạng nhập mua.</p>':'');
 dlg.innerHTML=h+'<p><button data-x="dong">Đóng</button></p>'}
function mo(){dlg=document.createElement('dialog');dlg.className='nc-dlg';document.body.appendChild(dlg);msg='';
 dlg.addEventListener('close',function(){dlg.remove();dlg=null});
 dlg.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.cn){cn=+b.dataset.cn;msg='';ve2()}else if(b.dataset.x==='dong')dlg.close();else if(b.dataset.x)xuat(b.dataset.x)});
 dlg.addEventListener('change',function(e){if(e.target.id==='ck-f'&&e.target.files[0])nap(e.target.files[0],dlg.querySelector('#ck-l').value,dlg.querySelector('#ck-d').value)});
 ve2();dlg.showModal()}
var btn=document.createElement('button');btn.id='ck-btn';btn.textContent='⚖ Cân kho';btn.className='pri';btn.style.cssText='position:fixed;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:30;box-shadow:0 4px 14px rgba(0,0,0,.25)';btn.onclick=mo;
function hien(){var m=window.TH_ME;btn.hidden=!m||m.role==='nhanvien'}
document.body.appendChild(btn);hien();setInterval(hien,1000);
})();
