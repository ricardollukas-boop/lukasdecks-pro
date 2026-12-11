/* DB Pro P84.27.42 — Terms and privacy in the user's language, and a required acceptance screen.
   - The legal window (Terms of Use / Privacy Policy) shows the text in English, Portuguese or Spanish.
   - After sign-in, a user who has not accepted the current version must accept before using the app.
     The acceptance is recorded in public.legal_acceptances (user, version, date, method), the same table used at sign-up.
   - New sign-ups record the current version. */
(function(){
  'use strict';
  if(window.__DBP27_TERMS__)return;window.__DBP27_TERMS__=true;
  var L=window.DBP27_LEGAL;if(!L)return;
  window.DECK_BUILDER_LEGAL_VERSION=L.version;
  function lang(){var l='';try{l=(window.__dbproLangChoice&&window.__dbproLangChoice())||''}catch(e){}if(!l)l=document.documentElement.lang||'en';l=String(l).toLowerCase();return l.indexOf('pt')===0?'pt':l.indexOf('es')===0?'es':'en'}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function fill(s){return esc(s).split('{{EMAIL}}').join(esc(L.email))}
  function sb(){return window.DBP_SUPABASE_CLIENT||window.dbpSupabase||window.supabaseClient||null}

  var css=document.createElement('style');css.textContent=
   '#dbp27Legal{position:fixed;inset:0;z-index:2147483647;background:rgba(15,23,42,.55);display:flex;align-items:flex-end;justify-content:center;font-family:Inter,system-ui,sans-serif}'
  +'#dbp27Legal .lg-card{width:min(100%,640px);max-height:96dvh;display:flex;flex-direction:column;background:#fff;border-radius:22px 22px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.25);color:#0F1B2D}'
  +'@media(min-width:700px){#dbp27Legal{align-items:center}#dbp27Legal .lg-card{border-radius:22px;max-height:90dvh}}'
  +'#dbp27Legal .lg-head{padding:16px 16px 10px;border-bottom:1px solid #E2E8F0;display:flex;gap:10px;align-items:flex-start;justify-content:space-between}'
  +'#dbp27Legal .lg-head h2{margin:0;font:800 20px/1.25 Inter,system-ui,sans-serif}#dbp27Legal .lg-head small{display:block;margin-top:4px;color:#64748B;font:600 12.5px/1.3 Inter,system-ui,sans-serif}'
  +'#dbp27Legal .lg-x{flex:none;width:44px;height:44px;border:0;border-radius:12px;background:#F1F5F9;color:#475569;font-size:22px}'
  +'#dbp27Legal .lg-tabs{display:flex;gap:6px;padding:10px 16px 0}#dbp27Legal .lg-tabs button{flex:1;min-height:42px;border:1.5px solid #CBD5E1;border-radius:11px;background:#fff;font:700 14px/1.2 Inter,system-ui,sans-serif;color:#16243A}#dbp27Legal .lg-tabs button.on{border-color:#E07800;background:#FFF4E5;color:#B45F00}'
  +'#dbp27Legal .lg-body{overflow:auto;padding:12px 16px 4px;-webkit-overflow-scrolling:touch}'
  +'#dbp27Legal .lg-sum{margin:0 0 12px;padding:12px 14px 12px 30px;border-radius:14px;background:#FFF4E5;border:1px solid #F3D9B1}#dbp27Legal .lg-sum li{margin:4px 0;font:600 14.5px/1.45 Inter,system-ui,sans-serif;color:#5B3200}'
  +'#dbp27Legal h3{margin:14px 0 4px;font:800 15px/1.3 Inter,system-ui,sans-serif}#dbp27Legal p{margin:0 0 6px;font:400 14px/1.55 Inter,system-ui,sans-serif;color:#334155}'
  +'#dbp27Legal .lg-note{margin:10px 0 4px;font:italic 500 12.5px/1.4 Inter,system-ui,sans-serif;color:#64748B}'
  +'#dbp27Legal .lg-foot{padding:12px 16px calc(14px + env(safe-area-inset-bottom,0px));border-top:1px solid #E2E8F0;display:grid;gap:10px}'
  +'#dbp27Legal .lg-check{display:flex;gap:12px;align-items:flex-start;font:600 14.5px/1.4 Inter,system-ui,sans-serif}#dbp27Legal .lg-check input{flex:none;width:24px;height:24px;margin:0;accent-color:#E07800}'
  +'#dbp27Legal .lg-ok{min-height:50px;border:0;border-radius:13px;background:#E07800;color:#fff;font:800 16px/1 Inter,system-ui,sans-serif}#dbp27Legal .lg-ok:disabled{background:#CBD5E1;color:#64748B}'
  +'#dbp27Legal .lg-out{min-height:44px;border:1px solid #CBD5E1;border-radius:12px;background:#fff;color:#475569;font:700 14px/1.2 Inter,system-ui,sans-serif}'
  +'#dbp27Legal .lg-err{color:#B91C1C;font:600 13px/1.4 Inter,system-ui,sans-serif}';
  document.head.appendChild(css);

  function docHtml(kind,l){
    var list=L[kind][l]||L[kind].en,h='';
    list.forEach(function(s){if(s[0])h+='<h3>'+esc(s[0])+'</h3>';h+='<p>'+fill(s[1])+'</p>'});
    var title=kind==='terms'?T('Terms of Use','Termos de Uso','Términos de Uso'):T('Privacy Policy','Política de Privacidade','Política de Privacidad');
    return '<h3 style="margin-top:4px;font-size:17px">'+esc(title)+'</h3><p class="lg-note">'+esc(T('Version ','Versão ','Versión ')+L.version+' · SIDEKIN LLC')+'</p>'+h
      +(l!=='en'?'<p class="lg-note">'+esc(T('','Tradução oferecida por conveniência. Em caso de diferença, vale a versão em inglês.','Traducción ofrecida por conveniencia. Si hay diferencias, rige la versión en inglés.'))+'</p>':'');
  }
  function open(opts){
    var old=document.getElementById('dbp27Legal');if(old)old.remove();
    var kind=opts.kind||'terms',gate=!!opts.gate,l=lang(),showEn=false;
    var w=document.createElement('div');w.id='dbp27Legal';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
    function paint(){
      var ll=showEn?'en':l;
      var h='<div class="lg-card"><div class="lg-head"><div><h2>'+esc(gate?T('Before you continue','Antes de continuar','Antes de continuar'):T('Terms and privacy','Termos e privacidade','Términos y privacidad'))+'</h2><small>'+esc(gate?T('We updated the Terms of Use and the Privacy Policy. Please read and accept to keep using DB Pro.','Atualizamos os Termos de Uso e a Política de Privacidade. Leia e aceite para continuar usando o DB Pro.','Actualizamos los Términos de Uso y la Política de Privacidad. Léelos y acéptalos para seguir usando DB Pro.'):'Deck Builder Pro · SIDEKIN LLC')+'</small></div>'+(gate?'':'<button type="button" class="lg-x" data-lg="close" aria-label="'+esc(T('Close','Fechar','Cerrar'))+'">✕</button>')+'</div>';
      h+='<div class="lg-tabs"><button type="button" data-lg="terms" class="'+(kind==='terms'?'on':'')+'">'+esc(T('Terms','Termos','Términos'))+'</button><button type="button" data-lg="privacy" class="'+(kind==='privacy'?'on':'')+'">'+esc(T('Privacy','Privacidade','Privacidad'))+'</button>'+(l!=='en'?'<button type="button" data-lg="en" class="'+(showEn?'on':'')+'" style="flex:0 0 auto;padding:0 12px">EN</button>':'')+'</div>';
      h+='<div class="lg-body">'+(gate||kind==='terms'?'<ul class="lg-sum">'+(L.summary[ll]||L.summary.en).map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>':'')+docHtml(kind,ll)+'</div>';
      if(gate)h+='<div class="lg-foot"><label class="lg-check"><input type="checkbox" data-lg="ck"><span>'+esc(T('I have read and accept the Terms of Use and the Privacy Policy. I understand that the app does not replace an engineer, a building inspector or my own checking of every measurement and calculation.','Li e aceito os Termos de Uso e a Política de Privacidade. Entendo que o app não substitui engenheiro, inspetor de obras nem a minha própria conferência de cada medida e cálculo.','Leí y acepto los Términos de Uso y la Política de Privacidad. Entiendo que la app no reemplaza a un ingeniero, a un inspector de obras ni mi propia revisión de cada medida y cálculo.'))+'</span></label><p class="lg-err" data-lg="err" hidden></p><button type="button" class="lg-ok" data-lg="ok" disabled>'+esc(T('Accept and continue','Aceitar e continuar','Aceptar y continuar'))+'</button><button type="button" class="lg-out" data-lg="out">'+esc(T('I do not agree — sign out','Não concordo — sair da conta','No estoy de acuerdo — cerrar sesión'))+'</button></div>';
      h+='</div>';
      var ck=w.querySelector('[data-lg=ck]'),was=ck&&ck.checked;w.innerHTML=h;if(was){var c2=w.querySelector('[data-lg=ck]');c2.checked=true;w.querySelector('[data-lg=ok]').disabled=false}
    }
    w.addEventListener('click',function(ev){
      var b=ev.target.closest('[data-lg]');if(!b){if(ev.target===w&&!gate)w.remove();return}
      var a=b.getAttribute('data-lg');
      if(a==='close'){w.remove();return}
      if(a==='terms'||a==='privacy'){kind=a;paint();w.querySelector('.lg-body').scrollTop=0;return}
      if(a==='en'){showEn=!showEn;paint();return}
      if(a==='ok'){accept(b,w);return}
      if(a==='out'){signOut();return}
    });
    w.addEventListener('change',function(ev){if(ev.target.matches('[data-lg=ck]'))w.querySelector('[data-lg=ok]').disabled=!ev.target.checked});
    paint();document.body.appendChild(w);
    return w;
  }

  /* the legal window used everywhere in the app */
  function install(){
    window.openLegalModal=function(kind){open({kind:kind==='privacy'?'privacy':'terms'})};
    window.DBPRO_LEGAL={open:open,check:check,version:L.version};
  }

  /* acceptance */
  var current=null;
  function key(uid){return 'dbp27LegalAccepted:'+uid}
  function localOk(uid){try{return localStorage.getItem(key(uid))===L.version}catch(e){return false}}
  function setLocal(uid){try{localStorage.setItem(key(uid),L.version);localStorage.setItem('deck_builder_legal_version',L.version);localStorage.setItem('deck_builder_legal_accepted_at',new Date().toISOString())}catch(e){}}
  async function record(uid,method){
    var c=sb();if(!c)throw new Error('offline');
    var r=await c.from('legal_acceptances').insert({user_id:uid,legal_version:L.version,accepted_at:new Date().toISOString(),acceptance_method:method,app_name:'Deck Builder Pro'});
    if(r&&r.error)throw r.error;
  }
  async function accept(btn,w){
    btn.disabled=true;var err=w.querySelector('[data-lg=err]');
    var uid=current;if(!uid){w.remove();return}
    setLocal(uid);
    try{await record(uid,'in_app_clickwrap_update');try{localStorage.removeItem('dbp27LegalPending:'+uid)}catch(e){}}
    catch(e){try{localStorage.setItem('dbp27LegalPending:'+uid,L.version)}catch(_){}}
    w.remove();document.documentElement.classList.remove('dbp27-legal-lock');
  }
  async function signOut(){
    try{var c=sb();if(c)await c.auth.signOut()}catch(e){}
    try{location.reload()}catch(e){}
  }
  async function retryPending(uid){
    var p=null;try{p=localStorage.getItem('dbp27LegalPending:'+uid)}catch(e){}
    if(p!==L.version)return;
    try{await record(uid,'in_app_clickwrap_update_delayed');localStorage.removeItem('dbp27LegalPending:'+uid)}catch(e){}
  }
  var checking=false;
  async function check(){
    if(checking)return;checking=true;
    try{
      if(document.getElementById('trialGate'))return; /* not signed in: sign-up asks for acceptance itself */
      var c=sb();if(!c||!c.auth)return;
      var s=await c.auth.getSession();var u=s&&s.data&&s.data.session&&s.data.session.user;if(!u)return;
      current=u.id;
      /* a user who just signed up with the current version is accepted */
      var meta=u.user_metadata||{};
      if(meta.legal_version===L.version&&!localOk(u.id))setLocal(u.id);
      if(localOk(u.id)){retryPending(u.id);return}
      var q=await c.from('legal_acceptances').select('id').eq('user_id',u.id).eq('legal_version',L.version).limit(1);
      if(q&&!q.error&&q.data&&q.data.length){setLocal(u.id);return}
      if(document.getElementById('dbp27Legal'))return;
      document.documentElement.classList.add('dbp27-legal-lock');
      open({kind:'terms',gate:true});
    }catch(e){}
    finally{checking=false}
  }

  /* the Legal screen (More > Terms and privacy): plain summary in the user's language instead of the old collapsed English sections */
  function tidyPanel(){
    var p=document.getElementById('legalMenuOverlay');if(!p)return;
    p.querySelectorAll('a[href$="terms-of-service.html"],a[href$="privacy-policy.html"]').forEach(function(a){if(a.__dbp27)return;a.__dbp27=1;a.addEventListener('click',function(ev){ev.preventDefault();open({kind:/privacy/.test(a.getAttribute('href'))?'privacy':'terms'})})});
    p.querySelectorAll('details').forEach(function(d){d.style.display='none'});
    var box=document.getElementById('dbp27LegalSum');
    if(!box){box=document.createElement('div');box.id='dbp27LegalSum';var firstBtn=p.querySelector('button:not(.back):not([class*="back"])');var anchor=p.querySelector('details');if(anchor)anchor.parentNode.insertBefore(box,anchor);else p.appendChild(box)}
    var l=lang(),h='<ul style="margin:6px 0 12px;padding:12px 14px 12px 30px;border-radius:14px;background:#FFF4E5;border:1px solid #F3D9B1">'+(L.summary[l]||L.summary.en).map(function(x){return '<li style="margin:4px 0;font:600 14.5px/1.45 Inter,system-ui,sans-serif;color:#5B3200">'+esc(x)+'</li>'}).join('')+'</ul><p style="margin:0 0 12px;font:500 13px/1.4 Inter,system-ui,sans-serif;color:#64748B">'+esc(T('Version ','Versão ','Versión ')+L.version+' · SIDEKIN LLC · '+L.email)+'</p>';
    if(box.getAttribute('data-l')!==l){box.innerHTML=h;box.setAttribute('data-l',l)}
  }
  function start(){
    install();
    try{new MutationObserver(function(){var p=document.getElementById('legalMenuOverlay');if(p&&p.getBoundingClientRect().height)tidyPanel()}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden']})}catch(e){}
    setTimeout(check,2500);
    setTimeout(install,4000);
    try{var c=sb();if(c&&c.auth&&c.auth.onAuthStateChange)c.auth.onAuthStateChange(function(){setTimeout(check,800)})}catch(e){}
    document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(check,600)});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
