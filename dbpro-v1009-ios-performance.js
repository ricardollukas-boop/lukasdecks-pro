(function(){
  'use strict';
  var n=navigator||{}, ua=n.userAgent||'';
  var ios=/iPad|iPhone|iPod/.test(ua)||(n.platform==='MacIntel'&&n.maxTouchPoints>1);
  if(!ios)return;

  var root=document.documentElement;
  root.classList.add('dbpro-ios','dbpro-ios-lean');
  window.DBPRO_PERFORMANCE_MODE='ios-lean';
  window.__DBPRO_IOS_LEAN=true;

  /* Coalesce mutation storms produced by legacy compatibility layers. */
  if(window.MutationObserver&&!window.MutationObserver.__dbproLean){
    var NativeMO=window.MutationObserver;
    function LeanMutationObserver(cb){
      var queued=[], timer=0, raf=0;
      var native=new NativeMO(function(records,observer){
        if(records&&records.length)queued.push.apply(queued,records);
        if(timer||raf)return;
        var flush=function(){
          timer=0;raf=0;
          if(!queued.length)return;
          var batch=queued.splice(0,queued.length);
          try{cb(batch,observer);}catch(err){setTimeout(function(){throw err;},0)}
        };
        if(document.hidden)timer=setTimeout(flush,180);
        else raf=requestAnimationFrame(function(){timer=setTimeout(flush,34)});
      });
      this.observe=function(){return native.observe.apply(native,arguments)};
      this.disconnect=function(){queued.length=0;if(timer)clearTimeout(timer);if(raf)cancelAnimationFrame(raf);timer=raf=0;return native.disconnect()};
      this.takeRecords=function(){return native.takeRecords()};
    }
    LeanMutationObserver.prototype=NativeMO.prototype;
    LeanMutationObserver.__dbproLean=true;
    window.MutationObserver=LeanMutationObserver;
  }

  /* Prevent expensive smooth-scroll animation queues in Safari. */
  try{
    var nativeScrollTo=window.scrollTo.bind(window);
    window.scrollTo=function(a,b){
      if(a&&typeof a==='object'){a=Object.assign({},a,{behavior:'auto'});return nativeScrollTo(a)}
      return nativeScrollTo(a,b);
    };
    var nativeSIV=Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView=function(opts){
      if(opts&&typeof opts==='object')opts=Object.assign({},opts,{behavior:'auto'});
      return nativeSIV.call(this,opts);
    };
  }catch(_e){}

  /* Pause purely visual work while the tab is hidden or the user scrolls. */
  var scrollTimer=0;
  function markScrolling(){
    root.classList.add('dbpro-ios-scrolling');
    clearTimeout(scrollTimer);
    scrollTimer=setTimeout(function(){root.classList.remove('dbpro-ios-scrolling')},140);
  }
  window.addEventListener('scroll',markScrolling,{passive:true,capture:true});
  document.addEventListener('touchmove',markScrolling,{passive:true,capture:true});
  document.addEventListener('visibilitychange',function(){root.classList.toggle('dbpro-app-paused',document.hidden)},{passive:true});

  /* Release large 3D DOM trees after closing; rebuild only on next opening. */
  document.addEventListener('click',function(e){
    var close=e.target&&e.target.closest&&e.target.closest('[data-3d-close],#struct3dClose,.struct3d-close');
    if(!close)return;
    setTimeout(function(){
      document.querySelectorAll('.struct3d-modal[aria-hidden="true"] .struct3d-paper, .struct3d-modal.hidden .struct3d-paper').forEach(function(p){p.replaceChildren()});
    },250);
  },true);

  function finishBoot(){
    root.classList.remove('dbpro-ios-boot');
    root.classList.add('dbpro-ios-ready');
  }
  root.classList.add('dbpro-ios-boot');
  if(document.readyState==='complete')setTimeout(finishBoot,0);
  else window.addEventListener('load',function(){setTimeout(finishBoot,0)},{once:true,passive:true});
})();
