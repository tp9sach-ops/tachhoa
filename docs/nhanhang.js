/* Đặt hàng ngày mai (chọn hàng, hỏi tồn, tin Zalo) + dán tin Zalo thành phiếu nhập mua iPOS. */
(function(){
var V=window.DV,D=window.KK_DATA;if(!V||!D)return;var CAT=V.cat,CH=['CH 30/4','CH NVC'],cn=0;
/* theo "Danh sách hàng hoá (20)": mã mới, mã ngừng, quy đổi đã đổi */
if(CAT['6TQNQYSERAAM'])CAT['6TQNQYSERAAM'].off=true;
[['J37HYPZ49AK9','Bột matcha pha kem','GR','Bột - Kem','NVL'],['WZC5WTXXCBT6','Nước lọc','ML','Đường - Đá','NVL'],['7DJ6T64JRKB3','Nước nóng 70 độ C','ML','Đường - Đá','NVL'],['7NWUBDFXFRBJ','Ly nhựa nhám 550','CAI','Ly - Nắp - Ống hút','CCDC'],['9YM7ZH93JPBU','Nắp nhựa nhám 500','CAI','Ly - Nắp - Ống hút','CCDC']].forEach(function(r){if(!CAT[r[0]])CAT[r[0]]={c:r[0],n:r[1],u:r[2],g:r[3],k:r[4],off:false,us:null}});
/* [mã, đơn vị lớn, đơn vị chính, hệ số] */
var QD=[['3TKJ48RGZPAJ','HOP','GR',454],['NVLDECUOIMIX','BICH','GR',330],['A57JHSNLAB77','CHAI','GR',640],['739R4NTRCEAY','BICH','GR',2000],['4XA7A3GND6BR','BAO','GR',20000],['J37HYPZ49AK9','BICH','GR',153],['NVLBOTMATCHA','BICH','KG',1],['NVLCONBOCUOI','HOP','VIEN',1]];
D.qd=QD.concat(D.qd.filter(function(x){return !QD.some(function(q){return q[0]===x[0]&&q[1]===x[1]&&q[2]===x[2]})}));
D.donvi.BAO='Bao';D.donvi.BOC='Bọc';QD.forEach(function(q){if(CAT[q[0]])CAT[q[0]].us=null});
var MD='7KYM5QBAMKAS 6PNUVLNVK2B6 3BUUPDRPESAT 5YDTMM7ZUFAF 3YDTRH63ATA8 NVLPHOMAIVIEN 4Z66AH5YAMB8 NVLPHALE NVLJERRY 3A9VUM43LTB8 NVLSOTTM NVLDUONG 7BX2NKAZWXAX 3JRT5LG94TAE 4JHD5DBCABBL'.split(' ');
/* thứ tự ưu tiên mặc định, sửa được trên web */
var UT='3JRT5LG94TAE 3BUUPDRPESAT 7KYM5QBAMKAS 6PNUVLNVK2B6 5YDTMM7ZUFAF 7BX2NKAZWXAX NVLPHOMAIVIEN NVLPHALE 4Z66AH5YAMB8 NVLJERRY 3A9VUM43LTB8 NVLSOTTM 739R4NTRCEAY NVLDUONG'.split(' ');
function dung(c){return !!CAT[c]&&!CAT[c].off}
function uutien(){var a=UT;(window.E||[]).forEach(function(e){if(e.t==='ut')a=e.codes});return a.filter(dung)}
function nhom(c){var n=nm(c).toLowerCase();if(/^(cà phê|café)/.test(n))return 'Cà phê';if(/^trà/.test(n))return 'Trà sữa & trà';if(/^(sốt|xốt|đường|sirup|bột|sữa|mứt|kem)/.test(n))return 'Sốt, đường & nguyên liệu';if(/thạch|phô mai|phomai|hạt|trân châu|khúc bạch|bánh/.test(n))return 'Topping';return 'Khác'}
/* gom cùng nhóm, giữ thứ tự xuất hiện */
function gom(L){var g=[],m={};L.forEach(function(c){var k=nhom(c);if(!m[k]){m[k]=[];g.push(k)}m[k].push(c)});return [].concat.apply([],g.map(function(k){return m[k]}))}
/* trà sữa lài chính là ô long nhài: không hiện riêng, số bán cộng vào ô long nhài */
function thuTu(sel){var u=uutien().filter(khongLai);return gom(u).concat(gom(sel.filter(function(c){return dung(c)&&khongLai(c)&&u.indexOf(c)<0})))}
function khongLai(c){return c!=='NVLTSLAI'}
/* trà sữa: gợi ý order = số bán + 4 L - tồn; 1 mẻ = 1 bịch cốt trà 3200 ml + 1 bịch cốt sữa 1400 ml */
var DU=4000,ME=4600;
function laTS(c){return /^trà sữa/i.test(nm(c))}
function cotTra(c){var v=nm(c).replace(/^trà sữa\s*/i,'').toLowerCase().replace(/olong/,'ô long');return 'Cốt trà '+(v==='gạo'?'gạo rang':v)}
function goiYTS(r){var f=V.f(r.c,r.u),ml=TON&&r.ton!=null&&r.dat!=null?r.dat*f:r.ban==null?null:Math.max(0,r.ban*f+DU-Math.max(0,r.tb||0));
 return ml==null?null:{ml:ml,me:Math.max(0,Math.ceil(ml/ME-1e-6))}}
function lit(ml){return V.num(ml/1000,2)+' L'}
function $(s,r){return (r||document).querySelector(s)}
function nz(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/\./g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function nm(c){return (CAT[c]||{n:c}).n}
function num(x){return V.num(x,2)}
function pn(s){var v=parseFloat(String(s).replace(',','.'));return isNaN(v)?null:v}
function today(){return new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'})}
function post(e,cb){e.id=Date.now()+'-'+Math.random().toString(36).slice(2,6);e.at=new Date().toISOString();e.day=e.day||today();
 google.script.run.withSuccessHandler(function(r){window.E=r;if(cb)cb()}).withFailureHandler(loi).KHO_ghi(window.code,e)}
/* ---- trang tính tồn kho: tồn = tồn đầu + nhập - xuất ---- */
/* mã trên trang tính -> mã trên web */
var MA={};('BKC:NVLKEMCHEESEMIX BKHD:NVLDECUOIMIX BKMC:J37HYPZ49AK9 BMC:NVLBOTMATCHA ĐĐ:NVLDUONGDALGONA HNCN:4Q4GX6KXNYBN MD:35ME5VK3HWAN MNT:86VNJ96LA7AV MNX:NVLMUTNHOXANH MQT:5W2FLKBPEWBJ MX:NVLMUTXOAI MNL:7GYV98X8QAA5 NDCC:NVLNUOCDUA QNĐ:NVLQUYTNGAM PMBC:NVLCONBOCUOI SCLG:LPAKFPTWUANA SCLD:NVLSOCOLATRAIDAU SCVNM:7KP4LH4ZPXAU SĐNS:9UTTVUN58WAZ SRICH:3TKJ48RGZPAJ STTH:NVLSUATH STT:5F8C5N4YZZAW STVNM:NVLVNM SBH:NAEC46ZSNBG5 SLD:363QVG2RVBLP SNX:NVLSIRUPNHOXANH SQ:NVLSIRUPQUYT SX:6ZDZCJBUUQBF SN:8USJZRZBTVBF SSCL:NVLSIRUPSOCOLA TT3Q:NVL3Q TTHK:TH7T5LJ75B7G VBO:NVLVUNBANH XMT:5UUQ82PSLDB5 XSD:NVLXOAISAYDEO HST:3YDTRH63ATA8 PMV:NVLPHOMAIVIEN TPLD:4Z66AH5YAMB8 TPLT:NVLPHALE TKBC:NVLJERRY KBĐM:NVLDAMMAY PMT:3A9VUM43LTB8 STM:NVLSOTTM NĐ:NVLDUONG TSTT:7KYM5QBAMKAS TSOLN:6PNUVLNVK2B6 TSOL:3BUUPDRPESAT TSGR:5YDTMM7ZUFAF TTC:7BX2NKAZWXAX KN:6EGSDGJYBG9C KC:NVLKEMCHEESE KMC:NVLMATCHA KHDC:NVLKEMDECUOI TT:9CFZWP8MTABX NT:4JHD5DBCABBL CFS:3JRT5LG94TAE KM:739R4NTRCEAY HNR:5JL4KTWMBEAU SCMH:A57JHSNLAB77 TCCC:8U7GKMAT7SAG TCOL:7LCFG5VT4XAK SĐĐ:6DYT7B8ELWAV').split(' ').forEach(function(p){p=p.split(':');MA[p[0]]=p[1]});
function maWeb(ma,ten){var c=MA[String(ma).trim()];if(dung(c))return c;var k=nz(ten);return k?Object.keys(CAT).filter(function(x){return dung(x)&&nz(nm(x))===k})[0]||'':''}
/* đơn vị ghi trên trang tính -> đơn vị quy đổi của mã; null = chưa có quy cách */
function dvSheet(c,txt){var k=nz(txt),us=V.units(c);
 /* hai dòng thạch pha lê ghi Hộp nhưng số đang đếm theo cục */
 var r=k==='hop'&&(c==='NVLPHALE'||c==='4Z66AH5YAMB8')?'CUC':{'4Q4GX6KXNYBN|lon':'HOP','NVLNUOCDUA|chai':'HOP'}[c+'|'+k];
 var al=r?[r]:{goi:['GOI','BICH'],tui:['BICH'],bich:['BICH'],vien:['VIEN','CUC'],cuc:['CUC']}[k]||[V.norm(txt)];
 for(var i=0;i<al.length;i++){var h=us.filter(function(x){return V.norm(x.u)===al[i]})[0];if(h)return {u:h.u,label:r==='CUC'?V.name(h.u):String(txt).trim()}}
 return null}
var SH=[null,null],DANG=[0,0];
function so(x){return x===''||x==null?0:Number(x)}
function dmy(n){return new Date(Date.now()-n*864e5).toLocaleDateString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).split('-').reverse().join('/')}
function tonCuaDong(R){var m={};R.forEach(function(r){var c=maWeb(r.ma,r.ten);if(!c||(r.dau===''&&r.nhap===''))return;
 var q=Math.round((so(r.dau)+so(r.nhap)-so(r.xuat))*1000)/1000;if(isNaN(q))return;var d=dvSheet(c,r.dvt);m[c]={q:q,u:d?d.u:null,label:d?d.label:String(r.dvt).trim()}});return m}
function goiSheet(i,q,ok,no){google.script.run.withSuccessHandler(ok).withFailureHandler(no).KHO_sheet(window.code,q)}
/* lấy ngày gần nhất (trong 14 ngày) đã có số Xuất */
function taiSheet(i){if(DANG[i]||!window.code)return;DANG[i]=1;var du=null;
 function xong(x){SH[i]=x;DANG[i]=0;redraw()}
 function loiS(e){xong({m:{},loi:e.message})}
 function lay(R,n){return {m:tonCuaDong(R),day:dmy(n).split('/').reverse().join('-'),ngay:dmy(n)}}
 function thu(n){if(n>13)return xong(du||{m:{},loi:'Trang tính chưa có số trong 14 ngày gần đây'});
  goiSheet(i,{a:'doc',cn:i,ngay:dmy(n)},function(R){if(R.some(function(r){return r.xuat!==''}))return xong(lay(R,n));
    if(!du&&R.some(function(r){return r.dau!==''}))du=lay(R,n);thu(n+1)},
   function(e){if(/ngày/i.test(e.message))thu(n+1);else loiS(e)})}
 goiSheet(i,{a:'xem',cn:i},function(u){if(!u)return xong({m:{},chua:1});thu(0)},loiS)}
window.NH_sheet={ma:maWeb,dv:dvSheet,ton:tonCuaDong,lai:function(i){SH[i]=null;redraw()}};
/* nút gạt tồn kho và gợi ý đặt */
var TON=true;try{TON=localStorage.getItem('nh_ton')!=='0'}catch(x){}
function state(){var s={tonDay:[{},{}],list:[null,null],ton:[{},{}],al:{},ban:[null,null]},gi={};(window.E||[]).forEach(function(e){
 if(e.t==='dhl')s.list[e.cn]=e.codes;else if(e.t==='tn')for(var c in e.vals){s.ton[e.cn][c]=e.vals[c];s.tonDay[e.cn][c]=e.day}else if(e.t==='al')for(var k in e.map)s.al[k]=e.map[k];
 else if(e.t==='gi')gi[e.cn+'|'+e.day]=e;else if(e.t==='xgi'){var p=gi[e.cn+'|'+e.day];if(p&&p.id===e.ref)delete gi[e.cn+'|'+e.day]}});
 Object.keys(gi).forEach(function(k){var e=gi[k],i=e.cn;if(!s.ban[i]||e.day>s.ban[i].day){var m={};e.rows.forEach(function(r){var c=r[0]==='NVLTSLAI'?'6PNUVLNVK2B6':r[0];m[c]=(m[c]||0)+r[1]});s.ban[i]={day:e.day,m:m}}});return s}
function dvDef(c){var u=V.units(c),v=/thạch|phô mai|phomai/i.test(nm(c))&&u.filter(function(x){return V.norm(x.u)==='VIEN'})[0];if(v)return v.u;var h=u.filter(function(x){return x.u==='LIT'})[0];return h?'LIT':u[0].u}
function opts(c,cur){return V.units(c).map(function(x){return '<option value="'+x.u+'"'+(x.u===cur?' selected':'')+'>'+esc(V.name(x.u))+'</option>'}).join('')}
function dlg(h){var d=document.createElement('dialog');d.className='nc-dlg';d.innerHTML=h;document.body.appendChild(d);d.addEventListener('close',function(){d.remove()});d.showModal();return d}
function copy(t,b){navigator.clipboard.writeText(t).then(function(){b.textContent='Đã sao chép, dán vào Zalo'},function(){b.textContent='Giữ vào ô chữ để chép'})}
/* ---- bảng đặt hàng ---- */
var ORD=[{},{}];
function rows(){var s=state(),sh=SH[cn];return thuTu(s.list[cn]||MD).map(function(c){
 var t=s.ton[cn][c],x=sh&&sh.m[c],b=s.ban[cn]?(s.ban[cn].m[c]||0):null,o=ORD[cn][c],u,ul,ton=null,tb=null;
 /* số nhập tay từ ngày của trang tính trở đi thì ưu tiên hơn trang tính */
 if(x&&!(t&&s.tonDay[cn][c]>=sh.day)){u=x.u||dvDef(c);ul=x.label;ton=x.q;if(x.u)tb=x.q*V.f(c,x.u)}
 else{u=t?t[1]:dvDef(c);ul=V.name(u);if(t){ton=t[0];tb=V.toBase(c,u,t[0]);if(o==null&&t[2]!=null)o=t[2]}x=null}
 var f=V.f(c,u),lech=x&&!x.u;
 if(o==null&&TON&&b!=null&&tb!=null)o=Math.ceil(Math.max(0,laTS(c)?b+DU-Math.max(0,tb):b-tb)/f*10-1e-6)/10||0;
 return {c:c,u:u,ul:ul,ub:lech?V.name(u):ul,lech:lech,ton:ton,tb:tb,ban:b==null?null:b/f,dat:o}})}
function tieuDe(r,i,L){var u=uutien(),a=u.indexOf(r.c)>=0,p=i?L[i-1]:null,pa=p&&u.indexOf(p.c)>=0;return {khu:!p||a!==pa?(a?'ƯU TIÊN':'HÀNG KHÁC'):'',nhom:!p||a!==pa||nhom(p.c)!==nhom(r.c)?nhom(r.c):''}}
function zalo(){var s=state(),b=s.ban[cn],cot={},sua=0;var R=rows(),TS=R.filter(function(r){return laTS(r.c)}),khoi=0;
 /* trà sữa gom một khối: số bán của mọi loại trước, sau đó mới đến bịch + gợi ý order */
 if(TS.length){var at=R.indexOf(TS[0]),khac=R.filter(function(r){return !laTS(r.c)});khac.splice.apply(khac,[at,0].concat(TS));R=khac}
 var t=CH[cn]+':'+(b?' (số bán ngày '+b.day.split('-').reverse().join('/')+')':'')+'\n'+R.map(function(r,i,L){var h=tieuDe(r,i,L),dau=(h.khu?'\n★ '+h.khu+'\n':'')+(h.nhom?'- '+h.nhom+':\n':''),ban=r.ban==null?'':num(r.ban)+' '+r.ub;
 var d=!TON||r.ton==null?dau+(i+1)+'. '+nm(r.c)+(ban?' ( bán '+ban+' )':''):dau+(i+1)+'. '+nm(r.c)+' '+(r.dat==null?'…':num(r.dat))+' '+r.ul+' ( tồn '+num(r.ton)+' '+r.ul+(ban?' | bán '+ban:'')+' )';
 if(!laTS(r.c))return d;
 var tin=[];if(TON&&r.ton!=null)tin.push('tồn '+num(r.ton)+' '+r.ul);if(ban)tin.push('bán '+ban);
 d=dau+(i+1)+'. '+nm(r.c)+(tin.length?' ( '+tin.join(' | ')+' )':'');
 if(++khoi<TS.length)return d;
 var goi=TS.map(function(r){var g=goiYTS(r);if(!g)return '';
  if(!g.me)return '• '+nm(r.c)+': ✔️ Tồn đủ, không cần order';
  var k=cotTra(r.c);cot[k]=(cot[k]||0)+g.me;sua+=g.me;
  return '• '+nm(r.c)+': '+lit(g.ml)+(r.tb==null?' (chưa trừ tồn)':'')+'\n   🍵 '+k+': '+g.me+' bịch\n   🥛 Cốt sữa: '+g.me+' bịch\n   Pha được '+lit(g.me*ME)}).filter(Boolean);
 return d+(goi.length?'\n\n👉 ĐẶT THEO BỊCH & GỢI Ý ORDER\n'+goi.join('\n')+'\n':'')}).join('\n');
 if(sua)t+='\n\n🧾 TỔNG CỐT\n'+Object.keys(cot).map(function(k){return '🍵 '+k+': '+cot[k]+' bịch'}).join('\n')+'\n🥛 Cốt sữa: '+sua+' bịch\nTổng pha: '+lit(sua*ME);
 return t}
function ghiChu(){var x=SH[cn];if(!x)return 'Đang đọc tồn từ trang tính…';if(x.chua)return 'Chưa lưu link trang tính cho cửa hàng này.';if(x.loi)return 'Không đọc được trang tính: '+x.loi;return 'Tồn = tồn đầu + nhập − xuất, trang tính ngày '+x.ngay+'.'}
function bang(){var h=TON?[46,17,17,20]:[72,28];
 return '<div class="tw"><table style="table-layout:fixed;width:100%"><tr>'+(TON?['Hàng','Bán','Tồn','Đặt']:['Hàng','Bán']).map(function(t,k){return '<th style="width:'+h[k]+'%;text-align:'+(k?'right':'left')+'">'+t+'</th>'}).join('')+'</tr>'+rows().map(function(r,i,L){var t=tieuDe(r,i,L),n=h.length;
 return (t.khu?'<tr><th colspan="'+n+'" style="text-align:left;background:#1d6a93;color:#fff">'+t.khu+'</th></tr>':'')+(t.nhom?'<tr><th colspan="'+n+'" style="text-align:left;background:rgba(29,106,147,.14)">'+esc(t.nhom)+'</th></tr>':'')+
 '<tr><td style="text-align:left">'+esc(nm(r.c))+'<br><small>'+esc(r.ul)+'</small></td><td style="text-align:right">'+(r.ban==null?'—':num(r.ban)+(r.lech?'<br><small>'+esc(r.ub)+'</small>':''))+'</td>'+
 (TON?'<td style="text-align:right'+(r.ton<0?';color:#c62828':'')+'">'+(r.ton==null?'—':num(r.ton))+'</td><td style="text-align:right"><input data-nhq="'+r.c+'" inputmode="decimal" style="width:100%;max-width:80px;text-align:right" value="'+(r.dat==null?'':r.dat)+'"></td>':'')+'</tr>'}).join('')+'</table></div>'}
window.nhDecor=function(){var w=$('#m .nc');if(!w||$('#nh-card',w))return;
 var old=document.createElement('details');old.innerHTML='<summary><b>Gợi ý nâng cao, duyệt đơn, lịch sử số bán</b></summary>';while(w.firstChild)old.appendChild(w.firstChild);
 var c=document.createElement('div');c.id='nh-card';c.className='nc-cd';
 c.innerHTML='<h3>Đặt hàng ngày mai</h3><div class="nc-ka">'+CH.map(function(n,i){return '<button data-nh2="cn'+i+'" class="'+(i===cn?'pri':'')+'">'+n+'</button>'}).join('')+'</div>'+
 '<label style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0"><span>Tồn kho và gợi ý đặt hàng</span><input type="checkbox" role="switch" data-nhsw'+(TON?' checked':'')+'></label>'+
 '<div class="nc-ka"><button data-nh2="chon">1. Chọn hàng hiển thị</button>'+(TON?'<button data-nh2="ton">2. Nhập tồn hiện tại</button>':'')+'<button data-dh="nap">'+(TON?'3. ':'2. ')+'Up file số bán</button><button data-nh2="zl">Nhập hàng từ Zalo</button></div>'+
 '<div class="nc-ka"><button data-nh2="ut">↕ Sắp xếp ưu tiên</button>'+(TON?'<button data-nh2="lai">⟳ Tải lại tồn</button>':'')+'</div>'+(TON?'<p><small>'+esc(ghiChu())+'</small></p>':'')+bang()+
 '<textarea id="nh-z" rows="10" style="width:100%" readonly>'+esc(zalo())+'</textarea><div class="nc-ka"><button class="pri" data-nh2="cp">Sao chép gửi Zalo</button></div>';
 w.appendChild(c);w.appendChild(old);if(TON&&!SH[cn])taiSheet(cn)};
function redraw(){if(tab==='dh')ve()}
function chon(){var sel=(state().list[cn]||MD).slice();var d=dlg('<h3>Chọn hàng hiển thị · '+CH[cn]+'</h3><small>Hàng ưu tiên luôn hiện, bỏ ở mục Sắp xếp ưu tiên.</small><input id="q" placeholder="Tìm tên hàng">'+(SH[cn]&&Object.keys(SH[cn].m).length?'<button data-a="tt">Chọn thêm mọi hàng có trong trang tính</button>':'')+'<div style="max-height:50vh;overflow:auto">'+
 Object.keys(CAT).filter(dung).sort(function(a,b){return (sel.indexOf(b)>=0)-(sel.indexOf(a)>=0)||nm(a).localeCompare(nm(b),'vi')}).map(function(c){return '<label style="display:block;padding:7px 0"><input type="checkbox" value="'+c+'"'+(sel.indexOf(c)>=0?' checked':'')+'> '+esc(nm(c))+'</label>'}).join('')+'</div><div class="nc-ft"><button data-a="x">Hủy</button><button class="pri" data-a="ok">Lưu</button></div>');
 d.oninput=function(e){if(e.target.id==='q')d.querySelectorAll('label').forEach(function(l){l.style.display=nz(l.textContent).indexOf(nz(e.target.value))<0?'none':'block'})};
 d.onclick=function(e){var a=e.target.dataset.a;if(!a)return;if(a==='tt'){d.querySelectorAll('[type=checkbox]').forEach(function(x){if(SH[cn].m[x.value])x.checked=true});return}if(a==='ok'){var on=[].map.call(d.querySelectorAll('[type=checkbox]:checked'),function(x){return x.value});
  var keep=sel.filter(function(c){return on.indexOf(c)>=0});on.forEach(function(c){if(keep.indexOf(c)<0)keep.push(c)});post({t:'dhl',cn:cn,codes:keep},redraw)}d.close()}}
function hoiTon(){var L=rows(),k=0,vals={},shop=cn,d=dlg('');
 function ve1(){var r=L[k],c=r.c,us=V.units(c),u=vals[c]?vals[c][1]:r.u;
  d.innerHTML='<small>Câu '+(k+1)+'/'+L.length+' · '+CH[shop]+'</small><h3>'+esc(nm(c))+' còn bao nhiêu?</h3>'+(r.ban==null?'':'<p>Số bán: '+num(r.ban)+' '+esc(V.name(r.u))+'</p>')+
  '<label>Đơn vị tính<select id="u">'+opts(c,u)+'</select></label><small>'+us.filter(function(x){return x.f!==1}).map(function(x){return '1 '+V.name(x.u)+' = '+num(x.f)+' '+V.name(us[0].u)}).join(' · ')+'</small>'+
  '<label>Số tồn<input id="t" inputmode="decimal" value="'+(vals[c]?vals[c][0]:'')+'"></label><p id="qd"></p><label>Cần đặt (bỏ trống = tự tính)<input id="o" inputmode="decimal"></label>'+
  '<div class="nc-ft"><button data-a="b">'+(k?'Quay lại':'Đóng')+'</button><button data-a="s">Bỏ qua</button><button class="pri" data-a="n">'+(k===L.length-1?'Lưu':'Tiếp')+'</button></div>'}
 function qd(){var c=L[k].c,q=pn($('#t',d).value),u=$('#u',d).value;$('#qd',d).textContent=q==null?'':'Quy đổi: '+V.units(c).filter(function(x){return x.u!==u}).map(function(x){return num(V.toBase(c,u,q)/x.f)+' '+V.name(x.u)}).join(' = ')}
 d.oninput=d.onchange=qd;
 d.onclick=function(e){var a=e.target.dataset.a;if(!a)return;if(a==='b'){if(!k)return d.close();k--;return ve1()}
  if(a==='n'){var q=pn($('#t',d).value);if(q!=null&&q>=0){var c=L[k].c,o=pn($('#o',d).value);vals[c]=[q,$('#u',d).value,o];delete ORD[shop][c]}}
  if(++k<L.length)return ve1();d.close();if(Object.keys(vals).length)post({t:'tn',cn:shop,vals:vals},redraw)};
 ve1()}
/* ---- sắp xếp ưu tiên ---- */
function sapXep(){var d=dlg('<h3>Thứ tự ưu tiên</h3><small>Giữ ☰ để kéo, hoặc bấm ▲▼. Hàng cùng nhóm luôn đứng chung.</small><div id="ds" style="max-height:48vh;overflow:auto"></div><select id="them" style="width:100%"></select><div class="nc-ft"><button data-a="x">Hủy</button><button class="pri" data-a="ok">Lưu</button></div>'),ds=$('#ds',d),sel=$('#them',d),keo=null;
 function co(){return [].map.call(ds.children,function(x){return x.dataset.c})}
 function them(c){var x=document.createElement('div');x.dataset.c=c;x.style.cssText='display:flex;gap:6px;align-items:center;padding:6px 0;border-bottom:1px solid var(--ln)';x.innerHTML='<span data-k style="touch-action:none;cursor:grab;padding:6px 10px;user-select:none">☰</span><span style="flex:1">'+esc(nm(c))+'</span><button data-a="len">▲</button><button data-a="xuong">▼</button><button data-a="bo">✕</button>';ds.appendChild(x)}
 function chonThem(){var a=co();sel.innerHTML='<option value="">+ Thêm hàng ưu tiên</option>';Object.keys(CAT).filter(function(c){return dung(c)&&a.indexOf(c)<0}).sort(function(p,q){return nm(p).localeCompare(nm(q),'vi')}).forEach(function(c){sel.add(new Option(nm(c),c))})}
 gom(uutien()).forEach(them);chonThem();sel.onchange=function(){if(sel.value){them(sel.value);chonThem()}};
 ds.onpointerdown=function(e){if(e.target.hasAttribute('data-k')){keo=e.target.parentNode;e.target.setPointerCapture(e.pointerId);keo.style.opacity=.5}};
 ds.onpointermove=function(e){if(!keo)return;var k=ds.getBoundingClientRect(),p,n;if(e.clientY<k.top+30)ds.scrollTop-=12;if(e.clientY>k.bottom-30)ds.scrollTop+=12;
  while((p=keo.previousElementSibling)&&e.clientY<p.getBoundingClientRect().top+p.offsetHeight/2)ds.insertBefore(p,keo.nextSibling);while((n=keo.nextElementSibling)&&e.clientY>n.getBoundingClientRect().top+n.offsetHeight/2)ds.insertBefore(n,keo)};
 ds.onpointerup=ds.onpointercancel=function(){if(keo)keo.style.opacity='';keo=null};
 d.onclick=function(e){var a=e.target.dataset.a;if(!a)return;var x=e.target.parentNode;
  if(a==='len'){if(x.previousElementSibling)ds.insertBefore(x,x.previousElementSibling)}else if(a==='xuong'){if(x.nextElementSibling)ds.insertBefore(x.nextElementSibling,x)}else if(a==='bo'){x.remove();chonThem()}
  else{if(a==='ok')post({t:'ut',codes:co()},redraw);d.close()}}}
/* ---- dán tin Zalo ---- */
var AL={};[['7KYM5QBAMKAS','ts tt,tt,ts truyen thong'],['6PNUVLNVK2B6','nhai,ts olong nhai'],['3BUUPDRPESAT','olong,ts olong'],['5YDTMM7ZUFAF','gao,ts gao'],['7BX2NKAZWXAX','ttc,tra trai cay'],['4Z66AH5YAMB8','thach dua,thach la dua'],['NVLPHALE','thach pha le'],['3YDTRH63ATA8','hat sen'],['NVLPHOMAIVIEN','pmv,pho mai vien'],['3A9VUM43LTB8','pho mai tuoi'],['NVLJERRY','jerry,khuc bach jerry'],['NVLSOTTM','trung muoi,sot trung muoi'],['NVLDUONG','nuoc duong'],['3JRT5LG94TAE','ca phe pha san'],['4JHD5DBCABBL','nho tuoi'],['CCDCLYNHUANHAM700','ly nham,ly nhua nham,ly nham 700,ly nham 700ml'],['7NWUBDFXFRBJ','ly nham 550,ly nham 550ml'],['3WFM3Y78Z3BR','nap nham,nap nhua nham'],['9YM7ZH93JPBU','nap nham 500,nap nham 500ml'],['NVL3Q','tran chau trang'],['3TKJ48RGZPAJ','rich'],['NVLNUOCDUA','nuoc dua'],['78DCN7NXL2BB','hop topping 2oz']].forEach(function(a){a[1].split(',').forEach(function(k){AL[k]=a[0]})});
function match(n,al){var k=nz(n).replace(/^chan chau/,'tran chau');if(al[k])return al[k];if(AL[k])return AL[k];var w=k.split(' '),best='',sc=0;Object.keys(CAT).filter(dung).forEach(function(c){var x=nz(nm(c)).split(' '),h=w.filter(function(t){return x.indexOf(t)>=0}).length,s=h/Math.max(w.length,x.length);if(s>sc){sc=s;best=c}});return sc>=0.5?best:''}
var RE=/(\d+(?:[.,]\d+)?)\s*(kg\s*(?:\d+\s*g?)?|gr|g|lít|ml|l|viên|v|túi|gói|bịch|hộp|chai|cục|khay|trái|lon|cuộn|cây|cái|thùng|bao|bọc|bình)(?![a-zà-ỹ])/i;
function amount(m){var q=pn(m[1]),u=nz(m[2]);if(u.indexOf('kg')===0){var x=u.slice(2).trim(),d=parseInt(x,10);if(d)return [q*1000+(/g$/.test(x)?d:d*Math.pow(10,3-String(d).length)),['GR']];return [q*1000,['GR']]}
 var M={l:['ML',1000],lit:['ML',1000],ml:['ML'],g:['GR'],gr:['GR'],vien:['VIEN'],v:['VIEN'],tui:['BICH'],goi:['BICH'],bich:['BICH'],hop:['HOP'],chai:['CHAI'],cuc:['CUC'],khay:['KHAY'],trai:['TRAI'],lon:['LON'],cuon:['CUON'],cay:['CAY'],cai:['CAI'],thung:['THUNG'],bao:['BAO'],boc:['BOC'],binh:['BINH']}[u];
 return [q*(M[1]||1),M[0]==='VIEN'?['VIEN','CUC','MIENG']:[M[0]]]}
function unitFor(c,alts){for(var i=0;i<alts.length;i++){var a=alts[i],us=V.units(c);for(var j=0;j<a[1].length;j++){var h=us.filter(function(x){return V.norm(x.u)===a[1][j]})[0];if(h){
   if(a[1][0]==='ML'&&a[0]>=1000){var l=us.filter(function(x){return x.u==='LIT'})[0];if(l)return [a[0]/1000,'LIT',1]}return [a[0],h.u,1]}}}
 /* lon, hộp, bịch, gói... chỉ là cách gọi bao bì: mã chỉ có một loại bao bì thì hiểu là loại đó. Thùng, cây, cuộn không nằm trong nhóm này. */
 var w=alts[0][1][0];
 if(BB.indexOf(w)>=0){var L=V.units(c).filter(function(x){return BB.indexOf(V.norm(x.u))>=0});
  if(L.length>1&&['BICH','GOI','BOC'].indexOf(w)>=0)L=L.filter(function(x){return ['BICH','GOI'].indexOf(V.norm(x.u))>=0});
  if(L.length===1)return [alts[0][0],L[0].u,1,w]}
 return [alts[0][0],V.units(c)[0].u,0]}
var BB=['LON','HOP','BICH','GOI','BOC','CHAI','BINH'];
function gia(c,u){var p=null,t='';(window.KK_GIANHAP||[]).forEach(function(r){if(r[0]===c&&String(r[3])>=t&&V.units(c).some(function(x){return V.norm(x.u)===V.norm(r[1])})){t=String(r[3]);p=r[2]/V.toBase(c,r[1],1)}});
 if(p==null){var a=(window.KK_GIA||{})[c];if(a&&a[0])p=a[0][1]/V.toBase(c,a[0][0],1)}return p==null?0:Math.round(p*V.f(c,u)*100)/100}
/* một dòng nhiều món: "Ly nhám: 6 thùng + 1 thùng nắp", "trân châu trắng 1 thùng, rich 1 thùng" */
function tach(b){var p=b.split(/\s*(?:\+|;|,(?!\d))\s*/).filter(Boolean);return p.length>1&&p.every(function(x){return RE.test(x)})?p:[b]}
function parse(txt,al){var shop=cn,out=[],skip=[];txt.split('\n').forEach(function(line){var s=line.replace(/^\s*\d+[.)]\s*/,'').trim();if(!s)return;
 var b0=s.replace(/\([^)]*\)/g,'').trim();
 if(!RE.test(b0)){if(/nvc|\bcn ?2\b/i.test(s)){shop=1;return}if(/30\/0?4|\bcn ?1\b/i.test(s)){shop=0;return}}
 if(!RE.test(b0)||/❌/.test(b0))return skip.push(line.trim());
 var par=(s.match(/\(([^)]*)\)/)||[])[1]||'',P=tach(b0),truoc='';
 P.forEach(function(b){var m=b.match(RE),name=b.slice(0,m.index).replace(/[\s:\-]+$/,''),sau=b.slice(m.index+m[0].length).replace(/^[\s:\-]+|[\s.]+$/g,'');
  if(!name)name=sau;
  /* "nắp" đứng sau "Ly nhám" nghĩa là "nắp nhám" */
  if(/^nắp$/i.test(name)&&/^ly\s/i.test(truoc))name=truoc.replace(/^ly/i,'Nắp');
  truoc=name;var alts=[amount(m)],p=P.length===1&&par.match(RE),r={cn:shop,raw:name,c:match(name,al),alts:alts};if(p)alts.push(amount(p));fill(r);out.push(r)})});return {rows:out,skip:skip}}
