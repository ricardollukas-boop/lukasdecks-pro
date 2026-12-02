(function(){
  'use strict';
  if(window.__DBPRO_PERFORMANCE_CORE__) return;
  window.__DBPRO_PERFORMANCE_CORE__=true;

  /* Coalesce MutationObserver storms into one callback per frame. */
  var NativeMO=window.MutationObserver;
  if(NativeMO && !NativeMO.__dbproCoalesced){
    function CoalescedMutationObserver(callback){
      var records=[], scheduled=false, observer;
      function flush(){
        scheduled=false;
        if(!records.length) return;
        var batch=records.splice(0,records.length);
        try{ callback(batch, observer); }catch(err){ setTimeout(function(){throw err;},0); }
      }
      observer=new NativeMO(function(batch){
        if(batch&&batch.length) Array.prototype.push.apply(records,batch);
        if(scheduled) return;
        scheduled=true;
        requestAnimationFrame(flush);
      });
      return observer;
    }
    CoalescedMutationObserver.prototype=NativeMO.prototype;
    Object.setPrototypeOf(CoalescedMutationObserver,NativeMO);
    CoalescedMutationObserver.__dbproCoalesced=true;
    window.MutationObserver=CoalescedMutationObserver;
  }

  function boot(){
    var root=document.documentElement;
    root.classList.add('dbpro-performance-core');
    var timer=0, scrolling=false;
    function begin(){
      root.classList.add('dbpro-interacting');
      clearTimeout(timer);
      timer=setTimeout(end,140);
    }
    function end(){
      root.classList.remove('dbpro-interacting');
      scrolling=false;
    }
    document.addEventListener('pointerdown',begin,{passive:true,capture:true});
    document.addEventListener('touchstart',begin,{passive:true,capture:true});
    window.addEventListener('scroll',function(){
      if(!scrolling){ scrolling=true; root.classList.add('dbpro-interacting'); }
      clearTimeout(timer); timer=setTimeout(end,120);
    },{passive:true});
    document.addEventListener('pointerup',function(){clearTimeout(timer);timer=setTimeout(end,60);},{passive:true,capture:true});
    document.addEventListener('touchend',function(){clearTimeout(timer);timer=setTimeout(end,60);},{passive:true,capture:true});

    /* Prevent queued smooth-scroll animations from making navigation feel delayed. */
    var nativeScrollIntoView=Element.prototype.scrollIntoView;
    if(nativeScrollIntoView && !nativeScrollIntoView.__dbproFast){
      Element.prototype.scrollIntoView=function(arg){
        if(arg && typeof arg==='object' && arg.behavior==='smooth' && !document.documentElement.classList.contains('dbpro-guide-running')){
          arg=Object.assign({},arg,{behavior:'auto'});
        }
        return nativeScrollIntoView.call(this,arg);
      };
      Element.prototype.scrollIntoView.__dbproFast=true;
    }

    /* Yield once after page navigation so the pressed control paints immediately. */
    function wrapShowPage(){
      var old=window.showPage;
      if(typeof old!=='function'||old.__dbproPerf24)return;
      function fastShowPage(){
        root.classList.add('dbpro-page-switching');
        var result=old.apply(this,arguments);
        requestAnimationFrame(function(){root.classList.remove('dbpro-page-switching');});
        return result;
      }
      fastShowPage.__dbproPerf24=true;
      window.showPage=fastShowPage;
    }
    wrapShowPage();
    setTimeout(wrapShowPage,0);
    setTimeout(wrapShowPage,600);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();
