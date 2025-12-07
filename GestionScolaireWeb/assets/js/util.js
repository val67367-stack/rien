/* util.js - fonctions utilitaires partagées pour le projet
   Expose sous window.GSW_util
*/
(function(){
  function escapeHtml(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function formatDate(d){ try{ return new Date(d).toLocaleString(); }catch(e){ return d; } }
  function debounce(fn,ms){ let t; return function(){ clearTimeout(t); t=setTimeout(()=>fn.apply(this,arguments),ms); }; }

  function fileToBase64(file){
    return new Promise((resolve,reject)=>{
      const reader = new FileReader();
      reader.onload = ()=> resolve(String(reader.result).split(',')[1]);
      reader.onerror = ()=> reject(new Error('Lecture du fichier impossible'));
      reader.readAsDataURL(file);
    });
  }

  function base64ToText(base64){
    try{
      // Prefer TextDecoder for proper UTF-8 decoding
      const bytes = base64ToUint8Array(base64);
      if(typeof TextDecoder !== 'undefined'){
        try{ return new TextDecoder('utf-8').decode(bytes); }catch(e){ /* fallback below */ }
      }
      // fallback to older atob-based decode
      try{ return decodeURIComponent(escape(window.atob(base64))); }catch(e){ try{ return window.atob(base64); }catch(e2){ return ''; } }
    }catch(e){ return ''; }
  }

  function base64ToUint8Array(base64){
    const raw = atob(base64);
    const u8 = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; ++i) u8[i] = raw.charCodeAt(i);
    return u8;
  }

  function loadScript(src){
    return new Promise((resolve,reject)=>{
      try{
        const s = document.createElement('script'); s.src = src; s.defer = true; s.onload = ()=>resolve(); s.onerror = (e)=>reject(e); document.head.appendChild(s);
      }catch(e){ reject(e); }
    });
  }

  // Lazy-load vendor scripts with caching (avoid double loads)
  const _lazyCache = {};
  function lazyLoadVendor(name, src){
    if(_lazyCache[name]) return _lazyCache[name];
    const p = loadScript(src).then(()=>window[name] || null).catch(()=>null);
    _lazyCache[name] = p; return p;
  }

  window.GSW_util = { escapeHtml, formatDate, debounce, fileToBase64, base64ToText, base64ToUint8Array, loadScript, lazyLoadVendor };
})();
