(()=>{'use strict';

const _L={
 pt:{gallery:'Modelos de deck',gallerySub:'Escolha um ponto de partida e depois edite medidas, estrutura e visualização 3D.',close:'Fechar',use:'Usar este modelo',blank:'＋ Novo projeto em branco',btn:'▦ Modelos',drawerBtn:'Modelos de deck',alert:'Abra o Deck Designer antes de escolher um modelo.',central:'escada central',classic:'formato clássico',wide:'área ampla',lDesc:'Modelo em L · personalizável'},
 en:{gallery:'Deck templates',gallerySub:'Choose a starting point, then edit dimensions, structure and 3D view.',close:'Close',use:'Use this template',blank:'＋ New blank project',btn:'▦ Templates',drawerBtn:'Deck templates',alert:'Open the Deck Designer before choosing a template.',central:'central stairs',classic:'classic layout',wide:'large area',lDesc:'L-shape · customizable'},
 es:{gallery:'Modelos de deck',gallerySub:'Elija un punto de partida y luego edite medidas, estructura y vista 3D.',close:'Cerrar',use:'Usar este modelo',blank:'＋ Nuevo proyecto en blanco',btn:'▦ Modelos',drawerBtn:'Modelos de deck',alert:'Abra el Deck Designer antes de elegir un modelo.',central:'escalera central',classic:'formato clásico',wide:'área amplia',lDesc:'Modelo en L · personalizable'}
};
function _t(k){const l=(document.documentElement.lang||'en').toLowerCase();const loc=l.indexOf('es')===0?'es':l.indexOf('pt')===0?'pt':'en';return (_L[loc]&&_L[loc][k])||_L.en[k]||k;}
const T=[
 {id:'12x12',name:'Deck 12 × 12',w:12,h:12,kind:'rect',stairs:true,get desc(){return '144 sq. ft. · '+_t('central')}},
 {id:'12x16',name:'Deck 12 × 16',w:16,h:12,kind:'rect',stairs:false,get desc(){return '192 sq. ft. · '+_t('classic')}},
 {id:'16x16',name:'Deck 16 × 16',w:16,h:16,kind:'rect',stairs:true,get desc(){return '256 sq. ft. · '+_t('wide')}},
 {id:'lshape',name:'Deck em L',w:18,h:16,kind:'l',stairs:false,get desc(){return _t('lDesc')}}
];
function state(){return window.__DBPRO_DRAW_STATE}
function scale(){return Number(document.getElementById('drawScale')?.value)||24}
function canvas(){return document.getElementById('drawCanvas')}
function side(a,b,label){return{type:'side',a,b,fascia:true,rail:true,label:label||''}}
function makeTemplate(t){
 const s=state(),c=canvas();if(!s||!c){alert(_t('alert'));return}
 const sc=scale(),cx=(c.width||760)/2,cy=(c.height||620)/2,pts=[];
 if(t.kind==='l'){
  const w=t.w*sc,h=t.h*sc,cutW=7*sc,cutH=7*sc,x=cx-w/2,y=cy-h/2;
  pts.push({x,y},{x:x+w,y},{x:x+w,y:y+h-cutH},{x:x+w-cutW,y:y+h-cutH},{x:x+w-cutW,y:y+h},{x,y:y+h});
 }else{
  const w=t.w*sc,h=t.h*sc,x=cx-w/2,y=cy-h/2;pts.push({x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h});
 }
 s.items=[];s.redo=[];for(let i=0;i<pts.length;i++)s.items.push(side(pts[i],pts[(i+1)%pts.length],i===0?'LEDGER / HOUSE WALL':''));
 s.selected=s.items.length-1;s.preview=null;s.start=null;
 try{window.drawRender&&window.drawRender()}catch(_){ }
 try{window.showPage&&window.showPage('drawing')}catch(_){ }
 const g=document.getElementById('dbproTemplateGallery');if(g)g.classList.remove('open');
 setTimeout(()=>{try{window.dbproOpenStructure&&window.dbproOpenStructure()}catch(_){ }},260);
}
function gallery(){let g=document.getElementById('dbproTemplateGallery');if(g)return g;g=document.createElement('div');g.id='dbproTemplateGallery';g.innerHTML=`<div class="dbpro-template-sheet"><div class="dbpro-template-head"><div><h2>${_t('gallery')}</h2><p>${_t('gallerySub')}</p></div><button class="dbpro-template-close" aria-label="${_t('close')}">×</button></div><div class="dbpro-template-grid">${T.map(t=>`<article class="dbpro-template-card"><div class="dbpro-template-preview"><div class="dbpro-template-house"></div><div class="dbpro-template-deck ${t.kind==='l'?'lshape':''}"></div><div class="dbpro-template-rail"></div>${t.stairs?'<div class="dbpro-template-stairs"></div>':''}</div><div class="dbpro-template-body"><h3>${t.name}</h3><div class="dbpro-template-meta">${t.desc}</div><button class="dbpro-template-use" data-template="${t.id}">${_t('use')}</button></div></article>`).join('')}</div><button class="dbpro-template-new">${_t('blank')}</button></div>`;document.body.appendChild(g);g.querySelector('.dbpro-template-close').onclick=()=>g.classList.remove('open');g.onclick=e=>{if(e.target===g)g.classList.remove('open');const b=e.target.closest('[data-template]');if(b){const t=T.find(x=>x.id===b.dataset.template);if(t)makeTemplate(t)}};g.querySelector('.dbpro-template-new').onclick=()=>{const s=state();if(s){s.items=[];s.redo=[];s.selected=-1;try{window.drawRender&&window.drawRender()}catch(_){}}g.classList.remove('open');try{window.showPage&&window.showPage('drawing')}catch(_){}};return g}
window.dbproOpenTemplates=()=>gallery().classList.add('open');
function install(){
 const top=document.querySelector('#drawingPage .smart-topbar');if(top&&!document.getElementById('dbproTemplatesBtn')){const b=document.createElement('button');b.id='dbproTemplatesBtn';b.type='button';b.className='smart-icon-btn';b.textContent=_t('btn');b.onclick=window.dbproOpenTemplates;top.insertBefore(b,top.firstChild)}
 const drawer=document.querySelector('#dbproV824Drawer .dbpro-v824-items');if(drawer&&!drawer.querySelector('[data-v842-templates]')){const b=document.createElement('button');b.type='button';b.dataset.v842Templates='1';b.className='dbpro-v824-item';b.innerHTML='<span>▦</span><b>'+_t('drawerBtn')+'</b>';b.onclick=()=>{document.getElementById('dbproV824Drawer')?.classList.remove('open');window.dbproOpenTemplates()};drawer.prepend(b)}
 document.querySelectorAll('#appVersionBadge').forEach(x=>{if(/^v\d+/i.test((x.textContent||'').trim()))x.textContent='v842'});window.DBPRO_BUILD='v842-templates';
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(install,350),{once:true});else setTimeout(install,350);setTimeout(install,1100);
})();
