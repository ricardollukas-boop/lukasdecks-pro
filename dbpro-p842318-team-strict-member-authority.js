(function(){
'use strict';
if(window.__DBPRO_P842318_TEAM_STRICT_MEMBER_AUTHORITY__)return;
window.__DBPRO_P842318_TEAM_STRICT_MEMBER_AUTHORITY__=true;

var HK='dbproCrewHelpersV1', EK='dbproCrewEntriesV1';
function load(k){try{var v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v:[]}catch(_){return[]}}
function norm(v){return String(v==null?'':v).trim().toLowerCase().replace(/\s+/g,' ')}
function putText(el,value){if(el&&el.textContent!==String(value))el.textContent=String(value)}
function validTime(v){return /^\d{1,2}:\d{2}$/.test(String(v||''))}
function mins(e){
  if(!e||!validTime(e.clockIn)||!validTime(e.clockOut))return 0;
  var a=String(e.clockIn).split(':').map(Number), b=String(e.clockOut).split(':').map(Number);
  if(a[0]>23||b[0]>23||a[1]>59||b[1]>59)return 0;
  var m=(b[0]*60+b[1])-(a[0]*60+a[1]); if(m<0)m+=1440;
  var lunch=Number(e.lunch||0);if(!Number.isFinite(lunch)||lunch<0)return 0;
  return Math.max(0,m-lunch);
}
function parseDate(v){
  var s=String(v||'').trim(),m;if(!s)return null;
  if((m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/))){var iso=new Date(+m[1],+m[2]-1,+m[3],12);return iso.getFullYear()===+m[1]&&iso.getMonth()===+m[2]-1&&iso.getDate()===+m[3]?iso:null;}
  if((m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))){var A=+m[1],B=+m[2],Y=+m[3],month=A>12?B:A,day=A>12?A:B,local=new Date(Y,month-1,day,12);return local.getFullYear()===Y&&local.getMonth()===month-1&&local.getDate()===day?local:null}
  var d=new Date(s);if(isNaN(d))return null;d.setHours(12,0,0,0);return d;
}
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function rolling7(v){var d=parseDate(v);if(!d)return false;var n=new Date();n.setHours(23,59,59,999);var f=new Date(n);f.setDate(f.getDate()-6);f.setHours(0,0,0,0);return d>=f&&d<=n}
function fmt(m){m=Math.max(0,Math.round(Number(m)||0));var h=Math.floor(m/60),r=m%60;return r?h+'h '+String(r).padStart(2,'0')+'m':h+'h'}
function money(n){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(n)||0)}catch(_){return '$'+(Number(n)||0).toFixed(2)}}

/* Strict ownership rule:
   1) A record with helperId belongs ONLY to the currently registered helper with that exact id.
   2) Legacy records without helperId may be read only when their stored employee name uniquely matches a current helper.
   3) A stale/unknown helperId is never reassigned just because only one employee exists.
   This prevents hours from a deleted/old employee being charged to a newly created employee. */
