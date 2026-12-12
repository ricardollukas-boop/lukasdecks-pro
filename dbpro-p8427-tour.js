/* DB Pro P84.27.15 - Guided tours for every screen, like the first level of a game.
   - First time in the app: a welcome, then the tour of Home.
   - First time on any screen or tool: its tour starts by itself.
   - Any time later: the "?" at the top right of the screen starts it again.
   Each step lights up a real button of the screen. Steps whose button is not on
   screen are skipped. Texts in English, Portuguese and Spanish. */
(function(){
'use strict';
var K_DONE='dbp27TourDoneV1',K_SEEN='dbp27ToursSeenV2',K_OFF='dbp27TipsOffV1';
function $(id){return document.getElementById(id)}
function lang(){try{var l=String((window.__dbproLangChoice&&window.__dbproLangChoice())||localStorage.getItem('dbproLangChoice')||'en').toLowerCase();return l.indexOf('pt')===0?'pt':l.indexOf('es')===0?'es':'en'}catch(e){return 'en'}}
function T(a){return a[{en:0,pt:1,es:2}[lang()]]||a[0]}
function esc(v){return String(v).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function vis(el){if(!el)return false;var r=el.getBoundingClientRect();if(r.width<=0||r.height<=0)return false;var c=getComputedStyle(el);return c.visibility!=='hidden'&&c.display!=='none'}
function first(sel){var l=document.querySelectorAll(sel),i;for(i=0;i<l.length;i++)if(vis(l[i])&&!l[i].closest('.dbp-ed-lock'))return l[i];return null}
function edOk(k){try{var E=window.DBPRO_EDITION;return !E||E.isAllowed(k)}catch(e){return true}}
function edName(){try{var E=window.DBPRO_EDITION;return E&&E.info?E.info.name:'DB Pro'}catch(e){return 'DB Pro'}}
function gateOpen(){var g=$('trialGate');return !!(g&&vis(g))}
function page(){var ps=document.querySelectorAll('.page'),i;for(i=0;i<ps.length;i++){if(!ps[i].classList.contains('hidden')&&ps[i].getBoundingClientRect().height>0)return ps[i]}return null}
function toolId(){var v=document.querySelector('#calculatorPage .dbpro-tool-view.open');if(!v||!vis(v))return '';var p=first('#calculatorPage .dbpro-tool-view .dbpro-tool-panel');if(p)return String(p.id).replace('dbproPanel-','');return vis($('measureCalc'))||first('#calculatorPage .dbpro-measure-card')?'measureCalc':'tool'}
/* which tour belongs to what is on screen right now */
function key(){
 if(vis($('dbp27Real')))return 'real3d';
 if(vis($('dbproSafe3D')))return 'view3d';
 if(vis($('stairBlueprintOverlay')))return 'stairViewer';
 var p=page();if(!p)return '';
 if(p.id==='calculatorPage'){var t=toolId();return t?'tool:'+t:'tools'}
 return p.id;
}
function svg(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'}
var IC={
 estimate:svg('<path d="M6.5 3h8L19 7.5V19.5A1.5 1.5 0 0 1 17.5 21h-11A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>'),
 drawing:svg('<path d="M4 20l1.2-4.6L16.6 4a1.8 1.8 0 0 1 2.6 0l.8.8a1.8 1.8 0 0 1 0 2.6L8.6 18.8z"/><path d="m14.5 6 3.5 3.5"/>'),
 stairs:svg('<path d="M3.5 20h4.5v-4.5h4.5V11H17V6.5h3.5"/><path d="M3.5 20h17"/>'),
 team:svg('<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.4-3.2 2.8-5 6-5s5.6 1.8 6 5"/><path d="M15.5 5.6a3.2 3.2 0 0 1 0 5.8"/><path d="M17.5 14.8c2 .6 3.2 2.2 3.5 4.7"/>')
};

/* ---------- the tours: [selector or null, [title en,pt,es], [text en,pt,es]] ---------- */
var QM=[null,['The ? button','O botão ?','El botón ?'],['To see this tour again, tap the ? at the top right of the screen.','Para ver este passeio de novo, toque no ? no canto de cima, à direita da tela.','Para ver este recorrido otra vez, toca el ? arriba a la derecha de la pantalla.']];
var TOURS={
dashboardPage:[
 ['#dbp27Home .dbp27-primary',['Start here: New estimate','Comece aqui: Novo orçamento','Empieza aquí: Nuevo presupuesto'],['Answer a few questions and the app builds the price of the job.','Você responde poucas perguntas e o app monta o preço da obra.','Respondes pocas preguntas y la app arma el precio de la obra.']],
 ['#dbp27Home .dbp27-tile[data-go="drawing"]',['Deck drawing','Desenho do deck','Dibujo del deck'],['Draw the sides with your finger. The app gives the measures, the structure and a 3D view.','Desenhe os lados com o dedo. O app dá as medidas, a estrutura e a vista em 3D.','Dibuja los lados con el dedo. La app da las medidas, la estructura y la vista 3D.']],
 ['#dbp27Home .dbp27-tile[data-go="stairs"]',['Stairs','Escadas','Escaleras'],['Type the height. You get every riser, the stringer cut, a drawing and the cut list.','Digite a altura. Você recebe cada espelho, o corte da longarina, o desenho e a lista de cortes.','Escribe la altura. Recibes cada contrahuella, el corte de la zanca, el dibujo y la lista de cortes.']],
 ['#dbp27Home .dbp27-tile[data-go="invoice"]',['Invoice','Invoice','Factura'],['Turn the job into an invoice to charge the client.','Transforme a obra em uma invoice para cobrar o cliente.','Convierte la obra en una factura para cobrar al cliente.']],
 ['#dbp27Home .dbp27-tile[data-go="team"]',['Team hours','Horas da equipe','Horas del equipo'],['Log who worked each day and see how much to pay each person.','Marque quem trabalhou em cada dia e veja quanto pagar a cada pessoa.','Registra quién trabajó cada día y mira cuánto pagar a cada persona.']],
 ['#dbp27Bar [data-go="projects"]',['Projects','Projetos','Proyectos'],['Every job you save stays here. Open one to continue where you stopped.','Toda obra que você salva fica aqui. Abra uma para continuar de onde parou.','Cada obra que guardas queda aquí. Abre una para continuar donde lo dejaste.']],
 ['#dbp27Bar [data-go="tools"]',['Tools','Ferramentas','Herramientas'],['Quick calculators: deck area, boards, joists, concrete and more.','Calculadoras rápidas: área do deck, tábuas, joists, concreto e outras.','Calculadoras rápidas: área del deck, tablas, viguetas, concreto y más.']],
 ['#dbp27Bar [data-go="more"]',['More','Mais','Más'],['Payments, your company, tutorials and the rest of the app.','Pagamentos, sua empresa, tutoriais e o resto do app.','Pagos, tu empresa, tutoriales y el resto de la app.']],
 ['#dashboardPage .dbpro-p842196-help',['The ? button','O botão ?','El botón ?'],['Every screen has this ?. Tap it to see the tour of that screen again. The first time you open a screen, the tour starts by itself.','Toda tela tem este ?. Toque nele para ver de novo o passeio daquela tela. Na primeira vez que você abre uma tela, o passeio começa sozinho.','Cada pantalla tiene este ?. Tócalo para ver otra vez el recorrido de esa pantalla. La primera vez que abres una pantalla, empieza solo.']]
],
estimatePage:[
 ['#estimateModeDetailedBtn',['How do you charge?','Como você cobra?','¿Cómo cobras?'],['Choose "By item" to price each service, or "Fixed price" for one closed value.','Escolha "Por item" para dar preço a cada serviço, ou "Preço fechado" para um valor só.','Elige "Por ítem" para poner precio a cada servicio, o "Precio fijo" para un solo valor.']],
 ['#dbproEstProgress',['Five short steps','Cinco etapas curtas','Cinco pasos cortos'],['Project, deck, services, labor and notes. Tap a number to jump to that step.','Projeto, deck, serviços, mão de obra e notas. Toque num número para pular para a etapa.','Proyecto, deck, servicios, mano de obra y notas. Toca un número para saltar al paso.']],
 ['#project',['Job and client','Obra e cliente','Obra y cliente'],['Start with the name of the job, the address and the client.','Comece pelo nome da obra, o endereço e o cliente.','Empieza por el nombre de la obra, la dirección y el cliente.']],
 ['#estimatePage .estimate-summary',['Money summary','Resumo financeiro','Resumen financiero'],['It updates by itself while you fill in. Here you see the total and your profit.','Atualiza sozinho enquanto você preenche. Aqui aparecem o total e o seu lucro.','Se actualiza solo mientras completas. Aquí ves el total y tu ganancia.']],
 ['#dbp27EstOpen',['Proposal for the client','Proposta para o cliente','Propuesta para el cliente'],['Choose the payment schedule and what is not included, then tap here. The client can sign on the screen and you send the PDF. Your costs and profit never appear.','Escolha a forma de pagamento e o que não está incluído e toque aqui. O cliente pode assinar na tela e você envia o PDF. Seus custos e lucro nunca aparecem.','Elige la forma de pago y lo que no está incluido y toca aquí. El cliente puede firmar en la pantalla y envías el PDF. Tus costos y tu ganancia nunca aparecen.']],
 ['#estimatePage button.save-main',['Save the project','Salvar o projeto','Guardar el proyecto'],['Saving sends the job to Projects. From there you make the PDF, the invoice and the payments.','Salvar manda a obra para Projetos. De lá você faz o PDF, a invoice e os pagamentos.','Guardar envía la obra a Proyectos. Desde allí haces el PDF, la factura y los pagos.']],QM
],
drawingPage:[
 ['#dbp27Tools [data-draw-tool="side"]',['Side: draw the deck','Lado: desenhar o deck','Lado: dibujar el deck'],['With this on, drag your finger on the grid to draw each side. Each square is 1 foot.','Com ele ligado, arraste o dedo na grade para desenhar cada lado. Cada quadrado vale 1 pé.','Con esto activo, arrastra el dedo en la cuadrícula para dibujar cada lado. Cada cuadro es 1 pie.']],
 ['#dbp27Tools [data-draw-tool="edit"]',['Edit','Editar','Editar'],['Tap a line to change its measure, move it or delete it.','Toque numa linha para mudar a medida, mover ou apagar.','Toca una línea para cambiar su medida, moverla o borrarla.']],
 ['#dbproLedgerTool',['House','Casa','Casa'],['Select the side that touches the house and tap here. That side gets no railing and no fascia.','Selecione o lado que encosta na casa e toque aqui. Esse lado fica sem guarda-corpo e sem fascia.','Selecciona el lado que toca la casa y pulsa aquí. Ese lado queda sin barandilla ni fascia.']],
 ['#dbp27Start',['Start with a shape','Comece por um formato','Empieza por una forma'],['Rectangle, L shape or cut corners: type the width and the depth and the deck is drawn. Or draw each side by hand.','Retângulo, em L ou cantos cortados: digite a largura e a profundidade e o deck aparece desenhado. Ou desenhe cada lado à mão.','Rectángulo, en L o esquinas cortadas: escribe el ancho y el fondo y el deck queda dibujado. O dibuja cada lado a mano.']],
 ['#dbp27Struct',['Frame by the code','Estrutura pelo código','Estructura por el código'],['The app works out how many beams and posts the deck needs from the building code tables, places them for you, and warns when what is drawn does not pass.','O app calcula quantas vigas e postes o deck precisa pelas tabelas do código de construção, coloca para você e avisa quando o que está desenhado não passa.','La app calcula cuántas vigas y postes necesita el deck con las tablas del código de construcción, los coloca por ti y avisa cuando lo dibujado no cumple.']],
 ['#dbp27Tools [data-draw-tool="beam"]',['Beam, footings and stairs','Viga, sapatas e escada','Viga, zapatas y escalera'],['Tap the tool, then tap or drag on the drawing to place it. The stair can have a landing: turning left, right, to both sides or straight ahead.','Toque na ferramenta e depois toque ou arraste no desenho para colocar. A escada pode ter patamar: virando à esquerda, à direita, para os dois lados ou reto.','Toca la herramienta y luego toca o arrastra en el dibujo para colocarla. La escalera puede tener descanso: a la izquierda, a la derecha, a los dos lados o recto.']],
 ['#dbp27Tools [data-draw-tool="dimension"]',['Measures','Medidas','Medidas'],['Turns the length of every side on and off.','Liga e desliga o comprimento de todos os lados.','Enciende y apaga el largo de todos los lados.']],
 ['#dbp27Tools [data-detail="undo"]',['Undo','Desfazer','Deshacer'],['Removes the last thing you placed. Redo brings it back.','Remove a última coisa que você colocou. Refazer traz de volta.','Quita lo último que colocaste. Rehacer lo devuelve.']],
 ['#dbpro3DSafeButton',['3D','3D','3D'],['See the deck built, turn it with your finger and choose railing and colors.','Veja o deck montado, gire com o dedo e escolha guarda-corpo e cores.','Mira el deck armado, gíralo con el dedo y elige barandilla y colores.']],
 ['#dbproStructureButton',['Structure','Estrutura','Estructura'],['Joist spacing, beams, posts and footings of this deck.','Espaçamento dos joists, vigas, postes e sapatas deste deck.','Separación de viguetas, vigas, postes y zapatas de este deck.']],
 ['#dbproPlanButton',['Sheet','Folha','Hoja'],['The technical sheet with all the measures, ready to save or print.','A folha técnica com todas as medidas, pronta para salvar ou imprimir.','La hoja técnica con todas las medidas, lista para guardar o imprimir.']],
 ['#drawingPage button.primary.compact',['Send to estimate','Enviar para orçamento','Enviar al presupuesto'],['Takes the measures of the drawing to a new estimate.','Leva as medidas do desenho para um novo orçamento.','Lleva las medidas del dibujo a un nuevo presupuesto.']],QM
],
view3d:[
 ['[data-r3open]',['Realistic view for the client','Vista realista para o cliente','Vista realista para el cliente'],['Opens a photo-like 3D with a house that looks like the client’s. Good to show the finished job and save a picture.','Abre um 3D com cara de foto e uma casa parecida com a do cliente. Bom para mostrar o trabalho pronto e salvar uma imagem.','Abre un 3D con aspecto de foto y una casa parecida a la del cliente. Sirve para mostrar el trabajo terminado y guardar una imagen.']],
 [null,['Turn the deck','Gire o deck','Gira el deck'],['Drag one finger to turn. Use two fingers to zoom in and out.','Arraste um dedo para girar. Use dois dedos para aproximar e afastar.','Arrastra un dedo para girar. Usa dos dedos para acercar y alejar.']],
 ['#dbp273d',['What to show','O que mostrar','Qué mostrar'],['Finished, frame only or see-through. Choose the side you look from, the railing and the colors.','Pronto, só a estrutura ou transparente. Escolha de que lado olhar, o guarda-corpo e as cores.','Terminado, solo la estructura o transparente. Elige desde qué lado mirar, la barandilla y los colores.']]
],
real3d:[
 [null,['Show the finished job','Mostre o trabalho pronto','Muestra el trabajo terminado'],['Drag one finger to turn, two fingers to zoom. This is the view to show the client.','Arraste um dedo para girar e use dois para aproximar. É a vista para mostrar ao cliente.','Arrastra un dedo para girar y usa dos para acercar. Es la vista para mostrar al cliente.']],
 ['#dbp27Real [data-v="corner"]',['Ready-made angles','Ângulos prontos','Ángulos listos'],['Corner, front, side and top in one tap.','Canto, frente, lado e cima com um toque.','Esquina, frente, lado y arriba con un toque.']],
 ['#dbp27Real [data-r="house"]',['Make it look like the client’s house','Deixe parecida com a casa do cliente','Que se parezca a la casa del cliente'],['Siding or brick, colors, door, windows and how many floors.','Revestimento ou tijolo, cores, porta, janelas e quantos andares.','Revestimiento o ladrillo, colores, puerta, ventanas y cuántos pisos.']],
 ['#dbp27Real [data-r="colors"]',['Deck colors','Cores do deck','Colores del deck'],['Change the decking and railing colors to compare options with the client.','Troque a cor do piso e do guarda-corpo para comparar opções com o cliente.','Cambia el color del piso y la baranda para comparar opciones con el cliente.']],
 ['#dbp27Real [data-r="photo"]',['Save the picture','Salvar a foto','Guardar la foto'],['Saves or shares an image to send with the estimate.','Salva ou compartilha uma imagem para mandar junto com o orçamento.','Guarda o comparte una imagen para enviar con el presupuesto.']]
],
stairViewer:[
 ['.dbpro-stair-v3-toolbar [data-action="in"]',['Zoom','Zoom','Zoom'],['Zoom with these buttons or with two fingers. "Fit" shows the whole sheet again.','Amplie com estes botões ou com dois dedos. "Ajustar" mostra a folha inteira de novo.','Amplía con estos botones o con dos dedos. "Ajustar" muestra la hoja entera otra vez.']],
 ['.dbpro-stair-v3-toolbar [data-action="pdf"]',['Save and print','Salvar e imprimir','Guardar e imprimir'],['Save as PDF, print, send to someone or save as an image.','Salve em PDF, imprima, envie para alguém ou salve como imagem.','Guarda en PDF, imprime, envía a alguien o guarda como imagen.']]
],
projectsPage:[
 ['#projectCompactSearch',['Find a job','Achar uma obra','Buscar una obra'],['Search by job name, client or address.','Busque pelo nome da obra, cliente ou endereço.','Busca por nombre de la obra, cliente o dirección.']],
 ['#projectsPage .project-filter',['Filters','Filtros','Filtros'],['See only the jobs in progress, finished, paid or pending. The number shows how many.','Veja só as obras em andamento, finalizadas, pagas ou pendentes. O número mostra quantas são.','Mira solo las obras en curso, terminadas, pagadas o pendientes. El número dice cuántas son.']],
 ['#projectTable',['Your jobs','Suas obras','Tus obras'],['Tap a job to open it: estimate, drawing, invoice, payments and materials of that job.','Toque numa obra para abrir: orçamento, desenho, invoice, pagamentos e materiais dela.','Toca una obra para abrirla: presupuesto, dibujo, factura, pagos y materiales.']],
 ['#projectsPage .projects-backup-toggle',['Backup','Backup','Respaldo'],['Save a copy of your jobs or export them.','Guarde uma cópia das suas obras ou exporte.','Guarda una copia de tus obras o expórtalas.']],QM
],
invoicePage:[
 ['#invoiceProject',['Choose the job','Escolha a obra','Elige la obra'],['Pick a saved job and the client and values fill in by themselves. No saved job? Choose "Invoice without a saved job".','Escolha uma obra salva e o cliente e os valores se preenchem sozinhos. Não tem obra salva? Escolha "Fatura sem obra salva".','Elige una obra guardada y el cliente y los valores se completan solos. ¿Sin obra guardada? Elige "Factura sin obra guardada".']],
 ['#ivNewD',['Add what you are charging','Adicione o que está cobrando','Agrega lo que estás cobrando'],['Type the item and its value, then tap Add. Discount and tax are right below.','Digite o item e o valor e toque em Adicionar. Desconto e imposto ficam logo abaixo.','Escribe el ítem y su valor y toca Agregar. Descuento e impuesto están justo abajo.']],
 ['#ivDep',['Deposit and due date','Sinal e vencimento','Anticipo y vencimiento'],['Ask for a deposit with one tap (30% or 50%) and choose when the invoice is due.','Peça um sinal com um toque (30% ou 50%) e escolha o vencimento da fatura.','Pide un anticipo con un toque (30% o 50%) y elige cuándo vence la factura.']],
 ['#ivPay',['How the client pays','Como o cliente paga','Cómo paga el cliente'],['Write your Zelle, check or cash instructions once. They stay saved for the next invoices.','Escreva uma vez o seu Zelle, cheque ou dinheiro. Fica salvo para as próximas faturas.','Escribe una vez tu Zelle, cheque o efectivo. Queda guardado para las próximas facturas.']],
 ['#ivLang',['Language of the invoice','Idioma da fatura','Idioma de la factura'],['The invoice can be in English for your client even if you use the app in another language.','A fatura pode sair em inglês para o seu cliente mesmo com o app em português.','La factura puede salir en inglés para tu cliente aunque uses la app en español.']],
 ['#dbp27InvPdf',['Make the PDF','Gerar o PDF','Generar el PDF'],['Opens the print screen. Choose "Save as PDF" and send the file.','Abre a tela de impressão. Escolha "Salvar como PDF" e envie o arquivo.','Abre la pantalla de impresión. Elige "Guardar como PDF" y envía el archivo.']],
 ['#dbp27InvShare',['Send as a message','Enviar por mensagem','Enviar por mensaje'],['Sends the invoice summary by WhatsApp, text or e-mail.','Envia o resumo da fatura por WhatsApp, mensagem ou e-mail.','Envía el resumen de la factura por WhatsApp, mensaje o correo.']],QM
],
paymentsPage:[
 ['#payAddTop',['Record a payment','Registrar pagamento','Registrar pago'],['Each time the client pays, record it here: job, amount and date.','Cada vez que o cliente pagar, registre aqui: obra, valor e data.','Cada vez que el cliente pague, regístralo aquí: obra, monto y fecha.']],
 ['#payFilter',['Status','Status','Estado'],['See only what is pending, partly paid or paid.','Veja só o que está pendente, parcial ou pago.','Mira solo lo pendiente, parcial o pagado.']],
 ['#payProjectList',['Job by job','Obra por obra','Obra por obra'],['How much each job is worth, how much came in and how much is left.','Quanto vale cada obra, quanto já entrou e quanto falta.','Cuánto vale cada obra, cuánto entró y cuánto falta.']],QM
],
crewtimePage:[
 ['#dbpTeam .tabs [data-v="mine"]',['My crew','Minha equipe','Mi equipo'],['The people who work with you. You log their hours yourself.','Quem trabalha com você. Você mesmo marca as horas.','Quienes trabajan contigo. Tú registras las horas.']],
 ['#dbpTeam [data-a="newP"]',['Add a person','Adicionar pessoa','Agregar persona'],['Name and how you pay: by hour or by day. Do this once for each person.','Nome e como você paga: por hora ou por dia. Faça uma vez para cada pessoa.','Nombre y cómo pagas: por hora o por día. Hazlo una vez por persona.']],
 ['#dbpTeam [data-a="saveDay"]',['Save the hours','Salvar as horas','Guardar las horas'],['Set clock in, lunch and clock out once, uncheck who was absent and save.','Coloque entrada, almoço e saída uma vez, desmarque quem faltou e salve.','Pon entrada, almuerzo y salida una vez, desmarca quien faltó y guarda.']],
 ['#dbpTeam .tabs [data-v="others"]',['Other crews','Outras equipes','Otros equipos'],['Crews you send to a job without you. The leader gets a link to the free DB Crew app, logs the day with absences and photos, and you approve.','Equipes que você manda para a obra sem você. O líder recebe um link do app DB Crew (grátis, sem conta), marca o dia com faltas e fotos, e você aprova.','Equipos que envías a la obra sin ti. El líder envía las horas por un enlace.']],
 ['#dbpTeam .tabs [data-v="info"]',['Reports','Relatórios','Informes'],['Hours, absences and how much to pay, by week, fortnight or month. Also: overtime, hours per job, mark who was paid, send each person their summary, PDF and spreadsheet.','Horas, faltas e quanto pagar, por semana, quinzena ou mês. Também: hora extra, horas por obra, marcar quem já foi pago, enviar o resumo para cada pessoa, PDF e planilha.','Horas, faltas y cuánto pagar, por semana, quincena o mes. También: horas extra, horas por obra, marcar quién fue pagado, enviar el resumen a cada persona, PDF y hoja.']],QM
],
materialAgendaPage:[
 ['#dbproMcProject',['Choose the job','Escolha a obra','Elige la obra'],['The material list belongs to one job. Choose it or create a new one.','A lista de materiais é de uma obra. Escolha a obra ou crie uma nova.','La lista de materiales es de una obra. Elígela o crea una nueva.']],
 ['.dbpro-mc-add-main',['Add','Adicionar','Agregar'],['Add materials, notes or deliveries to this job.','Adicione materiais, anotações ou entregas a esta obra.','Agrega materiales, notas o entregas a esta obra.']],
 ['[data-action="filter-buy"]',['Shopping list','Lista de compra','Lista de compras'],['Everything that still has to be bought, in one list.','Tudo o que ainda precisa ser comprado, em uma lista.','Todo lo que falta comprar, en una lista.']],
 ['#dbproMcUpcoming',['Next deliveries','Próximas entregas','Próximas entregas'],['What arrives in the next days, so nothing is missing at the job.','O que chega nos próximos dias, para não faltar nada na obra.','Lo que llega en los próximos días, para que no falte nada.']],QM
],
deckprofitPage:[
 ['#dpLength',['Deck size','Tamanho do deck','Tamaño del deck'],['Type length and width. Fractions work: 12 ft 4 in.','Digite comprimento e largura. Aceita fração: 12 ft 4 in.','Escribe largo y ancho. Acepta fracciones: 12 ft 4 in.']],
 ['#dpFrameRate',['Your prices','Seus preços','Tus precios'],['How much you charge for each service: frame, decking, fascia, railing, steps and footings.','Quanto você cobra por cada serviço: frame, piso, fascia, guarda-corpo, degraus e sapatas.','Cuánto cobras por cada servicio: estructura, piso, fascia, barandilla, escalones y zapatas.']],
 ['#dpHelpers',['Your crew','Sua equipe','Tu equipo'],['How many helpers, how much you pay them and how many days the job takes.','Quantos ajudantes, quanto você paga e quantos dias dura a obra.','Cuántos ayudantes, cuánto les pagas y cuántos días dura la obra.']],
 ['#deckprofitPage .profit-summary',['The result','O resultado','El resultado'],['What you charge, what the crew costs and what is left for you.','Quanto você cobra, quanto custa a equipe e quanto sobra para você.','Lo que cobras, lo que cuesta el equipo y lo que te queda.']],QM
],
actualprofitPage:[
 ['#apRevenue',['What came in','O que entrou','Lo que entró'],['When the job ends, type how much you received.','Quando a obra terminar, digite quanto você recebeu.','Cuando termine la obra, escribe cuánto recibiste.']],
 ['#apCrewCost',['What it cost','O que custou','Lo que costó'],['Crew, materials, travel and other costs of the job.','Equipe, materiais, deslocamento e outros custos da obra.','Equipo, materiales, traslado y otros costos de la obra.']],
 ['#apWarning',['Estimated against real','Estimado contra real','Estimado contra real'],['The app compares the profit you expected with the profit you really made.','O app compara o lucro que você esperava com o lucro que realmente teve.','La app compara la ganancia que esperabas con la que realmente tuviste.']],
 ['#actualprofitPage button.primary',['Save','Salvar','Guardar'],['Saved results stay at the bottom of this screen.','Os resultados salvos ficam no fim desta tela.','Los resultados guardados quedan al final de esta pantalla.']],QM
],
profilePage:[
 ['#profileCompany',['Your company','Sua empresa','Tu empresa'],['Name, phone and address. They appear on every estimate and invoice.','Nome, telefone e endereço. Eles aparecem em todo orçamento e invoice.','Nombre, teléfono y dirección. Aparecen en cada presupuesto y factura.']],
 ['#profileLogoFile',['Logo','Logo','Logo'],['Choose the image of your logo to put on the PDFs.','Escolha a imagem do seu logo para sair nos PDFs.','Elige la imagen de tu logo para los PDF.']],
 ['#profileTerms',['Terms','Termos','Términos'],['A text that goes at the end of the estimate: payment terms, warranty, thanks.','Um texto que vai no fim do orçamento: forma de pagamento, garantia, agradecimento.','Un texto al final del presupuesto: forma de pago, garantía, agradecimiento.']],
 ['#profilePage .card button.primary',['Save','Salvar','Guardar'],['Save once. You can change it whenever you want.','Salve uma vez. Dá para mudar quando quiser.','Guarda una vez. Puedes cambiarlo cuando quieras.']],
 ['#dbpBk',['Cloud backup','Backup na nuvem','Respaldo en la nube'],['Keeps a copy of your data in your account, in case you change phones.','Guarda uma cópia dos seus dados na sua conta, caso você troque de celular.','Guarda una copia de tus datos en tu cuenta, por si cambias de teléfono.']],QM
],
companiesPage:[
 ['#companyName',['Companies you work for','Empresas para quem você trabalha','Empresas para las que trabajas'],['Register the contractors and companies that hire you.','Cadastre as construtoras e empresas que contratam você.','Registra las constructoras y empresas que te contratan.']],
 ['#companiesPage button.primary',['Save','Salvar','Guardar'],['After saving, you can choose the company in the estimate and in the invoice.','Depois de salvar, dá para escolher a empresa no orçamento e na invoice.','Después de guardar, puedes elegir la empresa en el presupuesto y en la factura.']],
 ['#companiesList',['Saved companies','Empresas salvas','Empresas guardadas'],['Tap one to edit or delete it.','Toque em uma para editar ou excluir.','Toca una para editarla o eliminarla.']],QM
],
tutorialsPage:[
 ['#dbp27Learn .hero',['From the beginning','Do início','Desde el inicio'],['The welcome and the tour of the home screen again.','As boas-vindas e o passeio pela tela inicial de novo.','La bienvenida y el recorrido por la pantalla de inicio otra vez.']],
 ['#dbp27Learn .show',['Show me','Me mostre','Muéstrame'],['Opens that part of the app and points at each button.','Abre aquela parte do app e aponta cada botão.','Abre esa parte de la app y señala cada botón.']],
 ['#dbp27Learn .crew',['DB Crew','DB Crew','DB Crew'],['How your leaders send the hours from their phone.','Como os seus líderes mandam as horas pelo celular.','Cómo tus líderes envían las horas desde su teléfono.']]
],
tools:[
 ['#dbp27ToolsHome .dbp27-th-card',['Calculators','Calculadoras','Calculadoras'],['They are grouped by subject. Tap one to open it.','Estão separadas por assunto. Toque em uma para abrir.','Están agrupadas por tema. Toca una para abrirla.']],
 ['#dbp27ToolsHome [data-tool="stairs"]',['The most complete: stairs','A mais completa: escadas','La más completa: escaleras'],['Measures, drawing and cut list of the stairs.','Medidas, desenho e lista de cortes da escada.','Medidas, dibujo y lista de cortes de la escalera.']],QM
],
'tool:stairs':[
 ['#stTotalRiseWhole',['Height','Altura','Altura'],['Measure from the top of the frame to the ground, without the deck board. Whole inches here, the fraction beside it.','Meça do topo do frame até o chão, sem a tábua do deck. Polegadas inteiras aqui, a fração ao lado.','Mide desde arriba del frame hasta el suelo, sin la tabla del deck. Pulgadas enteras aquí, la fracción al lado.']],
 ['#stDeckThickness',['Deck board','Tábua do deck','Tabla del deck'],['Choose the thickness of the board. The app adds it to the height.','Escolha a espessura da tábua. O app soma na altura.','Elige el espesor de la tabla. La app lo suma a la altura.']],
 ['#stAutoRisers',['Automatic','Automático','Automático'],['The app chooses how many risers. You can type another number.','O app escolhe quantos espelhos. Você pode digitar outro número.','La app elige cuántas contrahuellas. Puedes escribir otro número.']],
 ['#stSmartSummary',['Summary','Resumo','Resumen'],['Risers, height of each one, treads, pitch and stringer length.','Espelhos, altura de cada um, pisadas, inclinação e comprimento da longarina.','Contrahuellas, altura de cada una, huellas, inclinación y largo de la zanca.']],
 ['#dbp27StDraw',['Drawing','Desenho','Dibujo'],['Tap the drawing to enlarge, save as PDF or print.','Toque no desenho para ampliar, salvar em PDF ou imprimir.','Toca el dibujo para ampliar, guardar en PDF o imprimir.']],
 ['#stCutList',['Cut list','Lista de cortes','Lista de cortes'],['How many stringers, what to mark on the square and how many boards.','Quantas longarinas, o que marcar no esquadro e quantas tábuas.','Cuántas zancas, qué marcar en la escuadra y cuántas tablas.']],
 ['#stUseEstimate',['Use in estimate','Usar no orçamento','Usar en presupuesto'],['Sends the number of steps to the estimate.','Leva a quantidade de degraus para o orçamento.','Lleva la cantidad de escalones al presupuesto.']],QM
],
'tool:measureCalc':[
 ['#dbproPanel-measureCalc .cc-screen',['Construction calculator','Calculadora de construção','Calculadora de construcción'],['Add and subtract feet, inches and fractions, the way you read the tape.','Some e subtraia pés, polegadas e frações, do jeito que você lê na trena.','Suma y resta pies, pulgadas y fracciones, como lees la cinta.']],
 ['#dbproPanel-measureCalc .cc-units',['Feet and inches','Pés e polegadas','Pies y pulgadas'],['Type the number and then tap Feet or In. Example: 12, Feet, 4, In.','Digite o número e depois toque em Pés ou Pol. Exemplo: 12, Pés, 4, Pol.','Escribe el número y luego toca Pies o Pulg. Ejemplo: 12, Pies, 4, Pulg.']],
 ['#dbproPanel-measureCalc .cc-fracs',['Fractions','Frações','Fracciones'],['Tap the fraction to add it to the measure: 1/2, 1/4, 1/8, 1/16.','Toque na fração para juntar à medida: 1/2, 1/4, 1/8, 1/16.','Toca la fracción para sumarla a la medida: 1/2, 1/4, 1/8, 1/16.']],
 ['#dbproPanel-measureCalc .cc-result',['Result','Resultado','Resultado'],['The answer comes in feet and inches with the fraction, and also in decimal.','A resposta sai em pés e polegadas com a fração, e também em decimal.','La respuesta sale en pies y pulgadas con la fracción, y también en decimal.']],
 ['#dbproToolBack',['Back','Voltar','Volver'],['Returns to the list of tools.','Volta para a lista de ferramentas.','Vuelve a la lista de herramientas.']],QM
]
};
/* the small calculators share one tour: fill in, read the result, go back */
var TOOL_INTRO={
 quickStairs:['Only how many risers and the height of each. For the drawing and the cut list, use the Stair designer.','Só a quantidade de espelhos e a altura de cada um. Para desenho e lista de cortes, use o Projetista de escadas.','Solo cuántas contrahuellas y su altura. Para dibujo y lista de cortes, usa el Diseñador de escaleras.'],
 deckArea:['Gives the square feet of the deck from length and width.','Dá a metragem quadrada do deck pelo comprimento e largura.','Da los pies cuadrados del deck por largo y ancho.'],
 boards:['Tells how many deck boards to buy, with gap and waste.','Diz quantas tábuas de piso comprar, com vão e desperdício.','Dice cuántas tablas comprar, con separación y desperdicio.'],
 joists:['Tells how many joists, from the length and the spacing.','Diz quantos joists, pelo comprimento e pelo espaçamento.','Dice cuántas viguetas, por el largo y la separación.'],
 railing:['Tells how many railing sections for the length you have.','Diz quantas seções de guarda-corpo para o comprimento que você tem.','Dice cuántas secciones de barandilla para el largo que tienes.'],
 concrete:['Tells how many 80 lb bags of concrete for the footings.','Diz quantos sacos de 80 lb de concreto para as sapatas.','Dice cuántas bolsas de 80 lb de concreto para las zapatas.'],
 linear:['Multiplies quantity by length to give the linear feet.','Multiplica quantidade por comprimento para dar os pés lineares.','Multiplica cantidad por largo para dar los pies lineales.'],
 profit:['Shows the balance of the job after paying the crew.','Mostra o saldo da obra depois de pagar a equipe.','Muestra el saldo de la obra después de pagar al equipo.'],
 materialPlanner:['The shopping list and the deliveries of each job.','A lista de compras e as entregas de cada obra.','La lista de compras y las entregas de cada obra.']
};
function toolTour(id){
 var name=(($('dbproToolTitle')||{}).textContent||'').trim()||T(['This tool','Esta ferramenta','Esta herramienta']);
 var intro=TOOL_INTRO[id]||['Fill in the fields and read the result.','Preencha os campos e leia o resultado.','Completa los campos y lee el resultado.'];
 var P='#dbproPanel-'+id+' ';
 return [
  [null,[name,name,name],intro],
  [P+'input:not([type=hidden]), '+P+'select',['Fill in','Preencha','Completa'],['Type your measures here. Fractions work, like 12 ft 4 1/2 in.','Digite suas medidas aqui. Aceita fração, como 12 ft 4 1/2 in.','Escribe tus medidas aquí. Acepta fracciones, como 12 ft 4 1/2 in.']],
  [P+'.result, '+P+'.note, '+P+'[id$="Result"]',['Result','Resultado','Resultado'],['The result appears here as soon as you type.','O resultado aparece aqui assim que você digita.','El resultado aparece aquí en cuanto escribes.']],
  ['#dbproToolBack',['Back','Voltar','Volver'],['Returns to the list of tools.','Volta para a lista de ferramentas.','Vuelve a la lista de herramientas.']],QM];
}
function stepsFor(k){if(TOURS[k])return TOURS[k];if(k.indexOf('tool:')===0)return toolTour(k.slice(5));return null}

/* ---------- welcome (first time in the app) ---------- */
function welcome(){
 closeAll();
 var o=document.createElement('div');o.id='dbp27Welcome';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 var rows=[
  ['estimate',['Estimate','Orçamento','Presupuesto'],['Price a deck and send it to the client.','Calcule o preço do deck e mande para o cliente.','Calcula el precio del deck y envíalo al cliente.']],
  ['drawing',['Deck drawing','Desenho do deck','Dibujo del deck'],['Draw it with your finger, check the structure by code and show the client a realistic 3D.','Desenhe com o dedo, confira a estrutura pelo código e mostre ao cliente um 3D realista.','Dibújalo con el dedo, revisa la estructura según el código y muestra al cliente un 3D realista.']],
  ['stairs',['Stairs','Escadas','Escaleras'],['Exact measures, drawing and cut list.','Medidas exatas, desenho e lista de cortes.','Medidas exactas, dibujo y lista de cortes.']],
  ['team',['Team and DB Crew','Equipe e DB Crew','Equipo y DB Crew'],['Log the crew hours, or let your leaders send them from their phone with DB Crew.','Marque as horas da equipe, ou deixe os líderes mandarem pelo celular com o DB Crew.','Registra las horas del equipo, o deja que tus líderes las envíen desde el teléfono con DB Crew.']]
 ];
 rows=rows.filter(function(r){return edOk(r[0]==='team'?'team':r[0])});
 o.innerHTML='<div class="w-box"><div class="w-kicker">'+esc(edName())+'</div><h2>'+esc(T(['Welcome! Here is what you can do','Bem-vindo! Veja o que dá para fazer','¡Bienvenido! Mira lo que puedes hacer']))+'</h2>'+
  rows.map(function(r){return '<div class="w-row"><span class="w-ico">'+IC[r[0]]+'</span><span><b>'+esc(T(r[1]))+'</b><small>'+esc(T(r[2]))+'</small></span></div>'}).join('')+
  '<button type="button" class="w-go">'+esc(T(['Show me where everything is','Mostrar onde fica cada coisa','Muéstrame dónde está cada cosa']))+'<small>'+esc(T(['1 minute','1 minuto','1 minuto']))+'</small></button>'+
  '<button type="button" class="w-skip">'+esc(T(['Not now','Agora não','Ahora no']))+'</button></div>';
 o.addEventListener('click',function(e){if(e.target.closest('.w-go')){o.remove();set(K_DONE,'1');markSeen('dashboardPage');run('dashboardPage',true)}else if(e.target.closest('.w-skip')){o.remove();set(K_DONE,'1');markSeen('dashboardPage')}});
 document.body.appendChild(o);
}

/* ---------- the tour engine ---------- */
var TEXT_PAGES={dashboardPage:1,estimatePage:1,crewtimePage:1,deckprofitPage:1,projectsPage:1,drawingPage:1,paymentsPage:1,invoicePage:1,actualprofitPage:1,companiesPage:1,materialAgendaPage:1};
function hasText(k){return !!TEXT_PAGES[k]&&typeof window.dbproOpenHelp==='function'}
var cur=null,idx=0,auto=false,onMove=null;
function closeAll(){['dbp27Welcome','dbp27TourShade','dbp27TourHole','dbp27TourCard'].forEach(function(id){var e=$(id);if(e)e.remove()});if(onMove){window.removeEventListener('resize',onMove);window.removeEventListener('scroll',onMove,true);onMove=null}cur=null}
function run(k,isAuto){
 var steps=stepsFor(k);if(!steps)return false;
 closeAll();var h=$('dbpHelp');if(h)h.remove();
 cur={key:k,steps:steps.filter(function(s){return !s[0]||first(s[0])})};
 if(cur.steps.length<2&&!(cur.steps[0]&&cur.steps[0][0])){cur=null;return false}
 auto=!!isAuto;idx=0;
 var shade=document.createElement('div');shade.id='dbp27TourShade';
 var hole=document.createElement('div');hole.id='dbp27TourHole';
 var card=document.createElement('div');card.id='dbp27TourCard';card.setAttribute('role','dialog');card.setAttribute('aria-live','polite');
 document.body.appendChild(shade);document.body.appendChild(hole);document.body.appendChild(card);
 card.addEventListener('click',function(e){var b=e.target.closest('[data-t]');if(!b||!cur)return;var a=b.getAttribute('data-t');
  if(a==='next'){if(idx>=cur.steps.length-1)closeAll();else{idx++;show()}}
  else if(a==='back'){if(idx>0){idx--;show()}}
  else if(a==='off'){set(K_OFF,'1');closeAll()}
  else if(a==='text'){var pk=cur.key;closeAll();try{window.dbproOpenHelp(pk)}catch(_){}}
  else closeAll()});
 onMove=function(){place(false)};window.addEventListener('resize',onMove);window.addEventListener('scroll',onMove,true);
 setTimeout(show,120);return true;
}
function show(){
 var card=$('dbp27TourCard');if(!card||!cur)return;
 var s=cur.steps[idx],n=cur.steps.length,last=idx===n-1;
 card.innerHTML='<div class="t-count">'+(idx+1)+' / '+n+'</div><h3>'+esc(T(s[1]))+'</h3><p>'+esc(T(s[2]))+'</p><div class="t-acts">'+
  (idx>0?'<button type="button" class="t-back" data-t="back">'+esc(T(['Back','Voltar','Atrás']))+'</button>':'<button type="button" class="t-back" data-t="skip">'+esc(T(['Skip','Pular','Saltar']))+'</button>')+
  '<button type="button" class="t-next" data-t="next">'+esc(last?T(['Got it','Entendi','Entendido']):T(['Next','Próximo','Siguiente']))+'</button></div>'+
  (last&&hasText(cur.key)?'<button type="button" class="t-done" data-t="text">'+esc(T(['Read the full explanation','Ler a explicação completa','Leer la explicación completa']))+'</button>':'')+
  (auto&&idx===0&&cur.key!=='dashboardPage'?'<button type="button" class="t-done" data-t="off">'+esc(T(['Do not start tours by themselves','Não começar passeios sozinho','No empezar recorridos solo']))+'</button>':'');
 var el=s[0]?first(s[0]):null;
 if(el){var r=el.getBoundingClientRect(),vh=window.innerHeight;if(r.height>vh*.45){try{el.scrollIntoView({block:'start'});window.scrollBy(0,-110)}catch(e){}}else if(r.top<80||r.bottom>vh-250){try{el.scrollIntoView({block:'center',inline:'nearest'})}catch(e){}}}
 place();setTimeout(place,260);
}
function place(){
 var hole=$('dbp27TourHole'),card=$('dbp27TourCard');if(!hole||!card||!cur)return;
 var s=cur.steps[idx],el=s[0]?first(s[0]):null,vh=window.innerHeight,vw=window.innerWidth,ch=card.offsetHeight||190;
 card.style.left='12px';card.style.right='12px';card.style.bottom='auto';
 if(!el){hole.style.cssText='left:'+(vw/2)+'px;top:'+(vh*.3)+'px;width:0;height:0;';card.style.top=Math.max(80,(vh-ch)/2)+'px';return}
 var r=el.getBoundingClientRect(),pad=6,top=Math.max(4,r.top-pad),bot=Math.min(vh-4,r.bottom+pad,r.height>vh*.45?Math.max(4,r.top-pad)+210:1e9), /* a tall block is lit by its top part only, so the text still fits */left=Math.max(4,r.left-pad),right=Math.min(vw-4,r.right+pad);
 hole.style.cssText='left:'+left+'px;top:'+top+'px;width:'+Math.max(0,right-left)+'px;height:'+Math.max(0,bot-top)+'px;';
 var below=vh-bot,above=top;
 if(below>=ch+20)card.style.top=(bot+12)+'px';
 else if(above>=ch+20)card.style.top=(top-ch-12)+'px';
 else card.style.top=Math.max(8,vh-ch-10)+'px';
}

/* ---------- first visit: the tour starts by itself ---------- */
function seen(){try{return JSON.parse(get(K_SEEN)||'{}')||{}}catch(e){return {}}}
function markSeen(k){var s=seen();s[k]=1;set(K_SEEN,JSON.stringify(s))}
function busy(){return !!($('dbp27Welcome')||$('dbp27TourCard')||$('dbpHelp')||$('dbp27StSheet')||$('dbpBkAsk')||$('dbp27News')||gateOpen())}
var lastKey='',timer=null;
function watch(){
 ensureQ();
 var k=key();if(!k||k===lastKey)return;lastKey=k;clearTimeout(timer);
 if(get(K_DONE)!=='1'||get(K_OFF)==='1'||seen()[k]||!stepsFor(k))return;
 timer=setTimeout(function(){if(key()!==k||busy())return;if(run(k,true))markSeen(k)},1000);
}

/* ---------- the "?" shows the tour again ---------- */
function ensureQ(){
 var p=page();if(!p||p.id==='dashboardPage')return;
 var k=key();if(!stepsFor(k))return;
 if(p.id==='calculatorPage'&&k.indexOf('tool:')===0){ /* inside a tool: the ? sits beside its title */
  var head=p.querySelector('.dbpro-tool-view-head');if(head&&!head.querySelector('.dbp27-qm')){var b=mk();head.appendChild(b)}return}
 if(first('#'+p.id+' .dbpro-p842196-help'))return;
 if(!p.querySelector(':scope > .dbp27-qm-row')){var row=document.createElement('div');row.className='dbp27-qm-row';row.appendChild(mk());p.insertBefore(row,p.firstChild)}
}
function mk(){var b=document.createElement('button');b.type='button';b.className='dbp27-qm';b.setAttribute('aria-label',T(['How to use this screen','Como usar esta tela','Cómo usar esta pantalla']));b.textContent='?';return b}
/* The ? of every screen starts the tour of that screen. Listening on window, before the app's own handlers. */
window.addEventListener('click',function(e){
 var q=e.target.closest&&e.target.closest('.dbp27-qm, .dbpro-p842196-help');if(!q)return;
 var k=key();if(!stepsFor(k))return; /* no tour for this screen: the app's own help opens as before */
 e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();
 run(k,false);
},true);

/* ---------- start ---------- */
function maybeWelcome(){
 if(get(K_DONE)==='1'||busy())return false;
 var p=page();if(!p||p.id!=='dashboardPage'||!vis($('dbp27Home')))return false;
 welcome();return true;
}
var tries=0;
(function wait(){if(get(K_DONE)==='1')return;maybeWelcome();if(++tries<240)setTimeout(wait,1000)})();
setInterval(watch,600);
window.DBPRO_TOUR={start:function(){set(K_OFF,'0');try{window.DBPRO_SIMPLE_NAV.go('home')}catch(e){}setTimeout(welcome,300)},run:run,key:key,keys:function(){return Object.keys(TOURS)},reset:function(){try{localStorage.removeItem(K_DONE);localStorage.removeItem(K_SEEN);localStorage.removeItem(K_OFF)}catch(e){}}};
})();
