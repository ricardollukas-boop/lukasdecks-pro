(function(){
  'use strict';
  var nav=navigator||{};
  var ua=nav.userAgent||'';
  var isiOS=/iPad|iPhone|iPod/.test(ua)||(nav.platform==='MacIntel'&&nav.maxTouchPoints>1);
  if(!isiOS)return;
  var root=document.documentElement;
  root.classList.add('dbpro-ios');
  window.__DBPRO_IOS_SCROLL_FIX=true;
  window.DBPRO_PERFORMANCE_MODE='ios';

  function pause(v){ root.classList.toggle('dbpro-app-paused',!!v); }
  document.addEventListener('visibilitychange',function(){ pause(document.hidden); },{passive:true});
  window.addEventListener('pagehide',function(){pause(true);},{passive:true});
  window.addEventListener('pageshow',function(){pause(false);},{passive:true});

  /* Keep navigation immediate on iOS and avoid queued smooth-scroll frames. */
  function wrapShowPage(){
    var old=window.showPage;
    if(typeof old!=='function'||old.__dbproV978)return;
    var wrapped=function(){
      pause(true);
      var out=old.apply(this,arguments);
      try{window.scrollTo(0,0);}catch(_e){}
      requestAnimationFrame(function(){pause(false);});
      return out;
    };
    wrapped.__dbproV978=true;
    window.showPage=wrapped;
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wrapShowPage,{once:true});
  else wrapShowPage();
  setTimeout(wrapShowPage,800);

})();
