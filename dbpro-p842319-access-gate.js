/* P84.23.19 — render the access decision after authentication has resolved.
   Never infer privileges from banner text or treat device history as a session. */
(function(){
  'use strict';
  function style(node,key,value,priority){
    if(node && (node.style.getPropertyValue(key)!==value || node.style.getPropertyPriority(key)!==(priority||''))){
      node.style.setProperty(key,value,priority||'');
    }
  }
  function lockClass(node,locked){
    if(node && node.classList.contains('trial-locked')!==locked) node.classList.toggle('trial-locked',locked);
  }
  function text(node,value){if(node && node.textContent!==value)node.textContent=value;}
  function evaluate(){
    var state=window.__DBPRO_ACCESS_STATE__;
    var locked=state==='expired';
    lockClass(document.body,locked);
    lockClass(document.documentElement,locked);
    var gate=document.getElementById('trialGate');
    if(!gate)return;
    if(locked){
      var box=document.getElementById('trialExpiredBox');
      style(document.getElementById('trialIntro'),'display','none','important');
      style(box,'display','block','important');
      text(document.getElementById('trialTitle'),'Your Free Trial Has Expired');
      text(box&&box.querySelector('.trial-warning'),'Your Free Trial Has Expired');
      text(box&&box.querySelector('p:not(.trial-warning)'),'Your projects and data are safely stored. Subscribe to continue where you left off.');
      style(gate,'display','flex','important');
      style(gate,'visibility','visible','important');
      style(gate,'opacity','1','important');
      style(gate,'z-index','2147483647','important');
      style(document.getElementById('trialBanner'),'display','none','important');
      style(document.getElementById('subscriptionPanel'),'display','none','important');
    }else if(state==='developer'||state==='paid'||state==='trial'||state==='public'||state==='recovery'){
      // 'recovery': the reset-password link signed the user in only to choose a new
      // password; the login gate must not cover the new-password dialog.
      style(gate,'display','none','important');
    }else if(state==='login'||state==='pending'){
      // A cached session must not dismiss an unresolved or failed access check.
      style(gate,'display','flex','important');
      style(document.getElementById('trialExpiredBox'),'display','none');
      style(document.getElementById('trialIntro'),'display','block');
    }
  }
  function start(){
    evaluate();
    // Writes above are idempotent: the observer settles instead of starving
    // IndexedDB/session hydration with an endless microtask mutation loop.
    new MutationObserver(evaluate).observe(document.documentElement,{
      subtree:true,childList:true,attributes:true,attributeFilter:['class','style']
    });
    window.addEventListener('dbpro:access-changed',evaluate);
    document.addEventListener('click',function(e){
      if(window.__DBPRO_ACCESS_STATE__==='expired'&&!e.target.closest('#trialGate')){
        e.preventDefault();e.stopImmediatePropagation();evaluate();
      }
    },true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
