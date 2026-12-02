(function(){
'use strict';
if(window.__DBPRO_P842314_TEAM_WEEK_VALID_MEMBER_AUTHORITY__)return;
window.__DBPRO_P842314_TEAM_WEEK_VALID_MEMBER_AUTHORITY__=true;
var HK='dbproCrewHelpersV1', EK='dbproCrewEntriesV1';
function load(k){try{var v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v:[]}catch(e){return[]}}
function mins(e){
 if(!e||!e.clockIn||!e.clockOut)return 0;
 var a=String(e.clockIn).split(':').map(Number),b=String(e.clockOut).split(':').map(Number);
 if(a.length<2||b.length<2||!isFinite(a[0])||!isFinite(a[1])||!isFinite(b[0])||!isFinite(b[1]))return 0;
 var m=(b[0]*60+b[1])-(a[0]*60+a[1]);if(m<0)m+=1440;m-=Number(e.lunch)||0;return Math.max(0,m);
}
function parseDate(v){var s=String(v||'').trim(),m;if(!s)return null;
 if((m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/)))return new Date(+m[1],+m[2]-1,+m[3],12);
 if((m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))){var A=+m[1],B=+m[2],Y=+m[3];return A>12?new Date(Y,B-1,A,12):new Date(Y,A-1,B,12)}
 var d=new Date(s);return isNaN(d)?null:d;
}
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function range(){var d=new Date();d.setHours(12,0,0,0);var x=d.getDay()===0?-6:1-d.getDay(),a=new Date(d);a.setDate(d.getDate()+x);var b=new Date(a);b.setDate(a.getDate()+6);return[ymd(a),ymd(b)]}
function fmt(m){m=Math.max(0,Math.round(Number(m)||0));var h=Math.floor(m/60),r=m%60;return r?h+'h '+String(r).padStart(2,'0')+'m':h+'h'}
function money(n){return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(n)||0)}
function render(){
 var helpers=load(HK),ids=new Set(helpers.map(function(h){return String(h&&h.id)})),r=range();
 /* Critical rule: dashboard hours belong to current, existing team members only.
    Orphaned/legacy/test entries must never populate Team Manager totals. */
 var week=load(EK).filter(function(e){var d=parseDate(e&&e.date),id=String(e&&e.helperId);if(!d||!ids.has(id)||mins(e)<=0)return false;var k=ymd(d);return k>=r[0]&&k<=r[1]});
 var totalMins=0,totalPay=0,jobs=new Set();
 week.forEach(function(e){var mm=mins(e),h=helpers.find(function(x){return String(x.id)===String(e.helperId)});totalMins+=mm;if(h){var rate=Number(h.rate)||0;totalPay+=h.payType==='daily'?rate:(mm/60)*rate}if(e.project)jobs.add(e.project)});
 var H=document.getElementById('ctDashHours'),P=document.getElementById('ctDashPay'),J=document.getElementById('ctDashJobs'),M=document.getElementById('ctDashWorkers');
 if(H)H.textContent=fmt(totalMins);if(P)P.textContent=money(totalPay);if(J)J.textContent=String(jobs.size);if(M)M.textContent=String(helpers.length);
 var note=document.getElementById('ctHoursAuthorityNote');if(note){if(totalMins){note.textContent='Current week: '+fmt(totalMins)+' saved.';note.style.display='block'}else note.style.display='none'}
 window.__DBPRO_CURRENT_WEEK_TOTALS__={from:r[0],to:r[1],hours:totalMins/60,payroll:totalPay,entries:week.length,validMembers:helpers.length};
}
function schedule(){requestAnimationFrame(render);[30,120,400,900].forEach(function(ms){setTimeout(render,ms)})}
function boot(){schedule();document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('#crewtimePage,#ctSaveDayBtn,#ctConfirmFinish,[data-tab="team"],[data-tab="reports"]'))schedule()},true);window.addEventListener('storage',function(e){if(e.key===HK||e.key===EK)schedule()});document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')schedule()});new MutationObserver(schedule).observe(document.getElementById('crewtimePage')||document.body,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
window.DBPRO_REFRESH_TEAM_HOURS=render;
})();