function fill(r){r.thieu='';r.doi='';if(!r.c){r.q=r.alts[0][0];r.u='';r.g=0;r.ok=0;return}var x=unitFor(r.c,r.alts);r.q=x[0];r.u=x[1];r.ok=x[2];r.g=gia(r.c,r.u);r.doi=x[3]||'';
 /* tin ghi đơn vị mà mã chưa có quy đổi: không được tự coi là đơn vị chuẩn */
 if(!x[2])r.thieu=r.alts[0][1][0]||''}
/* quy cách tự khai "1 thùng = ? đơn vị chuẩn", lưu chung bằng sự kiện qz {map:{'mã|ĐVT':hệ số}} */
function napQz(m){for(var k in m){var p=k.split('|'),c=p[0],u=p[1];if(!CAT[c]||!(m[k]>0))continue;D.qd=[[c,u,CAT[c].u,m[k]]].concat(D.qd.filter(function(q){return !(q[0]===c&&q[1]===u)}));CAT[c].us=null}}
function quyCach(r){var u=r.thieu;if(!r.c||!u||u==='GR'||u==='ML')return '';
 return '<div class="nc-ka">1 '+esc(V.name(u))+' =<input data-f="hs" inputmode="decimal" style="width:80px"><select data-f="hu" style="width:auto">'+opts(r.c,V.units(r.c)[0].u)+'</select></div>'}
