(function(){
  'use strict';
  function stabilize(){
    ['dashToolsKicker','dashWorkflowKicker','dashRecentKicker'].forEach(function(id){
      var el=document.getElementById(id);
      if(!el || el.dataset.dbproKickerStable==='1') return;
      el.dataset.dbproKickerStable='1';
      el.style.fontFamily='Arial,Helvetica,sans-serif';
      el.style.fontWeight='700';
      el.style.fontStyle='normal';
      el.style.fontSynthesis='none';
      el.style.textTransform='uppercase';
      el.style.animation='none';
      el.style.transition='none';
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',stabilize,{once:true});
  else stabilize();
  window.addEventListener('pageshow',stabilize,{passive:true});
  document.addEventListener('dbpro-language-changed',stabilize,{passive:true});
})();
