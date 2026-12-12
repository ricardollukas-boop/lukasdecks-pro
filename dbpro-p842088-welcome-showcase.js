(function(){
  'use strict';
  const COPY={
    pt:{
      kicker:'A suíte profissional para construtores de decks',
      lead:'Planeje, calcule, gerencie e entregue cada obra com mais precisão, velocidade e controle.',
      proof:'Mais de 20 ferramentas profissionais reunidas em um único aplicativo.',
      features:[
        ['▦','Projetos e desenho','Desenho 2D, visualização 3D e layouts de deck.'],
        ['$','Orçamentos e lucro','Preços, pagamentos, saldo e lucro real da obra.'],
        ['⌗','Calculadora de construção','Pés, polegadas, frações, escadas e estrutura.'],
        ['▥','Equipe e jornadas','Funcionários, horas, folha e portal da equipe.'],
        ['▤','Documentos profissionais','Orçamentos, faturas, relatórios e PDFs.'],
        ['✓','Fluxo completo da obra','Do primeiro cálculo ao recebimento final.']
      ]
    },
    es:{
      kicker:'La suite profesional para constructores de decks',
      lead:'Planifica, calcula, gestiona y entrega cada obra con más precisión, rapidez y control.',
      proof:'Más de 20 herramientas profesionales reunidas en una sola app.',
      features:[
        ['▦','Proyectos y dibujo','Dibujo 2D, visualización 3D y diseños de deck.'],
        ['$','Presupuestos y ganancias','Precios, pagos, saldo y ganancia real de la obra.'],
        ['⌗','Calculadora de construcción','Pies, pulgadas, fracciones, escaleras y estructura.'],
        ['▥','Equipo y jornadas','Empleados, horas, nómina y portal del equipo.'],
        ['▤','Documentos profesionales','Presupuestos, facturas, informes y PDFs.'],
        ['✓','Flujo completo de la obra','Del primer cálculo al pago final.']
      ]
    },
    en:{
      kicker:'The professional suite for deck builders',
      lead:'Plan, calculate, manage and deliver every job with more accuracy, speed and control.',
      proof:'More than 20 professional tools together in one app.',
      features:[
        ['▦','Projects & drawing','2D drawing, 3D visualization and deck layouts.'],
        ['$','Estimates & profit','Pricing, payments, balance and actual job profit.'],
        ['⌗','Construction calculator','Feet, inches, fractions, stairs and framing.'],
        ['▥','Team & workdays','Employees, hours, payroll and crew portal.'],
        ['▤','Professional documents','Estimates, invoices, reports and PDFs.'],
        ['✓','Complete job workflow','From the first calculation to final payment.']
      ]
    }
  };
  function lang(){
    if(window.__dbproLangChoice) return window.__dbproLangChoice();
    const v=localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('deckBuilderLanguageV30')||document.documentElement.lang||'en';
    return String(v).toLowerCase().startsWith('pt')?'pt':'en';
  }

  function edId(){try{var E=window.DBPRO_EDITION;if(E)return E.info?E.id:'';var q=new URLSearchParams(location.search).get('app');if(q)return /^(stairs|deck|estimate|crew)$/i.test(q)?q.toLowerCase():'';var v=localStorage.getItem('dbp27EditionV1')||'';return /^(stairs|deck|estimate|crew)$/.test(v)?v:''}catch(e){return ''}}
  const ED={
   stairs:{
    en:{kicker:'Stair calculator for deck builders',lead:'Exact stair numbers in seconds, with fractions to 1/16″.',proof:'Need estimates, drawings or crew hours too? DB Pro has everything.',features:[['⌗','Risers and treads','Equal risers from the total rise, ready to cut.'],['▦','Stringer cut','Layout, throat and bottom cut of the stringer.'],['↱','Landing with a turn','Stair, landing, stair — to any side.'],['▤','Drawing and cut list','A clear sheet to take to the job.']]},
    pt:{kicker:'Calculadora de escadas para construtores de decks',lead:'Medidas exatas da escada em segundos, com frações até 1/16″.',proof:'Precisa também de orçamento, desenho ou horas da equipe? O DB Pro tem tudo.',features:[['⌗','Espelhos e pisos','Espelhos iguais a partir da altura total, prontos para cortar.'],['▦','Corte da longarina','Marcação, garganta e corte de baixo da longarina.'],['↱','Patamar com curva','Escada, patamar, escada — para qualquer lado.'],['▤','Desenho e lista de cortes','Uma folha clara para levar à obra.']]},
    es:{kicker:'Calculadora de escaleras para constructores de decks',lead:'Medidas exactas de la escalera en segundos, con fracciones hasta 1/16″.',proof:'¿Necesitas también presupuestos, dibujos u horas del equipo? DB Pro lo tiene todo.',features:[['⌗','Contrahuellas y huellas','Contrahuellas iguales a partir de la altura total, listas para cortar.'],['▦','Corte de la zanca','Marcado, garganta y corte inferior de la zanca.'],['↱','Descanso con giro','Escalera, descanso, escalera — hacia cualquier lado.'],['▤','Dibujo y lista de cortes','Una hoja clara para llevar a la obra.']]}},
   deck:{
    en:{kicker:'Deck design for deck builders',lead:'Draw the deck, check the framing and show the client a realistic 3D.',proof:'Need estimates, invoices or crew hours too? DB Pro has everything.',features:[['▦','Draw in minutes','Shapes, sizes and stairs with fractions to 1/16″.'],['⌗','Framing by code','Joists, beams and posts with span checks.'],['◈','Realistic 3D','The deck with the client’s house, colors and railing.'],['▤','Material list','Quantities straight from the drawing.']]},
    pt:{kicker:'Desenho de decks para construtores',lead:'Desenhe o deck, confira a estrutura e mostre ao cliente um 3D realista.',proof:'Precisa também de orçamento, fatura ou horas da equipe? O DB Pro tem tudo.',features:[['▦','Desenhe em minutos','Formatos, medidas e escadas com frações até 1/16″.'],['⌗','Estrutura pelo código','Vigotas, vigas e postes com conferência de vão.'],['◈','3D realista','O deck com a casa do cliente, cores e guarda-corpo.'],['▤','Lista de materiais','Quantidades direto do desenho.']]},
    es:{kicker:'Diseño de decks para constructores',lead:'Dibuja el deck, revisa la estructura y muestra al cliente un 3D realista.',proof:'¿Necesitas también presupuestos, facturas u horas del equipo? DB Pro lo tiene todo.',features:[['▦','Dibuja en minutos','Formas, medidas y escaleras con fracciones hasta 1/16″.'],['⌗','Estructura según el código','Viguetas, vigas y postes con revisión de luces.'],['◈','3D realista','El deck con la casa del cliente, colores y baranda.'],['▤','Lista de materiales','Cantidades directo del dibujo.']]}},
   estimate:{
    en:{kicker:'Estimates and invoices for deck builders',lead:'Price the job, send a professional estimate and get paid.',proof:'Need drawings, stairs or crew hours too? DB Pro has everything.',features:[['$','Estimate two ways','Per square foot or a fixed package price.'],['▤','Invoice as PDF','Professional documents to send by message.'],['✓','Payments and balance','Track deposits and what the client still owes.'],['↗','Job profit','What you expected versus what the job made.']]},
    pt:{kicker:'Orçamentos e faturas para construtores de decks',lead:'Calcule o preço, mande um orçamento profissional e receba.',proof:'Precisa também de desenho, escadas ou horas da equipe? O DB Pro tem tudo.',features:[['$','Orçamento de dois jeitos','Por pé quadrado ou preço fechado.'],['▤','Fatura em PDF','Documentos profissionais para mandar por mensagem.'],['✓','Pagamentos e saldo','Controle a entrada e o que o cliente ainda deve.'],['↗','Lucro da obra','O que você esperava e o que a obra rendeu.']]},
    es:{kicker:'Presupuestos y facturas para constructores de decks',lead:'Calcula el precio, envía un presupuesto profesional y cobra.',proof:'¿Necesitas también dibujos, escaleras u horas del equipo? DB Pro lo tiene todo.',features:[['$','Presupuesto de dos formas','Por pie cuadrado o precio cerrado.'],['▤','Factura en PDF','Documentos profesionales para enviar por mensaje.'],['✓','Pagos y saldo','Controla el anticipo y lo que el cliente aún debe.'],['↗','Ganancia de la obra','Lo esperado frente a lo que dejó la obra.']]}},
   crew:{
    en:{kicker:'Crew hours for deck builders',lead:'Your crew and other crews: hours, absences and weekly totals without paper.',proof:'Need estimates, drawings or stairs too? DB Pro has everything.',features:[['▥','Hours and absences','Start, lunch and end for each person.'],['⇆','Several crews','Your own crew and the crews you send out.'],['✉','DB Crew for leaders','Leaders mark the day from a link and you approve.'],['▤','Weekly totals','Days and hours per person and per crew.']]},
    pt:{kicker:'Horas da equipe para construtores de decks',lead:'Sua equipe e outras equipes: horas, faltas e totais da semana sem papel.',proof:'Precisa também de orçamento, desenho ou escadas? O DB Pro tem tudo.',features:[['▥','Horas e faltas','Entrada, almoço e saída de cada pessoa.'],['⇆','Várias equipes','A sua equipe e as equipes que você manda.'],['✉','DB Crew para líderes','O líder marca o dia por um link e você aprova.'],['▤','Totais da semana','Dias e horas por pessoa e por equipe.']]},
    es:{kicker:'Horas del equipo para constructores de decks',lead:'Tu equipo y otros equipos: horas, faltas y totales de la semana sin papel.',proof:'¿Necesitas también presupuestos, dibujos o escaleras? DB Pro lo tiene todo.',features:[['▥','Horas y faltas','Entrada, almuerzo y salida de cada persona.'],['⇆','Varios equipos','Tu equipo y los equipos que envías.'],['✉','DB Crew para líderes','El líder marca el día con un enlace y tú apruebas.'],['▤','Totales de la semana','Días y horas por persona y por equipo.']]}}
  };
  function build(){
    const intro=document.getElementById('trialIntroText');
    if(!intro||document.getElementById('dbproWelcomeShowcase'))return;
    const box=document.createElement('section');
    box.id='dbproWelcomeShowcase';
    box.setAttribute('aria-label','DB Pro overview');
    intro.insertAdjacentElement('afterend',box);
    render();
  }
  function render(){
    const box=document.getElementById('dbproWelcomeShowcase'); if(!box)return;
    const L=(window.__dbproLangChoice?String(window.__dbproLangChoice()).slice(0,2):lang());const id=edId();
    const c=(id&&ED[id])?(ED[id][L]||ED[id].en):(COPY[L]||COPY[lang()]||COPY.en);
    if(box.getAttribute('data-k')===id+'|'+L&&box.innerHTML)return;box.setAttribute('data-k',id+'|'+L);
    box.innerHTML='<p class="dbp-welcome-kicker">'+c.kicker+'</p>'+
      '<p class="dbp-welcome-lead">'+c.lead+'</p>'+
      '<div class="dbp-welcome-grid">'+c.features.map(function(f){return '<div class="dbp-feature"><div class="dbp-feature-icon" aria-hidden="true">'+f[0]+'</div><div><strong>'+f[1]+'</strong><span>'+f[2]+'</span></div></div>'}).join('')+'</div>'+
      '<div class="dbp-welcome-proof">'+c.proof+'</div>';
  }
  window.dbproRenderWelcome=render;
  function boot(){build();render();
    const select=document.getElementById('languageSelect'); if(select)select.addEventListener('change',function(){setTimeout(render,0)});
    window.addEventListener('storage',render);
    const old=window.setAppLanguage; if(typeof old==='function'&&!old.__dbpWelcome){const w=function(){const r=old.apply(this,arguments);setTimeout(render,20);return r};w.__dbpWelcome=true;window.setAppLanguage=w;}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
