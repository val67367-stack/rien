// vendor-pdf.js — charge pdf.js depuis assets/vendor/pdfjs locally
// Provide a lazy loader for pdf.js — call `window.loadPdfJs()` to load on demand
(function(){
  window.loadPdfJs = function(){
    if(window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if(window.GSW_util && typeof window.GSW_util.lazyLoadVendor === 'function'){
      return window.GSW_util.lazyLoadVendor('pdfjsLib','assets/vendor/pdfjs/pdf.js').then(lib=>{
        try{ if(window.pdfjsLib){ window.pdfjsLib.GlobalWorkerOptions = window.pdfjsLib.GlobalWorkerOptions || {}; window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/vendor/pdfjs/pdf.worker.js'; } }catch(e){}
        return window.pdfjsLib;
      }).catch(err=>{ console.warn('Failed to lazy-load pdf.js',err); return null; });
    }
    // fallback: inject script directly
    return new Promise((resolve,reject)=>{
      const script = document.createElement('script'); script.src = 'assets/vendor/pdfjs/pdf.js';
      script.onload = function(){ try{ if(window.pdfjsLib){ window.pdfjsLib.GlobalWorkerOptions = window.pdfjsLib.GlobalWorkerOptions || {}; window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/vendor/pdfjs/pdf.worker.js'; } }catch(e){}; resolve(window.pdfjsLib); };
      script.onerror = function(e){ console.warn('Failed to load local pdf.js',e); reject(e); };
      document.head.appendChild(script);
    });
  };
})();
