/* DB Pro v745 — Project list compact enhancement */
(function(){
'use strict';
let query='';
let backupOpen=false;
const COPY={
 pt:{search:'Buscar projeto, cliente ou endereço',shown:'visíveis',tools:'Backup e exportação'},
 'pt-PT':{search:'Pesquisar projeto, cliente ou morada',shown:'visíveis',tools:'Cópia e exportação'},
 en:{search:'Search project, client or address',shown:'shown',tools:'Backup and export'},
 es:{search:'Buscar proyecto, cliente o dirección',shown:'visibles',tools:'Copia y exportación'},
 fr:{search:'Rechercher projet, client ou adresse',shown:'visibles',tools:'Sauvegarde et export'},
 it:{search:'Cerca progetto, cliente o indirizzo',shown:'visibili',tools:'Backup ed esportazione'}
};
function language(){const r=String(document.getElementById('languageSelect')?.value||localStorage.getItem('dbproLanguage')||localStorage.getItem('deckBuilderLanguageV31')||'en').toLowerCase();if(r==='pt-pt')return'pt-PT';if(r.startsWith('pt'))return'pt';if(r.startsWith('es'))return'es';if(r.startsWith('fr'))return'fr';if(r.startsWith('it'))return'it';return'en'}
function text(){return COPY[language()]||COPY.en}
function applyFilter(){const cards=[...document.querySelectorAll('#projectTable .premium-project-card')];let visible=0;cards.forEach(card=>{const ok=!query||card.textContent.toLowerCase().includes(query);card.hidden=!ok;if(ok)visible++});const count=document.getElementById('projectsVisibleCount');if(count)count.textContent=visible+' '+text().shown}
function enhance(){const page=document.getElementById('projectsPage');if(!page||!page.querySelector('.projects-premium-head'))return;
 if(!page.querySelector('.projects-compact-toolbar')){const head=page.querySelector('.projects-premium-head');const bar=document.createElement('div');bar.className='projects-compact-toolbar';bar.innerHTML='<div class="projects-search-wrap"><input id="projectCompactSearch" type="search" autocomplete="off"></div><span class="projects-result-count" id="projectsVisibleCount"></span>';head.insertAdjacentElement('afterend',bar);const input=bar.querySelector('input');input.placeholder=text().search;input.value=query;input.addEventListener('input',()=>{query=input.value.trim().toLowerCase();applyFilter()});}
 const card=page.querySelector('.projects-backup-card');if(card&&!page.querySelector('.projects-backup-toggle')){const btn=document.createElement('button');btn.type='button';btn.className='secondary projects-backup-toggle';btn.innerHTML='<span>▣ '+text().tools+'</span><span aria-hidden="true">⌄</span>';card.insertAdjacentElement('beforebegin',btn);btn.addEventListener('click',()=>{backupOpen=!backupOpen;card.classList.toggle('is-collapsed',!backupOpen);btn.querySelector('span:last-child').textContent=backupOpen?'⌃':'⌄'});}
 if(card)card.classList.toggle('is-collapsed',!backupOpen);applyFilter();
 }
 const base=window.renderProjects; if(typeof base==='function'){window.renderProjects=function(){const out=base.apply(this,arguments);queueMicrotask(enhance);return out}}
 const baseLang=window.setAppLanguage;window.setAppLanguage=function(){const out=baseLang?baseLang.apply(this,arguments):undefined;setTimeout(()=>{document.getElementById('projectCompactSearch')?.setAttribute('placeholder',text().search);enhance()},80);return out};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(enhance,500),{once:true});else setTimeout(enhance,500);
})();
