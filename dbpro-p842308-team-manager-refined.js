(function(){
'use strict';
if(window.__DBPRO_P842308_TEAM__)return;
window.__DBPRO_P842308_TEAM__=true;

function txt(el){return String(el&&el.textContent||'').trim().toLowerCase()}

function enhance(){
  var page=document.getElementById('crewtimePage');
  if(!page)return;

  // Identify sections without changing their function.
  page.querySelectorAll('details').forEach(function(d){
    var s=d.querySelector('summary');
    var t=txt(s);
    if(t.indexOf('work crews')!==-1){
      d.classList.add('dbpro-work-crews-section');

      // Fix misleading legacy nested heading "Employees" inside Work crews.
      var headings=d.querySelectorAll('h2,h3,h4,.section-title');
      headings.forEach(function(h){
        if(txt(h)==='employees'){
          h.textContent='Your crews';
          h.classList.add('dbpro-crews-main-title');
        }
      });

      var firstDesc=d.querySelector('p,.ct-muted,.section-subtitle');
      if(firstDesc)firstDesc.classList.add('dbpro-crews-subtitle');
    }
    if(t==='employees' || t.indexOf('employees')===0){
      d.classList.add('dbpro-employees-section');
      var p=d.querySelector('p,.ct-muted,.section-subtitle');
      if(p)p.classList.add('dbpro-section-description');
    }
  });
}
function boot(){
  enhance();
  var obs=new MutationObserver(enhance);
  obs.observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
else boot();
})();