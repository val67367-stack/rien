// AuthService.js — centralise l'authentification (login, logout, session, autorisations)
(function(){
  async function login(username,password){
    if(!window.GSW || !window.GSW.Services || !window.GSW.Services.UserService) return {ok:false,msg:'Service utilisateurs indisponible'};
    const user = await window.GSW.Services.UserService.findByUsername(username);
    if(!user) return {ok:false,msg:'Utilisateur introuvable'};
    if(String(user.password||'') !== String(password||'')) return {ok:false,msg:'Mot de passe incorrect'};
    const sessionUser = { id:user.id, username:user.username, role:user.role, name:user.name };
    localStorage.setItem('gsw_currentUser', JSON.stringify(sessionUser));
    // expose legacy global for compatibility
    window.GSW_auth = window.GSW_auth || {};
    window.GSW_auth.getCurrent = getCurrent;
    return {ok:true,user:sessionUser};
  }

  function logout(){ localStorage.removeItem('gsw_currentUser'); try{ location.href='login.html'; }catch(e){} }
  function getCurrent(){ try{ return JSON.parse(localStorage.getItem('gsw_currentUser')||'null'); }catch(e){ return null; } }

  function authorizePage(allowedRoles){
    const u = getCurrent();
    if(!u){ try{ location.href='login.html'; }catch(e){}; return false; }
    if(Array.isArray(allowedRoles) && allowedRoles.length>0 && !allowedRoles.includes(u.role)){
      if(u.role==='eleve') location.href='dashboard-eleve.html';
      else if(u.role==='parent') location.href='dashboard-parent.html';
      else if(u.role==='prof') location.href='dashboard-prof.html';
      else location.href='dashboard-admin.html';
      return false;
    }
    return true;
  }

  // expose service
  window.GSW = window.GSW || {};
  window.GSW.Services = window.GSW.Services || {};
  window.GSW.Services.AuthService = { login, logout, getCurrent, authorizePage };

  // Also expose legacy API object for backward compatibility
  window.GSW_auth = window.GSW_auth || window.GSW.Services.AuthService;
})();
