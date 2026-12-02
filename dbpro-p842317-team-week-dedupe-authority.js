(function(){
'use strict';
if(window.__DBPRO_P842317_TEAM_WEEK_DEDUPE_AUTHORITY__)return;
window.__DBPRO_P842317_TEAM_WEEK_DEDUPE_AUTHORITY__=true;
var HK='dbproCrewHelpersV1', EK='dbproCrewEntriesV1';
function load(k){try{var v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v:[]}catch(_){return[]}}
function norm(v){return String(v==null?'':v).trim().toLowerCase().replace(/\s+/g,' ')}
function validTime(v){return /^\d{1,2}:\d{2}$/.test(String(v||''))}
function mins(e){if(!e||!validTime(e.clockIn)||!validTime(e.clockOut))return 0;var a=String(e.clockIn).split(':').map(Number),b=String(e.clockOut).split(':').map(Number);if(a[0]>23||b[0]>23||a[1]>59||b[1]>59)return 0;var m=(b[0]*60+b[1])-(a[0]*60+a[1]);if(m<0)m+=1440;return Math.max(0,m-(Number(e.lunch)||0))}
function parseDate(v){var s=String(v||'').trim(),m;if(!s)return null;if((m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/)))return new Date(+m[1],+m[2]-1,+m[3],12);if((m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))){var A=+m[1],B=+m[2],Y=+m[3];return A>12?new Date(Y,B-1,A,12):new Date(Y,A-1,B,12)}var d=new Date(s);if(isNaN(d))return null;d.setHours(12,0,0,0);return d}
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function rolling7(v){var d=parseDate(v);if(!d)return false;var n=new Date();n.setHours(23,59,59,999);var f=new Date(n);f.setDate(f.getDate()-6);f.setHours(0,0,0,0);return d>=f&&d<=n}
function fmt(m){m=Math.max(0,Math.round(Number(m)||0));var h=Math.floor(m/60),r=m%60;return r?h+'h '+String(r).padStart(2,'0')+'m':h+'h'}
function money(n){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(n)||0)}catch(_){return '$'+(Number(n)||0).toFixed(2)}}
function helperFor(e,hs){var id=String(e&&e.helperId||''),h=hs.find(function(x){return String(x&&x.id)===id});if(h)return h;var hint=norm(e&&(e.helperName||e.employeeName||e.workerName||e.memberName));if(hint){var hits=hs.filter(function(x){return norm(x&&x.name)===hint});if(hits.length===1)return hits[0]}return hs.length===1?hs[0]:null}
/* Cloud/live sync can occasionally leave two copies of the same workday with different record IDs.
   This is a READ-ONLY logical dedupe: stored history is never deleted or rewritten. */
function sig(e,h){var d=parseDate(e&&e.date);return [h?String(h.id):norm(e&&e.helperId),d?ymd(d):norm(e&&e.date),norm(e&&e.project),norm(e&&e.clockIn),norm(e&&e.clockOut),String(Number(e&&e.lunch)||0),norm(e&&e.notes)].join('|')}
function snap(){var hs=load(HK),raw=load(EK),seen=new Set(),rows=[];raw.forEach(function(e){if(mins(e)<=0||!rolling7(e&&e.date))return;var h=helperFor(e,hs);if(!h)return;var k=sig(e,h);if(seen.has(k))return;seen.add(k);rows.push({e:e,h:h})});var total=rows.reduce(function(n,x){return n+mins(x.e)},0),pay=0;hs.forEach(function(h){var mine=rows.filter(function(x){return x.h===h}).map(function(x){return x.e}),rate=Number(h.rate)||0;if(String(h.payType||'hourly').toLowerCase()==='daily'){var days=new Set(mine.map(function(e){var d=parseDate(e.date);return d?ymd(d):String(e.date||'')}));pay+=days.size*rate}else mine.forEach(function(e){pay+=(mins(e)/60)*rate})});var jobs=new Set(rows.map(function(x){return norm(x.e.project)}).filter(Boolean));return {hs:hs,rows:rows,total:total,pay:pay,jobs:jobs}}
function memberTotals(s,h){var mine=s.rows.filter(function(x){return x.h===h}),m=mine.reduce(function(n,x){return n+mins(x.e)},0),rate=Number(h.rate)||0,p=0;if(String(h.payType||'hourly').toLowerCase()==='daily'){var ds=new Set(mine.map(function(x){var d=parseDate(x.e.date);return d?ymd(d):String(x.e.date||'')}));p=ds.size*rate}else mine.forEach(function(x){p+=(mins(x.e)/60)*rate});return [m,p]}
function render(){var s=snap(),H=document.getElementById('ctDashHours'),P=document.getElementById('ctDashPay'),J=document.getElementById('ctDashJobs'),W=document.getElementById('ctDashWorkers');if(H)H.textContent=fmt(s.total);if(P)P.textContent=money(s.pay);if(J)J.textContent=String(s.jobs.size);if(W)W.textContent=String(s.hs.length);
 var note=document.getElementById('ctHoursAuthorityNote');if(note){note.textContent=s.total?'Last 7 days: '+fmt(s.total)+' saved.':'';note.style.display=s.total?'block':'none'}
 document.querySelectorAll('#ctHelperList .ct-helper').forEach(function(card){var name=norm((card.querySelector('.ct-helper-main b,.ct-helper-name,h3,h4,strong')||{}).textContent),h=s.hs.find(function(x){return norm(x.name)===name});if(!h)return;card.setAttribute('data-helper-id',h.id);var t=memberTotals(s,h),vals=card.querySelectorAll('.ct-helper-stat b');if(vals[0])vals[0].textContent=fmt(t[0]);if(vals[1])vals[1].textContent=money(t[1])});
 window.__DBPRO_CURRENT_WEEK_TOTALS__={hours:s.total/60,payroll:s.pay,entries:s.rows.length,mode:'rolling-7-days-deduped',authority:'P84.23.17'};
}
var timer=0;function schedule(){clearTimeout(timer);timer=setTimeout(render,20)}
function wrap(n){var old=window[n];if(typeof old!=='function'||old.__dbpro2317)return;var f=function(){var r=old.apply(this,arguments);if(r&&typeof r.then==='function')r.finally(schedule);else schedule();return r};f.__dbpro2317=true;window[n]=f}
function install(){['ctRender','ctSaveEntry','ctDeleteEntry','ctClearEntry','ctOpenTab','ctCloseConfirm','ctSaveHelper'].forEach(wrap);schedule()}
function boot(){install();[100,400,1000,2200,4200].forEach(function(ms){setTimeout(install,ms)});var list=document.getElementById('ctHelperList');if(list)new MutationObserver(schedule).observe(list,{childList:true});document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('#ctSaveDayBtn,#ctConfirmFinish,#ctConfirmEdit,[data-tab="team"],#ctHelperList,#ctSaveHelperBtn'))schedule()},true);window.addEventListener('storage',function(e){if(e.key===HK||e.key===EK)schedule()});document.addEventListener('visibilitychange',function(){if(!document.hidden)schedule()});window.addEventListener('pageshow',schedule);setInterval(function(){if(!document.hidden&&document.getElementById('crewtimePage'))render()},1200)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
window.DBPRO_REFRESH_TEAM_HOURS=render;window.DBPRO_SYNC_TEAM_WEEK_TOTALS=render;window.DBPRO_SYNC_TEAM_PAYROLL=render;
})();
