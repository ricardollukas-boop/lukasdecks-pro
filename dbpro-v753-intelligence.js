(function(){
'use strict';
if(window.__DBPRO_V753_INTELLIGENCE__)return;window.__DBPRO_V753_INTELLIGENCE__=true;
const norm=v=>{v=String(v||'en').replace('_','-').toLowerCase();if(v.startsWith('pt'))return'pt';if(v.startsWith('es'))return'es';return'en'};
const language=()=>{const s=document.getElementById('languageSelect');return norm((s&&s.value)||window.__DBPRO_ACTIVE_LANGUAGE__||localStorage.getItem('dbproPreferredLanguage')||localStorage.getItem('dbproLanguage')||localStorage.getItem('dbproLang')||localStorage.getItem('deckBuilderLanguageV31')||document.documentElement.lang||'en')};
const T=(en,pt,es)=>({en,pt,es})[language()]||en;
const load=(key,alt)=>{try{return JSON.parse(localStorage.getItem(key)|| (alt?localStorage.getItem(alt):'') ||'[]')}catch(e){return[]}};
const projects=()=>load('ld_projects_v12','ld_projects_v11');
const helpers=()=>load('ld_helpers_v12');
const companies=()=>load('ld_companies_v12');
const status=s=>String(s||'Pending').trim().toLowerCase();
const paidAmount=p=>(Array.isArray(p.payments)?p.payments:[]).reduce((n,x)=>n+Number(x.amount||x.value||0),0);
const total=p=>Number(p.baseTotalManual===true?p.baseTotal:(p.baseTotal||p.total||0));
function route(id){if(typeof window.showPage==='function'){window.showPage(id,document.querySelector('.tab[onclick*="'+id+'"]'));window.scrollTo({top:0,behavior:'smooth'})}}
function snapshot(){
 const ps=projects(),hs=helpers().filter(h=>h.active!==false),cs=companies();
 const pending=ps.filter(p=>['pending','estimate','scheduled'].includes(status(p.status))).length;
 const active=ps.filter(p=>['in progress','approved','finalizing','finishing'].includes(status(p.status))).length;
 const invoiceReady=ps.filter(p=>['completed','finalizing','finishing'].includes(status(p.status))&&Math.max(0,total(p)-paidAmount(p))>0).length;
 const unpaid=ps.filter(p=>Math.max(0,total(p)-paidAmount(p))>0&&!['pending','estimate'].includes(status(p.status))).length;
 const noProfit=ps.filter(p=>['completed','paid'].includes(status(p.status))&&!p.actualProfit&&!p.actualProfitId).length;
 const checks=[cs.length>0,ps.length>0,pending===0,invoiceReady===0,unpaid===0,noProfit===0];
 return {ps,hs,cs,pending,active,invoiceReady,unpaid,noProfit,score:Math.round(checks.filter(Boolean).length/checks.length*100)};
}
function actions(s){
 const a=[];
 if(!s.cs.length)a.push({icon:'🏢',title:T('Set up your company','Configure sua empresa','Configura tu empresa'),copy:T('Required for estimates and invoices.','Necessário para orçamentos e faturas.','Necesario para presupuestos y facturas.'),route:'companies'});
 if(!s.ps.length)a.push({icon:'🧾',title:T('Create your first estimate','Crie seu primeiro orçamento','Crea tu primer presupuesto'),copy:T('Start a job workflow.','Comece o fluxo de uma obra.','Inicia el flujo de una obra.'),route:'estimate'});
 if(s.pending)a.push({icon:'📌',title:T(`${s.pending} pending estimate(s)`,`${s.pending} orçamento(s) pendente(s)`,`${s.pending} presupuesto(s) pendiente(s)`),copy:T('Review, send, or update status.','Revise, envie ou atualize o status.','Revisa, envía o actualiza el estado.'),route:'projects'});
 if(s.invoiceReady)a.push({icon:'🧾',title:T(`${s.invoiceReady} job(s) ready to invoice`,`${s.invoiceReady} obra(s) pronta(s) para faturar`,`${s.invoiceReady} obra(s) lista(s) para facturar`),copy:T('Create and share the invoice.','Gere e compartilhe a fatura.','Crea y comparte la factura.'),route:'invoice'});
 if(s.unpaid)a.push({icon:'💵',title:T(`${s.unpaid} project(s) with balance`,`${s.unpaid} projeto(s) com saldo`,`${s.unpaid} proyecto(s) con saldo`),copy:T('Review receipts and outstanding amounts.','Confira recebimentos e valores em aberto.','Revisa cobros y saldos pendientes.'),route:'payments'});
 if(s.noProfit)a.push({icon:'📈',title:T(`${s.noProfit} job(s) without actual profit`,`${s.noProfit} obra(s) sem lucro real`,`${s.noProfit} obra(s) sin ganancia real`),copy:T('Compare forecast and final result.','Compare previsão e resultado final.','Compara la previsión y el resultado final.'),route:'actualprofit'});
 return a.slice(0,5);
}
function render(){
 const page=document.getElementById('dashboardPage');if(!page)return;
 let root=page.querySelector('.dbpro-intelligence');if(!root){root=document.createElement('section');root.className='dbpro-intelligence';const flow=page.querySelector('.dbpro-workflow-card');if(flow)flow.insertAdjacentElement('afterend',root);else{const stats=page.querySelector('.dash-stats');(stats||page.firstElementChild)?.insertAdjacentElement('afterend',root)}}
 const s=snapshot(),a=actions(s);
 root.innerHTML=`<div class="dbpro-intelligence-card"><div class="dbpro-intelligence-head"><div><div class="dbpro-intelligence-kicker">${T('INTELLIGENCE CENTER','CENTRAL OF INTELIGÊNCIA','CENTRO OF INTELIGENCIA')}</div><h2>${T('What needs your attention','O que precisa da sua atenção','Lo que necesita tu atención')}</h2><p>${T('Summary based on data saved on this device.','Resumo baseado nos dados salvos neste dispositivo.','Resumen basado en los datos guardados en este dispositivo.')}</p></div><div class="dbpro-health" style="--score:${s.score}%"><b>${s.score}%</b></div></div><div class="dbpro-intelligence-grid"><div class="dbpro-action-list">${a.length?a.map(x=>`<button class="dbpro-action-item" data-route="${x.route}" type="button"><span class="ico">${x.icon}</span><span><b>${x.title}</b><small>${x.copy}</small></span><span class="go">›</span></button>`).join(''):`<div class="dbpro-action-empty">✅ ${T('All caught up. No important pending items found.','Tudo em dia. Nenhuma pendência importante encontrada.','Todo al día. No se encontraron pendientes importantes.')}</div>`}</div><div><div class="dbpro-today"><div class="dbpro-today-stat"><span>${T('Active projects','Projetos ativos','Proyectos activos')}</span><b>${s.active}</b></div><div class="dbpro-today-stat"><span>${T('Active crew','Equipe ativa','Equipo activo')}</span><b>${s.hs.length}</b></div><div class="dbpro-today-stat"><span>${T('Estimates','Orçamentos','Presupuestos')}</span><b>${s.pending}</b></div><div class="dbpro-today-stat"><span>${T('Open balances','Saldos em aberto','Saldos pendientes')}</span><b>${s.unpaid}</b></div></div><div class="dbpro-intelligence-foot">${T('The score is an operational guide, not a financial or accounting assessment.','A pontuação é uma orientação operacional, não uma avaliação financeira ou contábil.','La puntuación es una guía operativa, no una evaluación financiera ni contable.')}</div></div></div></div>`;
 root.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>route(b.dataset.route));
}
function boot(){render();const old=window.renderAll;if(typeof old==='function'&&!old.__v753i18n){const w=function(){const r=old.apply(this,arguments);setTimeout(render,80);return r};w.__v753i18n=true;window.renderAll=w}const oldShow=window.showPage;if(typeof oldShow==='function'&&!oldShow.__v753i18n){const w=function(){const r=oldShow.apply(this,arguments);setTimeout(()=>{if(String(arguments[0])==='dashboard')render()},80);return r};w.__v753i18n=true;window.showPage=w}document.addEventListener('dbpro-language-changed',()=>setTimeout(render,20));document.addEventListener('change',e=>{if(e.target&&e.target.id==='languageSelect')setTimeout(render,20)},true)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,180),{once:true});else setTimeout(boot,180);
})();