function zl(){var qz={};(window.E||[]).forEach(function(e){if(e.t==='qz')for(var k in e.map)qz[k]=e.map[k]});napQz(qz);var al=state().al,R=[],learn={},BQ=[],ql=(window.TH_ME||{}).role!=='nhanvien'&&!!window.SP,d=dlg('<h3>Nhập hàng từ tin Zalo</h3><textarea id="p" rows="8" style="width:100%" placeholder="Dán tin nhắn xuất hàng vào đây"></textarea><div class="nc-ka"><button class="pri" data-a="p">Đọc tin nhắn</button><button data-a="x">Đóng</button></div><div id="kq"></div>');
 var DOC=0;
 function table(){var all=Object.keys(CAT).filter(dung).sort(function(a,b){return nm(a).localeCompare(nm(b),'vi')});
  $('#kq',d).innerHTML=[0,1].map(function(i){var L=R.filter(function(r){return r.cn===i});if(!L.length&&!(DOC&&!R.length&&i===cn))return '';
  return '<h4>'+CH[i]+'</h4>'+L.map(function(r){var k=R.indexOf(r);return '<div data-k="'+k+'" style="border-top:1px solid var(--ln);padding:8px 0"><small>Tin ghi: '+esc(r.raw)+(r.ok?'':' · <b class="warnx">'+(r.c&&r.thieu?'chưa có quy đổi, tin ghi '+num(r.alts[0][0])+' '+esc(V.name(r.thieu)):'cần kiểm tra hàng / đơn vị')+'</b>')+(r.doi?' · hiểu '+esc(V.name(r.doi))+' = '+esc(V.name(r.u)):'')+'</small><select data-f="c" style="width:100%"><option value="">— chọn hàng —</option>'+all.map(function(c){return '<option value="'+c+'"'+(c===r.c?' selected':'')+'>'+esc(nm(c))+'</option>'}).join('')+'</select>'+
   '<div style="display:flex;gap:6px">SL<input data-f="q" inputmode="decimal" style="width:64px" value="'+r.q+'"><select data-f="u">'+(r.c?opts(r.c,r.u):'')+'</select>Giá<input data-f="g" inputmode="decimal" style="width:88px" value="'+r.g+'"></div>'+quyCach(r)+'<div class="nc-ka">'+(ql?'<button data-a="n'+k+'">+ SP mới</button>'+(r.c?'<button data-a="s'+k+'">Sửa / xóa SP</button>':''):'')+'<button data-a="d'+k+'" style="color:var(--bad)">Bỏ dòng</button></div></div>'}).join('')+
   '<div class="nc-ka"><button data-a="a'+i+'">+ Thêm dòng</button><button class="pri" data-a="f'+i+'">Xuất file nhập mua '+CH[i]+'</button></div>'}).join('')+(BQ.length?'<p><small>Bỏ qua: '+BQ.map(esc).join('; ')+'</small></p>':'')}
 d.onchange=function(e){var f=e.target.dataset.f;if(!f)return;var r=R[e.target.closest('[data-k]').dataset.k],v=e.target.value;
  if(f==='hs'||f==='hu'){var h=e.target.closest('[data-k]'),n=pn(h.querySelector('[data-f=hs]').value),u=r.thieu;if(!(n>0))return;
   var m={};m[r.c+'|'+u]=V.toBase(r.c,h.querySelector('[data-f=hu]').value,n);
   if(f==='hu')return;
   napQz(m);post({t:'qz',map:m});R.forEach(function(x){if(x.c===r.c&&x.thieu===u){fill(x);x.ok=1}});return table()}
  if(f==='c'){r.c=v;fill(r);r.ok=v?1:0;if(v&&!r.them)learn[nz(r.raw)]=v;return table()}
  if(f==='u'){r.u=v;r.g=gia(r.c,v);r.ok=1;r.thieu='';r.doi='';return table()}r[f]=pn(v)||0;if(f==='q'){r.thieu='';r.doi='';r.ok=1;table()}};
 /* thêm / sửa / xóa sản phẩm ngay trong phiếu, giữ nguyên các dòng đang làm */
 function suaSP(r,moi){window.SP.mo({c:moi?'':r.c,ten:moi&&!r.them?r.raw:'',u:(r.alts[0][1]||[])[0],cb:function(c){
   R.forEach(function(x){
    if(x===r&&moi){x.c=c;fill(x);x.ok=1;if(!x.them)learn[nz(x.raw)]=c}
    else if(x.c===c){if(!dung(c)){x.c='';fill(x)}else if(!V.units(c).some(function(y){return y.u===x.u})){fill(x);x.ok=0}}});
   table()}})}
 d.onclick=function(e){var a=e.target.dataset.a;if(!a)return;if(a==='x')return d.close();
  if(a==='p'){var k=parse($('#p',d).value,al);R=k.rows;BQ=k.skip;DOC=1;return table()}
  var t=a[0],n=+a.slice(1);
  if(t==='d'){R.splice(n,1);return table()}
  if(t==='a'){R.push({cn:n,raw:'(thêm tay)',them:1,c:'',alts:[[1,[]]],q:1,u:'',g:0,ok:0});return table()}
  if(t==='n'||t==='s')return suaSP(R[n],t==='n');
  var i=n,L=R.filter(function(r){return r.cn===i});if(!L.length)return alert('Phiếu chưa có dòng nào.');if(L.some(function(r){return !r.c||!(r.q>0)}))return alert('Còn dòng chưa chọn hàng hoặc số lượng bằng 0.');
  if(L.some(function(r){return r.thieu}))return alert('Còn dòng chưa có quy đổi đơn vị. Hãy nhập quy cách, hoặc tự sửa số lượng và đơn vị.');
  if(Object.keys(learn).length){for(var x in learn)al[x]=learn[x];post({t:'al',map:learn});learn={}}
  window.thLoadX(function(){var H=['Mã hàng hóa (*)','Tên hàng hoá','Mã đơn vị tính (*)','Tên đơn vị tính','Số lượng (*)','Đơn giá','Giảm giá (%)','Tiền giảm giá','Vat','Tiền vat','Ghi chú','Tổng'];
   var A=[H,['item_id','item_name','unit_id','unit_name','quantity','price','discount','discount_amount','vat','amount_vat','note','sub_total']].concat(L.map(function(r){var u=V.units(r.c)[0].u,q=V.toBase(r.c,r.u,r.q);return [r.c,nm(r.c),u,V.name(u),Math.round(q*1e4)/1e4,Math.round(r.q*r.g/q*1e4)/1e4,'','','','','','']}));
   var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(A),'Dữ liệu dùng để import');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([H,['SP001','Sản phẩm 1','DVT001','Đơn vị tính 1',1,10000,10,1000,10,null,'Ghi chú',null]]),'Dữ liệu mẫu');
   window.thWriteXlsx(wb,'NHAP_MUA_HANG_'+D.kho[i].ma+'_'+today().replace(/-/g,'')+'_ZALO.xlsx')},function(){alert('Không tải được thư viện Excel')})}}
