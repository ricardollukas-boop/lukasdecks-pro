/* DB Pro v936 — restaura a navegação do botão Home global dentro do Desenho. */
(function(){
  'use strict';
  if(window.__DBPRO_V936_DRAWING_HOME_NAV__) return;
  window.__DBPRO_V936_DRAWING_HOME_NAV__=true;

  var state={pointerId:null,startX:0,startY:0,moved:false,lastNav:0};

  function drawingVisible(){
    var page=document.getElementById('drawingPage');
    if(!page || page.hidden || page.classList.contains('hidden')) return false;
    try{
      var style=getComputedStyle(page);
      return style.display!=='none' && style.visibility!=='hidden';
    }catch(_){ return true; }
  }

  function restoreDashboardFallback(){
    var dashboard=document.getElementById('dashboardPage');
    if(!dashboard) return false;
    document.querySelectorAll('.page').forEach(function(page){ page.classList.add('hidden'); });
    dashboard.classList.remove('hidden');
    document.querySelectorAll('.tab').forEach(function(tab){ tab.classList.remove('active'); });
    var dashboardTab=Array.from(document.querySelectorAll('.tab')).find(function(tab){
      return tab.dataset.navKey==='dashboard' || /showPage\(["']dashboard["']/.test(tab.getAttribute('onclick')||'');
    });
    if(dashboardTab) dashboardTab.classList.add('active');
    return true;
  }

  function cleanDrawingState(){
    [
      'drawing-focus','dbpro-drawing-open','dbpro-v932-drawing','dbpro-v932-entering',
      'dbpro-v830-focus','dbpro-v832-focus','dbpro-drawer-open','dbpro-v824-menu-open'
    ].forEach(function(cls){ document.body.classList.remove(cls); });
    document.body.classList.add('dbpro-dashboard-open');
    document.body.classList.remove('dbpro-subpage-open');

    var rail=document.getElementById('dbproSafeScrollRail');
    if(rail){
      rail.classList.remove('dbpro-v930-visible');
      rail.style.opacity='0';
      rail.style.pointerEvents='none';
    }
    ['dbproV824Drawer','dbproDesignerDrawer'].forEach(function(id){
      var drawer=document.getElementById(id);
      if(drawer){ drawer.classList.remove('open'); drawer.setAttribute('aria-hidden','true'); }
    });
  }

  function goDashboard(event){
    var now=Date.now();
    if(now-state.lastNav<350) return;
    state.lastNav=now;
    if(event){ event.preventDefault(); event.stopPropagation(); }

    cleanDrawingState();
    var navigated=false;
    try{
      if(typeof window.showPage==='function'){
        window.showPage('dashboard',null);
        navigated=true;
      }
    }catch(err){ console.warn('DB Pro v936: navegação principal falhou; usando fallback.',err); }
    if(!navigated || drawingVisible()) restoreDashboardFallback();

    cleanDrawingState();
    try{ window.scrollTo({top:0,left:0,behavior:'auto'}); }catch(_){ window.scrollTo(0,0); }
    requestAnimationFrame(function(){
      if(drawingVisible()) restoreDashboardFallback();
      cleanDrawingState();
      try{ if(typeof window.renderAll==='function') window.renderAll(); }catch(_){ }
    });
  }

  document.addEventListener('pointerdown',function(event){
    var button=event.target && event.target.closest && event.target.closest('#dbproGlobalHome');
    if(!button || !drawingVisible()) return;
    state.pointerId=event.pointerId;
    state.startX=event.clientX;
    state.startY=event.clientY;
    state.moved=false;
  },true);

  document.addEventListener('pointermove',function(event){
    if(state.pointerId===null || event.pointerId!==state.pointerId) return;
    if(Math.hypot(event.clientX-state.startX,event.clientY-state.startY)>7) state.moved=true;
  },true);

  document.addEventListener('pointerup',function(event){
    var button=event.target && event.target.closest && event.target.closest('#dbproGlobalHome');
    if(state.pointerId===event.pointerId && button && drawingVisible() && !state.moved) goDashboard(event);
    state.pointerId=null;
    state.moved=false;
  },true);

  document.addEventListener('pointercancel',function(){ state.pointerId=null; state.moved=false; },true);

  /* Fallback para navegadores/WebViews que não entregam pointerup de forma confiável. */
  document.addEventListener('click',function(event){
    var button=event.target && event.target.closest && event.target.closest('#dbproGlobalHome');
    if(button && drawingVisible() && button.dataset.blockClick!=='1') goDashboard(event);
  },true);
})();
