/* DB Pro P84.27.23 — Invoice screen rebuilt.
   What the most used contractor invoice apps have in common and this screen lacked:
   line items, automatic numbering, due date, deposit request, payment status,
   payment instructions, a note to the client, tax/discount, client contact details,
   an invoice without a saved job, and the document in the client's language.
   This layer keeps the app's own selects/inputs (same ids) and its storage for
   projects, payments and extras; invoice-only data lives in localStorage. */
(function(){
  'use strict';
  var K_INV='dbp27InvoicesV1', K_DEF='dbp27InvoiceDefaultsV1', MANUAL='__manual';
  function $(id){return document.getElementById(id)}
  function lang(){try{return (window.__dbproLangChoice&&window.__dbproLangChoice())||localStorage.getItem('dbproLangChoice')||'en'}catch(_){return 'en'}}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function money(v){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(v)||0)}catch(_){return '$'+(Number(v)||0).toFixed(2)}}
  function num(v){var t=String(v==null?'':v).replace(/[$\s]/g,'');if(t.indexOf(',')>-1&&t.indexOf('.')>-1)t=t.replace(/,/g,'');else t=t.replace(',','.');var n=parseFloat(t);return isFinite(n)?n:0}
  function load(k,d){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v&&typeof v==='object'?v:d}catch(_){return d}}
  function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}
  function projects(){try{return (typeof getP==='function'?getP():[])||[]}catch(_){return []}}
  function profile(){try{return (typeof getProfile==='function'?getProfile():{})||{}}catch(_){return {}}}
  function company(){try{return typeof activeCompany==='function'?activeCompany():null}catch(_){return null}}
  function fin(p){try{if(typeof financeData==='function')return financeData(p)}catch(_){}var b=Number(p.baseTotal!=null?p.baseTotal:p.total)||0;return {base:b,extras:[],payments:[],received:0,contractTotal:b}}
  function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function addDays(iso,n){var p=String(iso).split('-'),d=new Date(Number(p[0]),Number(p[1])-1,Number(p[2]));d.setDate(d.getDate()+n);return d}
  function fmtDate(d,dl){try{return d.toLocaleDateString(dl==='pt'?'pt-BR':dl==='es'?'es-US':'en-US',{year:'numeric',month:'short',day:'numeric'})}catch(_){return d.toDateString()}}
  function isoToDate(iso){return addDays(iso||today(),0)}

  /* ---------- state ---------- */
  function defaults(){var d=load(K_DEF,{});if(!d.next)d.next=1001;if(!d.terms)d.terms='receipt';if(!d.lang)d.lang='en';if(d.pay==null)d.pay='';if(d.note==null)d.note='';return d}
  function key(){var s=$('invoiceProject'),v=s?s.value:'';return v&&v!==MANUAL?'p:'+v:'manual'}
  function project(){var s=$('invoiceProject'),v=s?s.value:'';if(!v||v===MANUAL)return null;return projects().filter(function(p){return String(p.id)===String(v)})[0]||null}
  function inv(k){
    var all=load(K_INV,{}),d=defaults(),x=all[k];
    if(!x){x={num:'',date:today(),terms:d.terms,items:[],tax:0,disc:0,dep:0,note:d.note,pay:d.pay,paid:0};
      all[k]=x;save(K_INV,all)}
    if(!Array.isArray(x.items))x.items=[];
    return x;
  }
  /* the number is only taken from the sequence when the invoice is really used (edited, printed or sent) */
  function put(k,x,keepNum){if(!keepNum&&!x.num){var d=defaults();x.num=String(d.next);d.next=Number(d.next)+1;save(K_DEF,d)}var all=load(K_INV,{});all[k]=x;save(K_INV,all)}
  function shownNum(x){return x.num||String(defaults().next)}
  function commit(){var k=key(),x=inv(k);if(!x.num){put(k,x);var e=$('invoiceNumber');if(e)e.value=x.num}}
  function setDef(name,val){var d=defaults();d[name]=val;save(K_DEF,d)}

  /* ---------- numbers ---------- */
  function calc(){
    var k=key(),x=inv(k),p=project(),lines=[],f=null,dl=defaults().lang;
    if(p){
      f=fin(p);
      var nm=($('invoiceProjectName')&&$('invoiceProjectName').value.trim())||p.project||'';
      var area=Number(p.area)||0;
      lines.push({d:(p.notes&&String(p.notes).trim())||(D(dl,'Labor and deck construction','Mão de obra e construção do deck','Mano de obra y construcción del deck')+(nm?' — '+nm:'')+(area?' — '+area.toFixed(0)+' sq ft':'')),a:f.base,src:'job'});
      (f.extras||[]).forEach(function(e){lines.push({d:e.desc||D(dl,'Extra service','Serviço extra','Servicio extra'),a:Number(e.amount)||0,src:'extra'})});
    }
    x.items.forEach(function(it,i){lines.push({d:it.d,a:Number(it.a)||0,src:'item',i:i})});
    var sub=lines.reduce(function(s,l){return s+l.a},0),disc=Math.min(sub,Math.max(0,Number(x.disc)||0)),taxable=sub-disc,tax=taxable*(Math.max(0,Number(x.tax)||0)/100),total=taxable+tax;
    var paid=p?Number(f.received)||0:Math.max(0,Number(x.paid)||0),bal=Math.max(0,total-paid),dep=Math.min(total,Math.max(0,Number(x.dep)||0)),depDue=Math.max(0,dep-paid);
    var due=null;if(x.terms!=='receipt')due=addDays(x.date||today(),Number(x.terms)||0);
    var st='unpaid';if(total>0&&paid>=total-0.005)st='paid';else if(paid>0)st='partial';
    if(st!=='paid'&&due&&isoToDate(today())>due)st='overdue';
    return {k:k,x:x,p:p,f:f,lines:lines,sub:sub,disc:disc,tax:tax,total:total,paid:paid,bal:bal,dep:dep,depDue:depDue,due:due,st:st,dl:dl};
  }
  function D(dl,en,pt,es){return dl==='pt'?pt:dl==='es'?es:en}

  /* ---------- editor ---------- */
  var built='',lastKey=null;
  function field(label,inner,hint){return '<label class="iv-f"><span>'+label+'</span>'+inner+(hint?'<small>'+hint+'</small>':'')+'</label>'}
  function build(){
    var page=$('invoicePage');if(!page)return false;
    var old=page.querySelector(':scope > .card.no-print');
    var sel=$('invoiceProject'),comp=$('invoiceCompany'),cn=$('invoiceCustomerName'),pn=$('invoiceProjectName'),paid=$('amountPaid'),nb=$('invoiceNumber');
    if(!sel||!cn||!pn||!paid||!nb)return false;
    var box=$('dbp27Inv');if(box)box.parentNode.removeChild(box);
    box=document.createElement('div');box.id='dbp27Inv';box.className='no-print';
    box.innerHTML=
      '<section class="iv-card"><h3><i>1</i>'+T('Job and client','Obra e cliente','Obra y cliente')+'</h3>'
      +'<div id="ivCompanyRow">'+field(T('Your company on the invoice','Sua empresa na fatura','Tu empresa en la factura'),'<span data-slot="company"></span>')+'</div>'
      +field(T('Saved job','Obra salva','Obra guardada'),'<span data-slot="project"></span>',T('Pick a job and the values fill in. Or choose "Invoice without a saved job".','Escolha a obra e os valores se preenchem. Ou escolha "Fatura sem obra salva".','Elige la obra y los valores se completan. O elige "Factura sin obra guardada".'))
      +field(T('Client name','Nome do cliente','Nombre del cliente'),'<span data-slot="client"></span>')
      +field(T('Job name','Nome da obra','Nombre de la obra'),'<span data-slot="job"></span>')
      +'<button type="button" class="iv-link" id="ivMoreClient">'+T('＋ Client address, phone and e-mail','＋ Endereço, telefone e e-mail do cliente','＋ Dirección, teléfono y correo del cliente')+'</button>'
      +'<div id="ivClientMore" hidden>'
      +field(T('Address','Endereço','Dirección'),'<input id="ivAddr" autocomplete="off">')
      +field(T('Phone','Telefone','Teléfono'),'<input id="ivPhone" inputmode="tel" autocomplete="off">')
      +field(T('E-mail','E-mail','Correo'),'<input id="ivEmail" inputmode="email" autocomplete="off">')
      +'</div></section>'

      +'<section class="iv-card"><h3><i>2</i>'+T('What you are charging','O que está sendo cobrado','Lo que estás cobrando')+'</h3>'
      +'<div id="dbp27InvItems"></div>'
      +'<div class="iv-add"><input id="ivNewD" placeholder="'+T('Item, e.g. Extra railing','Item, ex.: Guarda-corpo extra','Ítem, ej.: Baranda extra')+'" autocomplete="off"><div class="iv-add2"><input id="ivNewA" inputmode="decimal" placeholder="$ 0.00" autocomplete="off"><button type="button" id="ivAddBtn">'+T('＋ Add','＋ Adicionar','＋ Agregar')+'</button></div></div>'
      +'<div class="iv-two">'+field(T('Discount ($)','Desconto ($)','Descuento ($)'),'<input id="ivDisc" inputmode="decimal" placeholder="0" autocomplete="off">')+field(T('Sales tax (%)','Imposto (%)','Impuesto (%)'),'<input id="ivTax" inputmode="decimal" placeholder="0" autocomplete="off">')+'</div>'
      +'<div class="iv-sum" id="ivSum"></div></section>'

      +'<section class="iv-card"><h3><i>3</i>'+T('Payment','Pagamento','Pago')+'</h3>'
      +field(T('Already paid ($)','Já pago ($)','Ya pagado ($)'),'<span data-slot="paid"></span>','<span id="ivPaidHint"></span>')
      +'<button type="button" class="iv-btn2" id="ivRegPay" hidden>'+T('Record a payment received','Registrar pagamento recebido','Registrar un pago recibido')+'</button>'
      +field(T('Deposit to ask for now ($)','Sinal para pedir agora ($)','Anticipo a pedir ahora ($)'),'<input id="ivDep" inputmode="decimal" placeholder="0" autocomplete="off">')
      +'<div class="iv-chips" id="ivDepChips"><button type="button" data-dep="0">'+T('No deposit','Sem sinal','Sin anticipo')+'</button><button type="button" data-dep="30">30%</button><button type="button" data-dep="50">50%</button></div>'
      +field(T('Payment due','Vencimento','Vencimiento'),'<select id="ivTerms"><option value="receipt">'+T('On receipt','No recebimento','Al recibir')+'</option><option value="7">'+T('In 7 days','Em 7 dias','En 7 días')+'</option><option value="15">'+T('In 15 days','Em 15 dias','En 15 días')+'</option><option value="30">'+T('In 30 days','Em 30 dias','En 30 días')+'</option></select>')
      +field(T('How the client pays you','Como o cliente paga você','Cómo te paga el cliente'),'<textarea id="ivPay" rows="3" placeholder="'+T('E.g. Zelle: (215) 555-0100 · Check payable to My Company LLC · Cash','Ex.: Zelle: (215) 555-0100 · Cheque em nome de My Company LLC · Dinheiro','Ej.: Zelle: (215) 555-0100 · Cheque a nombre de My Company LLC · Efectivo')+'"></textarea>',T('Saved for your next invoices.','Fica salvo para as próximas faturas.','Queda guardado para tus próximas facturas.'))
      +field(T('Note to the client','Mensagem para o cliente','Mensaje para el cliente'),'<textarea id="ivNote" rows="2" placeholder="'+T('E.g. Thank you for your business.','Ex.: Obrigado pela preferência.','Ej.: Gracias por su preferencia.')+'"></textarea>')
      +'</section>'

      +'<section class="iv-card"><h3><i>4</i>'+T('Number, date and language','Número, data e idioma','Número, fecha e idioma')+'</h3>'
      +'<div class="iv-two">'+field(T('Invoice no.','Fatura nº','Factura n.º'),'<span data-slot="number"></span>')+field(T('Date','Data','Fecha'),'<input id="ivDate" type="date">')+'</div>'
      +field(T('Language of the invoice','Idioma da fatura','Idioma de la factura'),'<select id="ivLang"><option value="en">English</option><option value="pt">Português</option><option value="es">Español</option></select>',T('The language your client reads. It can be different from the app.','O idioma que o seu cliente lê. Pode ser diferente do idioma do app.','El idioma que lee tu cliente. Puede ser distinto al de la app.'))
      +'</section>'

      +'<div class="iv-actions"><button type="button" class="iv-primary" id="dbp27InvPdf">'+T('Make the PDF','Gerar o PDF','Generar el PDF')+'</button><button type="button" class="iv-secondary" id="dbp27InvShare">'+T('Send as a message','Enviar por mensagem','Enviar por mensaje')+'</button></div>'
      +'<p class="iv-tip">'+T('"Make the PDF" opens the print screen. Choose "Save as PDF" to get the file and send it.','"Gerar o PDF" abre a tela de impressão. Escolha "Salvar como PDF" para ter o arquivo e enviar.','"Generar el PDF" abre la pantalla de impresión. Elige "Guardar como PDF" para tener el archivo y enviarlo.')+'</p>'
      +'<h3 class="iv-prev">'+T('This is what your client receives','É isto que o seu cliente recebe','Esto es lo que recibe tu cliente')+'</h3>';
    (old&&old.parentNode===page)?page.insertBefore(box,old):page.insertBefore(box,page.querySelector('.invoice-preview'));
    function slot(n,el){var s=box.querySelector('[data-slot="'+n+'"]');if(s&&el)s.parentNode.replaceChild(el,s)}
    if(comp)slot('company',comp);slot('project',sel);slot('client',cn);slot('job',pn);slot('paid',paid);slot('number',nb);
    paid.type='text';paid.setAttribute('inputmode','decimal');
    cn.placeholder=T('Client name','Nome do cliente','Nombre del cliente');pn.placeholder=T('Job name','Nome da obra','Nombre de la obra');nb.placeholder='1001';
    if(old){old.style.display='none';old.setAttribute('data-dbp27-old','1')}
    var orig=page.querySelector('.invoice-preview:not(#dbp27InvDoc)');if(orig){orig.style.display='none';orig.classList.add('no-print')}
    var br=page.querySelectorAll(':scope > br');for(var i=0;i<br.length;i++)br[i].style.display='none';
    if(printMark)printDone();
    var doc=$('dbp27InvDoc');if(!doc){doc=document.createElement('div');doc.id='dbp27InvDoc';doc.className='invoice-preview';page.appendChild(doc)}
    var h1=page.querySelector(':scope > h1'),sub=page.querySelector(':scope > p.sub');
    if(h1)h1.textContent=T('Invoice','Fatura','Factura');
    if(sub)sub.textContent=T('Fill in 4 short steps. The invoice at the bottom updates as you type.','Preencha 4 passos curtos. A fatura lá embaixo se atualiza enquanto você digita.','Completa 4 pasos cortos. La factura de abajo se actualiza mientras escribes.');

    /* events */
    function on(id,ev,fn){var e=$(id);if(e)e.addEventListener(ev,fn)}
    function upd(name,parse){return function(ev){var k=key(),x=inv(k);x[name]=parse?parse(ev.target.value):ev.target.value;put(k,x);paint()}}
    on('ivAddr','input',upd('addr'));on('ivPhone','input',upd('phone'));on('ivEmail','input',upd('email'));
    on('ivDisc','input',upd('disc',num));on('ivTax','input',upd('tax',num));on('ivDep','input',upd('dep',num));
    on('ivTerms','change',function(ev){var k=key(),x=inv(k);x.terms=ev.target.value;put(k,x);setDef('terms',x.terms);paint()});
    on('ivPay','input',function(ev){var k=key(),x=inv(k);x.pay=ev.target.value;put(k,x);setDef('pay',x.pay);paint()});
    on('ivNote','input',function(ev){var k=key(),x=inv(k);x.note=ev.target.value;put(k,x);setDef('note',x.note);paint()});
    on('ivDate','change',upd('date'));
    on('ivLang','change',function(ev){setDef('lang',ev.target.value);paint()});
    on('ivMoreClient','click',function(){var m=$('ivClientMore');m.hidden=!m.hidden});
    on('ivAddBtn','click',addItem);
    on('ivNewA','keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();addItem()}});
    on('ivRegPay','click',function(){var p=project();if(p&&typeof openProjectFinance==='function')openProjectFinance(String(p.id))});
    on('dbp27InvPdf','click',function(){if(!ready())return;printDoc()});
    on('dbp27InvShare','click',function(){if(!ready())return;commit();share()});
    box.addEventListener('change',function(ev){if(ev.target&&ev.target.id==='invoiceProject')wantManual=ev.target.value===MANUAL},true);
    $('ivDepChips').addEventListener('click',function(ev){var b=ev.target.closest('[data-dep]');if(!b)return;var c=calc(),pc=Number(b.getAttribute('data-dep')),k=key(),x=inv(k);x.dep=Math.round(c.total*pc)/100;put(k,x);$('ivDep').value=x.dep?x.dep.toFixed(2):'';paint()});
    $('dbp27InvItems').addEventListener('click',function(ev){var b=ev.target.closest('[data-del]');if(!b)return;var k=key(),x=inv(k);x.items.splice(Number(b.getAttribute('data-del')),1);put(k,x);paint()});
    nb.addEventListener('input',function(){var k=key(),x=inv(k);x.num=nb.value.trim();put(k,x,true);var n=parseInt(x.num,10);if(isFinite(n)){var d=defaults();if(n>=d.next){d.next=n+1;save(K_DEF,d)}}});
    paid.addEventListener('input',function(){if(project())return;var k=key(),x=inv(k);x.paid=num(paid.value);put(k,x)});
    built=lang();lastKey=null;return true;
  }
  function addItem(){
    var d=$('ivNewD'),a=$('ivNewA'),desc=d.value.trim(),amt=num(a.value);
    if(!desc){d.focus();toast(T('Type what the item is.','Digite o que é o item.','Escribe qué es el ítem.'));return}
    if(!amt){a.focus();toast(T('Type the value of the item.','Digite o valor do item.','Escribe el valor del ítem.'));return}
    var k=key(),x=inv(k);x.items.push({d:desc,a:amt});put(k,x);d.value='';a.value='';paint();
  }
  function toast(m){try{if(window.DBPRO_SIMPLE_NAV&&window.DBPRO_SIMPLE_NAV.toast){window.DBPRO_SIMPLE_NAV.toast(m);return}}catch(_){}try{if(typeof appAlert==='function'){appAlert(m);return}}catch(_){}}
  function ready(){
    var c=calc();
    if(c.total<=0){toast(T('This invoice has no value yet. Choose a job or add an item.','Esta fatura ainda não tem valor. Escolha uma obra ou adicione um item.','Esta factura aún no tiene valor. Elige una obra o agrega un ítem.'));var e=$('ivNewD');if(e)try{e.scrollIntoView({block:'center'})}catch(_){}return false}
    return true;
  }

  /* ---------- project select: add "without a saved job" ---------- */
  function fixSelect(){
    var s=$('invoiceProject');if(!s)return;
    var has=false,empty=null;for(var i=0;i<s.options.length;i++){if(s.options[i].value===MANUAL)has=true;if(s.options[i].value==='')empty=s.options[i]}
    if(empty)s.removeChild(empty);
    if(!has){var o=document.createElement('option');o.value=MANUAL;s.appendChild(o)}
    for(var j=0;j<s.options.length;j++)if(s.options[j].value===MANUAL)s.options[j].textContent=T('Invoice without a saved job','Fatura sem obra salva','Factura sin obra guardada');
    if((wantManual||!s.value)&&s.value!==MANUAL){s.value=MANUAL;lastKey=null}
  }
  var wantManual=false;

  /* ---------- paint ---------- */
  function setVal(id,v){var e=$(id);if(e&&document.activeElement!==e)e.value=v}
  function paint(){
    var page=$('invoicePage');if(!page||page.classList.contains('hidden'))return;
    if(printMark&&!window.matchMedia('print').matches&&!$('dbp27InvPrintCss'))printDone();
    if(built!==lang()||!$('dbp27Inv')){if(!build())return}
    fixSelect();
    var s=$('invoiceProject');wantManual=!!(s&&s.value===MANUAL);
    var c=calc(),x=c.x,k=c.k,p=c.p;
    if(k!==lastKey){
      lastKey=k;
      if(p){if(x.addr==null&&p.jobAddress)x.addr=p.jobAddress;if(x.phone==null&&p.contactPhone)x.phone=p.contactPhone;put(k,x,true)}
      $('ivAddr').value=x.addr||'';$('ivPhone').value=x.phone||'';$('ivEmail').value=x.email||'';
      $('ivDisc').value=x.disc?x.disc:'';$('ivTax').value=x.tax?x.tax:'';$('ivDep').value=x.dep?Number(x.dep).toFixed(2):'';
      $('ivTerms').value=x.terms||'receipt';$('ivPay').value=x.pay||'';$('ivNote').value=x.note||'';$('ivDate').value=x.date||today();
      $('invoiceNumber').value=shownNum(x);
      $('ivClientMore').hidden=!(x.addr||x.phone||x.email);
      if(!p){var cnE=$('invoiceCustomerName'),pnE=$('invoiceProjectName');if(document.activeElement!==cnE&&x.cname!=null)cnE.value=x.cname;if(document.activeElement!==pnE&&x.pname!=null)pnE.value=x.pname}
    }
    if(!p){var cn=$('invoiceCustomerName'),pn=$('invoiceProjectName');if((x.cname||'')!==cn.value||(x.pname||'')!==pn.value){x.cname=cn.value;x.pname=pn.value;put(k,x,!(cn.value||pn.value))}}
    $('ivLang').value=c.dl;
    var comp=$('invoiceCompany'),cr=$('ivCompanyRow');if(cr)cr.style.display=(comp&&comp.options.length>1)?'':'none';
    /* items */
    var h='';
    if(!c.lines.length)h='<p class="iv-empty">'+T('Nothing to charge yet. Choose a saved job above or add an item below.','Nada para cobrar ainda. Escolha uma obra salva acima ou adicione um item abaixo.','Nada que cobrar aún. Elige una obra guardada arriba o agrega un ítem abajo.')+'</p>';
    c.lines.forEach(function(l){
      var tag=l.src==='job'?T('from the job','da obra','de la obra'):l.src==='extra'?T('extra recorded on the job','extra registrado na obra','extra registrado en la obra'):'';
      h+='<div class="iv-line"><div><b>'+esc(l.d)+'</b>'+(tag?'<small>'+tag+'</small>':'')+'</div><span>'+money(l.a)+'</span>'+(l.src==='item'?'<button type="button" data-del="'+l.i+'" aria-label="'+T('Remove','Remover','Quitar')+'">✕</button>':'<em></em>')+'</div>';
    });
    $('dbp27InvItems').innerHTML=h;
    var sm='';
    if(c.disc||c.tax)sm+='<div><span>'+T('Subtotal','Subtotal','Subtotal')+'</span><b>'+money(c.sub)+'</b></div>';
    if(c.disc)sm+='<div><span>'+T('Discount','Desconto','Descuento')+'</span><b>−'+money(c.disc)+'</b></div>';
    if(c.tax)sm+='<div><span>'+T('Sales tax','Imposto','Impuesto')+' '+(Number(x.tax)||0)+'%</span><b>'+money(c.tax)+'</b></div>';
    sm+='<div class="t"><span>'+T('Invoice total','Total da fatura','Total de la factura')+'</span><b>'+money(c.total)+'</b></div>';
    sm+='<div><span>'+T('Already paid','Já pago','Ya pagado')+'</span><b>'+money(c.paid)+'</b></div>';
    sm+='<div class="b"><span>'+T('Balance due','Falta receber','Saldo pendiente')+'</span><b>'+money(c.bal)+'</b></div>';
    $('ivSum').innerHTML=sm;
    /* paid field */
    var pd=$('amountPaid'),hint=$('ivPaidHint'),reg=$('ivRegPay');
    if(p){pd.readOnly=true;pd.value=c.paid?c.paid.toFixed(2):'0';pd.classList.add('iv-ro');hint.textContent=T('Comes from the payments recorded on this job.','Vem dos pagamentos registrados nesta obra.','Viene de los pagos registrados en esta obra.');reg.hidden=false}
    else{pd.readOnly=false;pd.classList.remove('iv-ro');if(document.activeElement!==pd)pd.value=x.paid?x.paid:'';hint.textContent=T('Type what the client already paid.','Digite o que o cliente já pagou.','Escribe lo que el cliente ya pagó.');reg.hidden=true}
    paintDoc(c);
  }

  /* ---------- the document the client receives ---------- */
  function status(c){
    var dl=c.dl;
    return {unpaid:[D(dl,'UNPAID','NÃO PAGA','NO PAGADA'),'u'],partial:[D(dl,'PARTLY PAID','PAGA EM PARTE','PAGO PARCIAL'),'p'],paid:[D(dl,'PAID','PAGA','PAGADA'),'ok'],overdue:[D(dl,'OVERDUE','VENCIDA','VENCIDA'),'o']}[c.st];
  }
  function paintDoc(c){
    var doc=$('dbp27InvDoc');if(!doc)return;
    var dl=c.dl,x=c.x,pr=profile(),co=company()||{},st=status(c);
    var cname=pr.company||co.name||D(dl,'Your company','Sua empresa','Tu empresa');
    var contact=[pr.phone||co.phone,pr.email||co.email,pr.address,pr.website||co.website].filter(Boolean);
    var lic=pr.license||pr.licenseNumber||co.license||'';
    var client=($('invoiceCustomerName').value||'').trim()||(c.p&&c.p.client)||'';
    var job=($('invoiceProjectName').value||'').trim()||(c.p&&c.p.project)||'';
    var h='<div class="ivd-head"><div class="ivd-co">'+(pr.logo?'<img alt="" src="'+esc(pr.logo)+'">':'')+'<h2>'+esc(cname)+'</h2>'+(contact.length?'<p>'+contact.map(esc).join('<br>')+'</p>':'')+(lic?'<p>'+D(dl,'License','Licença','Licencia')+' '+esc(lic)+'</p>':'')+'</div>'
      +'<div class="ivd-meta"><b>'+D(dl,'INVOICE','FATURA','FACTURA')+'</b><span>'+D(dl,'No.','Nº','N.º')+' '+esc(shownNum(x))+'</span><span>'+D(dl,'Date','Data','Fecha')+': '+esc(fmtDate(isoToDate(x.date),dl))+'</span><span>'+D(dl,'Due','Vencimento','Vence')+': '+esc(c.due?fmtDate(c.due,dl):D(dl,'On receipt','No recebimento','Al recibir'))+'</span><i class="ivd-st '+st[1]+'">'+st[0]+'</i></div></div>';
    h+='<div class="ivd-to"><div><small>'+D(dl,'BILL TO','COBRAR DE','COBRAR A')+'</small><b>'+esc(client||'—')+'</b>'+[x.addr,x.phone,x.email].filter(Boolean).map(function(v){return '<span>'+esc(v)+'</span>'}).join('')+'</div>'+(job?'<div><small>'+D(dl,'JOB','OBRA','OBRA')+'</small><b>'+esc(job)+'</b></div>':'')+'</div>';
    h+='<table class="ivd-t"><thead><tr><th>'+D(dl,'Description','Descrição','Descripción')+'</th><th>'+D(dl,'Amount','Valor','Importe')+'</th></tr></thead><tbody>';
    if(!c.lines.length)h+='<tr><td>—</td><td>'+money(0)+'</td></tr>';
    c.lines.forEach(function(l){h+='<tr><td>'+esc(l.d)+'</td><td>'+money(l.a)+'</td></tr>'});
    h+='</tbody></table><div class="ivd-sum">';
    if(c.disc||c.tax)h+='<div><span>'+D(dl,'Subtotal','Subtotal','Subtotal')+'</span><b>'+money(c.sub)+'</b></div>';
    if(c.disc)h+='<div><span>'+D(dl,'Discount','Desconto','Descuento')+'</span><b>−'+money(c.disc)+'</b></div>';
    if(c.tax)h+='<div><span>'+D(dl,'Sales tax','Imposto','Impuesto')+' '+(Number(x.tax)||0)+'%</span><b>'+money(c.tax)+'</b></div>';
    h+='<div class="t"><span>'+D(dl,'Total','Total','Total')+'</span><b>'+money(c.total)+'</b></div>';
    if(c.paid)h+='<div><span>'+D(dl,'Paid','Pago','Pagado')+'</span><b>−'+money(c.paid)+'</b></div>';
    h+='<div class="b"><span>'+D(dl,'Balance due','Saldo a pagar','Saldo a pagar')+'</span><b>'+money(c.bal)+'</b></div>';
    if(c.depDue>0&&c.depDue<c.bal)h+='<div class="d"><span>'+D(dl,'Deposit due now','Sinal a pagar agora','Anticipo a pagar ahora')+'</span><b>'+money(c.depDue)+'</b></div>';
    h+='</div>';
    var pays=(c.f&&c.f.payments)||[];
    if(pays.length){h+='<div class="ivd-box"><small>'+D(dl,'PAYMENTS RECEIVED','PAGAMENTOS RECEBIDOS','PAGOS RECIBIDOS')+'</small>';pays.forEach(function(y){h+='<div class="ivd-pay"><span>'+esc(y.date||'')+(y.desc?' · '+esc(y.desc):'')+'</span><b>'+money(y.amount)+'</b></div>'});h+='</div>'}
    if((x.pay||'').trim())h+='<div class="ivd-box"><small>'+D(dl,'HOW TO PAY','COMO PAGAR','CÓMO PAGAR')+'</small><p>'+esc(x.pay).replace(/\n/g,'<br>')+'</p></div>';
    h+='<p class="ivd-note">'+(((x.note||'').trim())?esc(x.note).replace(/\n/g,'<br>'):D(dl,'Thank you for your business.','Obrigado pela preferência.','Gracias por su preferencia.'))+'</p>';
    doc.innerHTML=h;
  }
  function share(){
    var c=calc(),dl=c.dl,x=c.x,pr=profile(),co=company()||{},st=status(c),L=[];
    var client=($('invoiceCustomerName').value||'').trim()||(c.p&&c.p.client)||'',job=($('invoiceProjectName').value||'').trim()||(c.p&&c.p.project)||'';
    if(pr.company||co.name)L.push(pr.company||co.name);L.push(D(dl,'INVOICE','FATURA','FACTURA')+' '+D(dl,'No.','Nº','N.º')+' '+shownNum(x)+' · '+fmtDate(isoToDate(x.date),dl));
    if(client)L.push(D(dl,'Bill to','Cobrar de','Cobrar a')+': '+client);if(job)L.push(D(dl,'Job','Obra','Obra')+': '+job);L.push('');
    c.lines.forEach(function(l){L.push('• '+l.d+': '+money(l.a))});
    if(c.disc)L.push(D(dl,'Discount','Desconto','Descuento')+': −'+money(c.disc));
    if(c.tax)L.push(D(dl,'Sales tax','Imposto','Impuesto')+' '+(Number(x.tax)||0)+'%: '+money(c.tax));
    L.push('');L.push(D(dl,'Total','Total','Total')+': '+money(c.total));
    if(c.paid)L.push(D(dl,'Paid','Pago','Pagado')+': '+money(c.paid));
    L.push(D(dl,'Balance due','Saldo a pagar','Saldo a pagar')+': '+money(c.bal)+' ('+st[0]+')');
    if(c.depDue>0&&c.depDue<c.bal)L.push(D(dl,'Deposit due now','Sinal a pagar agora','Anticipo a pagar ahora')+': '+money(c.depDue));
    L.push(D(dl,'Due','Vencimento','Vence')+': '+(c.due?fmtDate(c.due,dl):D(dl,'On receipt','No recebimento','Al recibir')));
    if((x.pay||'').trim()){L.push('');L.push(D(dl,'How to pay','Como pagar','Cómo pagar')+': '+x.pay.trim())}
    if((x.note||'').trim()){L.push('');L.push(x.note.trim())}
    var text=L.filter(function(v,i){return v!==''||L[i-1]!==''}).join('\n');
    window.__dbp27LastInvoiceText=text;
    try{if(typeof shareText==='function'){shareText(D(dl,'Invoice','Fatura','Factura'),text);return}}catch(_){}
    try{navigator.clipboard.writeText(text)}catch(_){}
  }

  /* ---------- print: only the invoice, portrait letter, whatever other print rules the app has ---------- */
  var printMark=null;
  function printPrep(){
    commit();paint();
    var doc=$('dbp27InvDoc');if(!doc)return false;
    if(!printMark){
      var holder=$('dbp27InvPrint');if(!holder){holder=document.createElement('div');holder.id='dbp27InvPrint';document.body.appendChild(holder)}
      printMark=document.createComment('dbp27-inv');doc.parentNode.insertBefore(printMark,doc);holder.appendChild(doc);
      var st=document.createElement('style');st.id='dbp27InvPrintCss';
      st.textContent='@page{size:8.5in 11in!important;margin:.6in!important}@media print{html,body{background:#fff!important;height:auto!important;overflow:visible!important}body.dbp27-inv-print>*:not(#dbp27InvPrint):not(style){display:none!important}body.dbp27-inv-print #dbp27InvPrint{display:block!important;visibility:visible!important;position:static!important;opacity:1!important}body.dbp27-inv-print #dbp27InvPrint *{visibility:visible!important}body.dbp27-inv-print #dbp27InvDoc{display:block!important;opacity:1!important;border:0!important;border-radius:0!important;max-width:none!important;margin:0!important;padding:0!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}}@media screen{#dbp27InvPrint{display:none}}';
      document.body.appendChild(st);document.body.classList.add('dbp27-inv-print');
    }
    return true;
  }
  function printDone(){
    if(!printMark)return;
    var doc=$('dbp27InvDoc');if(doc&&printMark.parentNode){printMark.parentNode.insertBefore(doc,printMark);printMark.parentNode.removeChild(printMark)}
    printMark=null;document.body.classList.remove('dbp27-inv-print');
    var st=$('dbp27InvPrintCss');if(st)st.parentNode.removeChild(st);
    var h=$('dbp27InvPrint');if(h&&h.parentNode)h.parentNode.removeChild(h);
  }
  function printDoc(){
    if(!printPrep())return;
    var once=function(){window.removeEventListener('afterprint',once);printDone()};
    window.addEventListener('afterprint',once);
    setTimeout(function(){try{window.print()}catch(_){printDone()}},80);
    setTimeout(function(){if(printMark&&!document.hidden&&document.hasFocus&&document.hasFocus())printDone()},60000);
  }

  /* ---------- hook the app ---------- */
  function wrap(name){
    var f=window[name];if(typeof f!=='function'||f.__dbp27)return;
    var w=function(){var r;try{r=f.apply(this,arguments)}catch(e){try{console.warn(e)}catch(_){}}try{paint()}catch(e2){try{console.warn('[invoice]',e2)}catch(_){}}return r};
    w.__dbp27=true;window[name]=w;
  }
  function init(){
    if(!$('invoicePage'))return;
    wrap('renderInvoice');wrap('loadInvoiceProject');wrap('renderInvoiceSelect');
    window.shareInvoice=function(){if(ready()){commit();share()}};
    try{paint()}catch(e){try{console.warn('[invoice]',e)}catch(_){}}
    var page=$('invoicePage');
    try{new MutationObserver(function(){if(!page.classList.contains('hidden')&&page.offsetParent)setTimeout(function(){try{lastKey=null;paint()}catch(_){}} ,30)}).observe(page,{attributes:true,attributeFilter:['class','style']})}catch(_){}
  }
  /* a payment or extra recorded on the job (Finance dialog) shows up here without leaving the screen */
  var sig='';
  setInterval(function(){
    var page=$('invoicePage');if(!page||page.classList.contains('hidden')||!page.offsetParent||!$('dbp27Inv'))return;
    var p=project(),f=p?fin(p):null,v=p?[p.id,f.contractTotal,f.received,(f.payments||[]).length,(f.extras||[]).length].join('|'):'m';
    if(v!==sig){var first=sig==='';sig=v;if(!first)try{paint()}catch(_){}}
  },1500);
  window.DBPRO_INVOICE={paint:paint,calc:calc,share:share,printPrep:printPrep,printDone:printDone};
  if(document.readyState==='complete')setTimeout(init,0);else window.addEventListener('load',function(){setTimeout(init,0)});
})();
