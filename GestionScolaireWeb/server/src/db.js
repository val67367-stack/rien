const path = require('path');
const Database = require('better-sqlite3');
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data.sqlite');

const db = new Database(DB_PATH);

function migrate(){
  // users
  db.exec(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    display_name TEXT,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'eleve',
    meta TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`);

  // notes
  db.exec(`CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    subject TEXT,
    value TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`);

  // devoirs
  db.exec(`CREATE TABLE IF NOT EXISTS devoirs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    due_date TEXT,
    class_id TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`);

  // messages
  db.exec(`CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    from_id INTEGER,
    to_id INTEGER,
    subject TEXT,
    body TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`);

  // attachments (files saved to uploads/)
  db.exec(`CREATE TABLE IF NOT EXISTS attachments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_type TEXT,
    owner_id INTEGER,
    filename TEXT,
    mime TEXT,
    path TEXT,
    size INTEGER,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`);

  // timetable
  db.exec(`CREATE TABLE IF NOT EXISTS timetable (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_id TEXT,
    day TEXT,
    start_time TEXT,
    end_time TEXT,
    subject TEXT
  )`);
}

module.exports = { db, migrate };
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const DB_FILE = process.env.NODE_ENV === 'test'
  ? ':memory:'
  : (process.env.GSW_DB_FILE || path.join(__dirname, '..', 'gsw.db'));
const SCHEMA = path.join(__dirname, 'schema.sql');

function init(){
  const useFile = DB_FILE !== ':memory:';
  const exists = useFile && fs.existsSync(DB_FILE);
  const db = new Database(DB_FILE);
  // Load schema for fresh DB (file-based) or for in-memory test DB
  const sql = fs.readFileSync(SCHEMA, 'utf8');
  db.exec(sql);
  return db;
}

const db = init();

module.exports = {
  db,
  run(sql, params){
    return db.prepare(sql).run(params);
  },
  get(sql, params){
    return db.prepare(sql).get(params);
  },
  all(sql, params){
    return db.prepare(sql).all(params);
  }
};
