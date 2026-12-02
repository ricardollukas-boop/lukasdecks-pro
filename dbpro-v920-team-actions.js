(function(){
 'use strict';
 if(window.__DBPRO_V920_TEAM_ACTIONS__)return;
 window.__DBPRO_V920_TEAM_ACTIONS__=true;
 var TEAM_KEY='dbproCrewTeamsV1',HELPER_KEY='dbproCrewHelpersV1';
 function $(s,r){return (r||document).querySelector(s)}
 function all(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
 function pt(){return String(localStorage.getItem('dbproLang')||document.documentElement.lang||'pt').toLowerCase().indexOf('pt')===0}
 function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function icon(name){
   var paths={
    edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    history:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    trash:'<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/>',
    pause:'<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
    userPlus:'<path d="M15 19a6 6 0 0 0-12 0"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M16 11h6"/>'
   };
   return '<svg class="dbpro-v914-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||paths.more)+'</svg>';
 }
 function teams(){try{return JSON.parse(localStorage.getItem(TEAM_KEY)||'[]')}catch(e){return[]}}
 function saveTeams(v){try{localStorage.setItem(TEAM_KEY,JSON.stringify(v))}catch(e){}}
 function helpers(){try{return JSON.parse(localStorage.getItem(HELPER_KEY)||'[]')}catch(e){return[]}}
 function saveHelpers(v){try{localStorage.setItem(HELPER_KEY,JSON.stringify(v))}catch(e){}}
 function toggleHelperStatus(id){var arr=helpers(),next='inactive';arr=arr.map(function(h){if(String(h.id)!==String(id))return h;next=(h.status||'active')==='inactive'?'active':'inactive';return Object.assign({},h,{status:next})});saveHelpers(arr);if(typeof window.ctRender==='function')window.ctRender();if(typeof window.appAlert==='function')window.appAlert(next==='active'?(pt()?'Funcionário ativado.':'Employee activated.'):(pt()?'Funcionário desativado.':'Employee deactivated.'));}
 function helperName(id){var row=$('[data-team-row="'+CSS.escape(String(id))+'"]');return row&&$('.ct-person-copy strong',row)?$('.ct-person-copy strong',row).textContent.trim():''}
 function moveModal(id){
   var list=teams().filter(function(t){return t&&t.active!==false});
   var old=$('#dbproV914MoveModal');if(old)old.remove();
   var wrap=document.createElement('div');wrap.id='dbproV914MoveModal';wrap.className='dbpro-v914-modal';
   var options=list.map(function(t){var selected=(t.memberIds||[]).map(String).indexOf(String(id))>=0;return '<label class="dbpro-v914-team-option"><input type="checkbox" value="'+esc(t.id)+'" '+(selected?'checked':'')+'><span><b>'+esc(t.name||'Equipe')+'</b><small>'+esc(t.project||'')+'</small></span></label>'}).join('');
   wrap.innerHTML='<div class="dbpro-v914-backdrop"></div><div class="dbpro-v914-dialog"><div class="dbpro-v914-dialog-head"><div><small>'+(pt()?'FUNCIONÁRIO':'TEAM MEMBER')+'</small><h3>'+(pt()?'Mover para equipe':'Move to crew')+'</h3><p>'+esc(helperName(id))+'</p></div><button type="button" data-close aria-label="Fechar">×</button></div><div class="dbpro-v914-team-list">'+(options||'<div class="dbpro-v914-empty">'+(pt()?'Nenhuma equipe criada. Crie uma equipe primeiro.':'No crews created yet.')+'</div>')+'</div><div class="dbpro-v914-dialog-actions"><button type="button" class="secondary" data-close>'+(pt()?'Cancelar':'Cancel')+'</button><button type="button" class="primary" data-save '+(!list.length?'disabled':'')+'>'+(pt()?'Salvar':'Save')+'</button></div></div>';
   document.body.appendChild(wrap);
   function close(){wrap.remove()}
   all('[data-close]',wrap).forEach(function(b){b.addEventListener('click',close)});
   $('.dbpro-v914-backdrop',wrap).addEventListener('click',close);
   var save=$('[data-save]',wrap);if(save)save.addEventListener('click',function(){
     var selected=new Set(all('input[type="checkbox"]:checked',wrap).map(function(x){return String(x.value)}));
     var arr=teams();arr.forEach(function(t){var ids=(t.memberIds||[]).map(String).filter(function(x){return x!==String(id)});if(selected.has(String(t.id)))ids.push(String(id));t.memberIds=Array.from(new Set(ids))});saveTeams(arr);
     close();if(typeof window.ctRender==='function')window.ctRender();if(typeof window.appAlert==='function')window.appAlert(pt()?'Equipes atualizadas.':'Crews updated.');
   });
 }
 function labelButton(btn,svg,text){if(!btn)return;var html=icon(svg)+'<b>'+text+'</b>';if(btn.innerHTML!==html)btn.innerHTML=html;btn.classList.add('dbpro-v914-action')}
 function closeMenus(except){all('.dbpro-v914-more-menu.open').forEach(function(m){if(m!==except)m.classList.remove('open')})}
 function decorate(){
   var root=$('#crewtimePage');if(!root)return;
   var add=$('.dbpro-team-form-toggle',root);if(add){add.classList.add('dbpro-v914-add-button');add.removeAttribute('aria-haspopup');var label=pt()?'Adicionar funcionário':'Add employee';add.innerHTML=icon('userPlus').replace('dbpro-v914-icon','dbpro-v915-add-icon')+'<b>'+label+'</b>'}
   all('.ct-team-detail',root).forEach(function(detail){
     var row=detail.previousElementSibling,id=row&&row.getAttribute('data-team-row');if(!id)return;
     detail.classList.add('dbpro-v914-actions');
     var buttons=all(':scope > button',detail);
     var edit=buttons.find(function(b){return /editar|edit/i.test(b.textContent||'')});
     var history=buttons.find(function(b){return /histórico|history/i.test(b.textContent||'')});
     var register=buttons.find(function(b){return /registrar|register/i.test(b.textContent||'')});
     var del=buttons.find(function(b){return /excluir|delete/i.test(b.textContent||'')});
     labelButton(edit,'edit',pt()?'Editar':'Edit');
     labelButton(register,'clock',pt()?'Registrar horas':'Register hours');if(register)register.classList.add('dbpro-v914-primary-action');
     labelButton(history,'history',pt()?'Histórico':'History');
     var move=$('.dbpro-v914-move',detail);if(move)move.remove();
     if(del){del.classList.add('dbpro-v914-original-delete');del.hidden=true;del.setAttribute('aria-hidden','true');}
     var visibleDelete=$('.dbpro-v917-delete',detail);
     if(!visibleDelete){
       visibleDelete=document.createElement('button');visibleDelete.type='button';visibleDelete.className='dbpro-v917-delete';
       visibleDelete.innerHTML=icon('trash')+'<b>'+(pt()?'Excluir':'Delete')+'</b>';
       visibleDelete.addEventListener('click',function(e){e.stopPropagation();if(del)del.click()});
       detail.appendChild(visibleDelete);
     } else {
       visibleDelete.innerHTML=icon('trash')+'<b>'+(pt()?'Excluir':'Delete')+'</b>';
     }
     var more=$('.dbpro-v914-more',detail),menu=$('.dbpro-v914-more-menu',detail);
     if(!more){
       more=document.createElement('button');
       more.type='button';
       more.className='dbpro-v914-more';
       detail.appendChild(more);
     }
     more.setAttribute('aria-expanded',menu&&menu.classList.contains('open')?'true':'false');
     more.innerHTML=icon('more')+'<b>'+(pt()?'Mais ações':'More actions')+'</b>';

     if(!menu){
       menu=document.createElement('div');
       menu.className='dbpro-v914-more-menu';
       menu.innerHTML='<button type="button" class="dbpro-v916-menu-move">'+icon('users')+'<span>'+(pt()?'Mover para equipe':'Move to crew')+'</span></button><button type="button" class="dbpro-v916-menu-status">'+icon('pause')+'<span>'+(pt()?'Desativar funcionário':'Deactivate employee')+'</span></button><button type="button" class="dbpro-v914-menu-delete">'+icon('trash')+'<span>'+(pt()?'Excluir funcionário':'Delete employee')+'</span></button>';
       detail.appendChild(menu);
     }

     /* Bind once, even when button/menu were created by an older layer. */
     if(!more.dataset.dbproMoreBound){
       more.dataset.dbproMoreBound='1';
       more.addEventListener('click',function(e){
         e.preventDefault();
         e.stopPropagation();
         var currentMenu=$('.dbpro-v914-more-menu',detail);
         if(!currentMenu)return;
         var open=!currentMenu.classList.contains('open');
         closeMenus(currentMenu);
         currentMenu.classList.toggle('open',open);
         more.setAttribute('aria-expanded',String(open));
       });
     }
     var moveAction=$('.dbpro-v916-menu-move',menu);
     if(moveAction&&!moveAction.dataset.dbproBound){
       moveAction.dataset.dbproBound='1';
       moveAction.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();menu.classList.remove('open');more.setAttribute('aria-expanded','false');moveModal(id)});
     }
     var statusAction=$('.dbpro-v916-menu-status',menu);
     if(statusAction&&!statusAction.dataset.dbproBound){
       statusAction.dataset.dbproBound='1';
       statusAction.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();menu.classList.remove('open');more.setAttribute('aria-expanded','false');toggleHelperStatus(id)});
     }
     var deleteAction=$('.dbpro-v914-menu-delete',menu);
     if(deleteAction&&!deleteAction.dataset.dbproBound){
       deleteAction.dataset.dbproBound='1';
       deleteAction.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();menu.classList.remove('open');more.setAttribute('aria-expanded','false');if(del)del.click()});
     }
     var mm=$('.dbpro-v916-menu-move span',menu);if(mm)mm.textContent=pt()?'Mover para equipe':'Move to crew';
     var ms=$('.dbpro-v916-menu-status span',menu);if(ms)ms.textContent=pt()?'Desativar funcionário':'Deactivate employee';
     var md=$('.dbpro-v914-menu-delete span',menu);if(md)md.textContent=pt()?'Excluir funcionário':'Delete employee';
   });
 }
 var renderWrapped=null;
 function scheduleDecorate(){if(window.__dbproV920DecorateQueued)return;window.__dbproV920DecorateQueued=true;requestAnimationFrame(function(){window.__dbproV920DecorateQueued=false;decorate()})}
 function wrapRender(){
   var current=window.ctRender;
   if(typeof current!=='function'||current===renderWrapped||current.__dbproV920Stable)return;
   function wrapped(){var result=current.apply(this,arguments);scheduleDecorate();return result}
   wrapped.__dbproV920Stable=true;renderWrapped=wrapped;window.ctRender=wrapped;
 }
 function start(){decorate();wrapRender()}
 document.addEventListener('click',function(){closeMenus(null)});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 window.addEventListener('dbpro-language-changed',scheduleDecorate);
 document.addEventListener('dbpro:crewtime-rendered',scheduleDecorate,{passive:true});
 window.dbproV914MoveHelper=moveModal;
})();

