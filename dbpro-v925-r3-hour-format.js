(function(){
  'use strict';
  function currentLang(){
    var lang=(document.documentElement.lang||localStorage.getItem('dbpro_lang')||localStorage.getItem('lang')||'en').toLowerCase();
    return lang;
  }
  window.dbproFormatHours=function(value){
    var hours=Number(value);
    if(!Number.isFinite(hours)||hours<0) hours=0;
    var totalMinutes=Math.round(hours*60);
    var whole=Math.floor(totalMinutes/60);
    var minutes=totalMinutes%60;
    var lang=currentLang();
    var minuteLabel=lang.indexOf('en')===0?'m':'min';
    if(minutes===0) return whole+'h';
    return whole+'h '+minutes+minuteLabel;
  };
})();
