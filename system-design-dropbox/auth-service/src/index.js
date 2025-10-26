import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Pool } from 'pg';
import morgan from 'morgan';
import dotenv from 'dotenv';

dotenv.config();
const app = express();
app.use(express.json());
app.use(morgan('dev'));

const db = new Pool({ connectionString: process.env.POSTGRES_URI || 'postgres://user:password@db:5432/users' });
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

// Simple init: create table if not exists
(async function init(){
  await db.query(`CREATE TABLE IF NOT EXISTS users (id serial PRIMARY KEY, email text UNIQUE NOT NULL, password text NOT NULL, created_at TIMESTAMP DEFAULT NOW())`);
})();

app.post('/register', async (req, res) => {
  const { email, password } = req.body;
  if(!email || !password) return res.status(400).json({ error: 'email & password required' });
  const hash = await bcrypt.hash(password, 10);
  try {
    await db.query('INSERT INTO users(email, password) VALUES($1, $2)', [email, hash]);
    res.json({ message: 'User created' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if(!email || !password) return res.status(400).json({ error: 'email & password required' });
  const result = await db.query('SELECT * FROM users WHERE email=$1', [email]);
  if (!result.rows.length) return res.status(404).json({ error: 'User not found' });
  const user = result.rows[0];
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(403).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '2h' });
  res.json({ token });
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Auth service running on port ${PORT}`));