document.addEventListener('click',function(e){var b=e.target.closest('[data-nh2]');if(!b)return;var a=b.dataset.nh2;
 if(a.indexOf('cn')===0){cn=+a[2];redraw()}else if(a==='chon')chon();else if(a==='ton')hoiTon();else if(a==='zl')zl();else if(a==='ut')sapXep();else if(a==='lai'){SH[cn]=null;redraw()}else copy($('#nh-z').value,b)});
document.addEventListener('change',function(e){var t=e.target;if(!t.dataset)return;
 if(t.hasAttribute('data-nhsw')){TON=t.checked;try{localStorage.setItem('nh_ton',TON?'1':'0')}catch(x){}return redraw()}
 if(!t.dataset.nhq)return;ORD[cn][t.dataset.nhq]=pn(t.value);$('#nh-z').value=zalo()});
window.NH_parse=parse;
function home(){var go=$('#m .bh-go');if(!go||go.dataset.nh)return;go.dataset.nh=1;var p=go.parentNode,h=go.previousElementSibling;
 [].slice.call(p.querySelectorAll('h4')).forEach(function(x){if(x.textContent.indexOf('Cảnh báo')<0)return;while(x.nextElementSibling&&x.nextElementSibling.tagName!=='H4'&&x.nextElementSibling!==go)x.nextElementSibling.remove();x.remove()});
 p.querySelectorAll('.bh-ks>*').forEach(function(x){if(/Hết hàng|Sắp hết/.test(x.textContent))x.remove()});
 go.innerHTML='<button data-bhgo="dh">🛒 Đặt hàng ngày mai</button><button data-bhgo="kho">📥 Nhập hàng</button><button data-nh2="zl">💬 Nhập hàng từ Zalo</button>';
 p.insertBefore(go,p.firstChild);p.insertBefore(h,go)}
function ap(){try{home();if(tab==='dh')window.nhDecor()}catch(x){console.error(x)}}
new MutationObserver(ap).observe(document.getElementById('m'),{childList:true,subtree:true});ap();
})();
