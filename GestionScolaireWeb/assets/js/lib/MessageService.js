// MessageService.js — gestion locale des messages et pièces jointes
(function(){
  function _getAllData(){ if(window.GSW_data && typeof window.GSW_data.getAll === 'function') return window.GSW_data.getAll(); return {}; }
  function _saveAllData(d){ if(window.GSW_data && typeof window.GSW_data.saveAll === 'function') return window.GSW_data.saveAll(d); }

  function _nowId(){ return Date.now().toString() + Math.floor(Math.random()*1000); }

  async function listMessages(){ const d = _getAllData(); return d.messages || []; }

  async function getConversationsFor(userId){
    const msgs = await listMessages();
    const conv = {};
    msgs.forEach(m=>{
      if(m.from===userId || m.to===userId){
        const other = (m.from===userId) ? m.to : m.from;
        conv[other] = conv[other] || [];
        conv[other].push(m);
      }
    });
    return Object.keys(conv).map(id=>({ id: id, last: conv[id].slice(-1)[0], count: conv[id].length })).sort((a,b)=> new Date(b.last.date) - new Date(a.last.date));
  }

  async function getThread(userId, otherId){
    const msgs = await listMessages();
    const thread = msgs.filter(m=> (m.from===userId && m.to===otherId) || (m.from===otherId && m.to===userId)).sort((a,b)=> new Date(a.date)-new Date(b.date));
    return thread;
  }

  async function sendMessage({from,to,subject,body,attachments}){
    if(!from) throw new Error('FROM_REQUIRED');
    if(!to) throw new Error('TO_REQUIRED');
    const d = _getAllData(); d.messages = d.messages || [];
    const id = _nowId();
    const msg = { id: id, from: from, to: to, subject: subject||'', body: body||'', date: new Date().toISOString(), attachments: [] };
    // store attachments in IndexedDB if available to avoid base64 encoding
    if(attachments && attachments.length){
      for(const a of attachments){
        if(a && a.blob && window.GSW_DB && typeof window.GSW_DB.addRendu === 'function'){
          try{
            const rec = await window.GSW_DB.addRendu({ blob: a.blob, nomFichier: a.filename, typeMime: a.mime || a.type, size: a.size, messageId: id, created_at: new Date().toISOString() });
            msg.attachments.push({ id: rec.id, filename: rec.nomFichier || a.filename, mime: rec.typeMime || a.mime, size: rec.size });
            continue;
          }catch(e){ /* fallback below */ }
        }
        // fallback: keep base64 if present, else try to convert to base64
        if(a && a.base64){ msg.attachments.push({ id: a.id, filename: a.filename, mime: a.mime, base64: a.base64, size: a.size }); }
        else if(a && a.blob){ try{ const b64 = await (window.GSW_util && window.GSW_util.fileToBase64 ? window.GSW_util.fileToBase64(a.blob) : (async function(bl){ const r = new FileReader(); return await new Promise((res,rej)=>{ r.onload=()=>res(String(r.result).split(',')[1]); r.onerror=rej; r.readAsDataURL(bl); }); })(a.blob)); msg.attachments.push({ id: a.id, filename: a.filename, mime: a.mime, base64: b64, size: a.size }); }catch(e){ /* ignore attachment */ } }
      }
    }
    d.messages.push(msg);
    _saveAllData(d);
    return msg;
  }

  async function deleteMessage(id){ const d = _getAllData(); d.messages = d.messages || []; const idx = d.messages.findIndex(m=>String(m.id)===String(id)); if(idx===-1) return false; d.messages.splice(idx,1); _saveAllData(d); return true; }

  async function findById(id){ const msgs = await listMessages(); return msgs.find(m=>String(m.id)===String(id)) || null; }

  // utility to attach base64 files (for UI convenience)
  async function fileToAttachment(file){
    if(!file) return null;
    // prefer blob storage to avoid base64
    return { id: _nowId(), filename: file.name, mime: file.type || 'application/octet-stream', blob: file, size: file.size||0 };
  }

  window.GSW = window.GSW || {};
  window.GSW.Services = window.GSW.Services || {};
  window.GSW.Services.MessageService = {
    listMessages, getConversationsFor, getThread, sendMessage, deleteMessage, findById, fileToAttachment
  };

})();
