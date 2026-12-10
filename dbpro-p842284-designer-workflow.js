/* P84.22.85 — Deck Designer: remove duplicate workflow controls; keep only House/Ledger */
(function(){'use strict';
 function page(){return document.getElementById('drawingPage')}
 function st(){/* P84.27.08: the drawing keeps its data in __DBPRO_DRAW_STATE; reading only drawState left the House button without effect */return window.drawState||window.__DBPRO_DRAW_STATE}
 function render(){try{if(window.drawRender)window.drawRender()}catch(e){}}
 function status(t){var e=document.getElementById('drawStatus');if(e)e.textContent=t}
 function selectedSide(){var s=st();if(!s||!Array.isArray(s.items))return null;var i=Number.isInteger(s.selected)?s.selected:-1;var it=i>=0?s.items[i]:null;return it&&it.type==='side'&&!it.beam&&!it.joist&&!it.dimension?it:null}
 function markLedger(btn){var s=st(),it=selectedSide();if(!s||!it){status('Select a deck edge first, then tap House / Ledger.');return} s.items.forEach(function(x){if(x&&x.type==='side'&&!x.beam&&!x.joist&&!x.dimension&&x.label==='LEDGER / HOUSE WALL')x.label=''});it.label='LEDGER / HOUSE WALL';it.rail=false;it.fascia=false;s.redo=[];render();status('House / Ledger edge defined.');if(btn){btn.classList.add('ledger-set');setTimeout(function(){btn.classList.remove('ledger-set')},900)}}
 function cleanup(){var old=document.getElementById('dd84Workflow');if(old)old.remove();var note=page()&&page().querySelector('.dd84-ledger-note');if(note)note.remove();page()&&page().classList.remove('dd84-focus')}
 function install(){var p=page();if(!p)return;cleanup();if(document.getElementById('dbproLedgerTool'))return;var rail=p.querySelector('.smart-toolrail');if(!rail)return;var b=document.createElement('button');b.id='dbproLedgerTool';b.type='button';b.className='dbpro-ledger-tool';b.innerHTML='<span>⌂</span><small>House</small>';b.setAttribute('aria-label','Set selected deck edge as House / Ledger');b.title='Select a deck edge, then set it as House / Ledger';b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();markLedger(b)});var first=rail.querySelector('button');if(first&&first.nextSibling)rail.insertBefore(b,first.nextSibling);else rail.appendChild(b)}
 function boot(){install();setTimeout(install,350);setTimeout(install,1200)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
 var mo=new MutationObserver(function(){if(page())install()});mo.observe(document.documentElement,{childList:true,subtree:true});
})();
