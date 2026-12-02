(function(){
  'use strict';
  var VERSION=(window.DBPRO_CONFIG&&window.DBPRO_CONFIG.version)||'RC1.2';
  var ua=navigator.userAgent||'';
  var isiOS=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var nativeText=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
  var locked=false;

  function lockBadge(){
    var badge=document.getElementById('appVersionBadge');
    if(!badge)return;
    if(nativeText&&nativeText.set)nativeText.set.call(badge,VERSION);else badge.innerText=VERSION;
    badge.setAttribute('data-dbpro-fixed-version',VERSION);
    badge.setAttribute('aria-label','DB Pro '+VERSION);
    if(!badge.__dbproVersionLocked){
      try{
        Object.defineProperty(badge,'textContent',{
          configurable:false,
          enumerable:true,
          get:function(){return VERSION;},
          set:function(){return VERSION;}
        });
        badge.__dbproVersionLocked=true;
      }catch(_e){ /* CSS and final observer remain as fallback. */ }
    }
    window.DBPRO_BUILD=VERSION;
    window.DBPRO_VERSION=VERSION;
    var meta=document.querySelector('meta[name="dbpro-build"]');
    if(meta)meta.content=VERSION;
  }

  function stabilizeIOS(){
    if(!isiOS)return;
    document.documentElement.classList.add('dbpro-ios-final-stable');
    /* Prevent duplicated click/change delivery from starting competing language renders. */
    if(window.__DBPRO_IOS_FINAL_STABILITY__)return;
    window.__DBPRO_IOS_FINAL_STABILITY__=true;
  }

  function boot(){
    if(locked)return;
    locked=true;
    stabilizeIOS();
    lockBadge();
    requestAnimationFrame(lockBadge);
    setTimeout(lockBadge,350);
    setTimeout(lockBadge,1400);
    /* Fallback observes only the badge, never the full page. */
    var b=document.getElementById('appVersionBadge');
    if(b){
      new MutationObserver(function(){
        var current=nativeText&&nativeText.get?nativeText.get.call(b):b.innerText;
        if(current!==VERSION){
          if(nativeText&&nativeText.set)nativeText.set.call(b,VERSION);else b.innerText=VERSION;
        }
      }).observe(b,{childList:true,subtree:true,characterData:true});
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
