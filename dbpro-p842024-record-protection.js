/* DB Pro RC1.2 P84.21.12 — proteção of registros sem redesenho recursivo */
(function(){
  'use strict';
  if(window.__DBPRO_P842024_RECORD_PROTECTION__) return;
  window.__DBPRO_P842024_RECORD_PROTECTION__=true;

  var ENTRY_KEY='dbproCrewEntriesV1';
  var BACKUP_KEY='dbproCrewEntriesBackupsV1';
  var originalSetItem=Storage.prototype.setItem;
  var installed=false;

  function parseArray(raw){
    try{var v=JSON.parse(raw||'[]');return Array.isArray(v)?v:[];}catch(_){return[];}
  }
  function localISO(d){
    d=new Date(d);
    var y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');
    return y+'-'+m+'-'+day;
  }
  function mondayRange(value){
    var d=value?new Date(String(value)+'T12:00:00'):new Date();
    if(!isFinite(d.getTime())) d=new Date();
    d.setHours(12,0,0,0);
    var offset=(d.getDay()+6)%7;
    var start=new Date(d);start.setDate(start.getDate()-offset);
    var end=new Date(start);end.setDate(end.getDate()+6);
    return [localISO(start),localISO(end)];
  }
  function backup(entries,reason){
    try{
      var history=parseArray(localStorage.getItem(BACKUP_KEY));
      history.unshift({createdAt:new Date().toISOString(),reason:reason||'automatic',entries:entries});
      history=history.slice(0,20);
      originalSetItem.call(localStorage,BACKUP_KEY,JSON.stringify(history));
    }catch(e){console.warn('DB Pro backup failed',e);}
  }
  function notifyProtected(){
    var pt=String(localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('dbproLanguage')||document.documentElement.lang||'').toLowerCase().startsWith('pt');
    var text=pt?'O DB Pro bloqueou uma tentativa automática of remover registros. Seus dados foram preservados.':'DB Pro blocked an automatic attempt to remove records. Your data was preserved.';
    try{if(window.toast)window.toast(text);else console.warn(text);}catch(_){console.warn(text);}
  }

  Storage.prototype.setItem=function(key,value){
    if(this===localStorage && key===ENTRY_KEY){
      var before=parseArray(this.getItem(key));
      var after=parseArray(value);
      if(before.length && after.length<before.length && !window.__DBPRO_ALLOW_EXPLICIT_ENTRY_DELETE__){
        backup(before,'blocked-automatic-removal');
        notifyProtected();
        return;
      }
      if(before.length && JSON.stringify(before)!==JSON.stringify(after)) backup(before,'before-change');
    }
    return originalSetItem.apply(this,arguments);
  };

  function deleteEntryExplicit(id){
    var pt=String(localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('dbproLanguage')||document.documentElement.lang||'').toLowerCase().startsWith('pt');
    var run=function(){
      var rows=parseArray(localStorage.getItem(ENTRY_KEY));
      var next=rows.filter(function(x){return String(x.id)!==String(id);});
      if(next.length===rows.length) return;
      backup(rows,'explicit-delete');
      window.__DBPRO_ALLOW_EXPLICIT_ENTRY_DELETE__=true;
      try{localStorage.setItem(ENTRY_KEY,JSON.stringify(next));}
      finally{window.__DBPRO_ALLOW_EXPLICIT_ENTRY_DELETE__=false;}
      if(typeof window.ctRender==='function')window.ctRender();
    };
    if(typeof window.dbproConfirm==='function'){
      window.dbproConfirm({type:'deleteEntry',onConfirm:run});
    }else if(confirm(pt?'Excluir este registro? Esta ação será guardada no backup de segurança.':'Delete this record? A safety backup will be kept.')) run();
  }

  function syncWeeklyRange(){
    var from=document.getElementById('ctFrom'),to=document.getElementById('ctTo');
    if(!from||!to)return false;
    var period=document.getElementById('v417Period');
    var anchor=document.getElementById('v417Anchor');
    var base=(period&&period.value==='week'&&anchor&&anchor.value)?anchor.value:localISO(new Date());
    var range=mondayRange(base);
    var changed=from.value!==range[0]||to.value!==range[1];
    if(changed){from.value=range[0];to.value=range[1];}
    return changed;
  }

  function renderAfterRangeChange(){
    if(syncWeeklyRange()&&typeof window.ctRender==='function')window.ctRender();
  }

  function install(){
    if(installed)return;
    installed=true;

    window.ctDeleteEntry=deleteEntryExplicit;
    window.ctSetThisWeek=function(){
      syncWeeklyRange();
      if(typeof window.ctRender==='function')window.ctRender();
    };

    var anchor=document.getElementById('v417Anchor');
    var period=document.getElementById('v417Period');
    [anchor,period].forEach(function(el){
      if(!el||el.dataset.p842112)return;
      el.dataset.p842112='1';
      el.addEventListener('change',function(){
        if(!period||period.value==='week')renderAfterRangeChange();
      });
    });

    /* A faixa é sincronizada uma vez, sem redesenhar a página por mutações visuais. */
    syncWeeklyRange();
  }

  function boot(){
    install();
    /* Elementos opcionais podem entrar depois, mas a instalação não chama ctRender. */
    setTimeout(function(){installed=false;install()},500);
    setTimeout(function(){installed=false;install()},1500);
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',boot,{once:true});
  }else{
    boot();
  }
})();