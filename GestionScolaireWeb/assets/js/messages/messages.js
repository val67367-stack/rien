// messages/messages.js — UI for internal messaging (conversations, thread, compose, attachments)
(function(){
  const svc = () => (window.GSW && window.GSW.Services && window.GSW.Services.MessageService) ? window.GSW.Services.MessageService : null;
  const auth = () => (window.GSW && window.GSW.Services && window.GSW.Services.AuthService) ? window.GSW.Services.AuthService : window.GSW_auth;

  function esc(s){ return (window.GSW_util && typeof window.GSW_util.escapeHtml==='function') ? window.GSW_util.escapeHtml(s) : String(s||''); }

  function renderAvatar(name){ const initials = (name||'').split(' ').map(x=>x[0]||'').slice(0,2).join('').toUpperCase(); return `<div class="avatar">${esc(initials)}</div>`; }

  async function init(){
    const user = await auth().getCurrent(); if(!user) return;
    const ms = svc(); if(!ms) return;
    const root = document.getElementById('pnContent'); if(!root) return;

    // layout
    const layout = document.createElement('div'); layout.className='msg-layout';
    const side = document.createElement('aside'); side.className='msg-side';
    const main = document.createElement('main'); main.className='msg-main';
    layout.appendChild(side); layout.appendChild(main);
    root.innerHTML=''; root.appendChild(layout);

    // side controls
    const filterInp = document.createElement('input'); filterInp.type='search'; filterInp.placeholder='Filtrer...'; filterInp.style.width='100%'; side.appendChild(filterInp);
    const convList = document.createElement('div'); convList.id='convList'; side.appendChild(convList);

    // main containers
    const threadHeader = document.createElement('div'); threadHeader.id='threadHeader'; threadHeader.className='thread-header'; main.appendChild(threadHeader);
    const threadList = document.createElement('div'); threadList.id='threadList'; threadList.className='thread-list'; main.appendChild(threadList);
    const composeWrap = document.createElement('div'); composeWrap.id='composeWrap'; composeWrap.className='msg-form'; main.appendChild(composeWrap);

    // compose form
    const subj = document.createElement('input'); subj.placeholder='Sujet'; subj.id='msgSubject';
    const body = document.createElement('textarea'); body.placeholder='Écrire votre message...'; body.id='msgBody';
    const attachInput = document.createElement('input'); attachInput.type='file'; attachInput.multiple=true;
    const attachList = document.createElement('div'); attachList.className='msg-attach-list';
    const sendBtn = document.createElement('button'); sendBtn.textContent='Envoyer'; sendBtn.className='dv-btn';
    composeWrap.appendChild(subj); composeWrap.appendChild(body); composeWrap.appendChild(attachInput); composeWrap.appendChild(attachList); composeWrap.appendChild(sendBtn);

    // state
    let conversations = [];
    let currentOther = null;
    let currentThread = [];
    let attachments = [];

    async function loadConversations(q){ const convs = await ms.getConversationsFor(user.id); if(q){ return convs.filter(c=> (String(c.id)||'').includes(q) ); } return convs; }

    async function renderConversations(q){ convList.innerHTML=''; conversations = await loadConversations(q||''); if(conversations.length===0){ convList.innerHTML='<p>Aucune conversation</p>'; return; } conversations.forEach(c=>{ const el = document.createElement('div'); el.className='conv-item'; el.dataset.id = c.id; const otherUser = (window.GSW_data.getAll().users||[]).find(u=>String(u.id)===String(c.id)) || {name:'Utilisateur '+c.id}; el.innerHTML = renderAvatar(otherUser.name) + `<div class="conv-meta"><strong>${esc(otherUser.name)}</strong><div class="conv-snippet">${esc(c.last && (c.last.subject || c.last.body || ''))}</div></div>`; el.addEventListener('click', ()=> openConversation(c.id)); convList.appendChild(el); }); }

    async function openConversation(otherId){ currentOther = otherId; const otherUser = (window.GSW_data.getAll().users||[]).find(u=>String(u.id)===String(otherId)) || {name:'Utilisateur '+otherId}; threadHeader.innerHTML = renderAvatar(otherUser.name) + `<div><strong>${esc(otherUser.name)}</strong><div class="dv-small">Conversation</div></div>`; currentThread = await ms.getThread(user.id, otherId); renderThread(); }

    function renderThread(){ threadList.innerHTML=''; if(!currentThread || currentThread.length===0){ threadList.innerHTML='<p>Aucun message</p>'; return; } currentThread.forEach(m=>{ const el = document.createElement('div'); el.className = 'msg ' + (String(m.from)===String(user.id)?'me':'them'); const meta = document.createElement('div'); meta.className='msg-meta'; meta.textContent = (String(m.from)===String(user.id)? 'Moi' : (window.GSW_data.getAll().users||[]).find(u=>String(u.id)===String(m.from))?.name || m.from) + ' — ' + (window.GSW_util && window.GSW_util.formatDate ? window.GSW_util.formatDate(m.date) : new Date(m.date).toLocaleString()); const bodyDiv = document.createElement('div'); bodyDiv.className='msg-body'; // render body safely preserving line breaks
      renderMessageBody(bodyDiv, m.body);
      el.appendChild(meta); el.appendChild(bodyDiv);
      if(m.attachments && m.attachments.length){ const attWrap = document.createElement('div'); attWrap.className='msg-attach-list'; m.attachments.forEach(a=>{ const at = document.createElement('div'); at.className='msg-attach'; const link = document.createElement('a'); link.href = '#'; link.textContent = a.filename; link.addEventListener('click', (e)=>{ e.preventDefault(); downloadAttachment(a); }); at.appendChild(link); attWrap.appendChild(at); }); el.appendChild(attWrap); }
      threadList.appendChild(el);
    }); threadList.scrollTop = threadList.scrollHeight; }

    async function downloadAttachment(a){
      try{
        if(!a) throw new Error('No attachment');
        // Try MessageService first (may provide helper to get attachment URL)
        if(ms && typeof ms.getAttachment === 'function'){
          const rec = await ms.getAttachment(a.id);
          if(rec && rec._url){ const link = document.createElement('a'); link.href = rec._url; link.download = a.filename || rec.nomFichier || 'file'; document.body.appendChild(link); link.click(); link.remove(); setTimeout(()=>{ try{ URL.revokeObjectURL(rec._url); }catch(e){} },1500); return; }
        }
        // Try local global helper
        if(window.GSW_MessageLocal && typeof window.GSW_MessageLocal.getAttachment === 'function'){
          const rec = await window.GSW_MessageLocal.getAttachment(a.id);
          if(rec && rec._url){ const link = document.createElement('a'); link.href = rec._url; link.download = a.filename || rec.nomFichier || 'file'; document.body.appendChild(link); link.click(); link.remove(); setTimeout(()=>{ try{ URL.revokeObjectURL(rec._url); }catch(e){} },1500); return; }
        }
        // Try storage attachments store directly
        if(a && a.id){
          const rec = await window.GSW_Storage.get('attachments', a.id);
          if(rec && rec.blob){ if(!rec._url){ try{ rec._url = URL.createObjectURL(rec.blob); }catch(e){} } if(rec._url){ const link = document.createElement('a'); link.href = rec._url; link.download = a.filename || rec.nomFichier || 'file'; document.body.appendChild(link); link.click(); link.remove(); setTimeout(()=>{ try{ URL.revokeObjectURL(rec._url); }catch(e){} },1500); return; } }
        }
        // If blob present inline
        if(a && a.blob){ const url = URL.createObjectURL(a.blob); const link=document.createElement('a'); link.href=url; link.download = a.filename || 'file'; document.body.appendChild(link); link.click(); link.remove(); setTimeout(()=>URL.revokeObjectURL(url),1500); return; }
        // Base64 fallback
        if(a && a.base64){ try{ const u8 = (window.GSW_util && window.GSW_util.base64ToUint8Array) ? window.GSW_util.base64ToUint8Array(a.base64) : (function(b64){ const raw = atob(b64); const arr = new Uint8Array(raw.length); for(let i=0;i<raw.length;++i) arr[i]=raw.charCodeAt(i); return arr; })(a.base64); const blob = new Blob([u8], { type: a.mime || 'application/octet-stream' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href=url; link.download = a.filename || 'file'; document.body.appendChild(link); link.click(); link.remove(); setTimeout(()=>URL.revokeObjectURL(url),1500); return; }catch(e){}
        }
        alert('Pièce jointe non disponible hors-ligne.');
      }catch(e){ console.error('downloadAttachment error', e); alert('Impossible de télécharger la pièce jointe'); }
    }

    function renderMessageBody(container, text){ container.innerHTML=''; if(!text){ return; } const lines = String(text).split(/\r?\n/); lines.forEach((ln, idx)=>{ const tn = document.createTextNode(ln); container.appendChild(tn); if(idx < lines.length-1) container.appendChild(document.createElement('br')); }); }

    attachInput.addEventListener('change', async function(){ const files = Array.from(this.files||[]); for(const f of files){ const att = await ms.fileToAttachment(f); attachments.push(att); const atEl = document.createElement('div'); atEl.className='msg-attach'; atEl.textContent = att.filename + ' '; const rm = document.createElement('button'); rm.textContent='x'; rm.style.marginLeft='8px'; rm.addEventListener('click', ()=>{ attachments = attachments.filter(x=>x.id!==att.id); attachList.removeChild(atEl); }); atEl.appendChild(rm); attachList.appendChild(atEl); } this.value=''; });

    sendBtn.addEventListener('click', async function(){ if(!currentOther){ alert('Sélectionnez une conversation ou cliquez sur nouveau message'); return; } const subject = subj.value.trim(); const text = body.value.trim(); try{ await ms.sendMessage({ from: user.id, to: currentOther, subject: subject, body: text, attachments: attachments }); attachments = []; attachList.innerHTML=''; subj.value=''; body.value=''; currentThread = await ms.getThread(user.id, currentOther); renderThread(); renderConversations(filterInp.value); }catch(e){ alert('Erreur envoi: ' + (e && e.message? e.message : e)); } });

    // search/filter convs
    filterInp.addEventListener('input', debounce(()=> renderConversations(filterInp.value),200));

    // helper new conversation (click blank area or create button)
    const newBtn = document.createElement('button'); newBtn.textContent='Nouveau message'; newBtn.className='dv-btn'; newBtn.style.margin='8px 0'; newBtn.addEventListener('click', ()=>{ showNewConversation(); }); side.insertBefore(newBtn, convList);

    function showNewConversation(){ currentOther = null; threadHeader.innerHTML = '<strong>Nouvelle conversation</strong>'; threadList.innerHTML = '<p>Sélectionnez un destinataire dans la liste ci‑dessous ou commencez à taper un identifiant.</p>'; // build recipient selector
      const sel = document.createElement('input'); sel.placeholder='Identifiant destinataire (id ou username)'; sel.style.width='100%'; sel.addEventListener('change', ()=>{ const v=sel.value.trim(); if(!v) return; // try to resolve
        const users = window.GSW_data.getAll().users||[]; let u = users.find(x=>String(x.id)===v) || users.find(x=>String(x.username)===v);
        if(!u) alert('Utilisateur introuvable'); else openConversation(u.id);
      }); threadList.appendChild(sel); sel.focus(); }

    // initial render
    renderConversations();

    // small helpers
    function debounce(fn,ms){ let t; return function(){ clearTimeout(t); t=setTimeout(()=>fn.apply(this,arguments),ms); }; }
  }

  document.addEventListener('DOMContentLoaded', function(){ if(document.body && document.body.getAttribute('data-page')==='messages') init(); });

})();
