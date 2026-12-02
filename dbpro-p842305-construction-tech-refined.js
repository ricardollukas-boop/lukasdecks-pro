(function(){
'use strict';
if(window.__DBPRO_P842305__)return;window.__DBPRO_P842305__=true;
function mark(){
 var d=document.getElementById('dashboardPage');if(d)d.classList.add('construction-tech-refined');
 var t=document.getElementById('crewtimePage');if(t)t.classList.add('construction-tech-refined');
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mark,{once:true});else mark();
new MutationObserver(mark).observe(document.documentElement,{childList:true,subtree:true});
})();