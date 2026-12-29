/* Nấu thêm: cần nấu = order CN1 + order CN2 + bán hôm nay - tồn kho bếp. Dùng biến chung của order.html */
(function(){
var N=null,back='home',goc=ve;
function kho(){return 'nau2_'+today()}
/* đúng thứ tự dòng trong sổ Báo cáo nấu: [tên, đơn vị sổ, mã hàng order, từ khóa tên lạ trong tin Zalo] */
var SO=[['Phô mai viên','viên','NVLPHOMAIVIEN'],['Thạch pha lê lá dứa','viên','4Z66AH5YAMB8'],['Thạch pha lê trắng','viên','NVLPHALE'],
['Cherry','viên','','cherry'],['PMT (phô mai tươi)','viên','3A9VUM43LTB8','pmt'],['Sốt trứng muối','kg','NVLSOTTM'],['Nước đường','L','NVLDUONG'],
['Trà sữa truyền thống','L','7KYM5QBAMKAS'],['Trà sữa ô lông nhài','L','6PNUVLNVK2B6'],['Trà sữa ô lông','L','3BUUPDRPESAT'],['Trà sữa gạo rang','L','5YDTMM7ZUFAF'],
['Trà trái cây','L','7BX2NKAZWXAX'],['Sen','túi','3YDTRH63ATA8'],['Café','chai','3JRT5LG94TAE'],['Sốt khoai mật','kg','739R4NTRCEAY','khoai mat']];
var ANH='';
function luu(){try{localStorage.setItem(kho(),JSON.stringify(N))}catch(z){}}
function chuan(q,u){if(u==='ML')return [q/1000,'L'];if(u==='L'||u==='LIT')return [q,'L'];if(u==='GR')return [q/1000,'kg'];if(u==='KG')return [q,'kg'];return [q,un(u)]}
function tron(v){return Math.round(v*1000)/1000}
/* order hôm nay của 2 cửa hàng, quy về đơn vị của sổ; không có order thì giữ số nhập tay */
function layOrder(mode){var cu=st.mode;st.mode=mode;
  [0,1].forEach(function(cn){var s=null;try{var x=JSON.parse(localStorage.getItem('order_'+mode+'_'+cn));if(x&&x.d===today())s=x.s}catch(z){}
    if(!s)return;var f=cn?'c2':'c1';
    SO.forEach(function(d,i){var r=N.r[i],tong=0,co=false;r[f]='';r['l'+f]='';
      ITEMS.forEach(function(x){if(x.c!==d[2]&&!(d[3]&&x.c==='dan:'+d[3]))return;var o=s[x.c];if(!o)return;
        if(x.ts){var k=tinh(o);if(k){tong+=k.can;co=true}return}
        var q=num(o.o,o.ou);if(q==null)return;var c=chuan(q,o.ou),dv=c[1];if(d[1]==='túi'&&nz(dv)==='bich')dv='túi';
        if(nz(dv)!==nz(d[1])){r['l'+f]=CH[cn].split(' ')[0]+' order '+vn(q)+' '+un(o.ou)+', sổ tính '+d[1]+': tự nhập';return}
        tong+=c[0];co=true});
      if(co)r[f]=String(tron(tong))})});
  st.mode=cu}
function moi(){return {r:SO.map(function(){return {t:'',c1:'',c2:'',b:''}})}}
function mo(mode){back=st.p;try{N=JSON.parse(localStorage.getItem(kho()))}catch(z){N=null}
  if(!N||!N.r)N=moi();layOrder(mode);luu();go('nau')}
function so(v){v=String(v).trim().replace(',','.');return v===''?0:(isNaN(v)||+v<0?null:+v)}
function canNau(r){if(String(r.t).trim()==='')return null;var t=so(r.t),a=so(r.c1),b=so(r.c2),c=so(r.b);
  if(t===null||a===null||b===null||c===null)return null;return Math.max(0,tron(a+b+c-t))}
function ketQua(i){var r=N.r[i],k=canNau(r);return k===null?'<small>'+(String(r.t).trim()===''?'Chưa có tồn':'Số nhập sai')+'</small>':k?'<b style="color:#b9460a">Nấu '+vn(k)+' '+SO[i][1]+'</b>':'Đủ'}
var COT=[['t','Tồn cuối'],['b','Bán hôm nay'],['c1','Order CN1'],['c2','Order CN2']];
function bang(){return SO.map(function(d,i){var r=N.r[i],l=[r.lc1,r.lc2].filter(Boolean);
  return '<div class="it"><div class="f"><p style="display:flex;justify-content:space-between;gap:8px;margin:0 0 4px;padding-top:10px"><b>'+d[0]+' ('+d[1]+')</b><span id="nk_'+i+'">'+ketQua(i)+'</span></p>'+
  '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">'+COT.map(function(c){return '<label><small>'+c[1]+'</small><input style="width:100%;min-width:0" inputmode="decimal" data-ni="'+i+'" data-nf="'+c[0]+'" value="'+e(r[c[0]])+'"></label>'}).join('')+'</div>'+
  (l.length?'<small style="color:#b9460a">'+l.map(e).join('<br>')+'</small>':'')+'</div></div>'}).join('')}
function tinNau(){var d=today().split('-').reverse().join('/'),a=[],thieu=[];
  SO.forEach(function(x,i){var k=canNau(N.r[i]);if(k===null)thieu.push(x[0]);else if(k>0)a.push((a.length+1)+'. '+x[0]+': '+vn(k)+' '+x[1])});
  return '🔥 NẤU THÊM · TÁCH HOA\n📅 Ngày '+d+'\n━━━━━━━━━━━━━━\n'+(a.length?a.join('\n'):thieu.length?'Chưa có món cần nấu trong số đã nhập':'✔️ Tồn đủ, không cần nấu thêm')+(thieu.length?'\n\n⚠️ Chưa tính được: '+thieu.join(', '):'')}
function xemAnh(file){if(ANH)URL.revokeObjectURL(ANH);ANH=URL.createObjectURL(file);ve()}
ve=function(){
  if(st.p!=='nau'&&st.p!=='nautin'){goc();
    if(st.p==='home')$('m').insertAdjacentHTML('beforeend','<button class="big" style="background:#2f7d4f" data-nau="mai">🔥 Nấu thêm</button>');
    if(st.p==='zalo'&&A)$('b').querySelector('.bar div').insertAdjacentHTML('beforeend','<button data-nau="'+st.mode+'">🔥 Nấu thêm</button>');
    return}
  $('h').innerHTML='<button data-nb>‹</button><span>Tách Hoa · Nấu thêm</span>';
  if(st.p==='nau'){$('m').innerHTML='<p><label class="big" style="text-align:center">📷 Mở ảnh sổ để xem khi nhập<input type="file" accept="image/*" id="nf" hidden></label></p>'+
    (ANH?'<div style="position:sticky;top:0;max-height:38vh;overflow:auto;background:#eef5f9;z-index:1"><img id="ni" src="'+ANH+'" alt="Ảnh sổ (chạm để phóng to)" style="width:100%"></div>':'')+
    '<p><small>Cần nấu = Order CN1 + Order CN2 + Bán hôm nay − Tồn cuối.</small></p><div id="nl">'+bang()+'</div><button data-nx>Xóa số đã nhập</button>';
    $('b').innerHTML='<div class="bar"><div><button class="pri" data-nok>✅ Xác nhận đúng</button></div></div>'}
  else{$('m').innerHTML='<textarea id="z">'+e(tinNau())+'</textarea>';$('b').innerHTML='<div class="bar"><div><button data-nb>‹ Sửa</button><button class="pri" data-nc>📋 Sao chép gửi Zalo</button></div></div>'}};
document.addEventListener('change',function(ev){var t=ev.target;if(t.id==='nf'&&t.files[0])xemAnh(t.files[0])});
document.addEventListener('input',function(ev){var d=ev.target.dataset;if(d.ni==null||!d.nf)return;N.r[d.ni][d.nf]=ev.target.value;luu();$('nk_'+d.ni).innerHTML=ketQua(+d.ni)});
document.addEventListener('click',function(ev){if(ev.target.id==='ni'){ev.target.style.width=ev.target.style.width==='100%'?'260%':'100%';return}
  var b=ev.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.nau)mo(d.nau);
  else if('nb' in d)go(st.p==='nautin'?'nau':back);
  else if('nx' in d){if(confirm('Xóa số Tồn cuối và Bán đã nhập?')){N.r.forEach(function(r){r.t=r.b=''});luu();ve()}}
  else if('nok' in d){if(N.r.every(function(r){return canNau(r)===null}))return alert('Chưa nhập số Tồn cuối nào.');go('nautin')}
  else if('nc' in d){var z=$('z'),ok=function(){b.textContent='✓ Đã sao chép, mở Zalo và dán'},cu=function(){z.select();document.execCommand('copy')?ok():b.textContent='Giữ vào ô chữ để chép'};navigator.clipboard?navigator.clipboard.writeText(z.value).then(ok,cu):cu()}});
ve();
})();
