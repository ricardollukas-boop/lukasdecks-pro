/* P54 — padronização global dos cartões do guia interativo */
(function(){
  'use strict';

  function cleanLabel(text, type){
    text=(text||'').replace(/\s+/g,' ').trim();
    var patterns= type==='benefit'
      ? [/^✅?\s*benef[ií]cio\s*:?\s*/i,/^benefit\s*:?\s*/i]
      : [/^(?:💡|🕒)?\s*quando\s+usar\s*:?\s*/i,/^when\s+to\s+use\s*:?\s*/i];
    patterns.forEach(function(re){text=text.replace(re,'');});
    return text.trim();
  }

  function textStarts(el,re){
    return el && re.test((el.textContent||'').replace(/\s+/g,' ').trim());
  }

  function makeBlock(kind,title,text){
    var block=document.createElement('div');
    block.className='dbpro-guide-info-block dbpro-guide-'+kind;
    var b=document.createElement('b');
    b.textContent=title;
    var span=document.createElement('span');
    span.textContent=text;
    block.appendChild(b); block.appendChild(span);
    return block;
  }

  function standardize(card){
    /* P84.20.98 — o guia da Equipe já usa exatamente o componente visual do Painel.
       Nunca converter este cartão para os blocos antigos "What it is / Benefit". */
    if(!card || card.id==='dbproV1115TeamExplain' ||
       card.getAttribute('data-dbpro-team-panel-card')==='1' ||
       card.dataset.dbproGuidePreservePanel==='1' ||
       card.dataset.dbproP54Standardized==='1') return;
    if(card.querySelector('.dbpro-v1151-info.what,.dbpro-guide-what')){
      card.dataset.dbproP54Standardized='1';
      return;
    }

    var candidates=[].slice.call(card.querySelectorAll('small, p, div'));
    var benefit=candidates.find(function(el){
      return el.children.length<3 && textStarts(el,/^(?:✅\s*)?(?:benef[ií]cio|benefit)\s*:/i);
    });
    var when=candidates.find(function(el){
      return el.children.length<3 && textStarts(el,/^(?:💡|🕒)?\s*(?:quando\s+usar|when\s+to\s+use)\s*:/i);
    });
    if(!benefit || !when) return;

    var heading=card.querySelector('h3, strong:not(.dbpro-v1092-progress strong)');
    if(!heading) return;

    var description=null;
    var direct=[].slice.call(card.children);
    description=direct.find(function(el){
      return el.tagName==='P' && el!==benefit && el!==when && !el.contains(benefit) && !el.contains(when);
    });
    if(!description){
      description=candidates.find(function(el){
        return el.tagName==='P' && el!==benefit && el!==when && !el.contains(benefit) && !el.contains(when) && !/quando\s+usar|benef[ií]cio/i.test(el.textContent||'');
      });
    }
    if(!description) return;

    var whatText=(description.textContent||'').replace(/\s+/g,' ').trim();
    var benefitText=cleanLabel(benefit.textContent,'benefit');
    var whenText=cleanLabel(when.textContent,'when');
    if(!whatText || !benefitText || !whenText) return;

    var whatBlock=makeBlock('what','📘 What it is',whatText);
    var benefitBlock=makeBlock('benefit','✅ Benefit',benefitText);
    var whenBlock=makeBlock('when','💡 When to use',whenText);

    heading.insertAdjacentElement('afterend',whenBlock);
    heading.insertAdjacentElement('afterend',benefitBlock);
    heading.insertAdjacentElement('afterend',whatBlock);

    var benefitParent=benefit.parentElement;
    var whenParent=when.parentElement;
    description.remove();
    if(benefitParent && benefitParent===whenParent && benefitParent!==card){
      benefitParent.remove();
    }else{
      benefit.remove();
      when.remove();
      [benefitParent,whenParent].forEach(function(p){
        if(p && p!==card && !p.textContent.trim() && !p.children.length) p.remove();
      });
    }
    card.dataset.dbproP54Standardized='1';
  }

  function scan(root){
    root=root||document;
    var selectors=[
      '.dbpro-v1092-estimate-card',
      '.dbpro-v1151-learning-card',
      '#dbproV1114EstimateExplain',
      '[id*="DashboardExplain"]',
      '.dbpro-v1084-explain',
      '.dbpro-v1087-explain',
      '.dbpro-guide-explain'
    ].join(',');
    if(root.matches && root.matches(selectors)) standardize(root);
    if(root.querySelectorAll) root.querySelectorAll(selectors).forEach(standardize);
  }

  function install(){ scan(document); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',install,{once:true});
  else install();

  var pending=false;
  new MutationObserver(function(mutations){
    if(pending) return;
    pending=true;
    requestAnimationFrame(function(){
      pending=false;
      mutations.forEach(function(m){
        m.addedNodes.forEach(function(node){ if(node.nodeType===1) scan(node); });
      });
    });
  }).observe(document.documentElement,{childList:true,subtree:true});
})();
