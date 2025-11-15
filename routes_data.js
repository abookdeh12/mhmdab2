import express from 'express';
import jwt from 'jsonwebtoken';
import pool from './db.sql.js';

export const dataRouter = express.Router();

function auth(req, res, next){
  const hdr = req.headers.authorization || '';
  const token = hdr.startsWith('Bearer ')? hdr.slice(7): '';
  if(!token) return res.status(401).json({error:'missing token'});
  try{
    const secret = process.env.JWT_SECRET || 'dev_secret';
    req.user = jwt.verify(token, secret);
    next();
  }catch(e){ return res.status(401).json({error:'invalid token'}); }
}

// Attach auth to all below
dataRouter.use(auth);

// Helper to read accountId from header (multi-tenant)
function accountId(req){ return req.headers['x-account-id'] || 'default'; }

// Generic list/fetch helpers
async function list(table, acc){
  const [rows] = await pool.query(`SELECT * FROM ${table} WHERE account_id = ?`, [acc]);
  return rows;
}
async function upsert(table, row){
  const keys = Object.keys(row);
  const cols = keys.join(',');
  const placeholders = keys.map(()=> '?').join(',');
  const upd = keys.filter(k => k !== 'id').map(k=> `${k}=VALUES(${k})`).join(',');
  const sql = `INSERT INTO ${table} (${cols}) VALUES (${placeholders}) ON DUPLICATE KEY UPDATE ${upd}`;
  const vals = keys.map(k=> row[k]);
  await pool.query(sql, vals);
}
async function del(table, id, acc){
  await pool.query(`DELETE FROM ${table} WHERE id = ? AND account_id = ?`, [id, acc]);
}

const tables = ['clients','items','packages','subs','sales','debts','expenses'];

// Read all collections
dataRouter.get('/all', async (req,res)=>{
  const acc = accountId(req);
  const out = {};
  for(const t of tables){ out[t] = await list(t, acc); }
  res.json(out);
});

// Upsert per table
for(const t of tables){
  dataRouter.post(`/${t}`, async (req,res)=>{
    const acc = accountId(req);
    const body = req.body || {};
    if(!body.id) return res.status(400).json({error:'id required'});
    await upsert(t, { ...body, account_id: acc });
    res.json({ ok: true });
  });
  dataRouter.delete(`/${t}/:id`, async (req,res)=>{
    const acc = accountId(req);
    await del(t, req.params.id, acc);
    res.json({ ok: true });
  });
}
