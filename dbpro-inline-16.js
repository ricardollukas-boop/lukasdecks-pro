
(function(){
 if(window.__rw200)return; window.__rw200=true;
 const pt=()=>((window.currentLanguage||'en')==='pt'),T=(a,b)=>pt()?a:b,D=17000;
 const shell=(nav,body)=>`<div class="rapp"><div class="rapp-head"><div class="rapp-brand">DB Pro</div><div class="rapp-badge">${nav}</div></div><div class="rapp-nav"><span class="${nav==='Estimate'?'on':''}">New Estimate</span><span class="${nav==='Projects'?'on':''}">Projects</span><span class="${nav==='Invoice'?'on':''}">Invoice</span><span class="${nav==='Drawing'?'on':''}">Drawing</span></div><div class="rapp-body">${body}</div></div>`;
 const form=(title,rows,btn,nav='Estimate',tip='')=>shell(nav,`<div class="rpanel"><div class="rtitle">${title}</div>${rows.map(x=>`<div class="rfield"><span>${x[0]}</span><strong>${x[1]}</strong></div>`).join('')}<div class="rbtn">${btn}</div></div>${tip?`<div class="rtip">${tip}</div>`:''}<div class="rfinger" style="right:28px;bottom:${tip?'78':'28'}px"></div>`);
 function draw(mode){
  let parts=`<div class="rline" style="left:45px;top:125px;width:250px"></div><div class="rline" style="left:45px;top:125px;width:165px;transform:rotate(90deg)"></div>`;
  if(mode!=='line1')parts+=`<div class="rline" style="left:45px;top:290px;width:250px"></div><div class="rline" style="left:295px;top:125px;width:165px;transform:rotate(90deg)"></div><div class="rmeasure" style="left:145px;top:96px">16 ft</div><div class="rmeasure" style="left:8px;top:200px">12 ft</div>`;
  if(['beam','foot','joist','stairs','rotate','save'].includes(mode))parts+=`<div class="rbeam" style="left:58px;top:310px;width:225px"></div>`;
  if(['foot','joist','stairs','rotate','save'].includes(mode))parts+=`<div class="rfoot" style="left:60px;top:300px"></div><div class="rfoot" style="left:163px;top:300px"></div><div class="rfoot" style="left:266px;top:300px"></div>`;
  if(['joist','stairs','rotate','save'].includes(mode))parts+=`<div class="rjoist" style="left:90px;top:137px;height:142px"></div><div class="rjoist" style="left:135px;top:137px;height:142px"></div><div class="rjoist" style="left:180px;top:137px;height:142px"></div><div class="rjoist" style="left:225px;top:137px;height:142px"></div>`;
  if(['stairs','rotate','save'].includes(mode))parts+=`<div class="rstairs" style="left:${mode==='rotate'?'235':'220'}px;top:${mode==='rotate'?'245':'235'}px;transform:rotate(${mode==='rotate'?'18':'0'}deg)"></div>`;
  const active={line1:'Line',perimeter:'Line',beam:'Beam',foot:'Footing',joist:'Joist',stairs:'Stairs',rotate:'Stairs',save:'Save'}[mode];
  const tips={
   line1:T('Toque no ponto inicial e arraste. A primeira linha aparece enquanto o dedo se move.','Touch the start point and drag. The first line appears while the finger moves.'),
   perimeter:T('Continue conectado ao último ponto até fechar o perímetro. As medidas aparecem no desenho.','Continue from the last point until the perimeter closes. Measurements appear on the drawing.'),
   beam:T('Selecione Beam e posicione a viga no desenho.','Select Beam and place the beam on the drawing.'),
   foot:T('Selecione Footing e adicione os apoios um por um.','Select Footing and add supports one by one.'),
   joist:T('Selecione Joist e distribua as peças dentro da estrutura.','Select Joist and distribute members inside the structure.'),
   stairs:T('Crie a escada com as medidas definidas e coloque-a no deck.','Create stairs with defined dimensions and place them on the deck.'),
   rotate:T('Toque na escada pronta, arraste e gire a mesma escada.','Touch the finished stairs, drag, and rotate the same stairs.'),
   save:T('Revise o desenho completo e salve o projeto.','Review the complete drawing and save the project.')
  };
  return shell('Drawing',`<div class="rgrid"><div class="rtools">${['Line','Beam','Footing','Joist','Stairs','Save'].map(x=>`<div class="rtool ${x===active?'on':''}">${x}</div>`).join('')}</div>${parts}<div class="rfinger" style="left:${mode==='line1'?'282':mode==='beam'?'250':mode==='foot'?'264':mode==='joist'?'210':'260'}px;top:${mode==='line1'?'112':mode==='beam'?'296':mode==='foot'?'296':mode==='joist'?'180':'245'}px"></div><div class="rtip">${tips[mode]}</div></div>`);
 }
 const estimate=(final=false)=>shell('Estimate',`<div class="rpanel"><div class="rtitle">${final?'Suggested Price':'Cost Breakdown'}</div><div class="rtotal">${final?'US$ 5.480 (DEMO).00':'$3,920.00'}</div><div class="rfield"><span>Frame</span><strong>$960</strong></div><div class="rfield"><span>Deck boards</span><strong>$1,056</strong></div><div class="rfield"><span>Railings</span><strong>$2,940</strong></div><div class="rbtn">${final?'Save Estimate':'Calculate Price'}</div></div><div class="rtip">${final?T('Revise margem e preço final antes de apresentar ao cliente.','Review margin and final price before presenting it to the customer.'):T('Os custos mudam conforme as seleções reais do projeto.','Costs change with the real project selections.')}</div>`);
 const invoice=(done=false)=>shell('Invoice',`<div class="rdoc"><h2>INVOICE</h2><div class="rrow"><span>Customer</span><b>Cliente Exemplo</b></div><div class="rrow"><span>Projeto Demo 16 × 12</span><b>US$ 5.480 (DEMO)</b></div><div class="rrow"><span>Payment received</span><b>US$ 2.000 (DEMO)</b></div><div class="rrow"><span>Balance due</span><b>US$ 3.480 (DEMO)</b></div><div class="rbtn">${done?'Share / Save PDF':'Generate Invoice'}</div></div><div class="rfinger" style="right:30px;bottom:88px"></div><div class="rtip">${done?T('Agora salve ou compartilhe o PDF com o cliente.','Now save or share the PDF with the customer.'):T('Confira os valores antes de gerar o documento final.','Check the values before generating the final document.')}</div>`);
 const lessons={
  deck:{label:['Deck completo','Build Deck'],steps:[
   [T('Crie o projeto demonstrativo','Create the demo project'),T('Preencha cliente, tamanho e material.','Enter customer, size, and material.'),()=>form('New Estimate',[['Project','Projeto Demo 16 × 12'],['Customer','Cliente Exemplo'],['Material','Composite']], 'Open Drawing','Estimate',T('Comece preenchendo a obra fictícia of demonstração.','Start by filling in the fictional demo job.'))],
   [T('Desenhe a primeira linha','Draw the first line'),T('O dedo mostra onde tocar e arrastar.','The finger shows where to touch and drag.'),()=>draw('line1')],
   [T('Feche o perímetro','Close the perimeter'),T('Continue conectado e confira as medidas.','Continue connected and check measurements.'),()=>draw('perimeter')],
   [T('Adicione a beam','Add the beam'),T('Selecione Beam e posicione a viga.','Select Beam and place it.'),()=>draw('beam')],
   [T('Adicione os footings','Add footings'),T('Coloque os apoios um por um.','Place supports one by one.'),()=>draw('foot')],
   [T('Distribua os joists','Distribute joists'),T('Mostre a estrutura sendo formada.','Show the structure being formed.'),()=>draw('joist')],
   [T('Crie e posicione a escada','Create and place stairs'),T('A escada entra no desenho real.','The stairs enter the real drawing.'),()=>draw('stairs')],
   [T('Mova e gire a mesma escada','Move and rotate the same stairs'),T('Sem criar outra escada por cima.','Without creating another stair on top.'),()=>draw('rotate')],
   [T('Salve e envie ao orçamento','Save and send to estimate'),T('Finalize o desenho e conecte ao preço.','Finish the drawing and connect it to pricing.'),()=>draw('save')],
   [T('Revise o preço sugerido','Review suggested price'),T('Confira custos, margem e preço final.','Check costs, margin, and final price.'),()=>estimate(true)]
  ]},
  invoice:{label:['Invoice','Invoice'],steps:[
   [T('Abra Invoice','Open Invoice'),T('Comece por um projeto salvo.','Start from a saved project.'),()=>form('Invoice',[['Saved project','Projeto Demo 16 × 12'],['Customer','Cliente Exemplo'],['Contract total','US$ 5.480 (DEMO)']], 'Continue','Invoice',T('Selecione o projeto fictício of demonstração.','Select the fictional demo project.'))],
   [T('Adicione pagamento recebido','Add payment received'),T('Registre o valor pago durante o projeto.','Record the amount paid during the project.'),()=>form('Payments',[['Contract total','US$ 5.480 (DEMO)'],['Payment received','US$ 2.000 (DEMO)'],['Balance','US$ 3.480 (DEMO)']], 'Apply Payment','Invoice',T('O saldo é atualizado a partir do pagamento.','Balance updates from the payment.'))],
   [T('Revise o saldo','Review balance'),T('Confirme total, recebido e restante.','Confirm total, paid, and remaining.'),()=>estimate(false)],
   [T('Gere a invoice','Generate invoice'),T('Confira o documento antes do PDF.','Check the document before PDF.'),()=>invoice(false)],
   [T('Compartilhe o PDF','Share the PDF'),T('Finalize e envie ao cliente.','Finish and send to the customer.'),()=>invoice(true)]
  ]},
  estimate:{label:['Estimate','Estimate'],steps:[
   [T('Insira as medidas','Enter measurements'),T('Use dimensões reais do job.','Use real job dimensions.'),()=>form('Estimate',[['Width','16 ft'],['Length','12 ft'],['Railings','42 ft']], 'Continue','Estimate',T('As medidas alimentam os cálculos seguintes.','Measurements feed the next calculations.'))],
   [T('Selecione material','Select material'),T('Escolha composite e opções do projeto.','Choose composite and project options.'),()=>form('Materials',[['Deck boards','Composite'],['Joist spacing','12 in OC'],['Stairs','5 steps']], 'Calculate','Estimate',T('Cada escolha altera custos e preço.','Each choice changes costs and price.'))],
   [T('Confira custos','Review costs'),T('Materiais e mão de obra aparecem separados.','Materials and labor appear separately.'),()=>estimate(false)],
   [T('Defina o preço final','Set final price'),T('Revise margem antes de salvar.','Review margin before saving.'),()=>estimate(true)]
  ]},
  stairs:{label:['Stairs','Stairs'],steps:[
   [T('Defina as medidas','Set dimensions'),T('Width, tread depth e steps.','Width, tread depth, and steps.'),()=>form('Stairs',[['Width','48 in'],['Tread depth','10.5 in'],['Steps','5']], 'Create Stairs','Drawing',T('Preencha as medidas antes de criar.','Fill dimensions before creating.'))],
   [T('Crie a escada','Create stairs'),T('Veja a escada entrar no desenho.','See the stairs enter the drawing.'),()=>draw('stairs')],
   [T('Mova a escada pronta','Move finished stairs'),T('Toque e arraste a existente.','Touch and drag the existing one.'),()=>draw('stairs')],
   [T('Gire a mesma escada','Rotate the same stairs'),T('Ajuste sem duplicar.','Adjust without duplicating.'),()=>draw('rotate')],
   [T('Revise e salve','Review and save'),T('Confirme posição e orientação.','Confirm position and orientation.'),()=>draw('save')]
  ]}
 };
 let cur='deck',idx=0,timer=null,paused=false;
 function render(){const p=document.getElementById('tutorialsPage');if(!p)return;if(!p.querySelector('.rw-center'))build();const l=lessons[cur],s=l.steps[idx],pl=p.querySelector('.rw-player');p.querySelectorAll('.rw-pick').forEach(x=>x.classList.toggle('active',x.dataset.k===cur));pl.querySelector('.rw-screen').innerHTML=s[2]();pl.querySelector('.rw-bottom b').textContent=s[0];pl.querySelector('.rw-bottom p').textContent=s[1];pl.querySelector('.rw-progress i').style.width=((idx+1)/l.steps.length*100)+'%';pl.querySelector('.rw-count').textContent=(idx+1)+'/'+l.steps.length}
 function next(){idx=(idx+1)%lessons[cur].steps.length;render()}
 function play(){clearInterval(timer);if(!paused)timer=setInterval(next,D)}
 function build(){const p=document.getElementById('tutorialsPage');if(!p||p.querySelector('.rw-center'))return;const c=document.createElement('div');c.className='rw-center';c.innerHTML=`<div class="rw-picker"></div><div class="rw-player"><div class="rw-top"><span>DB Pro · Real Workflow Training</span><span>${T('Step a passo','Step by step')}</span></div><div class="rw-screen"></div><div class="rw-progress"><i></i></div><div class="rw-bottom"><b></b><p></p><div class="rw-controls"><button class="secondary rw-prev">‹</button><button class="primary rw-pause">${T('Pausar','Pause')}</button><button class="secondary rw-next">›</button><span class="rw-count"></span></div></div></div>`;p.appendChild(c);const pk=c.querySelector('.rw-picker');Object.keys(lessons).forEach(k=>{const b=document.createElement('button');b.className='rw-pick';b.dataset.k=k;b.textContent=(pt()?lessons[k].label[0]:lessons[k].label[1])+' · '+Math.floor(lessons[k].steps.length*D/60e3)+':'+String(Math.round((lessons[k].steps.length*D%60e3)/1000)).padStart(2,'0');b.onclick=()=>{cur=k;idx=0;paused=false;render();play()};pk.appendChild(b)});c.querySelector('.rw-next').onclick=()=>{next();play()};c.querySelector('.rw-prev').onclick=()=>{idx=(idx-1+lessons[cur].steps.length)%lessons[cur].steps.length;render();play()};c.querySelector('.rw-pause').onclick=e=>{paused=!paused;e.currentTarget.textContent=paused?'Play':T('Pausar','Pause');play()}}
 window.playTutorial=function(k){const m={'create-project':'deck','deck-drawing':'deck','create-invoice':'invoice','calculators':'estimate','payments-extras':'invoice','project-status':'estimate'};cur=m[k]||k||'deck';idx=0;paused=false;if(typeof showPage==='function')showPage('tutorials');render();play()};
 function init(){const p=document.getElementById('tutorialsPage');if(!p)return;const t=document.getElementById('tutorialsTitle'),s=document.getElementById('tutorialsSubtitle'),b=document.getElementById('tutorialsBadge');if(t)t.textContent=T('Treinamento of Fluxo Real','Real Workflow Training');if(s)s.textContent=T('Acompanhe cada função sendo usada do início ao fim, em uma única tela.','Watch each function used from start to finish in one single player.');if(b)b.textContent=T('Fluxo real','Real workflow');build();render();play()}
 document.addEventListener('DOMContentLoaded',()=>setTimeout(init,120));window.addEventListener('load',()=>setTimeout(init,350));
})();
