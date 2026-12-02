
async function shareText(title,text){
 if(navigator.share){try{await navigator.share({title,text});return}catch(e){if(e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(text);appAlert('Copied. You can paste it into WhatsApp or email.')}catch(e){appAlert(text)}
}
function shareCurrentEstimate(){shareText('Estimate',currentEstimateText())}
function shareInvoice(){
 const text=`${getProfile().company||'Your Company'}\nINVOICE #${document.getElementById('invoiceNumber')?.value||''}\nCustomer: ${document.getElementById('invoiceCustomerName')?.value||'—'}\nProject: ${document.getElementById('invoiceProjectName')?.value||'—'}\nTotal: ${document.getElementById('invTotal')?.textContent||'$0'}\nBalance Due: ${document.getElementById('invBalance')?.textContent||'$0'}`;
 shareText('Invoice',text)
}
window.addEventListener('load',loadProfile);


function dpNum(id){return Math.max(0,parseMeasure(document.getElementById(id)?.value)||0)}
function dpMoney(n){return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n||0)}
function calcDeckProfit(){syncDpAutoScope();
  const area=dpNum('dpLength')*dpNum('dpWidth');
  const price=area*dpNum('dpFrameRate')+area*dpNum('dpDeckRate')+
    dpNum('dpFootings')*dpNum('dpFootingRate')+dpNum('dpFasciaLf')*dpNum('dpFasciaRate')+
    dpNum('dpRailLf')*dpNum('dpRailRate')+dpNum('dpSteps')*dpNum('dpStepRate');
  const hours=dpNum('dpHoursDay')*dpNum('dpDays');
  const crew=dpNum('dpHelpers')*dpNum('dpHelperRate')*hours;
  const gross=price-crew, margin=price>0?(gross/price*100):0;
  const perDay=dpNum('dpDays')>0?gross/dpNum('dpDays'):0;
  const perHour=hours>0?gross/hours:0;
  document.getElementById('dpArea').textContent=area.toFixed(2)+' sq ft';
  document.getElementById('dpPrice').textContent=dpMoney(price);
  const dpLive=document.getElementById('dpLivePrice');
  if(dpLive) dpLive.textContent=dpMoney(price);
  const dpSide=document.getElementById('dpSidePrice');
  if(dpSide) dpSide.textContent=dpMoney(price);
  document.getElementById('dpCrewCost').textContent=dpMoney(crew);
  document.getElementById('dpGross').textContent=dpMoney(gross);
  document.getElementById('dpMargin').textContent=margin.toFixed(1)+'%';
  document.getElementById('dpPerDay').textContent=dpMoney(perDay);
  document.getElementById('dpPerHour').textContent=dpMoney(perHour);
}
function saveDeckProfitDefaults(){
 const ids=['dpFootingRate','dpFrameRate','dpDeckRate','dpFasciaRate','dpRailRate','dpStepRate','dpHelperRate','dpHoursDay'];
 const data={}; ids.forEach(id=>data[id]=document.getElementById(id).value);
 localStorage.setItem('deckProfitRatesV20',JSON.stringify(data)); appAlert('Rates saved on this device.');
}
function loadDeckProfitDefaults(){
 // Keep Deck Profit fields empty by default. User-entered values calculate normally.
 calcDeckProfit();
}
function resetDeckProfit(){
 ['dpLength','dpWidth','dpFootings','dpFootingRate','dpFrameRate','dpDeckRate','dpFasciaLf','dpFasciaRate','dpRailLf','dpRailRate','dpSteps','dpStepRate','dpHelpers','dpHelperRate','dpHoursDay','dpDays'].forEach(id=>{const el=document.getElementById(id); if(el) el.value='';});
 calcDeckProfit();
}
document.addEventListener('DOMContentLoaded',loadDeckProfitDefaults);


function apN(id){return parseFloat(document.getElementById(id)?.value)||0}
function calcActualProfit(){
 const revenue=Math.max(0,apN('apRevenue')), est=apN('apEstimatedProfit');
 const costs=Math.max(0,apN('apCrewCost'))+Math.max(0,apN('apMaterials'))+Math.max(0,apN('apTravel'))+Math.max(0,apN('apOther'));
 const actual=revenue-costs, diff=actual-est;
 const margin=revenue>0?actual/revenue*100:0;
 const perDay=apN('apActualDays')>0?actual/apN('apActualDays'):0;
 const perHour=apN('apOwnerHours')>0?actual/apN('apOwnerHours'):0;
 document.getElementById('apEstOut').textContent=dpMoney(est);
 document.getElementById('apCostsOut').textContent=dpMoney(costs);
 document.getElementById('apActualOut').textContent=dpMoney(actual);
 document.getElementById('apDiffOut').textContent=(diff>=0?'+':'')+dpMoney(diff);
 document.getElementById('apMarginOut').textContent=margin.toFixed(1)+'%';
 document.getElementById('apDayOut').textContent=dpMoney(perDay);
 document.getElementById('apHourOut').textContent=dpMoney(perHour);
 const w=document.getElementById('apWarning');
 if(!revenue&&!est){w.textContent='Enter project results to compare estimated and actual profit.';return}
 if(diff<0){w.textContent='⚠ Project earned '+dpMoney(Math.abs(diff))+' less than estimated.'}
 else if(diff>0){w.textContent='✓ Project earned '+dpMoney(diff)+' more than estimated.'}
 else{w.textContent='Estimated and actual profit are equal.'}
}
function getActualProfitHistory(){try{return JSON.parse(localStorage.getItem('deckActualProfitV22')||'[]')}catch(e){return []}}
function saveActualProfitRecord(){
 const rec={id:Date.now(),project:document.getElementById('apProject').value||'Untitled Project',
 revenue:apN('apRevenue'),estimatedProfit:apN('apEstimatedProfit'),estimatedDays:apN('apEstimatedDays'),
 actualDays:apN('apActualDays'),ownerHours:apN('apOwnerHours'),crewCost:apN('apCrewCost'),
 materials:apN('apMaterials'),travel:apN('apTravel'),other:apN('apOther'),date:new Date().toLocaleDateString()};
 const a=getActualProfitHistory();a.unshift(rec);localStorage.setItem('deckActualProfitV22',JSON.stringify(a.slice(0,100)));
 document.getElementById('apSaveMsg').textContent='Profit result saved successfully.';renderActualProfitHistory();
}
function renderActualProfitHistory(){
 const el=document.getElementById('apHistory');if(!el)return;const a=getActualProfitHistory();
 if(!a.length){el.innerHTML='No saved results.';return}
 el.innerHTML='<table><thead><tr><th>Project</th><th>Estimated</th><th>Actual</th><th>Difference</th></tr></thead><tbody>'+
 a.map(r=>{const costs=r.crewCost+r.materials+r.travel+r.other,actual=r.revenue-costs,diff=actual-r.estimatedProfit;
 return '<tr><td>'+String(r.project).replace(/[<>&"]/g,'')+'<div class="small">'+r.date+'</div></td><td>'+dpMoney(r.estimatedProfit)+'</td><td>'+dpMoney(actual)+'</td><td class="'+(diff>=0?'good':'bad')+'">'+(diff>=0?'+':'')+dpMoney(diff)+'</td></tr>'}).join('')+'</tbody></table>';
}
function resetActualProfit(){
 ['apProject','apRevenue','apEstimatedProfit','apEstimatedDays','apActualDays','apOwnerHours','apCrewCost','apMaterials','apTravel','apOther'].forEach(id=>{const e=document.getElementById(id);if(e)e.value=id==='apProject'?'':'0'});
 document.getElementById('apSaveMsg').textContent='';calcActualProfit();
}
document.addEventListener('DOMContentLoaded',()=>{calcActualProfit();renderActualProfitHistory()});


function toggleMoreMenu(e){if(e){e.preventDefault();e.stopPropagation()}const m=document.getElementById('moreMenu');if(!m)return;m.classList.toggle('hidden')}
function openMorePage(page){document.getElementById('moreMenu')?.classList.add('hidden');showPage(page,null)}
document.addEventListener('click',(e)=>{const m=document.getElementById('moreMenu');if(!m)return;const t=e.target;if(m.contains(t)||t?.closest?.('.more-btn'))return;m.classList.add('hidden')});


function enc(v){return encodeURIComponent(v||'')}
function sendFeedbackEmail(){
 const name=document.getElementById('fbName').value;
 const like=document.getElementById('fbLike').value;
 const confusing=document.getElementById('fbConfusing').value;
 const missing=document.getElementById('fbMissing').value;
 const bug=document.getElementById('fbBug').value;
 const use=document.getElementById('fbUse').value;
 const body=
 'Deck Builder Pro Feedback\n\n'+
 'Name: '+name+'\n\n'+
 'What do you like?\n'+like+'\n\n'+
 'What is confusing?\n'+confusing+'\n\n'+
 'What is missing?\n'+missing+'\n\n'+
 'Bug or problem?\n'+bug+'\n\n'+
 'Would you use this for your business? '+use+'\n\n'+
 'Version: v171';
 window.location.href='mailto:contact@lukasdecks.com?subject='+enc('Deck Builder Pro Feedback')+'&body='+enc(body);
 const msg=document.getElementById('fbMsg'); if(msg) msg.textContent='Your email app should open with the feedback ready to send.';
}
function clearFeedbackForm(){
 ['fbName','fbLike','fbConfusing','fbMissing','fbBug'].forEach(id=>{const e=document.getElementById(id);if(e)e.value=''});
 const msg=document.getElementById('fbMsg'); if(msg) msg.textContent='';
}


function openFeedbackForm(){
  document.getElementById('moreMenu')?.classList.add('hidden');
  window.open('https://forms.gle/EhVc1qXribqDRm7bA', '_blank', 'noopener,noreferrer');
}


// v28 Language selector: lightweight translation for main app UI.
const LANG_KEY='deckBuilderLanguageV31';
const i18n={
 pt:{'Active Projects':'Projetos Ativos','Paid & Completed Projects':'Projetos Pagos e Finalizados','Paid projects are archived here for future reference. You can still edit, copy, restore, or delete them.':'Projetos pagos ficam arquivados aqui para consulta futura. Você ainda pode editar, copiar, restaurar ou excluir.','No active projects.':'Nenhum projeto ativo.','No paid projects yet.':'Nenhum projeto pago ainda.','Paid Date':'Data do Pagamento','Restore':'Restaurar','Action':'Ação','Completed & Paid':'Concluído e Pago',"Language":"Idioma","Dashboard":"Painel","New Estimate":"Novo Orçamento","Projects":"Projetos","Deck Profit":"Lucro do Deck","More ▾":"Mais ▾","Send Feedback":"Enviar Feedback","Actual Profit":"Lucro Real","Invoice":"Fatura","Companies":"Empresas","Helpers":"Ajudantes","Calculator":"Calculadora","Company Profile":"Perfil da Empresa","Summary of your projects.":"Resumo dos seus projetos.","Total Sold":"Total Vendido","Remaining":"Restante","Average":"Média","Recent Projects":"Projetos Recentes","No saved projects.":"Nenhum projeto salvo.","Price, labor, and remaining amount after helpers.":"Preço, mão de obra e valor restante após os ajudantes.","Project":"Projeto","Customer":"Cliente","Status":"Status","Estimate":"Orçamento","Approved":"Aprovado","In Progress":"Em Andamento","Completed":"Concluído","Paid":"Pago","Width (ft)":"Largura (pés)","Length (ft)":"Comprimento (pés)","Frame ($/sf)":"Estrutura ($/pé²)","Decking ($/sf)":"Decking ($/pé²)","Fascia (LF)":"Fascia (pés lineares)","Fascia ($/LF)":"Fascia ($/pé linear)","Railing (LF)":"Guarda-corpo (pés lineares)","Railing ($/LF)":"Guarda-corpo ($/pé linear)","Steps":"Degraus","Price/step":"Preço/degrau","Footings":"Sapatas","Price/footing":"Preço/sapata","Days":"Dias","Hours/day":"Horas/dia","Active Helpers":"Ajudantes Ativos","No helpers selected. Add them in Helpers.":"Nenhum ajudante selecionado. Adicione em Ajudantes.","Invoice Description":"Descrição da Fatura","Save Project":"Salvar Projeto","Estimate PDF":"PDF do Orçamento","Share":"Compartilhar","Clear":"Limpar","Summary":"Resumo","Area":"Área","Frame":"Estrutura","Decking":"Decking","Fascia":"Fascia","Railing":"Guarda-corpo","Stairs":"Escadas","Estimated Total":"Total Estimado","Helper Cost":"Custo dos Ajudantes","Your Gross Hourly Earnings":"Seu Ganho Bruto por Hora","Margin":"Margem","Note: remaining amount does not subtract gas, tools, insurance, taxes, materials purchased by you, or other costs.":"Nota: o valor restante não desconta combustível, ferramentas, seguro, impostos, materiais comprados por você ou outros custos.","Saved projects on this device.":"Projetos salvos neste dispositivo.","Export CSV":"Exportar CSV","Backup JSON":"Backup JSON","Import Backup":"Importar Backup","Delete All":"Excluir Tudo","Select a company and a project, then generate a professional invoice.":"Selecione uma empresa e um projeto e gere uma fatura profissional.","Company on Invoice":"Empresa na Fatura","Saved Project":"Projeto Salvo","Customer Name":"Nome do Cliente","Project Name":"Nome do Projeto","Amount Paid ($)":"Valor Pago ($)","Invoice #":"Fatura nº","Generate Invoice PDF":"Gerar PDF da Fatura","Share Invoice":"Compartilhar Fatura","Your Company":"Sua Empresa","INVOICE":"FATURA","Bill To:":"Cobrar de:","Project:":"Projeto:","Service Description":"Descrição do Serviço","Amount":"Valor","Invoice Total":"Total da Fatura","Amount Paid":"Valor Pago","Balance Due":"Saldo Devido","Thank you for your business.":"Obrigado pela preferência.","Add, select, edit, or delete as many companies as you need.":"Adicione, selecione, edite ou exclua quantas empresas precisar.","Add / Edit Company":"Adicionar / Editar Empresa","Company Name":"Nome da Empresa","Email":"E-mail","Phone":"Telefone","Website / Instagram":"Site / Instagram","Save Company":"Salvar Empresa","Saved Companies":"Empresas Salvas","Create unlimited helpers. Activate only the helpers working on the current estimate.":"Crie ajudantes ilimitados. Ative apenas os que trabalham no orçamento atual.","Add / Edit Helper":"Adicionar / Editar Ajudante","Helper Name":"Nome do Ajudante","Hourly Rate ($)":"Valor por Hora ($)","Save Helper":"Salvar Ajudante","Saved Helpers":"Ajudantes Salvos","Deck Profit Calculator":"Calculadora de Lucro do Deck","Calculate suggested labor price, crew cost, margin, and owner earnings.":"Calcule o preço sugerido da mão de obra, custo da equipe, margem e ganhos do proprietário.","Deck & Scope":"Deck e Escopo","Footings (each)":"Sapatas (cada)","Footing $ / each":"Sapata $ / cada","Frame $ / sq ft":"Estrutura $ / pé²","Decking $ / sq ft":"Decking $ / pé²","Fascia (linear ft)":"Fascia (pés lineares)","Fascia $ / linear ft":"Fascia $ / pé linear","Railings (linear ft)":"Guarda-corpos (pés lineares)","Railing $ / linear ft":"Guarda-corpo $ / pé linear","Stair steps":"Degraus da escada","Stairs $ / step":"Escada $ / degrau","Crew & Results":"Equipe e Resultados","Helper hourly rate":"Valor por hora do ajudante","Hours / day":"Horas / dia","Estimated days":"Dias estimados","Deck Area":"Área do Deck","Suggested Labor Price":"Preço Sugerido da Mão de Obra","Crew Cost":"Custo da Equipe","Owner Gross Profit":"Lucro Bruto do Proprietário","Profit Margin":"Margem de Lucro","Owner Earnings / Day":"Ganho do Proprietário / Dia","Owner Earnings / Hour":"Ganho do Proprietário / Hora","Reset":"Redefinir","Save Rates":"Salvar Valores","Fields start empty. Use the examples as a guide and enter your own values.":"Os campos começam vazios. Use os exemplos como guia e insira seus próprios valores.","Help improve Deck Builder Pro with honest feedback from real contractors.":"Ajude a melhorar o Deck Builder Pro com feedback sincero of profissionais reais.","Feedback Form":"Formulário of Feedback","For now, this button opens a ready-to-send email. Later we can connect it to a Google Form so every answer goes into a spreadsheet.":"Por enquanto, este botão abre um e-mail pronto para enviar. Depois podemos conectar ao Google Forms para salvar as respostas em uma planilha.","Your Name (optional)":"Seu Nome (opcional)","What do you like?":"O que você gostou?","What is confusing?":"O que está confuso?","What is missing?":"O que está faltando?","Bug or problem?":"Bug ou problema?","Would you use this for your business?":"Você usaria isto no seu negócio?","Yes":"Sim","Maybe":"Talvez","No":"Não","What to ask testers":"O que perguntar aos testadores","Ask deck builders to test one real estimate, one project, and the Deck Profit calculator. The best feedback is what they would actually use on a job site.":"Peça aos construtores de decks para testar um orçamento real, um projeto e a calculadora de lucro. O melhor feedback é sobre o que realmente usariam na obra.","Recommended test questions: Is the app simple? Are the deck prices useful? Is anything missing? Would you pay for this if it saved time?":"Perguntas recomendadas: O app é simples? Os preços são úteis? Falta alguma coisa? Você pagaria por isto se economizasse tempo?","Actual vs Estimated Profit":"Lucro Real vs Estimado","Compare what you expected to earn with what the project actually produced.":"Compare o que esperava ganhar com o resultado real do projeto.","Project Results":"Resultados do Projeto","Project Price / Revenue":"Preço do Projeto / Receita","Estimated Profit":"Lucro Estimado","Estimated Days":"Dias Estimados","Actual Days":"Dias Reais","Your Actual Hours":"Suas Horas Reais","Actual Crew Cost":"Custo Real da Equipe","Extra Materials":"Materiais Extras","Gas / Tolls":"Combustível / Pedágios","Other Costs":"Outros Custos","Save Result":"Salvar Resultado","Comparison":"Comparação","Actual Total Costs":"Custos Totais Reais","Difference":"Diferença","Actual Margin":"Margem Real","Profit / Actual Day":"Lucro / Dia Real","Real Owner Earnings / Hour":"Ganho Real do Proprietário / Hora","Enter project results to compare estimated and actual profit.":"Insira os resultados do projeto para comparar o lucro estimado e o real.","Saved Profit Results":"Resultados de Lucro Salvos","No saved results.":"Nenhum resultado salvo.","Quick tools for deck work and everyday calculations.":"Ferramentas rápidas para trabalhos de deck e cálculos do dia a dia.","Regular Calculator":"Calculadora Comum","Board Calculator":"Calculadora de Tábuas","Deck width across boards (ft)":"Largura do deck através das tábuas (pés)","Board face width (in)":"Largura útil da tábua (pol)","Gap (in)":"Espaço / Gap (pol)","Approx. boards":"Tábuas aproximadas","Linear Feet":"Pés Lineares","Quantity":"Quantidade","Length each (ft)":"Comprimento de cada (pés)","Total LF":"Total de Pés Lineares","Railing Calculator":"Calculadora de Guarda-corpo","Total railing LF":"Total de guarda-corpo (pés lineares)","Section length (ft)":"Comprimento da seção (pés)","Approx. sections":"Seções aproximadas","Total rise (in)":"Altura total (pol)","Target riser (in)":"Altura desejada do espelho (pol)","Approx. risers":"Espelhos aproximados","Profit / Helper Cost":"Lucro / Custo de Ajudantes","Job price ($)":"Preço do serviço ($)","Other costs ($)":"Outros custos ($)","Active helper cost":"Custo dos ajudantes ativos","Saved on this device and used on estimates and invoices.":"Salvo neste dispositivo e usado em orçamentos e faturas.","Address / Service Area":"Endereço / Área de Atendimento","Company Logo":"Logo da Empresa","Default Payment / Notes":"Pagamento Padrão / Observações","Save Profile":"Salvar Perfil","Remove Logo":"Remover Logo","Deck Drawing":"Desenho do Deck","Draw a quick deck sketch. Lines show feet automatically and can be sent to the estimate as custom sides.":"Desenhe uma planta rápida do deck. As linhas mostram as medidas em pés automaticamente e podem ser enviadas para o orçamento como lados personalizados.","Sketch":"Desenho","Scale":"Escala","Snap":"Alinhamento","Snap to grid":"Alinhar à grade","Free draw":"Desenho livre","Mode":"Modo","Side":"Lado","Stairs":"Escadas","Simple way:":"Modo simples:","draw one side, tap it, then use the buttons below to make it longer/shorter. Default: drag blue points to edit the selected side. Use Edit Existing Side: OFF only when you want to create another connected side.":"desenhe um lado, toque nele e use os botões abaixo para aumentar ou diminuir. Padrão: arraste os pontos azuis para editar o lado selecionado. Use Editar lado existente: DESLIGADO somente quando quiser criar outro lado conectado.","Tip: Snap keeps lines straight and clean.":"Dica: o alinhamento mantém as linhas retas e limpas.","Draw the first side.":"Desenhe o primeiro lado.","Selected side length":"Comprimento do lado selecionado","Select a side":"Selecione um lado","Edit Existing Side: OFF":"Editar lado existente: DESLIGADO","Edit Existing Side: ON":"Editar lado existente: LIGADO","New Side Mode":"Modo novo lado","Straighten":"Endireitar","Delete Side":"Excluir lado","Clear Drawing":"Limpar desenho","Send to Estimate":"Enviar para orçamento","1 grid = 2 ft":"1 grade = 2 pés","1 grid = 1 ft":"1 grade = 1 pé","2 grids = 1 ft":"2 grades = 1 pé"},
 es:{'Active Projects':'Proyectos Activos','Paid & Completed Projects':'Proyectos Pagados y Finalizados','Paid projects are archived here for future reference. You can still edit, copy, restore, or delete them.':'Los proyectos pagados se archivan aquí para futuras consultas. Aún puedes editar, copiar, restaurar o eliminar.','No active projects.':'No hay proyectos activos.','No paid projects yet.':'Aún no hay proyectos pagados.','Paid Date':'Fecha de Pago','Restore':'Restaurar','Action':'Acción','Completed & Paid':'Completado y Pagado','Language':'Idioma','Dashboard':'Panel','New Estimate':'Nuevo Estimado','Projects':'Proyectos','Deck Profit':'Ganancia del Deck','More ▾':'Más ▾','Send Feedback':'Enviar Comentarios','Actual Profit':'Ganancia Real','Invoice':'Factura','Companies':'Compañías','Helpers':'Ayudantes','Calculator':'Calculadora','Company Profile':'Perfil de la Compañía','Summary of your projects.':'Resumen de tus proyectos.','Total Sold':'Total Vendido','Remaining':'Restante','Average':'Promedio','Recent Projects':'Proyectos Recientes','Project':'Proyecto','Customer':'Cliente','Status':'Estado','Width (ft)':'Ancho (ft)','Length (ft)':'Largo (ft)','Frame ($/sf)':'Estructura ($/sf)','Decking ($/sf)':'Decking ($/sf)','Fascia (LF)':'Fascia (LF)','Fascia ($/LF)':'Fascia ($/LF)','Railing (LF)':'Barandas (LF)','Railing ($/LF)':'Barandas ($/LF)','Steps':'Escalones','Price/step':'Precio/escalón','Footings':'Zapatas','Price/footing':'Precio/zapata','Days':'Días','Hours/day':'Horas/día','Active Helpers':'Ayudantes Activos','Invoice Description':'Descripción de Factura','Save Project':'Guardar Proyecto','Estimate PDF':'PDF del Estimado','Share':'Compartir','Clear':'Limpiar','Area':'Área','Total Price':'Precio Total','Crew Cost':'Costo de Equipo','Your Remaining':'Tu Restante','Owner Hourly':'Tu Valor/Hora','Price Breakdown':'Desglose de Precio','Labor for deck construction...':'Mano de obra para construcción de deck...','No saved projects.':'No hay proyectos guardados.'},
 fr:{'Active Projects':'Projets actifs','Paid & Completed Projects':'Projets payés et terminés','Paid projects are archived here for future reference. You can still edit, copy, restore, or delete them.':'Les projets payés sont archivés ici pour consultation future. Vous pouvez toujours les modifier, copier, restaurer ou supprimer.','No active projects.':'Aucun projet actif.','No paid projects yet.':'Aucun projet payé pour le moment.','Paid Date':'Date de paiement','Restore':'Restaurer','Action':'Action','Completed & Paid':'Terminé et payé','Language':'Langue','Dashboard':'Tableau','New Estimate':'Nouveau devis','Projects':'Projets','Deck Profit':'Profit du deck','More ▾':'Plus ▾','Send Feedback':'Envoyer un avis','Actual Profit':'Profit réel','Invoice':'Facture','Companies':'Entreprises','Helpers':'Aides','Calculator':'Calculatrice','Company Profile':'Profil entreprise','Summary of your projects.':'Résumé de vos projets.','Total Sold':'Total vendu','Remaining':'Restant','Average':'Moyenne','Recent Projects':'Projets récents','Project':'Projet','Customer':'Client','Status':'Statut','Width (ft)':'Largeur (ft)','Length (ft)':'Longueur (ft)','Steps':'Marches','Days':'Jours','Hours/day':'Heures/jour','Save Project':'Enregistrer','Estimate PDF':'Devis PDF','Share':'Partager','Clear':'Effacer','Area':'Surface','Total Price':'Prix total','Crew Cost':'Coût équipe','Your Remaining':'Votre restant','Owner Hourly':'Taux horaire','No saved projects.':'Aucun projet enregistré.'},
 it:{'Active Projects':'Progetti attivi','Paid & Completed Projects':'Progetti pagati e completati','Paid projects are archived here for future reference. You can still edit, copy, restore, or delete them.':'I progetti pagati vengono archiviati qui per consultazioni future. Puoi ancora modificarli, copiarli, ripristinarli o eliminarli.','No active projects.':'Nessun progetto attivo.','No paid projects yet.':'Nessun progetto pagato al momento.','Paid Date':'Data di pagamento','Restore':'Ripristina','Action':'Azione','Completed & Paid':'Completato e pagato','Language':'Lingua','Dashboard':'Dashboard','New Estimate':'Nuovo Preventivo','Projects':'Progetti','Deck Profit':'Profitto Deck','More ▾':'Altro ▾','Send Feedback':'Invia Feedback','Actual Profit':'Profitto Reale','Invoice':'Fattura','Companies':'Aziende','Helpers':'Aiutanti','Calculator':'Calcolatrice','Company Profile':'Profilo Azienda','Summary of your projects.':'Riepilogo dei tuoi progetti.','Total Sold':'Totale Venduto','Remaining':'Rimanente','Average':'Media','Recent Projects':'Progetti Recenti','Project':'Progetto','Customer':'Cliente','Status':'Stato','Width (ft)':'Larghezza (ft)','Length (ft)':'Lunghezza (ft)','Steps':'Gradini','Days':'Giorni','Hours/day':'Ore/giorno','Save Project':'Salva Progetto','Estimate PDF':'PDF Preventivo','Share':'Condividi','Clear':'Cancella','Area':'Area','Total Price':'Prezzo Totale','Crew Cost':'Costo Squadra','Your Remaining':'Tuo Rimanente','Owner Hourly':'Guadagno/Ora','No saved projects.':'Nessun progetto salvato.'}
};
function englishBase(v){
 const t=(v||'').trim();
 for(const code of Object.keys(i18n)){
  for(const [en,tr] of Object.entries(i18n[code])) if(tr===t) return en;
 }
 return t;
}
function translateTextValue(v,lang){const base=englishBase(v);if(!base||lang==='en')return base;return (i18n[lang]&&i18n[lang][base])||base}
function applyTranslations(){
 const lang=localStorage.getItem(LANG_KEY)||'en';
 const sel=document.getElementById('languageSelect'); if(sel&&sel.value!==lang)sel.value=lang;
 document.documentElement.lang=lang;
 document.querySelectorAll('body *').forEach(el=>{
  if(['SCRIPT','STYLE','INPUT','TEXTAREA','SELECT','OPTION'].includes(el.tagName))return;
  el.childNodes.forEach(n=>{if(n.nodeType===3){const raw=n.nodeValue;const trimmed=raw.trim();if(trimmed){const tr=translateTextValue(trimmed,lang);if(tr!==trimmed)n.nodeValue=raw.replace(trimmed,tr)}}});
 });
 document.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(el=>{const base=el.getAttribute('data-ph')||el.getAttribute('placeholder');el.setAttribute('data-ph',base);el.setAttribute('placeholder',translateTextValue(base,lang));});
 // Keep select option labels stable to prevent mobile dropdown flicker.
}
let i18nApplying=false;
function setAppLanguage(lang){localStorage.setItem(LANG_KEY,lang);applyTranslations();}
const _applyTranslations=applyTranslations;
applyTranslations=function(){i18nApplying=true;try{_applyTranslations();}finally{i18nApplying=false;}};
document.addEventListener('DOMContentLoaded',()=>{const sel=document.getElementById('languageSelect');if(sel)sel.value=localStorage.getItem(LANG_KEY)||'en';applyTranslations();},{once:true});


/* v31 robust language system: direct text-node translation with persistent English base. */
(function(){
  const LANG_KEY_V31='deckBuilderLanguageV31';
  const M={
    pt:{
      'Dashboard':'Painel','New Estimate':'Novo Orçamento','Projects':'Projetos','Deck Profit':'Lucro do Deck','More ▾':'Mais ▾','Send Feedback':'Enviar Feedback','Actual Profit':'Lucro Real','Invoice':'Fatura','Companies':'Empresas','Helpers':'Ajudantes','Calculator':'Calculadora','Company Profile':'Perfil da Empresa','Summary of your projects.':'Resumo dos seus projetos.','Total Sold':'Total Vendido','Remaining':'Restante','Average':'Média','Recent Projects':'Projetos Recentes','No saved projects.':'Nenhum projeto salvo.','Saved projects on this device.':'Projetos salvos neste dispositivo.','Export CSV':'Exportar CSV','Backup JSON':'Backup JSON','Import Backup':'Importar Backup','Delete All':'Excluir Tudo','Price, labor, and remaining amount after helpers.':'Preço, mão de obra e valor restante após os ajudantes.','Project':'Projeto','Customer':'Cliente','Status':'Status','Estimate':'Orçamento','Approved':'Aprovado','In Progress':'Em Andamento','Completed':'Concluído','Paid':'Pago','Pending':'Pendente','Finishing':'Finalizando','Finalizing':'Finalizando','Finalizing':'Finalizando','Width (ft)':'Largura (pés)','Length (ft)':'Comprimento (pés)','Frame ($/sf)':'Estrutura ($/pé²)','Decking ($/sf)':'Decking ($/pé²)','Fascia (LF)':'Fascia (pés lineares)','Fascia ($/LF)':'Fascia ($/pé linear)','Railing (LF)':'Guarda-corpo (pés lineares)','Railing ($/LF)':'Guarda-corpo ($/pé linear)','Steps':'Degraus','Price/step':'Preço/degrau','Footings':'Sapatas','Price/footing':'Preço/sapata','Days':'Dias','Hours/day':'Horas/dia','Active Helpers':'Ajudantes Ativos','No helpers selected. Add them in Helpers.':'Nenhum ajudante selecionado. Adicione em Ajudantes.','Invoice Description':'Descrição da Fatura','Save Project':'Salvar Projeto','Estimate PDF':'PDF do Orçamento','Share':'Compartilhar','Clear':'Limpar','Summary':'Resumo','Area':'Área','Frame':'Estrutura','Decking':'Decking','Fascia':'Fascia','Railing':'Guarda-corpo','Stairs':'Escadas','Estimated Total':'Total Estimado','Helper Cost':'Custo dos Ajudantes','Your Gross Hourly Earnings':'Seu Ganho Bruto por Hora','Margin':'Margem','Select a company and a project, then generate a professional invoice.':'Selecione uma empresa e um projeto e gere uma fatura profissional.','Company on Invoice':'Empresa na Fatura','Saved Project':'Projeto Salvo','Customer Name':'Nome do Cliente','Project Name':'Nome do Projeto','Amount Paid ($)':'Valor Pago ($)','Invoice #':'Fatura nº','Generate Invoice PDF':'Gerar PDF da Fatura','Share Invoice':'Compartilhar Fatura','Your Company':'Sua Empresa','INVOICE':'FATURA','Bill To:':'Cobrar de:','Project:':'Projeto:','Service Description':'Descrição do Serviço','Amount':'Valor','Invoice Total':'Total da Fatura','Amount Paid':'Valor Pago','Balance Due':'Saldo Devido','Thank you for your business.':'Obrigado pela preferência.','Add, select, edit, or delete as many companies as you need.':'Adicione, selecione, edite ou exclua quantas empresas precisar.','Add / Edit Company':'Adicionar / Editar Empresa','Company Name':'Nome da Empresa','Email':'E-mail','Phone':'Telefone','Website / Instagram':'Site / Instagram','Save Company':'Salvar Empresa','Saved Companies':'Empresas Salvas','No companies saved.':'Nenhuma empresa salva.','Create unlimited helpers. Activate only the helpers working on the current estimate.':'Crie ajudantes ilimitados. Ative apenas os que trabalham no orçamento atual.','Add / Edit Helper':'Adicionar / Editar Ajudante','Helper Name':'Nome do Ajudante','Hourly Rate ($)':'Valor por Hora ($)','Save Helper':'Salvar Ajudante','Saved Helpers':'Ajudantes Salvos','No helpers saved.':'Nenhum ajudante salvo.','Deck Profit Calculator':'Calculadora de Lucro do Deck','Calculate suggested labor price, crew cost, margin, and owner earnings.':'Calcule o preço sugerido da mão de obra, custo da equipe, margem e ganhos do proprietário.','Deck & Scope':'Deck e Escopo','Footings (each)':'Sapatas (cada)','Footing $ / each':'Sapata $ / cada','Frame $ / sq ft':'Estrutura $ / pé²','Decking $ / sq ft':'Decking $ / pé²','Fascia (linear ft)':'Fascia (pés lineares)','Fascia $ / linear ft':'Fascia $ / pé linear','Railings (linear ft)':'Guarda-corpos (pés lineares)','Railing $ / linear ft':'Guarda-corpo $ / pé linear','Stair steps':'Degraus da escada','Stairs $ / step':'Escada $ / degrau','Crew & Results':'Equipe e Resultados','Helper hourly rate':'Valor por hora do ajudante','Hours / day':'Horas / dia','Estimated days':'Dias estimados','Deck Area':'Área do Deck','Suggested Labor Price':'Preço Sugerido da Mão de Obra','Crew Cost':'Custo da Equipe','Owner Gross Profit':'Lucro Bruto do Proprietário','Profit Margin':'Margem de Lucro','Owner Earnings / Day':'Ganho do Proprietário / Dia','Owner Earnings / Hour':'Ganho do Proprietário / Hora','Reset':'Redefinir','Save Rates':'Salvar Valores','Quick tools for deck work and everyday calculations.':'Ferramentas rápidas para trabalhos de deck e cálculos do dia a dia.','Regular Calculator':'Calculadora Comum','Board Calculator':'Calculadora de Tábuas','Deck width across boards (ft)':'Largura do deck através das tábuas (pés)','Board face width (in)':'Largura útil da tábua (pol)','Gap (in)':'Espaço / Gap (pol)','Approx. boards':'Tábuas aproximadas','Linear Feet':'Pés Lineares','Quantity':'Quantidade','Length each (ft)':'Comprimento de cada (pés)','Total LF':'Total de Pés Lineares','Railing Calculator':'Calculadora de Guarda-corpo','Total railing LF':'Total de guarda-corpo (pés lineares)','Section length (ft)':'Comprimento da seção (pés)','Approx. sections':'Seções aproximadas','Total rise (in)':'Altura total (pol)','Target riser (in)':'Altura desejada do espelho (pol)','Approx. risers':'Espelhos aproximados','Profit / Helper Cost':'Lucro / Custo de Ajudantes','Job price ($)':'Preço do serviço ($)','Other costs ($)':'Outros custos ($)','Active helper cost':'Custo dos ajudantes ativos','Saved on this device and used on estimates and invoices.':'Salvo neste dispositivo e usado em orçamentos e faturas.','Address / Service Area':'Endereço / Área de Atendimento','Company Logo':'Logo da Empresa','Default Payment / Notes':'Pagamento Padrão / Observações','Save Profile':'Salvar Perfil','Remove Logo':'Remover Logo','Actual vs Estimated Profit':'Lucro Real vs Estimado','Compare what you expected to earn with what the project actually produced.':'Compare o que esperava ganhar com o resultado real do projeto.','Project Results':'Resultados do Projeto','Project Price / Revenue':'Preço do Projeto / Receita','Estimated Profit':'Lucro Estimado','Estimated Days':'Dias Estimados','Actual Days':'Dias Reais','Your Actual Hours':'Suas Horas Reais','Actual Crew Cost':'Custo Real da Equipe','Extra Materials':'Materiais Extras','Gas / Tolls':'Combustível / Pedágios','Other Costs':'Outros Custos','Save Result':'Salvar Resultado','Comparison':'Comparação','Actual Total Costs':'Custos Totais Reais','Difference':'Diferença','Actual Margin':'Margem Real','Profit / Actual Day':'Lucro / Dia Real','Real Owner Earnings / Hour':'Ganho Real do Proprietário / Hora','Saved Profit Results':'Resultados de Lucro Salvos','No saved results.':'Nenhum resultado salvo.','Deck Drawing':'Desenho do Deck','Draw a quick deck sketch. Lines show feet automatically and can be sent to the estimate as custom sides.':'Desenhe uma planta rápida do deck. As linhas mostram as medidas em pés automaticamente e podem ser enviadas para o orçamento como lados personalizados.','Sketch':'Desenho','Scale':'Escala','Snap':'Alinhamento','Snap to grid':'Alinhar à grade','Free draw':'Desenho livre','Mode':'Modo','Side':'Lado','Stairs':'Escadas','Simple way:':'Modo simples:','draw one side, tap it, then use the buttons below to make it longer/shorter. Default: drag blue points to edit the selected side. Use Edit Existing Side: OFF only when you want to create another connected side.':'desenhe um lado, toque nele e use os botões abaixo para aumentar ou diminuir. Padrão: arraste os pontos azuis para editar o lado selecionado. Use Editar lado existente: DESLIGADO somente quando quiser criar outro lado conectado.','Tip: Snap keeps lines straight and clean.':'Dica: o alinhamento mantém as linhas retas e limpas.','Draw the first side.':'Desenhe o primeiro lado.','Selected side length':'Comprimento do lado selecionado','Select a side':'Selecione um lado','Edit Existing Side: OFF':'Editar lado existente: DESLIGADO','Edit Existing Side: ON':'Editar lado existente: LIGADO','New Side Mode':'Modo novo lado','Straighten':'Endireitar','Delete Side':'Excluir lado','Clear Drawing':'Limpar desenho','Send to Estimate':'Enviar para orçamento','Close Shape':'Fechar forma','Undo':'Desfazer','Alignment':'Alinhamento','Quick guide:':'Guia rápido:','draw a side, tap it to edit, or drag a blue point to continue. Use Rectangle, Circle or Triangle for common shapes.':'desenhe um lado, toque para editar ou arraste um ponto azul para continuar. Use Retângulo, Círculo ou Triângulo para formas comuns.','Circle':'Círculo','Triangle':'Triângulo','Railing':'Guarda-corpo','Selected side length':'Comprimento do lado selecionado','Total outside LF':'Total externo LF','Fascia LF':'Fascia LF','Railing LF':'Guarda-corpo LF','Stairs marked':'Escadas marcadas','Tip: use Send to Estimate when the drawing is ready.':'Dica: use Enviar para orçamento quando o desenho estiver pronto.','1 grid = 2 ft':'1 grade = 2 pés','1 grid = 1 ft':'1 grade = 1 pé','2 grids = 1 ft':'2 grades = 1 pé'},
    es:{'Dashboard':'Panel','New Estimate':'Nuevo Estimado','Projects':'Proyectos','Deck Profit':'Ganancia del Deck','More ▾':'Más ▾','Send Feedback':'Enviar Comentarios','Actual Profit':'Ganancia Real','Invoice':'Factura','Companies':'Compañías','Helpers':'Ayudantes','Calculator':'Calculadora','Company Profile':'Perfil de la Compañía','Summary of your projects.':'Resumen de tus proyectos.','Total Sold':'Total Vendido','Remaining':'Restante','Average':'Promedio','Recent Projects':'Proyectos Recientes','No saved projects.':'No hay proyectos guardados.','Saved projects on this device.':'Proyectos guardados en este dispositivo.','Export CSV':'Exportar CSV','Backup JSON':'Copia JSON','Import Backup':'Importar copia','Delete All':'Borrar Todo','Project':'Proyecto','Customer':'Cliente','Status':'Estado','Estimate':'Estimado','Approved':'Aprobado','In Progress':'En Progreso','Completed':'Completado','Paid':'Pagado','Pending':'Pendiente','Finishing':'Finalizando','Finalizing':'Finalizando','Finalizing':'Finalizando','Width (ft)':'Ancho (ft)','Length (ft)':'Largo (ft)','Frame ($/sf)':'Estructura ($/sf)','Decking ($/sf)':'Decking ($/sf)','Fascia (LF)':'Fascia (LF)','Fascia ($/LF)':'Fascia ($/LF)','Railing (LF)':'Baranda (LF)','Railing ($/LF)':'Baranda ($/LF)','Steps':'Escalones','Price/step':'Precio/escalón','Footings':'Zapatas','Price/footing':'Precio/zapata','Days':'Días','Hours/day':'Horas/día','Active Helpers':'Ayudantes Activos','Invoice Description':'Descripción de Factura','Save Project':'Guardar Proyecto','Estimate PDF':'PDF del Estimado','Share':'Compartir','Clear':'Limpiar','Summary':'Resumen','Area':'Área','Frame':'Estructura','Railing':'Baranda','Stairs':'Escaleras','Estimated Total':'Total Estimado','Helper Cost':'Costo de Ayudantes','Your Gross Hourly Earnings':'Tu Ganancia Bruta por Hora','Margin':'Margen','Deck Profit Calculator':'Calculadora de Ganancia del Deck','Calculate suggested labor price, crew cost, margin, and owner earnings.':'Calcula precio sugerido de mano de obra, costo de equipo, margen y ganancia del dueño.','Deck & Scope':'Deck y Alcance','Footings (each)':'Zapatas (cada una)','Footing $ / each':'Zapata $ / cada una','Frame $ / sq ft':'Estructura $ / pie²','Decking $ / sq ft':'Decking $ / pie²','Fascia (linear ft)':'Fascia (pies lineales)','Fascia $ / linear ft':'Fascia $ / pie lineal','Railings (linear ft)':'Barandas (pies lineales)','Railing $ / linear ft':'Baranda $ / pie lineal','Stair steps':'Escalones','Stairs $ / step':'Escalera $ / escalón','Crew & Results':'Equipo y Resultados','Helper hourly rate':'Pago por hora del ayudante','Hours / day':'Horas / día','Estimated days':'Días estimados','Deck Area':'Área del Deck','Suggested Labor Price':'Precio Sugerido de Mano de Obra','Crew Cost':'Costo del Equipo','Owner Gross Profit':'Ganancia Bruta del Dueño','Profit Margin':'Margen de Ganancia','Owner Earnings / Day':'Ganancia del Dueño / Día','Owner Earnings / Hour':'Ganancia del Dueño / Hora','Reset':'Restablecer','Save Rates':'Guardar Valores','Select a company and a project, then generate a professional invoice.':'Selecciona una compañía y un proyecto, luego genera una factura profesional.','Company on Invoice':'Compañía en la Factura','Saved Project':'Proyecto Guardado','Customer Name':'Nombre del Cliente','Project Name':'Nombre del Proyecto','Amount Paid ($)':'Monto Pagado ($)','Invoice #':'Factura #','Generate Invoice PDF':'Generar PDF de Factura','Share Invoice':'Compartir Factura','Your Company':'Tu Compañía','INVOICE':'FACTURA','Bill To:':'Cobrar a:','Project:':'Proyecto:','Service Description':'Descripción del Servicio','Amount':'Monto','Invoice Total':'Total de Factura','Amount Paid':'Monto Pagado','Balance Due':'Saldo Pendiente','Thank you for your business.':'Gracias por su preferencia.','Add / Edit Company':'Agregar / Editar Compañía','Company Name':'Nombre de la Compañía','Save Company':'Guardar Compañía','Saved Companies':'Compañías Guardadas','No companies saved.':'No hay compañías guardadas.','Add / Edit Helper':'Agregar / Editar Ayudante','Helper Name':'Nombre del Ayudante','Hourly Rate ($)':'Pago por Hora ($)','Save Helper':'Guardar Ayudante','Saved Helpers':'Ayudantes Guardados','No helpers saved.':'No hay ayudantes guardados.','Quick tools for deck work and everyday calculations.':'Herramientas rápidas para trabajos de deck y cálculos diarios.','Regular Calculator':'Calculadora Común','Board Calculator':'Calculadora de Tablas','Gap (in)':'Espacio / Gap (pulg)','Approx. boards':'Tablas aproximadas','Linear Feet':'Pies Lineales','Quantity':'Cantidad','Length each (ft)':'Largo de cada una (ft)','Total LF':'Total de Pies Lineales','Railing Calculator':'Calculadora de Baranda','Actual vs Estimated Profit':'Ganancia Real vs Estimada','Saved Profit Results':'Resultados Guardados','No saved results.':'No hay resultados guardados.'},
    fr:{'Dashboard':'Tableau','New Estimate':'Nouveau devis','Projects':'Projets','Deck Profit':'Profit du deck','More ▾':'Plus ▾','Send Feedback':'Envoyer un avis','Actual Profit':'Profit réel','Invoice':'Facture','Companies':'Entreprises','Helpers':'Aides','Calculator':'Calculatrice','Company Profile':'Profil entreprise','Summary of your projects.':'Résumé de vos projets.','Total Sold':'Total vendu','Remaining':'Restant','Average':'Moyenne','Recent Projects':'Projets récents','No saved projects.':'Aucun projet enregistré.','Saved projects on this device.':'Projets enregistrés sur cet appareil.','Export CSV':'Exporter CSV','Backup JSON':'Sauvegarde JSON','Import Backup':'Importer sauvegarde','Delete All':'Tout supprimer','Project':'Projet','Customer':'Client','Status':'Statut','Estimate':'Devis','Width (ft)':'Largeur (ft)','Length (ft)':'Longueur (ft)','Steps':'Marches','Days':'Jours','Hours/day':'Heures/jour','Save Project':'Enregistrer projet','Estimate PDF':'PDF du devis','Share':'Partager','Clear':'Effacer','Area':'Surface','Crew Cost':'Coût équipe','Deck Profit Calculator':'Calculateur de profit deck','Deck & Scope':'Deck et portée','Crew & Results':'Équipe et résultats','Reset':'Réinitialiser','Save Rates':'Enregistrer les tarifs'},
    it:{'Dashboard':'Pannello','New Estimate':'Nuovo preventivo','Projects':'Progetti','Deck Profit':'Profitto deck','More ▾':'Altro ▾','Send Feedback':'Invia feedback','Actual Profit':'Profitto reale','Invoice':'Fattura','Companies':'Aziende','Helpers':'Aiutanti','Calculator':'Calcolatrice','Company Profile':'Profilo azienda','Summary of your projects.':'Riepilogo dei tuoi progetti.','Total Sold':'Totale venduto','Remaining':'Rimanente','Average':'Media','Recent Projects':'Progetti recenti','No saved projects.':'Nessun progetto salvato.','Saved projects on this device.':'Progetti salvati su questo dispositivo.','Export CSV':'Esporta CSV','Backup JSON':'Backup JSON','Import Backup':'Importa backup','Delete All':'Elimina tutto','Project':'Progetto','Customer':'Cliente','Status':'Stato','Estimate':'Preventivo','Width (ft)':'Larghezza (ft)','Length (ft)':'Lunghezza (ft)','Steps':'Gradini','Days':'Giorni','Hours/day':'Ore/giorno','Save Project':'Salva progetto','Estimate PDF':'PDF preventivo','Share':'Condividi','Clear':'Cancella','Area':'Area','Crew Cost':'Costo squadra','Deck Profit Calculator':'Calcolatore profitto deck','Deck & Scope':'Deck e scopo','Crew & Results':'Squadra e risultati','Reset':'Ripristina','Save Rates':'Salva valori'}
  };
  const all = {};
  Object.keys(M).forEach(lang=>Object.entries(M[lang]).forEach(([en,tr])=>{all[en]=en; all[tr]=en;}));
  function baseOf(t){ return all[(t||'').trim()] || (t||'').trim(); }
  function tx(t,lang){ const b=baseOf(t); return lang==='en' ? b : (M[lang]&&M[lang][b]) || b; }
  function walk(node, lang){
    if(!node) return;
    if(node.nodeType===3){
      const raw=node.nodeValue, trimmed=raw.trim();
      if(trimmed){
        const translated=tx(trimmed, lang);
        if(translated!==trimmed) node.nodeValue=raw.replace(trimmed, translated);
      }
      return;
    }
    if(node.nodeType!==1) return;
    const tag=node.tagName;
    if(['SCRIPT','STYLE','INPUT','TEXTAREA','SELECT','OPTION'].includes(tag)) return;
    Array.from(node.childNodes).forEach(ch=>walk(ch, lang));
  }
  function translateNow(){
    const lang=localStorage.getItem(LANG_KEY_V31) || localStorage.getItem('deckBuilderLanguageV30') || 'en';
    localStorage.setItem(LANG_KEY_V31, lang);
    const sel=document.getElementById('languageSelect'); if(sel && sel.value!==lang) sel.value=lang;
    document.documentElement.lang=lang;
    walk(document.body, lang);
    document.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(el=>{
      const b=baseOf(el.getAttribute('placeholder')||''); el.setAttribute('placeholder', tx(b,lang));
    });
    // Keep <option> text stable. Rewriting options while a select is open can make the language picker blink on mobile.
    // Option labels are left as authored to avoid dropdown flicker.
  }
  window.applyTranslations=translateNow;
  window.__dbproLegacySetAppLanguage=function(lang){
    localStorage.setItem(LANG_KEY_V31, lang);
    localStorage.setItem('deckBuilderLanguageV30', lang);
    if(typeof renderAll==='function') renderAll();
    requestAnimationFrame(translateNow);
  };
  function init(){
    translateNow();
    /* Translation observer removed: it caused repeated re-rendering and visible text blinking. */
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();


/* v37: simplified fascia/railing fields and language polish. */
(function(){
  const KEY='deckBuilderLanguageV31';
  const P={
    pt:{
      'Language':'Idioma','English':'Inglês','Português':'Português','Español':'Espanhol','Français':'Francês','Italiano':'Italiano',
      '30 days free trial.':'Teste grátis de 30 dias.','Create your account or sign in to continue.':'Crie sua conta ou entre para continuar.','Password':'Senha','Show':'Mostrar','Hide':'Ocultar','Minimum 8 characters':'Mínimo de 8 caracteres','1 uppercase letter':'1 letra maiúscula','1 number':'1 número','1 symbol':'1 símbolo','I agree to the':'Eu aceito os','Terms of Use':'Termos de Uso','and':'e a','Privacy Policy':'Política de Privacidade','Create account — start 30 days':'Criar conta — iniciar 30 dias','Sign in':'Entrar','Resend confirmation email':'Reenviar e-mail de confirmação','After 30 days, professional functions will be locked until payment is activated.':'Depois de 30 dias, as funções profissionais serão bloqueadas até o pagamento ser ativado.','Your 30-day free trial has ended.':'Seu teste grátis de 30 dias terminou.','Choose a plan to unlock Deck Builder Pro and continue using estimates, invoices, Sketch, fascia, railing and project tools.':'Escolha um plano para desbloquear o Deck Builder Pro e continuar usando orçamentos, faturas, desenho, fascia, guarda-corpo e ferramentas de projeto.','Monthly':'Mensal','Yearly':'Anual','Early Supporter':'Apoiador Inicial','Best for testing with low commitment.':'Melhor para testar com pouco compromisso.','Best value for active deck builders.':'Melhor valor para construtores de deck ativos.','Intro offer for first users while the app is growing.':'Oferta inicial para os primeiros usuários enquanto o app cresce.','Unlock Monthly':'Desbloquear Mensal','Unlock Yearly':'Desbloquear Anual','Unlock Early Supporter':'Desbloquear Apoiador Inicial',
      'Customer name':'Nome do cliente','Project name':'Nome do projeto','Deck Shape':'Formato do deck','Rectangle':'Retângulo','Custom / L-Shape':'Personalizado / em L',
      'Total Deck Area (sq ft)':'Área total do deck (pés²)','For L-shaped decks, enter the total area. You can edit it anytime.':'Para decks em L, informe a área total. Você pode editar quando quiser.',
      'Fascia (linear ft)':'Fascia (pés lineares)','Railing (linear ft)':'Guarda-corpo (pés lineares)','Fascia ($/linear ft)':'Fascia ($/pé linear)','Railing ($/linear ft)':'Guarda-corpo ($/pé linear)',
      'Calculated automatically.':'Calculado automaticamente.','Use Auto':'Usar automático','Custom Sides':'Lados personalizados','Add Side':'Adicionar lado','Clear Sides':'Limpar lados',
      'Add each outside side. Check Fascia and/or Railing only where needed. Do not check House/Wall sides.':'Adicione cada lado externo. Marque Fascia e/ou Guarda-corpo apenas onde precisar. Não marque lados encostados na casa/parede.',
      'Side':'Lado','LF':'Pés lineares','Auto (3 sides)':'Automático (3 lados)','Manual':'Manual','Auto = length + 2 × width':'Automático = comprimento + 2 × largura',
      'Low':'Baixo','Good':'Bom','Acceptable':'Aceitável','Note: remaining amount does not subtract gas, tools, insurance, taxes, materials purchased by you, or other costs.':'Observação: o valor restante não desconta gasolina, ferramentas, seguro, impostos, materiais comprados por você ou outros custos.',
      'Edit':'Editar','Copy':'Copiar','Delete':'Excluir','No saved projects.':'Nenhum projeto salvo.'
    },
    es:{
      'Language':'Idioma','Customer name':'Nombre del cliente','Project name':'Nombre del proyecto','Deck Shape':'Forma del deck','Rectangle':'Rectángulo','Custom / L-Shape':'Personalizado / en L','Calculated automatically.':'Calculado automáticamente.','Use Auto':'Usar automático','Manual':'Manual','Auto (3 sides)':'Automático (3 lados)'
    }
  };
  const reverse={}; Object.values(P).forEach(map=>Object.entries(map).forEach(([en,tr])=>{reverse[en]=en; reverse[tr]=en;}));
  function base(t){return reverse[(t||'').trim()] || (t||'').trim();}
  function tr(t,lang){const b=base(t); return lang==='en'?b:((P[lang]&&P[lang][b])|| (window.i18n&&window.i18n[lang]&&window.i18n[lang][b]) || b);}
  function replaceTextNode(n,lang){const raw=n.nodeValue, trimmed=raw.trim(); if(!trimmed)return; const out=tr(trimmed,lang); if(out!==trimmed)n.nodeValue=raw.replace(trimmed,out);}
  function applyV36(){
    const lang=localStorage.getItem(KEY)||localStorage.getItem('deckBuilderLanguageV30')||'en';
    const sel=document.getElementById('languageSelect'); if(sel&&sel.value!==lang)sel.value=lang;
    document.documentElement.lang=lang;
    document.querySelectorAll('body *').forEach(el=>{
      if(['SCRIPT','STYLE'].includes(el.tagName))return;
      if(el.tagName==='INPUT'||el.tagName==='TEXTAREA'){
        if(el.placeholder){ const b=el.getAttribute('data-v37-ph')||base(el.placeholder); el.setAttribute('data-v37-ph',b); el.placeholder=tr(b,lang); }
        return;
      }
      if(el.tagName==='SELECT'||el.tagName==='OPTION') return;
      Array.from(el.childNodes).forEach(n=>{ if(n.nodeType===3) replaceTextNode(n,lang); });
    });
  }
  const oldSet=window.setAppLanguage;
  window.__dbproLegacySetAppLanguage=function(lang){localStorage.setItem(KEY,lang);localStorage.setItem('deckBuilderLanguageV30',lang); if(oldSet)oldSet(lang); requestAnimationFrame(applyV36);};
  const oldApply=window.applyTranslations;
  window.applyTranslations=function(){ if(oldApply)oldApply(); applyV36(); };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(applyV36,50)); else setTimeout(applyV36,50);
  /* Translation observer removed: language is applied only on startup and explicit language changes. */
})();

