/* DB Pro P84.22.38 — English-only public release guard */
(function(){
  'use strict';if(window.__dbproLangChoice&&window.__dbproLangChoice()!=='en')return;
  const EN_KEYS = [
    'deckBuilderLanguageV31','deckBuilderLanguageV30','deckBuilderLanguage','dbproLanguage','language','appLanguage'
  ];
  function forceEnglish(){if(window.__dbproLangChoice&&window.__dbproLangChoice()!=='en')return;
    try { EN_KEYS.forEach(k=>localStorage.setItem(k,'en')); } catch(e){}
    window.__DBPRO_ACTIVE_LANGUAGE__='en';
    window.__DBPRO_LANGUAGE__='en';
    document.documentElement.lang='en';
  }
  const exact = new Map(Object.entries({
    'Assistente Inteligente':'Smart Assistant',
    'Ajuda contextual':'Contextual Help',
    'Ajuda contextual com os dados disponíveis no DB Pro':'Context-aware help using data available in DB Pro',
    'Análise do projeto':'Project Analysis',
    'Análise de projeto':'Project Analysis',
    'Sugestões de melhoria':'Project Recommendations',
    'Sugestões of melhoria':'Project Recommendations',
    'Verificação estrutural':'Structural Review',
    'Revisão do orçamento':'Estimate Review',
    'Revisar':'Review',
    'Sugestão':'Recommendation',
    'Confirmado':'Confirmed',
    'Por que o assistente sugeriu isso?':'Why was this suggested?',
    'Digite sua dúvida no campo abaixo. Exemplos: “Como adiciono uma escada?” ou “Como gerar o PDF?”':'Type your question below. Examples: “How do I add stairs?” or “How do I generate the PDF?”',
    'Digite sua pergunta':'Type your question',
    'Digite sua pergunta sobre esta tela':'Type your question about this screen',
    'Perguntar':'Ask',
    'Resposta':'Answer',
    'Fechar':'Close',
    'Projeto':'Project',
    'Projetos':'Projects',
    'Equipe':'Team',
    'Lucro':'Profit',
    'Mais':'More',
    'Novo orçamento':'New Estimate',
    'Painel':'Dashboard',
    'Escada':'Stairs',
    'Materiais':'Materials',
    'Orçamento':'Estimate',
    'Relatório':'Report',
    'Relatórios':'Reports',
    'Cancelar':'Cancel',
    'Salvar':'Save',
    'Excluir':'Delete',
    'Voltar':'Back',
    'Continuar':'Continue'
  }));
  const phraseRules = [
    [/^Beta\s*[·:]?\s*/i,''],
    [/\bAs dimensões ou o contorno do deck ainda não estão completos\.?/gi,'The deck dimensions or outline are not complete yet.'],
    [/\bJoists ainda não foram confirmados no desenho\.?/gi,'Joists have not been confirmed in the drawing yet.'],
    [/\bNo beam was identified; check if you still need to draw one\.?/gi,'No beam was identified. Check whether one still needs to be drawn.'],
    [/\bFootings não confirmados no desenho\.?/gi,'Footings have not been confirmed in the drawing.'],
    [/\bComplete primeiro os itens marcados para revisão; isso aumenta a confiabilidade do PDF e da lista\.?/gi,'Complete the items marked for review first; this improves the reliability of the PDF and material list.'],
    [/\bGuarda-corpo não foi identificado\. Confirme a altura do deck e as exigências locais\.?/gi,'No railing was identified. Confirm the deck height and local requirements.'],
    [/\bDefina o espaçamento e a orientação dos joists\.?/gi,'Define joist spacing and orientation.'],
    [/\bA estrutura of suporte está incompleta no desenho\.?/gi,'The support structure is incomplete in the drawing.'],
    [/\bUse esta análise como checklist; dimensionamento final deve seguir código local, fabricante e profissional responsável\.?/gi,'Use this analysis as a checklist; final sizing must follow local code, manufacturer instructions, and the responsible professional.'],
    [/\bDigite sua dúvida no campo abaixo\.?/gi,'Type your question below.'],
    [/\bComo adiciono uma escada\?/gi,'How do I add stairs?'],
    [/\bComo gerar o PDF\?/gi,'How do I generate the PDF?'],
    [/\bOrientação geral\. Verifique requisitos técnicos e legais do projeto\.?/gi,"General guidance. Verify the project's technical and legal requirements."],
    [/\banálise contextual local\.?/gi,'local contextual analysis.'],
    [/\bConfirme medidas, instruções do fabricante, permissões e código (?:of|de) construção aplicável\.?/gi,'Confirm measurements, manufacturer instructions, permits, and applicable building code.']
  ];
  function translateString(value){
    if(!value) return value;
    let out=value;
    const trimmed=out.trim();
    if(exact.has(trimmed)) {
      const lead=out.match(/^\s*/)?.[0]||'';
      const trail=out.match(/\s*$/)?.[0]||'';
      out=lead+exact.get(trimmed)+trail;
    }
    phraseRules.forEach(([re,to])=>{ out=out.replace(re,to); });
    return out;
  }
  function translateElement(root){
    if(!root || root.nodeType!==1) return;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(n){
      const p=n.parentElement;
      if(!p || ['SCRIPT','STYLE','TEXTAREA'].includes(p.tagName)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }});
    const nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n=>{ const v=translateString(n.nodeValue); if(v!==n.nodeValue)n.nodeValue=v; });
    root.querySelectorAll?.('[placeholder],[title],[aria-label]').forEach(el=>{
      ['placeholder','title','aria-label'].forEach(a=>{ if(el.hasAttribute(a)){const old=el.getAttribute(a),v=translateString(old);if(v!==old)el.setAttribute(a,v);} });
    });
  }
  forceEnglish();
  const run=()=>{forceEnglish();translateElement(document.body);};
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run,{once:true}); else run();
  const observer=new MutationObserver(ms=>{
    forceEnglish();
    for(const m of ms){
      if(m.type==='characterData' && m.target?.nodeValue){const v=translateString(m.target.nodeValue);if(v!==m.target.nodeValue)m.target.nodeValue=v;}
      m.addedNodes?.forEach(n=>{if(n.nodeType===1)translateElement(n);else if(n.nodeType===3){const v=translateString(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;}});
      if(m.type==='attributes' && m.target?.nodeType===1)translateElement(m.target);
    }
  });
  const start=()=>observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label']});
  if(document.documentElement) start();
  window.addEventListener('storage',e=>{if(EN_KEYS.includes(e.key)&&e.newValue!=='en')forceEnglish();});
  setInterval(forceEnglish,1500);
})();
