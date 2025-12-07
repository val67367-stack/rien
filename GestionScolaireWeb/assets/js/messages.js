// messages.js — wrapper simple exposant l'API de messagerie
(function(){
  function openConversation(id){
    if(window.GSW_messaging && typeof window.GSW_messaging.openConversation==='function'){
      return window.GSW_messaging.openConversation(id);
    }
    console.warn('GSW_messaging non chargé');
  }

  // Expose minimal API attendu par l'app
  window.GSW_messages = {
    openConversation
  };
})();
