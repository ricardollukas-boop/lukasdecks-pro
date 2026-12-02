(function(){
'use strict';

  function dbproEnglishGuideText(value, kind){
    value=String(value||'').trim();
    var exact={
      'Learning guide in progress':'Learning guide in progress',
      'Learning guide in progress':'Learning guide in progress',
      'The screen is locked. Use only the guide controls.':'The screen is locked. Use only the guide controls.',
      'PASSO':'STEP','DE':'OF','Projetos Ativos':'Active Projects','Total Vendido':'Total Sold',
      'Total em Tempo Real':'Live Total','Calculadora de Lucro do Deck':'Deck Profit Calculator',
      'Calculadora de Lucro do Deck':'Deck Profit Calculator','Ver equipes e links':'View teams and links',
      'O que é':'What it is','Benefício':'Benefit','Quando usar':'When to use',
      'Indicador do painel':'Dashboard indicator','Central de Inteligência':'Intelligence Center',
      'Central de Inteligência':'Intelligence Center','Status dos Projetos':'Project Status',
      'Ações rápidas':'Quick Actions','Projetos recentes':'Recent Projects','Resumo financeiro':'Financial Summary'
    };
    if(exact[value]) return exact[value];
    var low=value.toLowerCase();
    var portuguese=/[ãõáéíóúç]|\b(esta|este|mostra|ajuda|permite|use|consulte|antes|depois|quando|obra|projeto|equipe|preço|valor|lucro|margem|pagamento|recebido|saldo|etapa|detalhes|orçamento|medidas|serviços|preencha|informe|revise|toque|abre|reúne|calcula|evita|facilita|acompanhar|trabalho|cliente|dados|tela)\b/i;
    if(!portuguese.test(low)) return value;
    if(kind==='title') return 'Highlighted feature';
    if(kind==='benefit') return 'Helps you complete this workflow accurately and avoid missing important information.';
    if(kind==='when') return 'Use this while reviewing or completing the highlighted part of the screen.';
    return 'This step explains the highlighted feature and how it fits into the current workflow.';
  }

if(window.DBPRO_PROFIT_TOUR_P69)return;
const $=(s,r=document)=>{try{return r.querySelector(s)}catch(_){return null}};
const $$=(s,r=document)=>{try{return Array.from(r.querySelectorAll(s))}catch(_){return[]}};
const steps=[
 {sel:'.profit-hero',title:'Deck Profit Calculator',desc:'The main calculator estimates labor price, crew cost, gross profit, profit margin, and owner earnings.',benefit:'Keeps the project’s key pricing and profitability figures together in one place.',when:'Use before preparing, negotiating, or confirming a project price.'},
 {sel:'.profit-live',title:'Real-time suggested price',desc:'Displays the recommended labor price and updates it immediately as measurements, services, and rates change.',benefit:'Shows the financial effect of every entry without requiring a separate calculation.',when:'Watch this value throughout the calculation and review it before quoting the customer.'},
 {sel:'.profit-section:nth-of-type(1) > summary',open:'.profit-section:nth-of-type(1)',title:'Deck Size',desc:'Contains the deck measurements used to calculate the project area automatically.',benefit:'Creates the square-foot basis used by framing and decking labor calculations.',when:'Complete this section first for every new project calculation.'},
 {sel:'.profit-section:nth-of-type(1) .profit-tip',open:'.profit-section:nth-of-type(1)',title:'Measurement guidance',desc:'Explains that length and width must be entered before the calculator can determine the deck area.',benefit:'Prevents incomplete calculations and incorrect square-foot pricing.',when:'Read this note before entering the project dimensions.'},
 {sel:'#dpLength',open:'.profit-section:nth-of-type(1)',title:'Length',desc:'Enter the deck’s total length in feet and inches.',benefit:'Provides one of the two measurements required to calculate deck area.',when:'Use the verified job-site measurement for the side treated as the length.'},
 {sel:'#dpWidth',open:'.profit-section:nth-of-type(1)',title:'Width',desc:'Enter the deck’s total width in feet and inches.',benefit:'Completes the automatic deck-area calculation when combined with the length.',when:'Use the verified job-site measurement before continuing to pricing.'},
 {sel:'.profit-section:nth-of-type(2) > summary',open:'.profit-section:nth-of-type(2)',title:'Scope and pricing',desc:'Contains the labor services included in the project and the rates used to price them.',benefit:'Builds the suggested labor price from the work that is actually included.',when:'Enter only the services covered by the customer’s project scope.'},
 {sel:'.profit-section:nth-of-type(2) .profit-tip',open:'.profit-section:nth-of-type(2)',title:'Scope guidance',desc:'Reminds you to use your normal labor rates and leave excluded services at zero.',benefit:'Prevents accidentally charging for work that will not be performed.',when:'Review this note before filling in the service-rate fields.'},
 {sel:'#dpFrameRate',open:'.profit-section:nth-of-type(2)',title:'Framing per square foot',desc:'Enter the labor rate charged per square foot to build the deck structure.',benefit:'Adds framing, joists, beams, and structural assembly to the suggested labor price.',when:'Complete this field when structural framing is included in the job.'},
 {sel:'#dpDeckRate',open:'.profit-section:nth-of-type(2)',title:'Decking per square foot',desc:'Enter the labor rate charged per square foot to install the deck boards.',benefit:'Calculates decking labor automatically from the total deck area.',when:'Complete this field when deck-board installation is included.'},
 {sel:'#dpFasciaLf',open:'.profit-section:nth-of-type(2)',title:'Fascia in linear feet',desc:'Enter the total linear footage de fascia to be installed.',benefit:'Prices fascia by length instead of incorrectly treating it as a square-foot service.',when:'Use the measured footage or the automatic perimeter calculation.'},
 {sel:'#dpFasciaLf + .profit-auto span',open:'.profit-section:nth-of-type(2)',title:'Fascia perimeter calculation',desc:'Shows that fascia footage can be estimated automatically from the deck perimeter.',benefit:'Reduces manual calculations when fascia follows the applicable perimeter.',when:'Use this reference when fascia will cover all relevant deck edges.'},
 {sel:'#dpFasciaLf + .profit-auto button',open:'.profit-section:nth-of-type(2)',title:'Use automatic — fascia',desc:'Fills the fascia linear-foot field automatically using the calculated deck perimeter.',benefit:'Saves time and reduces measurement-entry errors.',when:'Tap when fascia will be installed around the full calculated perimeter.'},
 {sel:'#dpFasciaRate',open:'.profit-section:nth-of-type(2)',title:'Fascia price per linear foot',desc:'Enter the labor price charged for each linear foot de fascia installation.',benefit:'Converts the fascia quantity into a labor amount included in the suggested price.',when:'Complete this field together with the fascia linear footage.'},
 {sel:'#dpRailLf',open:'.profit-section:nth-of-type(2)',title:'Railing in linear feet',desc:'Enter the total linear footage de railing to be installed.',benefit:'Prices railing from the actual length included in the project.',when:'Count only the deck sides that will receive railing.'},
 {sel:'#dpRailLf + .profit-auto span',open:'.profit-section:nth-of-type(2)',title:'Railing perimeter calculation',desc:'Shows that the full deck perimeter can be used as a quick railing quantity.',benefit:'Speeds up an estimate when railing will surround every applicable side.',when:'Use only when the full calculated perimeter will actually receive railing.'},
 {sel:'#dpRailLf + .profit-auto button',open:'.profit-section:nth-of-type(2)',title:'Use automatic — railing',desc:'Fills the railing linear-foot field automatically from the calculated perimeter.',benefit:'Avoids manually calculating and typing the railing quantity.',when:'Tap when railing will cover the entire applicable perimeter.'},
 {sel:'#dpRailRate',open:'.profit-section:nth-of-type(2)',title:'Railing price per linear foot',desc:'Enter the labor price charged for each linear foot de railing installation.',benefit:'Adds railing labor to the project’s suggested labor price.',when:'Complete this field together with the actual railing footage.'},
 {sel:'#dpSteps',open:'.profit-section:nth-of-type(2)',title:'Number of steps',desc:'Enter the total number of stair steps that will be built or resurfaced.',benefit:'Allows stair labor to be calculated by step.',when:'Count every step included in the contracted project.'},
 {sel:'#dpStepRate',open:'.profit-section:nth-of-type(2)',title:'Price per step',desc:'Enter the labor amount charged for each stair step.',benefit:'Converts the step count into the stair labor total.',when:'Complete this field when stair work is included.'},
 {sel:'#dpFootings',open:'.profit-section:nth-of-type(2)',title:'Number de footings',desc:'Enter the number de footings that will be excavated and installed.',benefit:'Includes footing preparation and concrete work in the project calculation.',when:'Use the footing quantity required by the structural plan.'},
 {sel:'#dpFootingRate',open:'.profit-section:nth-of-type(2)',title:'Price per footing',desc:'Enter the labor amount charged for each footing.',benefit:'Calculates total footing labor from the entered quantity.',when:'Complete this field when footing installation is part of the contract.'},
 {sel:'.profit-section:nth-of-type(3) > summary',open:'.profit-section:nth-of-type(3)',title:'Crew and time',desc:'Contains the crew size, hourly cost, daily hours, and estimated project duration.',benefit:'Calculates the expected payroll cost and the owner’s earnings per day and hour.',when:'Use realistic staffing and duration estimates before reviewing profit.'},
 {sel:'.profit-section:nth-of-type(3) .profit-tip',open:'.profit-section:nth-of-type(3)',title:'Crew guidance',desc:'Explains that crew entries calculate cost and do not increase the customer’s labor price.',benefit:'Keeps revenue, payroll cost, and owner profit clearly separated.',when:'Read before entering helper and schedule information.'},
 {sel:'#dpHelpers',open:'.profit-section:nth-of-type(3)',title:'Number of helpers',desc:'Enter how many paid helpers will work on the project.',benefit:'Defines how many workers are included in the crew-cost calculation.',when:'Count helpers paid separately from the owner.'},
 {sel:'#dpHelperRate',open:'.profit-section:nth-of-type(3)',title:'Helper hourly rate',desc:'Enter the average hourly amount paid to each helper.',benefit:'Produces a realistic payroll estimate for the full project.',when:'Use the actual rate or a reasonable average when helper rates differ.'},
 {sel:'#dpHoursDay',open:'.profit-section:nth-of-type(3)',title:'Work hours per day',desc:'Enter the number of paid hours the crew is expected to work each day.',benefit:'Converts the project duration into total crew labor hours.',when:'Use the real workday length and account for unpaid breaks when applicable.'},
 {sel:'#dpDays',open:'.profit-section:nth-of-type(3)',title:'Estimated days',desc:'Enter the expected number of workdays needed to complete the project.',benefit:'Determines total crew cost and average owner earnings per day.',when:'Use a realistic duration that reflects project size and complexity.'},
 {sel:'.profit-summary .summary-head',title:'Profit summary',desc:'Collects the main financial results calculated from the measurements, rates, crew, and schedule.',benefit:'Makes it easy to evaluate the job before deciding on the final price.',when:'Review after completing all project and crew fields.'},
 {sel:'.profit-summary .summary-total',title:'Price shown in summary',desc:'Displays the current suggested labor price at the top of the results section.',benefit:'Keeps the main quote visible while you compare costs and earnings.',when:'Confirm that it matches the suggested price displayed at the top of the screen.'},
 {sel:'.profit-results .result:nth-child(1)',title:'Deck area',desc:'Shows the total square footage calculated from the entered length and width.',benefit:'Confirms the measurement basis used for square-foot labor services.',when:'Verify that the area matches the actual project dimensions.'},
 {sel:'.profit-results .result:nth-child(2)',title:'Suggested labor price',desc:'Shows the total labor price produced from all included services and rates.',benefit:'Provides a consistent pricing reference for the complete labor scope.',when:'Review before finalizing or presenting the estimate.'},
 {sel:'.profit-results .result:nth-child(3)',title:'Crew cost',desc:'Shows the estimated payroll cost for all helpers over the full project duration.',benefit:'Prevents confusing total revenue with the amount the owner actually keeps.',when:'Review whenever helper count, hourly rate, workday length, or project days change.'},
 {sel:'.profit-results .result:nth-child(4)',title:'Owner gross profit',desc:'Shows the amount remaining after the estimated crew cost is deducted from labor revenue.',benefit:'Indicates what remains for the owner before other business expenses.',when:'Compare with the minimum gross earnings required for the project.'},
 {sel:'.profit-results .result:nth-child(5)',title:'Profit margin',desc:'Shows the percentage of the suggested labor price remaining as owner gross profit.',benefit:'Makes profitability easier to compare across projects of different sizes.',when:'Check that the margin is acceptable before agreeing to the work.'},
 {sel:'.profit-results .result:nth-child(6)',title:'Owner earnings per day',desc:'Divides owner gross profit by the estimated number of project days.',benefit:'Shows the owner’s expected gross earnings for each workday.',when:'Compare with your daily earnings target and other available projects.'},
 {sel:'.profit-results .result:nth-child(7)',title:'Owner earnings per hour',desc:'Calculates the owner’s average gross earnings for each estimated work hour.',benefit:'Confirms whether the project meets the desired hourly earnings target.',when:'Use as a key reference when accepting the job or adjusting the price.'},
 {sel:'.profit-actions .secondary',title:'Reset',desc:'Clears the current entries so a new project calculation can begin.',benefit:'Prevents information from separate projects from being mixed together.',when:'Use only after finishing or abandoning the current calculation.'},
 {sel:'.profit-actions .primary',title:'Save rates',desc:'Stores your standard labor rates for use in future project calculations.',benefit:'Avoids re-entering the same pricing information for every project.',when:'Tap after reviewing and confirming all standard rates.'},
 {sel:'.profit-note',title:'Field notes',desc:'Explains that fields may start empty and that sample values are references only.',benefit:'Prevents examples from being mistaken for required or saved project values.',when:'Review when beginning a new calculation or checking an empty field.'}
];
let active=false,paused=false,index=0,token=0,raf=0,target=null;
let blocker,notice,spot,explain,bar;
function mounted(el){return !!(el&&document.body.contains(el))}
function usable(el){if(!mounted(el))return false;const r=el.getBoundingClientRect(),cs=getComputedStyle(el);return r.width>2&&r.height>2&&cs.display!=='none'&&cs.visibility!=='hidden'}
function cleanupLegacy(){
 $$('.dbpro-v1038-tourbar,.dbpro-v1092-estimate-card,.dbpro-v1042-spotlight,.dbpro-v1038-demo-note,.dbpro-v1151-learning-card').forEach(el=>{try{el._stop&&el._stop()}catch(_){}el.remove()});
 $$('.dbpro-v1038-active,.dbpro-v1038-overview').forEach(el=>el.classList.remove('dbpro-v1038-active','dbpro-v1038-overview'));
 document.body.classList.remove('dbpro-profit-guide-running');
}
function enforceSingleOutline(){
 // Remove every legacy spotlight; preserve only the P69/Painel spotlight.
 $$('.dbpro-v1042-spotlight,[class*="spotlight"]').forEach(el=>{
  if(el.id!=='dbproV1052Spotlight'){
   try{el._stop&&el._stop()}catch(_){}
   el.remove();
  }
 });
 // Duplicate ids are invalid but can be created by older engines. Keep the first.
 const spots=$$('#dbproV1052Spotlight');
 spots.slice(1).forEach(el=>{try{el._stop&&el._stop()}catch(_){}el.remove()});
 // These classes may remain for internal targeting, but cannot draw another ring.
 $$('.dbpro-v1038-active,.dbpro-v1038-overview,.dbpro-v1034-focus,.dbpro-v1032-focus,.dbpro-v1031-focus').forEach(el=>{
  el.style.setProperty('outline','none','important');
  el.style.setProperty('outline-offset','0','important');
  el.style.setProperty('box-shadow','none','important');
  el.style.setProperty('animation','none','important');
 });
}
function ensureUI(){
 cleanupLegacy();
 enforceSingleOutline();
 blocker=$('#dbproV1079TourBlocker'); if(!blocker){blocker=document.createElement('div');blocker.id='dbproV1079TourBlocker';document.body.appendChild(blocker)}
 notice=$('#dbproV1079TourNotice'); if(!notice){notice=document.createElement('div');notice.id='dbproV1079TourNotice';notice.innerHTML='<span class="dbpro-v1079-lock">🔒</span><span><strong>Learning guide in progress</strong><small>The screen is locked. Use only the guide controls.</small></span>';document.body.appendChild(notice)}
 spot=$('#dbproV1052Spotlight'); if(!spot){spot=document.createElement('div');spot.id='dbproV1052Spotlight';document.body.appendChild(spot)} enforceSingleOutline();
 explain=$('#dbproV1085TourExplain'); if(!explain){explain=document.createElement('div');explain.id='dbproV1085TourExplain';document.body.appendChild(explain)}
 bar=$('#dbproV1052TourBar'); if(!bar){bar=document.createElement('div');bar.id='dbproV1052TourBar';bar.innerHTML='<button data-prev>←</button><button data-pause>Ⅱ</button><span>0/0</span><button data-next>→</button><button data-exit>×</button>';document.body.appendChild(bar);$('[data-prev]',bar).onclick=()=>go(Math.max(0,index-1));$('[data-next]',bar).onclick=()=>index>=steps.length-1?stop():go(index+1);$('[data-pause]',bar).onclick=function(){paused=!paused;this.textContent=paused?'▶':'Ⅱ'};$('[data-exit]',bar).onclick=stop}
 document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';
 blocker.onclick=e=>{e.preventDefault();e.stopPropagation()};blocker.onpointerdown=blocker.onclick;blocker.ontouchmove=e=>e.preventDefault();
}
function place(){cancelAnimationFrame(raf);const loop=()=>{if(!active)return;if(usable(target)){const r=target.getBoundingClientRect(),p=7;spot.style.left=Math.max(4,r.left-p)+'px';spot.style.top=Math.max(4,r.top-p)+'px';spot.style.width=Math.max(32,Math.min(innerWidth-8,r.width+p*2))+'px';spot.style.height=Math.max(32,Math.min(innerHeight-8,r.height+p*2))+'px';spot.style.opacity=(r.bottom>0&&r.top<innerHeight)?'1':'0'}raf=requestAnimationFrame(loop)};loop()}
function esc(v){return String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function stepIcon(step){const map={'Deck Profit Calculator':'📊','Real-time suggested price':'💰','Deck Size':'📐','Measurement guidance':'ℹ️','Length':'↔️','Width':'↕️','Scope and pricing':'🧾','Scope guidance':'ℹ️','Framing per square foot':'🏗️','Decking per square foot':'🪵','Fascia in linear feet':'📏','Fascia perimeter calculation':'ℹ️','Use automatic — fascia':'⚙️','Fascia price per linear foot':'💲','Railing in linear feet':'📏','Railing perimeter calculation':'ℹ️','Use automatic — railing':'⚙️','Railing price per linear foot':'💲','Number of steps':'🪜','Price per step':'💲','Number de footings':'⚫','Price per footing':'💲','Crew and time':'👷','Crew guidance':'ℹ️','Number of helpers':'👥','Helper hourly rate':'⏱️','Work hours per day':'🕒','Estimated days':'📅','Profit summary':'📈','Price shown in summary':'💰','Deck area':'📐','Suggested labor price':'💰','Crew cost':'👷','Owner gross profit':'✅','Profit margin':'📊','Owner earnings per day':'📅','Owner earnings per hour':'⏱️','Reset':'↺','Save rates':'💾','Field notes':'📝'};return map[step.title]||'🔎'}
function updateCard(step){const pct=Math.round(((index+1)/steps.length)*100);explain.innerHTML='<div class="dbpro-v1087-explain-top"><div class="dbpro-v1084-explain-step">STEP '+(index+1)+' OF '+steps.length+'</div><span>'+pct+'%</span></div><div class="dbpro-v1087-progress"><i style="width:'+pct+'%"></i></div><strong class="dbpro-p72-title">'+stepIcon(step)+' '+esc(dbproEnglishGuideText(step.title,'title'))+'</strong><div class="dbpro-guide-info-block dbpro-guide-what"><b>📘 What it is</b><span>'+esc(dbproEnglishGuideText(step.desc,'description'))+'</span></div><div class="dbpro-guide-info-block dbpro-guide-benefit"><b>✅ Benefit</b><span>'+esc(dbproEnglishGuideText(step.benefit,'benefit'))+'</span></div><div class="dbpro-guide-info-block dbpro-guide-when"><b>💡 When to use</b><span>'+esc(dbproEnglishGuideText(step.when,'when'))+'</span></div>';explain.classList.add('is-visible')}
function positionCard(){if(!usable(target))return;const r=target.getBoundingClientRect();const noticeBottom=notice.getBoundingClientRect().bottom+10;const barTop=bar.getBoundingClientRect().top-10;const top=r.top+r.height/2>innerHeight*.56;explain.classList.toggle('is-top',top);explain.classList.toggle('is-bottom',!top);explain.style.setProperty('top',top?Math.max(8,noticeBottom)+'px':'auto','important');explain.style.setProperty('bottom',top?'auto':Math.max(82,innerHeight-barTop+10)+'px','important')}
function safeScroll(){if(!usable(target))return;const nr=notice.getBoundingClientRect(),er=explain.getBoundingClientRect(),tr=target.getBoundingClientRect();let delta=0;if(explain.classList.contains('is-top')){const min=er.bottom+18;if(tr.top<min)delta=tr.top-min}else{const max=er.top-18;if(tr.bottom>max)delta=tr.bottom-max}if(delta)window.scrollBy({top:delta,behavior:'smooth'})}
function resolve(step){if(step.open){const d=$(step.open);if(d&&d.tagName==='DETAILS')d.open=true}return $(step.sel)}
function go(i){if(!active)return;index=i;token++;const t=token,step=steps[i];target=resolve(step);if(!usable(target)){setTimeout(()=>{if(t===token)go(i)},100);return}updateCard(step);positionCard();place();const r=target.getBoundingClientRect();const desired=innerHeight*.43;window.scrollBy({top:r.top+r.height/2-desired,behavior:'smooth'});setTimeout(()=>{if(t!==token||!active)return;target=resolve(step)||target;positionCard();safeScroll();setTimeout(()=>{if(t!==token)return;positionCard();place()},360)},420);$('[data-prev]',bar).disabled=i===0;$('span',bar).textContent=(i+1)+'/'+steps.length}
function start(){if(active)return;active=true;paused=false;index=0;token++;ensureUI();go(0)}
function stop(){active=false;token++;cancelAnimationFrame(raf);[blocker,notice,spot,explain,bar].forEach(el=>{if(mounted(el))el.remove()});blocker=notice=spot=explain=bar=null;target=null;document.documentElement.style.overflow='';document.body.style.overflow='';cleanupLegacy()}
function openWelcome(){
 const old=$('.dbpro-p69-welcome');if(old)old.remove();
 const layer=document.createElement('div');layer.className='dbpro-v1034-layer dbpro-p69-welcome';layer.innerHTML='<section class="dbpro-v1034-sheet welcome"><header><div><small>QUICK GUIDE</small><h2>Deck Profit Calculator</h2></div><button class="dbpro-v1034-close">×</button></header><main class="dbpro-v1034-welcome"><div class="dbpro-v1034-icon">🎓</div><h3>Learn this screen step by step</h3><p>We will highlight each function in the correct order, exactly where it is used.</p><div class="dbpro-v1034-meta"><span>📚 '+steps.length+' steps</span><span>⏱️ ≈ '+Math.max(5,Math.ceil(steps.length*0.2))+' min</span></div><button class="dbpro-v1034-primary" data-start>Start training</button></main></section>';document.body.appendChild(layer);document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';$('.dbpro-v1034-close',layer).onclick=()=>{layer.remove();document.documentElement.style.overflow='';document.body.style.overflow=''};$('[data-start]',layer).onclick=()=>{layer.remove();document.documentElement.style.overflow='';document.body.style.overflow='';start()}
}
function ownProfitHelpButton(){
 const page=$('#deckprofitPage');if(!page)return;
 const btn=$('.dbpro-v1034-help-btn',page);if(!btn)return;
 btn.onclick=function(e){e.preventDefault();e.stopPropagation();openWelcome()};
}
let guardTimer=0;
new MutationObserver(()=>{
 clearTimeout(guardTimer);
 guardTimer=setTimeout(()=>{
  ownProfitHelpButton();
  if(active)enforceSingleOutline();
 },30);
}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ownProfitHelpButton,{once:true});else ownProfitHelpButton();
setTimeout(ownProfitHelpButton,250);setTimeout(ownProfitHelpButton,900);
window.DBPRO_PROFIT_TOUR_P69={start,stop,openWelcome};
})();