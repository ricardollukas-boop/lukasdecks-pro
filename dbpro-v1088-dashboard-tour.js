(function(){
  'use strict';

  var index=0, paused=false, steps=[], spot=null, bar=null, blocker=null, notice=null, explain=null, finish=null, raf=0, active=false;
  var runToken=0, direction=1;
  var dwellMs=7000; // Tempo mínimo padronizado para Android e iOS
  var $=function(s,r){return (r||document).querySelector(s)};
  var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

  function mounted(el){
    if(!el||!document.documentElement.contains(el))return false;
    var cs=getComputedStyle(el);
    return cs.display!=='none'&&cs.visibility!=='hidden';
  }
  function usable(el){
    if(!mounted(el))return false;
    var r=el.getBoundingClientRect();
    return r.width>12&&r.height>12;
  }
  function findIntelligence(page){
    page=page||$('#dashboardPage');
    if(!page)return null;
    // O section externo não é substituído quando os dados do painel atualizam.
    var root=page.querySelector('.dbpro-intelligence');
    if(root)return root;
    var card=page.querySelector('.dbpro-intelligence-card');
    if(card)return card.parentElement&&card.parentElement.closest('.dbpro-intelligence')||card;
    // Fallback por texto para não depender of classes futuras.
    var nodes=page.querySelectorAll('section,div');
    for(var i=0;i<nodes.length;i++){
      var text=(nodes[i].textContent||'').toLowerCase();
      if((text.indexOf('central of inteligência')>=0||text.indexOf('intelligence center')>=0) && usable(nodes[i])){
        return nodes[i].closest('.dbpro-intelligence')||nodes[i];
      }
    }
    return null;
  }
  function fingerprint(el){
    if(!el)return {};
    return {
      route: el.getAttribute&&el.getAttribute('data-route')||'',
      text: ((el.textContent||'').replace(/\s+/g,' ').trim()).slice(0,120)
    };
  }
  function uniquePush(out,el,key,selector){
    if(!el&&!selector)return;
    if(el&&!mounted(el)&&!selector)return;
    for(var i=0;i<out.length;i++){if((el&&out[i].el===el)||(key&&out[i].key===key))return}
    var fp=fingerprint(el);
    out.push({el:el||null,key:key||'',selector:selector||'',route:fp.route,text:fp.text});
  }
  function selectorAt(base,i){ return base+':nth-of-type('+(i+1)+')'; }
  function resolveStep(step,page){
    if(!step)return null;
    page=page||$('#dashboardPage')||document;
    if(usable(step.el))return step.el;

    // As ações da Central são reconstruídas pelo painel. Reencontra pelo data-route
    // ou pelo texto original, sem mudar a ordem nem o mecanismo do contorno.
    if(step.route){
      var actions=$$('.dbpro-intelligence .dbpro-action-item',page);
      for(var a=0;a<actions.length;a++){
        if(actions[a].getAttribute('data-route')===step.route){step.el=actions[a];return actions[a]}
      }
    }
    if(step.text&&step.key&&step.key.indexOf('intelligence-')===0){
      var candidates=$$('.dbpro-intelligence .dbpro-action-item,.dbpro-intelligence .dbpro-today-stat,.dbpro-intelligence .dbpro-intelligence-head',page);
      for(var i=0;i<candidates.length;i++){
        var txt=((candidates[i].textContent||'').replace(/\s+/g,' ').trim()).slice(0,120);
        if(txt===step.text){step.el=candidates[i];return candidates[i]}
      }
    }
    if(step.selector){
      var el=$(step.selector,page);
      if(el){step.el=el;return el}
    }
    return step.el||null;
  }
  function build(){
    var out=[],page=$('#dashboardPage');
    if(!page)return out;

    // Ordem visual exata do Dashboard. Elementos fora da tela também entram na sequência.
    $$('.dash-stats .dash-stat',page).forEach(function(el,i){uniquePush(out,el,'stat-'+i,selectorAt('.dash-stats .dash-stat',i))});

    // Central of Inteligência: cada opção é uma etapa real do tutorial.
    // Não alteramos o mecanismo do contorno azul; apenas corrigimos a lista de alvos.
    var intelligence=findIntelligence(page);
    var intelligenceHead=intelligence&&intelligence.querySelector('.dbpro-intelligence-head');
    uniquePush(out,intelligenceHead,'intelligence-head','.dbpro-intelligence .dbpro-intelligence-head');
    $$('.dbpro-intelligence .dbpro-action-item',page).forEach(function(el,i){
      uniquePush(out,el,'intelligence-action-'+i,el.getAttribute('data-route')?'.dbpro-intelligence .dbpro-action-item[data-route="'+el.getAttribute('data-route').replace(/"/g,'\\"')+'"]':'.dbpro-intelligence .dbpro-action-item:nth-of-type('+(i+1)+')');
    });
    $$('.dbpro-intelligence .dbpro-today-stat',page).forEach(function(el,i){
      uniquePush(out,el,'intelligence-stat-'+i,'.dbpro-intelligence .dbpro-today-stat:nth-of-type('+(i+1)+')');
    });

    uniquePush(out,$('.status-command .dash-card-head',page),'status-head','.status-command .dash-card-head');
    $$('#dashStatusGrid .status-tile',page).forEach(function(el,i){uniquePush(out,el,'status-'+i,selectorAt('#dashStatusGrid .status-tile',i))});
    // P84.22.61 — Quick Access is now a first-class Dashboard guide step.
    // Keep the legacy Quick Actions selectors as fallbacks for older cached layouts,
    // but prefer the current personalized Quick Access section.
    uniquePush(out,$('#dbproQuickAccess',page),'quick-access','#dbproQuickAccess');
    uniquePush(out,$('.quick-command .dash-card-head',page),'quick-head','.quick-command .dash-card-head');
    $$('.dash-actions .action-tile',page).forEach(function(el,i){uniquePush(out,el,'action-'+i,selectorAt('.dash-actions .action-tile',i))});
    uniquePush(out,$('.recent-card .dash-card-head',page),'recent-head','.recent-card .dash-card-head');
    $$('#recent .dash-project-row,#recent .project-row',page).forEach(function(el,i){uniquePush(out,el,'recent-'+i,'#recent .dash-project-row:nth-of-type('+(i+1)+'),#recent .project-row:nth-of-type('+(i+1)+')')});
    return out;
  }

  function cleanLabel(text){
    return String(text||'').replace(/\s+/g,' ').trim();
  }
  function directText(el,selectors){
    if(!el)return '';
    for(var i=0;i<selectors.length;i++){
      var node=el.querySelector&&el.querySelector(selectors[i]);
      if(node){
        var value=cleanLabel(node.textContent);
        if(value)return value;
      }
    }
    return '';
  }
  function semanticLabel(step,el){
    var key=(step&&step.key)||'';
    var value='';
    if(key.indexOf('intelligence-action-')===0){
      value=directText(el,['strong','h3','h4','.title','.dbpro-action-title','span:not(.icon)']);
    }else if(key.indexOf('intelligence-stat-')===0){
      value=directText(el,['small','.label','strong','h4']);
    }else if(key.indexOf('status-')===0){
      value=directText(el,['strong','.status-name','.label','span']);
    }else if(key.indexOf('action-')===0){
      value=directText(el,['strong','h3','h4','.action-title','.label']);
    }else if(key.indexOf('recent-')===0){
      value=directText(el,['strong','h3','h4','.project-name','.title']);
    }
    if(!value)value=cleanLabel(el&&el.textContent);
    return value
      .replace(/(?:Revise|Necessário|Mostra|Toque|Saldo|Valor|Pagamentos|Obras)\b.*$/i,'')
      .replace(/[\s:–—-]*\d+(?:[.,]\d+)?\s*(?:%|\/\d+)?\s*$/g,'')
      .replace(/\b\d+(?:[.,]\d+)?\s*(?:%|\/\d+)?\b/g,' ')
      .replace(/\s+/g,' ').trim();
  }
  function normalizedLabel(value){
    return cleanLabel(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  }
  function mappedInfo(label,map,fallback){
    var normalized=normalizedLabel(label);
    var keys=Object.keys(map);
    for(var i=0;i<keys.length;i++){
      if(normalized.indexOf(keys[i])>=0)return map[keys[i]];
    }
    return fallback;
  }

  function dbproEnglishGuideText(value, kind){
    value=String(value||'').trim();
    var exact={
      'PASSO':'STEP','DE':'OF','Projetos Ativos':'Active Projects','Total Vendido':'Total Sold',
      'Total em Tempo Real':'Live Total','Calculadora de Lucro do Deck':'Deck Profit Calculator',
      'Calculadora de Lucro do Deck':'Deck Profit Calculator','Ver equipes e links':'View Teams and Links',
      'O que é':'What it is','Benefício':'Benefit','Quando usar':'When to use',
      'Indicador do painel':'Dashboard Indicator','Central of Inteligência':'Intelligence Center',
      'Central de Inteligência':'Intelligence Center','Status dos Projetos':'Project Status',
      'Ações rápidas':'Quick Actions','Projetos recentes':'Recent Projects','Resumo financeiro':'Financial Summary',
      'Pendente':'Pending','Agendado':'Scheduled','Em andamento':'In Progress','Finalizando':'Finishing',
      'Finalizado':'Completed','Pagamento':'Payment','Pago':'Paid','Equipe ativa':'Active Team',
      'Orçamentos':'Estimates','Saldos abertos':'Open Balances','Novo orçamento':'New Estimate',
      'Criar invoice':'Create Invoice','Pagamentos':'Payments','Calculadora de lucro':'Profit Calculator',
      'Desenho do deck':'Deck Drawing','Projeto recente':'Recent Project'
    };
    return exact[value]||value;
  }

  function explanationFor(step,el){
    var key=(step&&step.key)||'';
    var label=dbproEnglishGuideText(semanticLabel(step,el),'title');
    var title='',description='',benefit='',whenUse='';

    if(key.indexOf('stat-')===0){
      var n=parseInt(key.split('-')[1],10)||0;
      var stats=[
        {title:'📁 Active Projects',description:'Shows how many projects are currently active in your business.',benefit:'Helps you monitor workload and avoid taking on more jobs than your team can handle.',whenUse:'Review it when planning the schedule or checking current capacity.'},
        {title:'💼 Total Sold',description:'Shows the total contracted value of the projects and estimates recorded in DB Pro.',benefit:'Lets you monitor sales performance without opening each project individually.',whenUse:'Review it when checking sales goals, signed work, or overall business volume.'},
        {title:'✅ Payments Received',description:'Shows the total amount already received from customers, including partial and final payments.',benefit:'Makes it easier to confirm cash flow and verify recorded deposits.',whenUse:'Review it when closing the day or reconciling customer payments.'},
        {title:'🧾 Outstanding Balance',description:'Shows the total amount customers still owe across active projects.',benefit:'Helps identify pending collections and protect your cash flow.',whenUse:'Review it before contacting customers or planning upcoming expenses.'},
        {title:'📊 Average per Project',description:'Shows the average value of your recorded projects.',benefit:'Helps compare jobs and evaluate whether your pricing is improving over time.',whenUse:'Use it when reviewing pricing strategy and business performance.'}
      ];
      var stat=stats[n]||{title:'📊 Dashboard Indicator',description:'Summarizes an important business metric.',benefit:'Keeps key information visible for faster decisions.',whenUse:'Review it whenever you check business performance.'};
      title=stat.title;description=stat.description;benefit=stat.benefit;whenUse=stat.whenUse;
    }else if(key==='intelligence-head'){
      title='🧠 Intelligence Center';
      description='Brings together alerts, recommended actions, and important business indicators in one place.';
      benefit='Helps you notice pending tasks, account issues, collections, and other items that need attention.';
      whenUse='Review it at the beginning of the day and before finishing work.';
    }else if(key.indexOf('intelligence-action-')===0){
      title=label?'📌 '+label:'📌 Recommended Action';
      description='Opens the exact feature recommended by the Intelligence Center.';
      benefit='Takes you directly to the task that needs attention without searching through menus.';
      whenUse='Use it when you are ready to resolve the highlighted recommendation.';
    }else if(key.indexOf('intelligence-stat-')===0){
      var intelligenceMap={
        'active projects':{title:'📊 Active Projects',description:'Shows how many jobs are currently active or being tracked.',benefit:'Helps balance workload and quickly identify open jobs.',whenUse:'Review it when organizing the schedule or assigning team activities.'},
        'active team':{title:'👷 Active Team',description:'Shows how many employees or crews are currently active.',benefit:'Helps confirm that enough labor is available for ongoing projects.',whenUse:'Review it before planning the day or starting another project.'},
        'estimates':{title:'📝 Estimates',description:'Shows the number of saved estimates that are still being tracked.',benefit:'Helps you follow sales opportunities and proposals that need a response.',whenUse:'Review it when following up with customers or checking pending proposals.'},
        'open balances':{title:'💳 Open Balances',description:'Shows how many projects still have unpaid customer balances.',benefit:'Helps identify outstanding collections and protect cash flow.',whenUse:'Review it before contacting customers or planning expenses.'}
      };
      var info=mappedInfo(label,intelligenceMap,{title:label?'📊 '+label:'📊 Intelligence Indicator',description:'Summarizes an important operational indicator.',benefit:'Shows where your business may need attention.',whenUse:'Review it whenever Dashboard data is updated.'});
      title=info.title;description=info.description;benefit=info.benefit;whenUse=info.whenUse;
    }else if(key==='status-head'){
      title='🗂️ Project Status';
      description='Organizes projects by stage so you can quickly understand where each job stands.';
      benefit='Makes delays, next actions, and completed work easier to identify.';
      whenUse='Use it while planning the day or updating project progress.';
    }else if(key.indexOf('status-')===0){
      var statusMap={
        'pending':{description:'Shows projects that are waiting for confirmation, details, or a next action.',benefit:'Prevents early-stage opportunities and tasks from being forgotten.',whenUse:'Use it to review what still needs confirmation or a start date.'},
        'scheduled':{description:'Shows projects that already have a scheduled start or work date.',benefit:'Helps coordinate the calendar, materials, and crew availability.',whenUse:'Review it while preparing upcoming work.'},
        'in progress':{description:'Shows projects that are currently being built or actively worked on.',benefit:'Makes active workload and crew progress easier to monitor.',whenUse:'Review it daily to track open jobs.'},
        'finishing':{description:'Shows projects near completion that still have final details or inspections pending.',benefit:'Helps prioritize punch-list work and prepare projects for delivery.',whenUse:'Use it when organizing final tasks and inspections.'},
        'completed':{description:'Shows projects whose work has been completed.',benefit:'Keeps a clear record of delivered jobs and completed production.',whenUse:'Review it when confirming completion, documents, and customer handoff.'},
        'payment':{description:'Shows projects at the payment or collection stage.',benefit:'Helps separate finished work that still requires financial follow-up.',whenUse:'Use it when reviewing invoices and customer balances.'},
        'paid':{description:'Shows projects that have been fully paid.',benefit:'Makes it easy to confirm completed revenue and projects with no remaining balance.',whenUse:'Review it when closing accounts or checking received payments.'}
      };
      var si=mappedInfo(label,statusMap,{description:'Shows projects currently assigned to this workflow stage.',benefit:'Keeps the Dashboard and reports organized by actual project status.',whenUse:'Select it when you need to review projects in this stage.'});
      title=label?'🗂️ '+label:'🗂️ Status Filter';description=si.description;benefit=si.benefit;whenUse=si.whenUse;
    }else if(key==='quick-access'){
      title='⭐ Quick Access';
      description='Shows the tools you chose for one-tap access. Use Manage to search, add, remove, favorite, and arrange shortcuts.';
      benefit='Adapts the Dashboard to your workflow and keeps calculators, Deck Drawing, Team, Material Planner, and other favorite tools close at hand.';
      whenUse='Use Manage whenever you want to choose 4, 6, or 8 shortcuts or change their order.';
    }else if(key==='quick-head'){
      title='⚡ Quick Actions';
      description='Groups the most-used tools so you can start common tasks directly from the Dashboard.';
      benefit='Reduces taps and speeds up everyday tasks.';
      whenUse='Use it whenever you need to start a common task immediately.';
    }else if(key.indexOf('action-')===0){
      var actionMap={
        'new estimate':{description:'Opens the form for creating a new customer estimate.',benefit:'Lets you record scope, pricing, and conditions in a guided workflow.',whenUse:'Use it when a customer requests a new quote.'},
        'projects':{description:'Opens the complete list of saved projects.',benefit:'Keeps project details, status, payments, drawings, and history together.',whenUse:'Use it to find, edit, or follow a project.'},
        'create invoice':{description:'Opens the tool for creating a professional customer invoice.',benefit:'Makes billing clearer and keeps amounts and project information organized.',whenUse:'Use it when billing a project stage or the final balance.'},
        'payments':{description:'Opens payment records and outstanding balance controls.',benefit:'Keeps customer payments and cash-flow information current.',whenUse:'Use it when recording deposits, partial payments, or final payments.'},
        'profit calculator':{description:'Opens the calculator for reviewing revenue, labor, expenses, and profit margin.',benefit:'Helps confirm whether the project price is profitable.',whenUse:'Use it before finalizing an estimate or reviewing a completed job.'},
        'deck drawing':{description:'Opens the 2D drawing and 3D project visualization tools.',benefit:'Helps plan dimensions, shapes, stairs, and structure before construction.',whenUse:'Use it when preparing or reviewing the deck layout.'}
      };
      var ai=mappedInfo(label,actionMap,{description:'Opens this feature directly from the Dashboard.',benefit:'Reduces navigation time inside the app.',whenUse:'Use it whenever you need to perform this action.'});
      title=label?'⚡ '+label:'⚡ Quick Action';description=ai.description;benefit=ai.benefit;whenUse=ai.whenUse;
    }else if(key==='recent-head'){
      title='🕘 Recent Projects';
      description='Shows the projects you opened or updated most recently.';
      benefit='Lets you continue work without searching for the project again.';
      whenUse='Use it when returning to a project you worked on recently.';
    }else if(key.indexOf('recent-')===0){
      title=label?'📁 '+label:'📁 Recent Project';
      description='Opens this project for editing, review, or follow-up.';
      benefit='Keeps the complete project record easy to access.';
      whenUse='Use it when you want to continue working on this project.';
    }else{
      title=label||'Dashboard Feature';
      description='Explains how this Dashboard feature supports your daily workflow.';
      benefit='Helps you use DB Pro more efficiently and keep project information organized.';
      whenUse='Use the guide controls to continue to the next Dashboard feature.';
    }
    return {title:title,description:description,benefit:benefit,whenUse:whenUse};
  }

  function positionExplanation(el){
    if(!explain||!el)return;
    var r=el.getBoundingClientRect();
    var noticeBottom=notice&&mounted(notice)?notice.getBoundingClientRect().bottom+10:82;
    var barTop=bar&&mounted(bar)?bar.getBoundingClientRect().top-10:innerHeight-90;
    var targetCenter=r.top+r.height/2;
    var preferTop=targetCenter>innerHeight*0.56;
    explain.classList.toggle('is-top',preferTop);
    explain.classList.toggle('is-bottom',!preferTop);
    explain.style.setProperty('top',preferTop?Math.max(8,noticeBottom)+'px':'auto','important');
    explain.style.setProperty('bottom',preferTop?'auto':Math.max(82,innerHeight-barTop+10)+'px','important');
  }
  function updateExplanation(step,el){
    if(!explain)return;
    var info=explanationFor(step,el);
    var progress=Math.round(((index+1)/Math.max(1,steps.length))*100);
    explain.innerHTML='<div class="dbpro-v1087-explain-top"><div class="dbpro-v1084-explain-step">Step '+(index+1)+' of '+steps.length+'</div><span>'+progress+'%</span></div><div class="dbpro-v1087-progress"><i style="width:'+progress+'%"></i></div><strong>'+escapeHtml(info.title)+'</strong><div class="dbpro-guide-info-block dbpro-guide-what"><b>📘 What it is</b><span>'+escapeHtml(info.description)+'</span></div><div class="dbpro-guide-info-block dbpro-guide-benefit"><b>✅ Benefit</b><span>'+escapeHtml(info.benefit)+'</span></div><div class="dbpro-guide-info-block dbpro-guide-when"><b>💡 When to use</b><span>'+escapeHtml(info.whenUse)+'</span></div>';
    positionExplanation(el);
    explain.classList.add('is-visible');
    explain.style.setProperty('opacity','1','important');
  }
  function escapeHtml(value){
    return String(value||'').replace(/[&<>"']/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]});
  }

  function stopLegacy(){
    try{window.__DBPRO_DEMO_MODE__=false}catch(e){}
    $$('.dbpro-v1034-layer,.dbpro-v1038-demo-note,.dbpro-v1038-tourbar,.dbpro-v1042-spotlight,.dbpro-v1038-number').forEach(function(el){el.remove()});
    $$('.dbpro-v1038-active,.dbpro-v1038-overview').forEach(function(el){el.classList.remove('dbpro-v1038-active','dbpro-v1038-overview')});
    document.documentElement.style.overflow='';
    document.body.style.overflow='';
  }
  function scrollAllTop(){
    var se=document.scrollingElement||document.documentElement;
    try{se.scrollTop=0;document.documentElement.scrollTop=0;document.body.scrollTop=0;window.scrollTo(0,0)}catch(e){}
    $$('.page,.app-main,.main-content,[data-scroll-container]').forEach(function(el){
      try{if(el.scrollHeight>el.clientHeight)el.scrollTop=0}catch(e){}
    });
  }
  function sleep(ms,token){
    return new Promise(function(resolve){
      var elapsed=0,last=Date.now();
      (function tick(){
        if(!active||token!==runToken){resolve(false);return}
        var now=Date.now();
        if(!paused)elapsed+=now-last;
        last=now;
        if(elapsed>=ms){resolve(true);return}
        setTimeout(tick,35);
      })();
    });
  }
  function blockInteraction(e){
    if(!active)return;
    e.preventDefault();
    e.stopPropagation();
  }
  function ensureUI(){
    if(!blocker){
      blocker=document.createElement('div');
      blocker.id='dbproV1079TourBlocker';
      blocker.setAttribute('aria-hidden','true');
      blocker.addEventListener('touchmove',blockInteraction,{passive:false});
      blocker.addEventListener('wheel',blockInteraction,{passive:false});
      blocker.addEventListener('click',blockInteraction,true);
      blocker.addEventListener('pointerdown',blockInteraction,true);
      document.body.appendChild(blocker);
    }
    if(!notice){
      notice=document.createElement('div');
      notice.id='dbproV1079TourNotice';
      notice.setAttribute('role','status');
      notice.innerHTML='<span class="dbpro-v1079-lock" aria-hidden="true">🔒</span><span><strong>Learning guide in progress</strong><small>The screen is locked. Use only the guide controls.</small></span>';
      document.body.appendChild(notice);
    }
    if(!spot){spot=document.createElement('div');spot.id='dbproV1052Spotlight';document.body.appendChild(spot)}
    if(!explain){
      explain=document.createElement('div');
      explain.id='dbproV1085TourExplain';
      explain.setAttribute('role','note');
      explain.setAttribute('aria-live','polite');
      // Estilo inline intencional: garante o cartão mesmo quando o navegador mantém CSS antigo em cache.
      explain.style.cssText='position:fixed!important;left:50%!important;bottom:max(82px,calc(env(safe-area-inset-bottom) + 78px))!important;transform:translateX(-50%)!important;z-index:2147483646!important;display:block!important;visibility:visible!important;width:min(calc(100vw - 18px),620px)!important;min-height:116px;padding:15px 17px 14px;box-sizing:border-box;border:2px solid #1687ff;border-radius:18px;background:#fff;color:#10213a;box-shadow:0 16px 38px rgba(0,0,0,.30),0 0 0 4px rgba(22,135,255,.14);font-family:system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;pointer-events:none;opacity:0;transition:opacity .2s ease,transform .2s ease;';
      document.body.appendChild(explain);
    }
    if(!bar){
      bar=document.createElement('div');bar.id='dbproV1052TourBar';
      bar.innerHTML='<button data-prev aria-label="Previous" title="Previous">←</button><button data-pause aria-label="Pause" title="Pause">Ⅱ</button><span>0/0</span><button data-next aria-label="Next" title="Next">→</button><button data-exit aria-label="Close" title="Close">×</button>';
      document.body.appendChild(bar);
      $('[data-prev]',bar).onclick=function(){direction=-1;manualGo(Math.max(0,index-1))};
      $('[data-next]',bar).onclick=function(){direction=1;if(index>=steps.length-1)showFinish();else manualGo(index+1)};
      $('[data-pause]',bar).onclick=function(){
        if(!active)return;
        paused=!paused;
        this.textContent=paused?'▶':'Ⅱ';
        this.setAttribute('aria-label',paused?'Continue':'Pause');
        this.setAttribute('title',paused?'Continue':'Pause');
        if(notice)notice.classList.toggle('is-paused',paused);
      };
      $('[data-exit]',bar).onclick=stop;
    }
  }
  function place(el){
    cancelAnimationFrame(raf);
    function tick(){
      if(!active||!spot||!usable(el))return;
      var r=el.getBoundingClientRect(),p=7;
      spot.style.left=Math.max(4,r.left-p)+'px';
      spot.style.top=Math.max(4,r.top-p)+'px';
      spot.style.width=Math.max(32,Math.min(innerWidth-8,r.width+p*2))+'px';
      spot.style.height=Math.max(32,Math.min(innerHeight-8,r.height+p*2))+'px';
      spot.style.opacity=(r.bottom>0&&r.top<innerHeight)?'1':'0';
      raf=requestAnimationFrame(tick);
    }
    tick();
  }
  function updateBar(){
    if(!bar)return;
    $('span',bar).textContent=(index+1)+'/'+steps.length;
    $('[data-prev]',bar).disabled=index===0;
    $('[data-next]',bar).textContent=index===steps.length-1?'✓':'→';
  }
  function nearestScroller(el){
    var p=el.parentElement;
    while(p&&p!==document.body){
      var cs=getComputedStyle(p);
      if(/auto|scroll/.test(cs.overflowY)&&p.scrollHeight>p.clientHeight+4)return p;
      p=p.parentElement;
    }
    return document.scrollingElement||document.documentElement;
  }
  function guideBounds(){
    var top=72,bottom=innerHeight-112;
    if(notice&&mounted(notice))top=Math.max(top,notice.getBoundingClientRect().bottom+14);
    if(explain&&mounted(explain)&&explain.classList.contains('is-visible'))bottom=Math.min(bottom,explain.getBoundingClientRect().top-14);
    if(bottom-top<190){
      top=Math.min(top,Math.max(72,innerHeight*.24));
      bottom=Math.max(bottom,Math.min(innerHeight-112,innerHeight*.72));
    }
    return {top:top,bottom:bottom,height:Math.max(160,bottom-top)};
  }
  function center(el,instant){
    return new Promise(function(resolve){
      if(!usable(el)){resolve(false);return}
      var r=el.getBoundingClientRect(),bounds=guideBounds();
      var available=Math.max(180,bounds.height);
      var oversized=r.height>available;
      if((!oversized&&r.top>=bounds.top&&r.bottom<=bounds.bottom)||(oversized&&r.top>=bounds.top&&r.top<=bounds.top+34)){resolve(true);return}

      var scroller=nearestScroller(el);
      try{
        if(scroller===document.scrollingElement||scroller===document.documentElement||scroller===document.body){
          var current=(window.pageYOffset||document.documentElement.scrollTop||0);
          var top=oversized ? current+r.top-bounds.top : current+r.top-(bounds.top+(bounds.height-r.height)/2);
          if(direction>=0)top=Math.max(current,top);
          window.scrollTo({top:Math.max(0,top),behavior:instant?'auto':'smooth'});
        }else{
          var sr=scroller.getBoundingClientRect();
          var current=scroller.scrollTop;
          var target=oversized ? current+(r.top-sr.top)-(bounds.top-sr.top) : current+(r.top-sr.top)-((bounds.top+bounds.height/2)-sr.top-r.height/2);
          if(direction>=0)target=Math.max(current,target);
          scroller.scrollTo({top:Math.max(0,target),behavior:instant?'auto':'smooth'});
        }
      }catch(e){
        try{el.scrollIntoView({behavior:'auto',block:'center',inline:'nearest'})}catch(x){el.scrollIntoView(true)}
      }

      var tries=0,lastTop=null,stable=0;
      (function wait(){
        if(!active){resolve(false);return}
        var nr=el.getBoundingClientRect(),now=nr.top;
        if(lastTop!==null&&Math.abs(now-lastTop)<1)stable++;else stable=0;
        lastTop=now;tries++;
        var liveBounds=guideBounds();
        var onscreen=nr.bottom>liveBounds.top&&nr.top<liveBounds.bottom;
        var positioned=oversized ? (nr.top>=liveBounds.top-10&&nr.top<=liveBounds.top+42) : (nr.top>=liveBounds.top-8&&nr.bottom<=liveBounds.bottom+8);
        if((positioned&&stable>=2)||tries>=30){resolve(onscreen);return}
        setTimeout(wait,35);
      })();
    });
  }
  function refreshCurrent(){
    var old=steps[index]&&steps[index].key;
    var fresh=build();
    if(!fresh.length)return null;
    steps=fresh;
    if(old){
      for(var i=0;i<steps.length;i++){if(steps[i].key===old){index=i;break}}
    }
    return steps[index]&&steps[index].el;
  }
  async function waitStableIntelligence(page,token){
    var el=null,lastW=0,lastH=0,stable=0;
    for(var i=0;i<45&&active&&token===runToken;i++){
      el=findIntelligence(page);
      var card=el&&el.querySelector?el.querySelector('.dbpro-intelligence-card'):null;
      if(usable(el)&&usable(card||el)){
        var r=el.getBoundingClientRect();
        if(Math.abs(r.width-lastW)<1&&Math.abs(r.height-lastH)<1)stable++;else stable=0;
        lastW=r.width;lastH=r.height;
        if(stable>=3)return el;
      }
      await sleep(70,token);
    }
    return usable(el)?el:null;
  }
  async function renderCurrent(token,instant){
    if(!active||token!==runToken)return false;
    var page=$('#dashboardPage');
    var currentStep=steps[index];
    var el=resolveStep(currentStep,page);
    if(!usable(el)){
      el=resolveStep(steps[index],page);
    }

    // Não encerra nem pula o passo: espera o elemento atual ficar pronto.
    var attempts=0;
    while(active&&token===runToken&&!usable(el)&&attempts<50){
      await sleep(80,token);
      el=resolveStep(steps[index],page);
      attempts++;
    }
    if(!usable(el))return false;

    updateBar();
    // Exibe a explicação imediatamente, junto com o primeiro contorno.
    // Não depende da rolagem terminar para ensinar a função selecionada.
    updateExplanation(steps[index],el);
    // Mostra o contorno desde o início do deslocamento, inclusive em cartões altos.
    place(el);
    var centered=await center(el,instant);
    if(!active||token!==runToken)return false;
    if(!centered){
      try{el.scrollIntoView({behavior:'auto',block:'center',inline:'nearest'})}catch(e){}
      await sleep(80,token);
    }
    var latest=resolveStep(steps[index],page);
    if(usable(latest))el=latest;
    place(el);
    updateExplanation(steps[index],el);
    return true;
  }
  function showFinish(){
    if(!active)return;
    paused=true;runToken++;
    cancelAnimationFrame(raf);
    if(spot)spot.style.opacity='0';
    if(explain)explain.classList.remove('is-visible');
    if(bar)bar.style.display='none';
    if(notice)notice.style.display='none';
    if(!finish){
      finish=document.createElement('div');
      finish.id='dbproV1086TourFinish';
      finish.setAttribute('role','dialog');
      finish.setAttribute('aria-modal','true');
      finish.innerHTML='<div class="dbpro-v1086-finish-icon">🎉</div><h2>Congratulations!</h2><p>You completed the DB Pro Dashboard guide.</p><div class="dbpro-v1086-finish-list"><span>✓ Monitor projects</span><span>✓ Review sales and payments</span><span>✓ Use the Intelligence Center</span><span>✓ Navigate status filters and quick actions</span></div><small>Recommended next step:</small><strong>Create or open your first project.</strong><button type="button" data-use>Start using DB Pro</button><button type="button" data-review>Review the guide</button>';
      document.body.appendChild(finish);
      $('[data-use]',finish).onclick=stop;
      $('[data-review]',finish).onclick=function(){
        finish.remove();finish=null;
        if(bar)bar.style.display='flex';
        if(notice)notice.style.display='flex';
        paused=false;index=0;scrollAllTop();restartLoop(true);
      };
    }
  }
  async function autoLoop(token,instantFirst){
    direction=1;
    var instant=!!instantFirst;
    while(active&&token===runToken){
      var ok=await renderCurrent(token,instant);
      instant=false;
      if(!ok){
        // Mantém o passo atual e tenta novamente; nunca pula silenciosamente.
        var retry=await sleep(160,token);
        if(!retry)return;
        continue;
      }
      /* Tempo of leitura padronizado em Android e iOS. A contagem começa somente
         depois que o alvo, o contorno e a explicação já estão renderizados. */
      var readingText=explain&&explain.textContent?explain.textContent.replace(/\s+/g,' ').trim():'';
      var hold=Math.max(dwellMs,Math.min(12000,6200+(readingText.length*11)));
      var waited=await sleep(hold,token);
      if(!waited)return;
      if(index>=steps.length-1){showFinish();return}
      index++;
    }
  }
  function restartLoop(instant){
    runToken++;
    autoLoop(runToken,instant);
  }
  function manualGo(i){
    if(!active)return;
    index=Math.max(0,Math.min(steps.length-1,i));
    paused=false;
    if(bar){var p=$('[data-pause]',bar);if(p)p.textContent='Ⅱ'}
    restartLoop(false);
  }
  function start(){
    if(active)return;
    stopLegacy();
    active=true;paused=false;index=0;
    ensureUI();spot.style.opacity='0';scrollAllTop();
    requestAnimationFrame(function(){
      if(!active)return;
      steps=build();
      if(!steps.length){stop();return}
      restartLoop(true);
    });
  }
  function stop(){
    active=false;paused=false;runToken++;
    cancelAnimationFrame(raf);
    if(spot){spot.remove();spot=null}
    if(bar){bar.remove();bar=null}
    if(notice){notice.remove();notice=null}
    if(explain){explain.remove();explain=null}
    if(blocker){blocker.remove();blocker=null}
    if(finish){finish.remove();finish=null}
  }
  document.addEventListener('click',function(e){
    var btn=e.target.closest&&e.target.closest('.dbpro-v1034-layer [data-start]');
    if(!btn)return;
    var page=$('.page:not(.hidden)');
    if(!page||page.id!=='dashboardPage')return;
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();start();
  },true);

  window.DBPRO_DASHBOARD_TOUR_V1087={start:start,stop:stop,audit:function(){var list=build();return list.map(function(x,i){return {step:i+1,key:x.key,found:!!resolveStep(x,$('#dashboardPage')),text:x.text||''}})}};
})();
