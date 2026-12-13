/* DB Pro P84.27.66 — one code, five apps. (P84.27.66: in the Google Play apps the full DB Pro is sold too, through Google Play)
   P84.27.64 — one code, five apps. (P84.27.64: buying goes through Google Play Billing when the Play app offers it)
   ?app=stairs | deck | estimate | crew opens the app as DB Stairs, DB Deck Designer, DB Estimate & Invoice
   or DB Crew Hours (kept on this phone); ?app=full goes back to the full DB Pro.
   In a separate app: its own name, its function first, the other functions shown with a lock that opens the
   "Get the full DB Pro" offer. An account that paid for the full DB Pro sees everything unlocked.
   An account that paid for this app passes the trial gate after its trial (15 days in a separate app, 30 in DB Pro). */
(function(){
'use strict';
var KEY='dbp27EditionV1';
function lang(){try{var l=String((window.__dbproLangChoice&&window.__dbproLangChoice())||localStorage.getItem('dbproLangChoice')||'en').toLowerCase();return l.indexOf('pt')===0?'pt':l.indexOf('es')===0?'es':'en'}catch(e){return 'en'}}
function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var BASE=['home','more','profile','companies','tutorials','feedback','about','legal','tour','tools'];
var EDS={
 stairs:{name:'DB Stairs',main:'stairs',color:'#2563EB',price:'$3.99',year:'$29',links:{m:'https://buy.stripe.com/00w14m78F3qS1uj1Ol97G03',y:'https://buy.stripe.com/4gM5kCcsZ3qS7SH9gN97G04'},allow:BASE.concat(['stairs']),tools:['stairs','quickStairs'],own:false,
  pitch:function(){return T('Stair calculator: risers, stringer cut, landing with a turn, drawing and cut list.','Calculadora de escada: espelhos, corte da longarina, patamar com curva, desenho e lista de cortes.','Calculadora de escaleras: contrahuellas, corte de zanca, descanso con giro, dibujo y lista de cortes.')},
  open:function(){return T('Open the stair calculator','Abrir a calculadora de escada','Abrir la calculadora de escaleras')}},
 deck:{name:'DB Deck Designer',main:'drawing',color:'#0F766E',price:'$9.99',year:'$79',links:{m:'https://buy.stripe.com/8x200i64B4uW1uj78F97G05',y:'https://buy.stripe.com/00w28q2Sp4uW3Cr8cJ97G06'},allow:BASE.concat(['drawing','projects','materials']),tools:['deckArea','boards','joists','railing','materialPlanner','concrete','linear','measureCalc'],own:true,
  pitch:function(){return T('Draw the deck, framing by code, construction sheets and a realistic 3D with the client’s house.','Desenhe o deck, estrutura pelo código, plantas para construir e 3D realista com a casa do cliente.','Dibuja el deck, estructura según el código, planos para construir y 3D realista con la casa del cliente.')},
  open:function(){return T('Draw a deck','Desenhar um deck','Dibujar un deck')}},
 estimate:{name:'DB Estimate & Invoice',main:'estimate',color:'#B45F00',price:'$7.99',year:'$59',links:{m:'https://buy.stripe.com/8x2cN478F0eG8WL50x97G07',y:'https://buy.stripe.com/9B6aEWgJf8Lcgpd9gN97G08'},allow:BASE.concat(['estimate','invoice','payments','deckprofit','actualprofit','projects']),tools:['profit','measureCalc','linear','deckArea'],own:false,
  pitch:function(){return T('Estimates, invoices as PDF, payments and the profit of each job.','Orçamentos, faturas em PDF, pagamentos e o lucro de cada obra.','Presupuestos, facturas en PDF, pagos y la ganancia de cada obra.')},
  open:function(){return T('New estimate','Novo orçamento','Nuevo presupuesto')}},
 crew:{name:'DB Crew Hours',main:'team',color:'#7C3AED',price:'$7.99',year:'$59',links:{m:'https://buy.stripe.com/8x26oG2Sp8Lc2yn78F97G09',y:'https://buy.stripe.com/28EdR8dx38LcgpdcsZ97G0a'},allow:BASE.concat(['team']),tools:[],own:false,
  pitch:function(){return T('Your crew and other crews: hours, absences, weekly totals and DB Crew for your leaders.','Sua equipe e outras equipes: horas, faltas, totais da semana e o DB Crew para os líderes.','Tu equipo y otros equipos: horas, faltas, totales de la semana y DB Crew para tus líderes.')},
  open:function(){return T('Open team hours','Abrir horas da equipe','Abrir horas del equipo')}}
};
/* choose the app from the address, keep it on this phone */
(function(){try{var q=new URLSearchParams(location.search).get('app');if(q){q=q.toLowerCase();if(EDS[q])localStorage.setItem(KEY,q);else if(q==='full'||q==='pro')localStorage.removeItem(KEY)}}catch(e){}})();
var ed=null;try{ed=localStorage.getItem(KEY)}catch(e){}
var E=ed&&EDS[ed]?EDS[ed]:null;
var access={full:false,products:[],checked:false};
window.DBPRO_EDITION={id:E?ed:'full',info:E,access:access,unlocked:function(){return !E||access.full},isAllowed:allowed,offer:offer,buy:function(p){return buy(p)},refresh:function(){check()},repaint:function(){try{paint();gateOffer()}catch(e){}}};
if(E){var early=function(){var tt=$('trialTitle');if(tt){tt.textContent=E.name;lockTitle()}trial15()};early();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',early)}
if(!E)return;
document.documentElement.setAttribute('data-dbp-edition',ed);
document.documentElement.style.setProperty('--dbp-ed-color',E.color);
function allowed(k){return !E||access.full||E.allow.indexOf(k)>=0}
function toolAllowed(t){return !E||access.full||E.tools.indexOf(t)>=0}

/* ---------- styles ---------- */
var css=document.createElement('style');css.textContent=[
 '.dbp-ed-lock{position:relative;opacity:.62}','.dbp-ed-lock::after{content:"";position:absolute;top:10px;right:10px;width:22px;height:22px;border-radius:7px;background:#16243A url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27white%27 stroke-width=%272%27 stroke-linecap=%27round%27%3E%3Crect x=%275%27 y=%2711%27 width=%2714%27 height=%2710%27 rx=%272%27/%3E%3Cpath d=%27M8 11V7a4 4 0 0 1 8 0v4%27/%3E%3C/svg%3E") center/14px no-repeat}',
 '#dbp27Bar .dbp-ed-lock::after{top:2px;right:calc(50% - 22px);width:16px;height:16px;background-size:10px;border-radius:5px}',
 '#dbpEdHero{display:block;width:100%;text-align:left;border:0;border-radius:18px;padding:18px;margin:0 0 14px;background:var(--dbp-ed-color);color:#fff;font:inherit;cursor:pointer;box-shadow:0 6px 18px rgba(15,23,42,.18)}',
 '#dbpEdHero small{display:block;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.85}','#dbpEdHero b{display:block;font-size:22px;margin:4px 0 6px}','#dbpEdHero span{display:block;font-size:14.5px;line-height:1.4;opacity:.95}','#dbpEdHero i{display:inline-block;margin-top:12px;background:#fff;color:#16243A;font-style:normal;font-weight:700;border-radius:12px;padding:10px 16px}',
 '#dbpEdBuy{display:block;width:100%;margin:-4px 0 14px;min-height:46px;border-radius:12px;border:1px solid var(--dbp-ed-color);background:#fff;color:var(--dbp-ed-color);font:700 15px Inter,system-ui,sans-serif;cursor:pointer}','#dbpEdFull{display:flex;gap:12px;align-items:center;width:100%;text-align:left;border:1px solid #E07800;background:#FFF4E5;border-radius:16px;padding:14px;margin:14px 0;font:inherit;color:#152238;cursor:pointer}',
 '#dbpEdFull b{display:block;font-size:16px}','#dbpEdFull small{display:block;font-size:13.5px;color:#7C3E00;margin-top:2px}','#dbpEdFull em{flex:none;font-style:normal;font-weight:800;color:#B45F00}',
 '#dbpEdSheet{position:fixed;inset:0;z-index:2147483260;background:rgba(15,23,42,.55);display:flex;align-items:flex-end;justify-content:center;font-family:Inter,system-ui,sans-serif}',
 '#dbpEdSheet .sh{background:#fff;color:#152238;width:100%;max-width:520px;border-radius:20px 20px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom,0px));max-height:90vh;overflow:auto}',
 '#dbpEdSheet .k{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#B45F00}','#dbpEdSheet h2{margin:4px 0 8px;font-size:22px}','#dbpEdSheet p{margin:0 0 12px;color:#334155;font-size:15px}',
 '#dbpEdSheet ul{margin:0 0 14px;padding:0;list-style:none}','#dbpEdSheet li{padding:8px 0 8px 28px;position:relative;font-size:15px;border-top:1px solid #E2E8F0}','#dbpEdSheet li:first-child{border-top:0}','#dbpEdSheet li::before{content:"✓";position:absolute;left:4px;color:#15803D;font-weight:800}',
 '#dbpEdSheet .ap,#trialGate .dbp-ed-ap .ap{border:1px solid #CBD5E1;border-radius:14px;padding:12px;margin:0 0 14px}','.dbp-ed-ap .apk,#dbpEdSheet .apk{font-weight:800;font-size:14px;margin:0 0 8px;color:#152238}','.dbp-ed-ap .apk{color:inherit!important;opacity:.9}','.dbp-ed-ap>div:last-child{color:inherit!important;opacity:.75}','#dbpEdSheet .apr,.dbp-ed-ap .apr{display:grid;grid-template-columns:1fr 1fr;gap:8px}','#dbpEdSheet .apb,.dbp-ed-ap .apb{margin:0!important;min-height:58px!important;border:1px solid var(--dbp-ed-color)!important;background:#fff!important;color:#152238!important;border-radius:12px;display:flex!important;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;font:inherit}','#dbpEdSheet .apb b,.dbp-ed-ap .apb b{font-size:19px;color:var(--dbp-ed-color)}','#dbpEdSheet .apb span,.dbp-ed-ap .apb span{font-size:12.5px;color:#64748B;font-weight:600}','#dbpEdSheet .pr{display:flex;align-items:baseline;gap:8px;margin:0 0 6px}','#dbpEdSheet .fp,.dbp-ed-ap .fp{border:1px solid #E07800;background:#FFF4E5;border-radius:14px;padding:12px;margin:0 0 10px}','#dbpEdSheet .fp .apb,.dbp-ed-ap .fp .apb{border-color:#E07800!important}','#dbpEdSheet .fp .apb b,.dbp-ed-ap .fp .apb b{color:#B45F00}','#dbpEdSheet .gp,.dbp-ed-ap .gp{font-size:13px;color:#64748B;margin:0 0 6px}','#dbpEdSheet .pr b{font-size:26px}','#dbpEdSheet .pr span{color:#64748B;font-size:14px}',
 '#dbpEdSheet button{display:block;width:100%;min-height:50px;border-radius:12px;font:700 16px Inter,system-ui,sans-serif;margin-top:10px;cursor:pointer}','#dbpEdSheet .ok{background:#E07800;border:0;color:#fff}','#dbpEdSheet .sk{background:#fff;border:1px solid #CBD5E1;color:#152238}'
].join('');(document.head||document.documentElement).appendChild(css);

/* ---------- the offer of the full DB Pro ---------- */
var NAMES={estimate:['Estimates','Orçamentos','Presupuestos'],invoice:['Invoices','Faturas','Facturas'],drawing:['Deck drawing and 3D','Desenho do deck e 3D','Dibujo del deck y 3D'],stairs:['Stairs','Escadas','Escaleras'],team:['Team hours and DB Crew','Horas da equipe e DB Crew','Horas del equipo y DB Crew'],projects:['Projects','Projetos','Proyectos'],payments:['Payments','Pagamentos','Pagos'],materials:['Materials','Materiais','Materiales'],deckprofit:['Labor price and profit','Preço da mão de obra e lucro','Precio de mano de obra y ganancia'],actualprofit:['Actual profit','Lucro real','Ganancia real'],tools:['Calculators','Calculadoras','Calculadoras']};
function nm(k){var n=NAMES[k];return n?T(n[0],n[1],n[2]):''}
function PF(){var f=window.DBPRO_PLAY_FULL;return f&&typeof f.buy==='function'&&!access.full?f:null}
function gpNote(){return '<p class="gp">'+esc(T('Billed by Google Play. Renews automatically; cancel anytime in Google Play.','Cobrado pelo Google Play. Renova automaticamente; cancele quando quiser no Google Play.','Cobrado por Google Play. Se renueva automáticamente; cancela cuando quieras en Google Play.'))+'</p>'}
function fullBlock(){var f=PF();if(!f)return '';return '<div class="fp"><div class="apk">'+esc(T('Full DB Pro','DB Pro completo','DB Pro completo'))+'</div><div class="apr"><button type="button" class="apb" data-e="fullM"><b>'+esc(f.price)+'</b><span>'+esc(T('per month','por mês','al mes'))+'</span></button><button type="button" class="apb" data-e="fullY"><b>'+esc(f.year)+'</b><span>'+esc(T('per year','por ano','al año'))+'</span></button></div></div>'}
function offer(k){
 var old=$('dbpEdSheet');if(old)old.remove();
 var what=nm(k),o=document.createElement('div');o.id='dbpEdSheet';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 var list=[T('Deck drawing, framing by code and realistic 3D','Desenho do deck, estrutura pelo código e 3D realista','Dibujo del deck, estructura según el código y 3D realista'),
  T('Stairs with landing, drawing and cut list','Escadas com patamar, desenho e lista de cortes','Escaleras con descanso, dibujo y lista de cortes'),
  T('Estimates, invoices and payments','Orçamentos, faturas e pagamentos','Presupuestos, facturas y pagos'),
  T('Team hours and DB Crew for your leaders','Horas da equipe e DB Crew para os líderes','Horas del equipo y DB Crew para tus líderes'),
  T('Everything connected: the drawing becomes the estimate, the estimate becomes the invoice','Tudo ligado: o desenho vira orçamento e o orçamento vira fatura','Todo conectado: el dibujo se vuelve presupuesto y el presupuesto, factura')];
 var self=k==='__self';
 o.innerHTML='<div class="sh"><div class="k">'+esc(self?E.name:'DB Pro')+'</div><h2>'+esc(self?T('Keep using '+E.name,'Continue usando o '+E.name,'Sigue usando '+E.name):what?T(what+' is in the full DB Pro',what+' está no DB Pro completo',what+' está en DB Pro completo'):T('Get the full DB Pro','Tenha o DB Pro completo','Obtén DB Pro completo'))+'</h2>'+(self?'<p>'+esc(T('Pay for this app only, or get everything with the full DB Pro.','Pague só este app, ou tenha tudo com o DB Pro completo.','Paga solo esta app, o ten todo con DB Pro completo.'))+'</p>'+appBlock()+'<div class="k" style="margin:4px 0 8px">'+esc(T('Or the full DB Pro','Ou o DB Pro completo','O DB Pro completo'))+'</div>':'')+'<p>'+esc(T('Same account, nothing to set up again. Everything you did in '+E.name+' stays.','A mesma conta, sem configurar nada de novo. Tudo o que você fez no '+E.name+' continua.','La misma cuenta, sin configurar nada otra vez. Todo lo que hiciste en '+E.name+' se queda.'))+'</p><ul>'+list.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul><div class="pr"><b>$14.99</b><span>'+esc(T('per month · or $99 per year','por mês · ou $99 por ano','al mes · o $99 al año'))+'</span></div><button type="button" class="ok" data-e="plans">'+esc(T('See the plans','Ver os planos','Ver los planes'))+'</button>'+(PF()?fullBlock()+gpNote():'')+'<button type="button" class="sk" data-e="close">'+esc(T('Not now','Agora não','Ahora no'))+'</button></div>';
 /* P84.27.64: in the Google Play app only this app is sold, so the sheet shows only this app */
 if(self&&window.DBPRO_PLAY_BUY&&!owns())o.innerHTML='<div class="sh"><div class="k">'+esc(E.name)+'</div><h2>'+esc(T('Keep using '+E.name,'Continue usando o '+E.name,'Sigue usando '+E.name))+'</h2><p>'+esc(E.pitch())+'</p>'+appBlock()+(PF()?'<div class="k" style="margin:4px 0 8px">'+esc(T('Or everything in one app','Ou tudo num app só','O todo en una sola app'))+'</div>'+fullBlock():'')+gpNote()+'<button type="button" class="sk" data-e="close">'+esc(T('Not now','Agora não','Ahora no'))+'</button></div>';
 o.addEventListener('click',function(ev){var b=ev.target.closest('[data-e]');if(!b&&ev.target!==o)return;o.remove();var a=b&&b.getAttribute('data-e');if(a==='plans'){try{window.dbproOpenEarlyPlans&&window.dbproOpenEarlyPlans()}catch(e){}}else if(a==='buyM')buy('m');else if(a==='buyY')buy('y');else if(a==='fullM'||a==='fullY'){var f=PF();if(f)f.buy(a==='fullY'?'y':'m')}});
 document.body.appendChild(o);
}

/* ---------- buying this app (Stripe payment link tied to the account) ---------- */
var poll=null;
function buy(period){
 if(typeof window.DBPRO_PLAY_BUY==='function')return window.DBPRO_PLAY_BUY(period);
 var url=E.links&&E.links[period];if(!url)return;
 var c=sbc(),go=function(u){try{window.open(u,'_blank','noopener,noreferrer')}catch(e){location.href=u}};
 if(!c||!c.auth){alert(T('Sign in first.','Entre na sua conta primeiro.','Inicia sesión primero.'));return}
 c.auth.getUser().then(function(r){var user=r&&r.data&&r.data.user;
  if(!user||!user.id){alert(T('Sign in first.','Entre na sua conta primeiro.','Inicia sesión primero.'));return}
  var t=new URL(url);t.searchParams.set('client_reference_id',user.id);if(user.email)t.searchParams.set('prefilled_email',user.email);t.searchParams.set('locale','auto');go(t.toString());
  /* check for the payment every 5 s for 3 minutes, and when the person comes back */
  var n=0;if(poll)clearInterval(poll);poll=setInterval(function(){check();if(++n>36||access.products.indexOf(ed)>=0||access.full){clearInterval(poll);poll=null}},5000);
 },function(){});
}
function owns(){return access.full||access.products.indexOf(ed)>=0}
function appBlock(){
 if(owns()||!E.links)return '';
 return '<div class="ap"><div class="apk">'+esc(T('Only '+E.name,'Só o '+E.name,'Solo '+E.name))+'</div><div class="apr"><button type="button" class="apb" data-e="buyM"><b>'+esc(E.price)+'</b><span>'+esc(T('per month','por mês','al mes'))+'</span></button><button type="button" class="apb" data-e="buyY"><b>'+esc(E.year)+'</b><span>'+esc(T('per year','por ano','al año'))+'</span></button></div></div>';
}

/* ---------- navigation: locked parts open the offer ---------- */
(function hookNav(){var N=window.DBPRO_SIMPLE_NAV;if(!N||!N.go){setTimeout(hookNav,100);return}if(N.__ed)return;var go=N.go;N.go=function(k){if(!allowed(k)){offer(k);return}return go.apply(this,arguments)};N.__ed=1})();
document.addEventListener('click',function(ev){
 var t=ev.target.closest&&ev.target.closest('#dbp27Home [data-go],#dbp27Bar [data-go],#dbp27Sheet [data-go],#dbp27Learn [data-l=part],#dbp27ToolsHome [data-tool],#dbp27OwnTools [data-own],.dbp-ed-lock');if(!t)return;
 var k=t.getAttribute('data-go'),tool=t.getAttribute('data-tool'),own=t.getAttribute('data-own');
 var blocked=(k&&!allowed(k))||(tool&&!toolAllowed(tool))||(own&&!(access.full||E.own));
 if(!blocked)return;ev.preventDefault();ev.stopPropagation();ev.stopImmediatePropagation();offer(k||'tools');
},true);

/* ---------- paint: name, first card, locks, offer card ---------- */
function trial15(){var g=$('trialGate');if(!g)return;var re=/\b30(?=(\s|-|&nbsp;)?(day|days|dias|días|-day)\b)/g,w=document.createTreeWalker(g,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode())){if(/\b30[\s-]*(day|days|dias|días)/i.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/\b30([\s-]*)(day|days|dias|días)/gi,'15$1$2')}
 if(!g.__ed15){g.__ed15=1;try{new MutationObserver(function(){trial15()}).observe(g,{childList:true,characterData:true,subtree:true})}catch(e){}}}
function lockTitle(){var tt=$('trialTitle');if(!tt||tt.__edLock)return;tt.__edLock=1;try{new MutationObserver(function(){var E=window.DBPRO_EDITION&&window.DBPRO_EDITION.info;if(E&&tt.textContent!==E.name)tt.textContent=E.name}).observe(tt,{childList:true,characterData:true,subtree:true})}catch(e){}}
function paint(){
 document.querySelectorAll('header b, .topbar b, #dbp27Top b').forEach(function(b){if(b.childNodes.length===1&&/^DB Pro$/.test(b.textContent.trim())&&b.getBoundingClientRect().top<90)b.textContent=E.name});
 document.title=E.name;
 var tt=$('trialTitle');if(tt&&tt.textContent.trim()!==E.name&&/Deck Builder Pro|DB Pro/.test(tt.textContent))tt.textContent=E.name;lockTitle();
 var home=$('dbp27Home');
 if(home){
  var hero=$('dbpEdHero'),pf=PF(),sig=lang()+'|'+access.full+'|'+(pf?pf.price:'');
  if(!hero){hero=document.createElement('button');hero.type='button';hero.id='dbpEdHero';hero.setAttribute('data-go',E.main);var hello=home.querySelector('.dbp27-hello');if(hello&&hello.nextSibling)home.insertBefore(hero,hello.nextSibling);else home.insertBefore(hero,home.firstChild)}
  if(hero.getAttribute('data-sig')!==sig){hero.setAttribute('data-sig',sig);hero.innerHTML='<small>'+esc(E.name)+'</small><b>'+esc(E.open())+'</b><span>'+esc(E.pitch())+'</span><i>'+esc(T('Start','Começar','Empezar'))+'</i>'}
  var bt=$('dbpEdBuy');
  if(owns()||!access.checked){if(bt)bt.remove()}
  else{if(!bt){bt=document.createElement('button');bt.type='button';bt.id='dbpEdBuy';bt.addEventListener('click',function(){offer('__self')});hero.parentNode.insertBefore(bt,hero.nextSibling)}
   if(bt.getAttribute('data-sig')!==sig){bt.setAttribute('data-sig',sig);bt.innerHTML=esc(T('Subscribe to '+E.name+' · '+E.price+'/month','Assinar o '+E.name+' · '+E.price+'/mês','Suscribirse a '+E.name+' · '+E.price+'/mes'))}}
  var full=$('dbpEdFull');
  if(access.full){if(full)full.remove()}
  else{if(!full){full=document.createElement('button');full.type='button';full.id='dbpEdFull';full.addEventListener('click',function(){offer('')});home.appendChild(full)}
   if(full.getAttribute('data-sig')!==sig){full.setAttribute('data-sig',sig);full.innerHTML='<span style="flex:1"><b>'+esc(T('Get the full DB Pro','Tenha o DB Pro completo','Obtén DB Pro completo'))+'</b><small>'+esc(T('Drawing, 3D, stairs, estimates, invoices and team hours in one app.','Desenho, 3D, escadas, orçamentos, faturas e horas da equipe num app só.','Dibujo, 3D, escaleras, presupuestos, facturas y horas del equipo en una sola app.'))+'</small></span><em>'+esc(pf?pf.price:'$14.99')+'</em>'}}
 }
 document.querySelectorAll('#dbp27Home [data-go],#dbp27Bar [data-go],#dbp27Sheet [data-go]').forEach(function(b){if(b.id==='dbpEdHero')return;var k=b.getAttribute('data-go');b.classList.toggle('dbp-ed-lock',!allowed(k))});
 document.querySelectorAll('#dbp27ToolsHome [data-tool]').forEach(function(b){b.classList.toggle('dbp-ed-lock',!toolAllowed(b.getAttribute('data-tool')))});
 document.querySelectorAll('#dbp27OwnTools [data-own]').forEach(function(b){b.classList.toggle('dbp-ed-lock',!(access.full||E.own))});
}

/* ---------- what this account bought ---------- */
function sbc(){return window.DBP_SUPABASE_CLIENT||null}
function check(){
 var c=sbc();if(!c||!c.rpc)return;
 c.rpc('dbpro_my_access').then(function(r){if(!r||r.error||!r.data)return;var d=r.data;if(typeof d==='string'){try{d=JSON.parse(d)}catch(e){return}}
  access.full=!!d.full_paid;access.products=Array.isArray(d.products)?d.products:[];access.checked=true;
  liftGate();paint();
 },function(){});
}
/* paid for this app: the trial gate does not block it */
function gateOffer(){
 var g=$('trialGate');if(!g||!g.getBoundingClientRect().height)return;
 var anchor=$('payMonthlyBtn');if(!anchor||!anchor.getBoundingClientRect().height){anchor=window.DBPRO_PLAY_BUY?$('dbpStoreNote'):null;if(anchor)anchor=anchor.nextSibling||anchor}if(!anchor)return;
 var box=g.querySelector('.dbp-ed-ap');if(owns()){if(box)box.remove();return}
 var gf=PF(),sig=lang()+'|'+(gf?gf.price:'');if(box&&box.getAttribute('data-sig')===sig)return;if(box)box.remove();
 box=document.createElement('div');box.className='dbp-ed-ap';box.setAttribute('data-sig',sig);box.innerHTML=appBlock()+(window.DBPRO_PLAY_BUY?(gf?fullBlock()+gpNote():''):'<div style="font:700 13px Inter,system-ui,sans-serif;color:#64748B;margin:0 0 8px">'+esc(T('Or everything with the full DB Pro:','Ou tudo com o DB Pro completo:','O todo con DB Pro completo:'))+'</div>');
 box.addEventListener('click',function(ev){var b=ev.target.closest('[data-e]');if(!b)return;ev.preventDefault();var a=b.getAttribute('data-e');if(a==='fullM'||a==='fullY'){var f=PF();if(f)f.buy(a==='fullY'?'y':'m');return}buy(a==='buyY'?'y':'m')});
 anchor.parentNode.insertBefore(box,anchor);
}
function liftGate(){
 if(access.full||access.products.indexOf(ed)<0)return;
 /* the access gate shows the "trial expired" screen only for state "expired": this account paid for this app */
 if(window.__DBPRO_ACCESS_STATE__==='expired'){window.__DBPRO_ACCESS_STATE__='paid';document.documentElement.setAttribute('data-dbp-ed-paid','1')}
}
var tm=null;
new MutationObserver(function(){if(tm)return;tm=setTimeout(function(){tm=null;try{paint();liftGate();gateOffer()}catch(e){}},150)}).observe(document.documentElement,{childList:true,subtree:true});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',paint);else paint();
setTimeout(check,2500);setInterval(function(){if(!document.hidden)check()},90000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)check()});
})();
