/* DB Pro P84.21.117 — cabeçalho único das telas of apresentação dos guias */
(function(){
  'use strict';

  function textOf(el){ return (el && el.textContent || '').replace(/\s+/g,' ').trim(); }

  function resolveTitle(sheet){
    var existing=sheet.querySelector(':scope > header h2');
    var value=textOf(existing);
    if(value) return value;

    var all=textOf(sheet).toLowerCase();
    if(all.indexOf('novo orçamento')!==-1 || all.indexOf('new estimate')!==-1){
      return 'Treinamento de Novo Orçamento';
    }
    if(all.indexOf('dashboard')!==-1 || all.indexOf('guia interativo')!==-1){
      return 'Guia Interativo do DB Pro';
    }
    if(all.indexOf('lucro do deck')!==-1 || all.indexOf('deck profit')!==-1){
      return 'Calculadora de Lucro do Deck';
    }
    if(all.indexOf('equipe')!==-1 || all.indexOf('team manager')!==-1){
      return 'Gerenciador de Equipe';
    }
    return 'Treinamento DB Pro';
  }

  function normalize(sheet){
    if(!sheet || !sheet.matches('.dbpro-v1034-sheet.welcome')) return;
    var header=sheet.querySelector(':scope > header');
    if(!header) return;

    var group=header.querySelector(':scope > div');
    if(!group){
      group=document.createElement('div');
      var close=header.querySelector('.dbpro-v1034-close');
      header.insertBefore(group, close || header.firstChild);
    }

    var small=group.querySelector('small') || header.querySelector(':scope > small');
    if(!small){
      small=document.createElement('small');
      group.insertBefore(small, group.firstChild);
    }else if(small.parentNode!==group){
      group.insertBefore(small, group.firstChild);
    }
    small.textContent='ACADEMIA DB PRO';

    var h2=group.querySelector('h2') || header.querySelector(':scope > h2');
    var title=resolveTitle(sheet);
    if(!h2){
      h2=document.createElement('h2');
      group.appendChild(h2);
    }else if(h2.parentNode!==group){
      group.appendChild(h2);
    }
    h2.textContent=title;

    sheet.classList.add('dbpro-p842117-unified-welcome');
    sheet.dataset.dbproHeaderUnified='1';
  }

  function scan(root){
    if(root && root.nodeType===1 && root.matches && root.matches('.dbpro-v1034-sheet.welcome')) normalize(root);
    (root || document).querySelectorAll && (root || document).querySelectorAll('.dbpro-v1034-sheet.welcome').forEach(normalize);
  }

  function start(){
    scan(document);
    new MutationObserver(function(records){
      records.forEach(function(record){
        record.addedNodes.forEach(function(node){ if(node.nodeType===1) scan(node); });
      });
    }).observe(document.body,{childList:true,subtree:true});
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
