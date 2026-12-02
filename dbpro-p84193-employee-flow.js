(function(){
  'use strict';
  if(window.__DBPRO_P84193_EMPLOYEE_FLOW__)return;
  window.__DBPRO_P84193_EMPLOYEE_FLOW__=true;

  function lang(){return String(localStorage.getItem('dbproLang')||localStorage.getItem('deckBuilderLanguageV31')||document.documentElement.lang||'pt').toLowerCase()}
  function words(){var l=lang();if(l.indexOf('pt-pt')===0)return{clear:'Limpar',saved:'Funcionário guardado com sucesso.'};if(l.indexOf('pt')===0)return{clear:'Limpar',saved:'Funcionário salvo com sucesso.'};if(l.indexOf('es')===0)return{clear:'Limpiar',saved:'Empleado guardado correctamente.'};if(l.indexOf('fr')===0)return{clear:'Effacer',saved:'Employé enregistré avec succès.'};if(l.indexOf('it')===0)return{clear:'Pulisci',saved:'Dipendente salvato con successo.'};return{clear:'Clear',saved:'Employee saved successfully.'}}
  function card(){var fields=document.querySelector('#crewtimePage #ctTeamPane .ct-fields');return fields&&fields.closest('.ct-card')}
  function field(id){return document.getElementById(id)}
  function isEditing(){return !!String(field('ctHelperEditId')&&field('ctHelperEditId').value||'').trim()}
  function setOpen(open,focus){var c=card();if(!c)return;c.classList.toggle('dbpro-form-open',!!open);var t=c.querySelector('.dbpro-team-form-toggle');if(t)t.setAttribute('aria-expanded',open?'true':'false');if(open&&focus)setTimeout(function(){var n=field('ctHelperName');if(n)n.focus()},100)}
  function clearForm(){
    var edit=field('ctHelperEditId');if(edit)edit.value='';
    ['ctHelperName','ctPhone','ctEmail','ctRate'].forEach(function(id){var el=field(id);if(el)el.value=''});
    var role=field('ctRole');if(role)role.value='Helper';
    var pay=field('ctPayType');if(pay)pay.value='hourly';
    var schedule=field('ctSchedule');if(schedule)schedule.value='weekly';
    var banner=field('ctEditingMemberBanner');if(banner)banner.classList.remove('open');
    var save=document.getElementById('dbproPermanentSaveEmployee');if(save){var l=lang();save.textContent=l.indexOf('pt')===0?'Salvar funcionário':l.indexOf('es')===0?'Guardar empleado':l.indexOf('fr')===0?'Enregistrer l’employé':l.indexOf('it')===0?'Salva dipendente':'Save employee'}
  }
  function notify(){var msg=words().saved;if(typeof window.appAlert==='function')window.appAlert(msg);else if(typeof window.toast==='function')window.toast(msg)}
  function install(){
    var c=card();if(!c)return;
    var actions=c.querySelector('.dbpro-employee-permanent-actions');if(!actions)return;
    var clear=actions.querySelector('#dbproClearEmployeeForm');
    if(!clear){clear=document.createElement('button');clear.type='button';clear.id='dbproClearEmployeeForm';clear.className='dbpro-employee-clear';clear.addEventListener('click',function(){clearForm();var n=field('ctHelperName');if(n)n.focus()});actions.appendChild(clear)}
    clear.textContent=words().clear;
    var toggle=c.querySelector('.dbpro-team-form-toggle');
    if(toggle&&!toggle.dataset.p84193){toggle.dataset.p84193='1';toggle.addEventListener('click',function(){var opening=!c.classList.contains('dbpro-form-open');if(opening&&!isEditing())clearForm()},true)}
    var save=actions.querySelector('#dbproPermanentSaveEmployee');
    if(save&&!save.dataset.p84193){
      save.dataset.p84193='1';
      save.addEventListener('click',function(){
        var editingBefore=isEditing();
        var name=String(field('ctHelperName')&&field('ctHelperName').value||'').trim();
        var rate=Number(field('ctRate')&&field('ctRate').value);
        if(!name||!(rate>=0))return;
        setTimeout(function(){
          var nameAfter=String(field('ctHelperName')&&field('ctHelperName').value||'').trim();
          var editAfter=isEditing();
          if(!nameAfter&&!editAfter){
            setOpen(false,false);
            if(!editingBefore)notify();
            var toggle=c.querySelector('.dbpro-team-form-toggle');if(toggle)toggle.scrollIntoView({behavior:'smooth',block:'nearest'});
          }
        },260);
      },true);
    }
  }
  function boot(){install();var root=document.getElementById('crewtimePage')||document.body,queued=false;new MutationObserver(function(){if(queued)return;queued=true;requestAnimationFrame(function(){queued=false;install()})}).observe(root,{childList:true,subtree:true});window.addEventListener('dbpro-language-changed',install)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
  setTimeout(install,250);setTimeout(install,900);
})();
