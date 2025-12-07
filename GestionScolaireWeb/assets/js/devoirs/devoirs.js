// UI module for Devoirs: upload, listing, preview, delete, filters
(function(){
  async function init(){
    const container = document.getElementById('pnContent') || document.body;
    const svc = window.GSW && window.GSW.Services && window.GSW.Services.DevoirService ? window.GSW.Services.DevoirService : null;
    const auth = window.GSW && window.GSW.Services && window.GSW.Services.AuthService ? window.GSW.Services.AuthService : window.GSW_auth;
    if(!svc || !auth){ console.warn('Devoirs module requires DevoirService and AuthService'); return; }
    const user = await auth.getCurrent();
    const devoirs = await svc.listDevoirs();

    // build DOM
    const root = document.createElement('div'); root.className='dv-container';
    // upload form
    const upload = document.createElement('div'); upload.className='dv-upload';
    const form = document.createElement('form'); form.id='dvUploadForm'; form.enctype='multipart/form-data';
    const select = document.createElement('select'); select.name='devoirId'; select.required=true; select.innerHTML = '<option value="">Choisir un devoir</option>' + devoirs.map(d=>`<option value="${d.id}">${escape(d.title)}</option>`).join('');
    const fileInput = document.createElement('input'); fileInput.type='file'; fileInput.name='file'; fileInput.accept='application/pdf,image/*,text/*,audio/*,video/*';
    const submit = document.createElement('button'); submit.type='submit'; submit.className='dv-btn'; submit.textContent='Déposer le rendu';
    form.appendChild(select); form.appendChild(fileInput); form.appendChild(submit);
    upload.appendChild(form);

    // filters
    const filters = document.createElement('div'); filters.className='dv-filters';
    const search = document.createElement('input'); search.type='search'; search.placeholder='Rechercher fichier / type';
    const sort = document.createElement('select'); sort.innerHTML = '<option value="date_desc">Plus récents</option><option value="date_asc">Plus anciens</option><option value="name_asc">Nom A→Z</option>';
    filters.appendChild(search); filters.appendChild(sort);

    // list
    const listWrap = document.createElement('div'); listWrap.className='dv-list';
    const table = document.createElement('table'); table.className='dv-table';
    const thead = document.createElement('thead'); thead.innerHTML = '<tr><th>Fichier</th><th>Type</th><th>Taille</th><th>Date</th><th>Actions</th></tr>';
    const tbody = document.createElement('tbody'); table.appendChild(thead); table.appendChild(tbody); listWrap.appendChild(table);

    root.appendChild(upload); root.appendChild(filters); root.appendChild(listWrap);
    container.innerHTML=''; container.appendChild(root);

    async function refresh(){
      const did = select.value;
      if(!did){ tbody.innerHTML = '<tr><td colspan="5" class="dv-small">Sélectionnez un devoir pour voir les rendus.</td></tr>'; return; }
      let rendus = await svc.listRendusByDevoir(did) || [];
      const q = (search.value||'').toLowerCase();
      if(q){ rendus = rendus.filter(r=> (r.nomFichier||'').toLowerCase().includes(q) || (r.typeMime||'').toLowerCase().includes(q)); }
      const s = sort.value;
      if(s==='date_asc') rendus.sort((a,b)=> new Date(a.dateDepot)-new Date(b.dateDepot));
      else if(s==='name_asc') rendus.sort((a,b)=> (a.nomFichier||'').localeCompare(b.nomFichier||''));
      else rendus.sort((a,b)=> new Date(b.dateDepot)-new Date(a.dateDepot));
      tbody.innerHTML = '';
      if(rendus.length===0){ tbody.innerHTML = '<tr><td colspan="5" class="dv-small">Aucun rendu</td></tr>'; return; }
      rendus.forEach(r=>{ const tr = document.createElement('tr'); tr.dataset.id = r.id; const tdName = document.createElement('td'); tdName.textContent = r.nomFichier; const tdType = document.createElement('td'); tdType.textContent = r.typeMime; const tdSize = document.createElement('td'); tdSize.textContent = r.size ? r.size + ' octets' : ''; const tdDate = document.createElement('td'); tdDate.textContent = new Date(r.dateDepot).toLocaleString(); const tdActions = document.createElement('td'); tdActions.className='dv-actions';
        const btnPreview = document.createElement('button'); btnPreview.textContent='Aperçu'; btnPreview.type='button'; btnPreview.className='dv-btn'; btnPreview.addEventListener('click',()=> showPreview(r));
        const btnDownload = document.createElement('button'); btnDownload.textContent='Télécharger'; btnDownload.type='button'; btnDownload.addEventListener('click',()=> downloadRendu(r));
        const btnDelete = document.createElement('button'); btnDelete.textContent='Suppr'; btnDelete.type='button'; btnDelete.addEventListener('click', async ()=>{ if(!confirm('Supprimer ce rendu ?')) return; const ok = await svc.deleteRendu(r.id); if(ok) refresh(); else alert('Suppression impossible'); });
        tdActions.appendChild(btnPreview); tdActions.appendChild(btnDownload); tdActions.appendChild(btnDelete);
        tr.appendChild(tdName); tr.appendChild(tdType); tr.appendChild(tdSize); tr.appendChild(tdDate); tr.appendChild(tdActions); tbody.appendChild(tr);
      });
    }

    function escape(s){ return (window.GSW_util && window.GSW_util.escapeHtml) ? window.GSW_util.escapeHtml(s) : String(s||''); }

    async function showPreview(r){
      // create blob and show in modal-like element
      const blob = svc.base64ToBlob(r.base64, r.typeMime);
      if(!blob){ alert('Impossible de générer l\'aperçu'); return; }
      const url = URL.createObjectURL(blob);
      // simple preview area
      const modal = document.createElement('div'); modal.style.position='fixed'; modal.style.left='0'; modal.style.top='0'; modal.style.right='0'; modal.style.bottom='0'; modal.style.background='rgba(0,0,0,0.6)'; modal.style.display='flex'; modal.style.alignItems='center'; modal.style.justifyContent='center';
      const box = document.createElement('div'); box.style.maxWidth='90%'; box.style.maxHeight='90%'; box.style.background='#fff'; box.style.padding='12px'; box.style.borderRadius='8px';
      if(r.typeMime && r.typeMime.startsWith('image/')){
        const img = document.createElement('img'); img.src = url; img.className='dv-preview'; box.appendChild(img);
      } else if(r.typeMime === 'application/pdf'){
        // use object/embed for pdf preview
        const obj = document.createElement('object'); obj.data = url; obj.type = 'application/pdf'; obj.width='800'; obj.height='600'; box.appendChild(obj);
      } else if(r.typeMime && r.typeMime.startsWith('text/')){
        const txt = document.createElement('pre'); const reader = new FileReader(); reader.onload = ()=>{ txt.textContent = reader.result; }; reader.readAsText(blob); box.appendChild(txt);
      } else if(r.typeMime && (r.typeMime.startsWith('audio/') || r.typeMime.startsWith('video/'))){
        const media = document.createElement(r.typeMime.startsWith('audio/') ? 'audio' : 'video'); media.controls=true; media.src=url; media.style.maxWidth='80vw'; box.appendChild(media);
      } else {
        box.appendChild(document.createTextNode('Aperçu non disponible pour ce type de fichier.')); 
      }
      const close = document.createElement('button'); close.textContent='Fermer'; close.className='dv-btn'; close.style.marginTop='8px'; close.addEventListener('click', ()=>{ URL.revokeObjectURL(url); document.body.removeChild(modal); });
      box.appendChild(close); modal.appendChild(box); document.body.appendChild(modal);
    }

    function downloadRendu(r){ const blob = svc.base64ToBlob(r.base64, r.typeMime); if(!blob){ alert('Impossible de télécharger'); return; } const url = URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=r.nomFichier||'rendu'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
    }

    // events
    form.addEventListener('submit', async function(e){ e.preventDefault(); if(!fileInput.files || fileInput.files.length===0){ alert('Sélectionnez un fichier'); return; } if(!select.value){ alert('Choisissez un devoir'); return; } const f = fileInput.files[0]; submit.disabled=true; try{ await svc.addRenduFromFile(f,{devoirId: select.value, eleveId: user.id}); fileInput.value=''; await refresh(); }catch(err){ alert('Erreur upload: '+(err && err.message?err.message:err)); } finally{ submit.disabled=false; } });
    select.addEventListener('change', refresh);
    search.addEventListener('input', debounce(refresh,250));
    sort.addEventListener('change', refresh);

    // helpers
    function debounce(fn,ms){ let t; return function(){ clearTimeout(t); t=setTimeout(()=>fn.apply(this,arguments),ms); }; }

    // initial
    refresh();
  }

  // auto init on pronote deverds page
  document.addEventListener('DOMContentLoaded', function(){ if(document.body && document.body.getAttribute('data-page')==='devoirs') init(); });

})();
