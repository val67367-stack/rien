// NoteServiceLocal — simple notes stored in IndexedDB
(function(global){
  async function add(note){ // note: {userId,subject,grade,max_grade,comment}
    const n = Object.assign({}, note, { created_at: new Date().toISOString() });
    const id = await window.GSW_Storage.add('notes', n); n.id = id; return n;
  }
  async function listByUser(userId){ const all = await window.GSW_Storage.queryIndex ? await window.GSW_Storage.queryIndex('notes','userId',userId) : (await window.GSW_Storage.getAll('notes')).filter(n=>String(n.userId)===String(userId)); return all; }
  async function remove(id){ return await window.GSW_Storage.remove('notes', id); }

  global.GSW_NoteLocal = { add, listByUser, remove };
})(window);
