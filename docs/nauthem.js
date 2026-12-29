/* Nấu thêm: cần nấu = order CN1 + order CN2 + bán hôm nay - tồn kho bếp. Dùng biến chung của order.html */
(function(){
var N=null,back='home',goc=ve;
function kho(){return 'nau2_'+today()}
/* đúng thứ tự dòng trong sổ Báo cáo nấu: [tên, đơn vị sổ, mã hàng order, từ khóa tên lạ trong tin Zalo] */
var SO=[['Phô mai viên','viên','NVLPHOMAIVIEN'],['Thạch pha lê lá dứa','viên','4Z66AH5YAMB8'],['Thạch pha lê trắng','viên','NVLPHALE'],
['Cherry','viên','','cherry'],['PMT (phô mai tươi)','viên','3A9VUM43LTB8','pmt'],['Sốt trứng muối','kg','NVLSOTTM'],['Nước đường','L','NVLDUONG'],
['Trà sữa truyền thống','L','7KYM5QBAMKAS'],['Trà sữa ô lông nhài','L','6PNUVLNVK2B6'],['Trà sữa ô lông','L','3BUUPDRPESAT'],['Trà sữa gạo rang','L','5YDTMM7ZUFAF'],
['Trà trái cây','L','7BX2NKAZWXAX'],['Sen','túi','3YDTRH63ATA8'],['Café','chai','3JRT5LG94TAE'],['Sốt khoai mật','kg','739R4NTRCEAY','khoai mat']];
var ANH='',TB='',dang=false;
function luu(){try{localStorage.setItem(kho(),JSON.stringify(N))}catch(z){}}
function chuan(q,u){if(u==='ML')return [q/1000,'L'];if(u==='L'||u==='LIT')return [q,'L'];if(u==='GR')return [q/1000,'kg'];if(u==='KG')return [q,'kg'];return [q,un(u)]}
function tron(v){return Math.round(v*1000)/1000}
/* Nguồn order làm gần nhất: 'tay' (Order ngày mai) hoặc 'dan' (Dán tin Zalo). Chỉ lấy 1 nguồn, không gộp */
var vuaDan=false,lo=false;
function nguon(){try{var n=JSON.parse(localStorage.getItem('nguon_'+today()));return n&&n.s?n:null}catch(z){return null}}
var goc_save=save,goc_load=load;
save=function(){goc_save();if(st.mode!=='mai')return;var dan=st.p==='dan';if(dan)vuaDan=true;var k=vuaDan?'dan':'tay',n=nguon();
  if(!n||n.k!==k||(dan&&!lo))n={k:k,s:[null,null]};
  if(dan&&!lo){lo=true;setTimeout(function(){lo=false},0)}
  n.s[st.cn]=S;n.t=Date.now();try{localStorage.setItem('nguon_'+today(),JSON.stringify(n))}catch(z){}};
/* mở order nhập tay thì không kéo theo số của tin đã dán */
load=function(){goc_load();if(st.mode==='mai'&&st.p!=='dan'&&!vuaDan)Object.keys(S).forEach(function(c){if('dan' in S[c])delete S[c]})};
document.addEventListener('click',function(ev){var b=ev.target.closest('button');if(b&&b.dataset.mode)vuaDan=false},true);
/* order ngày mai của 2 cửa hàng, quy về đơn vị của sổ */
function layOrder(){var cu=st.mode,n=nguon(),moiN=n&&N.moc!==n.t;st.mode='mai';
  [0,1].forEach(function(cn){var s=null,f=cn?'c2':'c1';
    if(n)s=n.s[cn];else try{var x=JSON.parse(localStorage.getItem('order_mai_'+cn));if(x&&x.d===today())s=x.s}catch(z){}
    if(moiN)N.r.forEach(function(r){r[f]='';r['l'+f]=''});
    if(!s)return;
    SO.forEach(function(d,i){var r=N.r[i],tong=0,co=false;r[f]='';r['l'+f]='';
      ITEMS.forEach(function(x){if(x.c!==d[2]&&!(d[3]&&x.c==='dan:'+d[3]))return;var o=s[x.c];if(!o)return;
        if(x.ts){var k=tinh(o);if(k){tong+=k.can;co=true}return}
        var q=num(o.o,o.ou);if(q==null)return;var c=chuan(q,o.ou),dv=c[1];if(d[1]==='túi'&&nz(dv)==='bich')dv='túi';
        if(nz(dv)!==nz(d[1])){r['l'+f]=CH[cn].split(' ')[0]+' order '+vn(q)+' '+un(o.ou)+', sổ tính '+d[1]+': tự nhập';return}
        tong+=c[0];co=true});
      if(co)r[f]=String(tron(tong))})});
  if(n)N.moc=n.t;N.k=n?n.k:'';st.mode=cu}
function moi(){return {r:SO.map(function(){return {t:'',c1:'',c2:'',b:''}})}}
function mo(){back=st.p;try{N=JSON.parse(localStorage.getItem(kho()))}catch(z){N=null}
  if(!N||!N.r)N=moi();layOrder();luu();go('nau')}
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
/* thu nhỏ ảnh, gửi /api/docso, điền cột Tồn cuối; lỗi thì giữ nguyên số đang có */
function quet(file){if(dang)return;var url=URL.createObjectURL(file),img=new Image();
  img.onerror=function(){TB='Không mở được ảnh, hãy chọn JPG hoặc PNG.';ve()};
  img.onload=function(){var k=Math.min(1,2000/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    ANH=url;dang=true;TB='Đang đọc ảnh…';ve();
    fetch('/api/docso',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({anh:c.toDataURL('image/jpeg',0.85).split(',')[1],hang:SO.map(function(d){return d[0]+' ('+d[1]+')'})})})
    .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.err||'Lỗi '+r.status);return j})})
    .then(function(j){var thieu=0;SO.forEach(function(d,i){var v=String(j.so[i]).trim().replace('.',',');if(!/^\d+(,\d+)?$/.test(v)){v='';thieu++}N.r[i].t=v});luu();
      TB='Đã điền Tồn cuối'+(thieu?', còn '+thieu+' dòng trống cần nhập tay':'')+'. So lại với ảnh, rồi nhập Bán hôm nay.'})
    .catch(function(z){TB='Chưa quét được: '+z.message+' Bạn nhập tay Tồn cuối theo ảnh.'})
    .then(function(){dang=false;if(st.p==='nau')ve()})};
  img.src=url}
