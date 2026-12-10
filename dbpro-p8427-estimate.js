/* DB Pro P84.27.24 — Client proposal for the estimate.
   The old "Estimate PDF" opened a popup and printed the contractor's own numbers
   (helper cost, what is left, hourly gain) on the client's copy. This layer replaces it with
   what the estimating apps contractors use send to a homeowner: numbered proposal, itemised
   price, scope of work, what is not included, timeline, payment schedule, valid-until date,
   and a place for the client to sign on the screen. Internal profit numbers never go out. */
(function(){
  'use strict';
  var K='dbp27EstimateDocV1', K_INV_DEF='dbp27InvoiceDefaultsV1';
  function $(id){return document.getElementById(id)}
  function lang(){try{return (window.__dbproLangChoice&&window.__dbproLangChoice())||localStorage.getItem('dbproLangChoice')||'en'}catch(_){return 'en'}}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
  function D(dl,en,pt,es){return dl==='pt'?pt:dl==='es'?es:en}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function money(v){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(v)||0)}catch(_){return '$'+(Number(v)||0).toFixed(2)}}
  function num(v){var t=String(v==null?'':v).replace(/[$\s]/g,'');if(t.indexOf(',')>-1&&t.indexOf('.')>-1)t=t.replace(/,/g,'');else t=t.replace(',','.');var n=parseFloat(t);return isFinite(n)?n:0}
  function val(id){var e=$(id);return e?String(e.value||'').trim():''}
  function load(k,d){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v&&typeof v==='object'?v:d}catch(_){return d}}
  function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}
  function profile(){try{return (typeof getProfile==='function'?getProfile():{})||{}}catch(_){return {}}}
  function today(){return new Date()}
  function fmtDate(d,dl){try{return d.toLocaleDateString(dl==='pt'?'pt-BR':dl==='es'?'es-US':'en-US',{year:'numeric',month:'short',day:'numeric'})}catch(_){return d.toDateString()}}
  function toast(m){try{if(window.DBPRO_SIMPLE_NAV&&window.DBPRO_SIMPLE_NAV.toast){window.DBPRO_SIMPLE_NAV.toast(m);return}}catch(_){}try{if(typeof appAlert==='function')appAlert(m)}catch(_){}}

  var EXC=[
    ['permit',['Permits and inspection fees','Licenças (permit) e taxas de inspeção','Permisos y tasas de inspección']],
    ['demo',['Removal and disposal of an existing deck','Remoção e descarte de deck antigo','Retiro y desecho de un deck existente']],
    ['electric',['Electrical work and lighting','Parte elétrica e iluminação','Trabajo eléctrico e iluminación']],
    ['stain',['Staining, sealing or painting','Stain, selador ou pintura','Tinte, sellado o pintura']],
    ['hidden',['Repair of hidden damage found during the work','Reparo de danos escondidos encontrados durante a obra','Reparación de daños ocultos encontrados durante la obra']],
    ['yard',['Landscaping, sprinkler or lawn repair','Paisagismo, irrigação ou reparo do gramado','Jardinería, riego o reparación del césped']]
  ];
  var PLANS=[
    ['final',['All on completion','Tudo no final','Todo al terminar'],[[100,'done']]],
    ['50-50',['50% deposit · 50% on completion','50% de sinal · 50% no final','50% de anticipo · 50% al terminar'],[[50,'sign'],[50,'done']]],
    ['30-40-30',['30% deposit · 40% midway · 30% on completion','30% de sinal · 40% no meio · 30% no final','30% de anticipo · 40% a la mitad · 30% al terminar'],[[30,'sign'],[40,'mid'],[30,'done']]]
  ];
  function when(dl,w){return w==='sign'?D(dl,'Deposit, due at signing','Sinal, na assinatura','Anticipo, al firmar'):w==='mid'?D(dl,'When the framing is done','Quando a estrutura estiver pronta','Cuando la estructura esté lista'):D(dl,'On completion','Na conclusão da obra','Al terminar la obra')}

  /* ---------- settings ---------- */
  function st(){
    var s=load(K,{});
    if(!s.valid)s.valid=30;if(!s.plan)s.plan='50-50';if(!s.exc)s.exc=['permit','hidden'];if(s.excText==null)s.excText='';
    if(s.prices==null)s.prices=true;if(!s.next)s.next=1001;if(!s.nums)s.nums={};if(!s.sigs)s.sigs={};if(s.days==null)s.days='';
    return s;
  }
  function docLang(){var d=load(K_INV_DEF,{});return d.lang||'en'}
  function setDocLang(v){var d=load(K_INV_DEF,{});d.lang=v;save(K_INV_DEF,d)}
  function jobKey(){return (val('project')+'|'+val('client')).toLowerCase()}
  function number(commit){
    var s=st(),k=jobKey();
    if(s.nums[k])return s.nums[k];
    if(!commit)return String(s.next);
    s.nums[k]=String(s.next);s.next=Number(s.next)+1;
    var keys=Object.keys(s.nums);if(keys.length>300){delete s.nums[keys[0]]}
    save(K,s);return s.nums[k];
  }

  /* ---------- read the estimate that is on the screen ---------- */
  function vis(e){return !!(e&&e.offsetParent!==null&&!e.hidden)}
  function isPackage(){
    var b=$('estimateModePackageBtn');
    if(b&&(b.classList.contains('active')||b.classList.contains('selected')||b.getAttribute('aria-pressed')==='true'||b.getAttribute('aria-checked')==='true'))return true;
    try{if(/package/i.test(String(window.__dbproEstimateMode||document.body.getAttribute('data-estimate-mode')||localStorage.getItem('dbproEstimateMode')||'')))return true}catch(_){}
    var sec=$('packagePricingSection');return !!(sec&&!sec.hidden&&getComputedStyle(sec).display!=='none'&&!vis($('preciseScopeSection')||$('frameRate')));
  }
  function read(dl){
    var total=num(($('grand')||{}).textContent),area=num(($('areaOut')||{}).textContent),lines=[],pkg=isPackage(),included=[];
    function L(q,unit,desc,rate,amt){if(amt>0)lines.push({q:q,u:unit,d:desc,r:rate,a:amt})}
    if(pkg){
      L(0,'',D(dl,'Labor','Mão de obra','Mano de obra'),0,num(val('packageLaborPrice')));
      L(0,'',D(dl,'Materials','Materiais','Materiales'),0,num(val('packageMaterialPrice')));
      L(0,'',D(dl,'Permit','Licença (permit)','Permiso'),0,num(val('packagePermitPrice')));
      L(0,'',D(dl,'Other costs','Outros custos','Otros costos'),0,num(val('packageOtherPrice')));
      var g=document.querySelectorAll('#packageScopeGrid input:checked');
      for(var i=0;i<g.length;i++){var lb=g[i].closest('label');var tx=(lb?lb.textContent:g[i].value||'').replace(/\s+/g,' ').trim();if(tx)included.push(tx)}
      var oth=val('packageOtherScope');if(oth)included.push(oth);
    }else{
      var fr=num(val('frameRate')),dr=num(val('deckRate'));
      L(area,'sq ft',D(dl,'Deck framing and structure','Estrutura do deck (frame)','Estructura del deck'),fr,area*fr);
      L(area,'sq ft',D(dl,'Decking installation','Instalação do piso (decking)','Instalación del piso'),dr,area*dr);
      L(num(val('fascia')),'lin ft',D(dl,'Fascia','Fascia (acabamento lateral)','Fascia'),num(val('fasciaRate')),num(val('fascia'))*num(val('fasciaRate')));
      L(num(val('railing')),'lin ft',D(dl,'Railing','Guarda-corpo','Baranda'),num(val('railingRate')),num(val('railing'))*num(val('railingRate')));
      L(num(val('steps')),D(dl,'steps','degraus','escalones'),D(dl,'Stairs','Escada','Escalera'),num(val('stepRate')),num(val('steps'))*num(val('stepRate')));
      L(num(val('footings')),D(dl,'footings','sapatas','zapatas'),D(dl,'Footings','Sapatas (footings)','Zapatas'),num(val('footingRate')),num(val('footings'))*num(val('footingRate')));
    }
    var sum=lines.reduce(function(s,l){return s+l.a},0);if(!total)total=sum;
    return {pkg:pkg,total:total,area:area,lines:lines,sum:sum,included:included,w:val('width'),l:val('length'),
      project:val('project'),client:val('client'),address:val('jobAddress'),phone:val('contactPhone'),gc:val('jobCompany'),notes:val('notes'),days:num(val('days'))};
  }

  /* ---------- the card on the estimate screen ---------- */
  var built='';
  function build(){
    var page=$('estimatePage');if(!page)return false;
    var act=page.querySelector('.estimate-actions');if(!act)return false;
    var old=$('dbp27Est');if(old)old.parentNode.removeChild(old);
    var s=st(),box=document.createElement('div');box.id='dbp27Est';
    var h='<h3>'+T('Proposal for the client','Proposta para o cliente','Propuesta para el cliente')+'</h3>'
      +'<p class="es-sub">'+T('What the client receives: price, what is included, what is not, timeline and payment. Your costs and profit never appear.','O que o cliente recebe: preço, o que está incluído, o que não está, prazo e pagamento. Seus custos e seu lucro nunca aparecem.','Lo que recibe el cliente: precio, qué incluye, qué no, plazo y pago. Tus costos y tu ganancia nunca aparecen.')+'</p>'
      +'<div class="es-f"><span>'+T('Payment schedule','Forma de pagamento','Forma de pago')+'</span><div class="es-chips" id="esPlan">';
    PLANS.forEach(function(p){h+='<button type="button" data-plan="'+p[0]+'">'+T(p[1][0],p[1][1],p[1][2])+'</button>'});
    h+='</div></div>'
      +'<div class="es-two"><label class="es-f"><span>'+T('Valid for','Validade','Validez')+'</span><select id="esValid"><option value="15">'+T('15 days','15 dias','15 días')+'</option><option value="30">'+T('30 days','30 dias','30 días')+'</option><option value="60">'+T('60 days','60 dias','60 días')+'</option><option value="90">'+T('90 days','90 dias','90 días')+'</option></select></label>'
      +'<label class="es-f"><span>'+T('Working days','Dias de trabalho','Días de trabajo')+'</span><input id="esDays" inputmode="numeric" placeholder="'+T('e.g. 5','ex.: 5','ej.: 5')+'" autocomplete="off"></label></div>'
      +'<div class="es-f"><span>'+T('Not included in the price','Não está incluído no preço','No está incluido en el precio')+'</span><div class="es-chips" id="esExc">';
    EXC.forEach(function(e){h+='<button type="button" data-exc="'+e[0]+'">'+T(e[1][0],e[1][1],e[1][2])+'</button>'});
    h+='</div><input id="esExcText" placeholder="'+T('Something else not included (optional)','Outra coisa que não está incluída (opcional)','Otra cosa no incluida (opcional)')+'" autocomplete="off"></div>'
      +'<label class="es-check"><input type="checkbox" id="esPrices"><span>'+T('Show the price of each item (off = only the total)','Mostrar o preço de cada item (desligado = só o total)','Mostrar el precio de cada ítem (apagado = solo el total)')+'</span></label>'
      +'<label class="es-f"><span>'+T('Language of the proposal','Idioma da proposta','Idioma de la propuesta')+'</span><select id="esLang"><option value="en">English</option><option value="pt">Português</option><option value="es">Español</option></select></label>'
      +'<button type="button" class="es-primary" id="dbp27EstOpen">'+T('See the proposal','Ver a proposta','Ver la propuesta')+'</button>';
    box.innerHTML=h;act.parentNode.insertBefore(box,act);
    $('esValid').value=String(s.valid);$('esDays').value=s.days||'';$('esExcText').value=s.excText||'';$('esPrices').checked=!!s.prices;$('esLang').value=docLang();
    marks();
    $('esPlan').addEventListener('click',function(ev){var b=ev.target.closest('[data-plan]');if(!b)return;var s2=st();s2.plan=b.getAttribute('data-plan');save(K,s2);marks()});
    $('esExc').addEventListener('click',function(ev){var b=ev.target.closest('[data-exc]');if(!b)return;var s2=st(),k=b.getAttribute('data-exc'),i=s2.exc.indexOf(k);if(i>-1)s2.exc.splice(i,1);else s2.exc.push(k);save(K,s2);marks()});
    $('esValid').addEventListener('change',function(ev){var s2=st();s2.valid=Number(ev.target.value)||30;save(K,s2)});
    $('esDays').addEventListener('input',function(ev){var s2=st();s2.days=ev.target.value.replace(/[^0-9.]/g,'');save(K,s2)});
    $('esExcText').addEventListener('input',function(ev){var s2=st();s2.excText=ev.target.value;save(K,s2)});
    $('esPrices').addEventListener('change',function(ev){var s2=st();s2.prices=!!ev.target.checked;save(K,s2)});
    $('esLang').addEventListener('change',function(ev){setDocLang(ev.target.value)});
    $('dbp27EstOpen').addEventListener('click',open);
    /* the two old buttons now open the same proposal */
    var bs=act.querySelectorAll('button');
    for(var i=0;i<bs.length;i++){var oc=bs[i].getAttribute('onclick')||'';if(/printEstimate|shareCurrentEstimate/.test(oc))bs[i].style.display='none'}
    built=lang();return true;
  }
  function marks(){
    var s=st(),a=document.querySelectorAll('#esPlan [data-plan]'),b=document.querySelectorAll('#esExc [data-exc]'),i;
    for(i=0;i<a.length;i++)a[i].classList.toggle('on',a[i].getAttribute('data-plan')===s.plan);
    for(i=0;i<b.length;i++)b[i].classList.toggle('on',s.exc.indexOf(b[i].getAttribute('data-exc'))>-1);
  }

  /* ---------- the document ---------- */
  function docHtml(commit){
    var dl=docLang(),s=st(),r=read(dl),pr=profile(),h='';
    var cname=pr.company||D(dl,'Your company','Sua empresa','Tu empresa'),contact=[pr.phone,pr.email,pr.address,pr.website].filter(Boolean),lic=pr.license||pr.licenseNumber||'';
    var d0=today(),d1=new Date(d0.getTime());d1.setDate(d1.getDate()+(Number(s.valid)||30));
    var days=Number(s.days)||r.days||0;
    h+='<div class="ivd-head"><div class="ivd-co">'+(pr.logo?'<img alt="" src="'+esc(pr.logo)+'">':'')+'<h2>'+esc(cname)+'</h2>'+(contact.length?'<p>'+contact.map(esc).join('<br>')+'</p>':'')+(lic?'<p>'+D(dl,'License','Licença','Licencia')+' '+esc(lic)+'</p>':'')+'</div>'
      +'<div class="ivd-meta"><b>'+D(dl,'ESTIMATE','ORÇAMENTO','PRESUPUESTO')+'</b><span>'+D(dl,'No.','Nº','N.º')+' '+esc(number(commit))+'</span><span>'+D(dl,'Date','Data','Fecha')+': '+esc(fmtDate(d0,dl))+'</span><span>'+D(dl,'Valid until','Válido até','Válido hasta')+': '+esc(fmtDate(d1,dl))+'</span></div></div>';
    h+='<div class="ivd-to"><div><small>'+D(dl,'PREPARED FOR','PREPARADO PARA','PREPARADO PARA')+'</small><b>'+esc(r.client||'—')+'</b>'+[r.address,r.phone,r.gc].filter(Boolean).map(function(v){return '<span>'+esc(v)+'</span>'}).join('')+'</div>'
      +'<div><small>'+D(dl,'JOB','OBRA','OBRA')+'</small><b>'+esc(r.project||D(dl,'Deck project','Projeto de deck','Proyecto de deck'))+'</b>'+((r.w&&r.l)?'<span>'+esc(r.w)+' × '+esc(r.l)+(r.area?' · '+r.area.toFixed(0)+' sq ft':'')+'</span>':(r.area?'<span>'+r.area.toFixed(0)+' sq ft</span>':''))+'</div></div>';
    if(r.notes)h+='<div class="ivd-box es-scope"><small>'+D(dl,'SCOPE OF WORK','ESCOPO DO SERVIÇO','ALCANCE DEL TRABAJO')+'</small><p>'+esc(r.notes).replace(/\n/g,'<br>')+'</p></div>';
    if(r.included.length)h+='<div class="ivd-box es-scope"><small>'+D(dl,'INCLUDED','INCLUÍDO','INCLUIDO')+'</small><ul>'+r.included.map(function(v){return '<li>'+esc(v)+'</li>'}).join('')+'</ul></div>';
    if(r.lines.length){
      h+='<table class="ivd-t"><thead><tr><th>'+D(dl,'Description','Descrição','Descripción')+'</th>'+(s.prices?'<th>'+D(dl,'Amount','Valor','Importe')+'</th>':'')+'</tr></thead><tbody>';
      r.lines.forEach(function(l){
        var q=l.q?(' <i>'+(Math.round(l.q*100)/100)+' '+esc(l.u)+(s.prices&&l.r?' × '+money(l.r):'')+'</i>'):'';
        h+='<tr><td>'+esc(l.d)+q+'</td>'+(s.prices?'<td>'+money(l.a)+'</td>':'')+'</tr>';
      });
      h+='</tbody></table>';
    }
    h+='<div class="ivd-sum"><div class="b"><span>'+D(dl,'Total price','Preço total','Precio total')+'</span><b>'+money(r.total)+'</b></div></div>';
    var plan=PLANS.filter(function(p){return p[0]===s.plan})[0]||PLANS[1];
    h+='<div class="ivd-box"><small>'+D(dl,'PAYMENT SCHEDULE','FORMA DE PAGAMENTO','FORMA DE PAGO')+'</small>';
    var left=r.total;
    plan[2].forEach(function(p,i){var amt=i===plan[2].length-1?left:Math.round(r.total*p[0])/100;left-=amt;h+='<div class="ivd-pay"><span>'+p[0]+'% · '+when(dl,p[1])+'</span><b>'+money(amt)+'</b></div>'});
    h+='</div>';
    if(days)h+='<div class="ivd-box"><small>'+D(dl,'TIMELINE','PRAZO','PLAZO')+'</small><p>'+D(dl,'About '+days+' working day'+(days===1?'':'s')+' from the start date, weather and inspections permitting.','Cerca de '+days+' dia'+(days===1?'':'s')+' de trabalho a partir do início, dependendo do clima e das inspeções.','Cerca de '+days+' día'+(days===1?'':'s')+' de trabajo desde el inicio, según el clima y las inspecciones.')+'</p></div>';
    var ex=EXC.filter(function(e){return s.exc.indexOf(e[0])>-1}).map(function(e){return D(dl,e[1][0],e[1][1],e[1][2])});
    if((s.excText||'').trim())ex.push(s.excText.trim());
    if(ex.length)h+='<div class="ivd-box"><small>'+D(dl,'NOT INCLUDED','NÃO INCLUÍDO','NO INCLUIDO')+'</small><ul>'+ex.map(function(v){return '<li>'+esc(v)+'</li>'}).join('')+'</ul></div>';
    h+='<p class="ivd-note">'+D(dl,'Any change to this scope will be priced and agreed in writing before the work is done.','Qualquer mudança neste escopo será orçada e combinada por escrito antes de ser feita.','Cualquier cambio en este alcance se cotizará y acordará por escrito antes de hacerse.')+'</p>';
    var sg=s.sigs[jobKey()];
    h+='<div class="es-sign"><div><div class="es-line">'+(sg?'<img alt="" src="'+sg.img+'">':'')+'</div><small>'+D(dl,'Client signature','Assinatura do cliente','Firma del cliente')+(sg?' · '+esc(sg.date):'')+'</small></div><div><div class="es-line"></div><small>'+D(dl,'Date','Data','Fecha')+'</small></div></div>';
    return {html:h,r:r,dl:dl,signed:!!sg};
  }
  function text(){
    var dl=docLang(),s=st(),r=read(dl),pr=profile(),L=[];
    var d1=today();d1.setDate(d1.getDate()+(Number(s.valid)||30));
    if(pr.company)L.push(pr.company);
    L.push(D(dl,'ESTIMATE','ORÇAMENTO','PRESUPUESTO')+' '+D(dl,'No.','Nº','N.º')+' '+number(true)+' · '+fmtDate(today(),dl));
    if(r.client)L.push(D(dl,'Prepared for','Preparado para','Preparado para')+': '+r.client);
    if(r.project)L.push(D(dl,'Job','Obra','Obra')+': '+r.project+(r.address?' — '+r.address:''));
    L.push('');
    if(r.notes){L.push(r.notes);L.push('')}
    r.included.forEach(function(v){L.push('✓ '+v)});
    r.lines.forEach(function(l){L.push('• '+l.d+(l.q?' ('+(Math.round(l.q*100)/100)+' '+l.u+')':'')+(s.prices?': '+money(l.a):''))});
    L.push('');L.push(D(dl,'Total price','Preço total','Precio total')+': '+money(r.total));
    var plan=PLANS.filter(function(p){return p[0]===s.plan})[0]||PLANS[1],left=r.total;
    plan[2].forEach(function(p,i){var amt=i===plan[2].length-1?left:Math.round(r.total*p[0])/100;left-=amt;L.push(p[0]+'% · '+when(dl,p[1])+': '+money(amt))});
    var days=Number(s.days)||r.days||0;if(days)L.push(D(dl,'Timeline: about '+days+' working days','Prazo: cerca de '+days+' dias de trabalho','Plazo: cerca de '+days+' días de trabajo'));
    var ex=EXC.filter(function(e){return s.exc.indexOf(e[0])>-1}).map(function(e){return D(dl,e[1][0],e[1][1],e[1][2])});if((s.excText||'').trim())ex.push(s.excText.trim());
    if(ex.length)L.push(D(dl,'Not included','Não incluído','No incluido')+': '+ex.join('; '));
    L.push(D(dl,'Valid until','Válido até','Válido hasta')+' '+fmtDate(d1,dl));
    if(pr.phone)L.push(pr.phone);
    return L.filter(function(v,i){return v!==''||L[i-1]!==''}).join('\n');
  }

  /* ---------- preview, signature, print ---------- */
  function open(){
    var dl=docLang(),r=read(dl);
    if(r.total<=0){toast(T('This estimate has no price yet. Fill in the measurements and your prices first.','Este orçamento ainda não tem preço. Preencha as medidas e os seus valores primeiro.','Este presupuesto aún no tiene precio. Completa las medidas y tus precios primero.'));return}
    close();
    var ov=document.createElement('div');ov.id='dbp27EstOverlay';
    ov.innerHTML='<div class="eo-bar no-print"><button type="button" id="eoClose" aria-label="'+T('Close','Fechar','Cerrar')+'">✕</button><b>'+T('Proposal for the client','Proposta para o cliente','Propuesta para el cliente')+'</b></div>'
      +'<div class="eo-scroll"><div id="dbp27EstDoc" class="invoice-preview"></div></div>'
      +'<div class="eo-actions no-print"><button type="button" id="eoSign">'+T('Client signs here','Cliente assina aqui','El cliente firma aquí')+'</button><button type="button" id="eoShare">'+T('Send as a message','Enviar por mensagem','Enviar por mensaje')+'</button><button type="button" class="p" id="eoPdf">'+T('Make the PDF','Gerar o PDF','Generar el PDF')+'</button></div>';
    document.body.appendChild(ov);
    paintDoc(true);
    $('eoClose').onclick=close;$('eoPdf').onclick=print;$('eoSign').onclick=sign;
    $('eoShare').onclick=function(){var t=text();window.__dbp27LastEstimateText=t;try{if(typeof shareText==='function'){shareText(D(docLang(),'Estimate','Orçamento','Presupuesto'),t);return}}catch(_){}try{navigator.clipboard.writeText(t)}catch(_){}};
  }
  function paintDoc(commit){var d=$('dbp27EstDoc');if(!d)return;var o=docHtml(commit);d.innerHTML=o.html;var b=$('eoSign');if(b)b.textContent=o.signed?T('Sign again','Assinar de novo','Firmar otra vez'):T('Client signs here','Cliente assina aqui','El cliente firma aquí')}
  function close(){var ov=$('dbp27EstOverlay');if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);printDone()}
  function printDone(){document.body.classList.remove('dbp27-est-print');var s=$('dbp27EstPrintCss');if(s&&s.parentNode)s.parentNode.removeChild(s)}
  function printPrep(){
    if(!$('dbp27EstOverlay'))return false;
    printDone();
    var s=document.createElement('style');s.id='dbp27EstPrintCss';
    s.textContent='@page{size:8.5in 11in!important;margin:.6in!important}@media print{html,body{background:#fff!important;height:auto!important;overflow:visible!important}body.dbp27-est-print>*:not(#dbp27EstOverlay):not(style){display:none!important}body.dbp27-est-print #dbp27EstOverlay{display:block!important;position:static!important;visibility:visible!important;opacity:1!important;background:#fff!important;height:auto!important;overflow:visible!important}body.dbp27-est-print #dbp27EstOverlay *{visibility:visible!important}body.dbp27-est-print #dbp27EstOverlay .no-print{display:none!important}body.dbp27-est-print #dbp27EstOverlay .eo-scroll{overflow:visible!important;height:auto!important;padding:0!important;position:static!important}body.dbp27-est-print #dbp27EstDoc{border:0!important;border-radius:0!important;max-width:none!important;margin:0!important;padding:0!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}}';
    document.body.appendChild(s);document.body.classList.add('dbp27-est-print');return true;
  }
  function print(){
    if(!printPrep())return;
    var once=function(){window.removeEventListener('afterprint',once);printDone()};
    window.addEventListener('afterprint',once);
    setTimeout(function(){try{window.print()}catch(_){printDone()}},80);
  }
  function sign(){
    var old=$('dbp27EstSign');if(old)old.parentNode.removeChild(old);
    var w=document.createElement('div');w.id='dbp27EstSign';w.className='no-print';
    w.innerHTML='<div class="sg-card"><b>'+T('Client signature','Assinatura do cliente','Firma del cliente')+'</b><p>'+T('Hand the phone to the client to sign with a finger.','Entregue o celular ao cliente para assinar com o dedo.','Entrega el teléfono al cliente para firmar con el dedo.')+'</p><canvas id="sgPad" width="640" height="260"></canvas><div class="sg-row"><button type="button" id="sgClear">'+T('Clear','Limpar','Borrar')+'</button><button type="button" id="sgCancel">'+T('Cancel','Cancelar','Cancelar')+'</button><button type="button" class="p" id="sgOk">'+T('Save signature','Salvar assinatura','Guardar firma')+'</button></div></div>';
    ($('dbp27EstOverlay')||document.body).appendChild(w);
    var c=$('sgPad'),x=c.getContext('2d'),down=false,drawn=false;
    x.lineWidth=3;x.lineCap='round';x.lineJoin='round';x.strokeStyle='#0F1B2D';
    function pos(e){var r=c.getBoundingClientRect();return {x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height}}
    c.addEventListener('pointerdown',function(e){e.preventDefault();down=true;try{c.setPointerCapture(e.pointerId)}catch(_){}var p=pos(e);x.beginPath();x.moveTo(p.x,p.y)});
    c.addEventListener('pointermove',function(e){if(!down)return;e.preventDefault();var p=pos(e);x.lineTo(p.x,p.y);x.stroke();drawn=true});
    function up(){down=false}
    c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
    $('sgClear').onclick=function(){x.clearRect(0,0,c.width,c.height);drawn=false};
    $('sgCancel').onclick=function(){w.parentNode.removeChild(w)};
    $('sgOk').onclick=function(){
      if(!drawn){toast(T('Sign in the box first.','Assine no quadro primeiro.','Firma en el cuadro primero.'));return}
      var s=st();s.sigs[jobKey()]={img:c.toDataURL('image/png'),date:fmtDate(today(),docLang())};
      var keys=Object.keys(s.sigs);if(keys.length>12)delete s.sigs[keys[0]];
      save(K,s);w.parentNode.removeChild(w);paintDoc(true);
      var d=$('dbp27EstDoc');if(d)try{d.querySelector('.es-sign').scrollIntoView({block:'center'})}catch(_){}
    };
  }

  function init(){
    if(!$('estimatePage'))return;
    window.printEstimate=open;window.shareCurrentEstimate=open;
    try{build()}catch(e){try{console.warn('[estimate]',e)}catch(_){}}
    setInterval(function(){var p=$('estimatePage');if(!p||p.classList.contains('hidden')||!p.offsetParent)return;if(built!==lang()||!$('dbp27Est'))try{build()}catch(_){}} ,1500);
  }
  window.DBPRO_ESTIMATE={open:open,close:close,text:text,read:read,printPrep:printPrep,printDone:printDone};
  if(document.readyState==='complete')setTimeout(init,0);else window.addEventListener('load',function(){setTimeout(init,0)});
})();
