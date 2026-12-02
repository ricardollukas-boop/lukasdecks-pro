(function(){
'use strict';
if(window.__DBPRO_P842312_TEAM_RESTORE__)return;
window.__DBPRO_P842312_TEAM_RESTORE__=true;

var HK='dbproCrewHelpersV1';
var EK='dbproCrewEntriesV1';

function load(k){
  try{
    var v=JSON.parse(localStorage.getItem(k)||'[]');
    return Array.isArray(v)?v:[];
  }catch(e){return[]}
}
function norm(s){return String(s||'').trim().toLowerCase().replace(/\s+/g,' ')}
function mins(e){
  if(!e||!e.clockIn||!e.clockOut)return 0;
  var a=String(e.clockIn).split(':').map(Number), b=String(e.clockOut).split(':').map(Number);
  if(a.length<2||b.length<2)return 0;
  var m=(b[0]*60+b[1])-(a[0]*60+a[1]);
  if(m<0)m+=1440;
  return Math.max(0,m-(Number(e.lunch)||0));
}
function hours(e){return mins(e)/60}
function money(n){
  try{return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(n)||0)}
  catch(_){return '$'+(Number(n)||0).toFixed(2)}
}
function fmt(h){
  var m=Math.round((Number(h)||0)*60), hh=Math.floor(m/60), mm=m%60;
  return mm?hh+'h '+String(mm).padStart(2,'0')+'m':hh+'h';
}
function parseDate(v){
  var s=String(v||'').trim(),m;
  if(!s)return null;
  if((m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/)))return new Date(+m[1],+m[2]-1,+m[3],12);
  if((m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))){
    var A=+m[1],B=+m[2],Y=+m[3];
    if(A>12)return new Date(Y,B-1,A,12);
    return new Date(Y,A-1,B,12);
  }
  var d=new Date(s);return isNaN(d)?null:d;
}
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function weekRange(){
  var d=new Date();d.setHours(12,0,0,0);
  var diff=d.getDay()===0?-6:1-d.getDay();
  var a=new Date(d);a.setDate(d.getDate()+diff);
  var b=new Date(a);b.setDate(a.getDate()+6);
  return [ymd(a),ymd(b)];
}
function currentWeek(entries){
  var r=weekRange();
  return entries.filter(function(e){
    var d=parseDate(e&&e.date);if(!d)return false;
    var k=ymd(d);
    return k>=r[0]&&k<=r[1]&&mins(e)>0;
  });
}
function pay(e,h){
  if(!h)return 0;
  var rate=Number(h.rate)||0;
  return h.payType==='daily'?rate:hours(e)*rate;
}

/* Never write HK or EK in this version. */
function readHelpers(){
  return load(HK);
}
function helperByEntry(e,helpers){
  var id=String(e&&e.helperId||'');
  var h=helpers.find(function(x){return String(x.id)===id});
  if(h)return h;

  var hint=norm(e&&(
    e.helperName||e.employeeName||e.workerName||e.memberName||
    (e.helper&&e.helper.name)||(e.employee&&e.employee.name)
  ));
  if(hint){
    var matches=helpers.filter(function(x){return norm(x.name||x.fullName||x.employeeName)===hint});
    if(matches.length===1)return matches[0];
  }

  /* Read-only fallback only: if there is exactly one employee, use it for calculation.
     We do NOT change helperId or any stored record. */
  if(helpers.length===1)return helpers[0];
  return null;
}

function updatePayrollOnly(){
  var helpers=readHelpers(), entries=load(EK), week=currentWeek(entries);
  var totalH=0,totalP=0;

  week.forEach(function(e){
    var h=helperByEntry(e,helpers);
    totalH+=hours(e);
    totalP+=pay(e,h);
  });

  var dashH=document.getElementById('ctDashHours');
  var dashP=document.getElementById('ctDashPay');
  var dashW=document.getElementById('ctDashWorkers');

  /* Do not override legacy member count unless helpers really exist. */
  if(dashH)dashH.textContent=fmt(totalH);
  if(dashP)dashP.textContent=money(totalP);
  if(dashW && helpers.length)dashW.textContent=String(helpers.length);

  /* Update only cards already rendered by the original employee renderer. */
  document.querySelectorAll('#ctHelperList .ct-helper,[data-helper-id]').forEach(function(card){
    var id=card.getAttribute('data-helper-id');
    var helper=id?helpers.find(function(h){return String(h.id)===String(id)}):null;

    if(!helper){
      var nameEl=card.querySelector('h3,h4,strong,.ct-helper-name');
      var name=norm(nameEl&&nameEl.textContent);
      helper=helpers.find(function(h){return norm(h.name||h.fullName)===name});
    }
    if(!helper)return;

    var hh=0,pp=0;
    week.forEach(function(e){
      if(helperByEntry(e,helpers)!==helper)return;
      hh+=hours(e);pp+=pay(e,helper);
    });

    var stats=card.querySelectorAll('.ct-helper-stat b');
    if(stats[0])stats[0].textContent=fmt(hh);
    if(stats[1])stats[1].textContent=money(pp);
  });
}

function fixWorkCrewsTitle(){
  document.querySelectorAll('#crewtimePage details').forEach(function(d){
    var s=d.querySelector('summary');
    if(!s||norm(s.textContent).indexOf('work crews')===-1)return;
    d.querySelectorAll('h1,h2,h3,h4,.section-title').forEach(function(h){
      if(norm(h.textContent)==='employees')h.textContent='Your crews';
    });
  });
}

function schedule(){
  requestAnimationFrame(function(){updatePayrollOnly();fixWorkCrewsTitle()});
  setTimeout(function(){updatePayrollOnly();fixWorkCrewsTitle()},80);
  setTimeout(function(){updatePayrollOnly();fixWorkCrewsTitle()},300);
}
function install(){
  /* Let the original renderer restore the employee list. We only run after it. */
  ['ctRender','ctOpenTab','ctSaveEntry','ctDeleteEntry','ctClearEntry','ctCloseConfirm'].forEach(function(name){
    var old=window[name];
    if(typeof old!=='function'||old.__dbpro2312)return;
    var fn=function(){
      var r=old.apply(this,arguments);
      if(r&&typeof r.then==='function')r.finally(schedule);else schedule();
      return r;
    };
    fn.__dbpro2312=true;
    window[name]=fn;
  });
  schedule();
}
function boot(){
  install();
  [100,350,900,1800,3000].forEach(function(ms){setTimeout(install,ms)});
  new MutationObserver(function(m){if(m.some(function(x){return x.addedNodes&&x.addedNodes.length}))schedule()})
    .observe(document.body,{childList:true,subtree:true});
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')schedule()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
else boot();

window.DBPRO_TEAM_READONLY_SYNC=updatePayrollOnly;
})();