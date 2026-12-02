(function(){
  'use strict';
  var applying=false;
  function $(id){return document.getElementById(id)}
  function pt(){
    var l=String(localStorage.getItem('dbproLang')||localStorage.getItem('db_lang')||localStorage.getItem('deckBuilderLanguageV31')||document.documentElement.lang||'pt').toLowerCase();
    return l.indexOf('pt')===0;
  }
  function setText(el,text){if(el&&el.textContent!==text)el.textContent=text}
  function fmtDate(v){if(!v)return '—';var a=v.split('-');return a.length===3?a[2]+'/'+a[1]+'/'+a[0]:v}
  function removeExtraTab(){document.querySelectorAll('#crewtimePage .ct-tab[data-tab="teamsHours"],#crewtimePage .ct-tab[data-tab="overview"]').forEach(function(el){el.remove()})}
  function intro(pane,id,title,body){
    if(!pane||$(id))return;
    var box=document.createElement('div');box.id=id;box.className='dbpro-v891-intro no-print';
    box.innerHTML='<div>✓</div><div><strong>'+title+'</strong><span>'+body+'</span></div>';
    pane.insertBefore(box,pane.firstChild);
  }
  function labels(){
    var page=$('crewtimePage');if(!page)return;
    setText(page.querySelector('.ct-main-action'),pt()?'+ Registrar horas':'+ Log hours');
    setText(page.querySelector('.ct-top-actions [data-ct="pdf"]'),pt()?'📄 Relatórios':'📄 Reports');
    setText(page.querySelector('.ct-tab[data-tab="entry"]'),pt()?'Registrar horas':'Log hours');
    setText(page.querySelector('.ct-tab[data-tab="team"]'),pt()?'Equipe':'Team');
    setText(page.querySelector('.ct-tab[data-tab="reports"]'),pt()?'Relatórios':'Reports');
    setText($('ctEntryPane')&&$('ctEntryPane').querySelector('h2'),pt()?'Registrar horas':'Log hours');
    setText($('ctEntryPane')&&$('ctEntryPane').querySelector('.ct-section-head .ct-muted'),pt()?'Escolha quem trabalhou, informe a obra e salve a jornada.':'Choose who worked, enter the job and save the workday.');
    setText($('ctEntryPane')&&$('ctEntryPane').querySelector('.ct-fields .full label'),pt()?'Quem trabalhou?':'Who worked?');
    setText($('ctSaveDayBtn'),pt()?'Salvar horas':'Save hours');
    var teamTitle=$('ctTeamPane')&&$('ctTeamPane').querySelector('h2');setText(teamTitle,pt()?'Funcionários':'Employees');
    var teamSub=$('ctTeamPane')&&$('ctTeamPane').querySelector('.ct-muted');setText(teamSub,pt()?'Cadastre e edite as pessoas que trabalham com você.':'Add and edit the people who work with you.');
    var reportTitle=$('ctReportsPane')&&$('ctReportsPane').querySelector('h2');setText(reportTitle,pt()?'Relatórios e folha':'Reports and payroll');
  }
  function moveAdvanced(){
    if(window.__DBPRO_WORK_CREWS_VISIBLE__)return;
    var manager=$('ctInviteManager'),team=$('ctTeamPane');if(!manager||!team)return;
    var details=$('dbproV891Advanced');
    if(!details){
      details=document.createElement('details');details.id='dbproV891Advanced';details.className='dbpro-v891-advanced no-print';
      details.innerHTML='<summary>'+(pt()?'Opções avançadas de equipes':'Advanced crew options')+'</summary><div class="dbpro-v891-advanced-body" id="dbproV891AdvancedBody"></div>';
      team.appendChild(details);
    }
    var body=$('dbproV891AdvancedBody');if(body&&manager.parentElement!==body)body.appendChild(manager);
  }
  function moveInbox(){
    var team=$('ctTeamPane'),source=$('ctTeamsHoursPane');if(!team||!source)return;
    var wrap=$('ctTeamInboxWrap');if(!wrap){wrap=document.createElement('section');wrap.id='ctTeamInboxWrap';team.appendChild(wrap)}
    var card=source.querySelector('.ct-card');if(card&&card.parentElement!==wrap)wrap.appendChild(card);
    var h=wrap.querySelector('.dbpro-hours-head h2');setText(h,pt()?'Caixa de entrada da equipe':'Team inbox');
    var p=wrap.querySelector('.dbpro-hours-head .ct-muted');setText(p,pt()?'Atualize, revise e importe os horários enviados pelos líderes.':'Refresh, review and import hours submitted by crew leaders.');
    var refresh=$('dbproRefreshHours');setText(refresh,pt()?'↻ Atualizar horas recebidas':'↻ Refresh received hours');
    source.hidden=true;source.setAttribute('aria-hidden','true');
  }
  function updateFilterSummary(){
    var helper=$('ctFilterHelper'),from=$('ctFrom'),to=$('ctTo'),member=$('dbproV891Member'),period=$('dbproV891Period');
    if(member)member.textContent=(helper&&helper.options[helper.selectedIndex]?helper.options[helper.selectedIndex].text:(pt()?'Todos':'All'));
    if(period)period.textContent=fmtDate(from&&from.value)+' – '+fmtDate(to&&to.value);
  }
  function compactFilters(){
    var pane=$('ctReportsPane'),bar=pane&&pane.querySelector('.ct-filterbar');if(!pane||!bar)return;
    if(!$('dbproV891ReportToolbar')){
      var toolbar=document.createElement('div');toolbar.id='dbproV891ReportToolbar';toolbar.className='dbpro-v891-report-toolbar no-print';
      toolbar.innerHTML='<div class="dbpro-v891-filter-summary"><span class="dbpro-v891-filter-chip">👤 <b id="dbproV891Member"></b></span><span class="dbpro-v891-filter-chip">📅 <b id="dbproV891Period"></b></span></div><button class="secondary dbpro-v891-filter-toggle" id="dbproV891FilterToggle" type="button">'+(pt()?'Filtros':'Filters')+'</button>';
      bar.parentNode.insertBefore(toolbar,bar);bar.classList.add('dbpro-v891-collapsed');
      $('dbproV891FilterToggle').addEventListener('click',function(){var closed=bar.classList.toggle('dbpro-v891-collapsed');this.textContent=closed?(pt()?'Filtros':'Filters'):(pt()?'Fechar filtros':'Close filters')});
      ['ctFilterHelper','ctFrom','ctTo'].forEach(function(id){var el=$(id);if(el)el.addEventListener('change',updateFilterSummary)});
    }
    updateFilterSummary();
  }
  function patchTab(){
    if(window.__dbproV891TabPatched||typeof window.ctOpenTab!=='function')return;
    var original=window.ctOpenTab;
    window.ctOpenTab=function(name){if(name==='teamsHours'||name==='overview')name='team';var r=original.apply(this,[name]);setTimeout(apply,0);return r};
    window.__dbproV891TabPatched=true;
  }
  function apply(){
    if(applying)return;applying=true;
    try{
      removeExtraTab();labels();
      intro($('ctEntryPane'),'dbproV891EntryIntro',pt()?'Registrar horas em uma etapa':'Log hours in one step',pt()?'Selecione as pessoas, informe os horários e toque em Salvar horas.':'Select people, enter times and tap Save hours.');
      intro($('ctTeamPane'),'dbproV891TeamIntro',pt()?'Pessoas e horas recebidas':'People and received hours',pt()?'Gerencie funcionários e confira os envios dos líderes nesta tela.':'Manage employees and review leader submissions here.');
      intro($('ctReportsPane'),'dbproV891ReportsIntro',pt()?'Analisar e fechar':'Review and finish',pt()?'Confira a folha, corrija jornadas, finalize a semana e gere o PDF.':'Review payroll, correct entries, finalize the week and generate the PDF.');
      moveInbox();moveAdvanced();compactFilters();patchTab();
    }finally{applying=false}
  }
  function start(){
    apply();setTimeout(apply,400);setTimeout(apply,1200);setTimeout(apply,2600);
    var root=$('crewtimePage');if(root)new MutationObserver(function(){clearTimeout(window.__dbproV891Timer);window.__dbproV891Timer=setTimeout(apply,50)}).observe(root,{childList:true,subtree:true});
    window.addEventListener('dbpro-language-changed',apply);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* DB Pro v892 — guided and collapsible crew workflow */
(function(){
  'use strict';
  function $(id){return document.getElementById(id)}
  function pt(){
    var l=String(localStorage.getItem('dbproLang')||localStorage.getItem('db_lang')||localStorage.getItem('deckBuilderLanguageV31')||document.documentElement.lang||'pt').toLowerCase();
    return l.indexOf('pt')===0;
  }
  function makeSectionHeader(id,title,subtitle,target,openDefault){
    var existing=$(id);if(existing)return existing;
    var header=document.createElement('button');
    header.id=id;header.type='button';header.className='dbpro-v892-section-toggle no-print';
    header.setAttribute('aria-expanded',openDefault?'true':'false');
    header.innerHTML='<span><strong>'+title+'</strong><small>'+subtitle+'</small></span><b aria-hidden="true">⌄</b>';
    function set(open){
      header.setAttribute('aria-expanded',open?'true':'false');
      target.classList.toggle('dbpro-v892-section-collapsed',!open);
    }
    header.addEventListener('click',function(){set(header.getAttribute('aria-expanded')!=='true')});
    set(openDefault);return header;
  }
  function installTeamSections(){
    var pane=$('ctTeamPane');if(!pane)return;
    var employeeCard=pane.querySelector(':scope > .ct-card');
    if(employeeCard&&!$('dbproV892EmployeesToggle')){
      var h=makeSectionHeader('dbproV892EmployeesToggle',pt()?'Funcionários':'Employees',pt()?'Cadastre, pesquise e edite sua equipe.':'Add, search and edit your team.',employeeCard,true);
      pane.insertBefore(h,employeeCard);
    }
    var inbox=$('ctTeamInboxWrap');
    if(inbox&&!$('dbproV892InboxToggle')){
      var card=inbox.querySelector(':scope > .ct-card')||inbox;
      var h2=makeSectionHeader('dbproV892InboxToggle',pt()?'Caixa de entrada':'Inbox',pt()?'Horas enviadas por líderes e equipes.':'Hours sent by leaders and crews.',card,false);
      inbox.insertBefore(h2,card);
      var count=function(){
        var text=(inbox.textContent||'');
        var m=text.match(/Novos envios\s*(\d+)/i)||text.match(/New submissions\s*(\d+)/i);
        var n=m?Number(m[1]):0;
        var small=h2.querySelector('small');
        if(small)small.textContent=n>0?(pt()?n+' novo(s) envio(s) para revisar':n+' new submission(s) to review'):(pt()?'Nenhum envio novo. Toque para atualizar.':'No new submissions. Tap to refresh.');
      };
      count();setTimeout(count,700);
    }
    var advanced=$('dbproV891Advanced');
    if(advanced){advanced.open=false;var s=advanced.querySelector('summary');if(s)s.textContent=pt()?'Opções avançadas':'Advanced options'}
  }
  function emphasizeEntry(){
    var tab=document.querySelector('#crewtimePage .ct-tab[data-tab="entry"]');if(tab)tab.classList.add('dbpro-v892-primary-tab');
  }
  function guideLang(){
    var raw=String(localStorage.getItem('dbproLang')||localStorage.getItem('db_lang')||localStorage.getItem('deckBuilderLanguageV31')||document.documentElement.lang||'pt').toLowerCase();
    if(raw.indexOf('pt')===0)return raw.indexOf('pt-pt')===0?'pt-PT':'pt';
    if(raw.indexOf('es')===0)return 'es';
    if(raw.indexOf('fr')===0)return 'fr';
    if(raw.indexOf('it')===0)return 'it';
    return 'en';
  }
  function gt(key){
    var L=guideLang();
    var D={
      close:{en:'Close',pt:'Fechar','pt-PT':'Fechar',es:'Cerrar',fr:'Fermer',it:'Chiudi'},
      welcome:{en:'Welcome!',pt:'Bem-vindo!','pt-PT':'Bem-vindo!',es:'¡Bienvenido!',fr:'Bienvenue !',it:'Benvenuto!'},
      question:{en:'What would you like to do now?',pt:'O que você deseja fazer agora?','pt-PT':'O que pretende fazer agora?',es:'¿Qué desea hacer ahora?',fr:'Que souhaitez-vous faire maintenant ?',it:'Cosa desideri fare ora?'},
      subtitle:{en:"Choose where you'd like to start.",pt:'Escolha uma tarefa e vá direto para ela.','pt-PT':'Escolha uma tarefa e avance diretamente.',es:'Elija una tarea y vaya directamente a ella.',fr:'Choisissez une tâche et accédez-y directement.',it:'Scegli un’attività e vai direttamente alla funzione.'},
      entry:{en:'Log hours',pt:'Registrar horas','pt-PT':'Registar horas',es:'Registrar horas',fr:'Saisir les heures',it:'Registra ore'},
      team:{en:'Manage Team',pt:'Gerenciar equipe','pt-PT':'Gerir equipe',es:'Gestionar equipo',fr:'Gérer l’équipe',it:'Gestisci squadra'},
      reports:{en:'Reports & Payroll',pt:'Relatórios e folha','pt-PT':'Relatórios e salários',es:'Informes y nómina',fr:'Rapports et paie',it:'Rapporti e paghe'},
      remember:{en:'Remember my choice',pt:'Lembrar minha escolha','pt-PT':'Memorizar a minha escolha',es:'Recordar mi elección',fr:'Mémoriser mon choix',it:'Ricorda la mia scelta'},
      rememberHint:{en:'Next time, open directly in the selected function.',pt:'Na próxima vez, abrir direto na função escolhida.','pt-PT':'Da próxima vez, abrir diretamente na função escolhida.',es:'La próxima vez, abrir directamente la función elegida.',fr:'La prochaine fois, ouvrir directement la fonction choisie.',it:'La prossima volta, apri direttamente la funzione scelta.'},
      change:{en:'Change starting function',pt:'Trocar função inicial','pt-PT':'Alterar função inicial',es:'Cambiar función inicial',fr:'Changer la fonction de démarrage',it:'Cambia funzione iniziale'}
    };
    return (D[key]&&D[key][L])||(D[key]&&D[key].en)||key;
  }
  function openGuideChoice(name){
    if(typeof window.ctOpenTab==='function')window.ctOpenTab(name);
    setTimeout(function(){
      var pane=$('ct'+name.charAt(0).toUpperCase()+name.slice(1)+'Pane');
      if(pane&&typeof window.dbproDirectTeamScroll==='function')window.dbproDirectTeamScroll(pane);
      else if(pane)pane.scrollIntoView({behavior:'smooth',block:'start'});
    },80);
  }
  function showGuide(force){
    if($('dbproV892Guide'))return;
    var remembered='';
    try{remembered=localStorage.getItem('dbpro_v906_start_choice')||''}catch(e){}
    if(!force&&remembered){openGuideChoice(remembered);return}
    var page=$('crewtimePage');if(!page||page.classList.contains('hidden'))return;
    var modal=document.createElement('div');modal.id='dbproV892Guide';modal.className='dbpro-v892-guide';
    modal.innerHTML='<div class="dbpro-v892-guide-card" role="dialog" aria-modal="true" aria-labelledby="dbproV892GuideTitle"><button type="button" class="dbpro-v892-guide-close" aria-label="'+gt('close')+'">×</button><div class="dbpro-v892-guide-icon" aria-hidden="true"><span>DB</span></div><div class="dbpro-v892-guide-kicker">'+gt('welcome')+'</div><h2 id="dbproV892GuideTitle">'+gt('question')+'</h2><p>'+gt('subtitle')+'</p><div class="dbpro-v892-guide-actions"><button type="button" data-go="entry" class="primary" aria-label="Log hours"><span aria-hidden="true">◷</span>'+gt('entry')+'</button><button type="button" data-go="team" aria-label="Manage Team"><span aria-hidden="true">♟</span>'+gt('team')+'</button><button type="button" data-go="reports" aria-label="Reports and Payroll"><span aria-hidden="true">▥</span>'+gt('reports')+'</button></div><label class="dbpro-v892-guide-remember"><input type="checkbox"><span><strong>'+gt('remember')+'</strong><small>'+gt('rememberHint')+'</small></span></label></div>';
    function close(){modal.remove()}
    modal.querySelector('.dbpro-v892-guide-close').addEventListener('click',close);
    modal.addEventListener('click',function(e){
      if(e.target===modal){close();return}
      var b=e.target.closest('[data-go]');if(!b)return;
      var name=b.getAttribute('data-go');
      var remember=modal.querySelector('input[type="checkbox"]');
      try{
        if(remember&&remember.checked)localStorage.setItem('dbpro_v906_start_choice',name);
        else localStorage.removeItem('dbpro_v906_start_choice');
        localStorage.setItem('dbpro_v892_guide_seen','1');
      }catch(err){}
      close();openGuideChoice(name);
    });
    document.body.appendChild(modal);
  }
  function addChangeStartButton(){
    var page=$('crewtimePage'),tabs=page&&page.querySelector('.ct-tabs');
    if(!tabs||$('dbproV906ChangeStart'))return;
    var button=document.createElement('button');
    button.type='button';button.id='dbproV906ChangeStart';button.className='dbpro-v906-change-start no-print';
    button.textContent=gt('change');
    button.addEventListener('click',function(){
      try{localStorage.removeItem('dbpro_v906_start_choice');localStorage.removeItem('dbpro_v892_guide_seen')}catch(e){}
      showGuide(true);
    });
    tabs.parentNode.insertBefore(button,tabs.nextSibling);
  }
  function addHelpReset(){
    var btn=document.querySelector('#crewtimePage .ct-help, #crewtimePage [data-help]');
    if(!btn||btn.dataset.v892Guide)return;btn.dataset.v892Guide='1';
    btn.addEventListener('click',function(){try{localStorage.removeItem('dbpro_v906_start_choice');localStorage.removeItem('dbpro_v892_guide_seen')}catch(e){}setTimeout(function(){showGuide(true)},80)});
  }
  function apply(){installTeamSections();emphasizeEntry();addHelpReset();addChangeStartButton()}
  function start(){
    apply();setTimeout(apply,500);setTimeout(function(){apply();showGuide(false)},1100);setTimeout(apply,2300);
    var root=$('crewtimePage');if(root)new MutationObserver(function(){clearTimeout(window.__dbproV892Timer);window.__dbproV892Timer=setTimeout(apply,80)}).observe(root,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
