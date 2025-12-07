// Composants UI réutilisables: modal, toast, utilitaires légers
(function(global){
  function createBackdrop(){
    const b=document.createElement('div');
    b.className='gsw-modal-backdrop fade-in';
    return b;
  }

  function createModal(contentHtml, opts={}){
    const backdrop=createBackdrop();
    const modal=document.createElement('div');
    modal.className='gsw-modal';
    if(typeof contentHtml === 'string') modal.innerHTML=contentHtml; else modal.appendChild(contentHtml);
    backdrop.appendChild(modal);

    function close(){
      backdrop.remove();
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e){if(e.key==='Escape') close();}
    backdrop.addEventListener('click', (e)=>{if(e.target===backdrop) close();});
    document.addEventListener('keydown', onKey);

    document.body.appendChild(backdrop);

    return {el:backdrop,close};
  }

  function showToast(msg, opts={timeout:3000}){
    const t=document.createElement('div');
    t.className='gsw-card';
    t.style.position='fixed'; t.style.right='18px'; t.style.bottom='18px'; t.style.zIndex=70;
    t.innerText=msg;
    document.body.appendChild(t);
    setTimeout(()=>{t.style.opacity='0'; t.addEventListener('transitionend', ()=>t.remove())}, opts.timeout);
  }

  function attachAccordion(root){
    root.querySelectorAll('.gsw-accordion-toggle').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const panel=btn.nextElementSibling; if(!panel) return; panel.style.display=(panel.style.display==='block')?'none':'block';
      });
    });
  }

  global.GSW_UI = global.GSW_UI || {};
  global.GSW_UI.createModal = createModal;
  global.GSW_UI.showToast = showToast;
  global.GSW_UI.attachAccordion = attachAccordion;

})(window);
