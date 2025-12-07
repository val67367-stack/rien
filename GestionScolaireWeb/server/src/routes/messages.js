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

// send message (optional attachments)
router.post('/', authenticate, upload.array('attachments', 5), (req,res)=>{
  const { to_id, subject, body } = req.body;
  if(!to_id) return res.status(400).json({ error:'TO_REQUIRED' });
  try{
    const info = db.prepare('INSERT INTO messages (from_id, to_id, subject, body) VALUES (?, ?, ?, ?)').run(req.user.id, to_id, subject||'', body||'');
    const msgId = info.lastInsertRowid;
    // store attachments records
    for(const f of (req.files||[])){
      db.prepare('INSERT INTO attachments (owner_type, owner_id, filename, mime, path, size) VALUES (?, ?, ?, ?, ?, ?)').run('message', msgId, f.originalname, f.mimetype, f.filename, f.size);
    }
    const msg = db.prepare('SELECT * FROM messages WHERE id = ?').get(msgId);
    res.json(msg);
  }catch(e){ res.status(500).json({ error:'DB_ERROR' }); }
});

// inbox
router.get('/inbox', authenticate, (req,res)=>{
  const rows = db.prepare('SELECT * FROM messages WHERE to_id = ? ORDER BY created_at DESC').all(req.user.id);
  res.json(rows);
});

// thread
router.get('/thread/:otherId', authenticate, (req,res)=>{
  const other = req.params.otherId;
  const rows = db.prepare('SELECT * FROM messages WHERE (from_id = ? AND to_id = ?) OR (from_id = ? AND to_id = ?) ORDER BY created_at').all(req.user.id, other, other, req.user.id);
  res.json(rows);
});

module.exports = router;
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { run, get, all } = require('../db');
const { authenticateToken } = require('../middleware/auth');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'server_uploads');
if(!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive:true });
const storage = multer.diskStorage({ destination:(req,file,cb)=>cb(null, UPLOAD_DIR), filename:(req,file,cb)=>cb(null, Date.now() + '-' + file.originalname)});
const upload = multer({ storage });

router.post('/', authenticateToken, upload.array('attachments', 6), (req,res)=>{
  const { to_id, subject, body } = req.body;
  const info = run('INSERT INTO messages (from_id,to_id,subject,body) VALUES (?,?,?,?)',[req.user.id,to_id,subject,body]);
  const msgId = info.lastInsertRowid;
  if(req.files && req.files.length){
    req.files.forEach(f=> run('INSERT INTO attachments (message_id,filename,filepath,mimetype,size) VALUES (?,?,?,?,?)',[msgId,f.originalname,f.filename,f.mimetype,f.size]));
  }
  const m = get('SELECT * FROM messages WHERE id=?',[msgId]);
  res.json(m);
});

router.get('/inbox', authenticateToken, (req,res)=>{
  const rows = all('SELECT m.*, u.display_name as from_name FROM messages m LEFT JOIN users u ON u.id = m.from_id WHERE m.to_id = ? ORDER BY created_at DESC',[req.user.id]);
  res.json(rows);
});

router.get('/:id', authenticateToken, (req,res)=>{
  const id = parseInt(req.params.id,10);
  const m = get('SELECT m.*, fu.display_name as from_name, tu.display_name as to_name FROM messages m LEFT JOIN users fu ON fu.id=m.from_id LEFT JOIN users tu ON tu.id=m.to_id WHERE m.id=?',[id]);
  if(!m) return res.status(404).json({error:'not_found'});
  const atts = all('SELECT id,filename FROM attachments WHERE message_id=?',[id]);
  res.json({message:m,attachments:atts});
});

router.get('/attachment/:id/download', authenticateToken, (req,res)=>{
  const id = parseInt(req.params.id,10);
  const a = get('SELECT * FROM attachments WHERE id=?',[id]);
  if(!a) return res.status(404).json({error:'not_found'});
  const file = path.join(UPLOAD_DIR, a.filepath);
  res.download(file, a.filename);
});

module.exports = router;
