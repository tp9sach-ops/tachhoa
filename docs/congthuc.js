/* Công thức kiểu SauCop, báo cáo tồn, Tổng quan dạng bảng */
(function(){
var sub='pc',o=ve,t0=tinh;
TAB.cthuc='Công thức';IC.cthuc='<path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h3"/>';
var st=document.createElement('style');st.textContent='.so td,.so th{text-align:right}.so td:first-child,.so th:first-child{text-align:left}.chip{display:inline-block;border:1px solid var(--ln);border-radius:8px;padding:4px 10px;margin:0 6px 6px 0}#ed{width:min(520px,94vw)}#ed .d{display:flex;gap:6px;margin:6px 0;align-items:center}#ed select{flex:1;min-width:0}#ed .d input{width:84px;margin:0}@media(max-width:480px){nav button{font-size:9.5px}}';document.head.appendChild(st);
var ed=document.createElement('dialog');ed.id='ed';document.body.appendChild(ed);
function cuoi(k){var r={};E.forEach(function(e){if(e.t===k)r[e.k]=e;if(e.t==='x'+k)delete r[e.k]});return r}
window.tinh=function(){t0();var x={};E.forEach(function(e){if(e.t==='xct')x[e.k]=1;if(e.t==='ct')e.rows.forEach(function(r){delete x[r[0]]})});Object.keys(x).forEach(function(k){delete S.ct[k]})};
function von(rc){return rc.reduce(function(t,n){return t+base(n[0],n[1],n[2])*(S.von[n[0]]||0)},0)}
function duoc(rc,cn){return rc.length?Math.max(0,Math.floor(Math.min.apply(null,rc.map(function(n){return (S.ton[cn][n[0]]||0)/base(n[0],n[1],n[2])}))))||0:0}
function nut(a,k,t){return '<button data-cv="'+a+'" data-k="'+esc(k)+'">'+t+'</button> '}
function bg(h,r){return '<div class="so">'+bang(h,r)+'</div>'}
function ds(rc){return rc.map(function(n){return esc(ten(n[0]))+' '+f(n[2])+' '+esc(n[1])}).join(', ')}
function trang(){var cn=+$('cn').value,h='<div class="bar">'+[['pc','Pha chế'],['cb','Chế biến'],['bc','Báo cáo tồn']].map(function(x){return '<button data-cv="sub" data-k="'+x[0]+'" class="'+(sub===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div>';
 if(sub==='pc')h+='<p>'+nut('pc','','+ Công thức pha chế')+'</p>'+Object.keys(S.ct).map(function(k){var c=S.ct[k],v=von(c.nvl),g=so(S.gia[k]);return '<div class="card"><h3>'+esc(c.ten)+'</h3><div>'+ds(c.nvl)+'</div><p>Giá vốn <b>'+f(Math.round(v))+' đ</b>, giá bán '+f(g)+' đ, lãi '+(g&&v?f(Math.round(g-v))+' đ':'chưa đủ giá')+'. Tồn '+CN[cn]+' pha được <b>'+duoc(c.nvl,cn)+' ly</b></p>'+nut('pc',k,'Sửa')+nut('nb',k,'Nhân bản')+nut('xct',k,'Xóa')+'</div>'}).join('');
 if(sub==='cb'){var m=cuoi('cb');h+='<p>'+nut('cb','','+ Công thức chế biến')+'</p>'+Object.keys(m).map(function(k){var c=m[k];return '<div class="card"><h3>'+esc(ten(k))+': 1 mẻ ra '+f(c.y)+' '+esc(dv(k))+'</h3><p>'+ds(c.rc)+'</p>'+nut('che',k,'Chế biến tại '+CN[cn])+nut('cb',k,'Sửa')+nut('xcb',k,'Xóa')+'</div>'}).join('')}
 if(sub==='bc'){var ma=Object.keys(S.items).filter(function(c){return S.ton[cn][c]!=null}),can={};canDat(cn).forEach(function(x){can[x.c]=1});
  h+='<div class="card"><h3>Tồn kho '+CN[cn]+': '+f(Math.round(giatri(cn)))+' đ</h3>'+bg(['Hàng','Tồn','Giá trị (đ)','Tình trạng'],ma.sort(function(a,b){return S.ton[cn][a]-S.ton[cn][b]}).map(function(c){var v=S.ton[cn][c];return '<tr><td>'+esc(ten(c))+'</td><td>'+f(v)+' '+esc(dv(c))+kem(c,v)+'</td><td>'+(S.von[c]?f(Math.round(Math.max(0,v)*S.von[c])):'–')+'</td><td class="'+(v<=0||can[c]?'bad':'')+'">'+(v<0?'Âm kho':v===0?'Hết':can[c]?'Cần đặt':'Đủ')+'</td></tr>'}))+'</div>'}
 $('m').innerHTML=h}
function tq(){var m=$('m'),bar=m.firstElementChild,d=$('ngay').value,ch=xem<0?[0,1]:[xem];
 for(var i=0;i<3;i++)bar.nextElementSibling.remove();
 function dong(t,fn,dvi){var v=ch.map(fn);return '<tr><td>'+t+'</td>'+v.map(function(x){return '<td>'+f(Math.round(x))+dvi+'</td>'}).join('')+(ch.length>1?'<td><b>'+f(Math.round(v[0]+v[1]))+dvi+'</b></td>':'')+'</tr>'}
 function dem(i,fn){return Object.keys(S.ton[i]).filter(function(c){return fn(S.ton[i][c])}).length}
 function ban(i,k){var t=0;S.log.forEach(function(e){if(e.t==='ban'&&e.day===d&&e.cn===i)e.lines.forEach(function(l){t+=k?l[1]*(l[2]||0):l[1]})});return t}
 var u={};ch.forEach(function(i){Object.keys(S.ton[i]).forEach(function(c){var v=S.ton[i][c];if(v>0)u[U(dv(c))]=(u[U(dv(c))]||0)+v})});
 bar.insertAdjacentHTML('afterend','<div class="card">'+bg(['Chỉ số'].concat(ch.map(function(i){return CN[i]}),ch.length>1?['Tổng']:[]),[dong('Giá trị tồn',giatri,' đ'),dong('Mã còn hàng',function(i){return dem(i,function(v){return v>0})},''),dong('Mã âm kho',function(i){return dem(i,function(v){return v<0})},''),dong('Cần đặt',function(i){return canDat(i).length},''),dong('Doanh thu ngày',function(i){return ban(i,1)},' đ'),dong('Số ly bán',function(i){return ban(i)},'')])+'</div><div class="card"><h3>Số lượng tồn theo đơn vị</h3>'+Object.keys(u).sort().map(function(k){return '<span class="chip"><b>'+f(u[k])+'</b> '+esc(k)+'</span>'}).join('')+'</div>')}
window.ve=function(){o();if(tab==='cthuc')trang();if(tab==='tq')tq()};
function hang(c,q){return '<div class="d"><select aria-label="Nguyên liệu"><option value="">Chọn nguyên liệu</option>'+Object.keys(S.items).map(function(i){return '<option value="'+esc(i)+'"'+(i===c?' selected':'')+'>'+esc(ten(i))+' ('+esc(dv(i))+')</option>'}).join('')+'</select><input inputmode="decimal" aria-label="Lượng" value="'+(q||'')+'"></div>'}
function sua(loai,k,copy){var p=loai==='pc',c=p?S.ct[k]:cuoi('cb')[k],rc=c?(p?c.nvl:c.rc):[];
 ed.innerHTML='<h3>Công thức '+(p?'pha chế':'chế biến')+'</h3>'+(p?'<div class="d">Tên món <input id="en" style="flex:1;width:auto" value="'+esc(c?c.ten+(copy?' (bản sao)':''):'')+'"></div><div class="d">Giá bán <input id="eg" inputmode="numeric" value="'+(S.gia[k]||'')+'"></div>':'<p>Thành phẩm và lượng thu được 1 mẻ</p><div id="ra">'+hang(k,c&&c.y)+'</div>')+'<p>Nguyên liệu (theo đơn vị chính)</p><div id="eh">'+(rc.map(function(n){return hang(n[0],r3(base(n[0],n[1],n[2])))}).join('')||hang())+'</div><p>'+nut('them','','+ Thêm dòng')+nut('dong','','Hủy')+'<button class="pri" data-cv="luu" data-k="'+esc(copy?'':k)+'" data-l="'+loai+'">Lưu công thức</button></p>';ed.showModal()}
function doc1(el){return [].map.call(el.querySelectorAll('.d'),function(r){var c=r.querySelector('select').value;return [c,dv(c),so(r.querySelector('input').value)]}).filter(function(x){return x[0]&&x[2]>0})}
document.addEventListener('click',function(e){var b=e.target.closest('[data-cv]');if(!b)return;var a=b.dataset.cv,k=b.dataset.k,cn=+$('cn').value;
 if(a==='sub'){sub=k;ve()}else if(a==='pc'||a==='cb')sua(a,k);else if(a==='nb')sua('pc',k,1);else if(a==='them')$('eh').insertAdjacentHTML('beforeend',hang());else if(a==='dong')ed.close();
 else if(a==='xct'||a==='xcb')hoi('Xóa công thức này?',null,function(){ghi({t:a,k:k})});
 else if(a==='che')hoi('Số mẻ chế biến',1,function(v){var n=so(v),c=cuoi('cb')[k];if(n>0)ghi({t:'nhap',cn:cn,lines:c.rc.map(function(x){return [x[0],-r3(base(x[0],x[1],x[2])*n)]}).concat([[k,r3(c.y*n)]])})});
 else if(a==='luu'){var rc=doc1($('eh'));if(!rc.length)return;
  if(b.dataset.l==='cb'){var r=doc1($('ra'))[0];if(!r)return;ed.close();ghi({t:'cb',k:r[0],y:r[2],rc:rc})}
  else{var n=$('en').value.trim(),g=+$('eg').value.replace(/\D/g,'');if(!n)return;k=k||'CT'+Date.now();ed.close();if(g)E.push({t:'gia',k:k,v:g,id:'g'+Date.now()}),google.script.run.withFailureHandler(loi).KHO_ghi(code,E[E.length-1]);ghi({t:'ct',rows:rc.map(function(x){return [k,n,'',x[0],x[1],x[2]]})})}}});
ve();
})();
