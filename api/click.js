/**
 * POST /api/click
 * body: { coachUid, url }
 *
 * 選手用ページで参考資料リンクが押されたときに呼ばれ、
 * noteiq_clicks/{coachUid} の counts.<urlキー> を +1 する。
 * サーバー（Firebase Admin）が書き込むので、Firestoreのセキュリティルール変更は不要。
 */
const { db, FieldValue } = require('./_admin');

// URL を Firestore のマップキーに使える安全な文字列へ（. や / を含まない）
function urlKey(url) {
  return Buffer.from(String(url)).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 120);
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
    const coachUid = body && body.coachUid;
    const url = body && body.url;
    if (!coachUid || !url) return res.status(400).json({ error: 'Missing coachUid or url' });

    const key = urlKey(url);
    const ref = db.collection('noteiq_clicks').doc(String(coachUid));
    await ref.set({
      counts: { [key]: FieldValue.increment(1) },
      urls:   { [key]: String(url) },        // キー→実URLの対応（コーチ側の突き合わせ用）
      updatedAt: new Date().toISOString()
    }, { merge: true });

    res.status(200).json({ ok: true });
  } catch (err) {
    console.error('click error:', err);
    res.status(500).json({ error: err.message });
  }
};
