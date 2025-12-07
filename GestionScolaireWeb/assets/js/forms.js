// forms.js — gestion 100% locale des formulaires
// Intercepte tous les submits, effectue une validation légère et émet un événement personnalisé
(function(){
  function hasExternalAction(form){
    const act = form.getAttribute('action');
    return act && /https?:\/\//i.test(act);
  }

  function validateRequired(form){
    const fields = Array.from(form.querySelectorAll('[required]'));
    for(const f of fields){
      if(!f.value || String(f.value).trim()===''){
        f.classList.add('error-field');
        return {ok:false, field:f, msg:'Merci de remplir tous les champs requis.'};
      }
    }
    return {ok:true};
  }

  document.addEventListener('DOMContentLoaded',function(){
    // Scan forms
    const forms = Array.from(document.forms || []);
    forms.forEach(form=>{
      // Supprime toute action externe pour éviter envoi réseau
      if(hasExternalAction(form)){
        form.removeAttribute('action');
      }

      // Interception globale
      form.addEventListener('submit',function(e){
        // Empêche envoi réseau
        e.preventDefault();
        // simple validation
        const v = validateRequired(form);
        if(!v.ok){
          const errEl = form.querySelector('.error') || document.createElement('div');
          errEl.className = 'error';
          errEl.textContent = v.msg;
          if(!form.querySelector('.error')) form.appendChild(errEl);
          v.field && v.field.focus();
          return;
        }
        // Emit a custom event so que les handlers locaux puissent l'écouter si besoin
        const evt = new CustomEvent('gsw:submit',{detail:{form:form}});
        form.dispatchEvent(evt);
      });
    });
  });

  window.GSW_forms = { validateRequired };
})();
