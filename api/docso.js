// Đọc cột TỒN CUỐI của sổ Báo cáo nấu bằng Gemini. Cần biến GEMINI_API_KEY trên Vercel.
// Model chính quá tải (503) thì thử lại, rồi chuyển sang model dự phòng.
module.exports = async function (req, res) {
  function loi(ma, m) { res.status(ma).json({ err: m }); }
  if (req.method !== 'POST') return loi(405, 'Chỉ nhận POST.');
  var key = process.env.GEMINI_API_KEY;
  if (!key) return loi(503, 'Web chưa cài khóa GEMINI_API_KEY.');
  try {
    var o = req.headers.origin;
    if (!o || new URL(o).host !== req.headers.host) return loi(403, 'Không được phép.');
    var b = req.body || {};
    if (!b.anh || b.anh.length > 4e6 || !Array.isArray(b.hang) || !b.hang.length || b.hang.length > 30) return loi(400, 'Ảnh trống hoặc quá lớn.');
    var nhac = 'Ảnh là sổ "BÁO CÁO NẤU" viết tay. Chỉ đọc cột TỒN CUỐI (ngoài cùng bên phải), không lấy cột khác, không tự tính.\n' +
      'Dò theo tên ở cột LOẠI HÀNG, bỏ qua dòng trống. Trả về mảng JSON đúng ' + b.hang.length + ' chuỗi theo thứ tự:\n' +
      b.hang.map(function (h, i) { return (i + 1) + '. ' + String(h).slice(0, 60); }).join('\n') +
      '\nĐơn vị cần dùng ghi trong ngoặc: chỉ trả số đã quy về đơn vị đó, dấu phẩy thập phân, không dấu phân cách nghìn ' +
      '(đơn vị kg: "2Kg850g" là "2,85"). Dấu x là "0". Không đọc chắc được thì trả "".';
    var than = JSON.stringify({
      contents: [{ parts: [{ inlineData: { mimeType: 'image/jpeg', data: b.anh } }, { text: nhac }] }],
      generationConfig: { responseMimeType: 'application/json' }
    });
    var chinh = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
    var ds = [chinh, chinh, 'gemini-3.6-flash', 'gemini-3.5-flash-lite'];
    var han = Date.now() + 55000, maLoi = 0;
    for (var i = 0; i < ds.length && han - Date.now() > 3000; i++) {
      if (i === 1) await new Promise(function (ok) { setTimeout(ok, 1500); });
      try {
        var r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + ds[i] + ':generateContent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: than,
          signal: AbortSignal.timeout(Math.min(20000, han - Date.now()))
        });
        if (!r.ok) {
          maLoi = r.status;
          // Khóa sai hoặc yêu cầu sai thì đổi model cũng vô ích
          if (r.status === 400 || r.status === 401 || r.status === 403) break;
          continue;
        }
        var j = await r.json();
        var so = JSON.parse(j.candidates[0].content.parts.map(function (p) { return p.thought ? '' : p.text || ''; }).join(''));
        if (Array.isArray(so) && so.length === b.hang.length) return res.status(200).json({ so: so, model: ds[i] });
        maLoi = 'thiếu dòng';
      } catch (x) {
        maLoi = x.name === 'TimeoutError' ? 'quá thời gian' : 'không đọc được kết quả';
      }
    }
    if (maLoi === 429) return loi(502, 'Hết lượt đọc, thử lại sau.');
    if (maLoi === 503) return loi(502, 'Máy đọc ảnh của Google đang quá tải, chờ 1–2 phút rồi tải lại ảnh.');
    loi(502, 'Gemini báo lỗi: ' + maLoi + '.');
  } catch (x) {
    loi(502, 'Không đọc được ảnh, thử chụp rõ hơn.');
  }
};
module.exports.config = { maxDuration: 60 };
