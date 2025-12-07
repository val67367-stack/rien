const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { authenticate } = require('../middleware/auth');

// list users (admin)
router.get('/', authenticate, (req,res)=>{
  if(req.user.role !== 'admin') return res.status(403).json({ error: 'FORBIDDEN' });
  const rows = db.prepare('SELECT id, username, display_name, role, created_at FROM users').all();
  res.json(rows);
});

// get self
router.get('/me', authenticate, (req,res)=>{
  const u = db.prepare('SELECT id, username, display_name, role FROM users WHERE id = ?').get(req.user.id);
  res.json(u);
});

// create user (admin)
router.post('/', authenticate, (req,res)=>{
  if(req.user.role !== 'admin') return res.status(403).json({ error: 'FORBIDDEN' });
  const { username, display_name, password, role } = req.body;
  if(!username || !password) return res.status(400).json({ error: 'USERNAME_AND_PASSWORD_REQUIRED' });
  // delegate to auth.register? simple insert
  const bcrypt = require('bcrypt');
  bcrypt.hash(password,10).then(hash=>{
    try{ const info = db.prepare('INSERT INTO users (username, display_name, password_hash, role) VALUES (?, ?, ?, ?)').run(username, display_name||username, hash, role||'eleve'); res.json({ id: info.lastInsertRowid, username, display_name: display_name||username, role: role||'eleve' }); }catch(e){ res.status(500).json({ error: 'DB_ERROR' }); }
  }).catch(err=> res.status(500).json({ error:'HASH_FAILED' }));
});

module.exports = router;
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { get, all, run } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// list users (admin)
router.get('/', authenticateToken, requireRole('admin'), (req,res)=>{
  const rows = all('SELECT id,username,display_name,role,created_at FROM users');
  res.json(rows);
});

// get profile
router.get('/me', authenticateToken, (req,res)=>{
  const u = get('SELECT id,username,display_name,role,created_at FROM users WHERE id=?',[req.user.id]);
  res.json(u);
});

// update user (admin or owner)
router.put('/:id', authenticateToken, async (req,res)=>{
  const id = parseInt(req.params.id,10);
  if(req.user.role !== 'admin' && req.user.id !== id) return res.status(403).json({error:'forbidden'});
  const { display_name, password, role } = req.body;
  if(password){
    const hash = await bcrypt.hash(password,10);
    run('UPDATE users SET password=? WHERE id=?',[hash,id]);
  }
  if(display_name) run('UPDATE users SET display_name=? WHERE id=?',[display_name,id]);
  if(role && req.user.role === 'admin') run('UPDATE users SET role=? WHERE id=?',[role,id]);
  const u = get('SELECT id,username,display_name,role,created_at FROM users WHERE id=?',[id]);
  res.json(u);
});

// delete user (admin)
router.delete('/:id', authenticateToken, requireRole('admin'), (req,res)=>{
  const id = parseInt(req.params.id,10);
  run('DELETE FROM users WHERE id=?',[id]);
  res.json({ok:true});
});

module.exports = router;
