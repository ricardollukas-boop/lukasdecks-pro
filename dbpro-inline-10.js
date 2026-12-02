
/* v127 Tutorial Audit: every tutorial step now matches an implemented screen, button, or workflow in this app. */
/* Built-in Tutorial Studio - self-contained animated guides */
window.TUTORIALS = {
  "create-project":{en:["Open New Estimate","Enter customer and project name","Add dimensions, rates and scope","Review the estimate summary","Tap Save Project"],pt:["Abra Novo Orçamento","Informe cliente e nome do projeto","Adicione medidas, valores e escopo","Revise o resumo do orçamento","Toque em Salvar Projeto"]},
  "payments-extras":{en:["Open Projects","Open Project Finance","Tap Register payment","Enter the partial payment","Use Add extra service when needed"],pt:["Abra Projetos","Abra o Financeiro do Projeto","Toque em Registrar pagamento","Informe o pagamento parcial","Use Adicionar serviço extra quando precisar"]},
  "project-status":{en:["Open Projects","Use the status selector","Choose Pending, In Progress or Finalizing","Select Paid when the project is complete","Paid projects appear in Paid & Completed Projects"],pt:["Abra Projetos","Use o seletor of status","Escolha Pendente, Em Andamento ou Finalizando","Selecione Pago quando o projeto estiver completo","Projetos pagos aparecem em Pagos e Finalizados"]},
  "deck-drawing":{en:["Open Deck Drawing","Choose Side or Stairs","Use Straight, 15° angle snap or Free angle","Add Rectangle, Circle or Triangle when needed","Send the drawing values to the estimate"],pt:["Abra Desenho do Deck","Escolha Lado ou Escadas","Use Reto, ângulo of 15° ou ângulo livre","Adicione Retângulo, Círculo ou Triângulo quando precisar","Envie os valores do desenho para o orçamento"]},
  "create-invoice":{en:["Open Invoice","Select the saved project","Confirm customer and description","Review total, paid amount and balance","Generate or share the invoice"],pt:["Abra Fatura","Selecione o projeto salvo","Confirme cliente e descrição","Revise total, valor pago e saldo","Gere ou compartilhe a fatura"]},
  "calculators":{en:["Open Calculator","Use Board Calculator, Joist Calculator or Concrete Footings","Enter job measurements","Review the instant result","Tap Use in Estimate"],pt:["Abra Calculadora","Use Calculadora de Tábuas, Joists ou Sapatas of Concreto","Informe as medidas do serviço","Confira o resultado instantâneo","Toque em Use in Estimate"]}
};
window._tutorialTimer=null;
window.playTutorial=function(key){
  var data=window.TUTORIALS[key]; if(!data)return;
  var langEl=document.getElementById('languageSelect')||document.querySelector('.lang-select');
  var isPt=langEl&&String(langEl.value||'').toLowerCase().indexOf('pt')===0, steps=isPt?data.pt:data.en;
  var old=document.getElementById('tutorialPlayerOverlay'); if(old)old.remove();
  var ov=document.createElement('div'); ov.id='tutorialPlayerOverlay'; ov.innerHTML='<div class="tplayer"><button class="tclose" aria-label="Close">×</button><div class="tvideo"><div class="tphone"><div class="tappbar">Deck Builder Pro</div><div class="tdemo"><div class="tstep"></div><div class="tscene"></div><div class="tpulse"></div></div></div></div><div class="tcaption"></div><div class="tprogress"><b></b></div><div class="tcontrols"><button class="secondary trestart">↻ '+(isPt?'Reiniciar':'Restart')+'</button><button class="primary tpause">Ⅱ '+(isPt?'Pausar':'Pause')+'</button></div></div>';
  document.body.appendChild(ov); document.body.style.overflow='hidden';
  var i=0, paused=false, step=ov.querySelector('.tstep'), scene=ov.querySelector('.tscene'), cap=ov.querySelector('.tcaption'), bar=ov.querySelector('.tprogress b'), pulse=ov.querySelector('.tpulse');
  function scenes(k,n){
    var save=isPt?'Salvar Projeto':'Save Project', paid=isPt?'Pago':'Paid', prog=isPt?'Em Progresso':'In Progress';
    var map={
      'create-project':[
        '<div class="tminihead">New Estimate</div><div class="tcard">Customer Name</div><div class="tcard">Project Name</div>',
        '<div class="tminihead">Project Details</div><div class="trow"><div class="tfield">Customer Name</div><div class="tfield">Project Name</div></div><div class="tfield">Invoice Description</div>',
        '<div class="tminihead">Dimensions & Rates</div><div class="trow"><div class="tfield">12 ft</div><div class="tfield">16 ft</div></div><div class="trow"><div class="tfield">$ 5.50</div><div class="tfield">$ 70</div></div>',
        '<div class="tminihead">Estimate Summary</div><div class="tcard"><span>Total</span><br><span class="tmoney">$5,000.00</span></div>',
        '<div class="tminihead">Ready</div><div class="tcard">Customer ✓<br>Dimensions ✓<br>Rates ✓</div><div class="tbtn">'+save+'</div>'
      ],
      'payments-extras':[
        '<div class="tminihead">Projects</div><div class="tcard">Smith Deck<br><span class="tmoney">$5,000</span></div>',
        '<div class="tminihead">Project Finance</div><div class="tcard">Total $5,000<br>Balance $5,000</div>',
        '<div class="tbtn">Register payment</div><div class="tfield">$ 2,000</div><div class="tcard">History</div>',
        '<div class="tbtn">Add extra service</div><div class="tfield">Pergola</div><div class="tfield">$ 2,000</div>',
        '<div class="tcard">Total <b>$7,000</b><br>Received <b>US$ 2.000 (DEMO)</b><br><span class="tmoney">Balance $5,000</span></div>'
      ],
      'project-status':[
        '<div class="tminihead">Projects</div><div class="tcard">Smith Deck <span class="tchip on">'+prog+'</span></div>',
        '<div class="tcard">Current status<br><span class="tchip on">'+prog+'</span></div>',
        '<span class="tchip">Pending</span><span class="tchip on">'+prog+'</span><span class="tchip">Finalizing</span>',
        '<div class="tcard">Payment complete ✓</div><div class="tbtn">'+paid+'</div>',
        '<div class="tminihead">Completed Projects</div><div class="tcard">Smith Deck <span class="tchip on">'+paid+'</span></div>'
      ],
      'deck-drawing':[
        '<div class="tminihead">Deck Drawing</div><div class="tcanvas"></div>',
        '<span class="tchip on">Side</span><span class="tchip">Stairs</span><span class="tchip">Free angle</span><div class="tcanvas"></div>',
        '<div class="tcanvas"><i class="tline" style="left:20px;top:85px;width:125px;transform:rotate(-45deg)"></i><b style="position:absolute;left:75px;top:38px">45°</b></div>',
        '<div class="tcanvas"><i class="tshape" style="left:20px;top:22px;width:70px;height:42px"></i><i class="tshape" style="left:115px;top:22px;width:44px;height:44px;border-radius:50%"></i><i class="tshape" style="left:190px;top:64px;width:0;height:0;border-left:28px solid transparent;border-right:28px solid transparent;border-bottom:52px solid #d97706;background:transparent;border-top:0"></i></div><span class="tchip">Rectangle</span><span class="tchip">Circle</span><span class="tchip">Triangle</span>',
        '<div class="tcanvas"><i class="tshape" style="left:25px;top:24px;width:95px;height:55px"></i><b style="position:absolute;left:32px;top:84px;font-size:9px;color:#334155">Rectangle values ready</b></div><div class="tbtn">Send to Estimate</div>'
      ],
      'create-invoice':[
        '<div class="tminihead">Invoice</div><div class="tbtn">+ New Invoice</div>',
        '<div class="tminihead">Select Project</div><div class="tcard">Smith Deck — $7,000</div>',
        '<div class="tfield">Cliente Exemplo</div><div class="tfield">Projeto demonstrativo de deck</div>',
        '<div class="tcard">Total $7,000<br>Paid US$ 2.000 (DEMO)<br><span class="tmoney">Balance $5,000</span></div>',
        '<div class="tbtn">Generate Invoice</div><div class="trow"><div class="tfield">PDF</div><div class="tfield">Share</div></div>'
      ],
      'calculators':[
        '<div class="tminihead">Calculator</div><div class="tcard">Board Calculator</div><div class="tcard">Concrete Footings</div>',
        '<span class="tchip on">Board Calculator</span><span class="tchip">Joist Calculator</span>',
        '<div class="trow"><div class="tfield">Deck width</div><div class="tfield">Deck length</div></div><div class="tfield">Board face width / Gap</div>',
        '<div class="tcard">Estimated boards<br><span class="tmoney">35</span><br>Total board LF</div>',
        '<div class="tbtn">Use in Estimate</div><div class="tcard">Board result copied to estimate.</div>'
      ]}; return (map[k]||[])[n]||'';
  }
  function show(){step.textContent=(i+1)+' / '+steps.length;scene.innerHTML=scenes(key,i);cap.textContent=steps[i];bar.style.width=((i+1)/steps.length*100)+'%';pulse.style.animation='none';void pulse.offsetWidth;pulse.style.animation='tpulse 1.2s ease-out infinite';}
  function tick(){clearInterval(window._tutorialTimer);window._tutorialTimer=setInterval(function(){if(paused)return;i++;if(i>=steps.length){i=0}show()},3000)}
  function close(){clearInterval(window._tutorialTimer);ov.remove();document.body.style.overflow=''}
  ov.querySelector('.tclose').onclick=close;ov.onclick=function(e){if(e.target===ov)close()};
  ov.querySelector('.trestart').onclick=function(){i=0;show();tick()};ov.querySelector('.tpause').onclick=function(){paused=!paused;this.textContent=paused?'▶ '+(isPt?'Continuar':'Resume'):'Ⅱ '+(isPt?'Pausar':'Pause')};
  show();tick();
};
window.updateTutorialLanguage = function(){
  var langEl = document.getElementById('languageSelect') || document.querySelector('.lang-select');
  var isPt = langEl && String(langEl.value || '').toLowerCase().indexOf('pt') === 0;
  var map = {
    tutorialsTitle: isPt ? 'Vídeos Tutoriais' : 'Tutorial Videos',
    tutorialsSubtitle: isPt ? 'Guias visuais rápidos para aprender as principais funções do app.' : 'Quick visual guides to learn the main app functions.',
    tutorialsBadge: isPt ? 'Guias Rápidos' : 'Quick Guides',
    tutorialsNote: isPt ? 'Tutoriais visuais integrados funcionam diretamente dentro do app.' : 'Built-in visual tutorials work directly inside the app.'
  };
  Object.keys(map).forEach(function(id){var el=document.getElementById(id); if(el) el.textContent=map[id];});
  document.querySelectorAll('[data-tutorial-en]').forEach(function(el){el.textContent=isPt?el.getAttribute('data-tutorial-pt'):el.getAttribute('data-tutorial-en');});
};
document.addEventListener('change',function(e){if(e.target && e.target.classList.contains('lang-select')) setTimeout(window.updateTutorialLanguage,0);});
document.addEventListener('DOMContentLoaded',window.updateTutorialLanguage);
