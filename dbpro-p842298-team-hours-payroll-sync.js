(function(){
'use strict';
if(window.__DBPRO_P842298_TEAM_SYNC__)return;
window.__DBPRO_P842298_TEAM_SYNC__=true;

var HK='dbproCrewHelpersV1';
var EK='dbproCrewEntriesV1';

function load(key){
  try{
    var v=JSON.parse(localStorage.getItem(key)||'[]');
    return Array.isArray(v)?v:[];
  }catch(e){return []}
}
function money(n){
  return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(n)||0);
}
function hoursFor(e){
  if(!e || !e.clockIn || !e.clockOut)return 0;
  var a=String(e.clockIn).split(':').map(Number);
  var b=String(e.clockOut).split(':').map(Number);
  if(a.length<2||b.length<2||!Number.isFinite(a[0])||!Number.isFinite(b[0]))return 0;
  var minutes=(b[0]*60+b[1])-(a[0]*60+a[1]);
  if(minutes<0)minutes+=1440;
  minutes-=Number(e.lunch)||0;
  return Math.max(0,minutes/60);
}
function payFor(e,h){
  if(!h)return 0;
  return h.payType==='daily'
    ? (Number(h.rate)||0)
    : hoursFor(e)*(Number(h.rate)||0);
}
function ymdLocal(d){
  var y=d.getFullYear();
  var m=String(d.getMonth()+1).padStart(2,'0');
  var day=String(d.getDate()).padStart(2,'0');
  return y+'-'+m+'-'+day;
}
function currentWeekRange(){
  var today=new Date();
  today.setHours(12,0,0,0);
  var day=today.getDay();
  var diff=day===0?-6:1-day;
  var monday=new Date(today);
  monday.setDate(today.getDate()+diff);
  var sunday=new Date(monday);
  sunday.setDate(monday.getDate()+6);
  return [ymdLocal(monday),ymdLocal(sunday)];
}
function formatHours(n){
  if(typeof window.dbproFormatHours==='function')return window.dbproFormatHours(Number(n)||0);
  var total=Math.round((Number(n)||0)*60);
  return Math.floor(total/60)+'h '+String(total%60).padStart(2,'0')+'m';
}

function syncDashboard(){
  var helpers=load(HK);
  var entries=load(EK);
  var range=currentWeekRange();

  // Dashboard means CURRENT WEEK, independent from Reports filters.
  var week=entries.filter(function(e){
    var d=String(e&&e.date||'');
    return d && d>=range[0] && d<=range[1] && hoursFor(e)>0;
  });

  var totalHours=0,totalPay=0;
  week.forEach(function(e){
    var h=helpers.find(function(x){return String(x.id)===String(e.helperId)});
    totalHours+=hoursFor(e);
    totalPay+=payFor(e,h);
  });

  var hoursEl=document.getElementById('ctDashHours');
  var payEl=document.getElementById('ctDashPay');
  var jobsEl=document.getElementById('ctDashJobs');
  var workersEl=document.getElementById('ctDashWorkers');

  if(hoursEl)hoursEl.textContent=formatHours(totalHours);
  if(payEl)payEl.textContent=money(totalPay);
  if(jobsEl)jobsEl.textContent=String(new Set(week.map(function(e){return e.project}).filter(Boolean)).size);
  if(workersEl)workersEl.textContent=String(helpers.length);

  // Keep report totals correct when its filters happen to represent this week.
  window.__DBPRO_CURRENT_WEEK_TOTALS__={
    from:range[0],to:range[1],hours:totalHours,payroll:totalPay,entries:week.length
  };
}

function schedule(){
  requestAnimationFrame(syncDashboard);
  setTimeout(syncDashboard,40);
  setTimeout(syncDashboard,180);
  setTimeout(syncDashboard,500);
}

// Wrap the final functions that can change or reveal team data.
function wrap(name,after){
  var fn=window[name];
  if(typeof fn!=='function'||fn.__dbpro2298)return;
  function wrapped(){
    var result=fn.apply(this,arguments);
    try{
      if(result && typeof result.then==='function'){
        result.finally(function(){schedule(); if(after)after.apply(null,arguments)});
      }else{
        schedule();
        if(after)after.apply(null,arguments);
      }
    }catch(e){schedule()}
    return result;
  }
  wrapped.__dbpro2298=true;
  window[name]=wrapped;
}

function install(){
  wrap('ctRender');
  wrap('ctSaveEntry');
  wrap('ctDeleteEntry');
  wrap('ctClearEntry');
  wrap('ctCloseConfirm');
  wrap('ctOpenTab');

  // Some later scripts may replace wrappers after load; re-wrap defensively.
  syncDashboard();
}
function boot(){
  install();
  [100,350,900,1800].forEach(function(ms){
    setTimeout(function(){install();schedule()},ms);
  });

  // Same-tab localStorage writes do not emit a storage event, so observe the
  // confirmation modal and page visibility as additional reliable refresh points.
  var confirm=document.getElementById('ctWorkdayConfirm');
  if(confirm){
    new MutationObserver(schedule).observe(confirm,{attributes:true,attributeFilter:['class']});
  }
  document.addEventListener('visibilitychange',function(){
    if(document.visibilityState==='visible')schedule();
  });
  window.addEventListener('storage',function(e){
    if(e.key===HK||e.key===EK)schedule();
  });
  document.addEventListener('click',function(e){
    if(e.target && e.target.closest && e.target.closest('#ctConfirmFinish,#ctConfirmEdit,#ctSaveDayBtn,[data-tab="team"],[data-tab="reports"]')){
      setTimeout(schedule,0);
    }
  },true);
}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
else boot();

window.DBPRO_SYNC_TEAM_WEEK_TOTALS=syncDashboard;
})();