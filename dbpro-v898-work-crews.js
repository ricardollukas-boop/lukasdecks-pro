(function(){
  'use strict';
  var TEAM_KEY='dbproCrewTeamsV1';
  window.__DBPRO_WORK_CREWS_VISIBLE__=true;
  function $(id){return document.getElementById(id)}
  function normLang(v){
    v=String(v||'').toLowerCase().replace('_','-');
    if(v.indexOf('pt-br')===0||v==='br'||v==='ptbr')return 'pt-BR';
    if(v.indexOf('pt')===0)return 'pt-PT';
    if(v.indexOf('es')===0)return 'es';
    if(v.indexOf('fr')===0)return 'fr';
    if(v.indexOf('it')===0)return 'it';
    return 'en';
  }
  function lang(){return normLang(localStorage.getItem('dbproLang')||localStorage.getItem('db_lang')||localStorage.getItem('deckBuilderLanguageV31')||document.documentElement.lang||'en')}
  var I18N={
    en:{workCrews:'Work crews',workCrewsDesc:'Create one crew per job and send an individual link to its leader.',employees:'Employees',employeesDesc:'Add and edit the people who work with you.',newCrew:'+ New crew',createdCrews:'Created crews',jobUnset:'Job not set',working:'Working',paused:'Paused',finished:'Finished',leader:'Leader',members:'Members',edit:'Edit',sendLink:'Send leader link',deleteText:'Delete',unnamed:'Unnamed crew',projectJob:'Project / Job',projectExample:'Example: Oak Street deck',status:'Status',viewLinks:'View crews and links'},
    'pt-BR':{workCrews:'Equipes de trabalho',workCrewsDesc:'Crie uma equipe por obra e envie um link exclusivo ao líder.',employees:'Funcionários',employeesDesc:'Adicione e edite as pessoas que trabalham com você.',newCrew:'+ Nova equipe',createdCrews:'Equipes criadas',jobUnset:'Obra não definida',working:'Em atividade',paused:'Pausada',finished:'Finalizada',leader:'Líder',members:'Integrantes',edit:'Editar',sendLink:'Enviar link ao líder',deleteText:'Eliminar',unnamed:'Equipe sem nome',projectJob:'Projeto / Obra',projectExample:'Ex.: Deck da Rua Oak',status:'Status',viewLinks:'Ver equipes e links'},
    'pt-PT':{workCrews:'Equipes de trabalho',workCrewsDesc:'Crie uma equipe por obra e envie um link exclusivo ao líder.',employees:'Funcionários',employeesDesc:'Adicione e edite as pessoas que trabalham consigo.',newCrew:'+ Nova equipe',createdCrews:'Equipes criadas',jobUnset:'Obra não definida',working:'Em atividade',paused:'Em pausa',finished:'Concluída',leader:'Líder',members:'Integrantes',edit:'Editar',sendLink:'Enviar link ao líder',deleteText:'Eliminar',unnamed:'Equipe sem nome',projectJob:'Projeto / Obra',projectExample:'Ex.: Deck da Rua Oak',status:'Estado',viewLinks:'Ver equipes e ligações'},
    es:{workCrews:'Equipos of trabajo',workCrewsDesc:'Cree un equipo por obra y envíe un enlace exclusivo a su líder.',employees:'Empleados',employeesDesc:'Agregue y edite las personas que trabajan con usted.',newCrew:'+ Nuevo equipo',createdCrews:'Equipos creados',jobUnset:'Obra no definida',working:'Trabajando',paused:'En pausa',finished:'Finalizado',leader:'Líder',members:'Miembros',edit:'Editar',sendLink:'Enviar enlace al líder',deleteText:'Eliminar',unnamed:'Equipo sin nombre',projectJob:'Proyecto / Obra',projectExample:'Ej.: Deck of Oak Street',status:'Estado',viewLinks:'Ver equipos y enlaces'},
    fr:{workCrews:'Équipes de travail',workCrewsDesc:'Créez une équipe par chantier et envoyez un lien individuel à son responsable.',employees:'Employés',employeesDesc:'Ajoutez et modifiez les personnes qui travaillent avec vous.',newCrew:'+ Nouvelle équipe',createdCrews:'Équipes créées',jobUnset:'Chantier non défini',working:'En activité',paused:'En pause',finished:'Terminée',leader:'Responsable',members:'Membres',edit:'Modifier',sendLink:'Envoyer le lien au responsable',deleteText:'Supprimer',unnamed:'Équipe sans nom',projectJob:'Projet / Chantier',projectExample:'Ex. : terrasse Oak Street',status:'Statut',viewLinks:'Voir les équipes et les liens'},
    it:{workCrews:'Squadre di lavoro',workCrewsDesc:'Crea una squadra per ogni lavoro e invia un link personale al responsabile.',employees:'Dipendenti',employeesDesc:'Aggiungi e modifica le persone che lavorano con te.',newCrew:'+ Nuova squadra',createdCrews:'Squadre create',jobUnset:'Lavoro non definito',working:'Al lavoro',paused:'In pausa',finished:'Completata',leader:'Responsabile',members:'Membri',edit:'Modifica',sendLink:'Invia link al responsabile',deleteText:'Elimina',unnamed:'Squadra senza nome',projectJob:'Progetto / Lavoro',projectExample:'Es.: terrazza Oak Street',status:'Stato',viewLinks:'Vedi squadre e link'}
  };
  function tr(key){var d=I18N[lang()]||I18N.en;return d[key]||I18N.en[key]||key}
  function load(){try{return JSON.parse(localStorage.getItem(TEAM_KEY)||'[]')}catch(e){return[]}}
  function save(v){try{localStorage.setItem(TEAM_KEY,JSON.stringify(v))}catch(e){}}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

  function ensureSection(){
    var pane=$('ctTeamPane'),manager=$('ctInviteManager');
    if(!pane||!manager)return;
    var section=$('dbproV898CrewsSection');
    if(!section){
      section=document.createElement('section');
      section.id='dbproV898CrewsSection';
      section.className='dbpro-v898-crews-section';
      section.innerHTML='<button id="dbproV898CrewsToggle" type="button" class="dbpro-v898-crews-head" aria-expanded="true"><span><strong></strong><small></small></span><b aria-hidden="true">⌃</b></button><div id="dbproV898CrewsBody" class="dbpro-v898-crews-body"></div>';
      var employeeToggle=$('dbproV892EmployeesToggle');
      pane.insertBefore(section,employeeToggle||pane.firstChild);
      $('dbproV898CrewsToggle').addEventListener('click',function(){
        var body=$('dbproV898CrewsBody');
        var isOpen=this.getAttribute('aria-expanded')==='true';
        this.setAttribute('aria-expanded',isOpen?'false':'true');
        if(body){body.hidden=isOpen;body.style.display=isOpen?'none':'block'}
        var arrow=this.querySelector('b');if(arrow)arrow.textContent=isOpen?'⌄':'⌃';
        if(!isOpen){setTimeout(function(){ensureSection();if(typeof window.ctRender==='function')window.ctRender()},0)}
      });
    }
    var head=$('dbproV898CrewsToggle');
    if(head){var strong=head.querySelector('strong'),small=head.querySelector('small');if(strong)strong.textContent=tr('workCrews');if(small)small.textContent=tr('workCrewsDesc')}
    var body=$('dbproV898CrewsBody');
    if(body&&manager.parentElement!==body)body.appendChild(manager);
    manager.hidden=false;manager.removeAttribute('aria-hidden');manager.style.display='block';
    if(body){var toggle=$('dbproV898CrewsToggle');var open=!toggle||toggle.getAttribute('aria-expanded')!=='false';body.hidden=!open;body.style.display=open?'block':'none'}
    var advanced=$('dbproV891Advanced');if(advanced){var oldBody=$('dbproV891AdvancedBody');if(oldBody&&oldBody.children.length===0)advanced.style.display='none'}
  }

  function syncManagerLabels(){
    var manager=$('ctInviteManager');if(!manager)return;
    var title=manager.querySelector('.dbpro-manager-head h2');if(title)title.textContent=tr('employees');
    var desc=manager.querySelector('.dbpro-manager-head p');if(desc)desc.textContent=tr('employeesDesc');
    var create=Array.prototype.find.call(manager.querySelectorAll('button'),function(b){return /new crew|nova equipe|nova equipe|nuevo equipo|nouvelle équipe|nuova squadra/i.test(b.textContent||'')});if(create)create.textContent=tr('newCrew');
    Array.prototype.forEach.call(manager.querySelectorAll(':scope > h3'),function(h){if(/created crews|equipes criadas|equipes criadas|equipos creados|équipes créées|squadre create/i.test(h.textContent||''))h.textContent=tr('createdCrews')});
  }

  function addProjectFields(){
    var form=$('ctTeamCreateForm');if(!form||$('ctCrewProject'))return;
    var steps=form.querySelectorAll('.dbpro-step'),after=steps[0]||form.firstElementChild,step=document.createElement('div');
    step.className='dbpro-step dbpro-v898-project-step';
    step.innerHTML='<div class="dbpro-step-num">2</div><div class="dbpro-step-body"><label>'+esc(tr('projectJob'))+'</label><input id="ctCrewProject" placeholder="'+esc(tr('projectExample'))+'"><label class="dbpro-v898-status-label">'+esc(tr('status'))+'</label><select id="ctCrewStatus"><option value="working">'+esc(tr('working'))+'</option><option value="paused">'+esc(tr('paused'))+'</option><option value="finished">'+esc(tr('finished'))+'</option></select></div>';
    after.insertAdjacentElement('afterend',step);
    Array.prototype.forEach.call(form.querySelectorAll('.dbpro-step-num'),function(n,i){n.textContent=String(i+1)});
    var saveBtn=$('ctSaveTeamSimple');if(saveBtn&&!saveBtn.dataset.v898){saveBtn.dataset.v898='1';saveBtn.addEventListener('click',function(){window.__dbproV898Pending={project:($('ctCrewProject')&&$('ctCrewProject').value||'').trim(),status:($('ctCrewStatus')&&$('ctCrewStatus').value)||'working',at:Date.now()};setTimeout(attachPending,80);setTimeout(attachPending,300)},true)}
  }
  function attachPending(){var p=window.__dbproV898Pending;if(!p)return;var teams=load();if(!teams.length)return;var changed=false;for(var i=0;i<teams.length;i++){var t=teams[i];if(!t.project&&Math.abs(new Date(t.createdAt||0).getTime()-p.at)<10000){t.project=p.project;t.status=p.status;changed=true;break}}if(!changed&&teams[0]&&!teams[0].project){teams[0].project=p.project;teams[0].status=p.status;changed=true}if(changed){save(teams);window.__dbproV898Pending=null;setTimeout(decorateCards,40)}}
  function statusLabel(s){if(s==='paused')return tr('paused');if(s==='finished')return tr('finished');return tr('working')}

  function applyCardCollapsedState(card){
    if(!card)return;
    var collapsed=card.dataset.collapsed==='true';
    Array.prototype.forEach.call(card.children,function(child){
      if(child.classList&&child.classList.contains('dbpro-v898-project'))return;
      if(collapsed){
        if(!child.hasAttribute('data-dbpro-display-before-collapse')){
          child.setAttribute('data-dbpro-display-before-collapse',child.style.display||'');
        }
        child.hidden=true;
        child.style.setProperty('display','none','important');
      }else{
        child.hidden=false;
        var old=child.getAttribute('data-dbpro-display-before-collapse');
        child.style.removeProperty('display');
        if(old){child.style.display=old}
        child.removeAttribute('data-dbpro-display-before-collapse');
      }
    });
    card.classList.toggle('dbpro-v898-is-collapsed',collapsed);
  }

  function decorateCards(){
    var list=$('ctInviteList');if(!list)return;
    var teams=load().filter(function(t){return t.active!==false}),cards=list.querySelectorAll('.dbpro-team-card');
    Array.prototype.forEach.call(cards,function(card,i){
      var t=teams[i];if(!t)return;card.dataset.teamId=t.id||'';
      var title=card.querySelector('.dbpro-v718-team-copy strong')||card.querySelector('h3');if(title)title.textContent=t.name||tr('unnamed');
      var meta=card.querySelector('.dbpro-v718-team-copy small')||card.querySelector('.dbpro-team-meta');if(meta){meta.setAttribute('data-no-auto-translate','true');meta.innerHTML='<span class="dbpro-v898-meta-item"><span class="dbpro-v898-meta-icon" aria-hidden="true">👷</span><strong>'+esc(tr('leader'))+':</strong><span>'+esc(t.leaderName||'—')+'</span></span><span class="dbpro-v898-meta-item"><span class="dbpro-v898-meta-icon" aria-hidden="true">👥</span><strong>'+esc(tr('members'))+':</strong><span>'+Number((t.memberIds||[]).length)+'</span></span>';}
      var body=card.querySelector('.dbpro-v718-team-body')||card;
      var toggle=card.querySelector(':scope > .dbpro-v718-team-toggle');
      var project=card.querySelector(':scope > .dbpro-v898-project')||body.querySelector('.dbpro-v898-project');
      if(!project){project=document.createElement('div');project.className='dbpro-v898-project'}
      if(project.parentElement!==card)card.insertBefore(project,card.firstChild);
      if(!card.dataset.v892CollapseReady){card.dataset.v892CollapseReady='1';card.dataset.collapsed='false'}
      var expanded=card.dataset.collapsed!=='true';
      project.innerHTML='<span class="dbpro-v898-project-name">🏗 '+esc(t.project||tr('jobUnset'))+'</span><span class="dbpro-v898-project-actions"><span class="dbpro-v898-status '+esc(t.status||'working')+'">'+esc(statusLabel(t.status))+'</span><button type="button" class="dbpro-v898-card-chevron" aria-label="Expandir ou retrair" aria-expanded="'+(expanded?'true':'false')+'">'+(expanded?'⌃':'⌄')+'</button></span>';
      var cardChevron=project.querySelector('.dbpro-v898-card-chevron');
      if(cardChevron&&!cardChevron.dataset.bound){
        cardChevron.dataset.bound='1';
        cardChevron.addEventListener('click',function(e){
          e.preventDefault();e.stopPropagation();
          var willCollapse=card.dataset.collapsed!=='true';
          card.dataset.collapsed=willCollapse?'true':'false';
          cardChevron.setAttribute('aria-expanded',willCollapse?'false':'true');
          cardChevron.textContent=willCollapse?'⌄':'⌃';
          applyCardCollapsedState(card);
        });
      }
      var members=body.querySelector('.dbpro-team-members');if(members){var raw=members.textContent.replace(/^[^:]+:\s*/,'');var names=raw.split(',').map(function(v){return v.trim()}).filter(Boolean);members.setAttribute('data-no-auto-translate','true');members.innerHTML='<span class="dbpro-v898-member-chips">'+names.map(function(name){return '<span class="dbpro-v898-member-chip"><span class="dbpro-v898-chip-icon" aria-hidden="true">●</span>'+esc(name)+'</span>'}).join('')+'</span>'}
      var buttons=body.querySelectorAll('.ct-actions button');
      Array.prototype.forEach.call(buttons,function(b){b.setAttribute('data-no-auto-translate','true');var cls=b.className||'';if(/ct-danger/.test(cls))b.textContent='🗑️ '+tr('deleteText');else if(/secondary/.test(cls))b.textContent='✏️ '+tr('edit');else if(/primary/.test(cls))b.textContent='🔗 '+tr('sendLink')});
      var currentChevron=card.querySelector(':scope > .dbpro-v898-project .dbpro-v898-card-chevron');if(currentChevron){var currentOpen=card.dataset.collapsed!=='true';currentChevron.setAttribute('aria-expanded',currentOpen?'true':'false');currentChevron.textContent=currentOpen?'⌃':'⌄'}
      applyCardCollapsedState(card);
      card.dataset.searchText='';
    });
  }
  function removeGenericShare(){var top=$('ctLeaderShareTop');if(top){top.textContent='👥 '+tr('viewLinks');top.onclick=function(){if(typeof window.ctOpenTab==='function')window.ctOpenTab('team');setTimeout(function(){var s=$('dbproV898CrewsSection');if(s)s.scrollIntoView({behavior:'smooth',block:'start'})},80)}}}
  function apply(){ensureSection();syncManagerLabels();addProjectFields();decorateCards();removeGenericShare()}
  function start(){apply();setTimeout(apply,300);setTimeout(apply,900);var root=$('crewtimePage');if(root)new MutationObserver(function(){clearTimeout(window.__dbproV898Timer);window.__dbproV898Timer=setTimeout(apply,80)}).observe(root,{childList:true,subtree:true});window.addEventListener('dbpro-language-changed',apply)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
