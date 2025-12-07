// DevoirServiceLocal — manage devoirs and rendus locally with blob storage
(function(global){
  async function create(devoir){ const d = Object.assign({}, devoir, { created_at:new Date().toISOString() }); const id = await window.GSW_Storage.add('devoirs', d); d.id = id; return d; }
  async function list(){ return await window.GSW_Storage.getAll('devoirs'); }
  async function getById(id){ return await window.GSW_Storage.get('devoirs', id); }

  // add rendu from File or Blob
  async function addRenduFromFile(file, meta){
    // meta: {devoirId, userId, nomFichier}
    const rec = { devoirId: meta.devoirId, userId: meta.userId, nomFichier: meta.nomFichier || file.name, typeMime: file.type || 'application/octet-stream', blob: file, size: file.size || 0, created_at: new Date().toISOString() };
    const id = await window.GSW_Storage.add('rendus', rec);
    rec.id = id;
    // attach URL for preview convenience
    try{ const r2 = await window.GSW_Storage.getWithUrl('rendus', id); return r2; }catch(e){ return rec; }
  }

  async function listRendusByDevoir(devoirId){ return await window.GSW_Storage.queryIndex('rendus','devoirId',devoirId); }
  async function getRendu(id){ return await window.GSW_Storage.getWithUrl('rendus', id); }
  async function deleteRendu(id){
    const rec = await window.GSW_Storage.get('rendus', id);
    if(rec && rec._url) try{ URL.revokeObjectURL(rec._url); }catch(e){}
    return await window.GSW_Storage.remove('rendus', id);
  }

  global.GSW_DevoirLocal = { create, list, getById, addRenduFromFile, listRendusByDevoir, getRendu, deleteRendu };
})(window);
