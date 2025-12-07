const { migrate } = require('./db');
try{
  migrate();
  console.log('Migration complete.');
  process.exit(0);
}catch(e){ console.error('Migration failed', e); process.exit(1); }
