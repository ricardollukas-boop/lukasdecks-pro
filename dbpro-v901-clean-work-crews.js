(function(){
  'use strict';
  function $(id){return document.getElementById(id)}
  function moveCrewReport(){
    var report=$('ctLeaderPayrollV417');
    var reportsPane=$('ctReportsPane');
    if(!report||!reportsPane)return;
    var host=$('dbproV901CrewReportHost');
    if(!host){
      host=document.createElement('section');
      host.id='dbproV901CrewReportHost';
      host.className='dbpro-v901-crew-report-host';
      var primary=reportsPane.querySelector('.ct-card');
      if(primary&&primary.nextSibling)reportsPane.insertBefore(host,primary.nextSibling);
      else reportsPane.appendChild(host);
    }
    if(report.parentElement!==host)host.appendChild(report);
  }
  function cleanCrews(){
    var body=$('dbproV898CrewsBody');
    if(!body)return;
    var report=$('ctLeaderPayrollV417');
    if(report&&body.contains(report))moveCrewReport();
    body.querySelectorAll('.v417-head,.v417-controls,.v417-summary,.v418-team-label,.v418-teambar,.v417-search-wrap,.v417-body').forEach(function(el){
      if(el.closest('#ctLeaderPayrollV417'))moveCrewReport();
    });
  }
  function apply(){moveCrewReport();cleanCrews()}
  function start(){
    apply();
    [120,400,900,1800].forEach(function(ms){setTimeout(apply,ms)});
    var root=$('crewtimePage')||document.body;
    new MutationObserver(function(){clearTimeout(window.__dbproV901Timer);window.__dbproV901Timer=setTimeout(apply,40)}).observe(root,{childList:true,subtree:true});
    document.addEventListener('click',function(){setTimeout(apply,30)},true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
