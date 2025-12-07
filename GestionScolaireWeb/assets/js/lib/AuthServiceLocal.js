// AuthServiceLocal — client-only auth using IndexedDB via GSW_Storage
(function(global){
  const STORAGE_KEY = 'gsw_session';

  async function hashPassword(password){
    try{
      const enc = new TextEncoder();
      const data = enc.encode(String(password));
      const hash = await crypto.subtle.digest('SHA-256', data);
      const b64 = btoa(String.fromCharCode(...new Uint8Array(hash)));
      return b64;
    }catch(e){ return null; }
  }

  async function register({username,password,display_name,role}){
    if(!username || !password) throw new Error('missing');
    const users = await window.GSW_Storage.getAll('users');
    if(users.find(u=>u.username===username)) throw new Error('username_taken');
    const passHash = await hashPassword(password);
    const user = { id: 'u_'+Date.now()+'_'+Math.floor(Math.random()*999), username, display_name: display_name||username, password: passHash, role: role||'student', created_at: new Date().toISOString() };
    await window.GSW_Storage.add('users', user);
    const session = { id: user.id, username: user.username, role: user.role, createdAt: Date.now() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    return session;
  }

  async function login({username,password}){
    if(!username || !password) throw new Error('missing');
    const users = await window.GSW_Storage.getAll('users');
    const user = users.find(u=>u.username===username);
    if(!user) throw new Error('invalid');
    const passHash = await hashPassword(password);
    if(passHash !== user.password) throw new Error('invalid');
    const session = { id: user.id, username: user.username, role: user.role, createdAt: Date.now() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    return session;
  }

  function logout(){ localStorage.removeItem(STORAGE_KEY); }

  function getCurrent(){ try{ return JSON.parse(localStorage.getItem(STORAGE_KEY)||'null'); }catch(e){ return null; } }

  function requireRole(roles){ const cur = getCurrent(); if(!cur) return false; if(typeof roles === 'string') roles=[roles]; return roles.includes(cur.role); }

  global.GSW_AuthLocal = { register, login, logout, getCurrent, requireRole, hashPassword };
})(window);
