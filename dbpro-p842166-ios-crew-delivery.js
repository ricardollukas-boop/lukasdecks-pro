(function(){
'use strict';
var SUPABASE_URL='https://djklrjwuksrgjainhngi.supabase.co';
var SUPABASE_KEY='sb_publishable_Yc7z1LZkg_fmdqdSCz-e4g_KAPLOqoJ';
var QUEUE_KEY='dbproLeaderPendingV4166';
function $(id){return document.getElementById(id)}
function pt(){return String(localStorage.getItem('dbproLang')||localStorage.getItem('deckBuilderLanguageV31')||document.documentElement.lang||'').toLowerCase().indexOf('pt')===0}
function sleep(ms){return new Promise(function(resolve){setTimeout(resolve,ms)})}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function readQueue(){try{var a=JSON.parse(localStorage.getItem(QUEUE_KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function saveQueue(a){try{localStorage.setItem(QUEUE_KEY,JSON.stringify(a.slice(-20)))}catch(e){}}
function queue(item){var a=readQueue();var key=item&&item.payload&&item.payload.client_submission_id;if(key&&a.some(function(x){return x&&x.payload&&x.payload.client_submission_id===key}))return;a.push(item);saveQueue(a)}
function removeQueued(key){if(!key)return;saveQueue(readQueue().filter(function(x){return !(x&&x.payload&&x.payload.client_submission_id===key)}))}
function uid(){try{return crypto.randomUUID()}catch(e){return 'crew-'+Date.now()+'-'+Math.random().toString(16).slice(2)}}
function workers(portal){return Array.prototype.slice.call(portal.querySelectorAll('.cpOn:checked')).map(function(ch){var i=ch.dataset.i;function q(cls){return portal.querySelector(cls+'[data-i="'+i+'"]')}return{helper_id:(q('.cpHelperId')||{}).value||'',helper_name:(q('.cpHelperName')||{}).value||'',clock_in:(q('.cpIn')||{}).value||'',clock_out:(q('.cpOut')||{}).value||'',lunch_minutes:Number((q('.cpLunch')||{}).value)||0,notes:''}})}
function waitClient(){return new Promise(function(resolve){var n=0,t=setInterval(function(){if(window.DBP_SUPABASE_CLIENT||++n>50){clearInterval(t);resolve(window.DBP_SUPABASE_CLIENT||null)}},120)})}
async function sdkRpc(name,token,payload){var sb=await waitClient();if(!sb)throw new Error('server-unavailable');var r=await sb.rpc(name,{p_token:token,p_payload:payload});if(r.error)throw r.error;return r.data}
function xhrRpc(name,token,payload){return new Promise(function(resolve,reject){var xhr=new XMLHttpRequest();var done=false;var timer=setTimeout(function(){if(done)return;done=true;try{xhr.abort()}catch(e){}reject(new Error('timeout'))},15000);xhr.open('POST',SUPABASE_URL+'/rest/v1/rpc/'+encodeURIComponent(name),true);xhr.setRequestHeader('apikey',SUPABASE_KEY);xhr.setRequestHeader('Authorization','Bearer '+SUPABASE_KEY);xhr.setRequestHeader('Content-Type','application/json;charset=UTF-8');xhr.setRequestHeader('Accept','application/json');xhr.setRequestHeader('Prefer','return=representation');xhr.onreadystatechange=function(){if(xhr.readyState!==4||done)return;done=true;clearTimeout(timer);if(xhr.status>=200&&xhr.status<300){var out=xhr.responseText;try{out=out?JSON.parse(out):null}catch(e){}resolve(out)}else{var message='http-'+xhr.status;try{var body=JSON.parse(xhr.responseText||'{}');message=body.message||body.error_description||body.hint||message}catch(e){}var err=new Error(message);err.status=xhr.status;reject(err)}};xhr.onerror=function(){if(done)return;done=true;clearTimeout(timer);reject(new Error('network'))};xhr.ontimeout=function(){if(done)return;done=true;clearTimeout(timer);reject(new Error('timeout'))};try{xhr.send(JSON.stringify({p_token:token,p_payload:payload}))}catch(e){done=true;clearTimeout(timer);reject(e)}})}
function missingFunction(e){return /does not exist|Could not find the function|404/i.test(String(e&&e.message||e))}
async function deliver(token,payload){var last;
  for(var i=0;i<2;i++){
    try{return await sdkRpc('dbpro_submit_crew_day_v413',token,payload)}catch(e){last=e;if(missingFunction(e))break;if(i===0)await sleep(650)}
  }
  try{return await xhrRpc('dbpro_submit_crew_day_v413',token,payload)}catch(e){last=e;if(!missingFunction(e)){
    await sleep(500);try{return await xhrRpc('dbpro_submit_crew_day_v413',token,payload)}catch(e2){last=e2}
  }}
  try{return await xhrRpc('dbpro_submit_crew_day',token,payload)}catch(e){last=e}
  throw last||new Error('delivery-failed')
}
function success(msg,btn,data,id){var receipt='';if(typeof data==='string')receipt=data;else if(data&&typeof data==='object')receipt=data.receipt||data.id||'';receipt=String(receipt||id||'').slice(0,8).toUpperCase();if(msg)msg.innerHTML='<div class="cp-success"><b>'+(pt()?'Horas enviadas e confirmadas.':'Hours sent and confirmed.')+'</b><br>'+(pt()?'O administrador já pode receber este envio no DB Pro.':'The administrator can now receive this submission in DB Pro.')+(receipt?'<br><span class="v413-receipt">'+(pt()?'Comprovante: ':'Receipt: ')+esc(receipt)+'</span>':'')+'</div>';if(btn){btn.textContent=pt()?'Enviado':'Submitted';btn.disabled=true}removeQueued(id)}
function failure(msg,btn){if(msg)msg.innerHTML='<div class="cp-error"><b>'+(pt()?'Não foi possível confirmar o envio agora.':'The submission could not be confirmed right now.')+'</b><br>'+(pt()?'As horas estão salvas neste iPhone. Verifique a conexão e toque em “Tentar novamente”.':'The hours are saved on this iPhone. Check the connection and tap “Try again”.')+'</div>';if(btn){btn.disabled=false;btn.textContent=pt()?'Tentar novamente':'Try again'}}
async function submit(){var p=$('dbproCrewPortal');if(!p)return;var token=p.dataset.token||new URLSearchParams(location.search).get('crew_invite')||localStorage.getItem('dbproLeaderInviteToken')||'';var date=($('cpDate')||{}).value||'',project=(($('cpProject')||{}).value||'').trim(),notes=(($('cpNotes')||{}).value||'').trim(),list=workers(p),msg=$('cpMessage'),btn=$('cpSubmit');if(!token||!date||!project||!list.length){if(msg)msg.innerHTML='<div class="cp-error">'+(pt()?'Informe a data, a obra e selecione pelo menos uma pessoa.':'Enter the date, job, and select at least one person.')+'</div>';return}var existing=p.dataset.pendingSubmissionId||'';var id=existing||uid();p.dataset.pendingSubmissionId=id;var payload={work_date:date,project:project,notes:notes,submitted_by:'leader',workers:list,client_submission_id:id};if(btn){btn.disabled=true;btn.textContent=pt()?'Enviando...':'Sending...'}try{var data=await deliver(token,payload);success(msg,btn,data,id);p.dataset.pendingSubmissionId=''}catch(e){console.error('DB Pro iOS crew delivery',e);queue({token:token,payload:payload,created_at:new Date().toISOString()});failure(msg,btn)}}
function install(){window.dbproSubmitCrewDay=submit;var btn=$('cpSubmit');if(btn){btn.onclick=function(e){e.preventDefault();submit()}}}
function boot(){install();new MutationObserver(function(){setTimeout(install,0)}).observe(document.documentElement,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
