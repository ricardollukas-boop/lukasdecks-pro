(function(){
'use strict';
if(window.__DBPRO_P842304_CT__)return;window.__DBPRO_P842304_CT__=true;
function mark(){
 var team=document.getElementById('crewtimePage');
 if(team)team.classList.add('dbpro-construction-tech');
 var dash=document.getElementById('dashboardPage');
 if(dash)dash.classList.add('dbpro-construction-tech');
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mark,{once:true});else mark();
new MutationObserver(mark).observe(document.documentElement,{childList:true,subtree:true});
})();