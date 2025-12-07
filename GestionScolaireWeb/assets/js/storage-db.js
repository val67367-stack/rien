// storage-db.js — IndexedDB wrapper pour les rendus de devoirs (100% local)
(function(){
  const DB_NAME = 'gsw-data';
  const STORE = 'rendus';
  const VERSION = 2;
  let db = null;

  function openDB(){
    return new Promise((resolve,reject)=>{
      if(db) return resolve(db);
      const req = indexedDB.open(DB_NAME, VERSION);
      req.onupgradeneeded = function(e){
        db = e.target.result;
        if(!db.objectStoreNames.contains(STORE)){
          const os = db.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true });
          os.createIndex('devoirId_idx','devoirId',{unique:false});
          os.createIndex('userId_idx','userId',{unique:false});
          os.createIndex('createdAt_idx','created_at',{unique:false});
        }
      };
      req.onsuccess = function(e){ db = e.target.result; resolve(db); };
      req.onerror = function(e){ reject(e.target.error); };
    });
  }

  async function initDB(){
    try{
      await openDB();
      // migration depuis localStorage si présent
      const key = 'travel_gsw_devoirs_rendus';
      const raw = localStorage.getItem(key);
      if(raw){
        try{
          const list = JSON.parse(raw||'[]');
          for(const r of list){
            // migrate legacy base64 entries to Blob storage
            const migrated = Object.assign({}, r);
            try{
              if(migrated.base64 && window.GSW_util && typeof window.GSW_util.base64ToUint8Array === 'function'){
                const u8 = window.GSW_util.base64ToUint8Array(migrated.base64);
                migrated.blob = new Blob([u8], { type: migrated.typeMime || 'application/octet-stream' });
                delete migrated.base64;
              }
            }catch(e){ /* ignore conversion errors */ }
            await addRendu(migrated);
          }
          localStorage.removeItem(key);
          console.info('Migration IndexedDB OK');
        }catch(e){ console.warn('Migration échouée',e); }
      }
      return true;
    }catch(e){ console.error('initDB error',e); return false; }
  }

  // Accept rendu objects with either: { blob:Blob } or legacy base64 fields.
  function addRendu(rendu){
    return new Promise(async (resolve,reject)=>{
      try{
        const database = await openDB();
        const tx = database.transaction(STORE,'readwrite');
        const store = tx.objectStore(STORE);
        // Normalize: ensure blob property if base64 present
        const toStore = Object.assign({}, rendu);
        if(!toStore.blob && toStore.base64 && window.GSW_util && typeof window.GSW_util.base64ToUint8Array === 'function'){
          try{
            const u8 = window.GSW_util.base64ToUint8Array(toStore.base64);
            toStore.blob = new Blob([u8], { type: toStore.typeMime || 'application/octet-stream' });
            delete toStore.base64;
          }catch(e){ /* fall back, keep original */ }
        }
        // store metadata fields and blob as 'blob'
        const writeReq = store.add(toStore);
        writeReq.onsuccess = (ev)=>{
          const id = ev.target.result || toStore.id;
          // read back value to return full record (with id)
          store.get(id).onsuccess = function(getEv){
            const rec = getEv.target.result || toStore;
            // attach temporary objectURL for preview convenience
            if(rec && rec.blob) try{ rec.url = URL.createObjectURL(rec.blob); }catch(e){}
            resolve(rec);
          };
        };
        writeReq.onerror = (ev)=>{
          // try put as fallback
          store.put(toStore).onsuccess = function(putEv){ store.get(putEv.target.result).onsuccess = function(getEv){ const rec = getEv.target.result; if(rec && rec.blob) try{ rec.url = URL.createObjectURL(rec.blob); }catch(e){} resolve(rec); }; };
        };
      }catch(e){ reject(e); }
    });
  }

  function deleteRendu(id){
    return new Promise(async (resolve,reject)=>{
      try{
        const database = await openDB();
        const tx = database.transaction(STORE,'readwrite');
        const store = tx.objectStore(STORE);
        // revoke objectURL if present
        const getReq = store.get(id);
        getReq.onsuccess = function(){ try{ const rec = getReq.result; if(rec && rec.url) try{ URL.revokeObjectURL(rec.url); }catch(e){} }catch(e){}; const req = store.delete(id); req.onsuccess = ()=> resolve(true); req.onerror = (e)=> reject(e.target.error); };
        getReq.onerror = function(e){ reject(e.target.error); };
      }catch(e){ reject(e); }
    });
  }

  function getRendu(id){
    return new Promise(async (resolve,reject)=>{
      try{
        const database = await openDB();
        const tx = database.transaction(STORE,'readonly');
        const store = tx.objectStore(STORE);
        const req = store.get(id);
        req.onsuccess = ()=>{
          const rec = req.result;
          if(rec && rec.blob){ try{ rec.url = URL.createObjectURL(rec.blob); }catch(e){} }
          resolve(rec);
        };
        req.onerror = (e)=> reject(e.target.error);
      }catch(e){ reject(e); }
    });
  }

  // get all rendus (optionally with {limit,offset})
  function getRendus(opts){
    opts = opts || {};
    return new Promise(async (resolve,reject)=>{
      try{
        const database = await openDB();
        const tx = database.transaction(STORE,'readonly');
        const store = tx.objectStore(STORE);
        if(opts && (opts.limit || opts.offset)){
          const results = [];
          let skipped = 0; let taken = 0;
          const req = store.openCursor(null,'prev');
          req.onsuccess = function(e){ const cursor = e.target.result; if(cursor){ if(skipped < (opts.offset||0)){ skipped++; cursor.continue(); return; } if(opts.limit && taken >= opts.limit){ resolve(results); return; } results.push(cursor.value); taken++; cursor.continue(); } else { resolve(results); } };
          req.onerror = (e)=> reject(e.target.error);
        } else {
          const req = store.getAll();
          req.onsuccess = ()=>{
            const rows = req.result || [];
            // attach objectURLs for blob items
            rows.forEach(r=>{ if(r && r.blob) try{ r.url = URL.createObjectURL(r.blob); }catch(e){} });
            resolve(rows);
          };
          req.onerror = (e)=> reject(e.target.error);
        }
      }catch(e){ reject(e); }
    });
  }

  // query rendus by devoirId using index (efficient)
  async function getRendusByDevoir(devoirId, opts){
    try{
      const database = await openDB();
      const tx = database.transaction(STORE,'readonly');
      const store = tx.objectStore(STORE);
      if(store.indexNames.contains('devoirId_idx')){
        const idx = store.index('devoirId_idx');
        const range = IDBKeyRange.only(devoirId);
        const results = [];
        return await new Promise((resolve,reject)=>{
          const req = idx.openCursor(range);
          req.onsuccess = function(e){ const cursor = e.target.result; if(cursor){ const v = cursor.value; if(v && v.blob) try{ v.url = URL.createObjectURL(v.blob); }catch(e){} results.push(v); cursor.continue(); } else resolve(results); };
          req.onerror = (e)=> reject(e.target.error);
        });
      } else {
        const all = await getRendus(); return all.filter(r=>String(r.devoirId)===String(devoirId));
      }
    }catch(e){ return []; }
  }

  // expose module
  window.GSW_DB = {
    initDB,
    addRendu,
    deleteRendu,
    getRendus,
    getRendu,
    getRendusByDevoir
  };

  // auto-init
  document.addEventListener('DOMContentLoaded',function(){
    // try init but do not block
    if(window.indexedDB) window.GSW_DB.initDB().catch(()=>{});
  });
})();
