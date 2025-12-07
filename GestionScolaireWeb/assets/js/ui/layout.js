// Injecte la sidebar et topbar standardisées dans chaque page pronote.
document.addEventListener('DOMContentLoaded', ()=>{
  const head=document.head;
  // small helper to create link if not already present
  function ensureCss(href){
    if([...document.styleSheets].some(s=>s.href && s.href.endsWith(href))) return;
    const l=document.createElement('link'); l.rel='stylesheet'; l.href=`/assets/css/${href}`; head.appendChild(l);
  }
  ensureCss('gsw.theme.css');

  // Topbar
  const topbar = document.createElement('div'); topbar.className='gsw-topbar';
  topbar.innerHTML = `
    <div class="gsw-logo">GestionScolaireWeb</div>
    <div class="gsw-search"><input placeholder="Rechercher..." style="width:100%;padding:8px;border-radius:8px;border:1px solid rgba(255,255,255,0.14)"/></div>
    <div class="gsw-user"><div class="avatar">GS</div><div class="user-name">Utilisateur</div></div>
  `;
  document.body.prepend(topbar);

  // Layout wrapper
  const layoutWrap = document.createElement('div'); layoutWrap.className='gsw-layout';

  // Sidebar
  const sidebar=document.createElement('aside'); sidebar.className='gsw-sidebar gsw-card';
  sidebar.innerHTML = `
    <nav class="gsw-side-nav">
      <a href="/pronote/dashboard.html" class="active">🏠 Dashboard</a>
      <a href="/pronote/notes.html">🧮 Notes</a>
      <a href="/pronote/devoirs.html">📚 Devoirs</a>
      <a href="/pronote/emploi-du-temps.html">📅 Emploi du temps</a>
      <a href="/pronote/absences.html">🚫 Absences</a>
      <a href="/pronote/messagerie.html">✉️ Messagerie</a>
      <a href="/pronote/gestion-users.html">⚙️ Gestion utilisateurs</a>
    </nav>
  `;

  // move existing main content into the main column
  const existingMain = document.querySelector('main') || document.querySelector('#content') || document.body.querySelector('.content') || (()=>{
    const m=document.createElement('main'); while(document.body.children.length>1){m.appendChild(document.body.children[1]);} return m;
  })();
  existingMain.classList.add('gsw-main');

  layoutWrap.appendChild(sidebar);
  layoutWrap.appendChild(existingMain);
  // append layout below topbar
  topbar.after(layoutWrap);

  // add small interaction: collapse sidebar on mobile via double click on logo
  topbar.querySelector('.gsw-logo').addEventListener('dblclick', ()=>{
    const s = document.querySelector('.gsw-sidebar'); if(!s) return; s.style.display = (s.style.display==='none')?'block':'none';
  });

  // load components JS if not loaded
  if(!window.GSW_UI){
    const s=document.createElement('script'); s.src='/assets/js/ui/components.js'; s.defer=true; document.body.appendChild(s);
  }
});
