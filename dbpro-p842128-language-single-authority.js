(function(){
'use strict';
if(window.__DBPRO_P842128_LANGUAGE_AUTHORITY__)return;
window.__DBPRO_P842128_LANGUAGE_AUTHORITY__=true;
const KEYS=['dbproPreferredLanguage','dbproLanguage','deckBuilderLanguageV31','deckBuilderLanguageV30','dbproLang','dbpro_lang','dbpro_language','db_lang','appLanguage','language','lang'];
function norm(v){v=String(v||'pt').replace('_','-').toLowerCase();if(v.startsWith('pt'))return'pt';if(v.startsWith('es'))return'es';return'en'}
function current(){const sel=document.getElementById('languageSelect');for(const v of [window.__DBPRO_ACTIVE_LANGUAGE__,sel&&sel.value,...KEYS.map(k=>{try{return localStorage.getItem(k)}catch(e){return null}}),document.documentElement.lang])if(v)return norm(v);return'pt'}
function store(v){v=norm(v);window.__DBPRO_ACTIVE_LANGUAGE__=v;window.currentLang=v;window.currentLanguage=v;document.documentElement.lang=v==='pt'?'pt-BR':v;try{KEYS.forEach(k=>localStorage.setItem(k,v))}catch(e){}const s=document.getElementById('languageSelect');if(s&&norm(s.value)!==v)s.value=v;return v}
const LABELS={
 pt:['Novo orçamento','Criar fatura','Calculadora de lucro','Desenho do deck'],
 en:['New Estimate','Create Invoice','Profit Calculator','Deck Designer'],
 es:['Nuevo presupuesto','Crear factura','Calculadora de ganancias','Diseño del deck'],
};
const ALIASES=[
 ['novo orçamento','new estimate','nuevo presupuesto','nouveau devis','nuovo preventivo'],
 ['criar fatura','criar invoice','create invoice','crear factura','créer une facture','crea fattura'],
 ['calculadora de lucro','profit calculator','calculadora de ganancias','calculateur of bénéfice','calcolatore profitto'],
 ['desenho do deck','desenho do Deck','deck drawing','deck designer','dibujo del deck','diseño del deck','conception de terrasse','progettazione deck']
];
function canon(x){return String(x||'').replace(/\s+/g,' ').trim().toLocaleLowerCase()}
function applyLabels(v){return;/* desligado: p842169 cuida da navegação; evita briga/piscar */const wanted=LABELS[v]||LABELS.en;document.querySelectorAll('button,a,span,strong,h1,h2,h3,h4,p,div').forEach(el=>{if(el.children.length||el.closest('script,style,code,pre,textarea,[contenteditable="true"]'))return;const c=canon(el.textContent);for(let i=0;i<ALIASES.length;i++){if(ALIASES[i].some(a=>canon(a)===c)){const next=wanted[i];if(el.textContent!==next)el.textContent=next;break}}})}
let applying=false;
function apply(v){if(applying)return;applying=true;try{v=store(v||current());if(window.DBPRO_I18N&&typeof window.DBPRO_I18N.apply==='function')window.DBPRO_I18N.apply(document.body);applyLabels(v)}finally{applying=false}}
let settleTimer=0;
function settle(v){
 v=store(v||current());
 const run=()=>apply(v);
 // Alguns módulos redesenham a tela depois do evento of idioma. Reaplicar no fim
 // do mesmo ciclo e nos dois frames seguintes impede conteúdo residual em outro idioma.
 Promise.resolve().then(run);
 requestAnimationFrame(()=>{run();requestAnimationFrame(run)});
 clearTimeout(settleTimer);settleTimer=setTimeout(run,180);
 setTimeout(run,650);
}
function setLanguage(v){v=store(v);apply(v);document.dispatchEvent(new CustomEvent('dbpro-language-changed',{detail:{language:v}}));settle(v);return v}
try{Object.defineProperty(window,'setAppLanguage',{value:setLanguage,writable:false,configurable:false})}catch(e){window.setAppLanguage=setLanguage}
window.dbproApplyLanguage=setLanguage;
function boot(){apply(current());const s=document.getElementById('languageSelect');if(s&&!s.__dbpro128){s.__dbpro128=true;s.addEventListener('change',()=>setLanguage(s.value),{passive:true})}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
window.addEventListener('pageshow',()=>apply(current()),{passive:true});
})();
