// Auth minimal pour prototype
// auth.js — façade légère déléguant à `GSW.Services.AuthService`
(function(){
  // Ensure AuthService is available (lib/AuthService.js)
  function _svc(){ return window.GSW && window.GSW.Services && window.GSW.Services.AuthService ? window.GSW.Services.AuthService : null; }

  document.addEventListener('DOMContentLoaded',function(){
    const svc = _svc();
    const form = document.getElementById('loginForm');
    if(form && svc){
      form.addEventListener('submit',async function(e){
        e.preventDefault();
        const u = document.getElementById('username').value.trim();
        const p = document.getElementById('password').value;
        const res = await svc.login(u,p);
        const err = document.getElementById('loginError');
        if(!res.ok){ if(err) err.textContent = res.msg; return; }
        const role = res.user.role;
        if(role==='eleve') location.href='dashboard-eleve.html';
        else if(role==='parent') location.href='dashboard-parent.html';
        else if(role==='prof') location.href='dashboard-prof.html';
        else location.href='dashboard-admin.html';
      });
    }

    window.GSW_initSeed && window.GSW_initSeed();
  });

  // expose legacy object for compatibility; AuthService will also set window.GSW_auth
  window.GSW_auth = window.GSW && window.GSW.Services && window.GSW.Services.AuthService ? window.GSW.Services.AuthService : window.GSW_auth || {};
})();
