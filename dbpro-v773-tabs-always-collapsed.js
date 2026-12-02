/* DB Pro v773 — every app/estimate opening starts with all estimate tabs collapsed */
(function(){
'use strict';
if(window.__DBPRO_V773_TABS_ALWAYS_COLLAPSED__)return;
window.__DBPRO_V773_TABS_ALWAYS_COLLAPSED__=true;

function collapseAllEstimateTabs(){
  var page=document.getElementById('estimatePage');
  if(page){
    page.querySelectorAll('details.est-section').forEach(function(section){
      section.open=false;
      section.removeAttribute('open');
    });
  }
  document.querySelectorAll('#packageRebuild .pkg772-card').forEach(function(card){
    card.classList.remove('open');
    var button=card.querySelector(':scope > button');
    if(button)button.setAttribute('aria-expanded','false');
  });
  document.querySelectorAll('#packageStandalone .package-compact-card').forEach(function(card){
    card.classList.remove('is-open');
    var header=card.querySelector(':scope > header');
    if(header)header.setAttribute('aria-expanded','false');
  });
}

function collapseAfterRender(){
  requestAnimationFrame(function(){
    collapseAllEstimateTabs();
    requestAnimationFrame(collapseAllEstimateTabs);
  });
  [40,140,360,800,1400].forEach(function(ms){setTimeout(collapseAllEstimateTabs,ms)});
}

function wrapFunctions(){
  var oldShow=window.showPage;
  if(typeof oldShow==='function'&&!oldShow.__v773TabsCollapsed){
    var wrappedShow=function(page){
      var result=oldShow.apply(this,arguments);
      if(page==='estimate')collapseAfterRender();
      return result;
    };
    wrappedShow.__v773TabsCollapsed=true;
    window.showPage=wrappedShow;
  }
  var oldMode=window.setEstimateMode;
  if(typeof oldMode==='function'&&!oldMode.__v773TabsCollapsed){
    var wrappedMode=function(){
      var result=oldMode.apply(this,arguments);
      collapseAfterRender();
      return result;
    };
    wrappedMode.__v773TabsCollapsed=true;
    window.setEstimateMode=wrappedMode;
  }
}

function boot(){
  wrapFunctions();
  collapseAfterRender();
}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
window.addEventListener('load',boot,{once:true});
window.addEventListener('pageshow',collapseAfterRender);
document.addEventListener('visibilitychange',function(){if(!document.hidden)collapseAfterRender()});
setTimeout(wrapFunctions,500);
setTimeout(wrapFunctions,1500);
})();
