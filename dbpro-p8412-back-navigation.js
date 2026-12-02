(function(){
  'use strict';
  if(window.__DBPRO_P8416_SECONDARY_ACTIONS__) return;
  window.__DBPRO_P8416_SECONDARY_ACTIONS__=true;

  var MAIN={dashboard:1,estimate:1,crewtime:1,deckprofit:1};
  var pendingOrigin=null, moreBase='dashboard', goingBack=false, observer=null;

  function pageKey(){
    var pages=document.querySelectorAll('.page[id$="Page"]');
    for(var i=0;i<pages.length;i++){
      if(!pages[i].classList.contains('hidden')) return pages[i].id.replace(/Page$/,'');
    }
    return '';
  }
  function currentLang(){
    var raw='pt';
    try{raw=String(localStorage.getItem('dbproLanguage')||localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('dbpro_lang')||document.documentElement.lang||'pt');}catch(e){}
    raw=raw.toLowerCase();
    if(raw.indexOf('pt-pt')===0)return'ptPT';
    if(raw.indexOf('en')===0)return'en';
    if(raw.indexOf('es')===0)return'es';
    if(raw.indexOf('fr')===0)return'fr';
    if(raw.indexOf('it')===0)return'it';
    return'pt';
  }
  function labels(){
    var map={
      pt:{back:'Voltar à tela anterior',assistant:'Abrir o Assistente Inteligente'},
      ptPT:{back:'Voltar ao ecrã anterior',assistant:'Abrir o Assistente Inteligente'},
      en:{back:'Go back to the previous screen',assistant:'Open Smart Assistant'},
      es:{back:'Volver a la pantalla anterior',assistant:'Abrir el Asistente Inteligente'},
      fr:{back:'Revenir à l’écran précédent',assistant:'Ouvrir l’Assistant intelligent'},
      it:{back:'Torna alla schermata precedente',assistant:'Apri l’Assistente intelligente'}
    };
    return map[currentLang()]||map.pt;
  }
  function openMore(){
    var menu=document.getElementById('moreMenu');
    if(menu)menu.classList.remove('hidden');
  }
  function backFrom(page){
    if(!page)return;
    var previous=page.getAttribute('data-dbpro-back-to')||'dashboard';
    goingBack=true;
    try{
      if(previous==='__more__'){
        if(typeof window.showPage==='function')window.showPage(moreBase||'dashboard',null);
        setTimeout(openMore,40);
      }else if(typeof window.showPage==='function'){
        window.showPage(previous,null);
      }else if(window.history.length>1){
        window.history.back();
      }
    }finally{
      setTimeout(function(){goingBack=false;sync();},0);
    }
  }
  function openAssistant(){
    try{
      if(typeof window.dbproOpenAiAssistant==='function'){window.dbproOpenAiAssistant();return;}
      if(window.DBProSmartAssistant&&typeof window.DBProSmartAssistant.open==='function'){window.DBProSmartAssistant.open();return;}
      var trigger=document.querySelector('#dbproAiAccess,.dbpro-ai-menu-item,[data-v824-action="ai"],.dbpro-smart-assistant-trigger');
      if(trigger){trigger.click();return;}
      if(typeof window.openMorePage==='function')window.openMorePage('assistant');
    }catch(e){console.warn('DB Pro assistant unavailable',e);}
  }
  function makeButton(className,content,handler){
    var button=document.createElement('button');
    button.type='button';
    button.className=className;
    button.innerHTML=content;
    button.addEventListener('click',function(event){
      event.preventDefault();event.stopPropagation();handler();
    });
    return button;
  }
  function removeLegacyLooseButtons(page){
    var loose=page.querySelectorAll(':scope > .dbpro-page-back,:scope > .dbpro-page-assistant');
    for(var i=0;i<loose.length;i++)loose[i].remove();
  }
  function ensure(page){
    if(!page||!page.id)return;
    var key=page.id.replace(/Page$/,'');
    var bar=page.querySelector(':scope > .dbpro-secondary-actionbar');
    if(MAIN[key]){
      page.classList.remove('dbpro-has-secondary-actions');
      if(bar)bar.remove();
      removeLegacyLooseButtons(page);
      return;
    }

    page.classList.add('dbpro-has-secondary-actions');
    removeLegacyLooseButtons(page);

    if(!bar){
      bar=document.createElement('div');
      bar.className='dbpro-secondary-actionbar';
      bar.setAttribute('role','toolbar');
      page.insertBefore(bar,page.firstChild);
    }

    var back=bar.querySelector('.dbpro-page-back');
    var assistant=bar.querySelector('.dbpro-page-assistant');
    if(!back){
      back=makeButton('dbpro-page-back','<span aria-hidden="true">&#8592;</span>',function(){backFrom(page);});
      bar.appendChild(back);
    }
    if(!assistant){
      assistant=makeButton('dbpro-page-assistant','<span aria-hidden="true">&#129302;</span>',openAssistant);
      bar.appendChild(assistant);
    }

    var text=labels();
    bar.setAttribute('aria-label',text.back+' / '+text.assistant);
    back.setAttribute('aria-label',text.back);back.setAttribute('title',text.back);
    assistant.setAttribute('aria-label',text.assistant);assistant.setAttribute('title',text.assistant);
  }
  function sync(){
    var pages=document.querySelectorAll('.page[id$="Page"]');
    for(var i=0;i<pages.length;i++)ensure(pages[i]);
  }
  function wrapShow(){
    var original=window.showPage;
    if(typeof original!=='function'||original.__p8416SecondaryActions)return;
    function wrapped(target){
      var before=pageKey();
      var aliases={profit:'deckprofit',deckProfit:'deckprofit',actualProfit:'actualprofit',newestimate:'estimate',sketch:'drawing'};
      var destination=aliases[target]||target;
      if(!goingBack&&destination&&destination!==before&&!MAIN[destination]){
        var page=document.getElementById(destination+'Page');
        if(page)page.setAttribute('data-dbpro-back-to',pendingOrigin==='more'?'__more__':(before||'dashboard'));
      }
      pendingOrigin=null;
      var result=original.apply(this,arguments);
      setTimeout(sync,0);
      return result;
    }
    wrapped.__p8416SecondaryActions=true;window.showPage=wrapped;
  }
  function wrapMore(){
    var original=window.openMorePage;
    if(typeof original!=='function'||original.__p8416SecondaryActions)return;
    function wrapped(){moreBase=pageKey()||moreBase;pendingOrigin='more';return original.apply(this,arguments);}
    wrapped.__p8416SecondaryActions=true;window.openMorePage=wrapped;
  }
  function boot(){
    try{
      wrapShow();wrapMore();sync();
      observer=new MutationObserver(function(records){
        var needsSync=false;
        for(var i=0;i<records.length;i++)if(records[i].type==='childList'){needsSync=true;break;}
        if(needsSync)setTimeout(function(){wrapShow();wrapMore();sync();},0);
      });
      observer.observe(document.body,{childList:true,subtree:true});
      document.addEventListener('dbpro:languagechange',sync);
    }catch(e){console.error('DB Pro secondary actions failed safely',e);}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
