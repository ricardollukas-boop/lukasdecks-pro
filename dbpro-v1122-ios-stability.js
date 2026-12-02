(function(){
 'use strict';
 var ua=navigator.userAgent||'';
 var iOS=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 if(!iOS)return;
 var root=document.documentElement;
 root.classList.add('dbpro-ios');
 var raf=0,lastH=0,lastW=0;
 function syncViewport(){
   cancelAnimationFrame(raf);
   raf=requestAnimationFrame(function(){
     var vv=window.visualViewport;
     var h=Math.round(vv&&vv.height?vv.height:window.innerHeight);
     var w=Math.round(vv&&vv.width?vv.width:window.innerWidth);
     if(Math.abs(h-lastH)>1){root.style.setProperty('--dbpro-vh',(h*.01)+'px');lastH=h;}
     if(Math.abs(w-lastW)>1){root.style.setProperty('--dbpro-vw',(w*.01)+'px');lastW=w;}
   });
 }
 syncViewport();
 window.addEventListener('resize',syncViewport,{passive:true});
 window.addEventListener('orientationchange',function(){setTimeout(syncViewport,80);setTimeout(syncViewport,420);},{passive:true});
 if(window.visualViewport){
   visualViewport.addEventListener('resize',syncViewport,{passive:true});
   visualViewport.addEventListener('scroll',syncViewport,{passive:true});
 }
 window.addEventListener('pageshow',function(e){syncViewport();if(e.persisted){document.body.offsetHeight;}},{passive:true});
 document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(syncViewport,30);},{passive:true});
})();
