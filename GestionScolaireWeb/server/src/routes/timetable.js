const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, (req,res)=>{
  const rows = db.prepare('SELECT * FROM timetable ORDER BY id').all(); res.json(rows);
});

router.post('/', authenticate, (req,res)=>{
  if(req.user.role !== 'admin' && req.user.role !== 'prof') return res.status(403).json({ error:'FORBIDDEN' });
  const { class_id, day, start_time, end_time, subject } = req.body;
  try{ const info = db.prepare('INSERT INTO timetable (class_id, day, start_time, end_time, subject) VALUES (?, ?, ?, ?, ?)').run(class_id, day, start_time, end_time, subject); const rec = db.prepare('SELECT * FROM timetable WHERE id = ?').get(info.lastInsertRowid); res.json(rec); }catch(e){ res.status(500).json({ error:'DB_ERROR' }); }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const { run, get, all } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.post('/', authenticateToken, requireRole('teacher','admin'), (req,res)=>{
  const { user_id, day_of_week, start_time, end_time, subject, room } = req.body;
  const info = run('INSERT INTO timetable (user_id,day_of_week,start_time,end_time,subject,room) VALUES (?,?,?,?,?,?)',[user_id,day_of_week,start_time,end_time,subject,room]);
  res.json(get('SELECT * FROM timetable WHERE id=?',[info.lastInsertRowid]));
});

router.get('/user/:id', authenticateToken, (req,res)=>{
  const id = parseInt(req.params.id,10);
  const rows = all('SELECT * FROM timetable WHERE user_id=? ORDER BY day_of_week,start_time',[id]);
  res.json(rows);
});

module.exports = router;
