// forms/forms.js — admin UI to list form submissions and export JSON
(function(){
  async function init(){
    const root = document.getElementById('pnContent') || document.body;
    root.innerHTML = '';
    const h = document.createElement('h2'); h.textContent = 'Envois de formulaires (local)';
    const ctr = document.createElement('div'); ctr.style.margin='8px 0';
    const expBtn = document.createElement('button'); expBtn.textContent = 'Exporter JSON'; expBtn.className='dv-btn';
    const clearBtn = document.createElement('button'); clearBtn.textContent = 'Supprimer tout'; clearBtn.className='dv-btn'; clearBtn.style.marginLeft='8px';
    ctr.appendChild(expBtn); ctr.appendChild(clearBtn);
    const listWrap = document.createElement('div'); listWrap.id='formsList'; listWrap.style.marginTop='12px';
    root.appendChild(h); root.appendChild(ctr); root.appendChild(listWrap);

    async function render(){
      const items = (window.GSW_LocalForm && typeof window.GSW_LocalForm.listAll==='function') ? await window.GSW_LocalForm.listAll() : [];
      if(!items || items.length===0){ listWrap.innerHTML = '<p>Aucun envoi enregistré.</p>'; return; }
      const rows = items.map(it=>{
        const f = Object.keys(it.fields||{}).map(k=>`<strong>${escapeHtml(k)}</strong>: ${escapeHtml(String(it.fields[k]))}`).join('<br>');
        const at = (it.attachments||[]).map(a=>`<span>${escapeHtml(a.filename||a.nomFichier||String(a.id||''))} (${escapeHtml(a.mime||'')})</span>`).join('<br>');
        return `<tr data-id="${it.id}"><td>${escapeHtml(String(it.id))}</td><td>${escapeHtml(it.created_at||'')}</td><td>${f}</td><td>${at}</td><td><button class="delBtn">Supprimer</button></td></tr>`;
      }).join('');
      listWrap.innerHTML = `<table class="rendu-table"><thead><tr><th>ID</th><th>Date</th><th>Champs</th><th>Pièces jointes</th><th></th></tr></thead><tbody>${rows}</tbody></table>`;
      listWrap.querySelectorAll('.delBtn').forEach(b=>{ b.addEventListener('click', async function(e){ const tr = this.closest('tr'); const id = tr && tr.dataset && tr.dataset.id; if(!id) return; await window.GSW_LocalForm.remove(Number(id)); render(); }); });
    }

    expBtn.addEventListener('click', ()=>{ if(window.GSW_LocalForm && typeof window.GSW_LocalForm.exportJSON==='function') window.GSW_LocalForm.exportJSON(); });
    clearBtn.addEventListener('click', async ()=>{ if(!confirm('Supprimer tous les envois ?')) return; const items = await window.GSW_LocalForm.listAll(); for(const it of items){ await window.GSW_LocalForm.remove(it.id); } render(); });
    render();
  }

  function escapeHtml(s){ if(window.GSW_util && typeof window.GSW_util.escapeHtml==='function') return window.GSW_util.escapeHtml(s); return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  document.addEventListener('DOMContentLoaded', function(){ if(document.body && document.body.getAttribute('data-page')==='forms') init(); });
})();
