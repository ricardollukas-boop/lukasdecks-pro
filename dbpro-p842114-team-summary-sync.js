/* DB Pro RC1.2 P84.21.14 — sincronização defensiva do resumo */
(function(){
  'use strict';
  if(window.__DBPRO_P842114_SUMMARY_SYNC__)return;
  window.__DBPRO_P842114_SUMMARY_SYNC__=true;

  function copyReportTotals(){
    var reportHours=document.getElementById('ctTotalHours');
    var reportPay=document.getElementById('ctTotalPay');
    var dashHours=document.getElementById('ctDashHours');
    var dashPay=document.getElementById('ctDashPay');

    if(reportHours&&dashHours)dashHours.textContent=reportHours.textContent;
    if(reportPay&&dashPay)dashPay.textContent=reportPay.textContent;
  }

  function wrap(){
    var current=window.ctRender;
    if(typeof current!=='function'||current.__dbproP842114)return;
    function wrapped(){
      var result=current.apply(this,arguments);
      copyReportTotals();
      requestAnimationFrame(copyReportTotals);
      return result;
    }
    wrapped.__dbproP842114=true;
    window.ctRender=wrapped;
  }

  function boot(){
    wrap();
    copyReportTotals();
    [100,400,1000].forEach(function(ms){
      setTimeout(function(){wrap();copyReportTotals()},ms);
    });
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',boot,{once:true});
  }else{
    boot();
  }
})();