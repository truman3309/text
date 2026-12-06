// ============================================================
// 資料庫用量 API：瀏覽器 → /api/db-usage（Vercel）→ Supabase
// 給網頁上方狀態列的「資料庫已使用…」和「明細」視窗用。
// 只做一件事：呼叫 Supabase 裡的 get_db_usage() 函式（唯讀，只回傳大小和數量）。
// 金鑰跟 /api/db 一樣，只存在 Vercel 環境變數，不會送到瀏覽器。
// 放在跟 db.js 同一個資料夾（api/），部署後網址就是 /api/db-usage
// ============================================================
import { handlePreflight } from './_cors.js';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_SERVICE_ROLE ||
  process.env.SUPABASE_SECRET_KEY;

export default async function handler(req, res){
  if(handlePreflight(req, res)) return;
  if(req.method !== 'GET' && req.method !== 'POST'){
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if(!SUPABASE_URL || !SERVICE_KEY) return res.status(500).json({ error: '伺服器設定不完整' });

  try{
    const r = await fetch(SUPABASE_URL + '/rest/v1/rpc/get_db_usage', {
      method: 'POST',
      headers: {
        apikey: SERVICE_KEY,
        Authorization: 'Bearer ' + SERVICE_KEY,
        'Content-Type': 'application/json',
      },
      body: '{}',
    });
    const text = await r.text();
    if(!r.ok){
      console.error('[supabase rpc get_db_usage]', r.status, text.slice(0, 300));
      return res.status(502).json({ error: '讀取用量失敗，請確認已在 Supabase 執行 get_db_usage 的 SQL' });
    }
    return res.status(200).json({ data: text ? JSON.parse(text) : null });
  } catch(err){
    console.error(err);
    return res.status(502).json({ error: '伺服器錯誤' });
  }
}
