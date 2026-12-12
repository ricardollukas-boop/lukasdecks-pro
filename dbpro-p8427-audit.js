/* DB Pro P84.27.41 — fixes from the full app audit (Dec 2026).
   1. Fraction lists follow the tape measure: 1/16 steps only (no 1/3, 1/6, 2/3, 5/6).
   2. Messages use the app's own dialog instead of the browser's plain alert box.
   3. Material planner in Spanish (it showed English).
   4. Joist calculator: no joist count while the width is empty; Portuguese name "vigotas".
   5. Small text fixes: linear feet example, legal page language note. */
(function(){
  'use strict';
  if(window.__DBP27_AUDIT__)return;window.__DBP27_AUDIT__=true;
  function lang(){var l='';try{l=(window.__dbproLangChoice&&window.__dbproLangChoice())||''}catch(e){}if(!l)l=document.documentElement.lang||'en';l=String(l).toLowerCase();return l.indexOf('pt')===0?'pt':l.indexOf('es')===0?'es':'en'}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}

  /* 1 fractions */
  var BAD={'0.1666666667':1,'0.3333333333':1,'0.6666666667':1,'0.8333333333':1};
  function cleanFractions(root){
    (root.querySelectorAll?root:document).querySelectorAll('select option').forEach(function(o){if(BAD[o.value]){var s=o.parentNode;var was=o.selected;o.remove();if(was&&s){s.value='0';s.dispatchEvent(new Event('change',{bubbles:true}))}}});
  }

  /* 2 alert */
  var nativeAlert=window.alert;
  window.alert=function(msg){try{if(typeof window.appAlert==='function'){window.appAlert(String(msg==null?'':msg));return}}catch(e){}return nativeAlert.call(window,msg)};

  /* 3 + 4 + 5 text map, applied only inside the given screens */
  var ES={
    'No active project':'Ninguna obra creada','Nenhuma obra criada':'Ninguna obra creada','+ New Project':'+ Nueva obra','+ Nova obra':'+ Nueva obra','New Project':'Nueva obra','Nova obra':'Nueva obra',
    'DAILY ASSISTANT':'ASISTENTE DIARIO','ASSISTENTE DIÁRIO':'ASISTENTE DIARIO','What needs attention?':'¿Qué necesita atención?','O que precisa de atenção?':'¿Qué necesita atención?',
    'Nothing requires attention.':'Nada requiere atención.','Share':'Compartir','Compartilhar':'Compartir','Add':'Agregar','Adicionar':'Agregar',
    'Materials, notes, or copy from another project':'Materiales, notas o copiar otra obra','Materiais, anotações ou copiar outra obra':'Materiales, notas o copiar otra obra',
    'What do I need to do today?':'¿Qué tengo que hacer hoy?','O que preciso fazer hoje?':'¿Qué tengo que hacer hoy?',
    'Only what requires your attention now.':'Solo lo que necesita tu atención ahora.','Somente o que exige sua atenção agora.':'Solo lo que necesita tu atención ahora.',
    'Create a project to get started.':'Crea una obra para empezar.','Crie uma obra para começar.':'Crea una obra para empezar.','Create Project':'Crear obra','Criar obra':'Crear obra',
    'Shopping List':'Lista de compras','Lista de compra':'Lista de compras','No pending items to purchase.':'Nada pendiente por comprar.','Nenhum item pendente para compra.':'Nada pendiente por comprar.',
    'Open List':'Abrir lista','Abrir lista':'Abrir lista','To Purchase':'Comprar','Comprar':'Comprar','Ordered':'Pedido','Encomendado':'Pedido','Delivered':'Entregado','Entregue':'Entregado','On Site':'En la obra','Na obra':'En la obra',
    'Notes':'Notas','Anotações':'Notas','Important project notes.':'Notas importantes de la obra.','Lembretes importantes da obra.':'Notas importantes de la obra.',
    'No notes have been added yet.':'Aún no hay notas.','Nenhuma anotação registrada.':'Aún no hay notas.','+ Add Note':'+ Agregar nota','+ Nova':'+ Agregar nota',
    'Upcoming Deliveries':'Próximas entregas','Próximas entregas':'Próximas entregas','View All':'Ver todo','Ver tudo':'Ver todo',
    'Scheduled material deliveries for the next 7 days.':'Entregas de material de los próximos 7 días.','Materiais previstos para os próximos sete dias.':'Entregas de material de los próximos 7 días.',
    'No deliveries are scheduled for the next few days.':'No hay entregas para los próximos días.','Nenhum material agendado para os próximos dias.':'No hay entregas para los próximos días.',
    'Material Planner':'Planificador de materiales','Planejador de materiais':'Planificador de materiales','CURRENT PROJECT':'OBRA ACTUAL','PROJETO ATUAL':'OBRA ACTUAL','OBRA ATUAL':'OBRA ACTUAL',
    'Project name':'Nombre de la obra','Client':'Cliente','Address':'Dirección','Cancel':'Cancelar','Save':'Guardar'
  };
  var PT={'Joists':'Vigotas','Calculadora de joists':'Calculadora de vigotas','Joists estimados':'Vigotas estimadas','Joist Calculator':'Calculadora de vigotas','Estimated joists':'Vigotas estimadas'};
  function mapText(root,map){
    var tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),n,list=[];while(n=tw.nextNode())list.push(n);
    list.forEach(function(n){var v=n.nodeValue,t=v.trim();if(!t)return;var r=map[t];if(r&&r!==t)n.nodeValue=v.replace(t,r)});
    root.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(function(e){var r=map[e.placeholder];if(r)e.placeholder=r});
  }
  function fixTexts(){
    var l=lang();
    if(l==='es'){var mp=document.getElementById('materialAgendaPage');if(mp)mapText(mp,ES);document.querySelectorAll('.dbpro-material-modal,.dbpro-mc-modal,[class*="material-agenda"]').forEach(function(e){mapText(e,ES)})}
    if(l==='pt'){document.querySelectorAll('#calculatorPage,#dbp27ToolsHome').forEach(function(e){mapText(e,PT)})}
    var lf=document.getElementById('lfLen');if(lf)lf.placeholder=T('Ex: 5 3/8 or 5.5','Ex.: 5 3/8 ou 5,5','Ej.: 5 3/8 o 5,5');
    var lg=document.getElementById('dbp27LegalLang');
    if(l!=='en'){var host=document.getElementById('legalModalBody');if(host&&!host.getBoundingClientRect().height)host=null;
      if(!lg&&host){lg=document.createElement('p');lg.id='dbp27LegalLang';lg.setAttribute('style','margin:0 0 12px;padding:10px 12px;border-radius:12px;background:#FFF4E5;color:#7C3F00;font:600 14px/1.4 Inter,system-ui,sans-serif');host.insertBefore(lg,host.firstChild)}
      if(lg)lg.textContent=T('','Os termos e a política de privacidade valem na versão em inglês, abaixo.','Los términos y la política de privacidad valen en su versión en inglés, abajo.')}
    else if(lg)lg.remove();
  }

  /* 4 joist count with empty width */
  function fixJoists(){
    var w=document.getElementById('cjWidth'),c=document.getElementById('cjCount');if(!w||!c)return;
    var v=parseFloat(String(w.value).replace(',','.'));if(!(v>0)&&c.textContent!=='0')c.textContent='0';
  }
  document.addEventListener('input',function(ev){if(ev.target&&ev.target.id==='cjWidth')setTimeout(fixJoists,0)},true);

  var busy=false;
  /* P84.27.48: drawing toolbar "Edit" label in the app language */
  function fixEditTool(){var b=document.querySelector('#drawingPage [data-draw-tool="edit"]');if(!b)return;var l='en';try{l=String(window.__dbproLangChoice&&window.__dbproLangChoice()||'en').slice(0,2)}catch(e){}
    var t=l==='pt'?'Editar':l==='es'?'Editar':'Edit',sm=b.querySelector('small');if(sm&&sm.textContent!==t)sm.textContent=t;var al=l==='pt'?'Editar linhas':l==='es'?'Editar líneas':'Edit lines';if(b.getAttribute('aria-label')!==al)b.setAttribute('aria-label',al)}
  /* P84.27.48: account deletion button in the app language (it had only Portuguese and English) */
  function fixDelete(){var l='en';try{l=String(window.__dbproLangChoice&&window.__dbproLangChoice()||'en').slice(0,2)}catch(e){}
    var t=l==='pt'?'Excluir minha conta':l==='es'?'Eliminar mi cuenta':'Delete Account';
    document.querySelectorAll('#dbproDeleteAccountBtn,a[href="account-deletion.html"]').forEach(function(b){if(/^(Delete Account|Excluir minha conta|Eliminar mi cuenta)$/.test(b.textContent.trim())&&b.textContent.trim()!==t)b.textContent=t})}
  /* P84.27.48: plans window and a gate message were only in English */
  var PLANS={
   'DB PRO MEMBERSHIP':['ASSINATURA DB PRO','MEMBRESÍA DB PRO'],
   'Choose your plan':['Escolha seu plano','Elige tu plan'],
   'Subscribe now or continue using every free-trial day. Viewing plans does not end your trial.':['Assine agora ou continue usando todos os dias do teste grátis. Ver os planos não encerra o seu teste.','Suscríbete ahora o sigue usando todos los días de la prueba gratis. Ver los planes no termina tu prueba.'],
   'Flexible monthly access':['Acesso mensal, cancele quando quiser','Acceso mensual, cancela cuando quieras'],
   'BEST VALUE':['MELHOR PREÇO','MEJOR PRECIO'],
   'Annual':['Anual','Anual'],
   'Monthly':['Mensal','Mensual'],
   'Best for active deck builders':['Para quem constrói decks o ano todo','Para quien construye decks todo el año'],
   '$14.99/mo':['$14.99/mês','$14.99/mes'],
   '$99/year':['$99/ano','$99/año'],
   'Restore Purchases':['Restaurar compras','Restaurar compras'],
   'Your current trial remains active until you complete a purchase.':['Seu teste continua ativo até você concluir uma compra.','Tu prueba sigue activa hasta que completes una compra.'],
   'Your Free Trial Has Expired':['Seu teste grátis terminou','Tu prueba gratis terminó'],
   'Your projects and data are safely stored. Subscribe to continue where you left off.':['Seus projetos e dados estão guardados. Assine para continuar de onde parou.','Tus proyectos y datos están guardados. Suscríbete para seguir donde lo dejaste.'],
   'Internet is required for login and trial check.':['Internet é necessária para login e verificação do teste.','Se necesita internet para iniciar sesión y verificar la prueba.']
  };
  function fixPlans(){var l=lang();if(l==='en')return;var ix=l==='pt'?0:1;
    ['dbproEarlyPlanModal','trialGate'].forEach(function(id){var root=document.getElementById(id);if(!root)return;
      var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),n;while(n=w.nextNode()){var k=n.nodeValue.trim();var v=PLANS[k];if(v&&v[ix]&&k!==v[ix])n.nodeValue=n.nodeValue.replace(k,v[ix])}})}
  /* P84.27.51: entry screen with two clear tabs, "Sign in" and "Create account"; a known phone opens on Sign in */
  var KNOWN='dbp27KnownUserV1',authInit=false;
  function gateLogin(g){return g.classList.contains('auth-login')}
  function authTabs(){
    var g=document.getElementById('trialGate');if(!g||!g.getBoundingClientRect().height)return;
    var intro=document.getElementById('trialIntro'),title=document.getElementById('trialTitle');
    if(!intro||!intro.getBoundingClientRect().height||!title)return; /* the expired screen has no sign-in form */
    var tabs=document.getElementById('dbpAuthTabs');
    if(!tabs){tabs=document.createElement('div');tabs.id='dbpAuthTabs';tabs.setAttribute('role','tablist');
      tabs.setAttribute('style','display:grid;grid-template-columns:1fr 1fr;gap:6px;background:rgba(148,163,184,.18);border-radius:14px;padding:4px;margin:12px 0 4px');
      tabs.innerHTML='<button type="button" data-t="login" role="tab"></button><button type="button" data-t="create" role="tab"></button>';
      tabs.addEventListener('click',function(ev){var b=ev.target.closest('[data-t]');if(!b)return;var want=b.getAttribute('data-t');
        if(want==='login'&&!gateLogin(g)){var x=document.getElementById('trialSwitchToLogin');if(x)x.click()}
        if(want==='create'&&gateLogin(g)){var y=document.getElementById('trialBackToCreate')||document.getElementById('trialSwitchToCreate');if(y)y.click()}
        setTimeout(authTabs,60)});
      var seg=document.getElementById('dbpLangSeg');(seg&&seg.parentNode===title.parentNode?seg:title).insertAdjacentElement('afterend',tabs)}
    var back=document.getElementById('trialBackToCreate');if(back&&back.style.display!=='none')back.style.setProperty('display','none','important');
    var on=gateLogin(g)?'login':'create';
    [].forEach.call(tabs.querySelectorAll('[data-t]'),function(b){var t=b.getAttribute('data-t'),act=t===on;
      var txt=t==='login'?T('Sign in','Entrar','Iniciar sesión'):T('Create account','Criar conta','Crear cuenta');if(b.textContent!==txt)b.textContent=txt;
      b.setAttribute('aria-selected',act?'true':'false');
      b.setAttribute('style','min-height:44px;border-radius:11px;border:0;font:700 15px Inter,system-ui,sans-serif;cursor:pointer;'+(act?'background:#fff;color:#16243A;box-shadow:0 1px 3px rgba(15,23,42,.18)':'background:transparent;color:inherit;opacity:.75'))});
    var sw=document.getElementById('trialSwitchToLogin');if(sw){var t2=T('I already have an account — sign in','Já tenho conta — entrar','Ya tengo cuenta — iniciar sesión');if(sw.textContent!==t2)sw.textContent=t2}
    /* a phone that signed in before opens on "Sign in" once */
    if(!authInit){authInit=true;var known=false;try{known=localStorage.getItem(KNOWN)==='1'}catch(e){}if(known&&!gateLogin(g)){var x2=document.getElementById('trialSwitchToLogin');if(x2)setTimeout(function(){x2.click();setTimeout(authTabs,60)},50)}}
  }
  /* remember that this phone has an account (no e-mail kept) */
  setInterval(function(){try{var c=window.DBP_SUPABASE_CLIENT;if(c&&c.auth&&c.auth.getSession)c.auth.getSession().then(function(r){if(r&&r.data&&r.data.session)localStorage.setItem(KNOWN,'1')},function(){})}catch(e){}},15000);
  /* resend: a confirmed account gets no new e-mail, say so */
  document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('#trialResendBtn');if(!b)return;
    setTimeout(function(){var m=document.getElementById('trialMessage');if(!m)return;var add=T(' If your account is already confirmed, no new e-mail is sent: just sign in with your password.',' Se a sua conta já estiver confirmada, nenhum e-mail novo é enviado: é só entrar com a sua senha.',' Si tu cuenta ya está confirmada, no se envía un correo nuevo: solo inicia sesión con tu contraseña.');if(m.textContent.indexOf(add.trim().slice(0,20))<0)m.textContent=m.textContent+add},1500)},true);
  function fixProfitTitle(){var h=document.querySelector('#deckprofitPage h1');if(!h)return;var l='en';try{l=String(window.__dbproLangChoice&&window.__dbproLangChoice()||'en').slice(0,2)}catch(e){}
 var t=l==='pt'?'Preço da mão de obra e lucro':(l==='es'?'Precio de mano de obra y ganancia':'Labor price and profit');if(h.textContent!==t)h.textContent=t}
