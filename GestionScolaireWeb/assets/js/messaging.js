// messaging.js — module de messagerie locale (conversations, filtres, envoi)
(function(){
  function makeAvatar(name){
    const initials = (name||'').split(' ').map(s=>s[0]||'').slice(0,2).join('').toUpperCase();
    return `<div class="avatar">${initials}</div>`;
  }

  function getConversations(user){
    const d = window.GSW_data.getAll();
    const msgs = d.messages || [];
    const conv = {};
    msgs.forEach(m=>{
      if(m.from===user.id || m.to===user.id){
        const otherId = (m.from===user.id)? m.to : m.from;
        conv[otherId] = conv[otherId] || {id:otherId, messages:[]};
        conv[otherId].messages.push(m);
      }
    });
    // transform
    return Object.values(conv).map(c=>{ c.messages = c.messages.sort((a,b)=> new Date(a.date) - new Date(b.date)); c.last = c.messages[c.messages.length-1]; return c; }).sort((a,b)=> new Date(b.last.date) - new Date(a.last.date));
  }

  function renderConversations(container,user,filter){
    const convs = getConversations(user).filter(c=>{
      const other = (window.GSW_data.getUsers||(()=>[]))().find(u=>u.id===c.id) || {name:('id:'+c.id)};
      const txt = (other.name+' '+(c.last && c.last.subject||'')+' '+(c.last && c.last.body||'')).toLowerCase();
      return !filter || txt.indexOf(filter.toLowerCase())!==-1;
    });
    if(convs.length===0){ container.innerHTML = '<p>Aucune conversation.</p>'; return; }
    // build DOM elements safely (escape names/snippets)
    container.innerHTML = '';
    convs.forEach(c=>{
      const u = (window.GSW_data.getUsers||(()=>[]))().find(x=>x.id===c.id) || {name:('Utilisateur '+c.id)};
      const snippet = (c.last && (c.last.subject? c.last.subject+': ':'') + (c.last && c.last.body))||'';
      const esc = (s)=> (window.GSW_util && window.GSW_util.escapeHtml) ? window.GSW_util.escapeHtml(s) : String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
      const item = document.createElement('div'); item.className='conv-item'; item.setAttribute('data-id', String(c.id));
      const avatarHtml = makeAvatar(u.name);
      const avatarWrap = document.createElement('div'); avatarWrap.innerHTML = avatarHtml;
      const meta = document.createElement('div'); meta.className='conv-meta';
      const strong = document.createElement('strong'); strong.textContent = esc(u.name);
      const sn = document.createElement('div'); sn.className='conv-snippet'; sn.innerHTML = esc(snippet);
      const dt = document.createElement('div'); dt.className='conv-date'; dt.textContent = (window.GSW_util && window.GSW_util.formatDate) ? window.GSW_util.formatDate(c.last && c.last.date) : (c.last && new Date(c.last.date).toLocaleString());
      meta.appendChild(strong); meta.appendChild(sn); meta.appendChild(dt);
      item.appendChild(avatarWrap); item.appendChild(meta);
      item.addEventListener('click', function(){ const id = parseInt(this.getAttribute('data-id'),10); openConversation(id); });
      container.appendChild(item);
    });
  }

  function renderThread(container,user,otherId){
    const d = window.GSW_data.getAll();
    const msgs = (d.messages||[]).filter(m=> (m.from===user.id && m.to===otherId) || (m.to===user.id && m.from===otherId)).sort((a,b)=> new Date(a.date)-new Date(b.date));
    const esc = (s)=> (window.GSW_util && window.GSW_util.escapeHtml) ? window.GSW_util.escapeHtml(s) : String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const other = (window.GSW_data.getUsers||(()=>[]))().find(u=>u.id===otherId) || {name:('Utilisateur '+otherId)};
    // header
    const header = document.createElement('div'); header.className='thread-header'; header.innerHTML = makeAvatar(other.name) + `<strong>${esc(other.name)}</strong>`;
    const list = document.createElement('div'); list.className='thread-list';
    msgs.forEach(m=>{
      const item = document.createElement('div'); item.className = 'msg ' + (m.from===user.id? 'me':'them');
      const meta = document.createElement('div'); meta.className='msg-meta';
      const fromName = document.createElement('strong');
      const fromUser = (window.GSW_data.getUsers||(()=>[]))().find(u=>u.id===m.from);
      fromName.textContent = (m.from===user.id) ? 'Moi' : esc((fromUser && fromUser.name) ? fromUser.name : String(m.from));
      const dateSpan = document.createElement('span'); dateSpan.className='msg-date'; dateSpan.textContent = (window.GSW_util && window.GSW_util.formatDate) ? window.GSW_util.formatDate(m.date) : new Date(m.date).toLocaleString();
      meta.appendChild(fromName); meta.appendChild(dateSpan);
      const body = document.createElement('div'); body.className='msg-body'; body.innerHTML = esc(m.body);
      item.appendChild(meta); item.appendChild(body);
      list.appendChild(item);
    });
    const formEl = document.createElement('form'); formEl.id='msgSendForm'; formEl.innerHTML = '<input type="text" id="msgSubject" placeholder="Sujet"><textarea id="msgBody" placeholder="Votre message"></textarea><button id="msgSendBtn">Envoyer</button>';
    container.innerHTML = ''; container.appendChild(header); container.appendChild(list); container.appendChild(formEl);
    const f = document.getElementById('msgSendForm');
    if(f){ f.addEventListener('submit',function(e){ e.preventDefault(); const subj=document.getElementById('msgSubject').value.trim(); const body=document.getElementById('msgBody').value.trim(); if(!body) return; window.GSW_data.update(d=>{ d.messages = d.messages||[]; d.messages.push({id:Date.now(),from:user.id,to:otherId,subject:subj,body:body,date:new Date().toISOString()}); }); document.getElementById('msgBody').value=''; renderThread(container,user,otherId); renderConversations(document.getElementById('convList'),user,document.getElementById('msgFilter')?.value); }); }
  }

  // open conversation and render
  function openConversation(otherId){
    const user = window.GSW_auth.getCurrent();
    if(!user) return;
    const threadContainer = document.getElementById('threadContainer');
    if(!threadContainer) return;
    renderThread(threadContainer,user,otherId);
  }

  document.addEventListener('DOMContentLoaded',function(){
    window.GSW_auth && window.GSW_auth.authorizePage(['eleve','parent','prof','admin']);
    const user = window.GSW_auth.getCurrent(); if(!user) return;
    const root = document.getElementById('msgContainer');
    if(!root) return;
    root.innerHTML = `<div class="msg-layout"><aside class="msg-side"><input id="msgFilter" placeholder="Filtrer" type="search"><div id="convList"></div></aside><main class="msg-main"><div id="threadContainer"><p>Sélectionnez une conversation</p></div></main></div>`;
    const convList = document.getElementById('convList'); const filter = document.getElementById('msgFilter');
    filter.addEventListener('input',function(){ renderConversations(convList,user,this.value); });
    renderConversations(convList,user,'');
  });

  // expose for dev/tests
  window.GSW_messaging = { openConversation };

})();
