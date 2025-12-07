// LocalFormService — stocke les envois de formulaires dans IndexedDB (store: form_messages)
(function(global){
  const STORE = 'form_messages';

  async function submit(input){
    const now = new Date().toISOString();
    const rec = { created_at: now, fields: {}, attachments: [] };

    // Accept FormData or plain object
    if(input instanceof FormData){
      for(const [k,v] of input.entries()){
        if(v instanceof File){
          const f = v;
          const arec = { filename: f.name, mime: f.type||'application/octet-stream', blob: f, size: f.size||0, created_at: now };
          const id = await window.GSW_Storage.add('attachments', arec);
          rec.attachments.push({ id, filename: f.name, mime: f.type });
        } else {
          rec.fields[k] = String(v);
        }
      }
    } else if(typeof input === 'object'){
      for(const k of Object.keys(input)){
        const v = input[k];
        if(v instanceof File){
          const f = v;
          const arec = { filename: f.name, mime: f.type||'application/octet-stream', blob: f, size: f.size||0, created_at: now };
          const id = await window.GSW_Storage.add('attachments', arec);
          rec.attachments.push({ id, filename: f.name, mime: f.type });
        } else {
          rec.fields[k] = v;
        }
      }
    } else {
      throw new Error('Unsupported input to LocalFormService.submit');
    }

    const id = await window.GSW_Storage.add(STORE, rec);
    rec.id = id;
    return rec;
  }

  async function listAll(){
    return await window.GSW_Storage.getAll(STORE);
  }

  async function exportJSON(){
    const all = await listAll();
    const blob = new Blob([JSON.stringify(all, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'form_messages.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>{ try{ URL.revokeObjectURL(url); }catch(e){} },1500);
  }

  async function remove(id){
    return await window.GSW_Storage.remove(STORE, id);
  }

  global.GSW_LocalForm = { submit, listAll, exportJSON, remove };
})(window);
