/* DB Pro P84.27.00 — Simple navigation.
   One bottom bar (Home / Projects / Tools / Team / More), a task-first Home and an organized More menu.
   This layer only adds its own elements and calls the app's existing navigation; it never rewrites other screens. */
(function(){
  'use strict';
  if(window.__DBPRO_P8427__)return;window.__DBPRO_P8427__=true;

  function lang(){try{var l=window.__dbproLangChoice&&window.__dbproLangChoice();if(l)return l}catch(_){}try{return localStorage.getItem('dbproLangChoice')||'en'}catch(_){return 'en'}}
  function T(a){var l=lang();return l==='pt'?a[1]:l==='es'?a[2]:a[0]}
  function esc(v){return String(v==null?'':v).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function $(id){return document.getElementById(id)}
  function svg(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'}

  var I={
    home:svg('<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.8V20h13V9.8"/><path d="M10 20v-5.5h4V20"/>'),
    projects:svg('<path d="M3 7.5V18a1.5 1.5 0 0 0 1.5 1.5h15A1.5 1.5 0 0 0 21 18V9a1.5 1.5 0 0 0-1.5-1.5H12L10 5H4.5A1.5 1.5 0 0 0 3 6.5z"/>'),
    tools:svg('<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>'),
    team:svg('<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.4-3.2 2.8-5 6-5s5.6 1.8 6 5"/><path d="M15.5 5.6a3.2 3.2 0 0 1 0 5.8"/><path d="M17.5 14.8c2 .6 3.2 2.2 3.5 4.7"/>'),
    more:svg('<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>'),
    estimate:svg('<path d="M6.5 3h8L19 7.5V19.5A1.5 1.5 0 0 1 17.5 21h-11A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3z"/><path d="M14 3v5h5"/><path d="M12 11v6"/><path d="M13.8 12.3c-.5-.5-1.1-.7-1.9-.7-1 0-1.8.5-1.8 1.3 0 2 3.9.8 3.9 2.8 0 .8-.8 1.4-2 1.4-.9 0-1.6-.3-2.1-.9"/>'),
    drawing:svg('<path d="M4 20l1.2-4.6L16.6 4a1.8 1.8 0 0 1 2.6 0l.8.8a1.8 1.8 0 0 1 0 2.6L8.6 18.8z"/><path d="m14.5 6 3.5 3.5"/><path d="M13 20h7"/>'),
    stairs:svg('<path d="M3.5 20h4.5v-4.5h4.5V11H17V6.5h3.5"/><path d="M3.5 20h17"/>'),
    invoice:svg('<path d="M6 3h12v18l-2.2-1.6L13.5 21 12 19.4 10.5 21l-2.3-1.6L6 21z"/><path d="M9 8h6M9 12h6M9 16h3.5"/>'),
    hours:svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    payments:svg('<rect x="3" y="6" width="18" height="12.5" rx="2"/><path d="M3 10h18"/><path d="M7 14.5h3.5"/>'),
    materials:svg('<path d="M12 3 20 7.2v9.6L12 21l-8-4.2V7.2z"/><path d="M4 7.2 12 11.4l8-4.2"/><path d="M12 11.4V21"/>'),
    profit:svg('<path d="M4 4v16h16"/><path d="m7.5 15 3.5-4 3 2.5 4.5-6"/><path d="M15 7.5h3.5V11"/>'),
    company:svg('<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M9 8h1.5M13.5 8H15M9 12h1.5M13.5 12H15"/><path d="M10.5 20.5V16h3v4.5"/>'),
    companies:svg('<path d="M3.5 20.5V8.5l6-3v15"/><path d="M9.5 20.5v-12h9a1.5 1.5 0 0 1 1.5 1.5v10.5"/><path d="M2.5 20.5h19"/><path d="M13 12h3.5M13 15.5h3.5"/>'),
    learn:svg('<path d="M12 6.5C10 5 7.3 4.5 4 4.8v13c3.3-.3 6 .2 8 1.7 2-1.5 4.7-2 8-1.7v-13c-3.3-.3-6 .2-8 1.7z"/><path d="M12 6.5v13"/>'),
    feedback:svg('<path d="M4.5 5h15A1.5 1.5 0 0 1 21 6.5v9a1.5 1.5 0 0 1-1.5 1.5H11l-4.5 3.5V17h-2A1.5 1.5 0 0 1 3 15.5v-9A1.5 1.5 0 0 1 4.5 5z"/>'),
    about:svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><path d="M12 7.6h.01"/>'),
    legal:svg('<path d="M12 3 19.5 6v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z"/><path d="m9 12 2.2 2.2L15.2 10"/>'),
    chev:svg('<path d="m9 5.5 6.5 6.5L9 18.5"/>'),
    check:svg('<path d="m5.5 12.5 4.2 4.2 8.8-9.2"/>'),
    close:svg('<path d="M6 6l12 12M18 6 6 18"/>')
  };

  /* ---------- navigation (always through the app's own functions) ---------- */
  function hideMore(){var s=$('dbp27Sheet');if(s)s.classList.remove('open');document.documentElement.classList.remove('dbp27-sheet-open')}
  function show(page){
    try{
      var tab=document.querySelector('.tab[onclick*="\''+page+'\'"]');
      if(typeof window.showPage==='function')window.showPage(page,tab||null);
    }catch(e){}
    try{window.scrollTo(0,0)}catch(_){}
  }
  function viaMore(key,fallback){
    var el=document.querySelector('#moreMenu [data-more-key="'+key+'"]');
    if(el){try{el.click();try{window.scrollTo(0,0)}catch(_){}return}catch(_){}}
    if(fallback)show(fallback);
  }
  function openTool(id){
    viaMore('calculator','calculator');
    var tries=0;
    (function go(){
      /* the original rows are hidden behind the new Tools list (P84.27.13), so they have no height: being in the page is enough */
      var row=document.querySelector('#dbproCategories .dbpro-tool-row[data-tool-id="'+id+'"]:not(.coming)')||document.querySelector('#calculatorPage .dbpro-tool-row[data-tool-id="'+id+'"]:not(.coming)');
      var pageOpen=document.getElementById('calculatorPage')&&document.getElementById('calculatorPage').getBoundingClientRect().height>0;
      if(row&&pageOpen){row.click();try{window.scrollTo(0,0)}catch(_){}setTimeout(function(){try{toolTitle()}catch(_){}},80);return}
      if(++tries<12)setTimeout(go,120);
    })();
  }
  var GO={
    home:function(){show('dashboard')},
    projects:function(){if(typeof window.dbproOpenProjects==='function'){try{window.dbproOpenProjects();window.scrollTo(0,0);return}catch(_){}}viaMore('projects','projects')},
    estimate:function(){show('estimate')},
    drawing:function(){viaMore('drawing','drawing')},
    stairs:function(){openTool('stairs')},
    invoice:function(){viaMore('invoice','invoice')},
    team:function(){show('crewtime')},
    tools:function(){
      viaMore('calculator','calculator');
      /* inside a tool: the Tools tab goes back to the list of tools */
      setTimeout(function(){var v=document.querySelector('#calculatorPage .dbpro-tool-view');var h=document.querySelector('#calculatorPage .dbpro-tool-home');
        if(v&&h&&h.getBoundingClientRect().height===0){var b=v.querySelector('.dbpro-tool-back,[data-tool-back],.back');if(b)b.click()}},60);
    },
    payments:function(){show('payments')},
    materials:function(){viaMore('materials','materialAgenda')},
    deckprofit:function(){show('deckprofit')},
    actualprofit:function(){viaMore('actualprofit','actualprofit')},
    profile:function(){viaMore('profile','profile')},
    companies:function(){viaMore('companies','companies')},
    tutorials:function(){viaMore('tutorials','tutorials')},
    feedback:function(){viaMore('feedback','feedback')},
    tour:function(){if(window.DBPRO_TOUR)window.DBPRO_TOUR.start()},
    about:function(){viaMore('about')},
    legal:function(){viaMore('legal')},
    more:function(){openMore()}
  };
  function run(key){if(key!=='more')hideMore();var f=GO[key];if(f)f();setTimeout(sync,60);setTimeout(sync,400)}

  /* ---------- labels ---------- */
  var L={
    home:['Home','Início','Inicio'],projects:['Projects','Projetos','Proyectos'],tools:['Tools','Ferramentas','Herramientas'],team:['Team','Equipe','Equipo'],more:['More','Mais','Más'],
    q:['What do you want to do?','O que você quer fazer?','¿Qué quieres hacer?'],
    qsub:['Choose a task. Each one works on its own.','Escolha uma tarefa. Cada uma funciona sozinha.','Elige una tarea. Cada una funciona por separado.'],
    estimate:['New estimate','Novo orçamento','Nuevo presupuesto'],estimateD:['Price a deck step by step and send it to the customer.','Calcule o preço de um deck passo a passo e envie ao cliente.','Calcula el precio de un deck paso a paso y envíalo al cliente.'],
    start:['Start','Começar','Empezar'],
    drawing:['Deck drawing','Desenho do deck','Dibujo del deck'],drawingD:['Draw in 2D, view in 3D.','Desenhe em 2D e veja em 3D.','Dibuja en 2D y míralo en 3D.'],
    stairs:['Stairs','Escadas','Escaleras'],stairsD:['Steps, stringers and cut list.','Degraus, longarinas e lista de corte.','Peldaños, zancas y lista de corte.'],
    invoice:['Invoice','Fatura','Factura'],invoiceD:['Create and share the PDF.','Crie e compartilhe o PDF.','Crea y comparte el PDF.'],
    hours:['Team hours','Horas da equipe','Horas del equipo'],hoursD:['Log hours and see the totals.','Registre as horas e veja os totais.','Registra horas y mira los totales.'],
    calcs:['Calculators','Calculadoras','Calculadoras'],calcsD:['Boards, joists, concrete, railing.','Tábuas, vigas, concreto, guarda-corpo.','Tablas, vigas, concreto, barandilla.'],
    jobs:['Your jobs','Suas obras','Tus obras'],
    projectsD:['Every job, with status and documents.','Todas as obras, com status e documentos.','Todas las obras, con estado y documentos.'],
    payments:['Payments','Pagamentos','Pagos'],paymentsD:['What was received and what is still open.','O que foi recebido e o que está em aberto.','Lo recibido y lo que sigue pendiente.'],
    materials:['Materials','Materiais','Materiales'],materialsD:['Shopping list and deliveries.','Lista de compras e entregas.','Lista de compras y entregas.'],
    deckprofit:['Labor price','Preço da mão de obra','Precio de mano de obra'],deckprofitD:['Labor price, crew cost and margin for a job.','Preço da mão de obra, custo da equipe e margem da obra.','Precio de mano de obra, costo del equipo y margen de la obra.'],
    actualprofit:['Actual profit','Lucro real','Ganancia real'],actualprofitD:['Compare what you expected with what the job made.','Compare o que você esperava com o que a obra rendeu.','Compara lo esperado con lo que dejó la obra.'],
    gs:['Getting started','Primeiros passos','Primeros pasos'],
    gs1:['Add your company info','Preencha os dados da sua empresa','Completa los datos de tu empresa'],gs1D:['Name, phone and logo go on estimates and invoices.','Nome, telefone e logo saem nos orçamentos e faturas.','Nombre, teléfono y logo salen en presupuestos y facturas.'],
    gs2:['Create your first estimate','Crie seu primeiro orçamento','Crea tu primer presupuesto'],gs2D:['Takes about five minutes.','Leva uns cinco minutos.','Toma unos cinco minutos.'],
    gs3:['Add your crew','Cadastre sua equipe','Registra tu equipo'],gs3D:['Optional. Only if you log hours.','Opcional. Só se você registra horas.','Opcional. Solo si registras horas.'],
    of:['of','de','de'],done:['done','feitos','hechos'],
    business:['Your business','Seu negócio','Tu negocio'],
    gJobs:['Jobs','Obras','Obras'],gMoney:['Money','Dinheiro','Dinero'],gCompany:['Company','Empresa','Empresa'],gHelp:['Help','Ajuda','Ayuda'],
    profile:['Company profile','Perfil da empresa','Perfil de la empresa'],profileD:['Name, contact and logo used on documents.','Nome, contato e logo usados nos documentos.','Nombre, contacto y logo usados en documentos.'],
    companies:['Companies','Empresas','Empresas'],companiesD:['Other companies you issue invoices for.','Outras empresas para as quais você emite faturas.','Otras empresas para las que emites facturas.'],
    tutorials:['How to use the app','Como usar o app','Cómo usar la app'],tutorialsD:['Step by step of every part, DB Crew and what is new.','Passo a passo de cada parte, DB Crew e novidades.','Paso a paso de cada parte, DB Crew y novedades.'],
    tour:['App tour','Passeio pelo app','Recorrido por la app'],tourD:['See again where everything is.','Veja de novo onde fica cada coisa.','Mira otra vez dónde está cada cosa.'],
    feedback:['Send feedback','Enviar opinião','Enviar opinión'],feedbackD:['Tell us what to improve.','Conte o que podemos melhorar.','Cuéntanos qué mejorar.'],
    about:['About DB Pro','Sobre o DB Pro','Acerca de DB Pro'],aboutD:['Version and device check.','Versão e verificação do aparelho.','Versión y revisión del dispositivo.'],
    legal:['Legal & privacy','Termos e privacidade','Legal y privacidad'],legalD:['Terms, privacy and account deletion.','Termos, privacidade e exclusão da conta.','Términos, privacidad y eliminación de cuenta.'],
    drawingD2:['Draw the deck in 2D and view it in 3D.','Desenhe o deck em 2D e veja em 3D.','Dibuja el deck en 2D y míralo en 3D.'],
    invoiceD2:['Create and share a PDF invoice.','Crie e compartilhe a fatura em PDF.','Crea y comparte la factura en PDF.'],
    close:['Close','Fechar','Cerrar'],menu:['Everything in DB Pro','Tudo do DB Pro','Todo DB Pro']
  };

  /* ---------- bottom bar ---------- */
  var BAR=['home','projects','tools','team','more'];
  function buildBar(){
    if($('dbp27Bar'))return;
    var n=document.createElement('div');n.id='dbp27Bar';n.setAttribute('role','navigation');n.setAttribute('aria-label','Main');
    n.innerHTML=BAR.map(function(k){return '<button type="button" data-go="'+k+'"><span class="i">'+I[k]+'</span><span class="t">'+esc(T(L[k]))+'</span></button>'}).join('');
    document.body.appendChild(n);
  }
  var MAP={dashboardPage:'home',projectsPage:'projects',estimatePage:'projects',invoicePage:'projects',paymentsPage:'projects',materialAgendaPage:'projects',calculatorPage:'tools',crewtimePage:'team',helpersPage:'team'};
  function current(){var ps=document.querySelectorAll('.page');for(var i=0;i<ps.length;i++){if(!ps[i].classList.contains('hidden')&&ps[i].getBoundingClientRect().height>0)return ps[i].id}return ''}
  var lastKey='';
  function sync(){
    var id=current(),key=($('dbp27Sheet')&&$('dbp27Sheet').classList.contains('open'))?'more':(MAP[id]||'more');
    if(key!==lastKey){lastKey=key;var b=$('dbp27Bar');if(b)[].forEach.call(b.children,function(x){var on=x.getAttribute('data-go')===key;if(x.classList.contains('on')!==on)x.classList.toggle('on',on);if(on)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')})}
    var draw=id==='drawingPage';
    if(document.documentElement.classList.contains('dbp27-drawing')!==draw)document.documentElement.classList.toggle('dbp27-drawing',draw);
    if(id==='dashboardPage')renderHome();
    if(id==='estimatePage')estimateChoice();
    if(id==='drawingPage')drawTools();
  }

  /* ---------- home ---------- */
  function read(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(_){return null}}
  function count(v){if(!v)return 0;if(Array.isArray(v))return v.length;if(typeof v==='object')return Object.keys(v).length;return 0}
  function state(){
    var prof=null;try{if(typeof window.getProfile==='function')prof=window.getProfile()}catch(_){}
    var company=!!(prof&&String(prof.company||'').trim())||count(read('ld_companies_v12'))>0;
    var projects=count(read('ld_projects_v12'));
    var crew=count(read('dbproCrewHelpersV1'))>0||count(read('dbproTeamV2Crews'))>0;
    return {company:company,projects:projects,crew:crew};
  }
  function tile(key,title,desc,tone){return '<button type="button" class="dbp27-tile tone-'+tone+'" data-go="'+key+'"><span class="i">'+I[key==='tools'?'tools':key==='team'?'hours':key]+'</span><strong>'+esc(T(title))+'</strong><small>'+esc(T(desc))+'</small></button>'}
  function row(key,icon,title,desc){return '<button type="button" class="dbp27-row" data-go="'+key+'"><span class="i">'+I[icon]+'</span><span class="c"><strong>'+esc(T(title))+'</strong><small>'+esc(T(desc))+'</small></span><span class="ch">'+I.chev+'</span></button>'}
  function step(done,key,title,desc){return '<button type="button" class="dbp27-step'+(done?' done':'')+'" data-go="'+key+'"><span class="n">'+(done?I.check:'')+'</span><span class="c"><strong>'+esc(T(title))+'</strong><small>'+esc(T(desc))+'</small></span><span class="ch">'+I.chev+'</span></button>'}
  var lastHome='';
  function renderHome(){
    var dash=$('dashboardPage');if(!dash)return;
    var s=state(),sig=[s.company,s.projects,s.crew,lang()].join('|');
    var host=$('dbp27Home');
    if(host&&sig===lastHome&&host.parentNode===dash)return;
    lastHome=sig;
    if(!host){host=document.createElement('section');host.id='dbp27Home'}
    if(host.parentNode!==dash)dash.insertBefore(host,dash.firstChild);
    var doneN=(s.company?1:0)+(s.projects?1:0)+(s.crew?1:0);
    var showGs=!(s.company&&s.projects>0);
    var h='';
    h+='<div class="dbp27-hello"><h1>'+esc(T(L.q))+'</h1><p>'+esc(T(L.qsub))+'</p></div>';
    h+='<button type="button" class="dbp27-primary" data-go="estimate"><span class="i">'+I.estimate+'</span><span class="c"><strong>'+esc(T(L.estimate))+'</strong><small>'+esc(T(L.estimateD))+'</small></span><span class="go">'+esc(T(L.start))+'</span></button>';
    h+='<div class="dbp27-grid">'+tile('drawing',L.drawing,L.drawingD,'a')+tile('stairs',L.stairs,L.stairsD,'b')+tile('invoice',L.invoice,L.invoiceD,'c')+tile('team',L.hours,L.hoursD,'d')+'</div>';
    h+=row('tools','tools',L.calcs,L.calcsD).replace('dbp27-row','dbp27-row solo');
    if(showGs){
      h+='<div class="dbp27-card"><div class="dbp27-card-h"><h2>'+esc(T(L.gs))+'</h2><span class="pill">'+doneN+' '+esc(T(L.of))+' 3</span></div>'
        +step(s.company,'profile',L.gs1,L.gs1D)+step(s.projects>0,'estimate',L.gs2,L.gs2D)+step(s.crew,'team',L.gs3,L.gs3D)+'</div>';
    }
    h+='<div class="dbp27-card"><div class="dbp27-card-h"><h2>'+esc(T(L.jobs))+'</h2></div>'
      +row('projects','projects',L.projects,L.projectsD)+row('payments','payments',L.payments,L.paymentsD)+row('materials','materials',L.materials,L.materialsD)+row('deckprofit','profit',L.deckprofit,L.deckprofitD)+'</div>';
    if(s.projects>0)h+='<h2 class="dbp27-section">'+esc(T(L.business))+'</h2>';
    host.innerHTML=h;
    var empty=s.projects===0;
    if(document.documentElement.classList.contains('dbp27-empty')!==empty)document.documentElement.classList.toggle('dbp27-empty',empty);
  }

  /* ---------- more menu ---------- */
  function group(title,rows){return '<div class="dbp27-card"><div class="dbp27-card-h"><h2>'+esc(T(title))+'</h2></div>'+rows.join('')+'</div>'}
  function buildSheet(){
    var s=$('dbp27Sheet');
    if(!s){s=document.createElement('div');s.id='dbp27Sheet';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');document.body.appendChild(s)}
    s.setAttribute('aria-label',T(L.more));
    s.innerHTML='<div class="dbp27-sheet-in"><div class="dbp27-sheet-h"><h1>'+esc(T(L.menu))+'</h1><button type="button" class="x" data-close="1" aria-label="'+esc(T(L.close))+'">'+I.close+'</button></div>'
      +group(L.gJobs,[row('estimate','estimate',L.estimate,L.estimateD),row('projects','projects',L.projects,L.projectsD),row('drawing','drawing',L.drawing,L.drawingD2),row('invoice','invoice',L.invoice,L.invoiceD2),row('materials','materials',L.materials,L.materialsD)])
      +group(L.gMoney,[row('payments','payments',L.payments,L.paymentsD),row('deckprofit','profit',L.deckprofit,L.deckprofitD),row('actualprofit','profit',L.actualprofit,L.actualprofitD)])
      +group(L.gCompany,[row('profile','company',L.profile,L.profileD),row('companies','companies',L.companies,L.companiesD)])
      +group(L.gHelp,[row('tour','about',L.tour,L.tourD),row('tutorials','learn',L.tutorials,L.tutorialsD),row('feedback','feedback',L.feedback,L.feedbackD),row('about','about',L.about,L.aboutD),row('legal','legal',L.legal,L.legalD)])
      +'</div>';
    return s;
  }
  function openMore(){
    var s=buildSheet();
    if(s.classList.contains('open')){hideMore();sync();return}
    s.classList.add('open');s.scrollTop=0;document.documentElement.classList.add('dbp27-sheet-open');sync();
  }

  /* ---------- New estimate: one question, two ways of charging explained ---------- */
  var EQ=['How do you charge for this job?','Como você cobra esta obra?','¿Cómo cobras esta obra?'];
  var EO={estimateModeDetailedBtn:[['By item','Por item','Por partida'],['You enter the measurements and your rates. The app adds up the total.','Você informa as medidas e os seus valores. O app soma o total.','Ingresas las medidas y tus tarifas. La app suma el total.']],
          estimateModePackageBtn:[['Fixed price','Preço fechado','Precio cerrado'],['You enter one total for the job and mark what is included.','Você informa um valor único para a obra e marca o que está incluído.','Ingresas un total por la obra y marcas lo que incluye.']]};
  function estimateChoice(){
    var q=$('pkgModeQuestion');if(q){var t=T(EQ);if(q.textContent!==t)q.textContent=t}
    for(var id in EO){var b=$(id);if(!b||b.querySelector('.dbp27-opt'))continue;
      var r=document.createElement('span');r.className='dbp27-radio';r.setAttribute('aria-hidden','true');
      var o=document.createElement('span');o.className='dbp27-opt';o.innerHTML='<strong>'+esc(T(EO[id][0]))+'</strong><em>'+esc(T(EO[id][1]))+'</em>';
      b.insertBefore(o,b.firstChild);b.insertBefore(r,b.firstChild);}
  }

  /* ---------- measurements: fractions to 1/16 in every quick calculator ---------- */
  function fracIn(v){try{if(typeof window.formatImperialInches==='function')return window.formatImperialInches(v)}catch(_){}return (Math.round(v*16)/16)+'"'}
  function ftIn(feet){try{if(typeof window.formatFeetInchesFraction==='function')return window.formatFeetInchesFraction(feet*12)}catch(_){}return feet.toFixed(2)+' ft'}
  function num(id){var e=$(id);if(!e)return 0;var v=0;try{v=typeof window.parseMeasure==='function'?window.parseMeasure(e.value):parseFloat(e.value)}catch(_){}return isFinite(v)?v:0}
  function setTxt(id,t){var e=$(id);if(e&&e.textContent!==t)e.textContent=t}
  function fractionOutputs(){
    var lf=num('lfQty')*num('lfLen');if($('lfTotal'))setTxt('lfTotal',lf?lf.toFixed(2)+' LF · '+ftIn(lf):'0.00');
    var b=$('cbLf');if(b){var m=/^([\d.]+)\s*LF/.exec(b.textContent||'');if(m&&+m[1]>0&&b.textContent.indexOf('·')<0)b.textContent=m[1]+' LF · '+ftIn(+m[1])}
    var rise=num('csRise'),target=num('csRiser');if($('csCount')&&rise>0&&target>0){var c=Math.ceil(rise/target-1e-9);setTxt('csCount',c+' × '+fracIn(rise/c))}
  }
  function fractionFields(){
    ['ccDia','ccDepth'].forEach(function(id){var e=$(id);if(e&&e.type==='number'){var v=e.value;e.type='text';e.setAttribute('inputmode','text');e.removeAttribute('step');e.removeAttribute('min');e.value=v;if(!e.placeholder)e.placeholder=id==='ccDia'?'Ex: 12 or 12 1/2':'Ex: 36 or 36 1/2'}});
    var f=window.deckTools;
    if(typeof f==='function'&&!f.__dbp27){var w=function(){var r=f.apply(this,arguments);try{fractionOutputs()}catch(_){}return r};w.__dbp27=true;window.deckTools=w}
  }

  /* ---------- drawing: two tidy rows of tools, the rest behind "More" ---------- */
  var LM=['More','Mais','Más'];
  function drawTools(){
    var pg=$('drawingPage');if(!pg)return;
    var cad=pg.querySelector('.dbpro-cad-toolbar'),det=pg.querySelector('.dbpro-detail-toolbar');if(!cad||!det)return;
    var w=$('dbp27Tools');
    if(!w){w=document.createElement('div');w.id='dbp27Tools';cad.parentNode.insertBefore(w,cad);
      var m=document.createElement('button');m.type='button';m.id='dbp27ToolsMore';m.setAttribute('aria-expanded','false');
      m.innerHTML='<span aria-hidden="true">⋯</span><small>'+esc(T(LM))+'</small>';
      m.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var on=!w.classList.contains('more');w.classList.toggle('more',on);m.classList.toggle('on',on);m.setAttribute('aria-expanded',on?'true':'false')});
      w.appendChild(m);}
    if(cad.parentNode!==w)w.insertBefore(cad,w.firstChild);
    if(det.parentNode!==w)w.insertBefore(det,$('dbp27ToolsMore'));
    var house=$('dbproLedgerTool');if(house&&house.parentNode!==w)w.insertBefore(house,$('dbp27ToolsMore'));
    var ms=w.querySelector('[data-draw-tool="dimension"]');if(ms&&!ms.getAttribute('data-dbp27-label'))ms.setAttribute('data-dbp27-label',T(['Measures','Medidas','Medidas']));
  }

  /* ---------- small on-screen message ---------- */
  function toast(msg){
    var t=$('dbp27Toast');if(!t){t=document.createElement('div');t.id='dbp27Toast';t.setAttribute('role','status');t.setAttribute('aria-live','polite');document.body.appendChild(t)}
    t.textContent=msg;t.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove('show')},3600);
  }
  /* House: it marks the selected side as the one against the house. Say so, and say what is missing when nothing is selected. */
  var LH={need:['Tap Edit, tap the side that touches the house, then tap House.','Toque em Editar, toque no lado que encosta na casa e depois em Casa.','Toca Editar, toca el lado que da a la casa y luego Casa.'],
          done:['House side set: no railing and no fascia on it.','Lado da casa definido: sem guarda-corpo e sem fascia nele.','Lado de la casa definido: sin barandilla ni fascia.']};
  function houseFeedback(){
    var s=window.drawState||window.__DBPRO_DRAW_STATE,ok=false;
    try{var i=s&&Number.isInteger(s.selected)?s.selected:-1,it=i>=0?s.items[i]:null;ok=!!(it&&/LEDGER|HOUSE/i.test(String(it.label||'')))}catch(_){}
    toast(T(ok?LH.done:LH.need));
  }

  /* ---------- wiring ---------- */
  function onClick(e){
    var c=e.target&&e.target.closest&&e.target.closest('[data-close]');
    if(c&&c.closest('#dbp27Sheet')){e.preventDefault();hideMore();sync();return}
    var b=e.target&&e.target.closest&&e.target.closest('#dbp27Bar [data-go],#dbp27Home [data-go],#dbp27Sheet [data-go]');
    if(!b)return;
    e.preventDefault();e.stopPropagation();
    run(b.getAttribute('data-go'));
  }
  function start(){
    document.documentElement.classList.add('dbp27');
    buildBar();renderHome();sync();
    fractionFields();setTimeout(fractionFields,1500);
    document.addEventListener('click',onClick,true);
    document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('#dbproLedgerTool'))setTimeout(houseFeedback,80)},true);
    try{if(window.DBPRO_I18N&&window.DBPRO_I18N.add)window.DBPRO_I18N.add([['Deck Structure','Estrutura do deck','Estructura del deck'],['Configure the entire structure and save at once.','Configure toda a estrutura e salve de uma vez.','Configura toda la estructura y guarda de una vez.'],['1. Deck setup','1. Configuração do deck','1. Configuración del deck'],['House / Ledger','Lado da casa','Lado de la casa'],['Auto','Automático','Automático'],['Top side','Lado de cima','Lado de arriba'],['Bottom side','Lado de baixo','Lado de abajo'],['Left side','Lado esquerdo','Lado izquierdo'],['Right side','Lado direito','Lado derecho'],['Freestanding / no ledger','Solto, sem encostar na casa','Independiente, sin apoyo en la casa'],['Auto — perpendicular to joists','Automático: atravessado nos joists','Automático: perpendicular a las viguetas'],['Board gap','Espaço entre tábuas','Separación entre tablas'],['2. Joists','2. Joists','2. Viguetas'],['Spacing','Espaçamento','Separación'],['Direction','Sentido','Sentido'],['Size','Bitola','Medida'],['3. Beams','3. Vigas','3. Vigas'],['Count','Quantidade','Cantidad'],['1 beam','1 viga','1 viga'],['2 beams','2 vigas','2 vigas'],['3 beams','3 vigas','3 vigas'],['4 beams','4 vigas','4 vigas'],['5 beams','5 vigas','5 vigas'],['6 beams','6 vigas','6 vigas'],['Custom count','Quantidade personalizada','Cantidad personalizada'],['Edge offset','Recuo da borda','Retiro del borde'],['Plies','Camadas','Capas'],['1 ply','1 camada','1 capa'],['2 plies','2 camadas','2 capas'],['3 plies','3 camadas','3 capas'],['4. Posts and footings','4. Postes e sapatas','4. Postes y zapatas'],['Max spacing','Espaçamento máximo','Separación máxima'],['Post','Poste','Poste'],['Footing diameter','Diâmetro da sapata','Diámetro de la zapata'],['Depth','Profundidade','Profundidad'],['Save structure','Salvar estrutura','Guardar estructura'],['One setup feeds Structure, 3D, Technical Sheet and Materials. No duplicate tools are added to the drawing toolbar.','Uma configuração só alimenta a Estrutura, o 3D, a Folha técnica e os Materiais.','Una sola configuración alimenta la Estructura, el 3D, la Hoja técnica y los Materiales.'],['Clear the entire drawing? Lines, stairs, beams, footings and dimensions will be removed.','Limpar o desenho inteiro? Linhas, escadas, vigas, sapatas e cotas serão removidas.','¿Borrar todo el dibujo? Se eliminarán líneas, escaleras, vigas, zapatas y cotas.'],['Selected line','Linha selecionada','Línea seleccionada'],['Selected beam','Viga selecionada','Viga seleccionada']])}catch(_){}
    document.addEventListener('click',function(){setTimeout(sync,80)},false);
    document.addEventListener('keydown',function(e){if(e.key==='Escape')hideMore()});
    /* keyboard open: keep the bar out of the way of the field being typed in */
    document.addEventListener('focusin',function(e){var t=e.target;if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&!/^(checkbox|radio|button|submit|file|range)$/.test(t.type||''))document.documentElement.classList.add('dbp27-typing')});
    document.addEventListener('focusout',function(){setTimeout(function(){var a=document.activeElement;if(!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))document.documentElement.classList.remove('dbp27-typing')},120)});
    /* the visible page changes through class="hidden" on .page: watch only that */
    try{var mo=new MutationObserver(function(){setTimeout(sync,0)});[].forEach.call(document.querySelectorAll('.page'),function(p){mo.observe(p,{attributes:true,attributeFilter:['class']})})}catch(_){}
    window.addEventListener('storage',function(){lastHome='';if(current()==='dashboardPage')renderHome()});
    window.addEventListener('pageshow',function(){lastHome='';sync()});
    [300,1200,3000].forEach(function(ms){setTimeout(sync,ms)});
  }
  /* ---------- P84.27.13 Tools: one flat list, four groups, one icon style ----------
     Replaces the hero, search, "continue", "recent", favourites and six collapsible
     categories. Each line opens the app's own tool. */
  var TI={
    stairs:I.stairs,
    quickStairs:svg('<path d="M4 19h5v-5h5V9h5"/><path d="M18 4v0M19 5l-2-2-2 2M17 3v4"/>'),
    deckArea:svg('<rect x="4" y="5" width="16" height="14" rx="1.5"/><path d="M4 9.7h16M4 14.3h16"/>'),
    boards:svg('<rect x="3.5" y="5" width="17" height="4" rx="1"/><rect x="3.5" y="10" width="17" height="4" rx="1"/><rect x="3.5" y="15" width="17" height="4" rx="1"/>'),
    joists:svg('<path d="M4 6h16M4 18h16"/><path d="M7 6v12M12 6v12M17 6v12"/>'),
    railing:svg('<path d="M3.5 7h17M3.5 17h17"/><path d="M5 4.5V20M19 4.5V20M9.7 7v10M14.3 7v10"/>'),
    materialPlanner:svg('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="m8.5 10 1.2 1.2L12 9M8.5 15l1.2 1.2L12 14M14 10.5h2M14 15.5h2"/>'),
    concrete:svg('<path d="M9 4h6v8H9z"/><path d="M6 12h12l1.5 5h-15z"/><path d="M3.5 20h17"/>'),
    linear:svg('<rect x="3" y="8.5" width="18" height="7" rx="1.5"/><path d="M7 8.5v3M11 8.5v2M15 8.5v3M19 8.5v2"/>'),
    measureCalc:svg('<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7"/><path d="M9 12.5h2M10 11.5v2M13.5 12.5h2M9 16.5h2M13.5 16h2M13.5 17.5h2"/>'),
    regular:I.tools,
    profit:I.profit
  };
  var TGROUPS=[
    {name:['Stairs','Escadas','Escaleras'],ids:['stairs','quickStairs']},
    {name:['Deck','Deck','Deck'],ids:['deckArea','boards','joists','railing']},
    {name:['Materials','Materiais','Materiales'],ids:['materialPlanner','concrete','linear']},
    {name:['Measures and money','Medidas e contas','Medidas y cuentas'],ids:['measureCalc','profit']}
  ];
  var TTEXT={
    stairs:[['Stair designer','Projetista de escadas','Diseñador de escaleras'],['Measures, drawing and cut list','Medidas, desenho e lista de cortes','Medidas, dibujo y lista de cortes']],
    quickStairs:[['Quick riser count','Espelhos rápidos','Contrahuellas rápidas'],['Only how many risers and their height','Só a quantidade e a altura dos espelhos','Solo la cantidad y la altura']],
    deckArea:[['Deck area','Área do deck','Área del deck'],['Square feet of the deck','Metragem quadrada (sq ft)','Pies cuadrados del deck']],
    boards:[['Deck boards','Tábuas do piso','Tablas del piso'],['Quantity, gap and waste','Quantidade, vão e desperdício','Cantidad, separación y desperdicio']],
    joists:[['Joists','Joists','Viguetas'],['Quantity by spacing','Quantidade pelo espaçamento','Cantidad según la separación']],
    railing:[['Railing','Guarda-corpo','Barandilla'],['Sections for the railing run','Seções para o comprimento do guarda-corpo','Secciones para el largo de la barandilla']],
    materialPlanner:[['Material list','Lista de materiais','Lista de materiales'],['Build the shopping list for the job','Monte a lista de compras da obra','Arme la lista de compras de la obra']],
    concrete:[['Footing concrete','Concreto das sapatas','Concreto de zapatas'],['80 lb bags for the footings','Sacos de 80 lb para as sapatas','Bolsas de 80 lb para las zapatas']],
    linear:[['Linear feet','Pés lineares','Pies lineales'],['Quantity × length','Quantidade × comprimento','Cantidad × longitud']],
    measureCalc:[['Construction calculator','Calculadora de construção','Calculadora de construcción'],['Add feet, inches and fractions','Some pés, polegadas e frações','Sume pies, pulgadas y fracciones']],
    regular:[['Calculator','Calculadora','Calculadora'],['Everyday math','Contas do dia a dia','Cuentas del día a día']],
    profit:[['Job profit','Lucro da obra','Ganancia de la obra'],['Job balance and crew cost','Saldo da obra e custo da equipe','Saldo de la obra y costo del equipo']]
  };
  function toolRow(id){return document.querySelector('#dbproCategories .dbpro-tool-row[data-tool-id="'+id+'"]:not(.coming)')||document.querySelector('#calculatorPage .dbpro-tool-row[data-tool-id="'+id+'"]:not(.coming)')}
  var lastTools='';
  function renderTools(){
    var home=document.querySelector('#calculatorPage .dbpro-tool-home');if(!home)return;
    var box=$('dbp27ToolsHome');
    var avail=[];TGROUPS.forEach(function(g){g.ids.forEach(function(id){if(toolRow(id))avail.push(id)})});
    var sig=lang()+'|'+avail.join(',');
    if(box&&sig===lastTools)return;
    if(!avail.length)return;
    if(!box){box=document.createElement('div');box.id='dbp27ToolsHome';home.insertBefore(box,home.firstChild);
      box.addEventListener('click',function(e){var b=e.target.closest('[data-tool]');if(!b)return;var r=toolRow(b.getAttribute('data-tool'));if(r){r.click();setTimeout(toolTitle,60);setTimeout(toolTitle,400)}})}
    lastTools=sig;home.classList.add('dbp27-tools-on');
    var h='<h1>'+esc(T(['Tools','Ferramentas','Herramientas']))+'</h1><p class="dbp27-th-sub">'+esc(T(['Calculators for the job site.','Calculadoras para a obra.','Calculadoras para la obra.']))+'</p>';
    TGROUPS.forEach(function(g){
      var ids=g.ids.filter(function(id){return avail.indexOf(id)>=0});if(!ids.length)return;
      h+='<h2>'+esc(T(g.name))+'</h2><div class="dbp27-th-card">';
      ids.forEach(function(id){var t=TTEXT[id];h+='<button type="button" class="dbp27-th-row" data-tool="'+id+'"><span class="dbp27-th-ico">'+(TI[id]||I.tools)+'</span><span class="dbp27-th-txt"><b>'+esc(T(t[0]))+'</b><small>'+esc(T(t[1]))+'</small></span><span class="dbp27-th-chev">'+I.chev+'</span></button>'});
      h+='</div>'});
    box.innerHTML=h;
  }
  function toolTitle(){ /* the same name inside the tool as on the list */
    var t=$('dbproToolTitle');if(!t)return;
    var open=[].filter.call(document.querySelectorAll('#calculatorPage .dbpro-tool-view .dbpro-tool-panel'),function(p){return p.style.display!=='none'&&p.getBoundingClientRect().height>0})[0];
    if(!open)return;var id=String(open.id||'').replace('dbproPanel-','');if(TTEXT[id]){var n=T(TTEXT[id][0]);if(t.textContent!==n)t.textContent=n}
  }
  [400,1300,3200].forEach(function(ms){setTimeout(function(){renderTools();toolTitle()},ms)});
  document.addEventListener('click',function(){setTimeout(function(){renderTools();toolTitle()},250)},true);

  window.DBPRO_SIMPLE_NAV={go:run,refresh:function(){lastHome='';sync()},toast:toast};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
