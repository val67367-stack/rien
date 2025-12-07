// UserService.js — centralise la logique utilisateurs (création, mise à jour, suppression, recherche)
(function(){
  // Helper to read/write the global data object stored via GSW_data
  async function _getAllData(){
    if(window.GSW_data && typeof window.GSW_data.getAll === 'function') return window.GSW_data.getAll();
    return {};
  }

  function _saveAllData(d){ if(window.GSW_data && typeof window.GSW_data.saveAll === 'function') return window.GSW_data.saveAll(d); return null; }

  async function getAll(){
    const d = await _getAllData();
    return Array.isArray(d.users) ? d.users.slice() : [];
  }

  async function getById(id){ const users = await getAll(); return users.find(u=>String(u.id)===String(id)) || null; }

  async function findByUsername(username){ if(!username) return null; const users = await getAll(); return users.find(u=>String(u.username)===String(username)) || null; }

  async function create(user){
    if(!user || !user.username) throw new Error('USERNAME_REQUIRED');
    const username = String(user.username).trim();
    const existing = await findByUsername(username);
    if(existing) throw new Error('USERNAME_TAKEN');
    const d = await _getAllData(); d.users = d.users || [];
    const newId = user.id || Date.now();
    const toAdd = Object.assign({}, user, { id: newId });
    d.users.push(toAdd);
    _saveAllData(d);
    return toAdd;
  }

  async function update(id, patch){
    if(!id) throw new Error('ID_REQUIRED');
    const d = await _getAllData(); d.users = d.users || [];
    const idx = d.users.findIndex(u=>String(u.id)===String(id));
    if(idx===-1) throw new Error('NOT_FOUND');
    // if username changes, ensure uniqueness
    if(patch && patch.username){
      const other = d.users.find(u=>String(u.username)===String(patch.username) && String(u.id)!==String(id));
      if(other) throw new Error('USERNAME_TAKEN');
    }
    d.users[idx] = Object.assign({}, d.users[idx], patch);
    _saveAllData(d);
    return d.users[idx];
  }

  async function remove(id){
    if(!id) throw new Error('ID_REQUIRED');
    const d = await _getAllData(); d.users = d.users || [];
    const idx = d.users.findIndex(u=>String(u.id)===String(id));
    if(idx===-1) throw new Error('NOT_FOUND');
    // prevent deletion of last admin
    const admins = d.users.filter(u=>u.role==='admin');
    if(d.users[idx].role==='admin' && admins.length<=1){ throw new Error('LAST_ADMIN'); }
    d.users.splice(idx,1);
    _saveAllData(d);
    return true;
  }

  // expose service
  window.GSW = window.GSW || {};
  window.GSW.Services = window.GSW.Services || {};
  window.GSW.Services.UserService = {
    getAll, getById, findByUsername, create, update, remove
  };
})();
