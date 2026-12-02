(function(){
'use strict';
if(window.__DBPRO_P842316_TEAM_WEEK_SINGLE_AUTHORITY__)return;
window.__DBPRO_P842316_TEAM_WEEK_SINGLE_AUTHORITY__=true;

var HK='dbproCrewHelpersV1';
var EK='dbproCrewEntriesV1';

function load(key){
  try{var v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v:[]}
  catch(_){return[]}
}
function validTime(v){return /^\d{1,2}:\d{2}$/.test(String(v||''))}
function minutesFor(e){
  if(!e||!validTime(e.clockIn)||!validTime(e.clockOut))return 0;
  var a=String(e.clockIn).split(':').map(Number),b=String(e.clockOut).split(':').map(Number);
  if(a[0]>23||b[0]>23||a[1]>59||b[1]>59)return 0;
  var m=(b[0]*60+b[1])-(a[0]*60+a[1]);
  if(m<0)m+=1440;
  return Math.max(0,m-(Number(e.lunch)||0));
}
function parseDate(v){
  var s=String(v||'').trim(),m;
  if(!s)return null;
  if((m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/)))return new Date(+m[1],+m[2]-1,+m[3],12,0,0,0);
  if((m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))){
    var A=+m[1],B=+m[2],Y=+m[3];
    return A>12?new Date(Y,B-1,A,12,0,0,0):new Date(Y,A-1,B,12,0,0,0);
  }
  var d=new Date(s);if(isNaN(d))return null;d.setHours(12,0,0,0);return d;
}
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function inRolling7(v){
  var d=parseDate(v);if(!d)return false;
  var now=new Date();now.setHours(23,59,59,999);
  var from=new Date(now);from.setDate(from.getDate()-6);from.setHours(0,0,0,0);
  return d>=from&&d<=now;
}
function fmtMinutes(m){
  m=Math.max(0,Math.round(Number(m)||0));
  var h=Math.floor(m/60),r=m%60;
  return r?h+'h '+String(r).padStart(2,'0')+'m':h+'h';
}
function money(n){
  try{return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(n)||0)}
  catch(_){return '$'+(Number(n)||0).toFixed(2)}
}
function payForRows(rows,helper){
  if(!helper)return 0;
  var rate=Number(helper.rate)||0;
  if(String(helper.payType||'hourly').toLowerCase()==='daily'){
    var dates=new Set(rows.map(function(e){var d=parseDate(e.date);return d?ymd(d):String(e.date||'')}).filter(Boolean));
    return dates.size*rate;
  }
  return rows.reduce(function(sum,e){return sum+(minutesFor(e)/60)*rate},0);
}
function helperForEntry(e,helpers){
  var id=String(e&&e.helperId||'');
  var exact=helpers.find(function(h){return String(h&&h.id)===id});
  if(exact)return exact;
  // Read-only compatibility for old records that predate stable helper IDs.
  if(helpers.length===1)return helpers[0];
  var hinted=String(e&&(e.helperName||e.employeeName||e.workerName||e.memberName)||'').trim().toLowerCase();
  if(hinted){
    var hits=helpers.filter(function(h){return String(h&&h.name||'').trim().toLowerCase()===hinted});
    if(hits.length===1)return hits[0];
  }
  return null;
}
function snapshot(){
  var helpers=load(HK);
  var raw=load(EK);
  var rows=raw.filter(function(e){return minutesFor(e)>0&&inRolling7(e&&e.date)}).map(function(e){
    return {entry:e,helper:helperForEntry(e,helpers)};
  }).filter(function(x){return !!x.helper});

  var totalMinutes=rows.reduce(function(n,x){return n+minutesFor(x.entry)},0);
  var totalPayroll=0;
  helpers.forEach(function(h){
    var mine=rows.filter(function(x){return x.helper===h}).map(function(x){return x.entry});
    totalPayroll+=payForRows(mine,h);
  });
  var jobs=new Set(rows.map(function(x){return String(x.entry.project||'').trim()}).filter(Boolean));
  return {helpers:helpers,rows:rows,totalMinutes:totalMinutes,totalPayroll:totalPayroll,jobs:jobs};
}
function render(){
  var s=snapshot();
  var H=document.getElementById('ctDashHours'),P=document.getElementById('ctDashPay'),J=document.getElementById('ctDashJobs'),M=document.getElementById('ctDashWorkers');
  if(H)H.textContent=fmtMinutes(s.totalMinutes);
  if(P)P.textContent=money(s.totalPayroll);
  if(J)J.textContent=String(s.jobs.size);
  if(M)M.textContent=String(s.helpers.length);

  var note=document.getElementById('ctHoursAuthorityNote');
  if(!note){
    var host=document.querySelector('#crewtimePage .ct-dashboard');
    if(host){note=document.createElement('div');note.id='ctHoursAuthorityNote';note.style.cssText='grid-column:1/-1;margin:0 2px;color:#64748b;font-size:12px;font-weight:700;line-height:1.35'}
    if(host&&note)host.insertAdjacentElement('afterend',note);
  }
  if(note){
    note.textContent=s.totalMinutes?'Last 7 days: '+fmtMinutes(s.totalMinutes)+' saved.':'';
    note.style.display=s.totalMinutes?'block':'none';
  }

  document.querySelectorAll('#ctHelperList [data-helper-id],#ctHelperList .ct-helper').forEach(function(card){
    var id=String(card.getAttribute('data-helper-id')||'');
    var helper=id?s.helpers.find(function(h){return String(h.id)===id}):null;
    if(!helper){
      var nameEl=card.querySelector('.ct-helper-name,.ct-helper-main b,h3,h4,strong');
      var name=String(nameEl&&nameEl.textContent||'').trim().toLowerCase();
      helper=s.helpers.find(function(h){return String(h.name||'').trim().toLowerCase()===name});
    }
    if(!helper)return;
    var mine=s.rows.filter(function(x){return x.helper===helper}).map(function(x){return x.entry});
    var mm=mine.reduce(function(n,e){return n+minutesFor(e)},0);
    var pp=payForRows(mine,helper);
    var vals=card.querySelectorAll('.ct-helper-stat b');
    if(vals[0])vals[0].textContent=fmtMinutes(mm);
    if(vals[1])vals[1].textContent=money(pp);
  });

  window.__DBPRO_CURRENT_WEEK_TOTALS__={hours:s.totalMinutes/60,payroll:s.totalPayroll,entries:s.rows.length,mode:'rolling-7-days',authority:'P84.23.16'};
}
function schedule(){
  requestAnimationFrame(render);
  setTimeout(render,40);
  setTimeout(render,180);
}
function wrap(name){
  var old=window[name];
  if(typeof old!=='function'||old.__dbpro2316)return;
  var fn=function(){
    var r=old.apply(this,arguments);
    if(r&&typeof r.then==='function')r.finally(schedule);else schedule();
    return r;
  };
  fn.__dbpro2316=true;
  window[name]=fn;
}
function install(){
  ['ctRender','ctSaveEntry','ctDeleteEntry','ctClearEntry','ctOpenTab','ctCloseConfirm','ctSaveHelper'].forEach(wrap);
  schedule();
}
function boot(){
  install();
  [120,450,1200,2600].forEach(function(ms){setTimeout(install,ms)});
  document.addEventListener('click',function(e){
    if(e.target&&e.target.closest&&e.target.closest('#ctSaveDayBtn,#ctConfirmFinish,#ctConfirmEdit,[data-tab="team"],#ctHelperList,#ctSaveHelperBtn'))schedule();
  },true);
  window.addEventListener('storage',function(e){if(e.key===HK||e.key===EK)schedule()});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)schedule()});
  window.addEventListener('pageshow',schedule);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
window.DBPRO_REFRESH_TEAM_HOURS=render;
window.DBPRO_SYNC_TEAM_WEEK_TOTALS=render;
window.DBPRO_SYNC_TEAM_PAYROLL=render;
})();
