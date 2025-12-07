// nav.js : construit la barre de navigation selon l'utilisateur connecté
(function(){
  function build(){
    const el = document.querySelector('.site-header');
    if(!el) return;
    const user = window.GSW_auth && window.GSW_auth.getCurrent && window.GSW_auth.getCurrent();
    let html = `<div style="display:flex;justify-content:space-between;align-items:center;width:100%"><div><a href="index.html" style="color:#fff;text-decoration:none;font-weight:600">GestionScolaireWeb</a></div><div>`;
    if(!user){
      html += `<a href="login.html" style="color:#fff">Se connecter</a>`;
    } else {
      const role = user.role;
      // liens communs
      if(role==='eleve'){
        html += `<a href="dashboard-eleve.html">Tableau de bord</a> | <a href="notes.html">Notes</a> | <a href="devoirs.html">Devoirs</a> | <a href="emploi-du-temps.html">Emploi du temps</a> | <a href="messagerie.html">Messagerie</a> | <a href="#" id="navLogout">Déconnexion</a>`;
      } else if(role==='parent'){
        html += `<a href="dashboard-parent.html">Tableau de bord</a> | <a href="notes.html">Notes</a> | <a href="devoirs.html">Devoirs</a> | <a href="emploi-du-temps.html">Emploi du temps</a> | <a href="messagerie.html">Messagerie</a> | <a href="#" id="navLogout">Déconnexion</a>`;
      } else if(role==='prof'){
        html += `<a href="dashboard-prof.html">Tableau de bord</a> | <a href="notes.html">Saisie notes</a> | <a href="devoirs.html">Devoirs</a> | <a href="emploi-du-temps.html">Emploi du temps</a> | <a href="messagerie.html">Messagerie</a> | <a href="#" id="navLogout">Déconnexion</a>`;
      } else if(role==='admin'){
        html += `<a href="dashboard-admin.html">Tableau de bord</a> | <a href="gestion-users.html">Gestion utilisateurs</a> | <a href="emploi-du-temps.html">Emploi du temps</a> | <a href="messagerie.html">Messagerie</a> | <a href="#" id="navLogout">Déconnexion</a>`;
      } else{
        html += `<a href="dashboard-admin.html">Tableau de bord</a> | <a href="#" id="navLogout">Déconnexion</a>`;
      }
    }
    html += `</div></div>`;
    el.innerHTML = html;
    const l = document.getElementById('navLogout');
    if(l) l.addEventListener('click',function(e){e.preventDefault(); window.GSW_auth.logout();});
  }
  document.addEventListener('DOMContentLoaded',build);
})();
