/* DB Pro P84.27.47 — how a user learns the app.
   1) Tutorials screen becomes "How to use DB Pro": every part of the app with a "Show me" button
      that opens the screen and starts its guided tour, the DB Crew explanation and what's new.
   2) What's new: shown once to people who already used the app, after an update.
   3) Tour layers stay above the realistic 3D view. */
(function(){
'use strict';
var NEWS_KEY='dbp27NewsV1',NEWS_VER='47';
function $(id){return document.getElementById(id)}
function lang(){try{var l=String((window.__dbproLangChoice&&window.__dbproLangChoice())||localStorage.getItem('dbproLangChoice')||'en').toLowerCase();return l.indexOf('pt')===0?'pt':l.indexOf('es')===0?'es':'en'}catch(e){return 'en'}}
function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function vis(el){if(!el)return false;var r=el.getBoundingClientRect();if(r.width<=0||r.height<=0)return false;var c=getComputedStyle(el);return c.visibility!=='hidden'&&c.display!=='none'}
function edOk(k){try{var E=window.DBPRO_EDITION;return !E||E.isAllowed(k)}catch(e){return true}}
function isEd(){try{if(window.DBPRO_EDITION)return !!window.DBPRO_EDITION.info;var q=new URLSearchParams(location.search).get('app');if(q)return /^(stairs|deck|estimate|crew)$/i.test(q);return /^(stairs|deck|estimate|crew)$/.test(localStorage.getItem('dbp27EditionV1')||'')}catch(e){return false}}
function go(k){try{window.DBPRO_SIMPLE_NAV.go(k)}catch(e){}}
function svg(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'}
var IC={
 estimate:svg('<path d="M6.5 3h8L19 7.5V19.5A1.5 1.5 0 0 1 17.5 21h-11A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>'),
 drawing:svg('<path d="M4 20l1.2-4.6L16.6 4a1.8 1.8 0 0 1 2.6 0l.8.8a1.8 1.8 0 0 1 0 2.6L8.6 18.8z"/><path d="m14.5 6 3.5 3.5"/>'),
 cube:svg('<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>'),
 stairs:svg('<path d="M3.5 20h4.5v-4.5h4.5V11H17V6.5h3.5"/><path d="M3.5 20h17"/>'),
 invoice:svg('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
 team:svg('<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.4-3.2 2.8-5 6-5s5.6 1.8 6 5"/><path d="M15.5 5.6a3.2 3.2 0 0 1 0 5.8"/><path d="M17.5 14.8c2 .6 3.2 2.2 3.5 4.7"/>'),
 phone:svg('<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/>'),
 folder:svg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
 money:svg('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>'),
 box:svg('<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'),
 calc:svg('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h4"/>'),
 profit:svg('<path d="M4 19h16"/><path d="m5 15 4-4 3 3 6-7"/><path d="M15 7h3v3"/>'),
 star:svg('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
 play:svg('<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z"/>')
};
/* [icon, nav key, tour key, title, text] */
function parts(){return [
 ['estimate','estimate','estimatePage',T('New estimate','Novo orçamento','Nuevo presupuesto'),T('Price a deck in a few steps and send the PDF to the client.','Calcule o preço do deck em poucos passos e mande o PDF ao cliente.','Calcula el precio del deck en pocos pasos y envía el PDF al cliente.')],
 ['drawing','drawing','drawingPage',T('Deck drawing','Desenho do deck','Dibujo del deck'),T('Draw with your finger. Beams, posts and footings by code, inspection list and construction sheets.','Desenhe com o dedo. Vigas, postes e sapatas pelo código, lista de inspeção e plantas para construir.','Dibuja con el dedo. Vigas, postes y zapatas según el código, lista de inspección y planos para construir.')],
 ['cube','drawing','',T('Realistic 3D for the client','3D realista para o cliente','3D realista para el cliente'),T('In the drawing, tap 3D and then "Realistic". Make the house look like the client’s and save a picture.','No desenho, toque em 3D e depois em "Realista". Deixe a casa parecida com a do cliente e salve uma foto.','En el dibujo, toca 3D y luego "Realista". Haz que la casa se parezca a la del cliente y guarda una foto.')],
 ['stairs','stairs','tool:stairs',T('Stairs','Escadas','Escaleras'),T('Risers, stringer cut, landing in the middle, drawing and cut list.','Espelhos, corte da longarina, patamar no meio, desenho e lista de cortes.','Contrahuellas, corte de zanca, descanso en el medio, dibujo y lista de cortes.')],
 ['invoice','invoice','invoicePage',T('Invoice','Fatura','Factura'),T('Turn the job into an invoice with deposit and due date.','Transforme a obra em fatura com sinal e vencimento.','Convierte la obra en factura con anticipo y vencimiento.')],
 ['team','team','crewtimePage',T('Team hours','Horas da equipe','Horas del equipo'),T('My crew, other crews and reports by week, fortnight or month.','Minha equipe, outras equipes e relatórios por semana, quinzena ou mês.','Mi equipo, otros equipos e informes por semana, quincena o mes.')],
 ['folder','projects','projectsPage',T('Projects','Projetos','Proyectos'),T('Every job saved, with its estimate, drawing, invoice and payments.','Todas as obras salvas, com orçamento, desenho, fatura e pagamentos.','Todas las obras guardadas, con presupuesto, dibujo, factura y pagos.')],
 ['money','payments','paymentsPage',T('Payments','Pagamentos','Pagos'),T('What each client paid and what is still open.','O que cada cliente pagou e o que ainda falta.','Lo que pagó cada cliente y lo que falta.')],
 ['box','materials','materialAgendaPage',T('Materials','Materiais','Materiales'),T('Shopping list and deliveries for each job.','Lista de compras e entregas de cada obra.','Lista de compras y entregas de cada obra.')],
 ['calc','tools','tools',T('Calculators','Calculadoras','Calculadoras'),T('Area, boards, joists, concrete and railing. Every measure takes fractions down to 1/16.','Área, tábuas, joists, concreto e guarda-corpo. Toda medida aceita fração até 1/16.','Área, tablas, viguetas, concreto y baranda. Toda medida acepta fracciones hasta 1/16.')],
 ['profit','deckprofit','deckprofitPage',T('Labor price and profit','Preço da mão de obra e lucro','Precio de mano de obra y ganancia'),T('What to charge, what the crew costs and what is left for you.','Quanto cobrar, quanto custa a equipe e quanto sobra para você.','Cuánto cobrar, cuánto cuesta el equipo y cuánto te queda.')]
]}
function news(){return [
 ['cube',T('Realistic 3D','3D realista','3D realista'),T('Show the finished deck with a house like the client’s: siding, brick, colors, door and windows.','Mostre o deck pronto com uma casa parecida com a do cliente: revestimento, tijolo, cores, porta e janelas.','Muestra el deck terminado con una casa como la del cliente: revestimiento, ladrillo, colores, puerta y ventanas.')],
 ['phone',T('DB Crew for your leaders','DB Crew para os seus líderes','DB Crew para tus líderes'),T('The leader logs the day on his phone, with absences and photos. You approve in Other crews.','O líder marca o dia no celular, com faltas e fotos. Você aprova em Outras equipes.','El líder marca el día en su teléfono, con faltas y fotos. Tú apruebas en Otros equipos.')],
 ['drawing',T('Built by code','Feito pelo código','Hecho según el código'),T('Ledger bolts, hangers, hurricane ties, footings and posts, with an inspection list and construction sheets.','Parafusos do ledger, hangers, hurricane ties, sapatas e postes, com lista de inspeção e plantas para construir.','Pernos del ledger, colgadores, conectores anti-huracán, zapatas y postes, con lista de inspección y planos.')],
 ['calc',T('Fractions everywhere','Frações em tudo','Fracciones en todo'),T('Every feet and inch field shows 1/16 to 15/16 to tap.','Todo campo de pés e polegadas mostra de 1/16 a 15/16 para tocar.','Todo campo de pies y pulgadas muestra de 1/16 a 15/16 para tocar.')]
]}

/* ---------- styles ---------- */
function css(){if($('dbp27LearnCss'))return;var s=document.createElement('style');s.id='dbp27LearnCss';s.textContent=[
 '#dbp27TourShade{z-index:2147483300!important}#dbp27TourHole{z-index:2147483301!important}#dbp27TourCard{z-index:2147483302!important}',
 '#tutorialsPage.dbp27-learn>*:not(#dbp27Learn){display:none!important}',
 '#dbp27Learn{font-family:Inter,system-ui,sans-serif;color:#152238;padding-bottom:20px}','#dbp27Learn *{box-sizing:border-box}',
 '#dbp27Learn h1{font-size:24px;font-weight:700;margin:4px 0 6px;letter-spacing:-.01em}','#dbp27Learn .sub{color:#64748b;font-size:15px;margin:0 0 14px}',
 '#dbp27Learn h2{font-size:13px!important;line-height:1.3!important;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:#64748b;margin:24px 0 10px!important}',
 '#dbp27Learn .hero{display:flex;gap:12px;align-items:center;width:100%;text-align:left;background:#16243A;color:#fff;border:0;border-radius:16px;padding:16px;cursor:pointer;font:inherit}',
 '#dbp27Learn .hero svg{width:34px;height:34px;flex:none;color:#E07800}','#dbp27Learn .hero b{display:block;font-size:17px}','#dbp27Learn .hero small{display:block;font-size:14px;opacity:.85;margin-top:2px}',
 '#dbp27Learn .item{display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px;margin:0 0 10px}',
 '#dbp27Learn .ico{flex:none;width:40px;height:40px;border-radius:12px;background:#FFF4E5;color:#B45F00;display:flex;align-items:center;justify-content:center}','#dbp27Learn .ico svg{width:22px;height:22px}',
 '#dbp27Learn .txt{flex:1;min-width:0}','#dbp27Learn .txt b{display:block;font-size:16px}','#dbp27Learn .txt small{display:block;color:#64748b;font-size:14px;margin-top:2px;line-height:1.35}',
 '#dbp27Learn .item.lk{opacity:.7}','#dbp27Learn .show{margin-top:10px;min-height:40px;border-radius:10px;border:1px solid #E07800;background:#fff;color:#B45F00;font:700 14px Inter,system-ui,sans-serif;padding:0 14px;cursor:pointer}',
 '#dbp27Learn .crew{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px}','#dbp27Learn .crew p{margin:0 0 10px;color:#334155;font-size:15px}',
 '#dbp27Learn .step{display:flex;gap:10px;align-items:flex-start;margin:8px 0}','#dbp27Learn .step span{flex:none;width:26px;height:26px;border-radius:50%;background:#16243A;color:#fff;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center}',
 '#dbp27Learn .big{display:block;width:100%;min-height:48px;border-radius:12px;border:0;background:#E07800;color:#fff;font:700 16px Inter,system-ui,sans-serif;margin-top:12px;cursor:pointer}',
 '#dbp27News{position:fixed;inset:0;z-index:2147483250;background:rgba(15,23,42,.55);display:flex;align-items:flex-end;justify-content:center;font-family:Inter,system-ui,sans-serif}',
 '#dbp27News .nb{background:#fff;color:#152238;width:100%;max-width:520px;border-radius:20px 20px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom,0px));max-height:88vh;overflow:auto}',
 '#dbp27News .k{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#B45F00}','#dbp27News h2{margin:4px 0 12px;font-size:22px}',
 '#dbp27News .item{display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-top:1px solid #e2e8f0}','#dbp27News .item:first-of-type{border-top:0}',
 '#dbp27News .ico{flex:none;width:38px;height:38px;border-radius:11px;background:#FFF4E5;color:#B45F00;display:flex;align-items:center;justify-content:center}','#dbp27News .ico svg{width:21px;height:21px}',
 '#dbp27News b{display:block;font-size:16px}','#dbp27News small{display:block;color:#64748b;font-size:14px;margin-top:2px;line-height:1.35}',
 '#dbp27News button{display:block;width:100%;min-height:48px;border-radius:12px;font:700 16px Inter,system-ui,sans-serif;margin-top:10px;cursor:pointer}','#dbp27News .ok{background:#E07800;border:0;color:#fff}','#dbp27News .sk{background:#fff;border:1px solid #cbd5e1;color:#152238}'
].join('');document.head.appendChild(s)}

/* ---------- "Show me": open the screen, wait for it, start its tour ---------- */
function showMe(nav,tour){
 go(nav);if(!tour||!window.DBPRO_TOUR)return;
 var n=0;(function wait(){var k='';try{k=window.DBPRO_TOUR.key()}catch(e){}
  if(k===tour){setTimeout(function(){try{window.DBPRO_TOUR.run(tour,false)}catch(e){}},350);return}
  if(++n<30)setTimeout(wait,150)})();
}
function openOthers(){go('team');var n=0;(function w(){var b=document.querySelector('#dbpTeam .tabs [data-v="others"]');if(b){b.click();try{window.scrollTo(0,0)}catch(e){}return}if(++n<30)setTimeout(w,150)})()}

/* ---------- the "How to use" screen ---------- */
function paint(){
 var pg=$('tutorialsPage');if(!pg)return;css();
 var box=$('dbp27Learn');if(!box){box=document.createElement('div');box.id='dbp27Learn';pg.insertBefore(box,pg.firstChild)}
 pg.classList.add('dbp27-learn');
 var nmE=(window.DBPRO_EDITION&&window.DBPRO_EDITION.info)?window.DBPRO_EDITION.info.name:'DB Pro';
 var sig=lang()+'|'+((window.DBPRO_EDITION&&window.DBPRO_EDITION.access&&window.DBPRO_EDITION.access.full)?1:0)+'|'+nmE;if(box.getAttribute('data-l')===sig)return;box.setAttribute('data-l',sig);
 var h='<h1>'+T('How to use '+nmE,'Como usar o '+nmE,'Cómo usar '+nmE)+'</h1><p class="sub">'+T('Pick a part of the app. "Show me" opens it and points at each button.','Escolha uma parte do app. "Me mostre" abre a tela e aponta cada botão.','Elige una parte de la app. "Muéstrame" la abre y señala cada botón.')+'</p>';
 h+='<button type="button" class="hero" data-l="welcome">'+IC.play+'<span><b>'+T('Start from the beginning','Começar do início','Empezar desde el inicio')+'</b><small>'+T('The welcome and the tour of the home screen, 1 minute.','As boas-vindas e o passeio pela tela inicial, 1 minuto.','La bienvenida y el recorrido por la pantalla de inicio, 1 minuto.')+'</small></span></button>';
 h+='<h2>'+T('Step by step','Passo a passo','Paso a paso')+'</h2>';
  var ps=parts().map(function(p,i){return {p:p,i:i,ok:edOk(p[1])}}).sort(function(a,b){return (b.ok?1:0)-(a.ok?1:0)||a.i-b.i});
 ps.forEach(function(x){var p=x.p,i=x.i;if(!x.ok){h+='<div class="item lk"><span class="ico">'+IC[p[0]]+'</span><div class="txt"><b>'+p[3]+'</b><small>'+p[4]+'</small><button type="button" class="show" data-l="full" data-k="'+p[1]+'">'+T('In the full DB Pro','No DB Pro completo','En DB Pro completo')+'</button></div></div>';return}
  h+='<div class="item"><span class="ico">'+IC[p[0]]+'</span><div class="txt"><b>'+p[3]+'</b><small>'+p[4]+'</small><button type="button" class="show" data-l="part" data-i="'+i+'">'+(p[2]?T('Show me','Me mostre','Muéstrame'):T('Open the drawing','Abrir o desenho','Abrir el dibujo'))+'</button></div></div>'});
 if(edOk('team'))h+='<h2>DB Crew</h2><div class="crew"><p>'+T('A free app for your crew leaders. No account and no download: it opens from a link.','Um app grátis para os líderes das suas equipes. Sem conta e sem baixar: abre por um link.','Una app gratis para los líderes de tus equipos. Sin cuenta y sin descargar: se abre con un enlace.')+'</p>'+
  [[T('In Team → Other crews, create the crew and tap "Create leader link".','Em Equipe → Outras equipes, crie a equipe e toque em "Criar link do líder".','En Equipo → Otros equipos, crea el equipo y toca "Crear enlace del líder".')],
   [T('Send the link to the leader by text or WhatsApp.','Mande o link ao líder por mensagem ou WhatsApp.','Envía el enlace al líder por mensaje o WhatsApp.')],
   [T('He logs the day with times, absences and photos, and sends it. You approve on the crew card.','Ele marca o dia com horários, faltas e fotos, e envia. Você aprova no cartão da equipe.','Él marca el día con horarios, faltas y fotos, y lo envía. Tú lo apruebas en la tarjeta del equipo.')]]
  .map(function(s,i){return '<div class="step"><span>'+(i+1)+'</span><small>'+s[0]+'</small></div>'}).join('')+
  '<button type="button" class="big" data-l="crew">'+T('Go to Other crews','Ir para Outras equipes','Ir a Otros equipos')+'</button></div>';
 if(!isEd()){h+='<h2>'+T('What’s new','Novidades','Novedades')+'</h2>';}
 if(!isEd())news().forEach(function(n){h+='<div class="item"><span class="ico">'+IC[n[0]]+'</span><div class="txt"><b>'+n[1]+'</b><small>'+n[2]+'</small></div></div>'});
 box.innerHTML=h;
}
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('#dbp27Learn [data-l]');if(!b)return;var a=b.getAttribute('data-l');
 if(a==='welcome'){if(window.DBPRO_TOUR)window.DBPRO_TOUR.start()}
 else if(a==='part'){var p=parts()[Number(b.getAttribute('data-i'))];if(p)showMe(p[1],p[2])}
 else if(a==='crew')openOthers();
 else if(a==='full'){try{window.DBPRO_EDITION.offer(b.getAttribute('data-k'))}catch(e){}}
},true);

/* ---------- what's new, once per update, for people who already used the app ---------- */
function busy(){return ['dbp27Welcome','dbp27TourCard','dbpHelp','dbp27Legal','dbp27Real','dbp27News'].some(function(id){return vis($(id))})||vis($('trialGate'))}
function onHome(){var d=$('dashboardPage');return !!(d&&!d.classList.contains('hidden')&&vis(d))}
function showNews(){
 css();var o=document.createElement('div');o.id='dbp27News';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 o.innerHTML='<div class="nb"><div class="k">DB Pro</div><h2>'+T('What’s new','Novidades','Novedades')+'</h2>'+news().map(function(n){return '<div class="item"><span class="ico">'+IC[n[0]]+'</span><div><b>'+n[1]+'</b><small>'+n[2]+'</small></div></div>'}).join('')+
  '<button type="button" class="ok" data-n="learn">'+T('See how to use','Ver como usar','Ver cómo usar')+'</button><button type="button" class="sk" data-n="close">'+T('Close','Fechar','Cerrar')+'</button></div>';
 o.addEventListener('click',function(e){var b=e.target.closest('[data-n]');if(!b&&e.target!==o)return;set(NEWS_KEY,NEWS_VER);o.remove();if(b&&b.getAttribute('data-n')==='learn')go('tutorials')});
 document.body.appendChild(o);
}
(function newsWatch(){
 if(get(NEWS_KEY)===NEWS_VER)return;
 if(isEd()){set(NEWS_KEY,NEWS_VER);return}
 if(get('dbp27TourDoneV1')!=='1'){set(NEWS_KEY,NEWS_VER);return} /* new users get the welcome, which already shows all of this */
 var n=0;(function w(){if(get(NEWS_KEY)===NEWS_VER)return;if(onHome()&&!busy()){showNews();return}if(++n<200)setTimeout(w,1500)})();
})();

/* repaint the screen when it is open (also after a language change) */
setInterval(function(){var pg=$('tutorialsPage');if(pg&&!pg.classList.contains('hidden')&&pg.getBoundingClientRect().height>0)paint()},500);
if(document.head)css();else document.addEventListener('DOMContentLoaded',css);
window.DBPRO_LEARN={paint:paint,showNews:showNews,showMe:showMe};
})();
