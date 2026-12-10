/* DB Pro v951 — unified immediate selectors across the entire app (static and dynamic). */
(function(){
  'use strict';
  if(window.__DBPRO_SELECT_V951__) return;
  window.__DBPRO_SELECT_V951__=true;

  var pending=null;
  var startX=0, startY=0;
  var suppressClickUntil=0;

  function markSelects(root){
    var scope=root&&root.querySelectorAll?root:document;
    Array.prototype.forEach.call(scope.querySelectorAll('select'),function(el){
      el.setAttribute('data-dbpro-unified-select','v951');
    });
  }

  function visible(el){
    if(!el || el.disabled) return false;
    var r=el.getBoundingClientRect(), s=getComputedStyle(el);
    return r.width>0 && r.height>0 && s.display!=='none' && s.visibility!=='hidden';
  }

  function closeChooser(){
    var old=document.getElementById('dbproSelectChooser');
    if(old) old.remove();
    document.documentElement.classList.remove('dbpro-select-open');
  }

  function setSelected(select,value){
    Array.prototype.slice.call(select.options||[]).forEach(function(o){
      o.selected=String(o.value)===String(value);
    });
    select.value=value;
    select.dispatchEvent(new Event('input',{bubbles:true}));
    select.dispatchEvent(new Event('change',{bubbles:true}));
    select.value=value;
    requestAnimationFrame(function(){ select.value=value; });
    setTimeout(function(){ select.value=value; },60);
    closeChooser();
  }

  function cleanText(node){
    var c=node.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll('select,option,input,textarea,button'),function(x){x.remove()});
    return c.textContent.replace(/\s+/g,' ').trim();
  }
  function titleFor(select){
    var t='',lab=select.labels&&select.labels[0];
    if(lab)t=cleanText(lab);
    if(!t){
      var p=select.previousElementSibling,n=0;
      while(p&&!t&&n<3){if(!p.querySelector('select,input,textarea')&&p.textContent.trim().length<60)t=cleanText(p);p=p.previousElementSibling;n++}
    }
    if(!t){var box=select.parentElement,prev=box&&box.previousElementSibling;if(prev&&/^(LABEL|SPAN|B|STRONG|SMALL|P)$/.test(prev.tagName)&&prev.textContent.trim().length<60)t=cleanText(prev)}
    if(!t)t=(select.getAttribute('aria-label')||select.title||'').trim();
    if(!t){var l='en';try{l=(window.__dbproLangChoice&&window.__dbproLangChoice())||'en'}catch(e){}t=l==='pt'?'Escolha uma opção':l==='es'?'Elige una opción':'Choose an option'}
    return t.replace(/[:：]\s*$/,'');
  }

  function openChooser(select){
    if(!visible(select)) return;
    closeChooser();

    var wrap=document.createElement('div');
    wrap.id='dbproSelectChooser';
    wrap.innerHTML='<div class="dbpro-select-backdrop"></div><div class="dbpro-select-sheet" role="dialog" aria-modal="true"><div class="dbpro-select-head"><strong></strong><button type="button" aria-label="Close"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="dbpro-select-options" role="listbox"></div></div>';

    /* P84.27.10: the title is the field's own name. Reading the whole <label> also read every option inside it. */
    wrap.querySelector('strong').textContent=titleFor(select);
    var list=wrap.querySelector('.dbpro-select-options');

    Array.prototype.slice.call(select.options||[]).forEach(function(opt){
      if(opt.disabled&&!opt.selected) return;
      var btn=document.createElement('button');
      btn.type='button';
      btn.className='dbpro-select-option'+(opt.selected?' selected':'');
      btn.setAttribute('role','option');
      btn.setAttribute('aria-selected',opt.selected?'true':'false');
      btn.innerHTML='<span></span><i></i>';
      btn.querySelector('span').textContent=opt.textContent;
      btn.querySelector('i').innerHTML=opt.selected?'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5.5 12.5 4.2 4.2 8.8-9.2"/></svg>':'';
      btn.addEventListener('click',function(ev){
        ev.preventDefault(); ev.stopPropagation();
        setSelected(select,opt.value);
      });
      list.appendChild(btn);
    });

    wrap.querySelector('.dbpro-select-backdrop').addEventListener('click',function(ev){
      ev.preventDefault(); ev.stopPropagation(); closeChooser();
    });
    wrap.querySelector('.dbpro-select-head button').addEventListener('click',function(ev){
      ev.preventDefault(); ev.stopPropagation(); closeChooser();
    });

    document.body.appendChild(wrap);
    document.documentElement.classList.add('dbpro-select-open');
    suppressClickUntil=Date.now()+450;

    var selected=list.querySelector('.selected');
    if(selected) requestAnimationFrame(function(){ selected.scrollIntoView({block:'center'}); });
  }

  document.addEventListener('pointerdown',function(e){
    var select=e.target&&e.target.closest?e.target.closest('select'):null;
    if(!select || select.closest('#dbproSelectChooser') || !visible(select)) return;
    pending=select;
    startX=e.clientX; startY=e.clientY;
    e.preventDefault();
  },true);

  document.addEventListener('pointermove',function(e){
    if(!pending) return;
    if(Math.abs(e.clientX-startX)>12 || Math.abs(e.clientY-startY)>12) pending=null;
  },true);

  document.addEventListener('pointerup',function(e){
    if(!pending) return;
    var select=pending;
    pending=null;
    e.preventDefault();
    e.stopPropagation();
    openChooser(select);
  },true);

  document.addEventListener('pointercancel',function(){ pending=null; },true);

  document.addEventListener('click',function(e){
    if(Date.now()<suppressClickUntil){
      e.preventDefault(); e.stopPropagation();
      return;
    }
    var select=e.target&&e.target.closest?e.target.closest('select'):null;
    if(!select || select.closest('#dbproSelectChooser') || !visible(select)) return;
    e.preventDefault(); e.stopPropagation();
    openChooser(select);
  },true);

  function bootAudit(){
    markSelects(document);
    var observer=new MutationObserver(function(records){
      records.forEach(function(record){
        Array.prototype.forEach.call(record.addedNodes||[],function(node){
          if(node.nodeType!==1) return;
          if(node.matches&&node.matches('select')) node.setAttribute('data-dbpro-unified-select','v951');
          markSelects(node);
        });
      });
    });
    observer.observe(document.documentElement,{childList:true,subtree:true});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',bootAudit,{once:true});
  else bootAudit();

  document.addEventListener('keydown',function(e){
    if(e.key==='Escape') closeChooser();
    if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.tagName==='SELECT'){
      e.preventDefault(); openChooser(e.target);
    }
  },true);
})();
