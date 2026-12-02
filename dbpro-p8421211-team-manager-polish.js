/* DB Pro P84.21.212 — Team Manager back navigation above the title */
(function(){
  'use strict';
  function goBack(){
    try{
      var dashboardTab=document.querySelector('#dbproMainNav .tab[data-nav-key="dashboard"], .tab[data-nav-key="dashboard"]');
      if(typeof window.showPage==='function'){
        window.showPage('dashboard',dashboardTab||null);
        window.scrollTo({top:0,behavior:'smooth'});
        return;
      }
    }catch(_e){}
    try{if(history.length>1){history.back();return;}}catch(_e){}
    location.href='./';
  }
  function install(){
    var page=document.getElementById('crewtimePage');
    if(!page)return;

    /* Remove the previous three-column header wrapper, restoring the original hero. */
    var oldRow=page.querySelector('.dbpro-team-head-row');
    if(oldRow){
      var oldHero=oldRow.querySelector('.ct-hero');
      if(oldHero)oldRow.parentNode.insertBefore(oldHero,oldRow);
      oldRow.remove();
    }

    if(page.querySelector('.dbpro-team-back-wrap'))return;
    var hero=page.querySelector(':scope > .ct-hero');
    if(!hero)return;

    var wrap=document.createElement('div');
    wrap.className='dbpro-team-back-wrap no-print';
    var back=document.createElement('button');
    back.type='button';
    back.className='dbpro-team-back';
    back.setAttribute('aria-label','Back');
    back.setAttribute('title','Back');
    back.textContent='←';
    back.addEventListener('click',goBack);
    wrap.appendChild(back);
    hero.parentNode.insertBefore(wrap,hero);
  }
  function run(){install();setTimeout(install,120);setTimeout(install,650)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
  var old=window.showPage;
  if(typeof old==='function'&&!old.__p8421212){
    var wrapped=function(){var out=old.apply(this,arguments);if(arguments[0]==='crewtime')setTimeout(install,20);return out};
    wrapped.__p8421212=true;
    window.showPage=wrapped;
  }
})();
