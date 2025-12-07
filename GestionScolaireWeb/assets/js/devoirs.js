// devoirs.js — wrapper API pour les devoirs / rendus (upload, preview, pagination)
(function(){
  function download(id){
    if(window.GSW_devoirsUpload && typeof window.GSW_devoirsUpload.downloadRendu==='function'){
      return window.GSW_devoirsUpload.downloadRendu(id);
    }
    console.warn('GSW_devoirsUpload non chargé');
  }
  function refresh(){ if(window.GSW_devoirsUpload && typeof window.GSW_devoirsUpload.refreshRendusTables==='function') return window.GSW_devoirsUpload.refreshRendusTables(); console.warn('GSW_devoirsUpload non chargé'); }
  function filter(term){ if(window.GSW_devoirsUpload && typeof window.GSW_devoirsUpload.filterRendus==='function') return window.GSW_devoirsUpload.filterRendus(term); console.warn('GSW_devoirsUpload non chargé'); }
  function paginate(page,per){ if(window.GSW_devoirsUpload && typeof window.GSW_devoirsUpload.paginate==='function') return window.GSW_devoirsUpload.paginate(page,per); console.warn('GSW_devoirsUpload non chargé'); }

  window.GSW_devoirs = { download, refresh, filter, paginate };
})();
