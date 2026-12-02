(function(){
 'use strict';
 if(window.__DBPRO_V911_TEAM_FINISH__)return;
 window.__DBPRO_V911_TEAM_FINISH__=true;
 function $(s,r){return (r||document).querySelector(s)}
 function all(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
 function isPt(){return String(localStorage.getItem('dbproLang')||document.documentElement.lang||'pt').toLowerCase().indexOf('pt')===0}
 function addButton(){
   var b=$('#crewtimePage .dbpro-team-form-toggle');
   if(!b)return;
   var label=b.querySelector('.dbpro-v911-add-label');
   if(!label){
     var txt=isPt()?'Adicionar funcionário':'Add team member';
     b.textContent='';
     label=document.createElement('span');label.className='dbpro-v911-add-label';label.textContent=txt;b.appendChild(label);
   }else label.textContent=isPt()?'Adicionar funcionário':'Add team member';
   b.setAttribute('aria-label',label.textContent);
 }
 function filters(){
   var tools=$('#crewtimePage .ct-team-tools');
   if(!tools||tools.dataset.v911==='1')return;
   var search=$('.ct-team-search',tools),status=$('#ctTeamStatusFilter',tools),sort=$('#ctTeamSort',tools);
   if(!search||!status||!sort)return;
   tools.dataset.v911='1';
   var panel=document.createElement('div');panel.className='dbpro-v911-filter-panel';panel.hidden=true;
   panel.appendChild(status);panel.appendChild(sort);
   var btn=document.createElement('button');btn.type='button';btn.className='dbpro-v911-filter-button';btn.textContent=isPt()?'Filtros':'Filters';btn.setAttribute('aria-expanded','false');
   btn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var opening=panel.hidden;panel.hidden=!opening;btn.setAttribute('aria-expanded',opening?'true':'false');btn.textContent=opening?(isPt()?'Fechar':'Close'):(isPt()?'Filtros':'Filters')});
   tools.appendChild(btn);tools.appendChild(panel);
 }
 function crewCopy(){
   var body=$('#dbproV898CrewsBody');if(!body)return;
   all(':scope > h2, :scope > p',body).forEach(function(el){
     if(/funcion|employee/i.test(el.textContent||''))el.style.display='none';
   });
 }
 function inbox(){
   var h=$('#dbproV892InboxToggle');if(!h)return;
   var small=$('small',h);if(!small)return;
   var t=(small.textContent||'').toLowerCase();var empty=/nenhum|no new|0 novo|0 new/.test(t);
   h.dataset.hasItems=empty?'false':'true';
   if(empty){var html=(isPt()?'Nenhum envio novo. ':'No new submissions. ')+'<span class="dbpro-v911-inbox-action">'+(isPt()?'Toque para atualizar.':'Tap to refresh.')+'</span>';if(small.innerHTML!==html)small.innerHTML=html}
 }
 function closeOrphanDetails(){
   all('#crewtimePage .ct-team-detail.open').forEach(function(detail){
     var row=detail.previousElementSibling;
     if(!row||row.getAttribute('aria-expanded')!=='true')detail.classList.remove('open');
   });
 }
 function apply(){addButton();filters();crewCopy();inbox();closeOrphanDetails()}
 function boot(){
   apply();[250,700,1500].forEach(function(ms){setTimeout(apply,ms)});
   var root=$('#crewtimePage');if(root)new MutationObserver(function(){clearTimeout(window.__v911Timer);window.__v911Timer=setTimeout(apply,90)}).observe(root,{childList:true,subtree:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
 window.addEventListener('dbpro-language-changed',apply);
})();