function acctEmail(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k)){var v=JSON.parse(localStorage.getItem(k)||'{}');var u=v&&(v.user||(v.currentSession&&v.currentSession.user));if(u&&u.email)return u.email}}}catch(e){}return ''}
function logoutRow(){var sh=document.getElementById('dbp27Sheet');if(!sh||!sh.classList.contains('open')||document.getElementById('dbpLogoutRow'))return;var em=acctEmail();if(!em||!window.DBPRO_LOGOUT)return;
 var l='en';try{l=String(window.__dbproLangChoice&&window.__dbproLangChoice()||'en').slice(0,2)}catch(e){}
 var T=function(a,b,c){return l==='pt'?b:(l==='es'?c:a)};
 var host=sh.querySelector('.dbp27-sheet-in')||sh;
 var b=document.createElement('button');b.type='button';b.id='dbpLogoutRow';b.className='dbp27-row';
 b.style.cssText='margin-top:14px;border:1px solid #FECACA;background:#FEF2F2';
 b.innerHTML='<span class="c"><strong style="color:#B91C1C">'+T('Sign out','Sair da conta','Cerrar sesión')+'</strong><small></small></span>';
 b.querySelector('small').textContent=em;
 b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();try{var x=sh.querySelector('[data-close]');x&&x.click()}catch(e){}try{window.DBPRO_LOGOUT()}catch(e){}});
 host.appendChild(b)}

