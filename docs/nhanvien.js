/* Tài khoản nhân viên + phân quyền (chỉ admin) và nạp quyền của người đang đăng nhập (window.TH_ME).
   Máy chủ (Code.gs/Api.gs): thongTin, dsNV, suaNV(t,ten,pin,vaiTro,xoa,quyen,hang).
   Quyền theo mục: tq ban kho kt ck cb dat so dl ca sg tk. Hang = các nhóm hàng người đó được giao kiểm (trống = mọi nhóm). */
(function(){
var D=window.KK_DATA;if(!D)return;
var QL=[['tq','Tổng quan'],['ban','Bán hàng'],['kho','Nhập hàng · Kiểm kê nhanh'],['kt','Kiểm tồn đầy đủ (tồn đầu kỳ, nhập mua, đối soát)'],['ck','Chuyển kho'],['cb','Chế biến'],['dat','Đặt hàng · Xuất bán'],['so','Sổ nấu'],['dl','Dữ liệu · Đơn vị chẵn/lẻ'],['ca','Két tiền (kết ca)'],['sg','Sổ kho/nấu (app két tiền)'],['tk','Thống kê (app két tiền)']];
var DEF=QL.map(function(a){return a[0]}).filter(function(k){return k!=='dl'});
var GRP=[];D.items.concat(D.extra).forEach(function(r){if(GRP.indexOf(r[5])<0)GRP.push(r[5])});
var VT={nhanvien:'Nhân viên',quanly:'Quản lý',admin:'Admin'},LST=[];
function g(i){return document.getElementById(i)}
function qn(k){return (QL.filter(function(a){return a[0]===k})[0]||[k,k])[1]}
/* ---- quyền của người đang đăng nhập ---- */
function loadMe(n){google.script.run.withSuccessHandler(function(r){window.TH_ME=r;ve()}).withFailureHandler(function(x){
  var m=x&&x.message;if(m==='PHIEN')return;
  if(m==='Lệnh không hợp lệ'){window.TH_ME={ten:'',role:'admin',quyen:QL.map(function(a){return a[0]}),hang:[],legacy:1};ve();return hoi('Máy chủ Apps Script chưa là bản mới: chưa phân quyền và chưa giao phiếu kiểm được. Dán lại Code.gs, Api.gs rồi Triển khai > Phiên bản mới.',null,function(){})}
  if(n<2)setTimeout(function(){loadMe(n+1)},1500)}).thongTin(code)}
(function start(n){if(window.code)return loadMe(0);if(n<30)setTimeout(function(){start(n+1)},300)})(0);
/* ---- trang Nhân viên ---- */
function dlgN(h){var d=document.createElement('dialog');d.className='nc-dlg';d.innerHTML=h;document.body.appendChild(d);d.addEventListener('close',function(){d.remove()});d.showModal();return d}
function tai(){google.script.run.withSuccessHandler(function(r){LST=r;ve2()}).withFailureHandler(loi).dsNV(code)}
function ve2(){if(tab!=='nv')return;var m=window.TH_ME||{},h='<div class="nc"><div class="card"><div style="display:flex;gap:8px;align-items:center"><div style="flex:1"><b>Nhân viên và phân quyền</b><br><small>Tạo tài khoản, đặt mật khẩu (PIN), chọn mục được dùng và nhóm hàng được giao kiểm.</small></div><button class="pri" data-nv="new">+ Thêm</button></div></div>';
 h+=LST.map(function(x){var q=x[2]?x[2].split(','):[],hang=x[3]?x[3].split('|'):[],ad=x[1]!=='nhanvien',me=m.ten&&x[0].toLowerCase()===String(m.ten).toLowerCase();
  return '<div class="card" data-u="'+esc(x[0])+'"><b>'+esc(x[0])+'</b> <small>'+VT[x[1]]+(me?' · bạn':'')+'</small><br><small>'+(ad?'Toàn quyền':(q.length?'Được dùng: '+q.map(qn).join(', '):'Chưa cấp mục nào (chỉ làm phiếu kiểm được giao)'))+'</small><br><small>Nhóm hàng kiểm: '+(hang.length?esc(hang.join(', ')):'tất cả')+'</small>'+(me?'<br><small>Đổi PIN của chính bạn ở nút Đổi PIN trên trang Két tiền.</small>':'<div style="display:flex;gap:8px;margin-top:8px"><button data-nv="sua" data-u="'+esc(x[0])+'">Sửa</button><button data-nv="xoa" data-u="'+esc(x[0])+'" style="color:#c0362c">Xóa</button></div>')+'</div>'}).join('');
 g('m').innerHTML=h+'</div>'}
function form(x){var q=x?x[2].split(','):DEF,hang=x&&x[3]?x[3].split('|'):[],rl=x?x[1]:'nhanvien';
 var d=dlgN('<h3>'+(x?'Sửa tài khoản':'Thêm tài khoản')+'</h3><label>Tên đăng nhập<input id="nvt" value="'+esc(x?x[0]:'')+'"'+(x?' disabled':'')+' autocomplete="off"></label><label>PIN (mật khẩu, tối thiểu 4 ký tự)<input id="nvp" placeholder="'+(x?'Để trống nếu không đổi':'Nhập PIN')+'" autocomplete="off"></label><label>Vai trò<select id="nvr">'+['nhanvien','quanly','admin'].map(function(r){return '<option value="'+r+'"'+(r===rl?' selected':'')+'>'+VT[r]+'</option>'}).join('')+'</select></label><div id="nvq"><b>Mục được dùng</b>'+QL.map(function(a){return '<label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" data-q="'+a[0]+'"'+(q.indexOf(a[0])>=0?' checked':'')+'> '+a[1]+'</label>'}).join('')+'<b>Nhóm hàng được giao kiểm</b><small>Không chọn nhóm nào = tất cả nhóm.</small><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">'+GRP.map(function(n){return '<label style="display:flex;gap:6px;align-items:center;border:1px solid var(--ln);border-radius:999px;padding:4px 10px;color:var(--ink)"><input type="checkbox" data-h="'+esc(n)+'"'+(hang.indexOf(n)>=0?' checked':'')+'> '+esc(n)+'</label>'}).join('')+'</div></div><div style="display:flex;gap:8px;margin-top:12px"><button type="button" data-nv="huy" style="flex:1">Hủy</button><button type="button" class="pri" data-nv="luu" style="flex:1">Lưu</button></div>');
 var vt=function(){g('nvq').hidden=d.querySelector('#nvr').value!=='nhanvien'};d.querySelector('#nvr').addEventListener('change',vt);vt();
 d.addEventListener('click',function(e){var b=e.target.closest('[data-nv]');if(!b)return;if(b.dataset.nv==='huy')return d.close();if(b.dataset.nv!=='luu')return;
  var ten=d.querySelector('#nvt').value.trim(),pin=d.querySelector('#nvp').value.trim(),role=d.querySelector('#nvr').value;
  if(!ten)return hoi('Nhập tên đăng nhập',null,function(){});if(!x&&pin.length<4)return hoi('PIN tối thiểu 4 ký tự',null,function(){});if(pin&&pin.length<4)return hoi('PIN tối thiểu 4 ký tự',null,function(){});
  var qs=role==='nhanvien'?[].map.call(d.querySelectorAll('[data-q]:checked'),function(i){return i.dataset.q}).join(','):null,hs=role==='nhanvien'?[].map.call(d.querySelectorAll('[data-h]:checked'),function(i){return i.dataset.h}).join('|'):null;
  d.close();google.script.run.withSuccessHandler(function(){hoi('Đã lưu tài khoản '+ten+(pin&&x?'. Máy đang đăng nhập bằng PIN cũ sẽ phải đăng nhập lại.':''),null,function(){});tai()}).withFailureHandler(loi).suaNV(code,ten,pin,role,false,qs,hs)})}
document.addEventListener('click',function(e){var b=e.target.closest('[data-nv]');if(!b||tab!=='nv')return;var k=b.dataset.nv,u=b.dataset.u,x=LST.filter(function(r){return r[0]===u})[0];
 if(k==='new')form(null);else if(k==='sua'&&x)form(x);else if(k==='xoa'&&x)hoi('Xóa tài khoản '+u+'? Không đăng nhập được nữa. Các phiếu đã nhập vẫn giữ nguyên.',null,function(){google.script.run.withSuccessHandler(tai).withFailureHandler(loi).suaNV(code,u,'',x[1],true)})});
window.NVUI={view:function(){g('m').innerHTML='<div class="nc"><div class="card">Đang tải…</div></div>';tai()}};
})();
