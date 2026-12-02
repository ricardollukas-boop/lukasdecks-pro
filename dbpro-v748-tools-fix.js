(function(){
  const COPY={
    en:{head:'Professional Tools',sub:'Fast access to the tools you use on every job.',search:'Search tools',favorites:'Favorites',empty:'No tools found.',clear:'Clear search',back:'Back to tools',soon:'Soon',cats:{Everyday:'Everyday',Deck:'Deck',Stairs:'Stairs',Materials:'Materials',Railings:'Railings',Business:'Business'},tools:{
      regular:['Regular Calculator','Fast everyday math.'],deckArea:['Deck Area','Calculate square footage.'],boards:['Board Calculator','Boards, gaps and waste.'],joists:['Joist Calculator','Estimate joist quantities.'],stairs:['Professional Stair Designer','Geometry, fractions and cut list.'],concrete:['Concrete Footings','Estimate 80 lb concrete bags.'],linear:['Linear Feet','Quantity × length.'],railing:['Railing Calculator','Estimate railing sections.'],quickStairs:['Quick Riser Calculator','Fast approximate riser count.'],profit:['Profit / Helper Cost','Check job balance and labor.'],beam:['Beam Calculator','Beam planning tool.'],stringer:['Stringer Layout','Marking and cut layout.'],baluster:['Baluster Calculator','Spacing and quantity.'],labor:['Labor Hours','Crew time and cost.']}},
    pt:{head:'Ferramentas Profissionais',sub:'Acesso rápido às ferramentas usadas em cada obra.',search:'Pesquisar ferramentas',favorites:'Favoritos',empty:'Nenhuma ferramenta encontrada.',clear:'Limpar pesquisa',back:'Voltar às ferramentas',soon:'Em breve',cats:{Everyday:'DIA A DIA',Deck:'DECK',Stairs:'ESCADAS',Materials:'MATERIAIS',Railings:'GUARDA-CORPOS',Business:'NEGÓCIO'},tools:{
      regular:['Calculadora','Cálculos rápidos do dia a dia.'],deckArea:['Área do Deck','Calcule a metragem quadrada.'],boards:['Calculadora de Tábuas','Tábuas, espaçamento e desperdício.'],joists:['Calculadora de Joists','Estime a quantidade de joists.'],stairs:['Projetista de Escadas','Geometria, frações e lista de cortes.'],concrete:['Sapatas de Concreto','Estime sacos de concreto de 80 lb.'],linear:['Pés Lineares','Quantidade × comprimento.'],railing:['Calculadora de Guarda-corpo','Estime seções de guarda-corpo.'],quickStairs:['Calculadora Rápida de Espelhos','Estimativa rápida de espelhos.'],profit:['Lucro / Custo da Equipe','Confira saldo da obra e mão de obra.'],beam:['Calculadora de Vigas','Planejamento de vigas.'],stringer:['Layout de Longarina','Marcação e layout de corte.'],baluster:['Calculadora de Balaústres','Espaçamento e quantidade.'],labor:['Horas de Trabalho','Tempo e custo da equipe.']}},
    es:{head:'Herramientas Profesionales',sub:'Acceso rápido a las herramientas que usa en cada obra.',search:'Buscar herramientas',favorites:'Favoritos',empty:'No se encontraron herramientas.',clear:'Limpiar búsqueda',back:'Volver a herramientas',soon:'Próximamente',cats:{Everyday:'USO DIARIO',Deck:'DECK',Stairs:'ESCALERAS',Materials:'MATERIALES',Railings:'BARANDILLAS',Business:'NEGOCIO'},tools:{}},
    fr:{head:'Outils Professionnels',sub:'Accès rapide aux outils utilisés sur chaque chantier.',search:'Rechercher des outils',favorites:'Favoris',empty:'Aucun outil trouvé.',clear:'Effacer la recherche',back:'Retour aux outils',soon:'Bientôt',cats:{Everyday:'QUOTIDIEN',Deck:'TERRASSE',Stairs:'ESCALIERS',Materials:'MATÉRIAUX',Railings:'GARDE-CORPS',Business:'ENTREPRISE'},tools:{}},
    it:{head:'Strumenti Professionali',sub:'Accesso rapido agli strumenti usati in ogni lavoro.',search:'Cerca strumenti',favorites:'Preferiti',empty:'Nessuno strumento trovato.',clear:'Cancella ricerca',back:'Torna agli strumenti',soon:'Presto',cats:{Everyday:'QUOTIDIANO',Deck:'DECK',Stairs:'SCALE',Materials:'MATERIALI',Railings:'RINGHIERE',Business:'AZIENDA'},tools:{}}
  };
  const IDS=['regular','deckArea','boards','joists','stairs','concrete','linear','railing','quickStairs','profit','beam','stringer','baluster','labor'];
  const EN= COPY.en.tools;
  const fallbackTools={es:{regular:['Calculadora Común','Cálculos rápidos cotidianos.'],deckArea:['Área del Deck','Calcule los pies cuadrados.'],boards:['Calculadora de Tablas','Tablas, espacios y desperdicio.'],joists:['Calculadora de Viguetas','Estime la cantidad de viguetas.'],stairs:['Diseñador Profesional de Escaleras','Geometría, fracciones y lista de cortes.'],concrete:['Zapatas de Concreto','Estime bolsas de concreto de 80 lb.'],linear:['Pies Lineales','Cantidad × longitud.'],railing:['Calculadora de Barandillas','Estime secciones de barandilla.'],quickStairs:['Calculadora Rápida de Contrahuellas','Estimación rápida de contrahuellas.'],profit:['Ganancia / Costo de Equipo','Revise saldo del trabajo y mano de obra.'],beam:['Calculadora de Vigas','Planificación de vigas.'],stringer:['Diseño de Zanca','Marcado y diseño de corte.'],baluster:['Calculadora de Balaustres','Espaciado y cantidad.'],labor:['Horas de Trabajo','Tiempo y costo del equipo.']},fr:{regular:['Calculatrice Standard','Calculs rapides du quotidien.'],deckArea:['Surface de Terrasse','Calculez la surface.'],boards:['Calculatrice de Planches','Planches, écarts et pertes.'],joists:['Calculatrice of Solives','Estimez le nombre de solives.'],stairs:['Concepteur Professionnel d’Escaliers','Géométrie, fractions et liste de coupe.'],concrete:['Semelles en Béton','Estimez les sacs de béton de 80 lb.'],linear:['Pieds Linéaires','Quantité × longueur.'],railing:['Calculatrice of Garde-corps','Estimez les sections.'],quickStairs:['Calcul Rapide des Contremarches','Estimation rapide des contremarches.'],profit:['Bénéfice / Coût Équipe','Vérifiez le solde et la main-d’œuvre.'],beam:['Calculatrice of Poutres','Planification des poutres.'],stringer:['Tracé du Limon','Marquage et tracé de coupe.'],baluster:['Calculatrice of Balustres','Espacement et quantité.'],labor:['Heures of Travail','Temps et coût de l’équipe.']},it:{regular:['Calcolatrice Standard','Calcoli rapidi quotidiani.'],deckArea:['Area del Deck','Calcola la superficie.'],boards:['Calcolatrice Tavole','Tavole, spazi e scarto.'],joists:['Calcolatrice Travetti','Stima la quantità di travetti.'],stairs:['Progettista Professionale di Scale','Geometria, frazioni e lista tagli.'],concrete:['Plinti in Calcestruzzo','Stima sacchi di calcestruzzo da 80 lb.'],linear:['Piedi Lineari','Quantità × lunghezza.'],railing:['Calcolatrice Ringhiere','Stima le sezioni della ringhiera.'],quickStairs:['Calcolo Rapido Alzate','Stima rapida delle alzate.'],profit:['Profitto / Costo Squadra','Controlla saldo e manodopera.'],beam:['Calcolatrice Travi','Pianificazione delle travi.'],stringer:['Layout Cosciale','Marcatura e layout di taglio.'],baluster:['Calcolatrice Balaustre','Spaziatura e quantità.'],labor:['Ore di Lavoro','Tempo e costo della squadra.']}};
  Object.keys(fallbackTools).forEach(k=>COPY[k].tools=fallbackTools[k]);
  function language(){let v=String(document.getElementById('languageSelect')?.value||localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('dbproLanguage')||'en').toLowerCase();if(v.startsWith('pt'))return'pt';if(v.startsWith('es'))return'es';if(v.startsWith('fr'))return'fr';if(v.startsWith('it'))return'it';return'en'}
  function data(){return COPY[language()]||COPY.en}
  window.DBPRO_TOOL_TEXT=function(t){const d=data(),pair=d.tools[t.id]||EN[t.id]||[t.title,t.desc];return {title:pair[0],desc:pair[1]}};
  window.DBPRO_TOOL_CATEGORY=function(cat){return data().cats[cat]||cat};
  window.DBPRO_TOOL_SEARCH_TEXT=function(t){const p=window.DBPRO_TOOL_TEXT(t);return [t.title,t.desc,t.cat,p.title,p.desc,window.DBPRO_TOOL_CATEGORY(t.cat)].join(' ').toLowerCase()};
  function apply(){
    const home=document.querySelector('#calculatorPage .dbpro-tool-home');if(!home)return;
    const d=data();const h=home.querySelector('.dbpro-tool-head h1'),p=home.querySelector('.dbpro-tool-head p'),input=home.querySelector('#dbproToolSearch'),clear=home.querySelector('#dbproToolClear'),fav=home.querySelector('#dbproFavWrap .dbpro-category-title'),empty=home.querySelector('#dbproToolEmpty'),back=document.querySelector('#dbproToolBack');
    if(h)h.textContent=d.head;if(p)p.textContent=d.sub;const count=home.querySelector('#dbproToolCount'),contTitle=home.querySelector('#dbproContinueWrap .dbpro-category-title');if(count){const rows=[...document.querySelectorAll('#calculatorPage .dbpro-tool-row')],a=new Set(rows.filter(r=>!r.classList.contains('coming')).map(r=>r.dataset.toolId)).size||10,b=new Set(rows.filter(r=>r.classList.contains('coming')).map(r=>r.dataset.toolId)).size||4;count.textContent=language()==='pt'?`${a} ferramentas disponíveis • ${b} em desenvolvimento`:language()==='es'?`${a} herramientas disponibles • ${b} en desarrollo`:language()==='fr'?`${a} outils disponibles • ${b} en développement`:language()==='it'?`${a} strumenti disponibili • ${b} in sviluppo`:`${a} tools available • ${b} in development`;}if(contTitle)contTitle.textContent=language()==='pt'?'Continuar trabalhando':language()==='es'?'Continuar trabajando':language()==='fr'?'Continuer le travail':language()==='it'?'Continua a lavorare':'Continue working';if(input)input.placeholder=d.search;if(clear)clear.setAttribute('aria-label',d.clear);if(fav)fav.textContent=d.favorites;if(empty)empty.textContent=d.empty;if(back)back.setAttribute('aria-label',d.back);
    document.querySelectorAll('#calculatorPage .dbpro-category-title').forEach(el=>{const original=Object.keys(COPY.en.cats).find(k=>[COPY.en.cats[k],COPY.pt.cats[k],COPY.es.cats[k],COPY.fr.cats[k],COPY.it.cats[k]].includes(el.textContent.trim()));if(original)el.textContent=d.cats[original]||original});
    document.querySelectorAll('#calculatorPage .dbpro-tool-row').forEach((row,i)=>{const strong=row.querySelector('strong'),small=row.querySelector('small');if(!strong)return;let id=row.dataset.toolId; if(!id){const txt=strong.textContent.trim();id=IDS.find(x=>Object.values(COPY).some(L=>(L.tools[x]||[])[0]===txt))||IDS[i%IDS.length];row.dataset.toolId=id}const pair=d.tools[id]||EN[id];if(pair){strong.textContent=pair[0];if(small)small.textContent=pair[1]}if(row.classList.contains('coming'))row.dataset.soon=d.soon});
    document.querySelectorAll('#calculatorPage .dbpro-tool-row.coming').forEach(row=>row.style.setProperty('--dbpro-soon',`"${d.soon}"`));
  }
  let applyQueued=false;
  function queueApply(){if(applyQueued)return;applyQueued=true;requestAnimationFrame(()=>{applyQueued=false;apply()})}
  const obs=new MutationObserver(queueApply);
  function start(){
    apply();
    const page=document.getElementById('calculatorPage');
    const categories=page&&page.querySelector('#dbproCategories');
    if(categories)obs.observe(categories,{childList:true});
    const old=window.setAppLanguage;
    if(typeof old==='function'&&!old.__v748){
      const wrapped=function(){const r=old.apply(this,arguments);queueApply();setTimeout(queueApply,80);return r};
      wrapped.__v748=true;window.setAppLanguage=wrapped
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();


/* DB Pro RC1.2 P84.20.30 — Professional Tools productivity */
(function(){
  'use strict';
  const ROOT='#calculatorPage .dbpro-tool-home';
  const COLLAPSE_KEY='dbproToolsCollapsedV8430';
  const HISTORY_KEY='dbproToolsHistoryV8430';
  const SYNONYMS={
    stairs:'stair stairs escada escadas stringer longarina riser espelho tread pisada 2x12',
    deckArea:'deck area square feet sqft metragem quadrada área superficie',
    boards:'board boards decking plank planks tábua tábuas tablas planches tavole',
    joists:'joist joists viga barrotes vigueta solive travetti',
    beam:'beam beams girder viga vigas poutre travi',
    concrete:'concrete footing footings concreto sapata sapatas béton calcestruzzo',
    railing:'railing railings guardrail guarda-corpo barandilla garde-corps ringhiera',
    baluster:'baluster balusters spindle spindles balaústre balaústres',
    profit:'profit lucro margin margem labor helper ajudante equipe crew',
    labor:'labor hours horas jornada equipe crew time',
    linear:'linear feet pés lineares comprimento length',
    regular:'calculator calculadora math matemática',
    stringer:'stringer longarina layout cut corte marcação',
    quickStairs:'riser risers espelho espelhos escada stairs'
  };
  const L={
    pt:{help:'Ajuda',recent:'Usadas recentemente',collapse:'Recolher categoria',expand:'Expandir categoria',updated:'Atualizado',new:'Novo',pro:'PRO',ask:'Explique como usar esta ferramenta: '},
    en:{help:'Help',recent:'Recently used',collapse:'Collapse category',expand:'Expand category',updated:'Updated',new:'New',pro:'PRO',ask:'Explain how to use this tool: '},
    es:{help:'Ayuda',recent:'Usadas recientemente',collapse:'Contraer categoría',expand:'Expandir categoría',updated:'Actualizado',new:'Nuevo',pro:'PRO',ask:'Explica cómo usar esta herramienta: '},
    fr:{help:'Aide',recent:'Utilisés récemment',collapse:'Réduire la catégorie',expand:'Développer la catégorie',updated:'Mis à jour',new:'Nouveau',pro:'PRO',ask:'Expliquez comment utiliser cet outil : '},
    it:{help:'Aiuto',recent:'Usati di recente',collapse:'Comprimi categoria',expand:'Espandi categoria',updated:'Aggiornato',new:'Nuovo',pro:'PRO',ask:'Spiega come usare questo strumento: '}
  };
  function lang(){let v=String(document.getElementById('languageSelect')?.value||localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('dbproLanguage')||'en').toLowerCase();if(v.startsWith('pt'))return'pt';if(v.startsWith('es'))return'es';if(v.startsWith('fr'))return'fr';if(v.startsWith('it'))return'it';return'en'}
  function tr(){return L[lang()]||L.en}
  function readJSON(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'')||fallback}catch(_){return fallback}}
  function writeJSON(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch(_){}}
  function collapsed(){return readJSON(COLLAPSE_KEY,{})}
  function history(){return readJSON(HISTORY_KEY,[])}
  function remember(id){if(!id)return;const h=history().filter(x=>x.id!==id);h.unshift({id,at:Date.now()});writeJSON(HISTORY_KEY,h.slice(0,6))}
  function addSearchSynonyms(row){const id=row.dataset.toolId;if(!id)return;const base=row.dataset.search||'';const extra=SYNONYMS[id]||'';if(!base.includes(extra))row.dataset.search=(base+' '+extra).trim()}
  function openHelp(row){
    const title=row.querySelector('strong')?.textContent?.trim()||'';
    try{window.dbproToolAssistantContext={toolId:row.dataset.toolId,title,question:tr().ask+title}}catch(_){ }
    if(window.DBProSmartAssistant&&typeof window.DBProSmartAssistant.open==='function')window.DBProSmartAssistant.open();
    else if(typeof window.dbproOpenAiAssistant==='function')window.dbproOpenAiAssistant();
    else document.querySelector('#dbproAiAccess,.dbpro-ai-menu-item,[data-v824-action="ai"],.dbpro-smart-assistant-trigger')?.click();
    setTimeout(()=>{const input=document.querySelector('#dbproAiQuestion,#dbproContextQuestion,#dbproAiModal input');if(input&&!input.value){input.value=tr().ask+title;input.dispatchEvent(new Event('input',{bubbles:true}))}},120)
  }
  function decorateRows(root){
    root.querySelectorAll('.dbpro-tool-row').forEach(row=>{
      addSearchSynonyms(row);
      const id=row.dataset.toolId;
      if(id==='stairs')row.dataset.badge='PRO';
      else if(id==='beam'||id==='stringer')row.dataset.badge=tr().updated;
      else if(id==='concrete')row.dataset.badge=tr().new;
      if(!row.classList.contains('coming')&&!row.querySelector('.dbpro-tool-help')){
        const btn=document.createElement('button');btn.type='button';btn.className='dbpro-tool-help';btn.setAttribute('aria-label',tr().help);btn.title=tr().help;btn.textContent='?';
        btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openHelp(row)});
        const fav=row.querySelector('.fav');row.insertBefore(btn,fav||row.querySelector('.chev'));
      }
    })
  }
  function decorateCategories(root){
    const state=collapsed();
    root.querySelectorAll('#dbproCategories > .dbpro-category').forEach((sec,index)=>{
      if(sec.dataset.collapsible==='1')return;
      const heading=sec.querySelector('.dbpro-category-title'),list=sec.querySelector('.dbpro-tool-list');if(!heading||!list)return;
      const key=(heading.textContent||('category-'+index)).trim();sec.dataset.collapsible='1';sec.dataset.categoryKey=key;
      const button=document.createElement('button');button.type='button';button.className='dbpro-category-toggle';button.innerHTML='<span class="dbpro-category-label"></span><span class="dbpro-category-chevron">⌄</span>';
      button.querySelector('.dbpro-category-label').textContent=heading.textContent;heading.replaceWith(button);
      const isClosed=!!state[key];sec.classList.toggle('collapsed',isClosed);button.setAttribute('aria-expanded',String(!isClosed));button.setAttribute('aria-label',isClosed?tr().expand:tr().collapse);
      button.addEventListener('click',()=>{const closed=sec.classList.toggle('collapsed');button.setAttribute('aria-expanded',String(!closed));button.setAttribute('aria-label',closed?tr().expand:tr().collapse);const s=collapsed();s[key]=closed;writeJSON(COLLAPSE_KEY,s)})
    })
  }
  function addRecent(root){
    let wrap=root.querySelector('#dbproRecentWrap');
    if(!wrap){wrap=document.createElement('section');wrap.id='dbproRecentWrap';wrap.className='dbpro-recent-wrap';wrap.innerHTML='<h2 class="dbpro-category-title"></h2><div class="dbpro-recent-list"></div>';const fav=root.querySelector('#dbproFavWrap');fav?.insertAdjacentElement('afterend',wrap)}
    wrap.querySelector('h2').textContent=tr().recent;
    const list=wrap.querySelector('.dbpro-recent-list');list.innerHTML='';
    const rows=[...root.querySelectorAll('#dbproCategories .dbpro-tool-row:not(.coming)')];
    history().slice(0,3).forEach(item=>{const source=rows.find(r=>r.dataset.toolId===item.id);if(!source)return;const clone=source.cloneNode(true);clone.querySelector('.fav')?.remove();clone.querySelector('.dbpro-tool-help')?.remove();clone.addEventListener('click',()=>source.click());list.appendChild(clone)});
    wrap.classList.toggle('show',list.children.length>0)
  }
  let queued=false;
  function decorate(){queued=false;const root=document.querySelector(ROOT);if(!root)return;decorateRows(root);decorateCategories(root);addRecent(root)}
  function queue(){if(queued)return;queued=true;requestAnimationFrame(decorate)}
  function start(){
    const page=document.getElementById('calculatorPage');if(!page)return;
    page.addEventListener('click',e=>{const row=e.target.closest('.dbpro-tool-row');if(row&&!e.target.closest('.fav,.dbpro-tool-help')){remember(row.dataset.toolId);setTimeout(queue,0)}},{capture:true});
    const categories=page.querySelector('#dbproCategories');if(categories)new MutationObserver(queue).observe(categories,{childList:true});
    const fav=page.querySelector('#dbproFavGrid');if(fav)new MutationObserver(queue).observe(fav,{childList:true});
    queue()
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
