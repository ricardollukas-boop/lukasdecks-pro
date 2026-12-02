(function(){
'use strict';
if(window.__DBPRO_P842181_TEAM_INBOX_VISIBLE__)return;
window.__DBPRO_P842181_TEAM_INBOX_VISIBLE__=true;
var BUILD='P84.21.84';
var lastRows=[];
var selected='all';
var openCards={};
function $(id){return document.getElementById(id)}
function lang(){return String(localStorage.getItem('dbproLang')||localStorage.getItem('deckBuilderLanguageV31')||document.documentElement.lang||'pt').toLowerCase()}
function isPT(){return lang().indexOf('pt')===0}
function t(pt,en){return isPT()?pt:en}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function titleCase(v){var s=String(v==null?'':v).trim();return s?s.charAt(0).toUpperCase()+s.slice(1):s}
function arr(v){return Array.isArray(v)?v:[]}
function calc(w){if(!w||!w.clock_in||!w.clock_out)return 0;var a=String(w.clock_in).split(':').map(Number),b=String(w.clock_out).split(':').map(Number);if(a.length<2||b.length<2)return 0;var m=(b[0]*60+b[1])-(a[0]*60+a[1]);if(m<0)m+=1440;return Math.max(0,(m-(Number(w.lunch_minutes)||0))/60)}
function fmt(h){return typeof window.dbproFormatHours==='function'?window.dbproFormatHours(h):((Math.round(h*100)/100)+' h')}
function teamName(r){return String(r.team_name||r.crew_name||r.team&&r.team.name||r.project||t('Equipe','Crew')).trim()}
function pendingRows(){var rows=Array.isArray(window.__dbproCrewPending)?window.__dbproCrewPending:lastRows;return arr(rows)}
function ensure(){
  var pane=$('ctTeamPane');
  if(!pane)return null;
  var box=$('dbproLeaderInboxPanel');
  if(box&&box.parentElement!==pane){box.remove();box=null}
  if(!box){
    box=document.createElement('section');
    box.id='dbproLeaderInboxPanel';
    box.className='dbpro-leader-inbox-panel ct-card no-print';
    box.innerHTML='<div class="dbpro-leader-inbox-head"><div><h2>'+t('Caixa de entrada da equipe','Team inbox')+'</h2><p>'+t('Receba, revise e importe os horários enviados pelos líderes.','Receive, review and import hours submitted by crew leaders.')+'</p></div><button type="button" id="dbproLeaderInboxRefresh" class="secondary">↻ '+t('Atualizar','Refresh')+'</button></div><div class="dbpro-leader-kpis"><div><span>'+t('Equipes','Crews')+'</span><b id="dbproLeaderInboxTeams">0</b></div><div><span>'+t('Novos envios','New submissions')+'</span><b id="dbproLeaderInboxCount">0</b></div><div><span>'+t('Horas recebidas','Received hours')+'</span><b id="dbproLeaderInboxHours">0h</b></div></div><div id="dbproLeaderInboxFilters" class="dbpro-leader-filters"></div><div id="dbproLeaderInboxList" class="dbpro-leader-inbox-list"><div class="dbpro-leader-empty">'+t('Toque em Atualizar para receber as horas.','Tap Refresh to receive hours.')+'</div></div>';
    pane.appendChild(box);
  }
  var refresh=$('dbproLeaderInboxRefresh');
  if(refresh&&!refresh.__p842181){
    refresh.__p842181=true;
    refresh.addEventListener('click',function(){
      refresh.disabled=true;refresh.textContent=t('Buscando...','Loading...');
      var p=typeof window.ctRefreshCloudSubmissions==='function'?window.ctRefreshCloudSubmissions():Promise.resolve();
      Promise.resolve(p).catch(function(e){console.error('[DB Pro '+BUILD+']',e)}).finally(function(){refresh.disabled=false;refresh.textContent='↻ '+t('Atualizar','Refresh');render()});
    });
  }
  return box;
}
function render(){
  var box=ensure();if(!box)return;
  var rows=pendingRows();lastRows=rows.slice();
  var teams=[],total=0;
  rows.forEach(function(r){var n=teamName(r);if(teams.indexOf(n)<0)teams.push(n);arr(r.workers).forEach(function(w){total+=calc(w)})});
  teams.sort();
  var a=$('dbproLeaderInboxTeams'),b=$('dbproLeaderInboxCount'),c=$('dbproLeaderInboxHours');
  if(a)a.textContent=String(teams.length);if(b)b.textContent=String(rows.length);if(c)c.textContent=fmt(total);
  if(selected!=='all'&&teams.indexOf(selected)<0)selected='all';
  var filters=$('dbproLeaderInboxFilters');
  if(filters){
    filters.innerHTML='<button type="button" class="'+(selected==='all'?'active':'')+'" data-team="all">'+t('Todas','All')+'</button>'+teams.map(function(n){return '<button type="button" class="'+(selected===n?'active':'')+'" data-team="'+esc(n)+'">'+esc(n)+'</button>'}).join('');
    filters.querySelectorAll('button').forEach(function(btn){btn.addEventListener('click',function(){selected=btn.getAttribute('data-team')||'all';render()})});
  }
  var shown=selected==='all'?rows:rows.filter(function(r){return teamName(r)===selected});
  var list=$('dbproLeaderInboxList');if(!list)return;
  if(!shown.length){list.innerHTML='<div class="dbpro-leader-empty">'+t('Nenhum novo registro de horas recebido.','No new time records received.')+'</div>';return}
  list.innerHTML=shown.map(function(r,index){
    var workers=arr(r.workers),sum=0;workers.forEach(function(w){sum+=calc(w)});
    var cardId=String(r.id||('row-'+index));
    if(typeof openCards[cardId]==='undefined')openCards[cardId]=(index===0);
    var isOpen=!!openCards[cardId];
    var project=titleCase(r.project||t('Obra não informada','Job not provided'));
    var leader=r.leader_name?titleCase(r.leader_name):'';
    return '<article class="dbpro-leader-message-card '+(isOpen?'is-open':'is-collapsed')+'" data-card-id="'+esc(cardId)+'">'
      +'<header><button type="button" class="dbpro-leader-card-toggle" data-toggle-card="'+esc(cardId)+'" aria-expanded="'+(isOpen?'true':'false')+'"><span class="dbpro-leader-card-main"><span class="dbpro-leader-topline"><span class="dbpro-leader-team">'+esc(teamName(r))+'</span><span class="dbpro-leader-status">'+t('Novo','New')+'</span></span><span class="dbpro-leader-title-row"><h3>'+esc(project)+'</h3><time>'+esc(r.work_date||'')+'</time></span><p class="dbpro-leader-meta">'+(leader?('👷 '+t('Líder','Leader')+': '+esc(leader)):('👷 '+t('Enviado pelo líder','Submitted by leader')))+'</p></span><span class="dbpro-leader-chevron" aria-hidden="true">⌄</span></button></header>'
      +'<div class="dbpro-leader-summary"><span>👥 '+workers.length+' '+t('funcionário(s)','worker(s)')+'</span><b>◷ '+fmt(sum)+'</b></div>'
      +'<div class="dbpro-leader-card-details">'
      +'<div class="dbpro-leader-workers">'+workers.map(function(w){return '<div class="dbpro-leader-worker"><strong>'+esc(w.helper_name||'—')+'</strong><span>'+esc(w.clock_in||'—')+' – '+esc(w.clock_out||'—')+'</span><small>'+t('Almoço','Lunch')+': '+(Number(w.lunch_minutes)||0)+' min</small><em>'+fmt(calc(w))+'</em></div>'}).join('')+'</div>'
      +'<footer><button type="button" class="primary" data-import-id="'+esc(r.id)+'">'+'↓ '+t('Importar horas','Import hours')+'</button></footer>'
      +'</div></article>';
  }).join('');
  list.querySelectorAll('[data-toggle-card]').forEach(function(btn){btn.addEventListener('click',function(){var id=btn.getAttribute('data-toggle-card');openCards[id]=!openCards[id];var card=btn.closest('.dbpro-leader-message-card');if(card){card.classList.toggle('is-open',openCards[id]);card.classList.toggle('is-collapsed',!openCards[id]);btn.setAttribute('aria-expanded',openCards[id]?'true':'false')}})});
  list.querySelectorAll('[data-import-id]').forEach(function(btn){btn.addEventListener('click',function(){var id=btn.getAttribute('data-import-id');if(typeof window.ctImportCrewSubmission==='function')window.ctImportCrewSubmission(id);else if(typeof window.ctApproveCrewSubmission==='function')window.ctApproveCrewSubmission(id)})});
}
function boot(){
  ensure();render();
  window.addEventListener('dbpro:crew-submissions',function(e){lastRows=e&&e.detail&&Array.isArray(e.detail.pending)?e.detail.pending:pendingRows();render()});
  var observer=new MutationObserver(function(){if(!$('dbproLeaderInboxPanel')){ensure();render()}});
  observer.observe(document.body,{childList:true,subtree:true});
  setTimeout(function(){ensure();render()},500);
  setTimeout(function(){ensure();render()},1600);
  window.DBPRO_BUILD=BUILD;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