/* notices (appAlert) in the user's language */
var ALERTS={
'Backup imported successfully.':['Backup importado com sucesso.','Copia importada con éxito.'],
'Board result copied to estimate.':['Resultado das tábuas enviado para o orçamento.','Resultado de las tablas enviado al presupuesto.'],
'Concrete result copied to estimate.':['Resultado do concreto enviado para o orçamento.','Resultado del concreto enviado al presupuesto.'],
'Copied. You can paste it into WhatsApp or email.':['Copiado. Você pode colar no WhatsApp ou no e-mail.','Copiado. Puedes pegarlo en WhatsApp o en el correo.'],
'Deck area sent to estimate.':['Área do deck enviada para o orçamento.','Área del deck enviada al presupuesto.'],
'Draw at least one side.':['Desenhe pelo menos um lado.','Dibuja al menos un lado.'],
'Draw at least two sides first.':['Desenhe pelo menos dois lados primeiro.','Dibuja al menos dos lados primero.'],
'Drawing sides sent to estimate. Add area if this is an L-shape.':['Lados do desenho enviados para o orçamento. Some a área se o deck for em L.','Lados del dibujo enviados al presupuesto. Suma el área si el deck es en L.'],
'Enter deck board measurements first.':['Preencha as medidas das tábuas primeiro.','Completa primero las medidas de las tablas.'],
'Enter deck width and length first.':['Preencha a largura e o comprimento do deck primeiro.','Completa primero el ancho y el largo del deck.'],
'Enter footing quantity first.':['Preencha a quantidade de sapatas primeiro.','Completa primero la cantidad de zapatas.'],
'Enter joist measurements first.':['Preencha as medidas das vigotas primeiro.','Completa primero las medidas de las viguetas.'],
'Enter valid stair measurements first.':['Preencha medidas válidas da escada primeiro.','Completa primero medidas válidas de la escalera.'],
'Invalid backup file.':['Arquivo de backup inválido.','Archivo de copia no válido.'],
'Joist result copied to estimate.':['Resultado das vigotas enviado para o orçamento.','Resultado de las viguetas enviado al presupuesto.'],
'Please choose a logo smaller than 1.5 MB.':['Escolha um logo com menos de 1,5 MB.','Elige un logo de menos de 1,5 MB.'],
'Popup blocked. Please allow popups to print the estimate.':['A janela foi bloqueada. Permita pop-ups para imprimir o orçamento.','Ventana bloqueada. Permite ventanas emergentes para imprimir el presupuesto.'],
'Project was not found or was already deleted.':['Projeto não encontrado ou já excluído.','Proyecto no encontrado o ya eliminado.'],
'Rates saved on this device.':['Valores salvos neste aparelho.','Precios guardados en este dispositivo.'],
'Select a side first.':['Selecione um lado primeiro.','Selecciona un lado primero.'],
'Stair design sent to estimate.':['Escada enviada para o orçamento.','Escalera enviada al presupuesto.']
};
var ALERT_PT={'Informe o endereço da obra.':['Enter the job address.','Ingresa la dirección de la obra.']};
function trAlert(m){if(typeof m!=='string')return m;var l='en';try{l=String(window.__dbproLangChoice&&window.__dbproLangChoice()||'en').slice(0,2)}catch(e){}
 var k=m.trim();if(ALERTS[k]){return l==='pt'?ALERTS[k][0]:(l==='es'?ALERTS[k][1]:m)}if(ALERT_PT[k]){return l==='pt'?m:(l==='es'?ALERT_PT[k][1]:ALERT_PT[k][0])}return m}
function wrapAlert(){var f=window.appAlert;if(typeof f!=='function'||f.__tr)return;var w=function(msg,title){return f.call(this,trAlert(msg),title)};w.__tr=true;try{window.appAlert=w}catch(e){}}
wrapAlert();setTimeout(wrapAlert,800);setTimeout(wrapAlert,3000);
function run(){if(busy)return;busy=true;try{cleanFractions(document);fixTexts();fixJoists();fixEditTool();fixDelete();fixPlans();authTabs();fixProfitTitle();logoutRow()}catch(e){}busy=false}
  var tm=null;
  new MutationObserver(function(){if(tm)return;tm=setTimeout(function(){tm=null;run()},120)}).observe(document.documentElement,{childList:true,subtree:true});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
  setTimeout(run,1500);
})();
