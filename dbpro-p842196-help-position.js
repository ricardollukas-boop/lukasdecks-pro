(function(){
'use strict';
if(window.__DBPRO_P842196_HELP_POSITION__) return;
window.__DBPRO_P842196_HELP_POSITION__=true;

var CONFIG={
  dashboardPage:function(){
    return !!(window.DBPRO_DASHBOARD_TOUR_V1087&&typeof window.DBPRO_DASHBOARD_TOUR_V1087.start==='function'&&(window.DBPRO_DASHBOARD_TOUR_V1087.start(),true));
  },
  estimatePage:function(){
    return !!(window.DBPRO_ESTIMATE_OUTLINE_V1111&&typeof window.DBPRO_ESTIMATE_OUTLINE_V1111.start==='function'&&(window.DBPRO_ESTIMATE_OUTLINE_V1111.start(),true));
  },
  crewtimePage:function(){
    return !!(window.DBPRO_TEAM_STANDARD_V1115&&typeof window.DBPRO_TEAM_STANDARD_V1115.start==='function'&&(window.DBPRO_TEAM_STANDARD_V1115.start(),true));
  },
  deckprofitPage:function(){
    if(!window.DBPRO_PROFIT_TOUR_P69) return false;
    if(typeof window.DBPRO_PROFIT_TOUR_P69.openWelcome==='function'){window.DBPRO_PROFIT_TOUR_P69.openWelcome();return true;}
    if(typeof window.DBPRO_PROFIT_TOUR_P69.start==='function'){window.DBPRO_PROFIT_TOUR_P69.start();return true;}
    return false;
  }
};

function launch(pageId){
  try{var fn=CONFIG[pageId];if(fn)fn();}catch(err){console.error('[DB Pro P84.21.196] Help launcher error:',err);}
}
function make(pageId){
  var page=document.getElementById(pageId);if(!page)return;
  page.querySelectorAll(':scope > .dbpro-p842195-help').forEach(function(el){el.remove();});
  var slot=page.querySelector(':scope > .dbpro-p842196-help-slot');
  if(!slot){
    slot=document.createElement('div');
    slot.className='dbpro-p842196-help-slot';
    slot.setAttribute('aria-hidden','false');
    page.insertBefore(slot,page.firstChild);
  }
  var btn=slot.querySelector('.dbpro-p842196-help');
  if(!btn){
    btn=document.createElement('button');
    btn.type='button';btn.className='dbpro-p842196-help';btn.textContent='?';
    btn.setAttribute('aria-label','Open learning guide');btn.title='Help';
    btn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();launch(pageId);},true);
    slot.appendChild(btn);
  }
}
function removeLegacyEstimateHelp(){
  var old=document.getElementById('estimateHelpBtn');
  if(old) old.remove();
}
function install(){removeLegacyEstimateHelp();Object.keys(CONFIG).forEach(make);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
window.addEventListener('pageshow',install);
document.addEventListener('click',function(){requestAnimationFrame(install)},false);
var oldShow=window.showPage;
if(typeof oldShow==='function'&&!oldShow.__dbproP842196Wrapped){
  var wrapped=function(){var r=oldShow.apply(this,arguments);requestAnimationFrame(install);return r;};
  wrapped.__dbproP842196Wrapped=true;window.showPage=wrapped;
}
})();
