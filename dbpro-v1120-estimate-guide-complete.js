(function(){
'use strict';

  function dbproEnglishGuideText(value){
    return String(value||'').trim();
  }

/* P84.21.201 — authoritative Estimate guide. Do not allow an older cached engine to win. */
if(window.DBPRO_ESTIMATE_OUTLINE_V1111&&typeof window.DBPRO_ESTIMATE_OUTLINE_V1111.stop==='function'){try{window.DBPRO_ESTIMATE_OUTLINE_V1111.stop()}catch(_){}}
window.__DBPRO_V1111_ESTIMATE_LOCK__=true;
window.__DBPRO_V1120_ESTIMATE_GUIDE_COMPLETE__=true;
var active=false,index=0,paused=false,timer=null,frame=null,outline=null,bar=null,explain=null,currentEl=null,locateToken=0,blocker=null,notice=null;

/* Novo Orçamento — sequência explícita, estável e completa.
   Nenhuma etapa é pulada: cada alvo tem um seletor direto e a próxima etapa
   só começa depois que o contorno atual foi realmente exibido. */
var steps=[
 {name:'Total em tempo real',sel:'.estimate-live'},
 {name:'How to price this job',sel:'.estimate-mode-card'},
 {name:'Orçamento detalhado',sel:'#estimateModeDetailedBtn'},
 {name:'Preço fechado',sel:'#estimateModePackageBtn'},
 {name:'Detailed estimate active',sel:'#estimateWorkflowStatus'},
 {name:'Steps 1–5',sel:'#dbproEstProgress'},
 {name:'Etapa 1',sel:'#dbproEstProgress .dbpro-est-step:nth-child(1)'},
 {name:'Etapa 2',sel:'#dbproEstProgress .dbpro-est-step:nth-child(2)'},
 {name:'Etapa 3',sel:'#dbproEstProgress .dbpro-est-step:nth-child(3)'},
 {name:'Etapa 4',sel:'#dbproEstProgress .dbpro-est-step:nth-child(4)'},
 {name:'Etapa 5',sel:'#dbproEstProgress .dbpro-est-step:nth-child(5)'},
 {name:'Detalhes do projeto',sel:'#projectDetailsSection > summary'},
 {name:'Tamanho e formato do deck',sel:'#deckSizeSection > summary'},
 {name:'Preços e escopo detalhados',sel:'#detailedPricingSection > summary'},
 {name:'Mão de obra e equipe',sel:'#laborCrewSection > summary'},
 {name:'Observações e revisão',sel:'#notesReviewSection > summary'},
 {name:'Observações finais',sel:'#notes',open:'#notesReviewSection'},
 {name:'Salvar Projeto',sel:'.estimate-actions .save-main'},
 {name:'Mais ações',sel:'.estimate-actions .dbpro-more-actions > summary',fallback:'.estimate-actions'},
 {name:'Resumo financeiro',sel:'#estimatePage .estimate-summary'},
 {name:'Valor estimado',sel:'#estimatePage .summary-total'},
 {name:'Área',sel:'#areaOut',parent:'.metric'},
 {name:'Estrutura',sel:'#fTotal',parent:'.metric'},
 {name:'Custo dos ajudantes',sel:'#labor',parent:'.result'},
 {name:'Restante',sel:'#profit',parent:'.result'},
 {name:'Ganho bruto por hora',sel:'#hourly',parent:'.result'},
 {name:'Status',sel:'#hourlyStatus',parent:'.result'},
 {name:'Margem',sel:'#margin',parent:'.result'},
 {name:'Ver detalhes',sel:'#estimatePage .dbpro-summary-toggle',fallback:'#estimatePage .estimate-summary'}
];

/* Conteúdo didático do módulo Novo Orçamento. O motor visual permanece o mesmo;
   cada alvo recebe apenas a explicação correspondente, como no treinamento da Home. */
var lessons=[
 {title:'💰 Live Total',desc:'Displays the estimate total and updates it automatically as quantities, rates, and services change.',benefit:'Shows immediately how each change affects the price presented to the client.',when:'Monitor it throughout the estimate, especially after changing measurements, scope, or rates.'},
 {title:'🧮 How to price this job',desc:'Shows the two available pricing methods: Detailed Estimate and Fixed Price.',benefit:'Lets you choose the presentation and calculation method that best fits the project.',when:'Choose a method before entering the job prices.'},
 {title:'📋 Detailed Estimate',desc:'Calculates the job item by item using separate quantities and rates for each service.',benefit:'Creates a transparent estimate and makes individual adjustments easier.',when:'Use it for custom projects or whenever each service must be calculated separately.'},
 {title:'💼 Fixed Price',desc:'Allows you to enter one total price for the complete scope of work.',benefit:'Speeds up proposals when the final labor price has already been agreed upon.',when:'Use it when itemized rates are not needed for the client or project.'},
 {title:'✅ Active Pricing Method',desc:'Confirms which pricing method is currently active and how the estimate will be calculated.',benefit:'Prevents entering values under the wrong pricing method.',when:'Check it whenever switching between Detailed Estimate and Fixed Price.'},
 {title:'🪜 Estimate Progress',desc:'Shows your progress through the five main sections of the estimate.',benefit:'Helps ensure every required section is completed before the proposal is saved.',when:'Use it as a reference throughout the entire estimate workflow.'},
 {title:'1️⃣ Step 1 — Project Details',desc:'Identifies the client, job, address, contact information, and project status.',benefit:'Keeps proposals, invoices, payments, and reports connected to the correct project.',when:'Complete this first, before entering measurements and prices.'},
 {title:'2️⃣ Step 2 — Deck Size & Shape',desc:'Records the deck dimensions and shape used to calculate the project area.',benefit:'Ensures square-foot calculations are based on accurate measurements.',when:'Complete it after measuring the site or importing measurements from the drawing tool.'},
 {title:'3️⃣ Step 3 — Pricing & Scope',desc:'Defines the included services, quantities, and rates used to calculate the estimate.',benefit:'Produces an accurate total and clearly documents what the price includes.',when:'Complete it after confirming measurements, materials, and scope with the client.'},
 {title:'4️⃣ Step 4 — Labor & Crew',desc:'Records the expected duration, work hours, crew size, and helper costs.',benefit:'Shows the real labor impact and helps evaluate whether the price is profitable.',when:'Complete it when planning the crew and expected job duration.'},
 {title:'5️⃣ Step 5 — Notes & Review',desc:'Provides space for final notes and a complete review before saving the estimate.',benefit:'Reduces misunderstandings and prevents incomplete proposals.',when:'Use it after all measurements, prices, and labor information are entered.'},
 {title:'👤 Project Details',desc:'Opens the fields used to identify the client, job location, contact details, and project status.',benefit:'Keeps all records and documents organized under the correct project.',when:'Open it to add or correct the basic job information.'},
 {title:'📐 Deck Size & Shape',desc:'Defines the deck width, length, total area, and custom shape used throughout the estimate.',benefit:'Ensures material quantities, labor calculations, and financial results use the correct dimensions.',when:'Configure it before pricing framing, decking, stairs, fascia, or railings.'},
 {title:'💵 Detailed Pricing & Scope',desc:'Opens the rates and quantities for framing, decking, fascia, railings, stairs, footings, and other services.',benefit:'Allows every part of the estimate to be calculated and reviewed separately.',when:'Use it when Detailed Estimate is the active pricing method.'},
 {title:'👷 Labor & Crew',desc:'Records the number of workers, expected hours, job duration, and crew cost.',benefit:'Separates crew expenses from the amount that remains for the business owner.',when:'Use it when planning how long the job will take and who will work on it.'},
 {title:'📝 Notes & Review',desc:'Opens the service description and final review area for the proposal.',benefit:'Helps create a clear, professional, and complete estimate.',when:'Open it after measurements, pricing, and labor costs are complete.'},
 {title:'✍️ Final Notes',desc:'Stores conditions, exclusions, payment terms, schedule details, and other important information.',benefit:'Documents important agreements that should not remain only verbal.',when:'Use it for special conditions, exclusions, deadlines, or client-specific notes.'},
 {title:'💾 Save Project',desc:'Saves the estimate and creates or updates the project in your project list.',benefit:'Protects the entered information and lets you continue later without losing work.',when:'Use it after reviewing all project information and calculated values.'},
 {title:'⋯ More Actions',desc:'Opens additional options for the estimate, including document and sharing actions.',benefit:'Keeps the main screen organized while preserving access to important tools.',when:'Open it when you need an action beyond saving the project.'},
 {title:'📊 Financial Summary',desc:'Combines the estimate value, labor costs, remaining amount, hourly earnings, status, and margin.',benefit:'Provides a quick profitability check before the proposal is sent or accepted.',when:'Review it before saving, sharing, or approving the job price.'},
 {title:'💲 Estimated Value',desc:'Shows the current total price calculated for the estimate.',benefit:'Makes it easy to verify the final amount that will be presented to the client.',when:'Check it after changing any quantity, rate, or service.'},
 {title:'📏 Deck Area',desc:'Shows the total deck area in square feet based on the entered dimensions.',benefit:'Confirms the measurement base used for square-foot pricing calculations.',when:'Check it after entering or changing the deck dimensions.'},
 {title:'🪵 Framing Value',desc:'Shows the amount calculated for the structural framing portion of the job.',benefit:'Helps verify that the framing price matches the area and structural scope.',when:'Review it when the job includes new framing or structural reconstruction.'},
 {title:'👥 Helper Cost',desc:'Calculates the estimated crew expense from the number of helpers, hours, and duration.',benefit:'Prevents crew payroll from being mistaken for owner profit.',when:'Review it whenever crew size, workdays, or hours change.'},
 {title:'💚 Remaining Amount',desc:'Shows the amount left after the estimated helper cost is deducted.',benefit:'Provides a quick view of what remains for the business before other expenses.',when:'Use it to compare pricing options and judge whether the job is worthwhile.'},
 {title:'⏱️ Gross Earnings per Hour',desc:'Calculates the owner’s estimated gross earnings for each planned work hour.',benefit:'Lets you compare the estimate with your target hourly earnings.',when:'Check it before finalizing the price with the client.'},
 {title:'🚦 Profitability Status',desc:'Classifies the estimate using the calculated earnings and financial information.',benefit:'Provides a visual warning when the price may be too low or needs review.',when:'Use it together with hourly earnings and profit margin.'},
 {title:'📈 Profit Margin',desc:'Shows the percentage of the estimate remaining after the crew costs considered by the app.',benefit:'Helps evaluate the financial strength of the proposed price.',when:'Compare it before approving the estimate or negotiating the final price.'},
 {title:'🔎 View Details',desc:'Expands the financial summary to show the complete calculation breakdown.',benefit:'Makes it easier to understand and verify how the displayed results were produced.',when:'Open it whenever you need to audit the numbers before saving or sharing the estimate.'}
];

function createExplanation(stepIndex,target){
 if(explain){explain.remove();explain=null}
 var lesson=lessons[stepIndex]||{title:steps[stepIndex].name,desc:'Esta função faz parte da criação do orçamento.',benefit:'Ajuda a completar o orçamento com segurança.',when:'Use durante o preenchimento desta tela.'};
 var pct=Math.round(((stepIndex+1)/steps.length)*100);
 explain=document.createElement('div');explain.id='dbproV1112EstimateExplain';
 explain.style.cssText='position:fixed!important;left:50%!important;transform:translateX(-50%)!important;z-index:2147483647!important;width:min(calc(100vw - 18px),620px)!important;max-height:46vh!important;overflow:auto!important;box-sizing:border-box!important;padding:18px 20px 17px!important;border:2px solid #1687ff!important;border-radius:18px!important;background:#fff!important;color:#10213a!important;box-shadow:0 16px 38px rgba(0,0,0,.30),0 0 0 4px rgba(22,135,255,.14)!important;pointer-events:none!important;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif!important;';
 explain.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;color:#2678bd;font-size:14px;font-weight:900;letter-spacing:.08em;text-transform:uppercase"><span>Step '+(stepIndex+1)+' of '+steps.length+'</span><strong style="font-size:14px;color:#2678bd">'+pct+'%</strong></div><div style="height:5px;background:#e6eef7;border-radius:999px;margin:6px 0 9px;overflow:hidden"><i style="display:block;height:100%;width:'+pct+'%;background:#1687ff;border-radius:999px"></i></div><h3 style="margin:0;font-size:23px;line-height:1.24;font-weight:900;color:#0b2345">'+dbproEnglishGuideText(lesson.title,'title')+'</h3><div class="dbpro-guide-info-block dbpro-guide-what"><b>📘 What it is</b><span>'+dbproEnglishGuideText(lesson.desc,'description')+'</span></div><div class="dbpro-guide-info-block dbpro-guide-benefit"><b>✅ Benefit</b><span>'+dbproEnglishGuideText(lesson.benefit,'benefit')+'</span></div><div class="dbpro-guide-info-block dbpro-guide-when"><b>💡 When to use</b><span>'+dbproEnglishGuideText(lesson.when,'when')+'</span></div>';
 document.body.appendChild(explain);
 positionExplanation(target);
}
function positionExplanation(target){
 if(!explain||!target||!document.contains(target))return;
 var tr=target.getBoundingClientRect();
 var noticeBottom=notice&&notice.isConnected?notice.getBoundingClientRect().bottom:12;
 var controlsTop=bar&&bar.isConnected?bar.getBoundingClientRect().top:(innerHeight-82);
 var gap=14;
 var safeTop=Math.max(8,noticeBottom+gap);
 var safeBottom=Math.min(innerHeight-8,controlsTop-gap);
 var safeHeight=Math.max(150,safeBottom-safeTop);

 /* Mantém o cartão inteiro dentro da área realmente visível. Em alvos altos,
    como o Resumo financeiro, não existe espaço livre acima ou abaixo; nesse
    caso o cartão é encaixado entre o aviso superior e os controles inferiores. */
 explain.style.removeProperty('top');
 explain.style.removeProperty('bottom');
 explain.style.maxHeight=Math.max(150,Math.min(Math.round(innerHeight*.58),safeHeight))+'px';

 var cardHeight=Math.min(explain.scrollHeight,parseFloat(explain.style.maxHeight)||safeHeight);
 var aboveTop=tr.top-gap-cardHeight;
 var belowTop=tr.bottom+gap;
 var roomAbove=tr.top-safeTop-gap;
 var roomBelow=safeBottom-tr.bottom-gap;
 var top;

 if(roomBelow>=cardHeight){
   top=belowTop;
 }else if(roomAbove>=cardHeight){
   top=aboveTop;
 }else{
   /* Sem espaço ao redor do alvo: ancora acima da barra inferior e permite
      rolagem interna, sem cortar texto nem esconder conteúdo atrás dos botões. */
   top=safeBottom-cardHeight;
 }

 top=Math.max(safeTop,Math.min(top,safeBottom-cardHeight));
 explain.style.top=Math.round(top)+'px';
}

function createScreenLock(){
 if(blocker&&blocker.isConnected)return;
 blocker=document.createElement('div');
 blocker.id='dbproV1111EstimateBlocker';
 blocker.setAttribute('aria-hidden','true');
 blocker.style.cssText='position:fixed!important;inset:0!important;z-index:2147483638!important;background:rgba(10,31,52,.16)!important;pointer-events:auto!important;touch-action:none!important;overscroll-behavior:none!important;';
 var stopEvent=function(e){
  if(e.target&&e.target.closest&&e.target.closest('#dbproV1109EstimateControls'))return;
  e.preventDefault();e.stopPropagation();
 };
 ['click','pointerdown','mousedown','touchstart','touchmove','wheel'].forEach(function(type){
  blocker.addEventListener(type,stopEvent,{capture:true,passive:false});
 });
 document.body.appendChild(blocker);
 notice=document.createElement('div');
 notice.id='dbproV1111EstimateNotice';
 notice.setAttribute('role','status');
 notice.style.cssText='position:fixed!important;z-index:2147483644!important;top:max(11px,env(safe-area-inset-top))!important;left:50%!important;transform:translateX(-50%)!important;width:min(calc(100vw - 16px),660px)!important;min-height:84px!important;padding:19px 22px!important;border:1px solid rgba(255,255,255,.30)!important;border-radius:18px!important;background:rgba(11,35,69,.94)!important;color:#fff!important;display:flex!important;align-items:center!important;gap:17px!important;box-shadow:0 14px 34px rgba(0,0,0,.30),inset 0 1px 0 rgba(255,255,255,.12)!important;backdrop-filter:blur(10px) saturate(120%)!important;pointer-events:none!important;box-sizing:border-box!important;';
 notice.innerHTML='<span aria-hidden="true" style="font-size:42px;line-height:1;flex:0 0 auto;filter:drop-shadow(0 3px 5px rgba(0,0,0,.20))">🔒</span><span><strong style="display:block;padding-right:70px;font-size:19px;line-height:1.2;font-weight:900;letter-spacing:-.01em">Learning guide in progress</strong><small style="display:block;margin-top:7px;font-size:14px;line-height:1.4;opacity:.90;font-weight:650">The screen is locked. Use only the guide controls.</small></span><span style="position:absolute;right:12px;top:8px;font-size:9px;line-height:1;font-weight:900;letter-spacing:.08em;background:rgba(255,255,255,.13);color:rgba(255,255,255,.88);padding:3px 7px;border-radius:999px">GUIDED MODE</span>';
 document.body.appendChild(notice);
 document.documentElement.classList.add('dbpro-guide-running','dbpro-tour-active');
 document.body.classList.add('dbpro-guide-running','dbpro-tour-active');
}
function removeScreenLock(){
 if(blocker){blocker.remove();blocker=null}
 if(notice){notice.remove();notice=null}
 document.querySelectorAll('#dbproV1111EstimateBlocker,#dbproV1111EstimateNotice').forEach(function(n){n.remove()});
 document.documentElement.classList.remove('dbpro-guide-running','dbpro-tour-active');
 document.body.classList.remove('dbpro-guide-running','dbpro-tour-active');
}

function page(){return document.getElementById('estimatePage')}
function visibleEstimate(){var p=page();return p&&!p.classList.contains('hidden')&&getComputedStyle(p).display!=='none'}
function visible(el){if(!el||!document.contains(el))return false;var r=el.getBoundingClientRect(),cs=getComputedStyle(el);return cs.display!=='none'&&cs.visibility!=='hidden'&&r.width>12&&r.height>12}
function query(sel){var p=page();if(!p||!sel)return null;var el=p.querySelector(sel)||document.querySelector(sel);return visible(el)?el:null}
function resolve(step){
 if(step.open){var d=query(step.open);if(d&&d.tagName==='DETAILS')d.open=true}
 var el=query(step.sel)||query(step.fallback);
 if(el&&step.parent){var parent=el.closest(step.parent);if(visible(parent))el=parent}
 return visible(el)?el:null;
}
function removeOutline(){cancelAnimationFrame(frame);frame=null;if(outline){outline.remove();outline=null}currentEl=null}
function removeVisual(){
 removeOutline();
 if(bar){bar.remove();bar=null}
 if(explain){explain.remove();explain=null}
 document.querySelectorAll('#dbproV1109EstimateControls,#dbproV1108EstimateOutline,#dbproV1110EstimateComplete,#dbproV1112EstimateExplain').forEach(function(n){n.remove()});
}
function restorePage(){
 document.documentElement.style.removeProperty('overflow');
 document.body.style.removeProperty('overflow');
 document.body.style.removeProperty('pointer-events');
 document.documentElement.classList.remove('dbpro-guide-running','dbpro-tour-active');
 document.body.classList.remove('dbpro-guide-running','dbpro-tour-active');
}
function stop(){active=false;paused=false;locateToken++;clearTimeout(timer);timer=null;removeVisual();removeScreenLock();restorePage()}
function finish(){
 if(!active)return;
 stop();
 var done=document.createElement('div');done.id='dbproV1110EstimateComplete';
 done.style.cssText='position:fixed!important;left:16px!important;right:16px!important;bottom:max(20px,env(safe-area-inset-bottom))!important;z-index:2147483647!important;background:#fff!important;border:4px solid #0798ef!important;border-radius:24px!important;padding:18px!important;box-shadow:0 16px 38px rgba(0,0,0,.28)!important;text-align:center!important;color:#102a43!important';
 done.innerHTML='<strong style="display:block;font-size:22px;margin-bottom:6px">Training complete</strong><span style="display:block;font-size:16px;margin-bottom:14px">You reviewed every feature in New Estimate.</span><button style="border:0;border-radius:14px;background:#062b52;color:#fff;font-weight:800;font-size:16px;padding:12px 20px">Continue</button>';
 document.body.appendChild(done);done.querySelector('button').onclick=function(){done.remove()};
 setTimeout(function(){if(done.isConnected)done.remove()},3500);
}
function place(){
 if(!active||!outline||!currentEl||!document.contains(currentEl))return;
 var r=currentEl.getBoundingClientRect(),pad=7;
 outline.style.left=Math.max(4,r.left-pad)+'px';
 outline.style.top=Math.max(4,r.top-pad)+'px';
 outline.style.width=Math.max(36,Math.min(innerWidth-8,r.width+pad*2))+'px';
 outline.style.height=Math.max(36,r.height+pad*2)+'px';
 outline.style.opacity=(r.bottom>0&&r.top<innerHeight)?'1':'0';
 if(explain&&explain.isConnected)positionExplanation(currentEl);
 frame=requestAnimationFrame(place);
}
function updateControls(){
 if(!bar)return;
 var span=bar.querySelector('span');if(span)span.textContent=(index+1)+'/'+steps.length;
 var back=bar.querySelector('[data-back]');if(back)back.disabled=index===0;
}
function controls(){
 if(bar){updateControls();return}
 bar=document.createElement('div');bar.id='dbproV1109EstimateControls';
 bar.style.cssText='position:fixed!important;left:50%!important;bottom:max(14px,env(safe-area-inset-bottom))!important;transform:translateX(-50%)!important;z-index:2147483647!important;background:#0b2345!important;border-radius:999px!important;padding:7px 9px!important;display:flex!important;align-items:center!important;gap:8px!important;box-shadow:0 10px 28px rgba(0,0,0,.26)!important;pointer-events:auto!important;font:700 13px/1 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif!important';
 bar.innerHTML='<button data-back>←</button><button data-pause>Ⅱ</button><span>'+(index+1)+'/'+steps.length+'</span><button data-next>→</button><button data-close>×</button>';
 Array.prototype.forEach.call(bar.querySelectorAll('button'),function(b){b.style.cssText='width:38px!important;height:38px!important;min-height:38px!important;margin:0!important;padding:0!important;border:0!important;border-radius:999px!important;background:#fff!important;color:#0b2345!important;font-size:18px!important;font-weight:900!important'});
 bar.querySelector('span').style.cssText='color:#fff!important;font-size:13px!important;font-weight:700!important;min-width:56px!important;text-align:center!important';
 document.body.appendChild(bar);
 bar.querySelector('[data-back]').disabled=index===0;
 bar.querySelector('[data-back]').onclick=function(){show(Math.max(0,index-1))};
 bar.querySelector('[data-pause]').onclick=function(){paused=!paused;this.textContent=paused?'▶':'Ⅱ';if(!paused)schedule()};
 bar.querySelector('[data-next]').onclick=function(){if(index>=steps.length-1)finish();else show(index+1)};
 bar.querySelector('[data-close]').onclick=stop;
}
function guideReadingDelay(){
 /* P84.21.02 — um único ritmo confortável em Android e iOS.
    O tempo é contado somente depois que o alvo e o cartão estão estabilizados. */
 var content=explain&&explain.textContent?explain.textContent.replace(/\s+/g,' ').trim():'';
 return Math.max(12000,Math.min(18000,10500+content.length*20));
}
function schedule(){
 clearTimeout(timer);if(paused||!active)return;
 var scheduledIndex=index;
 timer=setTimeout(function(){
  /* Protege o Safari contra callbacks antigos ou duplicados. */
  if(!active||paused||index!==scheduledIndex)return;
  if(index>=steps.length-1)finish();else show(index+1)
 },guideReadingDelay());
}
function createOutline(el){
 currentEl=el;outline=document.createElement('div');outline.id='dbproV1108EstimateOutline';
 outline.style.cssText='position:fixed!important;z-index:2147483646!important;border:3px solid #1687ff!important;border-radius:17px!important;box-shadow:0 0 0 4px rgba(22,135,255,.18),0 10px 30px rgba(2,42,86,.24)!important;pointer-events:none!important;transition:left .22s ease,top .22s ease,width .22s ease,height .22s ease,opacity .12s ease!important';
 document.body.appendChild(outline);place();controls();createExplanation(index,el);updateControls();
 /* O agendamento é iniciado por show(), somente depois da rolagem estabilizar. */
}
function show(i){
 if(!active)return;
 clearTimeout(timer);
 var requested=Math.max(0,Math.min(i,steps.length-1));
 var token=++locateToken;
 var attempts=0;
 /* Mantém o contorno e os controles atuais visíveis enquanto o próximo alvo é localizado. */
 (function locate(){
   if(!active||token!==locateToken)return;
   var step=steps[requested];
   var el=resolve(step);attempts++;
   if(!el){
     /* Se a etapa pertence a uma seção, abre a seção correspondente antes de tentar novamente. */
     var sectionMap={
       12:'#deckSizeSection',13:'#detailedPricingSection',14:'#laborCrewSection',15:'#notesReviewSection',16:'#notesReviewSection',
       19:'#estimatePage .estimate-summary',20:'#estimatePage .estimate-summary',21:'#estimatePage .estimate-summary',22:'#estimatePage .estimate-summary',23:'#estimatePage .estimate-summary',24:'#estimatePage .estimate-summary',25:'#estimatePage .estimate-summary',26:'#estimatePage .estimate-summary',27:'#estimatePage .estimate-summary',28:'#estimatePage .estimate-summary'
     };
     var opener=sectionMap[requested];
     if(opener){var d=document.querySelector(opener);if(d&&d.tagName==='DETAILS')d.open=true}
     /* Nunca deixa o guia preso procurando a última opção. */
     if(attempts>=18){
       if(requested>=steps.length-1){finish();return}
       show(requested+1);return;
     }
     setTimeout(locate,100);return;
   }
   var r=el.getBoundingClientRect();
   var safeTop=95,safeBottom=innerHeight-115;
   function commit(target){
     if(!active||token!==locateToken||!visible(target))return setTimeout(locate,80);
     removeOutline();index=requested;createOutline(target);updateControls();
   }
   function commitAndWait(target){
     commit(target);
     if(!active||token!==locateToken)return;
     var stable=0,lastTop=null,lastLeft=null,started=performance.now();
     (function waitForStablePosition(){
       if(!active||token!==locateToken||index!==requested)return;
       var fresh=resolve(step)||target;
       if(!visible(fresh)){setTimeout(waitForStablePosition,80);return}
       var box=fresh.getBoundingClientRect();
       var same=lastTop!==null&&Math.abs(box.top-lastTop)<0.75&&Math.abs(box.left-lastLeft)<0.75;
       stable=same?stable+1:0;lastTop=box.top;lastLeft=box.left;
       if(stable<6&&performance.now()-started<2200){
         requestAnimationFrame(waitForStablePosition);return;
       }
       /* Garante que qualquer callback anterior esteja cancelado. */
       clearTimeout(timer);timer=null;
       schedule();
     })();
   }
   if(r.top>=safeTop&&r.bottom<=safeBottom){commitAndWait(el);return}
   el.scrollIntoView({behavior:'smooth',block:'center',inline:'nearest'});
   requestAnimationFrame(function(){
     var fresh=resolve(step)||el;
     commitAndWait(fresh);
   });
 })();
}
function start(){stop();active=true;index=0;paused=false;createScreenLock();show(0)}
document.addEventListener('click',function(e){
 var btn=e.target.closest&&e.target.closest('.dbpro-v1034-layer [data-start]');
 if(!btn||!visibleEstimate())return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 var layer=btn.closest('.dbpro-v1034-layer');if(layer)layer.remove();start();
},true);
window.DBPRO_ESTIMATE_OUTLINE_V1111={start:start,stop:stop,finish:finish,steps:steps};
})();
