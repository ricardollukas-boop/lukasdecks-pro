(function(){
'use strict';
if(window.__DBPRO_P842313_RECOVERY__)return;
window.__DBPRO_P842313_RECOVERY__=true;

var PRIMARY='dbproCrewHelpersV1';
var LEGACY=['ld_helpers_v12','dbproCrewAjudantesV1'];

function arr(k){
  try{
    var v=JSON.parse(localStorage.getItem(k)||'[]');
    return Array.isArray(v)?v:[];
  }catch(e){return[]}
}
function norm(s){return String(s||'').trim().replace(/\s+/g,' ')}
function normalizeHelper(h,i){
  var name=norm(h.name||h.fullName||h.helperName||h.employeeName);
  if(!name)return null;
  var rate=Number(h.rate!=null?h.rate:(h.hourlyRate!=null?h.hourlyRate:(h.payRate!=null?h.payRate:0)))||0;
  var payType=String(h.payType||h.paymentType||'hourly').toLowerCase();
  if(payType.indexOf('day')!==-1||payType.indexOf('dia')!==-1)payType='daily';
  else payType='hourly';
  return {
    id:h.id!=null?h.id:('recovered-'+Date.now()+'-'+i),
    name:name,
    role:h.role||h.position||'Helper',
    rate:rate,
    payType:payType,
    status:(h.status||'active')==='inactive'?'inactive':'active',
    phone:h.phone||'',
    email:h.email||'',
    schedule:h.schedule||''
  };
}
function recoverIfNeeded(){
  // An existing empty list can mean the user intentionally removed all helpers.
  if(localStorage.getItem(PRIMARY)!==null)return false;
  var primary=arr(PRIMARY);
  if(primary.length)return false;

  for(var k=0;k<LEGACY.length;k++){
    var src=arr(LEGACY[k]);
    if(!src.length)continue;
    var recovered=src.map(normalizeHelper).filter(Boolean);
    if(!recovered.length)continue;

    /* Safe recovery: only populate PRIMARY when it is empty.
       Legacy source remains untouched. */
    try{
      localStorage.setItem(PRIMARY,JSON.stringify(recovered));
      localStorage.setItem('dbproCrewHelpersRecoveredFrom',LEGACY[k]);
      localStorage.setItem('dbproCrewHelpersUpdatedAt',String(Date.now()));
      return true;
    }catch(e){return false}
  }
  return false;
}
function normText(s){return String(s||'').trim().toLowerCase().replace(/\s+/g,' ')}
function fixCrewsTitle(){
  document.querySelectorAll('#crewtimePage details').forEach(function(d){
    var s=d.querySelector('summary');
    if(!s||normText(s.textContent).indexOf('work crews')===-1)return;
    d.querySelectorAll('h1,h2,h3,h4,.section-title').forEach(function(h){
      if(normText(h.textContent)==='employees')h.textContent='Your crews';
    });
  });
}
function boot(){
  var recovered=recoverIfNeeded();
  if(recovered){
    setTimeout(function(){
      try{if(typeof window.ctRender==='function')window.ctRender()}catch(e){}
      try{if(typeof window.DBPRO_TEAM_READONLY_SYNC==='function')window.DBPRO_TEAM_READONLY_SYNC()}catch(e){}
      fixCrewsTitle();
    },80);
  }else{
    setTimeout(function(){
      try{if(typeof window.DBPRO_TEAM_READONLY_SYNC==='function')window.DBPRO_TEAM_READONLY_SYNC()}catch(e){}
      fixCrewsTitle();
    },80);
  }

  new MutationObserver(function(){
    fixCrewsTitle();
  }).observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
else boot();

window.DBPRO_SAFE_RECOVER_EMPLOYEES=recoverIfNeeded;
})();