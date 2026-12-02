(function(){
'use strict';
var KEY='dbproCrewTeamsV1', applying=false, watchedList=null, listObserver=null, rootObserver=null, timer=0;
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function teams(){try{return JSON.parse(localStorage.getItem(KEY)||'[]').filter(function(t){return t&&t.active!==false})}catch(e){return[]}}
function pt(){return String(localStorage.getItem('dbproLang')||localStorage.getItem('deckBuilderLanguageV31')||document.documentElement.lang||'pt-BR').toLowerCase().indexOf('pt')===0}
function labels(){return pt()?{job:'Obra não definida',status:'Em atividade',leader:'Líder',members:'Integrantes',edit:'Editar',send:'Enviar link ao líder',del:'Eliminar'}:{job:'Job not set',status:'Working',leader:'Leader',members:'Members',edit:'Edit',send:'Send link to leader',del:'Delete'}}
function legacy(card){
 var heading=card.querySelector('.dbpro-v718-team-copy strong, h3');
 var meta=card.querySelector('.dbpro-team-meta,.dbpro-v718-team-copy small');
 var text=meta?meta.textContent:'';
 var lm=text.match(/(?:Líder|Leader)\s*:\s*([^·\n]+)/i), cm=text.match(/(\d+)\s*(?:pessoa|member|integrante)/i);
 var oldMembers=card.querySelector('.dbpro-team-members'), names=[];
 if(oldMembers)names=(oldMembers.textContent||'').replace(/^\s*(Integrantes|Members)\s*:\s*/i,'').split(',').map(function(n){return n.trim()}).filter(Boolean);
 return {name:heading?(heading.textContent||'').trim():'Equipe',leader:lm?lm[1].trim():'—',count:cm?Number(cm[1]):names.length,names:names};
}
function dataFor(t,old){
 var names=[];
 if(Array.isArray(t.members))names=t.members.map(function(m){return typeof m==='string'?m:(m&&m.helper_name)||''}).filter(Boolean);
 if(!names.length&&Array.isArray(t.memberNames))names=t.memberNames.filter(Boolean);
 if(!names.length)names=old.names.slice();
 var leader=t.leaderName||old.leader||'—';
 if(leader!=='—'&&names.indexOf(leader)<0)names.unshift(leader);
 var count=(Array.isArray(t.memberIds)&&t.memberIds.length)||names.length||old.count||0;
 return {name:t.name||old.name||'Equipe',leader:leader,names:names,count:count,project:t.projectName||t.project||''};
}
function actionButtons(card,L,id){
 var oldActions=card.querySelector('.ct-actions');
 var edit=oldActions&&oldActions.querySelector('button.secondary');
 var send=oldActions&&oldActions.querySelector('button.primary');
 var del=oldActions&&oldActions.querySelector('button.ct-danger');
 var actions=document.createElement('div');actions.className='ct-actions dbpro-p842105-actions';
 function button(cls,html,old,onclick){var b=document.createElement('button');b.type='button';b.className=cls;b.innerHTML=html;if(old&&old.getAttribute('onclick'))b.setAttribute('onclick',old.getAttribute('onclick'));else if(onclick)b.setAttribute('onclick',onclick);return b}
 actions.appendChild(button('secondary','✏️ <span>'+esc(L.edit)+'</span>',edit,"dbproEditTeam('"+esc(id)+"')"));
 actions.appendChild(button('primary','🔗 <span>'+esc(L.send)+'</span>',send,"ctShareCrewLink('"+esc(id)+"')"));
 actions.appendChild(button('ct-danger','🗑️ <span>'+esc(L.del)+'</span>',del,"dbproDeleteTeam('"+esc(id)+"')"));
 return actions;
}
function removeLegacyHeaders(card){
 if(!card)return;
 card.querySelectorAll(':scope > .dbpro-v898-project,:scope > .dbpro-v718-team-toggle,:scope > .dbpro-v718-team-head').forEach(function(el){el.remove()});
}
function applyCard(card,t,L){
 if(!card||!card.isConnected)return;
 removeLegacyHeaders(card);
 var old=legacy(card), d=dataFor(t||{},old), id=(t&&t.id)||'';
 var sig=JSON.stringify([d.name,d.leader,d.count,d.names,d.project,L.job,L.status]);
 if(card.dataset.dbproP842105===sig&&card.querySelectorAll(':scope > .dbpro-p842105-card-head').length===1){removeLegacyHeaders(card);return;}
 card.dataset.dbproP842105=sig;card.dataset.v719='1';
 var actions=actionButtons(card,L,id);
 card.className='dbpro-team-card dbpro-p842105-card';
 card.innerHTML='';
 var head=document.createElement('div');head.className='dbpro-p842105-card-head';
 head.innerHTML='<div class="dbpro-p842105-job"><span class="job-icon">🏗️</span><strong>'+esc(d.project||L.job)+'</strong></div><div class="dbpro-p842105-head-right"><span class="dbpro-p842105-status">'+esc(L.status)+'</span><button class="dbpro-p842105-toggle" type="button" aria-expanded="true">⌃</button></div>';
 var body=document.createElement('div');body.className='dbpro-p842105-body';
 var chips=d.names.map(function(n){return '<span>•&nbsp; '+esc(n)+'</span>'}).join('');
 body.innerHTML='<h3 class="dbpro-p842105-name">'+esc(d.name)+'</h3><div class="dbpro-p842105-summary"><div class="dbpro-p842105-summary-box"><span class="ico">👷</span><span><small>'+esc(L.leader)+':</small><strong>'+esc(d.leader)+'</strong></span></div><div class="dbpro-p842105-summary-box"><span class="ico">👥</span><span><small>'+esc(L.members)+':</small><strong>'+d.count+'</strong></span></div></div><div class="dbpro-p842105-members">'+chips+'</div>';
 body.appendChild(actions);card.appendChild(head);card.appendChild(body);
 head.querySelector('.dbpro-p842105-toggle').onclick=function(e){e.preventDefault();e.stopPropagation();var hidden=body.hidden=!body.hidden;this.textContent=hidden?'⌄':'⌃';this.setAttribute('aria-expanded',hidden?'false':'true')};
}
function apply(){
 if(applying)return;applying=true;
 try{
  var list=document.getElementById('ctInviteList');if(!list)return;
  watchList(list);
  var arr=teams(),cards=list.querySelectorAll(':scope > .dbpro-team-card');
  Array.prototype.forEach.call(cards,function(card,i){applyCard(card,arr[i]||{},labels())});
 }finally{applying=false}
}
function schedule(delay){clearTimeout(timer);timer=setTimeout(apply,delay==null?20:delay)}
function watchList(list){if(watchedList===list)return;if(listObserver)listObserver.disconnect();watchedList=list;listObserver=new MutationObserver(function(m){if(!applying&&m.some(function(x){return x.type==='childList'})){list.querySelectorAll(':scope > .dbpro-team-card').forEach(removeLegacyHeaders);schedule(0)}});listObserver.observe(list,{childList:true,subtree:true})}
function boot(){
 apply();schedule(100);schedule(400);schedule(1000);
 rootObserver=new MutationObserver(function(m){if(m.some(function(x){return x.addedNodes.length||x.removedNodes.length}))schedule(10)});
 rootObserver.observe(document.body,{childList:true,subtree:true});
 window.addEventListener('pageshow',function(){schedule(0)},{passive:true});
 window.addEventListener('storage',function(e){if(e.key===KEY)schedule(0)});
 window.addEventListener('dbpro-language-changed',function(){document.querySelectorAll('.dbpro-team-card').forEach(function(c){delete c.dataset.dbproP842105});schedule(0)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
