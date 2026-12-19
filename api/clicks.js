/**
 * GET /api/clicks?coachUid=XXXX
 *
 * コーチ画面用：noteiq_clicks/{coachUid} を読み、
 * { counts: { "<url>": 回数, ... } } を実URLをキーにして返す。
 * サーバー（Firebase Admin）が読むので、Firestoreのセキュリティルール変更は不要。
 */
const { db } = require('./_admin');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const coachUid = req.query && req.query.coachUid;
    if (!coachUid) return res.status(400).json({ error: 'Missing coachUid' });

    const snap = await db.collection('noteiq_clicks').doc(String(coachUid)).get();
    if (!snap.exists) return res.status(200).json({ counts: {} });

    const data = snap.data() || {};
    const rawCounts = data.counts || {};
    const urls = data.urls || {};
    // 内部キー → 実URL に戻して返す
    const counts = {};
    Object.keys(rawCounts).forEach(k => {
      const u = urls[k];
      if (u) counts[u] = rawCounts[k];
    });
    res.status(200).json({ counts });
  } catch (err) {
    console.error('clicks error:', err);
    res.status(500).json({ error: err.message });
  }
};
