/* DB Pro RC1.2 P84.21.11 — restauração segura da rolagem global */
(function(){
  'use strict';
  if(window.__DBPRO_P842111_SCROLL_RESTORE__)return;
  window.__DBPRO_P842111_SCROLL_RESTORE__=true;

  function visible(el){
    if(!el)return false;
    var cs=getComputedStyle(el);
    if(cs.display==='none'||cs.visibility==='hidden'||Number(cs.opacity)===0)return false;
    var r=el.getBoundingClientRect();
    return r.width>0&&r.height>0;
  }
  function overlayOpen(){
    var selectors=[
      '#tutorialPlayerOverlay',
      '.dbpro-ai-modal',
      '.dbpro-v824-drawer',
      '.dbpro-material-modal',
      '[role="dialog"][aria-hidden="false"]',
      '.modal.show',
      '.modal.open'
    ];
    return selectors.some(function(sel){
      return Array.from(document.querySelectorAll(sel)).some(visible);
    });
  }
  function restore(){
    var html=document.documentElement;
    var body=document.body;
    if(!html||!body)return;

    if(!overlayOpen()){
      /* Remove apenas travas globais órfãs. */
      body.classList.remove('dbpro-v824-menu-open');
      html.classList.remove('dbpro-scroll-lock','no-scroll');
      body.classList.remove('dbpro-scroll-lock','no-scroll');

      if(body.style.overflow==='hidden'||body.style.overflow==='clip')body.style.removeProperty('overflow');
      if(html.style.overflow==='hidden'||html.style.overflow==='clip')html.style.removeProperty('overflow');
      if(body.style.touchAction==='none')body.style.removeProperty('touch-action');
      if(html.style.touchAction==='none')html.style.removeProperty('touch-action');
    }
  }

  function boot(){
    restore();
    window.addEventListener('pageshow',restore,{passive:true});
    window.addEventListener('focus',restore,{passive:true});
    document.addEventListener('visibilitychange',function(){
      if(!document.hidden)restore();
    },{passive:true});

    /* Poucas verificações de segurança após navegação/renderização inicial. */
    [100,400,1000,2200].forEach(function(ms){setTimeout(restore,ms)});
    window.DBPRO_RESTORE_SCROLL=restore;
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();