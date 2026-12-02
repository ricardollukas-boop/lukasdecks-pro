(function(){
'use strict';
if(window.__DBPRO_P842309_CREWS__)return;
window.__DBPRO_P842309_CREWS__=true;

function norm(s){return String(s||'').replace(/\s+/g,' ').trim().toLowerCase();}

function fix(){
  var page=document.getElementById('crewtimePage');
  if(!page)return;

  page.querySelectorAll('details').forEach(function(d){
    var summary=d.querySelector('summary');
    if(!summary || norm(summary.textContent).indexOf('work crews')===-1)return;

    d.classList.add('dbpro-work-crews-section');

    // Find the real nested panel by looking for the New Crew button.
    var newBtn=d.querySelector('#ctNewCrewBtn,button[id*="NewCrew"]');
    var block=newBtn ? newBtn.closest('.ct-card,.ct-section,section,div') : null;

    // Walk upward until we find a compact inner container that also owns a heading.
    var candidate=block;
    for(var i=0;i<5 && candidate && candidate!==d;i++,candidate=candidate.parentElement){
      var heading=candidate.querySelector(':scope > h1,:scope > h2,:scope > h3,:scope > h4,:scope > .section-title');
      if(heading){
        block=candidate;
        break;
      }
    }

    if(block && block!==d){
      block.classList.add('dbpro-crews-block');
      var heading=block.querySelector(':scope > h1,:scope > h2,:scope > h3,:scope > h4,:scope > .section-title');
      if(heading){
        heading.textContent='Your crews';
        heading.classList.add('dbpro-crews-title');
      }

      var desc=block.querySelector(':scope > p,:scope > .ct-muted,:scope > .section-subtitle');
      if(desc){
        desc.textContent='Organize leaders and jobs in one place.';
        desc.classList.add('dbpro-crews-desc');
      }
    }

    // Final safety net: only inside Work crews, rename any nested heading still saying Employees.
    d.querySelectorAll('h1,h2,h3,h4,.section-title').forEach(function(h){
      if(norm(h.textContent)==='employees'){
        h.textContent='Your crews';
        h.classList.add('dbpro-crews-title');
      }
    });
  });
}

function boot(){
  fix();
  var obs=new MutationObserver(fix);
  obs.observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
else boot();
})();