ve=function(){
  if(st.p!=='nau'&&st.p!=='nautin'){goc();
    if(st.p==='home')$('m').insertAdjacentHTML('beforeend','<button class="big" style="background:#2f7d4f" data-nau="mai">🔥 Nấu thêm</button>');
    if(st.p==='zalo'&&A&&st.mode==='mai')$('b').querySelector('.bar div').insertAdjacentHTML('beforeend','<button data-nau="mai">🔥 Nấu thêm</button>');
    return}
  $('h').innerHTML='<button data-nb>‹</button><span>Tách Hoa · Nấu thêm</span>';
  if(st.p==='nau'){$('m').innerHTML='<p><label class="big" style="text-align:center">📷 Tải ảnh sổ để quét Tồn cuối<input type="file" accept="image/*" id="nf" hidden></label></p><p id="nb" role="status">'+e(TB)+'</p>'+
    (ANH?'<div style="position:sticky;top:0;max-height:38vh;overflow:auto;background:#eef5f9;z-index:1"><img id="ni" src="'+ANH+'" alt="Ảnh sổ (chạm để phóng to)" style="width:100%"></div>':'')+
    '<p><small>Cần nấu = Order CN1 + Order CN2 + Bán hôm nay − Tồn cuối.'+(N.k?'<br>Số order đang lấy từ: <b>'+(N.k==='dan'?'Dán tin Zalo':'Order ngày mai')+'</b>':'')+'</small></p><div id="nl">'+bang()+'</div><button data-nx>Xóa số đã nhập</button>';
    $('b').innerHTML='<div class="bar"><div><button class="pri" data-nok>✅ Xác nhận đúng</button></div></div>'}
  else{$('m').innerHTML='<textarea id="z">'+e(tinNau())+'</textarea>';$('b').innerHTML='<div class="bar"><div><button data-nb>‹ Sửa</button><button class="pri" data-nc>📋 Sao chép gửi Zalo</button></div></div>'}};
document.addEventListener('change',function(ev){var t=ev.target;if(t.id==='nf'&&t.files[0]){quet(t.files[0]);t.value=''}});
document.addEventListener('input',function(ev){var d=ev.target.dataset;if(d.ni==null||!d.nf)return;N.r[d.ni][d.nf]=ev.target.value;luu();$('nk_'+d.ni).innerHTML=ketQua(+d.ni)});
document.addEventListener('click',function(ev){if(ev.target.id==='ni'){ev.target.style.width=ev.target.style.width==='100%'?'260%':'100%';return}
  var b=ev.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.nau)mo();
  else if('nb' in d)go(st.p==='nautin'?'nau':back);
  else if('nx' in d){if(confirm('Xóa số Tồn cuối và Bán đã nhập?')){N.r.forEach(function(r){r.t=r.b=''});luu();ve()}}
  else if('nok' in d){if(N.r.every(function(r){return canNau(r)===null}))return alert('Chưa nhập số Tồn cuối nào.');go('nautin')}
  else if('nc' in d){var z=$('z'),ok=function(){b.textContent='✓ Đã sao chép, mở Zalo và dán'},cu=function(){z.select();document.execCommand('copy')?ok():b.textContent='Giữ vào ô chữ để chép'};navigator.clipboard?navigator.clipboard.writeText(z.value).then(ok,cu):cu()}});
ve();
})();
