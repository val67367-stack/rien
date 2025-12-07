// MessageServiceLocal — internal messages with attachments stored as blobs
(function(global){
  async function send({from,to,subject,body,attachments}){
    const msg = { from, to, subject:subject||'', body:body||'', created_at:new Date().toISOString(), attachments:[] };
    // store attachments as rendus via StorageService to reuse blob handling
    if(attachments && attachments.length){
      for(const a of attachments){
        if(a.blob){
          const rec = { devoirId: null, userId: from, nomFichier: a.filename || a.name, typeMime: a.mime || a.type, blob: a.blob, size: a.size||0, created_at:new Date().toISOString() };
          const id = await window.GSW_Storage.add('attachments', rec);
          msg.attachments.push({ id, filename: rec.nomFichier, mime: rec.typeMime, size: rec.size });
        } else if(a.base64){
          // fallback: store base64 directly (not ideal)
          msg.attachments.push({ id:'b_'+Date.now()+Math.floor(Math.random()*999), filename:a.filename||a.name, mime:a.mime, base64:a.base64, size:a.size||0 });
        }
      }
    }
    const id = await window.GSW_Storage.add('messages', msg);
    msg.id = id; return msg;
  }

  async function inbox(userId){
    // messages where to === userId
    const all = await window.GSW_Storage.getAll('messages');
    return all.filter(m=>String(m.to)===String(userId));
  }

  async function thread(userId, otherId){
    const all = await window.GSW_Storage.getAll('messages');
    return all.filter(m=> (String(m.from)===String(userId) && String(m.to)===String(otherId)) || (String(m.from)===String(otherId) && String(m.to)===String(userId))).sort((a,b)=> new Date(a.created_at)-new Date(b.created_at));
  }

  async function getAttachment(id){
    const rec = await window.GSW_Storage.get('attachments', id);
    if(rec && rec.blob && !rec._url) try{ rec._url = URL.createObjectURL(rec.blob); }catch(e){}
    return rec;
  }

  async function downloadAttachment(att){
    // att can be {id} or include base64
    if(att.id){ const rec = await getAttachment(att.id); if(rec && rec._url){ return rec._url; } }
    if(att.base64){ const u8 = window.GSW_util.base64ToUint8Array(att.base64); const blob = new Blob([u8], {type: att.mime||'application/octet-stream'}); return URL.createObjectURL(blob); }
    return null;
  }

  global.GSW_MessageLocal = { send, inbox, thread, getAttachment, downloadAttachment };
})(window);
