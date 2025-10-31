// src/routes/enventRoutes.js
const router = require('express').Router();
const mysql = require('mysql2/promise');
const cookieParser = require('cookie-parser'); // chỉ cần ở server.js
const { v4: uuidv4 } = require('uuid');

const dbPool = mysql.createPool({
  host: process.env.MYSQL_HOST,
  port: process.env.MYSQL_PORT,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  waitForConnections: true, connectionLimit: 10,
});

function ensureSessionId(req, res) {
  let sid = req.cookies?.anon_session_id;
  if (!sid) {
    sid = uuidv4();
    res.cookie('anon_session_id', sid, { maxAge: 30*24*3600*1000, httpOnly: true, sameSite: 'Lax' });
  }
  return sid;
}

const ALLOWED_TYPES = new Set(['view','detail','add_to_cart','purchase','wishlist','search_query','click_reco']);

router.post('/', async (req, res) => {
  try { console.log(
      '[events] auth peek -> req.user:',
      req.user && { user_id: req.user.user_id },
      'req.user_id:',
      req.user_id
    );
    const {
      event_type,
      product_id = null,
      source = null,
      position = null,
      dwell_ms = null,
      query_text = null,
      alg_version = process.env.RECO_ALG_VERSION || null,
      meta_json = null,
    } = req.body || {};

    if (!ALLOWED_TYPES.has(event_type)) {
      return res.status(400).json({ success:false, error:'invalid event_type' });
    }
    if (['view','detail','add_to_cart','purchase','wishlist','click_reco'].includes(event_type) && !product_id) {
      return res.status(400).json({ success:false, error:'product_id required' });
    }
    if (event_type === 'search_query' && !query_text) {
      return res.status(400).json({ success:false, error:'query_text required' });
    }

    const userId = req.user?.user_id || null;
    const anonSessionId = userId ? null : ensureSessionId(req, res);

    const [result] = await dbPool.execute(
      `INSERT INTO user_event
       (user_id, anon_session_id, product_id, event_type, source, position, dwell_ms, query_text, alg_version, meta_json, created_at)
       VALUES (?,?,?,?,?,?,?,?,?,CAST(? AS JSON), NOW())`,
      [
        userId,
        anonSessionId,
        product_id,
        event_type,
        source,
        position,
        dwell_ms,
        query_text,
        alg_version,
        meta_json ? JSON.stringify(meta_json) : null,
      ]
    );

    return res.json({ success:true, event_id: result.insertId });
  } catch (e) {
    console.error('[events] insert error:', e);
    return res.status(500).json({ success:false, error:e.message });
  }
});

module.exports = router;
