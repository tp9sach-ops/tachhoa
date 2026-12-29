// Đọc cột TỒN CUỐI của sổ Báo cáo nấu bằng Gemini. Cần biến GEMINI_API_KEY trên Vercel.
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
    var r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + (process.env.GEMINI_MODEL || 'gemini-3.8-flash') + ':generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ inlineData: { mimeType: 'image/jpeg', data: b.anh } }, { text: nhac }] }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });
    if (!r.ok) return loi(502, r.status === 429 ? 'Hết lượt đọc, thử lại sau.' : 'Gemini báo lỗi ' + r.status + '.');
    var j = await r.json();
    var so = JSON.parse(j.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join(''));
    if (!Array.isArray(so) || so.length !== b.hang.length) return loi(502, 'Kết quả thiếu dòng, hãy chụp lại.');
    res.status(200).json({ so: so });
  } catch (x) {
    loi(502, 'Không đọc được ảnh, thử chụp rõ hơn.');
  }
};
