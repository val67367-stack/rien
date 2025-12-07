// Rendu minimal des dashboards selon rôle
(function(){
  function renderTimetable(user){
    const esc = (s)=> (window.GSW_util && typeof window.GSW_util.escapeHtml === 'function') ? window.GSW_util.escapeHtml(s) : String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const d = window.GSW_data.getAll();
    const tt = (d.timetable||[]).find(t=>t.userId===user.id) || {entries:[]};
    return `<section class=card><h3>Emploi du temps</h3>` +
      `<ul class="item-list">${tt.entries.map(e=>`<li><strong>${esc(e.day)} ${esc(e.time)}</strong> — ${esc(e.subject)}</li>`).join('')}</ul></section>`;
  }
  function renderNotes(user){
    const esc = (s)=> (window.GSW_util && typeof window.GSW_util.escapeHtml === 'function') ? window.GSW_util.escapeHtml(s) : String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const d = window.GSW_data.getAll();
    const notes = (d.notes||[]).filter(n=>n.studentId===user.id);
    return `<section class=card><h3>Notes</h3><ul class="item-list">${notes.map(n=>`<li>${esc(n.subject)}: ${esc(String(n.value))} — ${esc(n.date)}</li>`).join('')}</ul></section>`;
  }
  function renderAbsences(user){
    const esc = (s)=> (window.GSW_util && typeof window.GSW_util.escapeHtml === 'function') ? window.GSW_util.escapeHtml(s) : String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const d = window.GSW_data.getAll();
    const abs = (d.absences||[]).filter(a=>a.studentId===user.id);
    return `<section class=card><h3>Absences</h3><ul class="item-list">${abs.map(a=>`<li>${esc(a.date)} — ${esc(a.type)} — ${esc(a.reason||'')}</li>`).join('')}</ul></section>`;
  }

  function profPanel(user){
    const d = window.GSW_data.getAll();
    // simple form pour ajouter note
    return `<section class=card><h3>Actions professeur</h3>
      <form id="noteForm"><label>Élève (id)</label><input id="nf_student" required>
      <label>Matière</label><input id="nf_subject" required>
      <label>Note</label><input id="nf_value" required>
      <button type="submit">Enregistrer note</button></form>
      <div id="noteMsg"></div>
      <h4>Rendus des élèves</h4>
      <div class="rendus-block"><div class="rendus-ui"><input class="rendus-search" type="search" placeholder="Rechercher fichiers / élève..."><label class="perpage-label">Par page: <select class="rendus-perpage"><option value="5">5</option><option value="10">10</option></select></label><button class="rendus-prev">Précédent</button><button class="rendus-next">Suivant</button></div>
      <div class="rendus-professor-container"></div></div>
      </section>`;
  }

  function adminPanel(){
    return `<section class=card><h3>Administration</h3>
      <p>Gestion utilisateurs (prototype) : la création/édition se fait via la console ou la modification directe du localStorage.</p>
      </section>`;
  }

  function parentView(user){
    const d = window.GSW_data.getAll();
    const child = (d.users||[]).find(u=>u.id === user.childId);
    if(!child) return `<p>Enfant non trouvé.</p>`;
    return `<section class=card><h3>Vue parent pour ${child.name}</h3>` + renderTimetable(child) + renderNotes(child) + renderAbsences(child) + `</section>`;
  }

  function mount(){
    const container = document.getElementById('roleContent');
    if(!container) return;
    const user = window.GSW_auth.getCurrent();
    if(!user){ location.href='login.html'; return; }
    let html = `<p>Connecté en tant que <strong>${user.name}</strong> (${user.role})</p>`;
    if(user.role==='eleve'){
      html += renderTimetable(user)+renderNotes(user)+renderAbsences(user);
    } else if(user.role==='parent'){
      html += parentView(user);
    } else if(user.role==='prof'){
      html += `<section class=card><h3>Liste des élèves</h3>`;
      const d=window.GSW_data.getAll();
      const studs = (d.users||[]).filter(u=>u.role==='eleve');
      html += `<ul class="item-list">${studs.map(s=>`<li>${s.id} — ${s.name} (classe ${s.classId||'-'})</li>`).join('')}</ul></section>`;
      html += profPanel(user);
    } else if(user.role==='admin'){
      html += adminPanel();
    }
    container.innerHTML = html;

    // After injecting HTML, refresh rendus tables if module available
    if(window.GSW_devoirsUpload && window.GSW_devoirsUpload.refreshRendusTables){
      window.GSW_devoirsUpload.refreshRendusTables();
    }

    // hook forms
    const nf = document.getElementById('noteForm');
    if(nf){
      nf.addEventListener('submit',function(e){
        e.preventDefault();
        const sid = parseInt(document.getElementById('nf_student').value,10);
        const subj = document.getElementById('nf_subject').value.trim();
        const val = parseFloat(document.getElementById('nf_value').value);
        window.GSW_data.update(d=>{
          d.notes = d.notes || [];
          d.notes.push({id:Date.now(),studentId:sid,subject:subj,value:val,teacherId:user.id,date:new Date().toISOString().slice(0,10)});
        });
        document.getElementById('noteMsg').textContent = 'Note ajoutée.';
      });
    }
  }

  document.addEventListener('DOMContentLoaded',function(){
    mount();
    const lnk = document.getElementById('logoutLink');
    if(lnk) lnk.addEventListener('click',function(e){e.preventDefault(); window.GSW_auth.logout();});
  });

})();
