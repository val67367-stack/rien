const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { db } = require('../db');
const { authenticate } = require('../middleware/auth');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');
if(!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive:true });
const storage = multer.diskStorage({ destination: UPLOAD_DIR, filename: (req,file,cb)=>{ const name = Date.now() + '_' + file.originalname.replace(/[^a-zA-Z0-9.\-]/g,'_'); cb(null, name); } });
const upload = multer({ storage });

// list devoirs
router.get('/', authenticate, (req,res)=>{
  const rows = db.prepare('SELECT * FROM devoirs ORDER BY created_at DESC').all(); res.json(rows);
});

// create devoir (teacher/admin)
router.post('/', authenticate, (req,res)=>{
  if(!['prof','admin'].includes(req.user.role)) return res.status(403).json({ error:'FORBIDDEN' });
  const { title, description, due_date, class_id } = req.body;
  try{ const info = db.prepare('INSERT INTO devoirs (title, description, due_date, class_id) VALUES (?, ?, ?, ?)').run(title, description, due_date, class_id); const rec = db.prepare('SELECT * FROM devoirs WHERE id = ?').get(info.lastInsertRowid); res.json(rec); }catch(e){ res.status(500).json({ error:'DB_ERROR' }); }
});

// upload rendu for a devoir
router.post('/:id/rendu', authenticate, upload.single('file'), (req,res)=>{
  const devoirId = req.params.id;
  if(!req.file) return res.status(400).json({ error:'NO_FILE' });
  try{
    const stmt = db.prepare('INSERT INTO attachments (owner_type, owner_id, filename, mime, path, size) VALUES (?, ?, ?, ?, ?, ?)');
    const info = stmt.run('devoir', devoirId, req.file.originalname, req.file.mimetype, req.file.filename, req.file.size);
    const rec = db.prepare('SELECT * FROM attachments WHERE id = ?').get(info.lastInsertRowid);
    res.json(rec);
  }catch(e){ res.status(500).json({ error:'DB_ERROR' }); }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { run, get, all } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'server_uploads');
if(!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive:true });

const storage = multer.diskStorage({
  destination: (req,file,cb)=> cb(null, UPLOAD_DIR),
  filename: (req,file,cb)=> cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

router.post('/', authenticateToken, requireRole('teacher','admin'), (req,res)=>{
  const { title, description, due_date } = req.body;
  const info = run('INSERT INTO devoirs (title,description,due_date,created_by) VALUES (?,?,?,?)',[title,description,due_date,req.user.id]);
  const d = get('SELECT * FROM devoirs WHERE id=?',[info.lastInsertRowid]);
  res.json(d);
});

router.get('/', authenticateToken, (req,res)=>{
  const rows = all('SELECT d.*, u.display_name as author FROM devoirs d LEFT JOIN users u ON u.id=d.created_by ORDER BY due_date ASC');
  res.json(rows);
});

router.post('/:id/rendu', authenticateToken, upload.single('file'), (req,res)=>{
  const devoirId = parseInt(req.params.id,10);
  if(!req.file) return res.status(400).json({error:'no_file'});
  const info = run('INSERT INTO rendus (devoir_id,user_id,filename,filepath,mimetype,size) VALUES (?,?,?,?,?)',
    [devoirId, req.user.id, req.file.originalname, req.file.filename, req.file.mimetype, req.file.size]);
  const r = get('SELECT * FROM rendus WHERE id=?',[info.lastInsertRowid]);
  res.json(r);
});

router.get('/:id/rendus', authenticateToken, (req,res)=>{
  const devoirId = parseInt(req.params.id,10);
  const rows = all('SELECT r.*, u.username, u.display_name FROM rendus r LEFT JOIN users u ON u.id=r.user_id WHERE r.devoir_id=?',[devoirId]);
  res.json(rows);
});

router.get('/rendu/:id/download', authenticateToken, (req,res)=>{
  const id = parseInt(req.params.id,10);
  const r = get('SELECT * FROM rendus WHERE id=?',[id]);
  if(!r) return res.status(404).json({error:'not_found'});
  const file = path.join(UPLOAD_DIR, r.filepath);
  res.download(file, r.filename);
});

router.delete('/rendu/:id', authenticateToken, (req,res)=>{
  const id = parseInt(req.params.id,10);
  const r = get('SELECT * FROM rendus WHERE id=?',[id]);
  if(!r) return res.status(404).json({error:'not_found'});
  if(req.user.role !== 'admin' && req.user.id !== r.user_id) return res.status(403).json({error:'forbidden'});
  // remove file
  try{ fs.unlinkSync(path.join(UPLOAD_DIR, r.filepath)); }catch(e){}
  run('DELETE FROM rendus WHERE id=?',[id]);
  res.json({ok:true});
});

module.exports = router;
