(function(){
'use strict';
var BUILD='P84.21.74';
function $(id){return document.getElementById(id)}
function lang(){return String(localStorage.getItem('dbproLang')||localStorage.getItem('deckBuilderLanguageV31')||document.documentElement.lang||'pt').toLowerCase()}
function pt(){return lang().indexOf('pt')===0}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function load(k){try{var v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v:[]}catch(e){return[]}}
function normalize(data){
  if(data==null)return[];
  if(Array.isArray(data))return data;
  if(typeof data==='string'){try{return normalize(JSON.parse(data))}catch(e){return[]}}
  if(typeof data==='object'){
    if(Array.isArray(data.rows))return data.rows;
    if(Array.isArray(data.data))return data.data;
    if(Array.isArray(data.submissions))return data.submissions;
    if(data.id)return[data];
  }
  return[];
}
function uniq(rows){var map=new Map();(rows||[]).forEach(function(r){if(r&&r.id)map.set(String(r.id),r)});return Array.from(map.values()).sort(function(a,b){return String(b.created_at||'').localeCompare(String(a.created_at||''))})}
async function client(){for(var i=0;i<80;i++){if(window.DBP_SUPABASE_CLIENT)return window.DBP_SUPABASE_CLIENT;await new Promise(function(r){setTimeout(r,100)})}throw new Error(pt()?'Servidor indisponível.':'Server unavailable.')}
async function session(sb){var r=await sb.auth.getSession();var s=r&&r.data&&r.data.session;if(!s){try{var rr=await sb.auth.refreshSession();s=rr&&rr.data&&rr.data.session}catch(e){}}if(!s||!s.user)throw new Error(pt()?'Sua sessão expirou. Entre novamente para receber as horas.':'Your session expired. Sign in again to receive hours.');return s}
async function call(sb,name){
  try{
    var r=await sb.rpc(name);
    if(r&&r.error)throw r.error;
    return {name:name,rows:normalize(r&&r.data),error:null};
  }catch(e){
    console.warn('[DB Pro '+BUILD+'] '+name,e);
    return {name:name,rows:[],error:e};
  }
}
async function fetchRows(){
  var sb=await client();
  await session(sb);
  var names=['dbpro_list_crew_messages_v417','dbpro_list_crew_messages_v416','dbpro_list_crew_submissions_v413','dbpro_list_crew_submissions_v322','dbpro_list_crew_submissions'];
  var all=[],results=[];
  for(var i=0;i<names.length;i++){
    var result=await call(sb,names[i]);
    results.push(result);
    if(result.rows.length)all=all.concat(result.rows);
  }
  var rows=uniq(all);
  window.__dbproCrewReceiveDiagnostics={build:BUILD,results:results.map(function(x){return{name:x.name,count:x.rows.length,error:x.error?String(x.error.message||x.error):''}}),count:rows.length,at:new Date().toISOString()};
  if(results.every(function(x){return !!x.error}))throw new Error(pt()?'Não foi possível consultar o servidor. Tente novamente.':'Could not query the server. Please try again.');
  return rows;
}
function totalHours(workers){
  return (workers||[]).reduce(function(sum,w){
    function mins(v){var p=String(v||'').match(/^(\d{1,2}):(\d{2})$/);return p&&+p[1]<24&&+p[2]<60?(+p[1]*60+ +p[2]):NaN}
    var start=mins(w.clock_in),end=mins(w.clock_out),lunch=Number(w.lunch_minutes||0);
    if(!Number.isFinite(start)||!Number.isFinite(end)||!Number.isFinite(lunch)||lunch<0)return sum;
    if(end<start)end+=1440;
    return sum+Math.max(0,end-start-lunch)/60;
  },0);
}
function render(rows){
  var box=$('ctCloudSubmissions');if(!box)return;
  var imported=new Set(load('dbproCrewImportedV1').map(String));
  var pending=rows.filter(function(r){return !imported.has(String(r.id))&&String(r.review_status||'pending')!=='rejected'&&!r.imported_at});
  window.__dbproCrewPending=pending;
  box.innerHTML=pending.length?pending.map(function(r){
    var workers=normalize(r.workers),hours=totalHours(workers);
    return '<div class="ct-sync-row" style="display:block"><div><b>'+esc(r.team_name||r.project||(pt()?'Equipe':'Crew'))+'</b> <span class="ct-submission-badge">'+esc(r.work_date||'')+'</span><small>'+esc(r.project||'')+' · '+workers.length+' '+(pt()?'pessoa(s)':'worker(s)')+' · '+hours.toFixed(2)+' h</small></div><div class="ct-v322-status">'+(pt()?'Aguardando sua aprovação antes de entrar na folha.':'Waiting for your approval before payroll.')+'</div><div class="ct-v322-actions"><button class="secondary ct-mini wide" onclick="ctToggleSubmissionDetail&&ctToggleSubmissionDetail(\''+esc(r.id)+'\')">'+(pt()?'Ver detalhes':'View details')+'</button><button class="ct-approve ct-mini" onclick="ctApproveCrewSubmission?ctApproveCrewSubmission(\''+esc(r.id)+'\'):ctImportCrewSubmission(\''+esc(r.id)+'\')">✓ '+(pt()?'Aprovar e importar':'Approve & import')+'</button></div></div>';
  }).join(''):'<div class="ct-empty">'+(pt()?'Nenhum envio novo encontrado.':'No new submissions found.')+'</div>';
  try{
    var count=$('dbproHoursSubmissions');if(count)count.textContent=String(pending.length);
    var c2=$('v416Count');if(c2)c2.textContent=String(pending.length);
    var teams=new Set(pending.map(function(r){return String(r.team_id||r.team_name||'')}));
    var tc=$('dbproHoursTeams');if(tc)tc.textContent=String(teams.size);
    var total=pending.reduce(function(s,r){return s+totalHours(normalize(r.workers))},0);
    var th=$('dbproHoursTotal');if(th)th.textContent=total.toFixed(2)+' h';
  }catch(e){}
}
async function receive(){
  var box=$('ctCloudSubmissions');
  if(box)box.innerHTML='<div class="ct-empty">'+(pt()?'Buscando horas recebidas...':'Loading received hours...')+'</div>';
  try{var rows=await fetchRows();render(rows);return rows}
  catch(e){console.error('[DB Pro '+BUILD+'] admin receive',e);if(box)box.innerHTML='<div class="cp-error"><b>'+(pt()?'Não foi possível receber as horas.':'Could not receive the hours.')+'</b><br>'+esc(e.message||e)+'</div>';throw e}
}
function install(){
  window.ctRefreshCloudSubmissions=receive;
  window.dbproReceiveLeaderMessages=receive;
  var b=$('dbproRefreshHours');if(b&&!b.__p842174){b.__p842174=true;b.onclick=function(e){e&&e.preventDefault();receive().catch(function(){})}};
  var v=$('v416Refresh');if(v&&!v.__p842174){v.__p842174=true;v.onclick=function(e){e&&e.preventDefault();receive().catch(function(){})}};
}
function boot(){
  install();
  setTimeout(install,500);
  setTimeout(function(){receive().catch(function(){})},1200);
  new MutationObserver(function(){setTimeout(install,0)}).observe(document.documentElement,{childList:true,subtree:true});
  window.DBPRO_BUILD=BUILD;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
