(function(){
  'use strict';
  function isPt(){
    return String(localStorage.getItem('dbproLang')||localStorage.getItem('deckBuilderLanguageV31')||document.documentElement.lang||'').toLowerCase().startsWith('pt');
  }
  function repair(){
    var card=document.querySelector('#crewtimePage #ctTeamPane>.ct-card');
    if(!card)return;
    var button=card.querySelector('#ctSaveHelperBtn, button[onclick="ctSaveHelper()"]');
    var fields=card.querySelector('.ct-fields');
    if(!button||!fields)return;
    button.id='ctSaveHelperBtn';
    button.type='button';
    if(!button.textContent.trim()||/add team member/i.test(button.textContent)){
      button.textContent=isPt()?'Salvar funcionário':'Save team member';
    }
    var actions=button.closest('.ct-actions');
    if(!actions){
      actions=document.createElement('div');
      actions.className='ct-actions dbpro-employee-save-actions';
      actions.appendChild(button);
    }
    if(actions.previousElementSibling!==fields&&!card.querySelector('.dbpro-employee-permanent-actions')){
      fields.insertAdjacentElement('afterend',actions);
    }
    if(card.classList.contains('dbpro-form-open')){
      actions.style.setProperty('display','flex','important');
      button.style.setProperty('display','block','important');
    }
  }
  function boot(){
    repair();
    var root=document.getElementById('crewtimePage')||document.body;
    var queued=false;
    new MutationObserver(function(){
      if(queued)return;queued=true;
      requestAnimationFrame(function(){queued=false;repair();});
    }).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
  setTimeout(repair,250);
  setTimeout(repair,900);
})();
