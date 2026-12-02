(function(){
'use strict';
if(window.__DBPRO_P842310_PAYROLL_SYNC__)return;
window.__DBPRO_P842310_PAYROLL_SYNC__=true;

var HK='dbproCrewHelpersV1';
var EK='dbproCrewEntriesV1';

function load(k){
  try{
    var v=JSON.parse(localStorage.getItem(k)||'[]');
    return Array.isArray(v)?v:[];
  }catch(e){return[]}
}
function minsFor(e){
  if(!e||!e.clockIn||!e.clockOut)return 0;
  var a=String(e.clockIn).split(':').map(Number);
  var b=String(e.clockOut).split(':').map(Number);
  if(a.length<2||b.length<2)return 0;
  var m=(b[0]*60+b[1])-(a[0]*60+a[1]);
  if(m<0)m+=1440;
  m-=Number(e.lunch)||0;
  return Math.max(0,m);
}
function hoursFor(e){return minsFor(e)/60}
function money(n){
  return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(n)||0);
}
function fmtHours(h){
  var m=Math.round((Number(h)||0)*60);
  return m%60 ? Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m' : Math.floor(m/60)+'h';
}
function parseDate(v){
  var s=String(v||'').trim(),m;
  if(!s)return null;
  if((m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/))) return new Date(+m[1],+m[2]-1,+m[3],12);
  if((m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))){
    var A=+m[1],B=+m[2],Y=+m[3];
    if(A>12)return new Date(Y,B-1,A,12);
    return new Date(Y,A-1,B,12);
  }
  var d=new Date(s);
  return isNaN(d)?null:d;
}
function ymd(d){
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function weekRange(){
  var d=new Date();d.setHours(12,0,0,0);
  var diff=d.getDay()===0?-6:1-d.getDay();
  var a=new Date(d);a.setDate(d.getDate()+diff);
  var b=new Date(a);b.setDate(a.getDate()+6);
  return [ymd(a),ymd(b)];
}
function helperFor(id,helpers){
  return helpers.find(function(h){return String(h.id)===String(id)});
}
function payrollForEntry(e,h){
  if(!h)return 0;
  var rate=Number(h.rate)||0;
  if(h.payType==='daily') return rate;
  return hoursFor(e)*rate;
}
function currentWeekRows(entries){
  var r=weekRange();
  return entries.filter(function(e){
    var d=parseDate(e&&e.date);
    if(!d)return false;
    var k=ymd(d);
    return k>=r[0] && k<=r[1] && minsFor(e)>0;
  });
}
function findEmployeeCards(){
  return Array.from(document.querySelectorAll('#ctHelperList [data-helper-id], #ctHelperList .ct-helper'));
}
function helperIdFromCard(card,helpers){
  var direct=card.getAttribute('data-helper-id');
  if(direct)return direct;
  var nameEl=card.querySelector('h3,h4,strong,b,.ct-helper-name');
  var name=String(nameEl&&nameEl.textContent||'').trim().toLowerCase();
  if(!name)return '';
  var h=helpers.find(function(x){return String(x.name||'').trim().toLowerCase()===name});
  return h?h.id:'';
}
function sync(){
  var helpers=load(HK);
  var entries=load(EK);
  var week=currentWeekRows(entries);

  var totalHours=0,totalPay=0;
  week.forEach(function(e){
    var h=helperFor(e.helperId,helpers);
    totalHours+=hoursFor(e);
    totalPay+=payrollForEntry(e,h);
  });

  // Use same weekly rows for top cards.
  var dashH=document.getElementById('ctDashHours');
  var dashP=document.getElementById('ctDashPay');
  if(dashH)dashH.textContent=fmtHours(totalHours);
  if(dashP)dashP.textContent=money(totalPay);

  // Use exactly the same weekly rows, filtered by helperId, for each employee card.
  findEmployeeCards().forEach(function(card){
    var id=helperIdFromCard(card,helpers);
    if(!id)return;

    var mine=week.filter(function(e){return String(e.helperId)===String(id)});
    var h=helperFor(id,helpers);
    var hh=0,pp=0;
    mine.forEach(function(e){
      hh+=hoursFor(e);
      pp+=payrollForEntry(e,h);
    });

    // Existing stat layout
    var stats=card.querySelectorAll('.ct-helper-stat b');
    if(stats[0])stats[0].textContent=fmtHours(hh);
    if(stats[1])stats[1].textContent=money(pp);

    // Fallback selectors for alternate card markup.
    var txts=card.querySelectorAll('[data-stat],[class*="week-hours"],[class*="to-pay"]');
    txts.forEach(function(el){
      var key=(el.getAttribute('data-stat')||el.className||'').toString().toLowerCase();
      if(key.indexOf('week')!==-1 && key.indexOf('hour')!==-1) el.textContent=fmtHours(hh);
      if(key.indexOf('pay')!==-1) el.textContent=money(pp);
    });
  });

  window.__DBPRO_P842310_LAST__={
    weekHours:totalHours,
    weekPayroll:totalPay,
    entries:week.length
  };
}
function schedule(){
  requestAnimationFrame(sync);
  setTimeout(sync,40);
  setTimeout(sync,160);
  setTimeout(sync,500);
}
function wrap(name){
  var old=window[name];
  if(typeof old!=='function'||old.__dbpro2310)return;
  var fn=function(){
    var r=old.apply(this,arguments);
    if(r&&typeof r.then==='function')r.finally(schedule); else schedule();
    return r;
  };
  fn.__dbpro2310=true;
  window[name]=fn;
}
function install(){
  ['ctRender','ctSaveEntry','ctDeleteEntry','ctClearEntry','ctOpenTab','ctCloseConfirm'].forEach(wrap);
  sync();
}
function boot(){
  install();
  [100,350,900,1800,3000].forEach(function(ms){setTimeout(function(){install();schedule()},ms)});
  document.addEventListener('click',function(e){
    if(e.target&&e.target.closest&&e.target.closest('#ctSaveDayBtn,#ctConfirmFinish,[data-tab="team"],#dbproRefreshHours')){
      schedule();
    }
  },true);
  document.addEventListener('visibilitychange',function(){
    if(document.visibilityState==='visible')schedule();
  });
  window.addEventListener('storage',function(e){
    if(e.key===HK||e.key===EK)schedule();
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
else boot();

window.DBPRO_SYNC_TEAM_PAYROLL=sync;
})();