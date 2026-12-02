(function(){
'use strict';
if(window.__DBPRO_V1115_TEAM_STANDARD__)return;window.__DBPRO_V1115_TEAM_STANDARD__=true;
var active=false,index=0,paused=false,timer=null,frame=null,outline=null,bar=null,explain=null,currentEl=null,notice=null,blocker=null,token=0,savedState=null;
var steps=[
 {name:'View teams and links',sel:'#ctLeaderShareTop,.ct-main-action'},
 {name:'Team Summary',sel:'#crewtimePage .ct-dashboard'},
 {name:'Team members',sel:'#crewtimePage .ct-dashboard .ct-dash:nth-child(1)'},
 {name:'Hours this week',sel:'#crewtimePage .ct-dashboard .ct-dash:nth-child(2)'},
 {name:'Weekly payroll',sel:'#crewtimePage .ct-dashboard .ct-dash:nth-child(3)'},
 {name:'Active jobs',sel:'#crewtimePage .ct-dashboard .ct-dash:nth-child(4)'},
 {name:'Log hours',sel:'#crewtimePage .ct-tab[data-tab="entry"]'},
 {name:'Team',sel:'#crewtimePage .ct-tab[data-tab="team"]'},
 {name:'Reports',sel:'#crewtimePage .ct-tab[data-tab="reports"]'},
 {name:'People and submitted hours',sel:'#dbproV891TeamIntro'},
 {name:'Employees',sel:'#dbproV892EmployeesToggle'},
 {name:'Add employee',sel:'#ctTeamPane > .ct-card h3,#ctTeamPane > .ct-card h2,#ctTeamPane > .ct-card .ct-card-title'},
 {name:'Save employee',sel:'#ctSaveHelperBtn,#ctTeamPane > .ct-card .ct-actions .primary'},
 {name:'Registered employees',sel:'#ctHelperList,.ct-helper-list'},
 {name:'Search and filter',sel:'#ctHelperListTool,#ctHelperListToolbar,#ctTeamPane input[placeholder*="Pesquisar"],#ctTeamPane input[placeholder*="Search"]'},
 {name:'Work crews',sel:'#dbproV898CrewsToggle'},
 {name:'New crew',sel:'#ctInviteManager button.primary,#ctInviteManager .primary'},
 {name:'Created crew',sel:'#ctInviteList .dbpro-team-card:first-child'},
 {name:'Job and status',sel:'#ctInviteList .dbpro-team-card:first-child .dbpro-p842105-card-head'},
 {name:'Leader and members',sel:'#ctInviteList .dbpro-team-card:first-child .dbpro-p842105-summary'},
 {name:'Crew members',sel:'#ctInviteList .dbpro-team-card:first-child .dbpro-p842105-members'},
 {name:'Crew actions',sel:'#ctInviteList .dbpro-team-card:first-child .dbpro-p842105-actions'},
 {name:'Team inbox',sel:'#dbproV892InboxToggle'},
 {name:'Refresh submissions',sel:'#dbproRefreshHours'},
 {name:'Submission summary',sel:'#ctTeamInboxWrap .dbpro-hours-summary'},
 {name:'Inbox filters',sel:'#ctTeamInboxWrap #dbproTeamFilters'},
 {name:'Leader submissions',sel:'#ctTeamInboxWrap #dbproOrganizedHours'}
];
var lessons=[
 ['👥 View teams and links','Create job crews and share the leader’s exclusive access.','Keeps each job organized and its records correctly separated.','Use it when starting or reorganizing a job.'],
 ['📊 Team Summary','Shows the team’s key numbers in one place.','Makes it easier to track people, hours, payroll, and jobs.','Review it when entering this screen.'],
 ['👤 Team members','Shows how many employees are registered.','Helps confirm the current team size.','Use before creating a work crew.'],
 ['⏱️ Hours this week','Adds the hours recorded during the current week.','Lets you track accumulated work hours.','Review during the week and before payroll closes.'],
 ['💵 Weekly payroll','Shows the estimated amount to pay.','Helps forecast crew cost.','Review before paying employees.'],
 ['🏠 Active jobs','Shows how many jobs have crews or records.','Helps identify where your team is working.','Use when you have more than one job.'],
 ['🕒 Log hours','Opens manual work-hour entry.','Lets you add or correct hours directly.','Use when you need to record or adjust hours.'],
 ['👥 Team','Opens complete team management.','Centralizes crews, leaders, employees, and submissions.','Use to manage company personnel.'],
 ['📄 Reports','Opens hours and payroll reports.','Makes review, closing, and export easier.','Use at the end of the week, pay period, or month.'],
 ['✅ People and submitted hours','Brings employees and leader submissions together on this screen.','Keeps important data in one workflow.','Use to review records before closing payroll.'],
 ['🧑‍🔧 Employees','Expand this section to manage employee records.','Keeps the form and list organized.','Use when hiring or updating someone.'],
 ['➕ Add employee','Enter name, role, contact, and pay information.','Saves data for reuse in work records and reports.','Use when adding someone to the team.'],
 ['💾 Save employee','Confirms a new record or an update.','Ensures the data remains available in the app.','Tap after completing or editing the form.'],
 ['🧑‍🔧 Registered employees','Lists each person’s role, status, hours, and pay.','Lets you find, edit, activate, or remove records.','Use to keep the team up to date.'],
 ['🔎 Search and filter','Quickly find a registered employee.','Saves time as the list grows.','Use to find a specific employee.'],
 ['🏗️ Work crews','Organize a separate crew for each job.','Prevents mixing leaders, members, and work records.','Use after registering the employees who will join the crew.'],
 ['➕ New crew','Create a crew and select its leader and members.','Creates a dedicated structure for the job.','Use after the employees are registered.'],
 ['🗂️ Created crew','Each job appears in a single card.','Combines all crew information and actions.','Use to review or manage the crew.'],
 ['🏗️ Job and status','Shows the linked job and current status.','Helps quickly identify where the crew works.','Update it when the job changes stage.'],
 ['👷 Leader and members','Shows the responsible leader and total members.','Makes it easy to confirm the crew composition.','Review before sharing the link.'],
 ['👥 Crew members','Lists every member individually.','Prevents sending records to the wrong crew.','Review after adding or removing someone.'],
 ['⚙️ Crew actions','Lets you edit, send the link, or delete the crew.','Centralizes the card’s main actions.','Use as needed for the job.'],
 ['📥 Team inbox','Receives hours submitted by leaders.','Avoids entering every record manually.','Open daily or before payroll closes.'],
 ['🔄 Refresh submissions','Fetches the leaders’ latest submissions.','Keeps the inbox synchronized.','Use before reviewing hours.'],
 ['📊 Submission summary','Shows crews, pending items, and total submitted hours.','Helps quickly understand the volume of records.','Review after refreshing the inbox.'],
 ['🏷️ Inbox filters','Filter submissions by crew.','Makes it easier to review one job at a time.','Use when there are multiple crews.'],
 ['📨 Leader submissions','Shows each submitted work record for review and import.','Lets you verify job, date, and hours before accepting.','Review each card before importing.']
];
function page(){return document.getElementById('crewtimePage')}
function visibleTeam(){var p=page();return p&&!p.classList.contains('hidden')&&getComputedStyle(p).display!=='none'}
function visible(el){if(!el||!document.contains(el))return false;var r=el.getBoundingClientRect(),s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'&&r.width>10&&r.height>10}
function textTarget(words,root){
 root=root||page()||document;words=Array.isArray(words)?words:[words];
 var nodes=root.querySelectorAll('button,summary,h1,h2,h3,h4,strong,label,.ct-card,.dbpro-team-card,[role=button]');
 for(var i=0;i<nodes.length;i++){
  var txt=(nodes[i].textContent||'').replace(/\s+/g,' ').trim().toLowerCase();
  for(var j=0;j<words.length;j++)if(txt.indexOf(String(words[j]).toLowerCase())>=0&&visible(nodes[i]))return nodes[i];
 }
 return null;
}
function fallbackTarget(stepIndex){
 var p=page();if(!p)return null;
 var map={
  0:['ver equipes e links'],9:['pessoas e horas recebidas'],10:['funcionários'],11:['adicionar funcionário'],
  12:['salvar funcionário'],13:['funcionários cadastrados'],14:['pesquisar funcionário','filtros'],
  15:['equipes de trabalho'],16:['nova equipe'],22:['caixa de entrada da equipe'],23:['atualizar'],
  24:['recebidas','pendentes','horas'],25:['todas','chulé'],26:['dock final','envios dos líderes']
 };
 var byText=map[stepIndex]&&textTarget(map[stepIndex],p);if(byText)return byText;
 if(stepIndex>=17&&stepIndex<=21)return p.querySelector('#ctInviteList .dbpro-team-card:first-child')||p.querySelector('.dbpro-team-card');
 if(stepIndex>=10&&stepIndex<=14)return p.querySelector('#ctTeamPane .ct-card')||p.querySelector('#ctHelperList')||p.querySelector('.ct-helper-list');
 if(stepIndex>=22)return p.querySelector('#ctTeamInboxWrap')||p.querySelector('#dbproV892InboxToggle');
 return p.querySelector('.ct-pane.active')||p;
}
function query(sel,stepIndex){var p=page();if(!p)return null;var list=sel.split(',');for(var i=0;i<list.length;i++){var el=p.querySelector(list[i])||document.querySelector(list[i]);if(visible(el))return el}return fallbackTarget(stepIndex)}
function clearLegacy(){document.querySelectorAll('.dbpro-sg3-tour,.dbpro-sg3-overlay,.dbpro-v1034-coach,.dbpro-v1034-tour,.dbpro-v1034-outline,.dbpro-v1034-controls,.dbpro-v1034-lock,#dbproV892Guide,#dbproV892Coach,[class*="navigation-auto"],[class*="navegacao-auto"]').forEach(function(n){n.remove()});}
function lock(){
 savedState={htmlOverflow:document.documentElement.style.overflow||'',bodyOverflow:document.body.style.overflow||'',bodyPointer:document.body.style.pointerEvents||'',scrollX:window.scrollX||0,scrollY:window.scrollY||0};
 document.documentElement.classList.add('dbpro-guide-running','dbpro-tour-active');document.body.classList.add('dbpro-guide-running','dbpro-tour-active','dbpro-team-standard-running');
 blocker=document.createElement('div');blocker.id='dbproV1115TeamBlocker';blocker.style.cssText='position:fixed!important;inset:0!important;z-index:2147483638!important;background:rgba(10,31,52,.16)!important;pointer-events:auto!important;touch-action:none!important;overscroll-behavior:none!important';document.body.appendChild(blocker);
 notice=document.createElement('div');notice.id='dbproV1115TeamNotice';notice.style.cssText='position:fixed!important;left:14px!important;right:14px!important;top:max(10px,env(safe-area-inset-top))!important;z-index:2147483647!important;background:#082f5c!important;color:#fff!important;border-radius:20px!important;padding:20px 22px!important;box-shadow:0 12px 30px rgba(0,0,0,.25)!important;display:flex!important;gap:16px!important;align-items:center!important;font-family:system-ui!important';notice.innerHTML='<span style="font-size:42px">🔒</span><span><strong style="display:block;font-size:20px;line-height:1.2">Learning guide in progress</strong><small style="display:block;font-size:15px;line-height:1.35;font-weight:700;margin-top:5px">The screen is locked. Use only the guide controls.</small></span><span style="position:absolute;right:14px;top:10px;font-size:11px;font-weight:900;letter-spacing:.7px;background:rgba(255,255,255,.16);padding:4px 8px;border-radius:999px">GUIDED MODE</span>';document.body.appendChild(notice);
}
function unlock(){
 /* Limpeza total e idempotente: o guia Team compartilha a mesma engine visual
    com outros tutoriais, portanto qualquer camada/classe antiga também precisa sair. */
 blocker=notice=null;
 document.querySelectorAll([
  '#dbproV1115TeamBlocker','#dbproV1115TeamNotice','#dbproV1115TeamOutline',
  '#dbproV1115TeamControls','#dbproV1115TeamExplain',
  '.dbpro-sg3-overlay','.dbpro-sg3-tour','.dbpro-v1034-lock','.dbpro-v1034-outline',
  '.dbpro-v1034-controls','.dbpro-v1034-coach','.dbpro-v1034-tour',
  '#dbproV892Guide','#dbproV892Coach','[data-dbpro-guide-overlay="1"]'
 ].join(',')).forEach(function(n){n.remove()});
 var classes=['dbpro-team-standard-running','dbpro-guide-running','dbpro-tour-active','dbpro-guided-mode','dbpro-guide-lock','dbpro-smart-guide-running'];
 classes.forEach(function(c){document.body.classList.remove(c);document.documentElement.classList.remove(c)});
 document.querySelectorAll('[inert]').forEach(function(n){n.removeAttribute('inert');if(n.dataset)delete n.dataset.dbproGuideInert});
 document.querySelectorAll('[aria-hidden="true"]').forEach(function(n){if(n.id==='crewtimePage'||(n.closest&&n.closest('#crewtimePage')))n.removeAttribute('aria-hidden')});
 var p=page();if(p){p.style.removeProperty('pointer-events');p.style.removeProperty('touch-action');p.style.removeProperty('user-select');p.removeAttribute('aria-hidden');p.removeAttribute('inert')}
 if(savedState){document.documentElement.style.overflow=savedState.htmlOverflow;document.body.style.overflow=savedState.bodyOverflow;}
 else{document.documentElement.style.removeProperty('overflow');document.body.style.removeProperty('overflow')}
 ['pointer-events','touch-action','overscroll-behavior','position','top','left','right','width','height','user-select'].forEach(function(prop){document.body.style.removeProperty(prop)});
 ['pointer-events','touch-action','overscroll-behavior'].forEach(function(prop){document.documentElement.style.removeProperty(prop)});
 savedState=null;
 /* Reaplica em dois frames para vencer MutationObservers/handlers legados que
    tentam recolocar o bloqueio logo após o encerramento. */
 requestAnimationFrame(function(){requestAnimationFrame(function(){
  document.body.style.pointerEvents='auto';
  if(p)p.style.pointerEvents='auto';
  setTimeout(function(){document.body.style.removeProperty('pointer-events');if(p)p.style.removeProperty('pointer-events')},60);
 })});
} 
function removeVisual(){cancelAnimationFrame(frame);if(outline)outline.remove();if(bar)bar.remove();if(explain)explain.remove();outline=bar=explain=currentEl=null}
function stop(){active=false;paused=false;token++;clearTimeout(timer);timer=null;removeVisual();unlock();window.dispatchEvent(new CustomEvent('dbpro-team-guide-ended'));}
function esc(v){return String(v==null?'':v).replace(/[&<>\"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]})}
function createExplanation(el){
 var l=lessons[index],pct=Math.round((index+1)/steps.length*100);
 explain=document.createElement('div');
 explain.id='dbproV1115TeamExplain';
 explain.setAttribute('data-dbpro-team-panel-card','1');
 explain.setAttribute('data-dbpro-guide-preserve-panel','1');
 explain.dataset.dbproP54Standardized='1';
 explain.style.cssText='position:fixed!important;left:50%!important;transform:translateX(-50%)!important;z-index:2147483647!important;width:min(calc(100vw - 18px),620px)!important;max-height:52vh!important;overflow:auto!important;box-sizing:border-box!important;padding:15px 17px 16px!important;border:2px solid #1687ff!important;border-radius:18px!important;background:#fff!important;color:#10213a!important;box-shadow:0 16px 38px rgba(0,0,0,.30),0 0 0 4px rgba(22,135,255,.14)!important;pointer-events:none!important;font-family:system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif!important;text-align:left!important;display:block!important;';
 explain.innerHTML=''
  +'<div style="display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;margin:0!important;color:#2678bd!important;font-size:14px!important;font-weight:900!important;letter-spacing:.05em!important;text-transform:uppercase!important;white-space:nowrap!important">'
  +'<span style="display:inline!important;width:auto!important">STEP '+(index+1)+' OF '+steps.length+'</span>'
  +'<strong style="display:inline!important;width:auto!important;font-size:14px!important;color:#2678bd!important">'+pct+'%</strong></div>'
  +'<div style="height:6px!important;margin:10px 0 14px!important;border-radius:999px!important;background:#e6eef7!important;overflow:hidden!important"><i style="display:block!important;height:100%!important;width:'+pct+'%!important;border-radius:inherit!important;background:#1687ff!important"></i></div>'
  +'<h3 style="display:block!important;margin:0 0 10px!important;font-size:25px!important;line-height:1.2!important;font-weight:900!important;color:#0b2345!important;white-space:normal!important;word-break:normal!important">'+esc(l[0])+'</h3>'
  +'<div class="dbpro-guide-info-block dbpro-guide-what"><b>📘 What it is</b><span>'+esc(l[1])+'</span></div>'
  +'<div class="dbpro-guide-info-block dbpro-guide-benefit"><b>✅ Benefit</b><span>'+esc(l[2])+'</span></div>'
  +'<div class="dbpro-guide-info-block dbpro-guide-when"><b>💡 When to use</b><span>'+esc(l[3])+'</span></div>';
 document.body.appendChild(explain);
 positionExplain(el)
}
function positionExplain(el){if(!explain||!el)return;var r=el.getBoundingClientRect(),nb=notice?notice.getBoundingClientRect().bottom:8,bt=bar?bar.getBoundingClientRect().top:innerHeight-90,g=14,top=r.bottom+g,h=Math.min(explain.scrollHeight,innerHeight*.46);if(top+h>bt-g)top=Math.max(nb+g,r.top-g-h);if(top<nb+g)top=Math.max(nb+g,bt-g-h);explain.style.top=top+'px'}
function controls(){bar=document.createElement('div');bar.id='dbproV1115TeamControls';bar.style.cssText='position:fixed!important;left:50%!important;bottom:max(14px,env(safe-area-inset-bottom))!important;transform:translateX(-50%)!important;z-index:2147483647!important;background:#0b2345!important;border-radius:999px!important;padding:7px 9px!important;display:flex!important;align-items:center!important;gap:8px!important;box-shadow:0 10px 28px rgba(0,0,0,.26)!important;pointer-events:auto!important;font:700 13px/1 system-ui!important';bar.innerHTML='<button data-back>←</button><button data-pause>Ⅱ</button><span>'+(index+1)+'/'+steps.length+'</span><button data-next>→</button><button data-close>×</button>';bar.querySelectorAll('button').forEach(function(b){b.style.cssText='width:46px!important;height:46px!important;border:0!important;border-radius:999px!important;background:#fff!important;color:#0b2345!important;font-size:20px!important;font-weight:900!important'});bar.querySelector('span').style.cssText='color:#fff!important;font-size:15px!important;font-weight:800!important;min-width:62px!important;text-align:center!important';document.body.appendChild(bar);bar.querySelector('[data-back]').onclick=function(){show(index-1)};bar.querySelector('[data-pause]').onclick=function(){paused=!paused;this.textContent=paused?'▶':'Ⅱ';if(!paused)schedule()};bar.querySelector('[data-next]').onclick=function(e){if(e){e.preventDefault();e.stopPropagation()}clearTimeout(timer);token++;if(index>=steps.length-1)finish();else show(index+1)};bar.querySelector('[data-close]').onclick=stop;}
function place(){if(!active||!outline||!currentEl)return;var r=currentEl.getBoundingClientRect(),p=7;outline.style.left=Math.max(4,r.left-p)+'px';outline.style.top=Math.max(4,r.top-p)+'px';outline.style.width=Math.min(innerWidth-8,r.width+p*2)+'px';outline.style.height=(r.height+p*2)+'px';outline.style.opacity=(r.bottom>0&&r.top<innerHeight)?'1':'0';positionExplain(currentEl);frame=requestAnimationFrame(place)}
function schedule(){
 clearTimeout(timer);
 if(paused||!active)return;
 timer=setTimeout(function(){
  if(!active||paused)return;
  if(index===steps.length-1)finish();
  else show(index+1);
 },5000);
}
function createOutline(el){currentEl=el;outline=document.createElement('div');outline.id='dbproV1115TeamOutline';outline.style.cssText='position:fixed!important;z-index:2147483646!important;border:3px solid #1687ff!important;border-radius:17px!important;box-shadow:0 0 0 4px rgba(22,135,255,.18),0 10px 30px rgba(2,42,86,.24)!important;pointer-events:none!important;transition:left .22s,top .22s,width .22s,height .22s!important';document.body.appendChild(outline);controls();createExplanation(el);place();schedule()}
function activateTabForStep(i){
 var p=page();if(!p)return 0;
 var tabName=null;
 /* Passos 7, 8 e 9 apresentam cada aba principal.
    Os passos 10 em diante pertencem ao conteúdo interno da aba Team. */
 if(i===6)tabName='entry';
 else if(i===7||i>=9)tabName='team';
 else if(i===8)tabName='reports';
 if(!tabName)return 0;

 var tab=p.querySelector('.ct-tab[data-tab="'+tabName+'"]');
 if(!tab)return 0;
 var already=tab.classList.contains('active')||tab.getAttribute('aria-selected')==='true';
 if(!already){
   tab.click();
   return 420;
 }
 return 80;
}
function prepareStep(i){
 var p=page();if(!p)return;
 if(i>=9&&typeof window.ctOpenTab==='function')window.ctOpenTab('team');
 if(i>=15&&i<=21){
  var crews=document.getElementById('dbproV898CrewsToggle'),body=document.getElementById('dbproV898CrewsBody');
  if(crews&&crews.getAttribute('aria-expanded')==='false')crews.click();
  if(body){body.hidden=false;body.style.display='block'}
  var card=document.querySelector('#ctInviteList .dbpro-team-card:first-child');
  if(card){var cb=card.querySelector('.dbpro-p842105-toggle');if(cb&&cb.getAttribute('aria-expanded')==='false')cb.click()}
 }
 if(i>=10&&i<=14){
  var emp=document.getElementById('dbproV892EmployeesToggle');
  if(emp&&emp.getAttribute('aria-expanded')==='false')emp.click();
  var employeeCard=document.querySelector('#ctTeamPane > .ct-card');
  if(employeeCard)employeeCard.classList.remove('dbpro-v892-section-collapsed');
 }
 if(i>=22){
  var inbox=document.getElementById('dbproV892InboxToggle');
  if(inbox&&inbox.getAttribute('aria-expanded')==='false')inbox.click();
  var wrap=document.getElementById('ctTeamInboxWrap');if(wrap){wrap.hidden=false;wrap.removeAttribute('aria-hidden');wrap.style.display='block'}
  var inboxCard=wrap&&wrap.querySelector('.ct-card');if(inboxCard)inboxCard.classList.remove('dbpro-v892-section-collapsed');
 }
}
function show(i){
 if(!active)return;
 clearTimeout(timer);
 i=Math.max(0,Math.min(i,steps.length-1));
 prepareStep(i);
 var t=++token,attempt=0;
 var tabDelay=activateTabForStep(i);
 /* O último passo aponta primeiro para o cabeçalho sempre visível da Caixa of entrada.
    Isso evita que o guia fique preso no passo 13 quando o conteúdo da caixa está recolhido
    ou ainda está sendo movido para dentro da aba Team por outro módulo. */
 if(i===steps.length-1){
  var inboxToggle=document.getElementById('dbproV892InboxToggle');
  var inboxWrap=document.getElementById('ctTeamInboxWrap');
  if(inboxWrap)inboxWrap.removeAttribute('aria-hidden');
  if(inboxToggle){
   inboxToggle.style.removeProperty('display');
   inboxToggle.style.removeProperty('visibility');
  }
 }

 setTimeout(function locate(){
  if(!active||t!==token)return;
  var el=query(steps[i].sel,i);
  attempt++;

  if(!el){
   /* Nunca encerra antecipadamente apenas porque a aba ainda está renderizando.
      Aguarda mais tempo após uma troca of aba antes de considerar o alvo ausente. */
   if(attempt>24){
    el=fallbackTarget(i);
    if(!el||!visible(el)){
     /* Um alvo removido por atualização de layout nunca pode travar o tutorial.
        Avança para o próximo passo válido; no último, conclui normalmente. */
     if(i<steps.length-1)return show(i+1);
     return finish();
    }
   }else return setTimeout(locate,120);
  }

  var r=el.getBoundingClientRect();
  function commit(){
   if(!active||t!==token)return;
   removeVisual();
   index=i;
   createOutline(el);
  }
  if(r.top>105&&r.bottom<innerHeight-110)commit();
  else{
   el.scrollIntoView({behavior:'smooth',block:'center'});
   setTimeout(commit,360);
  }
 },tabDelay);
}
function finish(){
 stop();
 document.querySelectorAll('#dbproV1115TeamDone').forEach(function(n){n.remove()});
 var d=document.createElement('div');d.id='dbproV1115TeamDone';d.style.cssText='position:fixed;left:16px;right:16px;bottom:max(20px,env(safe-area-inset-bottom));z-index:2147483647;background:#fff;border:4px solid #0798ef;border-radius:24px;padding:18px;box-shadow:0 16px 38px rgba(0,0,0,.28);text-align:center;color:#102a43;pointer-events:auto;touch-action:manipulation';
 d.innerHTML='<strong style="display:block;font-size:22px;margin-bottom:6px">Training completed</strong><span style="display:block;font-size:16px;margin-bottom:14px">You reviewed the main functions on the Team screen.</span><button type="button" style="border:0;border-radius:14px;background:#062b52;color:#fff;font-weight:800;font-size:16px;padding:12px 20px;min-width:150px;touch-action:manipulation">Continue</button>';
 document.body.appendChild(d);
 function closeDone(e){if(e){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation()}d.remove();unlock();setTimeout(unlock,80);setTimeout(unlock,240);requestAnimationFrame(function(){var p=page();if(p){p.style.removeProperty('pointer-events');p.removeAttribute('aria-hidden');p.removeAttribute('inert')}try{window.scrollTo(savedState?savedState.scrollX:window.scrollX,savedState?savedState.scrollY:window.scrollY)}catch(_){}})}
 var doneBtn=d.querySelector('button');doneBtn.addEventListener('click',closeDone,{once:true});doneBtn.addEventListener('pointerup',function(e){if(e.pointerType==='touch')closeDone(e)},{once:true});
 setTimeout(unlock,60);
} 
function start(){stop();clearLegacy();active=true;index=0;paused=false;lock();show(0)}
window.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.dbpro-v1034-layer [data-start]');if(!b||!visibleTeam())return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();var layer=b.closest('.dbpro-v1034-layer');if(layer)layer.remove();start()},true);
window.addEventListener('pageshow',function(){if(!active)unlock()});document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&!active)unlock()});
function emergencyUnlock(){if(active)return;var stuck=document.querySelector('#dbproV1115TeamBlocker,#dbproV1115TeamNotice,.dbpro-v1034-lock,.dbpro-sg3-overlay');if(stuck||document.body.classList.contains('dbpro-guide-running')||document.documentElement.classList.contains('dbpro-guide-running'))unlock()}
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#dbproV1115TeamDone button'))setTimeout(emergencyUnlock,120)},true);
setInterval(emergencyUnlock,1500);
window.DBPRO_TEAM_STANDARD_V1115={start:start,stop:stop,steps:steps};
})();
