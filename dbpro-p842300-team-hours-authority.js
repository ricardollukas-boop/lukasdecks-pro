(function(){
'use strict';
if(window.__DBPRO_P842300_TEAM_HOURS_AUTHORITY__)return;
window.__DBPRO_P842300_TEAM_HOURS_AUTHORITY__=true;

var HK='dbproCrewHelpersV1';
var EK='dbproCrewEntriesV1';

function load(k){
  try{
    var v=JSON.parse(localStorage.getItem(k)||'[]');
    return Array.isArray(v)?v:[];
  }catch(e){return[]}
}
function hours(e){
  if(!e||!e.clockIn||!e.clockOut)return 0;
  var a=String(e.clockIn).split(':').map(Number);
  var b=String(e.clockOut).split(':').map(Number);
  if(a.length<2||b.length<2)return 0;
  var m=(b[0]*60+b[1])-(a[0]*60+a[1]);
  if(m<0)m+=1440;
  m-=Number(e.lunch)||0;
  return Math.max(0,m/60);
}
function pay(e,h){
  if(!h)return 0;
  return h.payType==='daily'?(Number(h.rate)||0):hours(e)*(Number(h.rate)||0);
}
function money(n){
  return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(n)||0);
}
function fmt(n){
  var mins=Math.round((Number(n)||0)*60);
  var h=Math.floor(mins/60),m=mins%60;
  return m ? h+'h '+String(m).padStart(2,'0')+'m' : h+'h';
}
function parseDate(v){
  var s=String(v||'').trim(),m;
  if(!s)return null;
  if((m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/))) return new Date(+m[1],+m[2]-1,+m[3],12);
  if((m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))){
    // Accept both locale possibilities. Prefer US when first field <= 12,
    // but preserve the raw entry separately so no workday is lost.
    var A=+m[1],B=+m[2],Y=+m[3];
    if(A>12)return new Date(Y,B-1,A,12); // DD/MM
    return new Date(Y,A-1,B,12);         // MM/DD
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
function normalizedDate(e){
  var d=parseDate(e&&e.date);
  return d?ymd(d):'';
}
function sums(){
  var hs=load(HK),es=load(EK),r=weekRange();
  var valid=es.filter(function(e){return hours(e)>0});
  var week=valid.filter(function(e){
    var d=normalizedDate(e);
    return d && d>=r[0] && d<=r[1];
  });

  function aggregate(rows){
    var hh=0,pp=0,jobs=new Set();
    rows.forEach(function(e){
      var h=hs.find(function(x){return String(x.id)===String(e.helperId)});
      hh+=hours(e);pp+=pay(e,h);
      if(e.project)jobs.add(e.project);
    });
    return {hours:hh,pay:pp,jobs:jobs.size};
  }
  return {helpers:hs,entries:valid,week:week,weekTotals:aggregate(week),allTotals:aggregate(valid)};
}
function ensureFallbackNote(){
  var host=document.querySelector('#crewtimePage .ct-dashboard') ||
           document.querySelector('#crewtimePage .ct-summary-grid') ||
           document.getElementById('ctTeamPane');
  if(!host)return;
  var el=document.getElementById('ctHoursAuthorityNote');
  if(!el){
    el=document.createElement('div');
    el.id='ctHoursAuthorityNote';
    el.style.cssText='margin:8px 4px 0;color:#64748b;font-size:12px;font-weight:700;line-height:1.35';
    host.appendChild(el);
  }
}
function render(){
  var s=sums(),w=s.weekTotals,a=s.allTotals;

  // Current week cards remain semantically correct.
  var H=document.getElementById('ctDashHours');
  var P=document.getElementById('ctDashPay');
  var J=document.getElementById('ctDashJobs');
  var M=document.getElementById('ctDashWorkers');
  if(H)H.textContent=fmt(w.hours);
  if(P)P.textContent=money(w.pay);
  if(J)J.textContent=String(w.jobs);
  if(M)M.textContent=String(s.helpers.length);

  // If there are saved hours but none falls in the current calendar week,
  // explain that instead of looking like the save failed.
  ensureFallbackNote();
  var note=document.getElementById('ctHoursAuthorityNote');
  if(note){
    if(!w.hours && a.hours){
      note.textContent='Saved hours: '+fmt(a.hours)+' total. No saved workday falls in the current week.';
      note.style.display='block';
    }else if(w.hours){
      note.textContent='Current week: '+fmt(w.hours)+' saved.';
      note.style.display='block';
    }else{
      note.style.display='none';
    }
  }

  // Employee cards: week values, plus a visible total-saved fallback when the week is zero.
  document.querySelectorAll('#ctHelperList [data-helper-id]').forEach(function(card){
    var id=card.getAttribute('data-helper-id');
    var h=s.helpers.find(function(x){return String(x.id)===String(id)});
    var allRows=s.entries.filter(function(e){return String(e.helperId)===String(id)});
    var weekRows=s.week.filter(function(e){return String(e.helperId)===String(id)});
    var wh=0,wp=0,ah=0,ap=0;
    weekRows.forEach(function(e){wh+=hours(e);wp+=pay(e,h)});
    allRows.forEach(function(e){ah+=hours(e);ap+=pay(e,h)});
    var vals=card.querySelectorAll('.ct-helper-stat b');
    if(vals[0])vals[0].textContent=fmt(wh);
    if(vals[1])vals[1].textContent=money(wp);

    var extra=card.querySelector('.dbpro-total-saved-hours');
    if(!extra){
      extra=document.createElement('div');
      extra.className='dbpro-total-saved-hours';
      extra.style.cssText='margin-top:7px;padding-top:7px;border-top:1px solid #eef2f7;color:#64748b;font-size:11px;font-weight:750';
      var stats=card.querySelector('.ct-helper-stats');
      if(stats)stats.insertAdjacentElement('afterend',extra);
    }
    if(extra){
      if(!wh && ah){
        extra.textContent='Total saved: '+fmt(ah)+' · '+money(ap);
        extra.style.display='block';
      }else{
        extra.style.display='none';
      }
    }
  });

  window.__DBPRO_TEAM_HOURS_SNAPSHOT__={
    currentWeek:w,
    allSaved:a,
    entries:s.entries.length
  };
}
function schedule(){
  requestAnimationFrame(render);
  setTimeout(render,30);
  setTimeout(render,120);
  setTimeout(render,400);
}
function wrap(name){
  var old=window[name];
  if(typeof old!=='function'||old.__dbpro2300)return;
  var fn=function(){
    var r=old.apply(this,arguments);
    if(r&&typeof r.then==='function')r.finally(schedule);else schedule();
    return r;
  };
  fn.__dbpro2300=true;
  window[name]=fn;
}
function install(){
  ['ctSaveEntry','ctRender','ctOpenTab','ctCloseConfirm','ctDeleteEntry','ctClearEntry'].forEach(wrap);
  render();
}
function boot(){
  install();
  [100,350,900,1800,3000].forEach(function(ms){setTimeout(function(){install();schedule()},ms)});
  document.addEventListener('click',function(e){
    if(e.target&&e.target.closest&&e.target.closest('#ctSaveDayBtn,#ctConfirmFinish,#ctConfirmEdit,[data-tab="team"],[data-tab="reports"]'))schedule();
  },true);
  window.addEventListener('storage',function(e){if(e.key===HK||e.key===EK)schedule()});
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')schedule()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
window.DBPRO_REFRESH_TEAM_HOURS=render;
})();