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
    const c=COPY[lang()];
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
