// pronote/app.js - simple router and renderers for Pronote-lite pages
(function(){
  function esc(s){ return (window.GSW_util && typeof window.GSW_util.escapeHtml==='function') ? window.GSW_util.escapeHtml(s) : String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  async function currentUser(){
    if(window.GSW && window.GSW.Services && window.GSW.Services.AuthService) return window.GSW.Services.AuthService.getCurrent();
    if(window.GSW_auth && typeof window.GSW_auth.getCurrent==='function') return window.GSW_auth.getCurrent();
    return null;
  }

  function renderTopUser(u){ const el = document.getElementById('pnUser'); if(!el) return; if(!u) el.textContent='(non connecté)'; else el.textContent = u.name + ' ('+u.role+')'; }

  async function renderDashboard(){
    const d = window.GSW_data.getAll();
    const user = await currentUser();
    const notes = (d.notes||[]).filter(n=> n.studentId === user.id);
    const devoirs = (d.devoirs||[]).slice(0,5);
    const msgs = (d.messages||[]).filter(m=> m.to===user.id || m.from===user.id).slice(-5);
    const content = document.getElementById('pnContent');
    if(!content) return;
    content.innerHTML = `
      <div class="pn-grid">
        <div class="pn-card">
          <h3>Résumé des notes</h3>
          <div>Moyenne: <strong>${computeAvg(notes)}</strong></div>
          <table class="pn-table"><thead><tr><th>Matière</th><th>Note</th></tr></thead><tbody>${notes.map(n=>`<tr><td>${esc(n.subject)}</td><td>${esc(String(n.value))}</td></tr>`).join('')}</tbody></table>
        </div>
        <div class="pn-card">
          <h3>Prochains devoirs</h3>
          <ul>${devoirs.map(dv=>`<li><strong>${esc(dv.title)}</strong> — ${esc(dv.due||'')}</li>`).join('')}</ul>
        </div>
      </div>
      <div class="pn-card" style="margin-top:12px"><h3>Messages récents</h3><ul>${msgs.map(m=>`<li>${esc(m.subject||'(sans sujet)')} — ${esc(m.body||'')}</li>`).join('')}</ul></div>
    `;
  }

  function computeAvg(notes){ if(!notes||notes.length===0) return '-'; const sum = notes.reduce((s,n)=>s + (parseFloat(n.value)||0),0); return (sum/notes.length).toFixed(2); }

  async function renderNotes(){ const d = window.GSW_data.getAll(); const user = await currentUser(); const notes = (d.notes||[]).filter(n=> n.studentId === user.id); const content = document.getElementById('pnContent'); if(!content) return; content.innerHTML = `<div class="pn-card"><h3>Notes</h3><table class="pn-table"><thead><tr><th>Élève</th><th>Matière</th><th>Note</th><th>Date</th></tr></thead><tbody>${notes.map(n=>`<tr><td>${esc(user.name)}</td><td>${esc(n.subject)}</td><td>${esc(String(n.value))}</td><td>${esc(n.date)}</td></tr>`).join('')}</tbody></table></div>`; }

  async function renderDevoirs(){ const d = window.GSW_data.getAll(); const devoirs = d.devoirs||[]; const content = document.getElementById('pnContent'); if(!content) return; content.innerHTML = `<div class="pn-card"><h3>Devoirs</h3><table class="pn-table"><thead><tr><th>Titre</th><th>Classe</th><th>Échéance</th></tr></thead><tbody>${devoirs.map(dv=>`<tr><td>${esc(dv.title)}</td><td>${esc(String(dv.classId))}</td><td>${esc(dv.due||'')}</td></tr>`).join('')}</tbody></table></div>`; }

  async function renderTimetable(){ const d = window.GSW_data.getAll(); const user = await currentUser(); const tt = (d.timetable||[]).find(t=>t.userId===user.id) || {entries:[]}; const content = document.getElementById('pnContent'); if(!content) return; content.innerHTML = `<div class="pn-card"><h3>Emploi du temps</h3><ul>${tt.entries.map(e=>`<li>${esc(e.day)} ${esc(e.time)} — ${esc(e.subject)}</li>`).join('')}</ul></div>`; }

  async function renderAbsences(){ const d = window.GSW_data.getAll(); const user = await currentUser(); const abs = (d.absences||[]).filter(a=> a.studentId===user.id); const content = document.getElementById('pnContent'); if(!content) return; content.innerHTML = `<div class="pn-card"><h3>Absences</h3><ul>${abs.map(a=>`<li>${esc(a.date)} — ${esc(a.type)} ${esc(a.reason||'')}</li>`).join('')}</ul></div>`; }

  async function renderMessages(){ const d = window.GSW_data.getAll(); const user = await currentUser(); const conv = (d.messages||[]).filter(m=> m.to===user.id || m.from===user.id); const content = document.getElementById('pnContent'); if(!content) return; content.innerHTML = `<div class="pn-card"><h3>Messagerie</h3><ul>${conv.map(m=>`<li><strong>${esc(m.subject||'(sans sujet)')}</strong><div class="muted">${esc(m.body)}</div></li>`).join('')}</ul></div>`; }

  async function renderUsers(){ const svc = (window.GSW && window.GSW.Services && window.GSW.Services.UserService) ? window.GSW.Services.UserService : null; let users = [];
    if(svc) users = await svc.getAll(); else users = window.GSW_data.getAll().users||[];
    const content = document.getElementById('pnContent'); if(!content) return; content.innerHTML = `<div class="pn-card"><h3>Utilisateurs</h3><table class="pn-table"><thead><tr><th>ID</th><th>Nom</th><th>Identifiant</th><th>Rôle</th></tr></thead><tbody>${users.map(u=>`<tr><td>${esc(u.id)}</td><td>${esc(u.name)}</td><td>${esc(u.username)}</td><td>${esc(u.role)}</td></tr>`).join('')}</tbody></table></div>`; }

  async function mount(){
    const user = await currentUser(); renderTopUser(user);
    const page = document.body.getAttribute('data-page') || 'dashboard';
    if(page==='dashboard') await renderDashboard();
    else if(page==='notes') await renderNotes();
    else if(page==='devoirs') await renderDevoirs();
    else if(page==='timetable') await renderTimetable();
    else if(page==='absences') await renderAbsences();
    else if(page==='messages') await renderMessages();
    else if(page==='users') await renderUsers();
    // Update sidebar counts
    try{ const d = window.GSW_data.getAll(); document.getElementById('pnNextDueCount').textContent = (d.devoirs||[]).length; document.getElementById('pnAbsCount').textContent = (d.absences||[]).length; document.getElementById('pnMsgCount').textContent = (d.messages||[]).length; }catch(e){}
  }

  document.addEventListener('DOMContentLoaded', mount);

})();
