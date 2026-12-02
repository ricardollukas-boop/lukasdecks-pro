(function(){
'use strict';
if(window.__DBPRO_P842315_TEAM_WEEK_LIVE_SYNC__)return;
window.__DBPRO_P842315_TEAM_WEEK_LIVE_SYNC__=true;
var HK='dbproCrewHelpersV1',EK='dbproCrewEntriesV1';
function load(k){try{var v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v:[]}catch(e){return[]}}
function mins(e){if(!e||!e.clockIn||!e.clockOut)return 0;var a=String(e.clockIn).split(':').map(Number),b=String(e.clockOut).split(':').map(Number);var m=(b[0]*60+b[1])-(a[0]*60+a[1]);if(m<0)m+=1440;return Math.max(0,m-(Number(e.lunch)||0))}
function dateOf(v){var s=String(v||'').trim(),m;if((m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/)))return new Date(+m[1],+m[2]-1,+m[3],12);if((m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)))return new Date(+m[3],+m[1]-1,+m[2],12);var d=new Date(s);return isNaN(d)?null:d}
function rolling7(d){if(!d)return false;var now=new Date();now.setHours(23,59,59,999);var from=new Date(now);from.setDate(from.getDate()-6);from.setHours(0,0,0,0);return d>=from&&d<=now}
function fmt(m){m=Math.max(0,Math.round(m||0));var h=Math.floor(m/60),r=m%60;return r?h+'h '+String(r).padStart(2,'0')+'m':h+'h'}
function money(n){return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(n)||0)}
function render(){
 var hs=load(HK),ids=new Set(hs.map(function(h){return String(h.id)}));
 var rows=load(EK).filter(function(e){return ids.has(String(e&&e.helperId))&&mins(e)>0&&rolling7(dateOf(e&&e.date))});
 var tm=0,tp=0,jobs=new Set();
 rows.forEach(function(e){var mm=mins(e),h=hs.find(function(x){return String(x.id)===String(e.helperId)});tm+=mm;if(h)tp+=h.payType==='daily'?(Number(h.rate)||0):(mm/60)*(Number(h.rate)||0);if(e.project)jobs.add(e.project)});
 var H=document.getElementById('ctDashHours'),P=document.getElementById('ctDashPay'),J=document.getElementById('ctDashJobs'),M=document.getElementById('ctDashWorkers');
 if(H)H.textContent=fmt(tm);if(P)P.textContent=money(tp);if(J)J.textContent=String(jobs.size);if(M)M.textContent=String(hs.length);
 document.querySelectorAll('#ctHelperList [data-helper-id]').forEach(function(card){var id=card.getAttribute('data-helper-id'),h=hs.find(function(x){return String(x.id)===String(id)}),mine=rows.filter(function(e){return String(e.helperId)===String(id)}),mm=0,pp=0;mine.forEach(function(e){var x=mins(e);mm+=x;if(h)pp+=h.payType==='daily'?(Number(h.rate)||0):(x/60)*(Number(h.rate)||0)});var vals=card.querySelectorAll('.ct-helper-stat b');if(vals[0])vals[0].textContent=fmt(mm);if(vals[1])vals[1].textContent=money(pp)});
 var note=document.getElementById('ctHoursAuthorityNote');if(note){note.textContent=tm?'Last 7 days: '+fmt(tm)+' saved.':'';note.style.display=tm?'block':'none'}
 window.__DBPRO_CURRENT_WEEK_TOTALS__={hours:tm/60,payroll:tp,entries:rows.length,mode:'rolling-7-days'};
}
function schedule(){requestAnimationFrame(render);[20,100,350,900].forEach(function(x){setTimeout(render,x)})}
function boot(){schedule();document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('#ctSaveDayBtn,#ctConfirmFinish,[data-tab="team"],#ctHelperList'))schedule()},true);window.addEventListener('storage',schedule);document.addEventListener('visibilitychange',function(){if(!document.hidden)schedule()});new MutationObserver(schedule).observe(document.getElementById('crewtimePage')||document.body,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
window.DBPRO_REFRESH_TEAM_HOURS=render;
})();
