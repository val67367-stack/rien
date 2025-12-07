// StorageService.js — IndexedDB wrapper for local-only app
(function(global){
  const DB_NAME = 'gsw_local_v2';
  const VERSION = 2;
  const STORES = [
    {name:'users', options:{keyPath:'id'}},
    {name:'notes', options:{keyPath:'id', autoIncrement:true}},
    {name:'devoirs', options:{keyPath:'id', autoIncrement:true}},
    {name:'rendus', options:{keyPath:'id', autoIncrement:true}},
    {name:'messages', options:{keyPath:'id', autoIncrement:true}},
    {name:'attachments', options:{keyPath:'id', autoIncrement:true}},
    {name:'form_messages', options:{keyPath:'id', autoIncrement:true}},
    {name:'timetable', options:{keyPath:'id', autoIncrement:true}},
    {name:'absences', options:{keyPath:'id', autoIncrement:true}}
  ];

  let dbPromise = null;

  function open(){
    if(dbPromise) return dbPromise;
    dbPromise = new Promise((resolve,reject)=>{
      const r = indexedDB.open(DB_NAME, VERSION);
      r.onupgradeneeded = function(e){
        const db = e.target.result;
        STORES.forEach(s=>{ if(!db.objectStoreNames.contains(s.name)){ const os = db.createObjectStore(s.name, s.options); if(s.name==='rendus'){ os.createIndex('devoirId','devoirId',{unique:false}); os.createIndex('userId','userId',{unique:false}); } if(s.name==='messages'){ os.createIndex('to_id','to_id',{unique:false}); os.createIndex('from_id','from_id',{unique:false}); } }
        });
      };
      r.onsuccess = function(e){ resolve(e.target.result); };
      r.onerror = function(e){ reject(e.target.error); };
    });
    return dbPromise;
  }

  async function tx(storeName, mode='readonly'){
    const db = await open();
    const t = db.transaction(storeName, mode);
    return t.objectStore(storeName);
  }

  async function add(storeName, value){
    const os = await tx(storeName,'readwrite');
    return new Promise((resolve,reject)=>{
      const req = os.add(value);
      req.onsuccess = ()=> resolve(req.result);
      req.onerror = (e)=> reject(e.target.error);
    });
  }

  async function put(storeName, value){
    const os = await tx(storeName,'readwrite');
    return new Promise((resolve,reject)=>{
      const req = os.put(value);
      req.onsuccess = ()=> resolve(req.result);
      req.onerror = (e)=> reject(e.target.error);
    });
  }

  async function get(storeName, key){
    const os = await tx(storeName,'readonly');
    return new Promise((resolve,reject)=>{
      const req = os.get(key);
      req.onsuccess = ()=> resolve(req.result);
      req.onerror = (e)=> reject(e.target.error);
    });
  }

  async function remove(storeName, key){
    const os = await tx(storeName,'readwrite');
    return new Promise((resolve,reject)=>{
      const req = os.delete(key);
      req.onsuccess = ()=> resolve(true);
      req.onerror = (e)=> reject(e.target.error);
    });
  }

  async function getAll(storeName){
    const os = await tx(storeName,'readonly');
    return new Promise((resolve,reject)=>{
      const req = os.getAll();
      req.onsuccess = ()=> resolve(req.result || []);
      req.onerror = (e)=> reject(e.target.error);
    });
  }

  async function queryIndex(storeName, indexName, key){
    const db = await open();
    const t = db.transaction(storeName,'readonly');
    const os = t.objectStore(storeName);
    if(!os.indexNames.contains(indexName)) return [];
    return new Promise((resolve,reject)=>{
      const idx = os.index(indexName);
      const res = [];
      const req = idx.openCursor(IDBKeyRange.only(key));
      req.onsuccess = function(e){ const c = e.target.result; if(c){ res.push(c.value); c.continue(); } else resolve(res); };
      req.onerror = (e)=> reject(e.target.error);
    });
  }

  // store a blob in a given store record; returns record id
  async function addBlob(storeName, meta){
    // meta includes: blob (Blob), filename, mimetype, associatedId (optional)
    const record = Object.assign({}, meta);
    // convert blob to stored value under 'blob' property (IDB supports Blob)
    const id = await add(storeName, record);
    return id;
  }

  // get record and create an object URL for its blob if present
  async function getWithUrl(storeName, key){
    const rec = await get(storeName,key);
    if(!rec) return null;
    if(rec.blob && !rec._url){ try{ rec._url = URL.createObjectURL(rec.blob); if(window.GSW_ObjectUrlRegistry && typeof window.GSW_ObjectUrlRegistry.register==='function'){ try{ window.GSW_ObjectUrlRegistry.register(rec._url); }catch(e){} } }catch(e){} }
    return rec;
  }

  async function clear(){
    const db = await open();
    STORES.forEach(s=>{ try{ const tx = db.transaction(s.name,'readwrite'); tx.objectStore(s.name).clear(); }catch(e){} });
    return true;
  }

  global.GSW_Storage = {
    open, add, put, get, remove, getAll, queryIndex, addBlob, getWithUrl, clear
  };

})(window);