function ownerFor(e,helpers){
  var id=String(e&&e.helperId||'').trim();
  if(id)return helpers.find(function(h){return String(h&&h.id||'')===id})||null;
  var hint=norm(e&&(e.helperName||e.employeeName||e.workerName||e.memberName));
  if(!hint)return null;
  var hits=helpers.filter(function(h){return norm(h&&h.name)===hint});
  return hits.length===1?hits[0]:null;
}
function sig(e,h){
  var d=parseDate(e&&e.date);
  return [String(h&&h.id||''),d?ymd(d):norm(e&&e.date),norm(e&&e.project),norm(e&&e.clockIn),norm(e&&e.clockOut),String(Number(e&&e.lunch)||0),norm(e&&e.notes)].join('|');
}
function snapshot(){
  var helpers=load(HK), raw=load(EK), seen=new Set(), rows=[];
  raw.forEach(function(e){
    if(mins(e)<=0||!rolling7(e&&e.date))return;
    var h=ownerFor(e,helpers); if(!h)return;
    var k=sig(e,h); if(seen.has(k))return; seen.add(k);
    rows.push({e:e,h:h});
  });
  var total=rows.reduce(function(n,x){return n+mins(x.e)},0),pay=0;
  helpers.forEach(function(h){
    var mine=rows.filter(function(x){return String(x.h.id)===String(h.id)}).map(function(x){return x.e});
    var rate=Number(h.rate)||0;
    if(String(h.payType||'hourly').toLowerCase()==='daily'){
      var days=new Set(mine.map(function(e){var d=parseDate(e.date);return d?ymd(d):String(e.date||'')}).filter(Boolean));
      pay+=days.size*rate;
    }else mine.forEach(function(e){pay+=(mins(e)/60)*rate});
  });
  var jobs=new Set(rows.map(function(x){return norm(x.e.project)}).filter(Boolean));
  return {helpers:helpers,rows:rows,total:total,pay:pay,jobs:jobs};
}
function memberTotals(s,h){
  var mine=s.rows.filter(function(x){return String(x.h.id)===String(h.id)}),m=mine.reduce(function(n,x){return n+mins(x.e)},0),rate=Number(h.rate)||0,p=0;
  if(String(h.payType||'hourly').toLowerCase()==='daily'){
    var ds=new Set(mine.map(function(x){var d=parseDate(x.e.date);return d?ymd(d):String(x.e.date||'')}).filter(Boolean));p=ds.size*rate;
  }else mine.forEach(function(x){p+=(mins(x.e)/60)*rate});
  return [m,p];
}
function helperFromCard(card,helpers){
  var id=String(card.getAttribute('data-helper-id')||'').trim();
  if(id){var exact=helpers.find(function(h){return String(h&&h.id||'')===id});if(exact)return exact;}
  var nameNode=card.querySelector('.ct-helper-main b,.ct-helper-name,h3,h4,strong');
  var name=norm(nameNode&&nameNode.textContent);if(!name)return null;
  var hits=helpers.filter(function(h){return norm(h&&h.name)===name});return hits.length===1?hits[0]:null;
}
function render(){
  var s=snapshot();
  var H=document.getElementById('ctDashHours'),P=document.getElementById('ctDashPay'),J=document.getElementById('ctDashJobs'),W=document.getElementById('ctDashWorkers');
  putText(H,fmt(s.total));putText(P,money(s.pay));putText(J,s.jobs.size);putText(W,s.helpers.length);
  var note=document.getElementById('ctHoursAuthorityNote');
  if(note){putText(note,s.total?'Last 7 days: '+fmt(s.total)+' saved.':'');var display=s.total?'block':'none';if(note.style.display!==display)note.style.display=display}
  document.querySelectorAll('#ctHelperList .ct-helper,#ctHelperList [data-helper-id]').forEach(function(card){
    var h=helperFromCard(card,s.helpers);if(!h)return;
    if(card.getAttribute('data-helper-id')!==String(h.id))card.setAttribute('data-helper-id',h.id);
    var t=memberTotals(s,h),vals=card.querySelectorAll('.ct-helper-stat b');
    putText(vals[0],fmt(t[0]));putText(vals[1],money(t[1]));
  });
  window.__DBPRO_CURRENT_WEEK_TOTALS__={hours:s.total/60,payroll:s.pay,entries:s.rows.length,mode:'rolling-7-days-strict-member',authority:'P84.23.18'};
}
var timer=0;function schedule(){clearTimeout(timer);timer=setTimeout(render,25)}
function wrap(n){var old=window[n];if(typeof old!=='function'||old.__dbpro2318)return;var f=function(){var r=old.apply(this,arguments);if(r&&typeof r.then==='function')r.then(schedule,schedule);else schedule();return r};f.__dbpro2318=true;window[n]=f}
function install(){['ctRender','ctSaveEntry','ctDeleteEntry','ctClearEntry','ctOpenTab','ctCloseConfirm','ctSaveHelper','ctDeleteHelper'].forEach(wrap);schedule()}
function boot(){
  install();[100,400,1000,2200,4200].forEach(function(ms){setTimeout(install,ms)});
  var list=document.getElementById('ctHelperList');if(list)new MutationObserver(schedule).observe(list,{childList:true,subtree:true});
  document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('#ctSaveDayBtn,#ctConfirmFinish,#ctConfirmEdit,[data-tab="team"],#ctHelperList,#ctSaveHelperBtn'))schedule()},true);
  window.addEventListener('storage',function(e){if(e.key===HK||e.key===EK)schedule()});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)schedule()});window.addEventListener('pageshow',schedule);
  setInterval(function(){if(!document.hidden&&document.getElementById('crewtimePage'))render()},1200);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
window.DBPRO_REFRESH_TEAM_HOURS=render;window.DBPRO_SYNC_TEAM_WEEK_TOTALS=render;window.DBPRO_SYNC_TEAM_PAYROLL=render;
})();
