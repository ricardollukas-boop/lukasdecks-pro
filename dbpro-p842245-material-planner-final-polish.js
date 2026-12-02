/* DB Pro P84.22.45 — Material Planner English lock */
(function(){
  'use strict';if(window.__dbproLangChoice&&window.__dbproLangChoice()!=='en')return;
  if (window.__DBPRO_MATERIAL_PLANNER_FINAL_POLISH__) return;
  window.__DBPRO_MATERIAL_PLANNER_FINAL_POLISH__ = true;

  const KEYS=['dbproPreferredLanguage','dbproLang','dbproLanguage','deckBuilderLanguageV31','deckBuilderLanguageV30','deckBuilderLanguage','lang','language','appLanguage','dbpro_language','dbproUserLanguage'];
  function forceEnglish(){if(window.__dbproLangChoice&&window.__dbproLangChoice()!=='en')return;
    try{KEYS.forEach(k=>localStorage.setItem(k,'en'));}catch(e){}
    window.currentLang='en'; window.DBPRO_LANGUAGE='en'; window.__DBPRO_ACTIVE_LANGUAGE__='en';
    document.documentElement.lang='en';
  }

  const exact=new Map([
    ['Material Agenda','Material Planner'],['OBRA ATUAL','CURRENT PROJECT'],['Obra atual','Current Project'],
    ['Nenhuma obra criada','No active project'],['+ Nova obra','+ New Project'],['Nova obra','New Project'],
    ['ASSISTENTE DIÁRIO','DAILY ASSISTANT'],['Assistente diário','Daily Assistant'],
    ['O que precisa de atenção?','What needs attention?'],['Compartilhar','Share'],['Adicionar','Add'],
    ['Materiais, anotações ou copiar outra obra','Materials, notes, or copy from another project'],
    ['O que preciso fazer hoje?','What do I need to do today?'],['Somente o que exige sua atenção agora.','Only what requires your attention now.'],
    ['Crie uma obra para começar.','Create a project to get started.'],['Criar obra','Create Project'],
    ['Lista de compra','Shopping List'],['Nenhum item pendente para compra.','No pending items to purchase.'],['Abrir lista','Open List'],
    ['Comprar','To Purchase'],['Encomendado','Ordered'],['Entregue','Delivered'],['Na obra','On Site'],
    ['Anotações','Notes'],['Lembretes importantes da obra.','Important project notes.'],['Nenhuma anotação registrada.','No notes have been added yet.'],
    ['+ Nova','+ Add Note'],['+ New','+ Add Note'],['Próximas entregas','Upcoming Deliveries'],['Ver tudo','View All'],
    ['Materiais previstos para os próximos sete dias.','Scheduled material deliveries for the next 7 days.'],
    ['Nenhum material agendado para os próximos dias.','No deliveries are scheduled for the next few days.']
  ]);
  const rules=[
    [/^0 items to purchase\s*[·•-]\s*0 ordered\s*[·•-]\s*0 missing\.?$/i,'Nothing requires attention.'],
    [/^(\d+)\s+para comprar\s*[·•-]\s*(\d+)\s+encomendados?\s*[·•-]\s*(\d+)\s+marcados? como faltando\.?$/i,'$1 items to purchase • $2 ordered • $3 missing'],
    [/\bpara comprar\b/gi,'to purchase'],[/\bencomendados?\b/gi,'ordered'],[/\bmarcados? como faltando\b/gi,'missing']
  ];
  function translate(v){
    if(!v)return v;
    const trim=v.trim();
    let out=v;
    if(exact.has(trim)) out=v.slice(0,v.indexOf(trim))+exact.get(trim)+v.slice(v.indexOf(trim)+trim.length);
    rules.forEach(([re,to])=>{out=out.replace(re,to)});
    return out;
  }
  function apply(root){
    if(!root)return;
    if(root.nodeType===3){const n=translate(root.nodeValue);if(n!==root.nodeValue)root.nodeValue=n;return;}
    if(root.nodeType!==1)return;
    const center=root.matches?.('#dbproMaterialCenter,.dbpro-mc')?root:root.querySelector?.('#dbproMaterialCenter,.dbpro-mc');
    if(!center)return;
    const walker=document.createTreeWalker(center,NodeFilter.SHOW_TEXT);
    const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    nodes.forEach(n=>{const v=translate(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v});
    center.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el=>['placeholder','title','aria-label'].forEach(a=>{const old=el.getAttribute(a);if(old){const v=translate(old);if(v!==old)el.setAttribute(a,v)}}));
  }
  function run(){forceEnglish();apply(document.body)}
  forceEnglish();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
  const observer=new MutationObserver(mutations=>{
    forceEnglish();
    mutations.forEach(m=>{
      if(m.type==='characterData'){const center=m.target.parentElement?.closest?.('#dbproMaterialCenter,.dbpro-mc');if(center)apply(center)}
      m.addedNodes.forEach(n=>{if(n.nodeType===1){if(n.matches?.('#dbproMaterialCenter,.dbpro-mc')||n.querySelector?.('#dbproMaterialCenter,.dbpro-mc'))apply(n)}});
    });
  });
  observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true});
  [0,100,300,800,1500,3000].forEach(ms=>setTimeout(run,ms));
})();
