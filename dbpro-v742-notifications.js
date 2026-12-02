/* DB Pro v742 — notification helpers */
(function(){
  function pt(){try{return String(window.currentLang||localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('lang')||'en').toLowerCase().startsWith('pt')}catch(e){return false}}
  window.dbproNotify={
    info(message,options){return window.appAlert(message,options&&options.title,{variant:'info',icon:(options&&options.icon)||'ℹ️'})},
    success(message,options){return window.appAlert(message,(options&&options.title)||(pt()?'Tudo certo':'Success'),{variant:'success',icon:'✓'})},
    warning(message,onOk,options){options=options||{};return window.appConfirm(message,onOk,options.title||(pt()?'Confirmar ação':'Confirm action'),options.okText||(pt()?'Continuar':'Continue'),options.cancelText||(pt()?'Cancelar':'Cancel'),{variant:'warning',icon:'⚠️'})},
    danger(message,onOk,options){options=options||{};return window.appConfirm(message,onOk,options.title||(pt()?'Atenção':'Warning'),options.okText||(pt()?'Confirmar':'Confirm'),options.cancelText||(pt()?'Cancelar':'Cancel'),{variant:'danger',icon:'🗑️'})}
  };
})();
