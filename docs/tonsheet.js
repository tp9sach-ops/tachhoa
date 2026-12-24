/* Đặt hàng: lưu link trang tính tồn kho, ghi số Xuất từ file bán, tính Tồn cuối. */
(function(){
var V=window.DV;if(!V)return;
/* mã trên trang tính (hoặc tên) -> mã trên web */
var MA={};('BKC:NVLKEMCHEESEMIX BMC:NVLBOTMATCHA ĐĐ:NVLDUONGDALGONA HNCN:4Q4GX6KXNYBN MD:35ME5VK3HWAN MNT:86VNJ96LA7AV MNX:NVLMUTNHOXANH MQT:5W2FLKBPEWBJ MX:NVLMUTXOAI NDCC:NVLNUOCDUA QNĐ:NVLQUYTNGAM PMBC:NVLCONBOCUOI SCLG:LPAKFPTWUANA SCLD:NVLSOCOLATRAIDAU SCVNM:7KP4LH4ZPXAU SĐNS:9UTTVUN58WAZ SRICH:3TKJ48RGZPAJ STTH:NVLSUATH STT:5F8C5N4YZZAW STVNM:NVLVNM SBH:NAEC46ZSNBG5 SLD:363QVG2RVBLP SNX:NVLSIRUPNHOXANH SQ:NVLSIRUPQUYT SX:6ZDZCJBUUQBF SN:8USJZRZBTVBF TT3Q:NVL3Q TTHK:TH7T5LJ75B7G VBO:NVLVUNBANH XMT:5UUQ82PSLDB5 XSD:NVLXOAISAYDEO HST:3YDTRH63ATA8 PMV:NVLPHOMAIVIEN TPLD:4Z66AH5YAMB8 TPLT:NVLPHALE TKBC:NVLJERRY KBĐM:NVLDAMMAY PMT:3A9VUM43LTB8 STM:NVLSOTTM NĐ:NVLDUONG TSTT:7KYM5QBAMKAS TSOLN:6PNUVLNVK2B6 TSOL:3BUUPDRPESAT TSGR:5YDTMM7ZUFAF TTC:7BX2NKAZWXAX TT:9CFZWP8MTABX NT:4JHD5DBCABBL NHT:7GYV98X8QAA5 CFS:3JRT5LG94TAE KM:739R4NTRCEAY HNR:5JL4KTWMBEAU SCMH:A57JHSNLAB77 TCCC:8U7GKMAT7SAG TCOL:7LCFG5VT4XAK SĐĐ:6DYT7B8ELWAV').split(' ').forEach(function(p){p=p.split(':');MA[p[0]]=p[1]});
function nz(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().trim()}
function cn(){var b=document.querySelector('#nh-card [data-nh2^=cn].pri');return b?+b.dataset.nh2[2]:0}
function goi(q,ok){google.script.run.withSuccessHandler(ok).withFailureHandler(function(e){alert(e.message)}).KHO_sheet(window.code,q)}
function banHang(i){var g={};(window.E||[]).forEach(function(e){if(e.cn!==i)return;if(e.t==='gi')g[e.day]=e;else if(e.t==='xgi'&&g[e.day]&&g[e.day].id===e.ref)delete g[e.day]});return g}
function xuat(c,dvt,m){if(!c||!(c in m))return '';var u=V.units(c).filter(function(y){return nz(V.name(y.u))===nz(dvt)||nz(y.u)===nz(dvt)})[0];return u?Math.round(m[c]/u.f*1000)/1000:''}
function xem(i,day){var g=banHang(i),days=Object.keys(g).sort();day=day||days[days.length-1];
 if(!g[day])return alert('Chưa có file số bán của cửa hàng này');
 var m={};g[day].rows.forEach(function(r){m[r[0]]=(m[r[0]]||0)+r[1]});
 var ngay=day.split('-').reverse().join('/');
 goi({a:'doc',cn:i,ngay:ngay},function(R){
  var d=document.createElement('dialog');d.className='nc-dlg';
  d.innerHTML='<h3>Ghi trang tính · '+(i?'CH NVC':'CH 30/4')+' · '+ngay+'</h3><small>Kiểm tra cột Xuất rồi bấm Ghi. Ô trống sẽ không ghi.</small><select id="ng">'+days.map(function(x){return '<option'+(x===day?' selected':'')+'>'+x+'</option>'}).join('')+'</select><div style="max-height:55vh;overflow:auto"></div><div class="nc-ft"><button data-a="x">Đóng</button><button class="pri" data-a="ok">Ghi</button></div>';
  var box=d.querySelector('div');
  R.forEach(function(r,k){var c=MA[r.ma]||MA[r.ten],v=xuat(c,r.dvt,m),p=document.createElement('p');p.dataset.k=k;
   p.innerHTML='<b></b><br><small></small><br>Xuất <input inputmode="decimal" style="width:90px"> <span></span>';
   p.querySelector('b').textContent=r.ten;
   p.querySelector('small').textContent=r.dau===''?'Chưa có tồn đầu, không ghi':'Đầu '+r.dau+' + Nhập '+(r.nhap||0)+' '+r.dvt+(v===''&&c&&c in m?' · chưa quy đổi được, nhập tay':'');
   var o=p.querySelector('input');o.value=v;o.disabled=r.dau==='';box.appendChild(p);tinh(p,r)});
  function tinh(p,r){var v=parseFloat(p.querySelector('input').value.replace(',','.'));p.querySelector('span').textContent=r.dau===''||isNaN(v)?'':'→ Tồn cuối '+Math.round((+r.dau+ +(r.nhap||0)-v)*1000)/1000}
  d.oninput=function(e){var p=e.target.closest('p');if(p)tinh(p,R[p.dataset.k])};
  d.querySelector('#ng').onchange=function(){var x=this.value;d.close();d.remove();xem(i,x)};
  d.onclick=function(e){var a=e.target.dataset.a;if(!a)return;if(a==='ok'){var rows=[];[].forEach.call(box.children,function(p){var r=R[p.dataset.k],v=parseFloat(p.querySelector('input').value.replace(',','.'));if(r.dau!==''&&!isNaN(v))rows.push({row:r.row,ten:r.ten,xuat:v})});
    if(!rows.length)return alert('Không có dòng nào để ghi');goi({a:'ghi',cn:i,ngay:ngay,rows:rows},function(n){alert('Đã ghi '+n+'/'+rows.length+' dòng vào trang tính')})}
   d.close();d.remove()};
  document.body.appendChild(d);d.showModal()})}
function the(){var card=document.getElementById('nh-card');if(!card||card.querySelector('#ts'))return;var i=cn(),x=document.createElement('div');x.id='ts';
 x.innerHTML='<b>Trang tính tồn kho</b><input placeholder="Dán link Google Sheet" style="width:100%"><div class="nc-ka"><button data-a="luu">Lưu link</button><button data-a="ghi" class="pri">Ghi số xuất lên trang tính</button></div>';
 card.appendChild(x);goi({a:'xem',cn:i},function(u){x.querySelector('input').value=u});
 x.onclick=function(e){var a=e.target.dataset.a;if(a==='luu')goi({a:'luu',cn:i,url:x.querySelector('input').value.trim()},function(){alert('Đã lưu link')});else if(a==='ghi')xem(i)}}
/* vừa up file số bán xong thì tự mở bảng ghi */
var cu=null;
function moi(){var L=(window.E||[]).filter(function(e){return e.t==='gi'});if(!(window.E||[]).length)return;var e=L[L.length-1],id=e?e.id:'';
 if(cu!==null&&id&&id!==cu&&Date.now()-Date.parse(e.at)<120000&&window.tab==='dh')setTimeout(function(){xem(e.cn,e.day)},300);cu=id}
new MutationObserver(function(){the();moi()}).observe(document.getElementById('m'),{childList:true,subtree:true});the();moi();
})();
