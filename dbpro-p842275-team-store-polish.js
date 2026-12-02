/* DB Pro P84.22.75 — Team Manager store-ready UX polish */
(function(){
  'use strict';

  function polish(){
    var page=document.getElementById('crewtimePage');
    if(!page||page.classList.contains('hidden'))return;

    /* 1. Dim "Save employee" when form is empty */
    var saves=page.querySelectorAll('#ctSaveHelperBtn, #dbproPermanentSaveEmployee');
    saves.forEach(function(btn){
      var card=btn.closest('.ct-card');
      if(!card)return;
      var nameInput=card.querySelector('#ctHelperName, input[placeholder*="Name"], input[placeholder*="Nome"]');
      var hasName=nameInput&&nameInput.value&&nameInput.value.trim().length>0;
      var isFormOpen=card.classList.contains('dbpro-form-open');
      if(!hasName&&!isFormOpen){
        btn.style.opacity='0.4';
        btn.style.pointerEvents='none';
      }else{
        btn.style.opacity='';
        btn.style.pointerEvents='';
      }
    });

    /* 2. Observe form inputs to re-enable save button */
    if(!page.dataset.p842275obs){
      page.dataset.p842275obs='1';
      page.addEventListener('input',function(e){
        if(e.target.id==='ctHelperName'||e.target.placeholder&&/Name|Nome/.test(e.target.placeholder)){
          setTimeout(polish,10);
        }
      });
    }

    /* 3. Smooth scroll on tab switch */
    page.querySelectorAll('.ct-tab').forEach(function(tab){
      if(!tab.dataset.p842275){
        tab.dataset.p842275='1';
        tab.addEventListener('click',function(){
          setTimeout(function(){page.scrollIntoView({behavior:'smooth',block:'start'})},60);
        });
      }
    });
  }

  function init(){polish();setTimeout(polish,250);setTimeout(polish,900)}

  if(document.readyState==='loading')
    document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();

  var _show=window.showPage;
  if(typeof _show==='function'&&!_show.__p842275){
    var w=function(){var o=_show.apply(this,arguments);if(arguments[0]==='crewtime')setTimeout(polish,40);return o};
    w.__p842275=true;window.showPage=w;
  }

  document.addEventListener('click',function(e){
    if(e.target.closest('.dbpro-team-form-toggle,.dbpro-v914-add-button,#dbproV892EmployeesToggle'))
      setTimeout(polish,80);
  },true);
})();
