(function(){
'use strict';
if(window.__DBPRO_P842299_TEAM_DATE_SYNC__)return;
window.__DBPRO_P842299_TEAM_DATE_SYNC__=true;
var HK='dbproCrewHelpersV1',EK='dbproCrewEntriesV1';

function load(k){try{var v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v:[]}catch(e){return[]}}
function parseDate(v){
 var s=String(v||'').trim();
 if(!s)return null;
 var m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
 if(m)return new Date(+m[1],+m[2]-1,+m[3],12);
 m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
 if(m){
   // The visible DB Pro date input is US MM/DD/YYYY.
   return new Date(+m[3],+m[1]-1,+m[2],12);
 }
 var d=new Date(s);return isNaN(d)?null:d;
}
function localYMD(d){
 return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function normalizeEntryDates(){
 var rows=load(EK),changed=false;
 rows.forEach(function(e){
   var d=parseDate(e.date);
   if(!d)return;
   var iso=localYMD(d);
   if(e.date!==iso){e.date=iso;changed=true}
 });
 if(changed)localStorage.setItem(EK,JSON.stringify(rows));
 return rows;
}
function hours(e){
 if(!e||!e.clockIn||!e.clockOut)return 0;
 var a=String(e.clockIn).split(':').map(Number),b=String(e.clockOut).split(':').map(Number);
 var min=b[0]*60+b[1]-a[0]*60-a[1];if(min<0)min+=1440;
 return Math.max(0,(min-(Number(e.lunch)||0))/60);
}
function money(n){return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(n)||0)}
function pay(e,h){return h&&h.payType==='daily'?(Number(h.rate)||0):hours(e)*(Number(h&&h.rate)||0)}
function fmtHours(n){
 var mins=Math.round((Number(n)||0)*60);
 return mins%60?Math.floor(mins/60)+'h '+String(mins%60).padStart(2,'0')+'m':Math.floor(mins/60)+'h';
}
function week(){
 var d=new Date();d.setHours(12,0,0,0);
 var diff=d.getDay()===0?-6:1-d.getDay(),a=new Date(d);a.setDate(d.getDate()+diff);
 var b=new Date(a);b.setDate(a.getDate()+6);return [localYMD(a),localYMD(b)];
}
function refresh(){
 var hs=load(HK),es=normalizeEntryDates(),r=week(),rows=es.filter(function(e){return e.date>=r[0]&&e.date<=r[1]});
 var hh=0,pp=0;rows.forEach(function(e){var h=hs.find(function(x){return String(x.id)===String(e.helperId)});hh+=hours(e);pp+=pay(e,h)});
 var H=document.getElementById('ctDashHours'),P=document.getElementById('ctDashPay'),J=document.getElementById('ctDashJobs');
 if(H)H.textContent=fmtHours(hh);if(P)P.textContent=money(pp);if(J)J.textContent=String(new Set(rows.map(function(e){return e.project}).filter(Boolean)).size);

 // Update the already-rendered employee cards too; don't wait for another legacy render.
 document.querySelectorAll('#ctHelperList [data-helper-id]').forEach(function(card){
   var id=card.getAttribute('data-helper-id'),h=hs.find(function(x){return String(x.id)===String(id)});
   var mine=rows.filter(function(e){return String(e.helperId)===String(id)}),mh=0,mp=0;
   mine.forEach(function(e){mh+=hours(e);mp+=pay(e,h)});
   var vals=card.querySelectorAll('.ct-helper-stat b');
   if(vals[0])vals[0].textContent=fmtHours(mh);
   if(vals[1])vals[1].textContent=money(mp);
 });
}
function afterSave(){
 // Base save may write MM/DD/YYYY. Normalize after it has committed to storage.
 setTimeout(refresh,0);setTimeout(refresh,60);setTimeout(refresh,250);
}
function install(){
 ['ctSaveEntry','ctCloseConfirm','ctOpenTab','ctRender'].forEach(function(name){
   var old=window[name];if(typeof old!=='function'||old.__dbpro2299)return;
   var fn=function(){var r=old.apply(this,arguments);afterSave();return r};fn.__dbpro2299=true;window[name]=fn;
 });
}
function boot(){
 install();refresh();
 [100,400,1000,2000].forEach(function(ms){setTimeout(function(){install();refresh()},ms)});
 document.addEventListener('click',function(e){
   if(e.target&&e.target.closest&&e.target.closest('#ctSaveDayBtn,#ctConfirmFinish,[data-tab="team"]'))afterSave();
 },true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
window.DBPRO_TEAM_FORCE_REFRESH=refresh;
})();