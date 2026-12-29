/* Nấu thêm: cần nấu = order CN1 + order CN2 + bán hôm nay - tồn kho bếp. Dùng biến chung của order.html */
(function(){
var N=null,back='home',goc=ve;
function kho(){return 'nau_'+today()}
function luu(){try{localStorage.setItem(kho(),JSON.stringify({rows:N.rows}))}catch(z){}}
function khoa(s){return nz(String(s)).replace(/olong/g,'o long').replace(/[^a-z0-9]+/g,' ').trim()}
function dong(ten,dv){var k=khoa(ten),r=N.rows.filter(function(r){return khoa(r.n)===k})[0];
  if(!r){r={n:ten,u:dv||'',t:'',c1:'',c2:'',b:''};N.rows.push(r)}return r}
function chuan(q,u){if(u==='ML')return [q/1000,'L'];if(u==='L'||u==='LIT')return [q,'L'];if(u==='GR')return [q/1000,'kg'];if(u==='KG')return [q,'kg'];return [q,un(u)]}
/* lấy số order đã nhập hôm nay của 2 cửa hàng */
function layOrder(mode){
  if(![0,1].some(function(cn){try{return JSON.parse(localStorage.getItem('order_'+mode+'_'+cn)).d===today()}catch(z){return false}}))return; /* không có order: giữ số nhập tay */
  var cu=st.mode;st.mode=mode;
  N.rows.forEach(function(r){r.c1=r.c2=''});
  [0,1].forEach(function(cn){var s={},f=cn?'c2':'c1';
    try{var x=JSON.parse(localStorage.getItem('order_'+mode+'_'+cn));if(x&&x.d===today())s=x.s}catch(z){}
    function cong(ten,q,u){var r=dong(ten,u);if(!r.u)r.u=u;if(r.u!==u){r=dong(ten+' ('+u+')',u)}r[f]=Math.round(((+r[f]||0)+q)*1000)/1000}
    ITEMS.forEach(function(x){var o=s[x.c];if(!o)return;
      if(x.ts){var k=tinh(o);if(k&&k.bich){cong(cot(x),k.bich,'bịch');cong('Cốt sữa',k.bich,'bịch')}}
      else{var q=num(o.o,o.ou);if(q==null)return;var c=chuan(q,o.ou);cong(x.n,c[0],c[1])}})});
  st.mode=cu}
function mo(mode){back=st.p;try{N=JSON.parse(localStorage.getItem(kho()))}catch(z){N=null}
  if(!N)N={rows:[]};layOrder(mode);N.rows=N.rows.filter(function(r){return r.t!==''||r.c1!==''||r.c2!==''||r.b!==''});luu();go('nau')}
function so(v){v=String(v).trim().replace(',','.');return v===''?0:(isNaN(v)||+v<0?null:+v)}
function canNau(r){var t=String(r.t).trim()===''?null:so(r.t),a=so(r.c1),b=so(r.c2),c=so(r.b);
  if(t===null||a===null||b===null||c===null)return null;return Math.max(0,Math.round((a+b+c-t)*100)/100)}
function ketQua(r){var k=canNau(r);return k===null?'Chưa đủ số tồn hoặc số nhập sai':k?'Cần nấu: <b>'+vn(k)+' '+e(r.u)+'</b>':'Đủ, không cần nấu'}
var COT=[['t','Tồn bếp'],['c1','Order CN1'],['c2','Order CN2'],['b','Bán hôm nay']];
function bang(){return N.rows.map(function(r,i){var a=CAT[khoa(r.n)];return '<div class="it"><div class="f"><p style="display:flex;gap:6px;align-items:center"><input style="flex:1;min-width:0;font-weight:700" aria-label="Tên hàng" data-ni="'+i+'" data-nf="n" value="'+e(r.n)+'">'+(r.u?'<span>('+e(r.u)+')</span>':'')+'<button data-nbo="'+i+'" aria-label="Xóa dòng">✕</button></p>'+
  (a?'<img src="'+a+'" alt="Dòng trong sổ" style="max-width:100%;border-radius:6px">':'')+(r.canhBao?'<div id="nc_'+i+'"><small style="color:#b9460a">⚠️ '+e(r.canhBao)+'</small></div>':'')+'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">'+
  COT.map(function(c){return '<label><small>'+c[1]+'</small><input style="width:100%;min-width:0" inputmode="decimal" data-ni="'+i+'" data-nf="'+c[0]+'" value="'+e(r[c[0]])+'"></label>'}).join('')+
  '</div><div class="sg" id="nk_'+i+'">'+ketQua(r)+'</div></div></div>'}).join('')||'<p>Chưa có hàng. Tải ảnh sổ để quét hoặc bấm ＋ Thêm hàng.</p>'}
function tinNau(){var d=today().split('-').reverse().join('/'),a=N.rows.filter(function(r){return canNau(r)>0});
  return '🔥 NẤU THÊM · TÁCH HOA\n📅 Ngày '+d+'\n━━━━━━━━━━━━━━\n'+(a.length?a.map(function(r,i){return (i+1)+'. '+r.n+': '+vn(canNau(r))+' '+r.u}).join('\n'):'✔️ Tồn kho đủ, không cần nấu thêm')}
/* ---- Quét ảnh sổ ngay trên máy (Tesseract.js): không khóa API, ảnh không gửi đi đâu ---- */
var TS='https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js',W=null,ANH=null,CAT={},dang=false;
function bao(t){var x=$('nb');if(x)x.textContent=t}
function napTS(){return window.Tesseract?Promise.resolve():new Promise(function(ok,loi){var c=document.createElement('script');c.src=TS;c.onload=ok;c.onerror=function(){c.remove();loi()};document.head.appendChild(c)})}
function may(){return W?Promise.resolve(W):napTS().then(function(){return Tesseract.createWorker(['vie','eng'],1,{logger:function(m){if(m.status==='recognizing text'&&dang)bao('Đang đọc ảnh… '+Math.round(m.progress*100)+'%')}})}).then(function(w){W=w;return w})}
function veAnh(img,xoay){var r=Math.min(3,2000/Math.max(img.width,img.height)),w=Math.round(img.width*r),h=Math.round(img.height*r),c=document.createElement('canvas'),ng=xoay%180!==0;
  c.width=ng?h:w;c.height=ng?w:h;var g=c.getContext('2d');g.translate(c.width/2,c.height/2);g.rotate(xoay*Math.PI/180);g.drawImage(img,-w/2,-h/2,w,h);return c}
/* đen trắng theo độ sáng từng vùng (chịu được bóng tay), rồi xóa dòng kẻ sổ */
function lamRo(src){var w=src.width,h=src.height,d=src.getContext('2d').getImageData(0,0,w,h),p=d.data,x,y,i,
  xam=new Uint8Array(w*h),T=new Float64Array((w+1)*(h+1)),den=new Uint8Array(w*h),R=Math.max(12,Math.round(Math.max(w,h)/80));
  for(i=0;i<w*h;i++)xam[i]=(p[4*i]*30+p[4*i+1]*59+p[4*i+2]*11)/100;
  for(y=0;y<h;y++){var s=0;for(x=0;x<w;x++){s+=xam[y*w+x];T[(y+1)*(w+1)+x+1]=T[y*(w+1)+x+1]+s}}
  for(y=0;y<h;y++)for(x=0;x<w;x++){var a=Math.max(0,x-R),b=Math.min(w,x+R+1),c=Math.max(0,y-R),z=Math.min(h,y+R+1),
    tb=(T[z*(w+1)+b]-T[c*(w+1)+b]-T[z*(w+1)+a]+T[c*(w+1)+a])/((b-a)*(z-c));den[y*w+x]=xam[y*w+x]<tb*0.85?1:0}
  var xoa=new Uint8Array(w*h);
  function ke(n1,n2,idx,min){for(var m=0;m<n1;m++){var dau=-1;for(var k=0;k<=n2;k++){var on=k<n2&&den[idx(m,k)];if(on&&dau<0)dau=k;if(!on&&dau>=0){if(k-dau>min)for(var j=dau;j<k;j++)xoa[idx(m,j)]=1;dau=-1}}}}
  ke(h,w,function(y,x){return y*w+x},w/8);ke(w,h,function(x,y){return y*w+x},h/8);
  for(i=0;i<w*h;i++){var v=den[i]&&!xoa[i]?0:255;p[4*i]=p[4*i+1]=p[4*i+2]=v;p[4*i+3]=255}
  var o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').putImageData(d,0,0);return o}
function cat(c,b){var le=Math.round((b.y1-b.y0)*0.35),y=Math.max(0,b.y0-le),h=Math.min(c.height,b.y1+le)-y,x=Math.max(0,b.x0-20),w=Math.min(c.width,b.x1+20)-x,
  o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').drawImage(c,x,y,w,h,0,0,w,h);return o.toDataURL('image/jpeg',0.8)}
function capChu(a){a=khoa(a).replace(/ /g,'');var r={};for(var i=0;i<a.length-1;i++){var k=a.substr(i,2);r[k]=(r[k]||0)+1}return r}
function giong(a,b){var x=capChu(a),y=capChu(b),chung=0,tong=0,k;for(k in x){tong+=x[k];if(y[k])chung+=Math.min(x[k],y[k])}for(k in y)tong+=y[k];return tong?2*chung/tong:0}
function dsTen(){var a=N.rows.map(function(r){return {n:r.n,u:r.u}}),co={};a.forEach(function(x){co[khoa(x.n)]=1});
  [{n:'Cốt sữa',u:'bịch'}].concat(ITEMS.map(function(x){return x.ts?{n:cot(x),u:'bịch'}:{n:x.n,u:chuan(0,x.u)[1]}})).forEach(function(x){var k=khoa(x.n);if(!co[k]){co[k]=1;a.push(x)}});return a}
/* tách 1 dòng chữ: tên + số cuối cùng + đơn vị */
function tach(t){var m=t.match(/^(.*?)(\d+(?:[.,]\d+)*)(?!.*\d)\s*([^\d]*)$/);
  var ten=(m?m[1]:t).replace(/(\s+\d+(?:[.,]\d+)*\s*[a-zA-Z]{0,4})+\s*$/,'').replace(/^[^A-Za-zÀ-ỹ]+|[^A-Za-zÀ-ỹ)]+$/g,'');
  var dv=m?m[3].replace(/[^A-Za-zÀ-ỹ ]/g,' ').trim():'';if(dv.length>6)dv='';return {ten:ten,so:m?m[2]:'',dv:dv}}
function docSo(w,sach,tu){var b=tu.bbox,le=6,o={left:Math.max(0,b.x0-le),top:Math.max(0,b.y0-le)};
  o.width=Math.min(sach.width,b.x1+le)-o.left;o.height=Math.min(sach.height,b.y1+le)-o.top;
  return w.setParameters({tessedit_char_whitelist:'0123456789.,',tessedit_pageseg_mode:'7'}).then(function(){return w.recognize(sach,{rectangle:o})}).then(function(r){return r.data.text.replace(/[^\d.,]/g,'').replace(/^[.,]+|[.,]+$/g,'')})}
function quet(){if(!ANH||dang)return;dang=true;CAT={};var goc_=veAnh(ANH.img,ANH.xoay),sach,w;bao('Đang chuẩn bị máy đọc (lần đầu tải khoảng vài MB)…');
  var x=$('ni');x.src=goc_.toDataURL('image/jpeg',0.8);x.hidden=false;N.anh=x.src;
  may().then(function(m){w=m;sach=lamRo(goc_);return w.setParameters({tessedit_char_whitelist:'',tessedit_pageseg_mode:'4',preserve_interword_spaces:'1'})})
  .then(function(){return w.recognize(sach,{},{blocks:true})}).then(function(kq){
    var dong_=[];(kq.data.blocks||[]).forEach(function(b){b.paragraphs.forEach(function(p){p.lines.forEach(function(l){dong_.push(l)})})});
    var ds=dsTen(),ra=[],i=0;
    function tiep(){var l=dong_[i++];if(!l)return Promise.resolve();var t=tach(l.text.replace(/[|\[\]_~=]+/g,' ').replace(/\s+/g,' ').trim());
      var tot=null,diem=0;ds.forEach(function(d){var g=giong(t.ten,d.n);if(g>diem){diem=g;tot=d}});
      var khop=diem>=0.6;if(t.ten.replace(/[^A-Za-zÀ-ỹ]/g,'').length<3||(!khop&&!t.so))return tiep();
      var muc={ten:khop?tot.n:t.ten,u:khop?tot.u:t.dv,so:t.so,dv:t.dv,anh:cat(goc_,l.bbox),loi:[]};ra.push(muc);
      if(!khop)muc.loi.push('Tên lạ, sửa tên hoặc bấm ✕');else if(diem<0.85)muc.loi.push('Tên đọc được: "'+t.ten+'"');
      var tu=l.words.filter(function(q){return t.so&&q.text.indexOf(t.so)>=0}).pop();
      if(!tu){muc.loi.push('Chưa đọc được số, hãy nhập');muc.so='';return tiep()}
      return docSo(w,sach,tu).then(function(s2){if(s2!==t.so)muc.loi.push('Hai lần đọc khác nhau: '+t.so+(s2?' / '+s2:' / không rõ'));else if(tu.confidence<80)muc.loi.push('Máy đọc chưa chắc số này');return tiep()})}
    return tiep().then(function(){dien(ra)})})
  .catch(function(z){console.error(z);bao('Không quét được. Kiểm tra mạng rồi thử lại, hoặc bấm ＋ Thêm hàng để nhập tay.')})
  .then(function(){dang=false})}
function dien(ra){if(!ra.length)return bao('Không đọc được dòng nào, bảng cũ vẫn giữ nguyên. Chụp thẳng, đủ sáng, hoặc bấm Xoay ảnh.');N.rows=N.rows.filter(function(r){return r.c1!==''||r.c2!==''||r.b!==''});N.rows.forEach(function(r){r.t='';r.canhBao=''});
  var thay_={};ra.forEach(function(m){var r=dong(m.ten,m.u),k=khoa(r.n),t=m.so;
    if(/^(ml|g|gr)$/i.test(m.dv)&&/^\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,'');
    if(m.dv&&r.u&&khoa(m.dv)!==khoa(r.u))m.loi.push('Sổ ghi đơn vị "'+m.dv+'", đổi số sang '+r.u);
    if(thay_[k])m.loi.push('Món này có 2 dòng, dòng trước đọc là '+(r.t||'trống'));
    thay_[k]=1;r.t=t;r.canhBao=m.loi.join('. ');CAT[k]=m.anh});
  luu();if(st.p!=='nau')return;$('nl').innerHTML=bang();
  var n=N.rows.filter(function(r){return r.canhBao}).length;
  bao('Đã đọc '+ra.length+' dòng'+(n?', '+n+' dòng cần kiểm tra (chữ cam)':'')+'. So từng số với ảnh trước khi xác nhận.')}
function xemAnh(file){var img=new Image();img.onload=function(){ANH={img:img,xoay:0};quet()};img.onerror=function(){bao('Không mở được ảnh này, hãy chọn ảnh JPG hoặc PNG.')};img.src=URL.createObjectURL(file)}
ve=function(){
  if(st.p!=='nau'&&st.p!=='nautin'){goc();
    if(st.p==='home')$('m').insertAdjacentHTML('beforeend','<button class="big" style="background:#2f7d4f" data-nau="mai">🔥 Nấu thêm</button>');
    if(st.p==='zalo'&&A)$('b').querySelector('.bar div').insertAdjacentHTML('beforeend','<button data-nau="'+st.mode+'">🔥 Nấu thêm</button>');
    return}
  $('h').innerHTML='<button data-nb>‹</button><span>Tách Hoa · Nấu thêm</span>';
  if(st.p==='nau'){$('m').innerHTML='<p><label class="big" style="text-align:center">📷 Tải ảnh sổ để quét số tồn<input type="file" accept="image/*" id="nf" hidden></label></p><p><small>Chụp thẳng từ trên, đủ sáng, chữ đầy khung hình.</small></p><p id="nb" role="status"></p><img id="ni" alt="Ảnh sổ" style="width:100%;border-radius:12px"'+(N.anh?' src="'+N.anh+'"':' hidden')+'><p><button data-nxoay>↻ Xoay ảnh và quét lại</button></p><p><small>Cần nấu = Order CN1 + Order CN2 + Bán hôm nay − Tồn bếp. Ô order và bán để trống tính là 0.</small></p><div id="nl">'+bang()+'</div><button data-nt>＋ Thêm hàng</button> <button data-nx>Xóa bảng</button>';
    $('b').innerHTML='<div class="bar"><div><button class="pri" data-nok>✅ Xác nhận đúng</button></div></div>'}
  else{$('m').innerHTML='<textarea id="z">'+e(tinNau())+'</textarea>';$('b').innerHTML='<div class="bar"><div><button data-nb>‹ Sửa</button><button class="pri" data-nc>📋 Sao chép gửi Zalo</button></div></div>'}};
document.addEventListener('change',function(ev){var t=ev.target;if(t.id==='nf'&&t.files[0]){xemAnh(t.files[0]);t.value=''}
  else if(t.dataset.nf==='n'){var r=N.rows[t.dataset.ni],cu=khoa(r.n),moi=t.value.trim();if(!moi){t.value=r.n;return}r.n=moi;CAT[khoa(moi)]=CAT[cu];r.canhBao='';luu();$('nl').innerHTML=bang()}});
document.addEventListener('input',function(ev){var d=ev.target.dataset;if(d.ni==null||d.nf==='n')return;N.rows[d.ni][d.nf]=ev.target.value;if(d.nf==='t'){N.rows[d.ni].canhBao='';var c=$('nc_'+d.ni);if(c)c.remove()}luu();$('nk_'+d.ni).innerHTML=ketQua(N.rows[d.ni])});
document.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.nau)mo(d.nau);
  else if('nxoay' in d){if(!ANH)return bao('Hãy tải ảnh trước.');ANH.xoay=(ANH.xoay+90)%360;quet()}
  else if('nbo' in d){N.rows.splice(d.nbo,1);luu();$('nl').innerHTML=bang()}
  else if('nb' in d)go(st.p==='nautin'?'nau':back);
  else if('nt' in d){var t=prompt('Tên hàng');if(!t)return;var u=prompt('Đơn vị (bịch, L, kg...)','bịch');dong(t.trim(),(u||'').trim());luu();$('nl').innerHTML=bang()}
  else if('nx' in d){if(confirm('Xóa toàn bộ bảng nấu thêm?')){N={rows:[]};CAT={};ANH=null;luu();ve()}}
  else if('nok' in d){var loi=N.rows.filter(function(r){return canNau(r)===null}).map(function(r){return r.n});
    if(!N.rows.length)return alert('Bảng đang trống.');if(loi.length)return alert('Kiểm tra lại số ở:\n• '+loi.join('\n• '));var nghi=N.rows.filter(function(r){return r.canhBao}).map(function(r){return r.n});
    if(nghi.length&&!confirm('Các món này máy đọc chưa chắc:\n• '+nghi.join('\n• ')+'\n\nBạn đã so lại đúng chưa?'))return;go('nautin')}
  else if('nc' in d){var z=$('z'),ok=function(){b.textContent='✓ Đã sao chép, mở Zalo và dán'},cu=function(){z.select();document.execCommand('copy')?ok():b.textContent='Giữ vào ô chữ để chép'};navigator.clipboard?navigator.clipboard.writeText(z.value).then(ok,cu):cu()}});
ve();
})();
