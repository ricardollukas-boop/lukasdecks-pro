/* DB Pro v932 — entrada limpa, saída segura e início real no topo do Desenho */
(function(){
  'use strict';
  if(window.__DBPRO_V932_DRAWING_TRANSITION__) return;
  window.__DBPRO_V932_DRAWING_TRANSITION__=true;

  var body=document.body;
  var pageId='drawingPage';
  var lastVisible=false;
  var entering=false;

  function drawingPage(){ return document.getElementById(pageId); }
  function visible(){
    var p=drawingPage();
    if(!p || p.hidden || p.classList.contains('hidden')) return false;
    var s=getComputedStyle(p);
    return s.display!=='none' && s.visibility!=='hidden';
  }
  function setTop(el){
    if(!el) return;
    try{ el.scrollTop=0; el.scrollLeft=0; }catch(_){ }
    try{ if(el.scrollTo) el.scrollTo(0,0); }catch(_){ }
  }
  function scrollParentsToTop(el){
    var node=el && el.parentElement;
    while(node && node!==document.body){
      var s=getComputedStyle(node);
      if(/auto|scroll|overlay/.test(s.overflowY+s.overflow)) setTop(node);
      node=node.parentElement;
    }
  }
  function openAtTop(){
    var p=drawingPage();
    if(!p || !visible()) return;

    /* Zera o documento e qualquer contêiner ancestral que realmente role. */
    setTop(document.scrollingElement || document.documentElement);
    setTop(document.documentElement);
    setTop(document.body);
    scrollParentsToTop(p);
    try{ window.scrollTo(0,0); }catch(_){ }

    /* scrollIntoView resolve WebView/iOS quando o scrollingElement não é o esperado. */
    try{ p.scrollIntoView({block:'start',inline:'nearest',behavior:'auto'}); }catch(_){
      try{ p.scrollIntoView(true); }catch(__){ }
    }
    setTop(document.scrollingElement || document.documentElement);
  }
  function preEnter(){
    entering=true;
    body.classList.add('dbpro-v932-entering');
    body.classList.remove('dbpro-v932-drawing');
  }
  function restoreVerticalRail(){
    var rail=document.getElementById('dbproSafeScrollRail');
    if(!rail) return;
    rail.classList.add('dbpro-v930-visible');
    ['display','visibility','opacity','pointer-events','transform'].forEach(function(prop){
      rail.style.removeProperty(prop);
    });
  }
  function finishEnter(){
    if(!visible()) return;
    body.classList.add('dbpro-v932-drawing','drawing-focus','dbpro-drawing-open');
    restoreVerticalRail();
    openAtTop();
    requestAnimationFrame(function(){
      openAtTop();
      body.classList.remove('dbpro-v932-entering');
      entering=false;
    });
  }
  function leave(){
    entering=false;
    body.classList.remove('dbpro-v932-entering','dbpro-v932-drawing','drawing-focus','dbpro-drawing-open');
    ['dbpro-v824-menu-open','dbpro-drawer-open','dbpro-v830-focus','dbpro-v832-focus'].forEach(function(c){body.classList.remove(c)});
    var rail=document.getElementById('dbproSafeScrollRail');
    if(rail){ rail.classList.remove('dbpro-v930-visible'); rail.style.opacity='0'; rail.style.pointerEvents='none'; }
    [document.querySelector('body > header'),document.getElementById('dbproMainNav'),document.getElementById('trialBanner')].forEach(function(el){
      if(!el) return;
      ['display','visibility','opacity','transform'].forEach(function(prop){el.style.removeProperty(prop)});
      el.removeAttribute('aria-hidden');
    });
  }
  function reconcile(){
    var now=visible();
    if(now){
      body.classList.add('dbpro-v932-drawing','drawing-focus','dbpro-drawing-open');
      restoreVerticalRail();
      if(!lastVisible || entering) finishEnter();
    }else{
      leave();
    }
    lastVisible=now;
  }
  function drawingTrigger(target){
    return target && target.closest && target.closest(
      '[data-nav-key="drawing"],[data-page="drawing"],[href="#drawing"],' +
      '[onclick*="showPage(\'drawing\')"],[aria-label*="desenho" i],[title*="desenho" i],' +
      '[aria-label*="drawing" i],[title*="drawing" i]'
    );
  }

  /* Executa antes do onclick: o cabeçalho antigo não chega a ser pintado sobre o Desenho. */
  document.addEventListener('pointerdown',function(e){ if(drawingTrigger(e.target)) preEnter(); },true);
  document.addEventListener('click',function(e){
    if(drawingTrigger(e.target)){
      preEnter();
      requestAnimationFrame(reconcile);
    }
  },true);

  var original=window.showPage;
  if(typeof original==='function' && !original.__dbproV932){
    var wrapped=function(name){
      var target=String(name||'').toLowerCase();
      if(target==='drawing') preEnter(); else leave();
      var result=original.apply(this,arguments);
      if(target==='drawing'){
        /* A função base troca as classes sincronicamente; agora usamos o contêiner já montado. */
        finishEnter();
      }else{
        requestAnimationFrame(reconcile);
      }
      return result;
    };
    wrapped.__dbproV932=true;
    window.showPage=wrapped;
  }

  var p=drawingPage();
  if(p){
    new MutationObserver(reconcile).observe(p,{attributes:true,attributeFilter:['class','style','hidden','aria-hidden']});
  }
  window.addEventListener('pageshow',reconcile,{passive:true});
  window.addEventListener('popstate',function(){requestAnimationFrame(reconcile)});
  reconcile();
  window.DBPRO_BUILD='v933';
})();
