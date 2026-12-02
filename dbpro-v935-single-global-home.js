/* DB Pro v935 — elimina o botão Home legado do desenho e mantém uma única navegação global. */
(function(){
  'use strict';
  if(window.__DBPRO_V935_SINGLE_HOME__) return;
  window.__DBPRO_V935_SINGLE_HOME__=true;

  function visiblePage(){
    return Array.from(document.querySelectorAll('.page')).find(function(page){
      if(page.classList.contains('hidden')) return false;
      var style=getComputedStyle(page);
      return style.display!=='none' && style.visibility!=='hidden';
    }) || null;
  }

  function removeLegacyDrawingHome(){
    document.querySelectorAll('#dbproDesignerHomeFloat').forEach(function(button){
      button.remove();
    });
  }

  function sync(){
    removeLegacyDrawingHome();
    var page=visiblePage();
    var id=page ? page.id : '';
    var isDashboard=id==='dashboardPage';
    var isDrawing=id==='drawingPage';
    document.body.classList.toggle('dbpro-dashboard-open',isDashboard);
    document.body.classList.toggle('dbpro-drawing-open',isDrawing);
    document.body.classList.toggle('dbpro-subpage-open',!!id&&!isDashboard&&!isDrawing);

    var globalHome=document.getElementById('dbproGlobalHome');
    if(globalHome){
      if(!globalHome.getAttribute('aria-label'))globalHome.setAttribute('aria-label','Back to Dashboard');
      if(!globalHome.getAttribute('title'))globalHome.setAttribute('title','Back to Dashboard');
    }
  }

  function boot(){
    sync();
    new MutationObserver(function(){ requestAnimationFrame(sync); }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']});
    document.addEventListener('click',function(){ setTimeout(sync,0); },true);
    setInterval(function(){if(!document.hidden&&document.getElementById('drawingPage')&&!document.getElementById('drawingPage').classList.contains('hidden'))removeLegacyDrawingHome();},window.__DBPRO_IOS_LEAN?2500:500);
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();
