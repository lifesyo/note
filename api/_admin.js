/**
 * Firebase Admin の共通初期化。
 * 環境変数（Note IQ の Firebase プロジェクト noteiq-5c55d のサービスアカウント）:
 *   FIREBASE_PROJECT_ID
 *   FIREBASE_CLIENT_EMAIL
 *   FIREBASE_PRIVATE_KEY   （改行は \n でエスケープされた文字列でOK）
 */
const admin = require('firebase-admin');

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n')
    })
  });
}

module.exports = { admin, db: admin.firestore(), FieldValue: admin.firestore.FieldValue };
