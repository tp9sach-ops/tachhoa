/* Cân kho: liệt kê dưới bảng các hàng CHƯA KIỂM theo danh sách trong báo cáo tồn đang dùng. Bấm tên hàng để tới ô nhập. */
(function(){
var M=document.getElementById('m'),D=window.KK_DATA;if(!M||!D)return;
var nhom={};D.items.forEach(function(r){nhom[r[0]]=r[5]});
function ve(){var t=M.querySelector('#ck-t');if(!t)return;
 var box=M.querySelector('#ck-chua');
 if(!box){box=document.createElement('div');box.id='ck-chua';box.className='nc-cd';t.closest('.nc-cd').insertAdjacentElement('afterend',box)}
 var G={},n=0,tong=0;
 [].forEach.call(t.querySelectorAll('tr[data-c]'),function(tr){var i=tr.querySelector('[data-cq]');if(!i)return;tong++;
  var v=i.value.trim();if(v!==''&&!/^[\d.,+\s]+$/.test(v))v='';if(v!=='')return;n++;
  var g=nhom[tr.dataset.c]||'Khác',ten=tr.querySelector('b').textContent,ton=tr.querySelector('small').textContent;
  (G[g]=G[g]||[]).push('<div data-toi="'+esc(tr.dataset.c)+'" style="border-top:1px solid #dde5ea;padding:4px 0;cursor:pointer"><b>'+esc(ten)+'</b> <small style="color:#607d8b">'+esc(ton)+'</small></div>')});
 var h='<h3>Hàng chưa kiểm: '+n+'/'+tong+' mã</h3>'+(n?Object.keys(G).sort().map(function(g){return '<p style="margin:8px 0 2px;color:#37717f"><b>'+esc(g)+' ('+G[g].length+')</b></p>'+G[g].join('')}).join(''):'<p style="color:#1b7f3b"><b>✓ Đã kiểm đủ danh sách.</b></p>');
 if(box._h!==h){box._h=h;box.innerHTML=h}}
document.addEventListener('input',function(e){if(e.target.dataset&&e.target.dataset.cq!=null)ve()});
document.addEventListener('click',function(e){var d=e.target.closest('[data-toi]');if(!d)return;
 [].some.call(M.querySelectorAll('#ck-t [data-cq]'),function(i){if(i.dataset.cq!==d.dataset.toi)return false;var tr=i.closest('tr');tr.style.display='';i.scrollIntoView({block:'center'});i.focus({preventScroll:true});return true})});
new MutationObserver(ve).observe(M,{childList:true,subtree:true});ve();
})();
