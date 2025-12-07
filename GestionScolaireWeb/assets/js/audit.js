// audit.js — scan local project files for external references (no external network calls)
(function(){
  const FILES = [
    'index.html','login.html','dashboard-eleve.html','dashboard-parent.html','dashboard-prof.html','dashboard-admin.html',
    'emploi-du-temps.html','notes.html','absences.html','devoirs.html','messagerie.html','gestion-users.html','audit.html',
    'assets/js/auth.js','assets/js/data.js','assets/js/app.js','assets/js/nav.js','assets/js/forms.js','assets/js/devoirs-upload.js','assets/js/audit.js',
    'assets/css/style.css',
    'docs/README.md','docs/AUTH-SYSTEM.md','docs/TEST-VALIDATION.md','docs/CHANGELOG.md', 'README.md'
  ];

  const PATTERNS = [
    /https?:\/\//i,
    /<form[^>]+action=["']?https?:/i,
    /fetch\(\s*["']https?:/i,
    /src=["']https?:/i,
    /cdnjs/i,
    /googleapis/i,
    /bootstrap/i,
    /firebase/i
  ];

  function scanText(text, file){
    const results = [];
    const lines = text.split(/\r?\n/);
    for(let i=0;i<lines.length;i++){
      const line = lines[i];
      PATTERNS.forEach(p=>{
        if(p.test(line)){
          results.push({file:file,line:i+1,problem:line.trim().slice(0,300),excerpt:line.trim()});
        }
      });
    }
    return results;
  }

  async function fetchFile(path){
    // fetch local file (same origin)
    try{
      const res = await fetch(path, {cache:'no-store'});
      if(!res.ok) return {path,content:null,error:'HTTP '+res.status};
      const txt = await res.text();
      return {path,content:txt};
    }catch(e){
      return {path,content:null,error:e.message};
    }
  }

  async function runAudit(){
    const summary = document.getElementById('auditSummary');
    const resultsEl = document.getElementById('auditResults');
    summary.innerHTML = 'Analyse en cours...'; resultsEl.innerHTML='';
    const allResults = [];
    let scanned=0;
    for(const f of FILES){
      const r = await fetchFile(f);
      if(r.content){
        scanned++;
        const res = scanText(r.content,f);
        allResults.push(...res);
      } else {
        // if file missing, still mark scanned? show error
        allResults.push({file:f,line:null,problem:'Fichier introuvable ou lecture impossible: '+(r.error||'')});
      }
    }
    // render summary
    summary.innerHTML = `<p>Fichiers scannés: ${FILES.length}. Problèmes trouvés: ${allResults.length}.</p><p>Statut: ${allResults.length===0 ? '<strong style="color:green">OK</strong>' : '<strong style="color:red">NON OK</strong>'}</p>`;
    if(allResults.length===0){ resultsEl.innerHTML = '<p>Aucune référence externe détectée.</p>'; return; }
    // render table
    const rows = allResults.map(r=>{
      const line = r.line? r.line : '-';
      const prob = r.problem || r.excerpt || '';
      const safe = (window.GSW_util && window.GSW_util.escapeHtml) ? window.GSW_util.escapeHtml(prob) : String(prob).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
      return `<tr><td>${r.file}</td><td>${line}</td><td>${safe}</td></tr>`;
    }).join('');
    resultsEl.innerHTML = `<table class="rendu-table"><thead><tr><th>Fichier</th><th>Ligne</th><th>Extrait</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  // use shared escapeHtml when available (GSW_util), fallback below

  document.addEventListener('DOMContentLoaded',function(){
    // require admin
    if(window.GSW_auth && window.GSW_auth.authorizePage){
      window.GSW_auth.authorizePage(['admin']);
    }
    const btn = document.getElementById('runAudit');
    if(btn) btn.addEventListener('click',runAudit);
    // run once on load
    runAudit();
  });

  window.GSW_audit = { runAudit };
})();
