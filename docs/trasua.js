/* 1) Trang chủ: nút xử lý nhanh to, nổi bật. 2) Đặt hàng: trà sữa tính theo bịch cốt trà / cốt sữa.
   1 mẻ = cốt trà 3200 ml + cốt sữa 1400 ml = 4600 ml. Có tồn thì lấy số bán - tồn, chưa có tồn thì lấy số bán.
   Không phụ thuộc nút gạt tồn kho. */
(function(){
var V=window.DV;if(!V||window.TS_ON)return;window.TS_ON=1;var CAT=V.cat,ME=4600,SH=[null,null],DANG=[0,0];
function nm(c){return (CAT[c]||{n:c}).n}
function laTS(c){return !!CAT[c]&&!CAT[c].off&&/^trà sữa/i.test(nm(c))}
function hoa(t){return t.charAt(0).toUpperCase()+t.slice(1)}
function lit(ml){return V.num(ml/1000,2)+' L'}
function e(s){return String(s).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function $(s){return document.querySelector(s)}
function state(cn){var list=null,ton={},day={},gi={},b=null;(window.E||[]).forEach(function(x){
 if(x.t==='dhl'&&x.cn===cn)list=x.codes;else if(x.t==='tn'&&x.cn===cn)for(var c in x.vals){ton[c]=x.vals[c];day[c]=x.day}
 else if(x.t==='gi'&&x.cn===cn)gi[x.day]=x;else if(x.t==='xgi')Object.keys(gi).forEach(function(k){if(gi[k].id===x.ref)delete gi[k]})});
 var d=Object.keys(gi).sort().pop();if(d){b={};gi[d].rows.forEach(function(r){b[r[0]]=(b[r[0]]||0)+r[1]})}
 return {list:list,ton:ton,day:day,ban:b}}
/* tồn từ trang tính: ngày gần nhất (14 ngày) đã có số Xuất */
function goi(q,ok,no){google.script.run.withSuccessHandler(ok).withFailureHandler(no).KHO_sheet(window.code,q)}
function tai(cn){if(DANG[cn]||!window.code||!window.NH_sheet)return;DANG[cn]=1;var du=null;
 function xong(x){SH[cn]=x;DANG[cn]=0;ve1()}
 function lay(R,d){return {m:window.NH_sheet.ton(R),day:d.split('/').reverse().join('-')}}
 function thu(n){if(n>13)return xong(du||{m:{}});var d=new Date(Date.now()-n*864e5).toLocaleDateString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).split('-').reverse().join('/');
  goi({a:'doc',cn:cn,ngay:d},function(R){if(R.some(function(r){return r.xuat!==''}))return xong(lay(R,d));if(!du&&R.some(function(r){return r.dau!==''}))du=lay(R,d);thu(n+1)},
   function(x){if(/ngày/i.test(x.message))thu(n+1);else xong({m:{}})})}
 goi({a:'xem',cn:cn},function(u){if(!u)return xong({m:{}});thu(0)},function(){xong({m:{}})})}
function tinh(cn){var s=state(cn),sh=SH[cn],codes=(s.list||'7KYM5QBAMKAS 6PNUVLNVK2B6 3BUUPDRPESAT 5YDTMM7ZUFAF'.split(' ')).filter(laTS);
 Object.keys(s.ban||{}).forEach(function(c){if(laTS(c)&&s.ban[c]>0&&codes.indexOf(c)<0)codes.push(c)});
 return codes.map(function(c){var t=s.ton[c],x=sh&&sh.m[c],ton=null;
  if(x&&!(t&&s.day[c]>=sh.day)){if(x.u)ton=V.toBase(c,x.u,x.q)}else if(t)ton=V.toBase(c,t[1],t[0]);
  var ban=s.ban?(s.ban[c]||0):null,me=ban==null?null:Math.max(0,Math.ceil(Math.max(0,ban-Math.max(0,ton||0))/ME-1e-6));
  return {n:hoa(nm(c)),goc:nm(c),ban:ban,ton:ton,me:me}})}
function tong(L){return L.reduce(function(a,r){return a+(r.me||0)},0)}
function o(so,ten){return '<div class="ts-o"><b>'+so+'</b><span>'+ten+'</span></div>'}
function hop(L){var n=tong(L),co=L.some(function(r){return r.me!=null});
 return '<h4>🧋 Trà sữa</h4><small>1 bịch cốt trà 3.200 ml + 1 bịch cốt sữa 1.400 ml = 4,6 L trà sữa</small>'+L.map(function(r){
  return '<div class="ts-r"><div class="ts-t">'+e(r.n)+'</div><div class="ts-s"><span>Số bán <b>'+(r.ban==null?'chưa có':lit(r.ban))+'</b></span>'+
  (r.ton==null?'':'<span class="ts-ton'+(r.ton<0?' am':'')+'">Tồn còn <b>'+lit(r.ton)+'</b></span>')+'</div>'+
  (r.me==null?'':r.me?'<div class="ts-g">'+o(r.me,'bịch cốt trà')+o(r.me,'bịch cốt sữa')+'</div><div class="ts-q">Pha được '+lit(r.me*ME)+' trà sữa</div>':'<div class="ts-q">'+(r.ban?'Tồn đủ, không cần pha thêm':'Chưa bán, không cần pha')+'</div>')+'</div>'}).join('')+
  (co?'<div class="ts-sum">Tổng: <b>'+n+'</b> bịch cốt trà · <b>'+n+'</b> bịch cốt sữa · <b>'+lit(n*ME)+'</b></div>':'')}
var MARK='🧋 PHA TRÀ SỮA';
function zalo(z,L){var t=z.value.split('\n\n'+MARK)[0].split('\n').filter(function(l){return !L.some(function(r){return l.indexOf('• '+r.n+':')===0||l.indexOf('• '+hoa(r.goc)+':')===0})}).join('\n').replace(/\n\n🥤 TRÀ SỮA & TRÀ(?=\n\n|$)/,'');
 var D=L.filter(function(r){return r.me!=null}),n=tong(D);
 if(D.length)t+='\n\n'+MARK+'\n'+D.map(function(r){return '• '+r.n+': '+(r.me?r.me+' bịch cốt trà + '+r.me+' bịch cốt sữa = '+lit(r.me*ME):'không cần pha')+' (bán '+lit(r.ban)+(r.ton==null?'':', tồn '+lit(r.ton))+')'}).join('\n')+'\nTổng: '+n+' bịch cốt trà, '+n+' bịch cốt sữa = '+lit(n*ME);
 if(z.value!==t)z.value=z._gon=t}
function dat(){var card=$('#nh-card');if(!card)return;var cn=card.querySelector('[data-nh2="cn1"].pri')?1:0;
 if(!SH[cn])tai(cn);
 var L=tinh(cn);if(!L.length)return;var box=card.querySelector('.ts-box'),h=hop(L),tw=card.querySelector('.tw');
 if(!box){box=document.createElement('div');box.className='ts-box';card.insertBefore(box,tw)}
 if(box._h!==h){box._h=h;box.innerHTML=h}
 if(tw){var rows=[].slice.call(tw.querySelectorAll('tr'));rows.forEach(function(r){var td=r.querySelector('td');if(td&&L.some(function(x){return td.firstChild&&td.firstChild.textContent===x.goc}))r.hidden=true});
  rows.forEach(function(r,i){var th=r.querySelector('th');if(!th||th.textContent!=='Trà sữa & trà')return;var j=i+1;while(rows[j]&&rows[j].hidden)j++;if(!rows[j]||rows[j].querySelector('th'))r.hidden=true})}
 var z=$('#nh-z');if(z)zalo(z,L)}
function home(){var go=$('#m .bh-go[data-nh]');if(!go||go.dataset.to)return;go.dataset.to=1;
 var M={dh:['🛒','Đặt hàng ngày mai','Xem số bán, tính số cần đặt'],kho:['📥','Nhập hàng','Ghi phiếu nhập kho'],zl:['💬','Nhập hàng từ Zalo','Dán tin nhắn, xuất file nhập mua']};
 [].forEach.call(go.querySelectorAll('button'),function(b){var a=M[b.dataset.bhgo||b.dataset.nh2];if(a)b.innerHTML='<i aria-hidden="true">'+a[0]+'</i><span><b>'+a[1]+'</b><small>'+a[2]+'</small></span>'})}
var hen=0;function ve1(){if(hen)return;hen=setTimeout(function(){hen=0;try{home();dat()}catch(x){console.error(x)}})}
var B='#m .bh-go[data-nh]',D=B+' button[data-bhgo="dh"]',css=document.createElement('style');css.textContent=
B+'{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 0 16px}'+B+' button{display:flex;align-items:center;gap:12px;min-width:0;min-height:96px;padding:16px;text-align:left;border:0;border-radius:18px;color:#fff;background:linear-gradient(135deg,#1d6a94,#0f4263);box-shadow:0 6px 16px rgba(15,66,99,.28)}'+
B+' button *{pointer-events:none}'+B+' i{font-style:normal;font-size:34px;line-height:1}'+B+' span{display:block;min-width:0}'+B+' b{display:block;font-size:18px;line-height:1.25}'+B+' small{display:block;margin-top:4px;font-size:12.5px;font-weight:400;color:inherit;opacity:.85}'+
D+'{grid-column:1/-1;min-height:128px;background:linear-gradient(135deg,#f08a1d,#d9480f);box-shadow:0 10px 24px rgba(217,72,15,.38)}'+D+' i{font-size:52px}'+D+' b{font-size:26px}'+D+' small{font-size:14px}'+B+' button:active{transform:scale(.98)}'+
'@media(max-width:480px){'+B+' button:not([data-bhgo="dh"]){flex-direction:column;align-items:flex-start;gap:8px}'+B+' button:not([data-bhgo="dh"]) small{display:none}}'+
'.ts-box{border:2px solid var(--p);border-radius:14px;padding:12px;margin:10px 0 14px}.ts-box h4{margin:0 0 2px;font-size:18px}.ts-box>small{color:var(--mu)}.ts-r{border-top:1px solid var(--ln);padding:10px 0;margin-top:8px}.ts-t{font-weight:800;font-size:16px}.ts-s{display:flex;flex-wrap:wrap;gap:6px 14px;margin:4px 0;font-size:14px}.ts-ton{background:var(--so);border-radius:99px;padding:0 10px}.ts-ton.am{color:#c62828}'+
'.ts-g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0}.ts-o{background:var(--so);border-radius:12px;padding:8px;text-align:center}.ts-o b{display:block;font-size:30px;line-height:1.1;color:var(--p)}.ts-o span{font-size:13px}.ts-q{font-size:13.5px;color:var(--mu)}.ts-sum{background:var(--p);color:#fff;border-radius:10px;padding:9px 12px;margin-top:6px}';
document.head.appendChild(css);
new MutationObserver(ve1).observe(document.getElementById('m'),{childList:true,subtree:true});
document.addEventListener('change',function(){setTimeout(ve1,30)});ve1();
})();
