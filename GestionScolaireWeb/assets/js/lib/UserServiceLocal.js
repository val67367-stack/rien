// UserServiceLocal — user CRUD and helpers on top of GSW_Storage
(function(global){
  async function list(){ return await window.GSW_Storage.getAll('users'); }
  async function getById(id){ return await window.GSW_Storage.get('users', id); }
  async function findByUsername(username){ const u = await list(); return u.find(x=>x.username===username); }
  async function create({username,display_name,password,role}){
    if(!username) throw new Error('missing');
    if(await findByUsername(username)) throw new Error('exists');
    const pwHash = password ? await window.GSW_AuthLocal.hashPassword(password) : null;
    const user = { id: 'u_'+Date.now()+Math.floor(Math.random()*999), username, display_name: display_name||username, password: pwHash, role: role||'student', created_at: new Date().toISOString() };
    const id = await window.GSW_Storage.add('users', user);
    return user;
  }
  async function update(id, patch){
    const u = await getById(id); if(!u) throw new Error('notfound');
    if(patch.password) u.password = await window.GSW_AuthLocal.hashPassword(patch.password);
    if(patch.display_name) u.display_name = patch.display_name;
    if(patch.role) u.role = patch.role;
    await window.GSW_Storage.put('users', u);
    return u;
  }
  async function remove(id){
    // protect last admin
    const all = await list();
    const admins = all.filter(u=>u.role==='admin');
    if(admins.length<=1 && admins.some(a=>a.id===id)) throw new Error('last_admin');
    await window.GSW_Storage.remove('users', id); return true;
  }

  global.GSW_UserLocal = { list, getById, findByUsername, create, update, remove };
})(window);
