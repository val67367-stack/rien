require('dotenv').config();
const path = require('path');
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

// static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// attach routes
app.use('/auth', require('./src/routes/auth'));
app.use('/users', require('./src/routes/users'));
app.use('/notes', require('./src/routes/notes'));
app.use('/devoirs', require('./src/routes/devoirs'));
app.use('/messages', require('./src/routes/messages'));
app.use('/timetable', require('./src/routes/timetable'));

app.get('/health', (req,res)=> res.json({ok:true,now:new Date()}));

app.listen(PORT, ()=> console.log(`GSW local backend listening on http://localhost:${PORT}`));
require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const morgan = require('morgan');
const bodyParser = require('body-parser');
const { db, run, get, all } = require('./src/db');
const bcrypt = require('bcrypt');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(morgan('dev'));

// create uploads folder
const UP_DIR = path.join(__dirname, 'server_uploads');
if(!fs.existsSync(UP_DIR)) fs.mkdirSync(UP_DIR,{recursive:true});
app.use('/uploads', express.static(UP_DIR));

// routes
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/users', require('./src/routes/users'));
app.use('/api/devoirs', require('./src/routes/devoirs'));
app.use('/api/messages', require('./src/routes/messages'));
app.use('/api/notes', require('./src/routes/notes'));
app.use('/api/timetable', require('./src/routes/timetable'));

// health
app.get('/api/health', (req,res)=> res.json({ok:true,now:new Date()}));

// Seed admin if no users
function ensureAdmin(){
  const u = all('SELECT id FROM users LIMIT 1');
  if(u.length===0){
    const seedPwd = process.env.ADMIN_PWD || 'admin123';
    const hash = bcrypt.hashSync(seedPwd,10);
    run('INSERT INTO users (username,display_name,password,role) VALUES (?,?,?,?)',['admin','Administrateur',hash,'admin']);
    console.log('Seeded admin user (username=admin)');
  }
}

ensureAdmin();

const PORT = process.env.PORT || 3001;
if(require.main === module){
  app.listen(PORT, ()=> console.log('GSW server started on', PORT));
}

module.exports = app;
