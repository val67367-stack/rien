// Simple local SPA to demo local-only Pronote features
document.addEventListener('DOMContentLoaded', async function(){
  const root = document.getElementById('app');
  root.innerHTML = `<div class="gsw-topbar"><div class="gsw-logo">GestionScolaireWeb (local)</div><div style="margin-left:16px;flex:1"></div><div id="top-user"></div></div><div class="gsw-layout"><aside class="gsw-sidebar gsw-card"><nav class="gsw-side-nav"><a href="#dashboard" data-link>Dashboard</a><a href="#notes" data-link>Notes</a><a href="#devoirs" data-link>Devoirs</a><a href="#timetable" data-link>Emploi du temps</a><a href="#absences" data-link>Absences</a><a href="#messages" data-link>Messagerie</a><a href="#users" data-link>Utilisateurs</a></nav></aside><main class="gsw-main gsw-card" id="main"></main></div>`;

  // init storage
  try{ await window.GSW_Storage.open(); }catch(e){ console.error('DB open error',e); }

  // helper to render pages
  const routes = {
    dashboard: renderDashboard,
    notes: renderNotes,
    devoirs: renderDevoirs,
    timetable: renderTimetable,
    absences: renderAbsences,
    messages: renderMessages,
    users: renderUsers
  };

  function getHash(){ return location.hash.replace('#','') || 'dashboard'; }
  function setUserUI(){ const cur = window.GSW_AuthLocal.getCurrent(); document.getElementById('top-user').textContent = cur ? cur.username + ' ('+cur.role+')' : ''; }

  async function renderDashboard(){ const m = document.getElementById('main'); m.innerHTML = '<h2>Tableau de bord</h2><p>Bienvenue — interface locale.</p>'; }
  async function renderNotes(){ const m=document.getElementById('main'); m.innerHTML='<h2>Notes</h2><div id="notes-list">Chargement...</div>'; const cur = window.GSW_AuthLocal.getCurrent(); const list = await window.GSW_Storage.getAll('notes'); m.querySelector('#notes-list').innerHTML = '<pre>'+JSON.stringify(list, null, 2)+'</pre>'; }
  async function renderDevoirs(){ const m=document.getElementById('main'); m.innerHTML = '<h2>Devoirs</h2><div id="devoirs-list">Chargement...</div><div><h3>Déposer rendu</h3><form id="renduForm"><input name="devoirId" placeholder="Devoir id"><input type="file" name="file"><button>Déposer</button></form></div>'; const list = await window.GSW_Storage.getAll('devoirs'); m.querySelector('#devoirs-list').innerHTML = '<pre>'+JSON.stringify(list, null, 2)+'</pre>'; const form = m.querySelector('#renduForm'); form.addEventListener('submit', async function(e){ e.preventDefault(); const file = form.querySelector('input[type=file]').files[0]; const devoirId = form.devoirId.value; const cur = window.GSW_AuthLocal.getCurrent(); if(!file) return alert('Sélectionnez un fichier'); const rec = await window.GSW_DevoirLocal.addRenduFromFile(file, {devoirId, userId: cur.id}); alert('Rendu ajouté id='+rec.id); }); }
  async function renderTimetable(){ document.getElementById('main').innerHTML='<h2>Emploi du temps</h2><p>Non implémenté (demo)</p>'; }
  async function renderAbsences(){ document.getElementById('main').innerHTML='<h2>Absences</h2><p>Non implémenté (demo)</p>'; }
  async function renderMessages(){ const m=document.getElementById('main'); m.innerHTML='<h2>Messagerie</h2><div id="msg-box">Chargement...</div>'; const cur = window.GSW_AuthLocal.getCurrent(); const inbox = await window.GSW_MessageLocal.inbox(cur.id); m.querySelector('#msg-box').innerHTML = '<pre>'+JSON.stringify(inbox,null,2)+'</pre>'; }
  async function renderUsers(){ const m=document.getElementById('main'); m.innerHTML='<h2>Utilisateurs</h2><div id="users-list">Chargement...</div><form id="createUser"><input name="username" placeholder="username"><input name="password" placeholder="password"><select name="role"><option value="student">eleve</option><option value="teacher">prof</option><option value="admin">admin</option></select><button>Créer</button></form>'; const list = await window.GSW_Storage.getAll('users'); m.querySelector('#users-list').innerHTML = '<pre>'+JSON.stringify(list,null,2)+'</pre>'; const f = m.querySelector('#createUser'); f.addEventListener('submit', async function(e){ e.preventDefault(); const username = f.username.value; const password = f.password.value; const role = f.role.value; try{ await window.GSW_UserLocal.create({username, password, role}); alert('Créé'); location.reload(); }catch(err){ alert(String(err)); } }); }

  async function router(){ setUserUI(); const page = getHash(); const fn = routes[page] || routes.dashboard; await fn(); }
  window.addEventListener('hashchange', router);

  // initial actions: if no users create seed admin
  const users = await window.GSW_Storage.getAll('users');
  if(!users || users.length===0){ await window.GSW_UserLocal.create({username:'admin', password:'admin123', display_name:'Administrateur', role:'admin'}); }

  // simple login prompt if not logged
  if(!window.GSW_AuthLocal.getCurrent()){
    const name = prompt('Login (username)');
    const pwd = prompt('Mot de passe');
    try{ await window.GSW_AuthLocal.login({username:name,password:pwd}); }catch(e){ alert('Connexion échouée: '+e.message); }
  }

  router();
});
