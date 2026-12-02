(function(){
 'use strict';
 const BUILD='P84.20.63';
 const pickerId='ctTeamPicker';
 let applying=false;
 function lang(){return String((typeof window.getLang==='function'&&window.getLang())||localStorage.getItem('dbproLang')||document.documentElement.lang||'pt').toLowerCase()}
 function translatedRole(raw){
   raw=String(raw||'Helper').trim();
   if(!lang().startsWith('pt'))return raw;
   const key=raw.toLowerCase();
   return ({helper:'Helper',ajudante:'Helper','lead carpenter':'Lead carpenter',foreman:'Foreman',subcontractor:'Subcontractor',other:'Other'})[key]||raw;
 }
 function sanitize(){
   if(applying)return;
   const box=document.getElementById(pickerId);if(!box)return;
   applying=true;
   try{
     box.querySelectorAll('label.ct-check').forEach(card=>{
       const input=card.querySelector('input');
       const small=card.querySelector('small');
       if(!small)return;
       let role='';
       try{
         const helpers=JSON.parse(localStorage.getItem('dbproCrewAjudantesV1')||'[]');
         role=helpers.find(h=>String(h.id)===String(input&&input.value))?.role||'';
       }catch(_){ }
       if(!role)role=(small.textContent||'').split(/[•·]/)[0].trim();
       const label=translatedRole(role);if(small.textContent!==label)small.textContent=label;
       small.removeAttribute('data-rate');
       card.querySelectorAll('[data-pay],[data-rate],.ct-pay,.dbpro-rate').forEach(el=>el.remove());
     });
   }finally{applying=false}
 }
 function boot(){
   sanitize();
   const root=document.getElementById(pickerId);
   if(root&&!root.__dbproPrivacyObserver){
     const observer=new MutationObserver(()=>queueMicrotask(sanitize));
     observer.observe(root,{childList:true,subtree:true,characterData:true});
     root.__dbproPrivacyObserver=observer;
   }
   document.querySelectorAll('#appVersionBadge').forEach(b=>b.textContent=BUILD);
 }
 const oldRender=window.ctRender;
 if(typeof oldRender==='function'&&!oldRender.__dbproPrivatePortal){
   const wrapped=function(){const out=oldRender.apply(this,arguments);sanitize();return out};
   wrapped.__dbproPrivatePortal=true;window.ctRender=wrapped;
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
 setTimeout(boot,250);setTimeout(boot,900);
})();
