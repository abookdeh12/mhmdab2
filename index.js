import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pool from './db.sql.js';
import { authRouter } from './routes_auth.js';
import { dataRouter } from './routes_data.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (_req, res) => res.json({ ok: true, name: 'ab-system-backend' }));
app.use('/auth', authRouter);
app.use('/api', dataRouter);

const PORT = process.env.PORT || 4000;

async function main() {
  app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
}

main().catch(err => { console.error(err); process.exit(1); });
