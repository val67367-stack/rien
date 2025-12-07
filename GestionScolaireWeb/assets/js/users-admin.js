/* Module administration utilisateurs - utilise GSW_data (localStorage / IndexedDB wrapper)
   Fonctionnalités: créer/modifier/supprimer, recherche, filtre par rôle, pagination
*/
(function(){
  const roles = ['admin','prof','eleve','parent'];

  function maybeAwait(v){ if(v && typeof v.then==='function') return v; return Promise.resolve(v); }

  // DOM
  const tableBody = document.querySelector('#users-table tbody');
  const filterRole = document.getElementById('filter-role');
  const filterSearch = document.getElementById('filter-search');
  const perPageSelect = document.getElementById('per-page');
  const prevBtn = document.getElementById('prev-page');
  const nextBtn = document.getElementById('next-page');
  const pageInfo = document.getElementById('page-info');
  const btnCreate = document.getElementById('btn-create-user');

  const modal = document.getElementById('user-modal');
  const form = document.getElementById('user-form');
  const cancelBtn = document.getElementById('cancel-btn');

  let allUsers = [];
  let filtered = [];
  let currentPage = 1;
  let perPage = parseInt(perPageSelect.value,10)||10;

  async function loadUsers(){
    try{
      // Use the new UserService if available
      if(window.GSW && window.GSW.Services && window.GSW.Services.UserService){
        allUsers = await window.GSW.Services.UserService.getAll();
      } else {
        const res = await maybeAwait(window.GSW_data.getUsers());
        allUsers = Array.isArray(res)? res.slice() : [];
      }
      // ensure numeric id
      allUsers.forEach(u=>{ u.id = u.id||Math.floor(Math.random()*1000000); });
      applyFilters();
    }catch(e){ console.error('Erreur lecture users',e); allUsers = []; applyFilters(); }
  }

  function applyFilters(){
    const role = filterRole.value;
    const q = (filterSearch.value||'').trim().toLowerCase();
    filtered = allUsers.filter(u=>{
      if(role && String(u.role)!==String(role)) return false;
      if(!q) return true;
      return (String(u.name||'')+ ' ' + String(u.username||'')).toLowerCase().includes(q);
    });
    currentPage = 1; render();
  }

  function render(){
    perPage = parseInt(perPageSelect.value,10)||10;
    const total = Math.max(1, Math.ceil(filtered.length / perPage));
    if(currentPage>total) currentPage = total;
    const start = (currentPage-1)*perPage;
    const pageItems = filtered.slice(start, start+perPage);

    tableBody.innerHTML = '';
    for(const u of pageItems){
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${u.id}</td>
        <td>${escapeHtml(u.name||'')}</td>
        <td>${escapeHtml(u.username||'')}</td>
        <td>${escapeHtml(u.role||'')}</td>
        <td>
          <button class="btn small btn-edit" data-id="${u.id}">Modifier</button>
          <button class="btn small danger btn-delete" data-id="${u.id}">Suppr</button>
        </td>
      `;
      tableBody.appendChild(tr);
    }

    pageInfo.textContent = `${currentPage} / ${total}`;
    prevBtn.disabled = currentPage<=1;
    nextBtn.disabled = currentPage>=total;
  }

  function escapeHtml(s){ return (window.GSW_util && window.GSW_util.escapeHtml) ? window.GSW_util.escapeHtml(s) : String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  // Modal helpers
  function openModal(user){
    const title = modal.querySelector('#modal-title');
    form.reset();
    if(user){
      title.textContent = 'Modifier utilisateur';
      form.elements['id'].value = user.id;
      form.elements['name'].value = user.name||'';
      form.elements['username'].value = user.username||'';
      form.elements['role'].value = user.role||'eleve';
    }else{
      title.textContent = 'Créer un utilisateur';
      form.elements['id'].value = '';
    }
    modal.setAttribute('aria-hidden','false');
    modal.classList.add('open');
  }
  function closeModal(){ modal.setAttribute('aria-hidden','true'); modal.classList.remove('open'); }

  // Save user via GSW_data.update(cb)
  function persistModify(updater){
    return new Promise((resolve,reject)=>{
      try{
        window.GSW_data.update(function(data){
          data.users = data.users || [];
          updater(data.users);
        });
        resolve(true);
      }catch(e){ reject(e); }
    });
  }

  async function onSave(e){
    e.preventDefault();
    const id = form.elements['id'].value;
    const name = (form.elements['name'].value||'').trim();
    const username = (form.elements['username'].value||'').trim();
    const password = (form.elements['password'].value||'').trim();
    const role = (form.elements['role'].value||'').trim();

    // validation
    if(!name || !username){ alert('Nom et Identifiant requis'); return; }
    if(!roles.includes(role)){ alert('Rôle invalide'); return; }

    // username uniqueness check
    const existingUsers = allUsers || ((window.GSW_data && window.GSW_data.getUsers) ? window.GSW_data.getUsers() : []);
    const collision = existingUsers.find(u=> String(u.username||'')===String(username) && String(u.id)!==String(id));
    if(collision){ alert('Identifiant déjà utilisé par un autre utilisateur'); return; }

    try{
      if(window.GSW && window.GSW.Services && window.GSW.Services.UserService){
        if(id){
          await window.GSW.Services.UserService.update(id, { name:name, username:username, role:role, ...(password?{password:password}: {}) });
        } else {
          await window.GSW.Services.UserService.create({ name:name, username:username, password:password||'', role:role });
        }
      } else {
        // fallback to legacy persistModify
        if(id){
          await persistModify(function(users){
            const idx = users.findIndex(u=>String(u.id)===String(id));
            if(idx===-1) return;
            users[idx].name = name;
            users[idx].username = username;
            if(password) users[idx].password = password;
            users[idx].role = role;
          });
        } else {
          const newId = Date.now();
          await persistModify(function(users){ users.push({id:newId,name:name,username:username,password:password||'',role:role}); });
        }
      }
    }catch(err){
      const msg = (err && err.message) ? err.message : 'Erreur lors de la sauvegarde';
      alert(msg);
      return;
    }

    await loadUsers();
    closeModal();
  }

  async function onDelete(id){
    if(!confirm('Supprimer cet utilisateur ?')) return;
    try{
      if(window.GSW && window.GSW.Services && window.GSW.Services.UserService){
        await window.GSW.Services.UserService.remove(id);
      } else {
        // fallback behavior
        await persistModify(function(users){
          const idx = users.findIndex(u=>String(u.id)===String(id));
          if(idx!==-1) users.splice(idx,1);
        });
      }
      await loadUsers();
    }catch(err){
      const code = err && err.message ? err.message : '';
      if(code === 'LAST_ADMIN') alert('Impossible de supprimer le dernier administrateur.');
      else alert('Erreur suppression: ' + (err && err.message ? err.message : '')); 
    }
  }

  // events
  filterRole.addEventListener('change', applyFilters);
  filterSearch.addEventListener('input', debounce(applyFilters,250));
  perPageSelect.addEventListener('change', ()=>{ currentPage=1; render(); });
  prevBtn.addEventListener('click', ()=>{ if(currentPage>1){ currentPage--; render(); }});
  nextBtn.addEventListener('click', ()=>{ currentPage++; render(); });
  btnCreate.addEventListener('click', ()=> openModal(null));
  cancelBtn.addEventListener('click', ()=> closeModal());
  form.addEventListener('submit', onSave);

  // delegation for edit/delete
  tableBody.addEventListener('click', function(e){
    const ed = e.target.closest('.btn-edit');
    if(ed){ const id = ed.dataset.id; const u = allUsers.find(x=>String(x.id)===String(id)); openModal(u); return; }
    const del = e.target.closest('.btn-delete');
    if(del){ const id = del.dataset.id; onDelete(id); return; }
  });

  // simple debounce (use util if available)
  const debounce = (window.GSW_util && window.GSW_util.debounce) ? window.GSW_util.debounce : function(fn,ms){ let t; return function(){ clearTimeout(t); t=setTimeout(()=>fn.apply(this,arguments),ms); }; };

  // init
  document.addEventListener('DOMContentLoaded', function(){ loadUsers(); });

})();
