(function(){
'use strict';
if(window.__DBPRO_P842195_HELP_LAUNCHERS__) return;
window.__DBPRO_P842195_HELP_LAUNCHERS__=true;

var CONFIG={
  dashboardPage:function(){
    if(window.DBPRO_DASHBOARD_TOUR_V1087&&typeof window.DBPRO_DASHBOARD_TOUR_V1087.start==='function'){
      window.DBPRO_DASHBOARD_TOUR_V1087.start(); return true;
    }
    return false;
  },
  estimatePage:function(){
    if(window.DBPRO_ESTIMATE_OUTLINE_V1111&&typeof window.DBPRO_ESTIMATE_OUTLINE_V1111.start==='function'){
      window.DBPRO_ESTIMATE_OUTLINE_V1111.start(); return true;
    }
    return false;
  },
  crewtimePage:function(){
    if(window.DBPRO_TEAM_STANDARD_V1115&&typeof window.DBPRO_TEAM_STANDARD_V1115.start==='function'){
      window.DBPRO_TEAM_STANDARD_V1115.start(); return true;
    }
    return false;
  },
  deckprofitPage:function(){
    if(window.DBPRO_PROFIT_TOUR_P69){
      if(typeof window.DBPRO_PROFIT_TOUR_P69.openWelcome==='function'){
        window.DBPRO_PROFIT_TOUR_P69.openWelcome(); return true;
      }
      if(typeof window.DBPRO_PROFIT_TOUR_P69.start==='function'){
        window.DBPRO_PROFIT_TOUR_P69.start(); return true;
      }
    }
    return false;
  },
  morePage:function(){
    var old=document.getElementById('dbproP84MoreHelpStandalone');
    if(old){ old.click(); return true; }
    if(typeof window.dbproOpenSmartGuide==='function'){
      window.dbproOpenSmartGuide('more'); return true;
    }
    return false;
  }
};

function visible(el){
  if(!el||!el.isConnected) return false;
  var s=getComputedStyle(el);
  return s.display!=='none'&&s.visibility!=='hidden'&&!el.classList.contains('hidden');
}

function launch(pageId){
  try{
    var fn=CONFIG[pageId];
    if(fn&&fn()) return;
  }catch(err){
    console.error('[DB Pro P84.21.195] Help launcher error:',err);
  }
}

function make(pageId){
  var page=document.getElementById(pageId);
  if(!page) return;
  page.classList.add('dbpro-p842195-help-host');
  var btn=page.querySelector(':scope > .dbpro-p842195-help');
  if(!btn){
    btn=document.createElement('button');
    btn.type='button';
    btn.className='dbpro-p842195-help';
    btn.setAttribute('aria-label','Open learning guide');
    btn.setAttribute('title','Help');
    btn.textContent='?';
    page.appendChild(btn);
    btn.addEventListener('click',function(e){
      e.preventDefault();
      e.stopPropagation();
      if(e.stopImmediatePropagation)e.stopImmediatePropagation();
      launch(pageId);
    },true);
  }
  btn.hidden=false;
  btn.removeAttribute('hidden');
  btn.style.removeProperty('display');
}

function install(){
  Object.keys(CONFIG).forEach(make);
  var legacy=document.getElementById('estimateHelpBtn');
  if(legacy) legacy.style.setProperty('display','none','important');
}

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',install,{once:true});
else install();
window.addEventListener('pageshow',install);
document.addEventListener('click',function(){requestAnimationFrame(install)},false);

var oldShow=window.showPage;
if(typeof oldShow==='function'&&!oldShow.__dbproP842195Wrapped){
  var wrapped=function(){
    var result=oldShow.apply(this,arguments);
    requestAnimationFrame(install);
    return result;
  };
  wrapped.__dbproP842195Wrapped=true;
  window.showPage=wrapped;
}

window.DBPRO_HELP_LAUNCHERS_P842195={install:install,launch:launch};
})();
