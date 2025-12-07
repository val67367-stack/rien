// local-form-bindings.js — bind forms marked with `data-local-save="true"` to LocalFormService
(function(){
  async function handleSubmit(e){
    e.preventDefault();
    const form = e.currentTarget;
    if(!window.GSW_LocalForm || typeof window.GSW_LocalForm.submit !== 'function'){
      alert('Service local de formulaires non disponible');
      return;
    }
    const fd = new FormData(form);
    try{
      const rec = await window.GSW_LocalForm.submit(fd);
      // show confirmation
      const msg = form.getAttribute('data-confirm') || 'Envoi enregistré localement.';
      // simple inline confirmation
      const conf = document.createElement('div'); conf.className='form-confirm'; conf.textContent = msg; form.parentNode.insertBefore(conf, form.nextSibling);
      setTimeout(()=>{ try{ conf.remove(); }catch(e){} }, 4000);
      // reset form
      try{ form.reset(); }catch(e){}
      // optional callback
      const cb = form.getAttribute('data-callback'); if(cb && window[cb] && typeof window[cb]==='function') window[cb](rec);
    }catch(err){ console.error('LocalForm submit error', err); alert('Erreur enregistrement local: '+(err && err.message?err.message:err)); }
  }

  document.addEventListener('DOMContentLoaded', function(){
    const forms = Array.from(document.querySelectorAll('form[data-local-save="true"]'));
    forms.forEach(f=>{ f.addEventListener('submit', handleSubmit); });
  });
})();
