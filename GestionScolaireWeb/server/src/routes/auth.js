const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { db, migrate } = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

// register
router.post('/register', async (req,res)=>{
  const { username, password, display_name, role } = req.body;
  if(!username || !password) return res.status(400).json({ error: 'USERNAME_AND_PASSWORD_REQUIRED' });
  const hash = await bcrypt.hash(password, 10);
  try{
    const stmt = db.prepare('INSERT INTO users (username, display_name, password_hash, role) VALUES (?, ?, ?, ?)');
    const info = stmt.run(username, display_name||username, hash, role||'eleve');
    const user = { id: info.lastInsertRowid, username, display_name: display_name||username, role: role||'eleve' };
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
    res.json({ user, token });
  }catch(e){ if(e && e.code==='SQLITE_CONSTRAINT_UNIQUE') return res.status(400).json({ error:'USERNAME_TAKEN' }); res.status(500).json({ error: 'DB_ERROR' }); }
});

// login
router.post('/login', async (req,res)=>{
  const { username, password } = req.body;
  if(!username || !password) return res.status(400).json({ error: 'USERNAME_AND_PASSWORD_REQUIRED' });
  try{
    const user = db.prepare('SELECT id, username, display_name, password_hash, role FROM users WHERE username = ?').get(username);
    if(!user) return res.status(400).json({ error: 'INVALID_CREDENTIALS' });
    const match = await bcrypt.compare(password, user.password_hash);
    if(!match) return res.status(400).json({ error: 'INVALID_CREDENTIALS' });
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
    delete user.password_hash; res.json({ user, token });
  }catch(e){ res.status(500).json({ error:'DB_ERROR' }); }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { db, run, get } = require('../db');
const { signToken } = require('../middleware/auth');

router.post('/register', async (req,res)=>{
  const { username, password, display_name, role } = req.body;
  if(!username || !password) return res.status(400).json({error:'missing_fields'});
  const existing = get('SELECT id FROM users WHERE username=?',[username]);
  if(existing) return res.status(409).json({error:'username_taken'});
  const hash = await bcrypt.hash(password, 10);
  const info = run('INSERT INTO users (username,display_name,password,role) VALUES (?,?,?,?)',[username,display_name||username,hash,role||'student']);
  const user = get('SELECT id,username,display_name,role,created_at FROM users WHERE id=?',[info.lastInsertRowid]);
  const token = signToken(user);
  res.json({user,token});
});

router.post('/login', async (req,res)=>{
  const { username, password } = req.body;
  if(!username || !password) return res.status(400).json({error:'missing_fields'});
  const user = get('SELECT id,username,display_name,password,role FROM users WHERE username=?',[username]);
  if(!user) return res.status(401).json({error:'invalid_credentials'});
  const ok = await bcrypt.compare(password, user.password);
  if(!ok) return res.status(401).json({error:'invalid_credentials'});
  delete user.password;
  const token = signToken(user);
  res.json({user,token});
});

module.exports = router;
