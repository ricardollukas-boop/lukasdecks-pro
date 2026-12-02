/* P84.26.07 — One standard "?" on every screen: short summary in the app language + optional full guide */
(function(){
  'use strict';
  if(window.__DBPRO_P8426_HELP__)return;window.__DBPRO_P8426_HELP__=true;
  function lang(){try{var l=window.__dbproLangChoice&&window.__dbproLangChoice();if(l)return l}catch(_){}try{return localStorage.getItem('dbproLangChoice')||'en'}catch(_){return 'en'}}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
  function esc(v){return String(v==null?'':v).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var TOUR={
    dashboardPage:function(){var t=window.DBPRO_DASHBOARD_TOUR_V1087;return !!(t&&t.start&&(t.start(),true))},
    estimatePage:function(){var t=window.DBPRO_ESTIMATE_OUTLINE_V1111;return !!(t&&t.start&&(t.start(),true))},
    deckprofitPage:function(){var t=window.DBPRO_PROFIT_TOUR_P69;if(!t)return false;if(t.start){t.start();return true}if(t.openWelcome){t.openWelcome();return true}return false}
  };
  function hasTour(id){if(id==='dashboardPage')return !!window.DBPRO_DASHBOARD_TOUR_V1087;if(id==='estimatePage')return !!window.DBPRO_ESTIMATE_OUTLINE_V1111;if(id==='deckprofitPage')return !!window.DBPRO_PROFIT_TOUR_P69;return false}
  /* [title, what it is, steps[]] each as [en,pt,es] */
  var H={
    dashboardPage:[['Dashboard','Painel','Panel'],
      ['The overview of your business: active jobs, amount sold, open balances and what needs attention.','O resumo do seu negócio: obras ativas, valor vendido, saldos em aberto e o que precisa de atenção.','El resumen de tu negocio: obras activas, monto vendido, saldos pendientes y lo que necesita atención.'],
      [['Tap a card to open the details behind that number.','Toque em um cartão para abrir os detalhes daquele número.','Toca una tarjeta para abrir los detalles de ese número.'],
       ['Use “Project status” to see jobs by stage.','Use "Status dos projetos" para ver as obras por etapa.','Usa "Estado de los proyectos" para ver las obras por etapa.'],
       ['“Quick access” holds your favorite tools.','"Acesso rápido" guarda suas ferramentas favoritas.','"Acceso rápido" guarda tus herramientas favoritas.'],
       ['“Continue working” reopens your latest project.','"Continuar trabalhando" reabre seu projeto mais recente.','"Continuar trabajando" reabre tu proyecto más reciente.']]],
    estimatePage:[['New estimate','Novo orçamento','Nuevo presupuesto'],
      ['Build the price of a job step by step and save it as a project.','Monte o preço de uma obra passo a passo e salve como projeto.','Arma el precio de una obra paso a paso y guárdalo como proyecto.'],
      [['Fill in the client and the job details.','Preencha o cliente e os dados da obra.','Completa el cliente y los datos de la obra.'],
       ['Enter the deck measurements, materials and labor.','Coloque as medidas do deck, materiais e mão de obra.','Ingresa las medidas del deck, materiales y mano de obra.'],
       ['The total at the top updates as you type.','O total no topo atualiza enquanto você digita.','El total de arriba se actualiza mientras escribes.'],
       ['Save the project, then create the PDF or the invoice.','Salve o projeto e depois gere o PDF ou a fatura.','Guarda el proyecto y luego genera el PDF o la factura.']]],
    crewtimePage:[['Team','Equipe','Equipo'],
      ['Log work hours and see the balance of each crew and each person.','Marque as horas trabalhadas e veja o balanço de cada equipe e de cada pessoa.','Registra las horas trabajadas y mira el balance de cada equipo y de cada persona.'],
      [['“My crew”: the people who work with you. You log their hours.','"Minha equipe": quem trabalha com você. Você marca as horas.','"Mi equipo": quienes trabajan contigo. Tú registras las horas.'],
       ['“Other crews”: crews you send to jobs. The leader logs the hours through the leader link.','"Outras equipes": equipes que você manda para as obras. O líder marca as horas pelo link do líder.','"Otros equipos": equipos que envías a las obras. El líder registra las horas con el enlace del líder.'],
       ['To log hours: set clock in, lunch and clock out once, uncheck who was absent and use “Exception” for a different schedule.','Para marcar: coloque entrada, almoço e saída uma vez, desmarque quem faltou e use "Exceção" para horário diferente.','Para registrar: pon entrada, almuerzo y salida una vez, desmarca quien faltó y usa "Excepción" para un horario distinto.'],
       ['“Information”: hours, days worked, absences and pay by week, fortnight or month.','"Informações": horas, dias trabalhados, faltas e valor a pagar por semana, quinzena ou mês.','"Información": horas, días trabajados, faltas y pago por semana, quincena o mes.']]],
    deckprofitPage:[['Deck profit calculator','Calculadora de lucro do deck','Calculadora de ganancia del deck'],
      ['Shows how much you really earn on a job after materials, labor and other costs.','Mostra quanto você realmente ganha em uma obra depois de materiais, mão de obra e outros custos.','Muestra cuánto ganas realmente en una obra después de materiales, mano de obra y otros costos.'],
      [['Enter the price charged to the client.','Coloque o preço cobrado do cliente.','Ingresa el precio cobrado al cliente.'],
       ['Add the costs: materials, crew, permits and extras.','Adicione os custos: materiais, equipe, licenças e extras.','Agrega los costos: materiales, equipo, permisos y extras.'],
       ['Check the profit and the margin before closing the deal.','Confira o lucro e a margem antes de fechar o negócio.','Revisa la ganancia y el margen antes de cerrar el trato.']]],
    projectsPage:[['Projects','Projetos','Proyectos'],
      ['Every saved job, organized by status.','Todas as obras salvas, organizadas por status.','Todas las obras guardadas, organizadas por estado.'],
      [['Use the filters to see jobs by stage.','Use os filtros para ver as obras por etapa.','Usa los filtros para ver las obras por etapa.'],
       ['Tap a project to open, edit or change its status.','Toque em um projeto para abrir, editar ou mudar o status.','Toca un proyecto para abrir, editar o cambiar el estado.'],
       ['From a project you can create the PDF, the invoice and record payments.','A partir do projeto você gera o PDF, a fatura e registra pagamentos.','Desde un proyecto puedes crear el PDF, la factura y registrar pagos.']]],
    drawingPage:[['Deck drawing','Desenho do deck','Dibujo del deck'],
      ['Draw the deck to scale and send the area to the estimate.','Desenhe o deck em escala e envie a área para o orçamento.','Dibuja el deck a escala y envía el área al presupuesto.'],
      [['Tap the grid to place each corner, or use “Rectangle” for a quick shape.','Toque na grade para marcar cada canto, ou use "Retângulo" para uma forma rápida.','Toca la cuadrícula para marcar cada esquina, o usa "Rectángulo" para una forma rápida.'],
       ['“Close shape” finishes the outline and calculates the area.','"Fechar forma" termina o contorno e calcula a área.','"Cerrar forma" termina el contorno y calcula el área.'],
       ['Add stairs, railing and structure as needed.','Adicione escada, guarda-corpo e estrutura conforme precisar.','Agrega escalera, baranda y estructura según necesites.'],
       ['“Send to estimate” takes the area to the new estimate.','"Enviar para orçamento" leva a área para o novo orçamento.','"Enviar al presupuesto" lleva el área al nuevo presupuesto.']]],
    paymentsPage:[['Payments','Pagamentos','Pagos'],
      ['Track what each client has paid and what is still open.','Acompanhe o que cada cliente já pagou e o que ainda está em aberto.','Controla lo que cada cliente ya pagó y lo que sigue pendiente.'],
      [['Choose the project.','Escolha o projeto.','Elige el proyecto.'],
       ['Record each payment with date, amount and method.','Registre cada pagamento com data, valor e forma.','Registra cada pago con fecha, monto y forma.'],
       ['The open balance updates automatically.','O saldo em aberto atualiza sozinho.','El saldo pendiente se actualiza solo.']]],
    invoicePage:[['Invoice','Fatura','Factura'],
      ['Create the invoice to send to the client. The document is always in English.','Gere a fatura para enviar ao cliente. O documento sai sempre em inglês.','Genera la factura para enviar al cliente. El documento sale siempre en inglés.'],
      [['Choose the project and check the client details.','Escolha o projeto e confira os dados do cliente.','Elige el proyecto y revisa los datos del cliente.'],
       ['Review items, amounts and payments already received.','Revise itens, valores e pagamentos já recebidos.','Revisa ítems, montos y pagos ya recibidos.'],
       ['Create the PDF, then share or print it.','Gere o PDF e depois compartilhe ou imprima.','Genera el PDF y luego compártelo o imprímelo.']]],
    actualprofitPage:[['Actual profit','Lucro real','Ganancia real'],
      ['Compare what you planned with what the job really cost.','Compare o que você planejou com o que a obra realmente custou.','Compara lo planeado con lo que la obra realmente costó.'],
      [['Choose a finished or ongoing project.','Escolha um projeto finalizado ou em andamento.','Elige un proyecto terminado o en curso.'],
       ['Enter the real costs of materials, crew and extras.','Coloque os custos reais de materiais, equipe e extras.','Ingresa los costos reales de materiales, equipo y extras.'],
       ['See the real profit and where the money went.','Veja o lucro real e para onde foi o dinheiro.','Mira la ganancia real y a dónde fue el dinero.']]],
    companiesPage:[['Company','Empresa','Empresa'],
      ['Your company details that appear on estimates and invoices.','Os dados da sua empresa que aparecem nos orçamentos e faturas.','Los datos de tu empresa que aparecen en presupuestos y facturas.'],
      [['Fill in name, phone, email and address.','Preencha nome, telefone, e-mail e endereço.','Completa nombre, teléfono, correo y dirección.'],
       ['Add the logo to show it on your documents.','Adicione a logo para aparecer nos documentos.','Agrega el logo para que aparezca en los documentos.'],
       ['Save. New documents use these details.','Salve. Os novos documentos usam esses dados.','Guarda. Los nuevos documentos usan estos datos.']]],
    materialAgendaPage:[['Material planner','Planejador de materiais','Planificador de materiales'],
      ['Plan what to buy for each job and when it has to arrive.','Planeje o que comprar para cada obra e quando precisa chegar.','Planifica qué comprar para cada obra y cuándo debe llegar.'],
      [['Choose the project.','Escolha o projeto.','Elige el proyecto.'],
       ['Add the materials and quantities.','Adicione os materiais e as quantidades.','Agrega los materiales y las cantidades.'],
       ['Mark each item as ordered or delivered.','Marque cada item como pedido ou entregue.','Marca cada ítem como pedido o entregado.']]]
  };
  function css(){
    if(document.getElementById('dbpHelpCss'))return;var st=document.createElement('style');st.id='dbpHelpCss';
    st.textContent='#dbpHelp{position:fixed;inset:0;z-index:99990;background:rgba(15,23,42,.55);display:flex;align-items:flex-end;justify-content:center}'+
    '#dbpHelp .sh{background:#fff;width:100%;max-width:560px;max-height:86vh;overflow:auto;border-radius:22px 22px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom));box-sizing:border-box;font-family:inherit;color:#0f172a}'+
    '#dbpHelp .top{display:flex;align-items:center;gap:12px}#dbpHelp .ic{flex:none;width:40px;height:40px;border-radius:12px;border:2px solid #1976d2;color:#1976d2;display:grid;place-items:center;font-size:22px;font-weight:700}'+
    '#dbpHelp h2{margin:0;font-size:20px;font-weight:700;flex:1}#dbpHelp .x{flex:none;width:40px;height:40px;border-radius:12px;border:1px solid #cbd5e1;background:#f1f5f9;font-size:20px;color:#0f172a;padding:0}'+
    '#dbpHelp p.w{margin:14px 0 4px;font-size:16px;line-height:1.45;color:#334155}#dbpHelp h3{margin:16px 0 8px;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#475569}'+
    '#dbpHelp ol{margin:0;padding:0;list-style:none;counter-reset:s}#dbpHelp li{counter-increment:s;display:flex;gap:10px;padding:10px 0;border-top:1px solid #e2e8f0;font-size:15px;line-height:1.4;color:#0f172a}'+
    '#dbpHelp li::before{content:counter(s);flex:none;width:26px;height:26px;border-radius:50%;background:#e3f0fc;color:#1565c0;font-weight:700;font-size:14px;display:grid;place-items:center}'+
    '#dbpHelp .b{display:block;width:100%;min-height:50px;border-radius:14px;font-size:16px;font-weight:700;margin-top:12px;border:1px solid #cbd5e1;background:#f1f5f9;color:#0f172a}#dbpHelp .b.pri{background:#1976d2;border-color:#1976d2;color:#fff}'+
    '.dbp-help-bar{display:flex!important;align-items:center!important}.dbp-help-bar .dbpro-p842196-help.dbp-help-inline{position:static!important;margin:0 0 0 auto!important;flex:none!important}.dbp-help-bar .dbpro-p842196-help.dbp-help-inline+.dbpro-page-assistant{margin-left:0!important}';
    document.head.appendChild(st);
  }
  function close(){var m=document.getElementById('dbpHelp');if(m)m.remove()}
  function open(id){
    var h=H[id];if(!h){if(TOUR[id])TOUR[id]();return}
    css();close();var i=lang()==='pt'?1:lang()==='es'?2:0;
    var m=document.createElement('div');m.id='dbpHelp';m.setAttribute('translate','no');m.setAttribute('role','dialog');
    m.innerHTML='<div class="sh"><div class="top"><div class="ic">?</div><h2>'+esc(h[0][i])+'</h2><button type="button" class="x" data-h="x" aria-label="'+T('Close','Fechar','Cerrar')+'">×</button></div>'+
      '<p class="w">'+esc(h[1][i])+'</p><h3>'+T('How to use','Como usar','Cómo usar')+'</h3><ol>'+h[2].map(function(s){return '<li><span>'+esc(s[i])+'</span></li>'}).join('')+'</ol>'+
      (hasTour(id)?'<button type="button" class="b" data-h="tour">'+T('See the full step-by-step guide','Ver o guia completo passo a passo','Ver la guía completa paso a paso')+'</button>':'')+
      '<button type="button" class="b pri" data-h="x">'+T('Got it','Entendi','Entendido')+'</button></div>';
    m.addEventListener('click',function(e){var b=e.target.closest('[data-h]');if(e.target===m||(b&&b.getAttribute('data-h')==='x'))return close();if(b&&b.getAttribute('data-h')==='tour'){close();try{TOUR[id]()}catch(_){}}});
    document.body.appendChild(m);
  }
  window.dbproOpenHelp=open;
  function mk(){var b=document.createElement('button');b.type='button';b.className='dbpro-p842196-help dbp-help-inline';b.textContent='?';return b}
  function ensure(){
    document.querySelectorAll('.dbpro-page-assistant').forEach(function(r){if(r.style.getPropertyValue('display')!=='none')r.style.setProperty('display','none','important')});
    Object.keys(H).forEach(function(id){var page=document.getElementById(id);if(!page)return;var b;
      var bar=page.querySelector(':scope > .dbpro-secondary-actionbar')||(id==='crewtimePage'?page.querySelector(':scope > .dbpro-team-back-wrap'):null);
      if(bar){b=bar.querySelector('.dbpro-p842196-help');if(!b){b=mk();var rb=bar.querySelector('.dbpro-page-assistant');if(rb)bar.insertBefore(b,rb);else bar.appendChild(b)}bar.classList.add('dbp-help-bar')}
      else{var slot=page.querySelector(':scope > .dbpro-p842196-help-slot');if(!slot)return;b=slot.querySelector('.dbpro-p842196-help')}
      if(!b)return;var t=T('Help','Ajuda','Ayuda');if(b.title!==t){b.title=t;b.setAttribute('aria-label',t)}b.setAttribute('translate','no')});
  }
  /* document capture runs before the button's own listener, so every "?" opens the same sheet */
  document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('.dbpro-p842196-help');if(!b)return;var page=b.closest('.page,[id$="Page"]');if(!page||!H[page.id])return;e.preventDefault();e.stopImmediatePropagation();open(page.id)},true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  function start(){css();ensure();var q=0;try{new MutationObserver(function(){if(q)return;q=1;requestAnimationFrame(function(){q=0;if(document.querySelector('.dbpro-secondary-actionbar:not(.dbp-help-bar),.dbpro-secondary-actionbar.dbp-help-bar:not(:has(.dbpro-p842196-help))'))ensure()})}).observe(document.body,{childList:true,subtree:true})}catch(_){}setInterval(function(){if(!document.hidden)ensure()},1200)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
  document.addEventListener('click',function(){setTimeout(ensure,120);setTimeout(ensure,500)},false);
})();
