const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { authenticate } = require('../middleware/auth');

// list notes (any authenticated)
router.get('/', authenticate, (req,res)=>{
  const rows = db.prepare('SELECT * FROM notes ORDER BY created_at DESC').all();
  res.json(rows);
});

// add note (teacher/admin)
router.post('/', authenticate, (req,res)=>{
  if(!['prof','admin'].includes(req.user.role)) return res.status(403).json({ error:'FORBIDDEN' });
  const { student_id, subject, value } = req.body;
  try{
    const info = db.prepare('INSERT INTO notes (student_id, subject, value) VALUES (?, ?, ?)').run(student_id, subject, value);
    const rec = db.prepare('SELECT * FROM notes WHERE id = ?').get(info.lastInsertRowid);
    res.json(rec);
  }catch(e){ res.status(500).json({ error:'DB_ERROR' }); }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const { run, get, all } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.post('/', authenticateToken, requireRole('teacher','admin'), (req,res)=>{
  const { user_id, subject, grade, max_grade, comment } = req.body;
  const info = run('INSERT INTO notes (user_id,subject,grade,max_grade,comment) VALUES (?,?,?,?,?)',[user_id,subject,grade,max_grade||20,comment]);
  res.json(get('SELECT * FROM notes WHERE id=?',[info.lastInsertRowid]));
});

router.get('/user/:id', authenticateToken, (req,res)=>{
  const id = parseInt(req.params.id,10);
  const rows = all('SELECT * FROM notes WHERE user_id=?',[id]);
  res.json(rows);
});

module.exports = router;
