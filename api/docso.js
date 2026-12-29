// Đọc ảnh sổ tồn kho bếp bằng Gemini. Cần biến môi trường GEMINI_API_KEY trên Vercel.
module.exports = async function (req, res) {
  if (req.method !== 'POST') return res.status(405).json({ err: 'Chỉ nhận POST' });
  var key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ err: 'Chưa cài khóa GEMINI_API_KEY trên Vercel' });
  try {
    var o = req.headers.origin;
    if (!o || new URL(o).host !== req.headers.host) return res.status(403).json({ err: 'Không được phép' });
    var b = req.body || {};
    if (!b.anh || b.anh.length > 4e6) return res.status(400).json({ err: 'Ảnh trống hoặc quá lớn' });
    var ten = (b.ten || []).slice(0, 80).join('; ');
    var nhac = 'Đây là ảnh sổ tồn kho bếp quán trà sữa, viết tay tiếng Việt. Đọc từng loại hàng và số TỒN CUỐI (cột hoặc số tồn mới nhất). ' +
      'Nếu tên khớp một tên trong danh sách sau thì ghi đúng tên đó: ' + ten + '. Không đoán: số không đọc được thì để ton là chuỗi rỗng. ' +
      'Trả về JSON: {"rows":[{"ten":"...","ton":"...","dv":"..."}]}. dv là đơn vị ghi trong sổ, không có thì để rỗng.';
    var r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + (process.env.GEMINI_MODEL || 'gemini-3.8-flash') + ':generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: nhac }, { inlineData: { mimeType: 'image/jpeg', data: b.anh } }] }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });
    var j = await r.json();
    if (!r.ok) return res.status(502).json({ err: 'Gemini báo lỗi ' + r.status });
    var t = j.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('');
    var rows = JSON.parse(t).rows;
    if (!Array.isArray(rows)) throw new Error('rows');
    res.status(200).json({ rows: rows.slice(0, 100) });
  } catch (x) {
    res.status(502).json({ err: 'Không đọc được ảnh, thử chụp rõ hơn' });
  }
};
