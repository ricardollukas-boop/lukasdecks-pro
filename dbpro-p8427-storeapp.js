/* DB Pro P84.27.62 — inside the Google Play app, no purchase links.
   Decision (12/12/2026): subscriptions are sold only on the website. Inside the app installed
   from Google Play, every button that opens Stripe (checkout or customer portal) is hidden,
   and any link to Stripe that is still reached is blocked. Paid access bought on the website
   keeps working in the app, because access comes from the account.
   Detection: the Play app (Trusted Web Activity) opens with an android-app:// referrer;
   an Android WebView or Capacitor shell is also detected. ?store=play forces it (wrapper
   start URL or tests); ?store=web turns it off. The choice is remembered on the device. */
(function(){
  'use strict';
  var KEY='dbp27StoreAppV1';
  function get(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  function set(v){try{if(v==null)localStorage.removeItem(KEY);else localStorage.setItem(KEY,v)}catch(e){}}
  function detect(){
    var q='';try{q=new URLSearchParams(location.search).get('store')||''}catch(e){}
    if(q==='play'){set('1');return true}
    if(q==='web'){set(null);return false}
    if(get()==='1')return true;
    var ua=navigator.userAgent||'',ref=document.referrer||'';
    var hit=/^android-app:\/\//.test(ref)||/; wv\)/.test(ua)||!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
    if(hit)set('1');
    return hit;
  }
  var ON=detect();
  window.DBPRO_STORE_APP=ON;
  if(!ON)return;
  document.documentElement.classList.add('dbp-store-app');
  function lang(){var l='en';try{l=String(window.__dbproLangChoice&&window.__dbproLangChoice()||document.documentElement.lang||'en').slice(0,2)}catch(e){}return l}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:(l==='es'?es:en)}
  var css=document.createElement('style');css.id='dbp27StoreCss';
  css.textContent=[
    'html.dbp-store-app .plan-grid,html.dbp-store-app #payMonthlyBtn,html.dbp-store-app #payYearlyBtn,html.dbp-store-app #payManageBtn,',
    'html.dbp-store-app #payRestoreBtn,html.dbp-store-app #payRefreshBtn,html.dbp-store-app #dbproViewPlansBtn,html.dbp-store-app #manageSubBtn,',
    'html.dbp-store-app #dbpEdBuy,html.dbp-store-app #dbpEdFull,html.dbp-store-app .dbp-ed-plan,html.dbp-store-app .dbp-ed-buybtn,',
    'html.dbp-store-app .ap,html.dbp-store-app .dbp-ed-ap,html.dbp-store-app #dbpEdSheet .pr,html.dbp-store-app #dbpEdSheet [data-e=plans],html.dbp-store-app #dbpEdSheet [data-e=buyM],html.dbp-store-app #dbpEdSheet [data-e=buyY],html.dbp-store-app [data-buy],html.dbp-store-app a[href*="buy.stripe.com"],html.dbp-store-app a[href*="billing.stripe.com"]{display:none!important}',
    'html.dbp-store-app #dbpStoreNote{display:block;margin:12px 0;padding:12px 14px;border-radius:12px;background:#F1F5F9;color:#334155;font-size:14px;line-height:1.45;text-align:center}'
  ].join('');
  (document.head||document.documentElement).appendChild(css);
  /* the end-of-trial screen: a plain sentence instead of the plans */
  function note(){
    if(window.__dbpPlayBilling)return; /* P84.27.64: Google Play Billing writes its own sentence */
    var g=document.getElementById('trialGate');if(!g)return;
    var grid=g.querySelector('.plan-grid');if(!grid)return;
    var n=document.getElementById('dbpStoreNote');
    var txt=T('This account does not have an active plan.','Esta conta não tem um plano ativo.','Esta cuenta no tiene un plan activo.');
    if(!n){n=document.createElement('p');n.id='dbpStoreNote';grid.parentNode.insertBefore(n,grid)}
    if(n.textContent!==txt)n.textContent=txt;
  }
  /* any way to Stripe that is still reached is blocked */
  function isPay(u){return /(^|\/\/)(buy|billing|checkout)\.stripe\.com/i.test(String(u||''))}
  var oOpen=window.open;
  window.open=function(u){if(isPay(u))return null;return oOpen.apply(window,arguments)};
  document.addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('a[href]');if(a&&isPay(a.href)){ev.preventDefault();ev.stopPropagation()}},true);
  try{var E=window.DBPRO_EDITION;if(E){E.buy=function(){return false}}}catch(e){}
  function tick(){note();try{var E=window.DBPRO_EDITION;if(E&&!E.__store&&!window.__dbpPlayBilling){E.buy=function(){return false};E.__store=true}}catch(e){}}
  var tm=null;new MutationObserver(function(){if(tm)return;tm=setTimeout(function(){tm=null;tick()},200)}).observe(document.documentElement,{childList:true,subtree:true});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tick);else tick();
})();
