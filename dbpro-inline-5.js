
(function(){

  function dbpTrialDatesFrom(startValue){
    const start = startValue ? new Date(startValue) : new Date();
    const end = new Date(start);
    end.setDate(end.getDate() + 30);
    return {
      trial_start: start.toISOString(),
      trial_end: end.toISOString()
    };
  }

  function dbpNormalizeSubscription(row){
    if(!row) return null;
    const normalized = Object.assign({}, row);
    if(!normalized.trial_start && normalized.created_at) normalized.trial_start = normalized.created_at;
    if(normalized.trial_start && !normalized.trial_end){
      normalized.trial_end = dbpTrialDatesFrom(normalized.trial_start).trial_end;
      normalized.__needs_trial_end_repair = true;
    }
    return normalized;
  }

  const SUPABASE_URL = "https://djklrjwuksrgjainhngi.supabase.co";
  const SUPABASE_KEY = "sb_publishable_Yc7z1LZkg_fmdqdSCz-e4g_KAPLOqoJ";

  // Stripe Payment Links connected.
  const STRIPE_MONTHLY_URL = "https://buy.stripe.com/7sY5kC64B5z0c8XcsZ97G00";
  const STRIPE_YEARLY_URL = "https://buy.stripe.com/00w28q1Ol2mO1ujcsZ97G01";
  // Stripe Customer Portal — lets paid users manage/cancel their subscription.
  // Uses Supabase edge function 'stripe-portal' to create a secure portal session.
  // If the edge function is not deployed yet, falls back to a helpful message.
  async function openCustomerPortal(){
    try{
      if(!sb) throw new Error('offline');
      const result = await sb.functions.invoke('stripe-portal',{body:{}});
      if(result.error) throw result.error;
      if(result.data && result.data.url){
        window.open(result.data.url,'_blank','noopener,noreferrer');
        return;
      }
      throw new Error('No portal URL returned');
    }catch(e){
      console.warn('[DB Pro] Customer portal:', e);
      const msg = (e && e.message) || '';
      if(/stripe-portal|not find|not found|404|function/i.test(msg)){
        // Edge function not deployed yet — guide the user
        if(window.dbproNotify){
          window.dbproNotify.show(({'en': 'To manage or cancel your subscription, check the confirmation email from Stripe or contact support.', 'pt': 'Para gerenciar ou cancelar a assinatura, veja o e-mail de confirmação da Stripe ou fale com o suporte.', 'es': 'Para gestionar o cancelar la suscripción, revisa el correo de confirmación de Stripe o contacta a soporte.'})[(function(){var l='';try{l=(window.__dbproLangChoice&&window.__dbproLangChoice())||''}catch(e){}return l.indexOf('pt')===0?'pt':l.indexOf('es')===0?'es':'en'})()],{title:({en:'Manage subscription',pt:'Assinatura',es:'Suscripción'})[(function(){var l='';try{l=(window.__dbproLangChoice&&window.__dbproLangChoice())||''}catch(e){}return l.indexOf('pt')===0?'pt':l.indexOf('es')===0?'es':'en'})()],variant:'info'});
        }else{
          alert(({'en': 'To manage or cancel your subscription, check the confirmation email from Stripe or contact support.', 'pt': 'Para gerenciar ou cancelar a assinatura, veja o e-mail de confirmação da Stripe ou fale com o suporte.', 'es': 'Para gestionar o cancelar la suscripción, revisa el correo de confirmación de Stripe o contacta a soporte.'})[(function(){var l='';try{l=(window.__dbproLangChoice&&window.__dbproLangChoice())||''}catch(e){}return l.indexOf('pt')===0?'pt':l.indexOf('es')===0?'es':'en'})()]);
        }
      }else{
        alert(({'en': 'Could not open subscription management. Please try again or check your Stripe confirmation email.', 'pt': 'Não foi possível abrir a assinatura. Tente de novo ou veja o e-mail de confirmação da Stripe.', 'es': 'No se pudo abrir la suscripción. Inténtalo de nuevo o revisa el correo de confirmación de Stripe.'})[(function(){var l='';try{l=(window.__dbproLangChoice&&window.__dbproLangChoice())||''}catch(e){}return l.indexOf('pt')===0?'pt':l.indexOf('es')===0?'es':'en'})()]);
      }
    }
  }
  window.dbproOpenCustomerPortal = openCustomerPortal;
  // Lifetime plan removed — only monthly and yearly remain.

  const DBP_DEVELOPER_EMAILS = ((window.DBPRO_CONFIG && window.DBPRO_CONFIG.developerEmails) || ['ricardo.llukas@gmail.com']).map(v=>String(v||'').trim().toLowerCase()).filter(Boolean);
  function isDeveloperUser(user){
    if(!user) return false;
    const email=String(user.email||'').trim().toLowerCase();
    // Only server-managed metadata may grant an account role.
    const role=String((user.app_metadata&&user.app_metadata.role)||'').trim().toLowerCase();
    return DBP_DEVELOPER_EMAILS.includes(email) || role==='developer' || role==='owner' || role==='admin';
  }
  // P84.23.19: authentication owns access; the overlay only renders this state.
  function accessState(state){
    window.__DBPRO_ACCESS_STATE__=state;
    window.__DBPRO_PAYWALL__=state==='expired';
    if(state!=='developer') window.__DBPRO_DEVELOPER__=false;
    if(state!=='expired'){
      document.body && document.body.classList.remove('trial-locked');
      document.documentElement.classList.remove('trial-locked');
      ['trialGate','trialIntro','trialExpiredBox','trialBanner','subscriptionPanel'].forEach(id=>{
        const node=el(id);
        if(node) ['display','visibility','opacity','z-index'].forEach(key=>node.style.removeProperty(key));
      });
    }
    window.dispatchEvent(new Event('dbpro:access-changed'));
  }
  function grantDeveloperAccess(){
    sessionStorage.removeItem('dbpro_developer_login_requested_v1');
    window.__DBPRO_AUTH_SWITCH__=false;
    accessState('developer');
    window.__DBPRO_DEVELOPER__=true;
    window.__DBPRO_DAYS_LEFT__=99999;
    showExpired(false); showGate(false);
  }
  let sb = null;
  let dbpAuthListenerClient=null;
  let dbpAccessGeneration=0;
  let dbpRecoveryFlowActive = false;
  let dbpAuthInitPromise = null;
  function el(id){return document.getElementById(id)}
  function showGate(x){
    try{if(window.__DBPRO_CREW_INVITE_TOKEN__||new URLSearchParams(location.search||'').get('crew_invite')||document.documentElement.classList.contains('dbpro-crew-public'))x=false}catch(e){}
    const g=el('trialGate'); if(g) g.style.display=x?'flex':'none'
  }
  function showExpired(x){
    const intro=el('trialIntro'), exp=el('trialExpiredBox'), title=el('trialTitle');
    if(intro) intro.style.display=x?'none':'block';
    if(exp) exp.style.display=x?'block':'none';
    if(title) title.textContent=x?'Trial Ended':'Deck Builder Pro';
  }
  function trialLang(){ return localStorage.getItem('deckBuilderLanguageV31') || localStorage.getItem('deckBuilderLanguageV30') || 'en'; }
  const trialMsgPt = {
    'Internet is required for login and trial check.':'Internet é necessária para login e verificação do teste.',
    'You must agree to the Terms of Use and Privacy Policy before creating an account.':'Você precisa aceitar os Termos de Uso e a Política de Privacidade antes de criar uma conta.',
    'Enter your email.':'Digite seu e-mail.',
    'Password must have at least 8 characters, 1 uppercase letter, 1 number and 1 symbol.':'A senha precisa ter pelo menos 8 caracteres, 1 letra maiúscula, 1 número e 1 símbolo.',
    'Account created. You are signed in.':'Conta criada. Você está conectado.',
    'Account created. Check your email to confirm, then sign in. If it does not arrive, tap Resend confirmation email.':'Conta criada. Verifique seu e-mail para confirmar e depois entre. Se não chegar, toque em Reenviar e-mail de confirmação.',
    'Enter your email first, then tap resend.':'Digite seu e-mail primeiro e depois toque em reenviar.',
    'Confirmation email sent again. Check Inbox, Spam, Promotions and Updates.':'E-mail de confirmação enviado novamente. Verifique Caixa de entrada, Spam, Promoções e Atualizações.',
    'Enter email and password.':'Digite e-mail e senha.',
    'After 3 incorrect attempts, reset your password to regain access.':'Após 3 tentativas incorretas, redefina sua senha para recuperar o acesso.',
    'Enter your email to receive a secure password reset link.':'Digite seu e-mail para receber um link seguro de redefinição de senha.',
    'Password reset email sent. Check Inbox, Spam, Promotions and Updates.':'E-mail para redefinir a senha enviado. Verifique Caixa de entrada, Spam, Promoções e Atualizações.',
    'Create a new password to regain access to your account.':'Crie uma nova senha para recuperar o acesso à sua conta.',
    'Your password was updated successfully. You can now sign in.':'Sua senha foi atualizada com sucesso. Agora você pode entrar.',
    'Incorrect email or password. Check your details and try again.':'E-mail ou senha incorretos. Verifique seus dados e tente novamente.',
    'Please confirm your email before signing in. Check your inbox, Spam, Promotions and Updates.':'Confirme seu e-mail antes de entrar. Verifique a Caixa de entrada, Spam, Promoções e Atualizações.',
    'This email may already have an account. Try signing in or use another email.':'Este e-mail talvez já tenha uma conta. Tente entrar ou use outro e-mail.',
    'Too many attempts. Please wait a little and try again.':'Muitas tentativas. Aguarde um pouco e tente novamente.',
    'Could not complete this action. Check your information and try again.':'Não foi possível concluir esta ação. Verifique as informações e tente novamente.',
    'Could not check trial status.':'Não foi possível verificar o status do teste.',
    'This device has already used its free trial. Choose a paid plan to continue.':'Este dispositivo já utilizou o período de teste gratuito. Escolha um plano pago para continuar.'
  };
  function trialTranslate(text){ return trialLang()==='pt' ? (trialMsgPt[text] || text) : text; }
  function msg(text, ok){
    const a=el(ok?'trialSuccess':'trialMessage'), b=el(ok?'trialMessage':'trialSuccess');
    if(b) b.style.display='none';
    if(a){a.textContent=text?trialTranslate(text):''; a.style.display=text?'block':'none'}
  }
  const DBP_CONFIRMED_EMAILS_KEY='dbp_confirmed_emails_v1';
  const DBP_AUTH_CONFIRMED_ON_DEVICE_KEY='dbp_auth_confirmed_on_device_v1';
  function confirmedEmails(){try{return JSON.parse(localStorage.getItem(DBP_CONFIRMED_EMAILS_KEY)||'[]')}catch(e){return []}}
  function rememberConfirmedEmail(email){
    email=String(email||'').trim().toLowerCase(); if(!email) return;
    const list=confirmedEmails().filter(x=>x!==email); list.unshift(email);
    localStorage.setItem(DBP_CONFIRMED_EMAILS_KEY,JSON.stringify(list.slice(0,20)));
    localStorage.setItem(DBP_AUTH_CONFIRMED_ON_DEVICE_KEY,'1');
  }
  function isKnownConfirmedEmail(email){email=String(email||'').trim().toLowerCase(); return !!email && confirmedEmails().includes(email)}
  function hasConfirmedAccountOnDevice(){ return localStorage.getItem(DBP_AUTH_CONFIRMED_ON_DEVICE_KEY)==='1' || confirmedEmails().length>0; }
  function syncCreateAccountVisibility(){
    const g=el('trialGate'), email=el('trialEmail');
    if(!g) return;
    const confirmed = isKnownConfirmedEmail(email && email.value);
    g.classList.toggle('email-confirmed', confirmed);
  }

  document.addEventListener('input', function(e){
    if(e.target && e.target.id==='trialEmail') syncCreateAccountVisibility();
  });

  function setAuthMode(mode){
    const g=el('trialGate'); if(!g) return;
    mode = mode==='create' || mode==='pending' ? mode : 'login';
    const confirmedOnDevice = hasConfirmedAccountOnDevice();
    g.classList.toggle('auth-login', mode==='login');
    g.classList.toggle('auth-create', mode==='create');
    g.classList.toggle('auth-pending', mode==='pending');
    g.classList.toggle('auth-confirmed', confirmedOnDevice);
    const help=el('trialModeHelp');
    if(help){
      help.textContent = mode==='pending'
        ? 'Check your email first. After confirmation, come back and sign in.'
        : (mode==='login' ? 'Use sign in only after your email is confirmed.' : '');
    }
    if(mode==='login' || mode==='pending') msg('', false);
    applyTrialAuthCopy();
    syncCreateAccountVisibility();
    updatePasswordRules();
  }
  function applyTrialAuthCopy(){
    /* P84.24 — EN / PT / ES */
    const L = (window.__dbproLangChoice ? window.__dbproLangChoice() : (trialLang()==='pt'?'pt':'en'));
    const T=(en,pt,es)=>L==='pt'?pt:(L==='es'?es:en);
    const set=(id,text)=>{const n=el(id); if(n)n.textContent=text};
    set('trialTitle','Deck Builder Pro');
    const g=el('trialGate');
    const pending=g&&g.classList.contains('auth-pending');
    const creating=g&&g.classList.contains('auth-create');
    const intro=el('trialIntroText');
    if(intro){
      if(pending) intro.innerHTML = T(
        '<b>Confirm your email.</b> We sent a confirmation link. Then come back here to sign in.',
        '<b>Confirme seu e-mail.</b> Enviamos um link de confirmação. Depois, volte aqui para entrar.',
        '<b>Confirma tu correo.</b> Te enviamos un enlace de confirmación. Luego vuelve aquí para iniciar sesión.');
      else if(creating) intro.innerHTML = T(
        '<b>30-day free trial.</b> Create your account to get started.',
        '<b>Teste grátis de 30 dias.</b> Crie sua conta para começar.',
        '<b>Prueba gratis de 30 días.</b> Crea tu cuenta para empezar.');
      else intro.innerHTML = T(
        '<b>30-day free trial.</b> Sign in with your account to continue.',
        '<b>Teste grátis de 30 dias.</b> Entre com sua conta para continuar.',
        '<b>Prueba gratis de 30 días.</b> Inicia sesión con tu cuenta para continuar.');
    }
    set('trialModeHelp', pending ? T('After confirming your email, come back and tap Sign in.','Após confirmar o e-mail, volte e toque em Entrar.','Después de confirmar tu correo, vuelve y toca Iniciar sesión.') : '');
    set('trialCreateHelp', T('Create your account, confirm the email, then come back to sign in.','Crie sua conta, confirme o e-mail e depois volte para entrar.','Crea tu cuenta, confirma el correo y luego vuelve para iniciar sesión.'));
    set('trialSignupBtn', T('Create account — start 30 days','Criar conta — iniciar 30 dias','Crear cuenta — empezar 30 días'));
    set('trialLoginBtn', T('Sign in','Entrar','Iniciar sesión'));
    set('trialForgotPasswordBtn', T('Reset password','Redefinir senha','Restablecer contraseña'));
    set('trialResendBtn', T('Resend confirmation email','Reenviar e-mail de confirmação','Reenviar correo de confirmación'));
    set('trialSwitchToCreate', T("Don't have an account yet? Create account",'Ainda não tem uma conta? Criar conta','¿Aún no tienes cuenta? Crear cuenta'));
    set('trialSwitchToLogin', T('I already confirmed my email — sign in','Já confirmei meu e-mail — entrar','Ya confirmé mi correo — iniciar sesión'));
    set('trialBackToCreate', T('← Create a new account','← Criar nova conta','← Crear una cuenta nueva'));
    set('toggleTrialPassword', (el('trialPassword')?.type==='text') ? T('Hide','Ocultar','Ocultar') : T('Show','Mostrar','Mostrar'));
    const labels=[...document.querySelectorAll('#trialIntro > label')];
    if(labels[0]) labels[0].textContent=T('Email','E-mail','Correo electrónico');
    if(labels[1]) labels[1].textContent=T('Password','Senha','Contraseña');
    const email=el('trialEmail'); if(email) email.placeholder=T('your@email.com','seu@email.com','tu@correo.com');
    const pass=el('trialPassword'); if(pass) pass.placeholder=T('Password','Senha','Contraseña');
    set('ruleLength', T('• Minimum 8 characters','• Mínimo de 8 caracteres','• Mínimo 8 caracteres'));
    set('ruleUpper', T('• 1 uppercase letter','• 1 letra maiúscula','• 1 letra mayúscula'));
    set('ruleNumber', T('• 1 number','• 1 número','• 1 número'));
    set('ruleSymbol', T('• 1 symbol','• 1 símbolo','• 1 símbolo'));
    /* legal acceptance row */
    const lab=document.querySelector('label[for="legalAcceptCheckbox"]');
    if(lab){
      const btns=lab.querySelectorAll('.legal-link-btn');
      if(btns[0]) btns[0].textContent=T('Terms of Use','Termos de Uso','Términos de Uso');
      if(btns[1]) btns[1].textContent=T('Privacy Policy','Política de Privacidade','Política de Privacidad');
      const tn=[...lab.childNodes].filter(n=>n.nodeType===3&&n.nodeValue.trim());
      if(tn[0]) tn[0].nodeValue=' '+T('I agree to the','Concordo com os','Acepto los')+' ';
      if(tn[1]) tn[1].nodeValue=' '+T('and','e a','y la')+' ';
    }
    const note=document.querySelector('.legal-accept-note');
    if(note) note.textContent=T('Includes professional-use disclaimer, billing, cancellation and refund terms.','Inclui aviso de uso profissional, cobrança, cancelamento e reembolso.','Incluye aviso de uso profesional, facturación, cancelación y reembolsos.');
    const after=document.querySelector('#trialIntro > p.create-only[style]');
    if(after) after.textContent=T('After 30 days, professional functions will be locked until payment is activated.','Após 30 dias, as funções profissionais ficam bloqueadas até a assinatura ser ativada.','Después de 30 días, las funciones profesionales se bloquean hasta activar la suscripción.');
  }
  window.dbproApplyTrialAuthCopy = applyTrialAuthCopy;
  function daysLeft(end){return Math.ceil((new Date(end).getTime()-Date.now())/86400000)}

  // Anti-abuse device binding. Local binding works immediately; the optional
  // Supabase RPC (included in supabase-device-trial-defense.sql) makes it
  // server-enforced across different email addresses on the same device.
  const DBP_DEVICE_KEY='dbp_device_id_v1', DBP_LOCAL_TRIAL_KEY='dbp_device_trial_v1';
  const DBP_TRIAL_DB='dbpro-device-trial-v1', DBP_TRIAL_STORE='trial';
  let DBP_IDB_TRIAL_CACHE=null;
  function idbOpen(){
    return new Promise((resolve,reject)=>{
      if(!window.indexedDB) return resolve(null);
      const req=indexedDB.open(DBP_TRIAL_DB,1);
      req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains(DBP_TRIAL_STORE))db.createObjectStore(DBP_TRIAL_STORE)};
      req.onsuccess=()=>resolve(req.result); req.onerror=()=>reject(req.error);
    });
  }
  async function idbTrialGet(){
    try{const db=await idbOpen();if(!db)return null;return await new Promise((resolve,reject)=>{const tx=db.transaction(DBP_TRIAL_STORE,'readonly'),r=tx.objectStore(DBP_TRIAL_STORE).get(DBP_LOCAL_TRIAL_KEY);r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error)});}catch(e){return null}
  }
  async function idbTrialSet(value){
    try{const db=await idbOpen();if(!db)return;await new Promise((resolve,reject)=>{const tx=db.transaction(DBP_TRIAL_STORE,'readwrite');tx.objectStore(DBP_TRIAL_STORE).put(value,DBP_LOCAL_TRIAL_KEY);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)});}catch(e){}
  }
  async function hydratePersistentTrial(){
    const idb=await idbTrialGet();
    if(idb&&idb.trial_end){
      DBP_IDB_TRIAL_CACHE=idb;
      const current=localDeviceTrial();
      const currentEnd=current&&current.trial_end?new Date(current.trial_end).getTime():Infinity;
      const idbEnd=new Date(idb.trial_end).getTime();
      if(Number.isFinite(idbEnd)&&idbEnd<currentEnd){
        try{localStorage.setItem(DBP_LOCAL_TRIAL_KEY,JSON.stringify(idb));trialCookie(idb)}catch(e){}
      }
    }
  }
  function deviceIdCookie(value){
    const name=DBP_DEVICE_KEY+'=';
    if(value){document.cookie=name+value+'; Max-Age='+(60*60*24*730)+'; Path=/; SameSite=Lax';return value}
    const part=(document.cookie||'').split('; ').find(x=>x.indexOf(name)===0);
    return part?part.slice(name.length):'';
  }
  function getDeviceId(){
    // Kept in two places so it survives if one of them is cleared.
    let id='';
    try{id=localStorage.getItem(DBP_DEVICE_KEY)||''}catch(e){}
    if(!/^[0-9a-f]{48}$/.test(id)) id=deviceIdCookie();
    if(!/^[0-9a-f]{48}$/.test(id)){
      const a=new Uint8Array(24); crypto.getRandomValues(a);
      id=Array.from(a,b=>b.toString(16).padStart(2,'0')).join('');
    }
    try{localStorage.setItem(DBP_DEVICE_KEY,id)}catch(e){}
    try{deviceIdCookie(id)}catch(e){}
    return id;
  }
  async function deviceHash(){
    // P84.27.17: the device is identified by an id created on this phone and kept
    // in local storage and in a cookie. Only its SHA-256 hash goes to the server.
    // The earlier signal (browser, screen size, language, time zone) was the same
    // for every phone of the same model, so a second honest customer with the same
    // model was told "this device already used its free trial".
    const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('dbpro-device|'+getDeviceId()));
    return Array.from(new Uint8Array(buf),b=>b.toString(16).padStart(2,'0')).join('');
  }
  function trialCookie(value){
    const name='dbp_device_trial_v1=';
    if(value!==undefined){
      document.cookie=name+encodeURIComponent(JSON.stringify(value))+'; Max-Age='+(60*60*24*730)+'; Path=/; SameSite=Lax';
      return value;
    }
    const part=(document.cookie||'').split('; ').find(x=>x.indexOf(name)===0);
    if(!part) return null;
    try{return JSON.parse(decodeURIComponent(part.slice(name.length)))}catch(e){return null}
  }
  function localDeviceTrial(){
    let a=null,b=null;
    try{a=JSON.parse(localStorage.getItem(DBP_LOCAL_TRIAL_KEY)||'null')}catch(e){}
    b=trialCookie();
    const values=[a,b,DBP_IDB_TRIAL_CACHE].filter(v=>v&&v.trial_end);
    if(values.length){
      values.sort((x,y)=>new Date(x.trial_end).getTime()-new Date(y.trial_end).getTime());
      return values[0]; // always preserve the earliest trial end across Android/iOS storage layers
    }
    return null;
  }
  function rememberLocalDeviceTrial(userId, trialEnd){
    const old=localDeviceTrial();
    const next=old || {first_user_id:userId,trial_end:trialEnd,created_at:new Date().toISOString()};
    localStorage.setItem(DBP_LOCAL_TRIAL_KEY,JSON.stringify(next));
    trialCookie(next);
    DBP_IDB_TRIAL_CACHE=next;
    idbTrialSet(next);
  }
  function localDeviceAllows(userId){
    const d=localDeviceTrial(); if(!d) return true;
    return d.first_user_id===userId || Date.now()<new Date(d.trial_end).getTime();
  }
  function applyDeviceTrialLimit(sub, deviceCheck){
    const dates=[];
    if(sub && sub.trial_end) dates.push(new Date(sub.trial_end).getTime());
    const local=localDeviceTrial();
    if(local && local.first_user_id!==sub.user_id && local.trial_end) dates.push(new Date(local.trial_end).getTime());
    if(deviceCheck && deviceCheck.first_user_id && deviceCheck.first_user_id!==sub.user_id && deviceCheck.trial_end) dates.push(new Date(deviceCheck.trial_end).getTime());
    const finite=dates.filter(Number.isFinite);
    if(finite.length) sub.trial_end=new Date(Math.min.apply(null,finite)).toISOString();
    return sub;
  }
  async function enforceServerDevice(user, trialEnd){
    const hash=await deviceHash();
    const r=await sb.rpc('check_or_claim_device_trial',{
      p_device_hash:hash,
      p_email:user && user.email ? user.email : null
    });
    if(r.error){
      // Backward compatible until the SQL migration is installed. The app still
      // keeps the local device lock, but the Supabase SQL must be installed for
      // strong server-side protection against new emails on the same device.
      if(/check_or_claim_device_trial|function|schema cache|not find/i.test(r.error.message||'')) return {allowed:true,server:false};
      throw r.error;
    }
    const row=Array.isArray(r.data)?r.data[0]:r.data;
    const out=Object.assign({allowed:true,server:true},row||{});
    if(out.trial_expires_at && !out.trial_end) out.trial_end=out.trial_expires_at;
    return out;
  }

  function getAuthRedirectUrl(){
    // Never reuse a URL containing Supabase callback tokens or stale query parameters.
    var ed='';try{var E=window.DBPRO_EDITION;if(E&&E.info)ed='?app='+E.id}catch(_){}
    return window.location.origin + window.location.pathname + ed;
  }
  function cleanAuthCallbackUrl(){
    const h=window.location.hash||'', q=window.location.search||'';
    const isAuth=/access_token|refresh_token|error_description|type=(signup|recovery)/.test(h+q) || /[?&]code=/.test(q);
    if(isAuth && history.replaceState){ history.replaceState(null, document.title, window.location.pathname); }
  }

  function getSubStatus(sub){ return (sub && (sub.subscription_status || sub.status || sub.plan_status)) || ''; }
  function ensureEarlyPlanModal(){
    let modal=el('dbproEarlyPlanModal');
    if(modal) return modal;
    modal=document.createElement('div');
    modal.id='dbproEarlyPlanModal';
    modal.className='dbpro-plan-modal';
    modal.setAttribute('aria-hidden','true');
    modal.innerHTML='<div class="dbpro-plan-backdrop" data-close-plans></div><section class="dbpro-plan-sheet" role="dialog" aria-modal="true" aria-labelledby="dbproPlanTitle"><button class="dbpro-plan-close" type="button" aria-label="Close plans" data-close-plans>×</button><span class="dbpro-plan-kicker">DB PRO MEMBERSHIP</span><h2 id="dbproPlanTitle">Choose your plan</h2><p>Subscribe now or continue using every free-trial day. Viewing plans does not end your trial.</p><div class="dbpro-plan-options"><button class="dbpro-plan-option" type="button" data-plan="monthly"><span><b>Monthly</b><small>Flexible monthly access</small></span><strong>$14.99/mo</strong></button><button class="dbpro-plan-option recommended" type="button" data-plan="yearly"><em>BEST VALUE</em><span><b>Annual</b><small>Best for active deck builders</small></span><strong>$99/year</strong></button></div><button class="dbpro-restore-purchases" type="button">Restore Purchases</button><small class="dbpro-plan-note">Your current trial remains active until you complete a purchase.</small></section>';
    document.body.appendChild(modal);
    modal.addEventListener('click',function(ev){
      const close=ev.target.closest('[data-close-plans]');
      if(close){ closeEarlyPlans(); return; }
      const option=ev.target.closest('[data-plan]');
      if(option){
        const source=option.dataset.plan==='yearly'?el('payYearlyBtn'):el('payMonthlyBtn');
        if(source) source.click();
      }
      if(ev.target.closest('.dbpro-restore-purchases')){
        const refresh=el('payRefreshBtn');
        if(refresh) refresh.click();
      }
    });
    return modal;
  }
  function openEarlyPlans(){
    const modal=ensureEarlyPlanModal();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.documentElement.classList.add('dbpro-plan-open');
  }
  function closeEarlyPlans(){
    const modal=el('dbproEarlyPlanModal');
    if(modal){ modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); }
    document.documentElement.classList.remove('dbpro-plan-open');
  }
  window.dbproOpenEarlyPlans=openEarlyPlans;
  window.dbproCloseEarlyPlans=closeEarlyPlans;

  function updateSubscriptionPanel(sub, left, activePaid){
    const panel=el('subscriptionPanel'), txt=el('subscriptionStatusText'), info=el('trialInfoBox');
    if(!panel || !txt) return;
    panel.className='dbpro-trial-banner-final';
    panel.style.display=activePaid?'none':'block';
    if(info) info.style.display='none';
    if(activePaid){
      txt.innerHTML='';
      return;
    }
    const safeLeft=Math.max(0,Number(left)||0);
    const endDate=sub&&sub.trial_end
      ? new Date(sub.trial_end).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
      : '';
    const ended=safeLeft<=0;
    txt.innerHTML='<div class="dbpro-trial-banner-final-row">'
      +'<div class="dbpro-trial-banner-final-copy">'
      +'<strong>'+(ended?'Trial Ended':'Free Trial')+'</strong>'
      +'<span>'+(ended?'Choose a plan to continue':'• '+safeLeft+' day'+(safeLeft===1?'':'s')+' remaining')+'</span>'
      +'<small>'+(ended?'Your saved data has not been deleted.':(endDate?'Ends '+endDate:'Your data is safe.'))+'</small>'
      +'</div>'
      +'<button type="button" class="dbpro-trial-banner-final-btn" id="dbproViewPlansBtn">View Plans</button>'
      +'</div>';
    const btn=el('dbproViewPlansBtn');
    if(btn) btn.onclick=function(ev){ev.preventDefault();ev.stopPropagation();openEarlyPlans();};
  }


  async function openPayment(url, plan){
    if(!url){
      msg(plan + ' payment link could not be opened. Please contact the app owner.');
      return;
    }
    try{
      const target = new URL(url);
      let user = null;
      if(sb && sb.auth){
        const result = await sb.auth.getUser();
        user = result && result.data ? result.data.user : null;
      }
      if(user && user.id){
        // Stripe Payment Links return this value in checkout.session.completed,
        // allowing the signed webhook to reconcile the payment to this Supabase user.
        target.searchParams.set('client_reference_id', user.id);
        if(user.email) target.searchParams.set('prefilled_email', user.email);
      }
      target.searchParams.set('locale', 'auto');
      window.open(target.toString(), '_blank', 'noopener,noreferrer');
    }catch(error){
      console.error('[DB Pro] Could not prepare Stripe checkout:', error);
      msg(plan + ' payment link could not be opened. Please contact the app owner.');
    }
  }
  async function ensureSubscription(user){
    const now = new Date();
    const trialStart = now.toISOString();
    const trialEnd = new Date(now.getTime() + 30*86400000).toISOString();
    let r = await sb.from('user_subscriptions').select('*').eq('user_id', user.id).maybeSingle();
    if(r.error) throw new Error('Could not verify access with the server. Please try again.');
    if(!r.data){
      r = await sb.from('user_subscriptions').insert({user_id:user.id,trial_start:trialStart,trial_end:trialEnd,subscription_status:'trial'}).select('*').single();
      if(r.error) throw new Error('Could not verify access with the server. Please try again.');
    }
    let sub = r.data;
      sub = dbpNormalizeSubscription(sub);
    const status = getSubStatus(sub);
    const paid = (status === 'active' || status === 'trialing') && (!sub.paid_until || new Date(sub.paid_until) > now);
    const endMs = sub.trial_end ? new Date(sub.trial_end).getTime() : NaN;
    if(!paid && !Number.isFinite(endMs)){
      // Keep the client read/insert-only for subscription rows. Older incomplete rows
      // are repaired by the Supabase database setup, not by browser/mobile client updates.
      throw new Error('Could not verify access with the server. Please try again.');
    }
    return sub;
  }
  function hasRecoveryIntentInUrl(){
    // A generic Supabase callback (`?code=...` or `#access_token=...`) is also
    // used for e-mail confirmation and must not open the password-reset dialog.
    // Recovery is activated only by an explicit recovery marker; the
    // PASSWORD_RECOVERY auth event below remains the authoritative fallback.
    const search=String(window.location.search||'');
    const hash=String(window.location.hash||'');
    const paramsText=search+'#'+hash;
    return /(?:[?#&](?:type|mode)=recovery(?:&|$))/i.test(paramsText) || /(?:resetPassword|password_recovery)/i.test(paramsText);
  }
  function wait(ms){ return new Promise(resolve=>setTimeout(resolve,ms)); }
  async function getStableSession(){
    let last=null;
    for(let i=0;i<4;i++){
      const result=await sb.auth.getSession();
      last=result;
      if(result && result.data && result.data.session) return result.data.session;
      if(i<3) await wait(180*(i+1));
    }
    return last && last.data ? last.data.session : null;
  }
  async function applyAccess(){
    const developerLoginRequested = sessionStorage.getItem('dbpro_developer_login_requested_v1')==='1';
    window.__DBPRO_AUTH_SWITCH__=developerLoginRequested;
    if(dbpAuthInitPromise) return dbpAuthInitPromise;
    accessState('pending');
    const runGeneration=++dbpAccessGeneration;
    dbpAuthInitPromise=(async()=>{
    const crewInviteToken = new URLSearchParams(window.location.search||'').get('crew_invite');
    if(!window.supabase || !window.supabase.createClient){
      accessState('login');
      showExpired(false);
      showGate(!crewInviteToken);
      if(!crewInviteToken) msg('Internet is required for login and trial check.');
      return;
    }
    // A leader invite is a public, token-scoped portal. It must initialize the
    // anonymous Supabase client without showing account, trial, or payment gates.
    if(crewInviteToken){
      sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}
      });
      window.DBP_SUPABASE_CLIENT = sb;
      accessState('public');
      document.documentElement.classList.add('dbpro-crew-public');
      document.body && document.body.classList.add('dbpro-crew-public');
      showExpired(false);
      showGate(false);
      return;
    }
    dbpRecoveryFlowActive=hasRecoveryIntentInUrl();
    if(dbpRecoveryFlowActive){ showExpired(false); showGate(false); }
    if(!sb) sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storage:window.localStorage}
    });
    window.DBP_SUPABASE_CLIENT = sb;
    // Hydrate the device trial from IndexedDB before any account/subscription decision.
    // This complements localStorage and cookies in Android Chrome/WebView and iOS Safari/PWA.
    await Promise.race([hydratePersistentTrial(),wait(1500)]);

    // A completed account deletion must never fall through to the app using a
    // stale browser session. Keep the device trial marker (anti-abuse/history),
    // clear every auth token, and require explicit creation of a new account.
    const deletionReturn = new URLSearchParams(window.location.search||'').get('account_deleted')==='1' || localStorage.getItem('dbpro_account_deleted_v1');
    if(deletionReturn){
      accessState('login');
      try{ await sb.auth.signOut({scope:'global'}); }catch(e){ try{ await sb.auth.signOut({scope:'local'}); }catch(_){} }
      try{
        [localStorage,sessionStorage].forEach(store=>{
          const keys=[];for(let i=0;i<store.length;i++)keys.push(store.key(i));
          keys.forEach(k=>{if(k&&(/^sb-.*-auth-token$/i.test(k)||/supabase.*auth/i.test(k)||/dbp.*auth.*token/i.test(k)))store.removeItem(k)});
        });
        localStorage.removeItem('dbpro_account_deleted_v1');
      }catch(e){}
      try{history.replaceState({},document.title,location.pathname)}catch(e){}
      const panel=el('subscriptionPanel'); if(panel) panel.style.display='none';
      const banner=el('trialBanner'); if(banner) banner.style.display='none';
      showExpired(false);
      setAuthMode('create');
      showGate(true);
      msg(trialLang()==='pt'?'Conta excluída. Crie uma nova conta para continuar.':'Account deleted. Create a new account to continue.',true);
      dbpAuthInitPromise=null;
      return;
    }

    // Processa explicitamente o retorno dos links de confirmação e recuperação.
    // Isso evita que um e-mail já confirmado continue aparecendo como pendente
    // quando o navegador não conclui automaticamente a troca do código pela sessão.
    const authParams = new URLSearchParams(window.location.search || '');
    const authCode = authParams.get('code');
    if(authCode){
      try{
        const exchanged = await sb.auth.exchangeCodeForSession(authCode);
        if(exchanged && !exchanged.error && exchanged.data && exchanged.data.session){
          const confirmedUser = exchanged.data.session.user;
          if(confirmedUser && confirmedUser.email) rememberConfirmedEmail(confirmedUser.email);
          cleanAuthCallbackUrl();
        }else if(exchanged && exchanged.error){
          console.warn('[DB Pro] Auth callback exchange:', exchanged.error);
        }
      }catch(callbackError){
        console.warn('[DB Pro] Could not complete auth callback:', callbackError);
      }
    }

    if(dbpAuthListenerClient!==sb){
    dbpAuthListenerClient=sb;
    sb.auth.onAuthStateChange((event, session)=>{
      if(event==='SIGNED_OUT'){
        ++dbpAccessGeneration;
        accessState('login');
        window.__DBPRO_DAYS_LEFT__=null;
        showExpired(false); setAuthMode('login'); showGate(true);
      }
      if(event==='PASSWORD_RECOVERY'){
        accessState('recovery');
        dbpRecoveryFlowActive=true;
        showGate(false);
        setTimeout(showRecoveryDialog,80);
      }
      if((event==='SIGNED_IN' || event==='TOKEN_REFRESHED') && session && session.user && session.user.email){
        rememberConfirmedEmail(session.user.email);
      }
    });
    }
    const session = await getStableSession();
    if(runGeneration!==dbpAccessGeneration)return;
    if(session){
      if(session.user&&session.user.email) rememberConfirmedEmail(session.user.email);
      if(dbpRecoveryFlowActive){ accessState('recovery'); setTimeout(showRecoveryDialog,120); return; }
      cleanAuthCallbackUrl();
    }
    if(!session){
      accessState('login');
      const panel=el('subscriptionPanel'); if(panel) panel.style.display='none';
      showExpired(false);
      if(dbpRecoveryFlowActive){
        setAuthMode('login'); showGate(true);
        msg('The password recovery link could not be completed. Open the newest email link again in Safari.',false);
      }else if(developerLoginRequested){
        setAuthMode('login'); showGate(true);
        const email=el('trialEmail');
        if(email){ email.value='ricardo.llukas@gmail.com'; setTimeout(()=>email.focus(),80); }
        msg('Developer sign in.', true);
      }else{
        setAuthMode(hasConfirmedAccountOnDevice() ? 'login' : 'create'); showGate(true);
      }
      return
    }
    // Validate the current identity with Auth before using administrator metadata.
    const verified=await sb.auth.getUser();
    if(runGeneration!==dbpAccessGeneration)return;
    if(verified.error||!verified.data||!verified.data.user||verified.data.user.id!==session.user.id){
      throw new Error('Could not verify your session. Please sign in again.');
    }
    session.user=verified.data.user;
    if(developerLoginRequested && !isDeveloperUser(session.user)){
      accessState('login'); showExpired(false); setAuthMode('login'); showGate(true);
      const email=el('trialEmail'); if(email) email.value=DBP_DEVELOPER_EMAILS[0]||'';
      msg('Developer sign in.',true);
      return;
    }
    try{
      if(isDeveloperUser(session.user)){
        grantDeveloperAccess();
        const banner=el('trialBanner');
        if(banner){
          banner.style.display='flex'; banner.classList.add('dbpro-account-strip');
          banner.innerHTML='<span class="dbpro-trial-days">Developer account — unlimited access</span><button id="trialLogoutBtn" class="dbpro-logout-btn" type="button">Sign out</button>';
          const lo=el('trialLogoutBtn'); if(lo) lo.onclick=async()=>{try{await sb.auth.signOut({scope:'local'})}catch(e){try{await sb.auth.signOut()}catch(_){}} location.reload()};
        }
        return;
      }
      window.__DBPRO_DEVELOPER__=false;
      let sub = await ensureSubscription(session.user);
      if(runGeneration!==dbpAccessGeneration)return;
      const status = getSubStatus(sub);
      const activePaid = (status === 'active' || status === 'trialing') && (!sub.paid_until || new Date(sub.paid_until) > new Date());

      // Device trial defense applies only to free-trial eligibility. A valid paid
      // account must never be blocked merely because another account used this device.
      if(!activePaid){
        const deviceCheck = await enforceServerDevice(session.user, sub.trial_end);
        if(runGeneration!==dbpAccessGeneration)return;
        const localAllowed = localDeviceAllows(session.user.id);
        const deviceTrialEnd = deviceCheck && (deviceCheck.trial_end || deviceCheck.trial_expires_at);
        const deviceStillInTrial = deviceTrialEnd && Date.now() < new Date(deviceTrialEnd).getTime();
        const deviceAlreadyUsedButActive = deviceCheck && deviceCheck.allowed===false && deviceCheck.status==='device_already_used' && deviceStillInTrial;
        if((deviceCheck && deviceCheck.allowed===false && !deviceAlreadyUsedButActive) || !localAllowed){
          accessState('expired');
          document.body.classList.add('trial-locked'); showExpired(true); showGate(true);
          const banner=el('trialBanner'); if(banner) banner.style.display='none';
          msg('This device has already used its free trial. Choose a paid plan to continue.');
          return;
        }
        sub = applyDeviceTrialLimit(sub, deviceCheck);
        rememberLocalDeviceTrial(session.user.id, sub.trial_end);
      }
      const left = daysLeft(sub.trial_end);
      const trialActive = Number.isFinite(left) && left > 0;
      window.__DBPRO_DAYS_LEFT__ = left;
      updateSubscriptionPanel(sub, left, activePaid);
      const banner = el('trialBanner');
      if(activePaid || trialActive){
        accessState(activePaid?'paid':'trial');
        showExpired(false); showGate(false); document.body.classList.remove('trial-locked');
        if(banner){
          banner.style.display='flex';
          banner.classList.add('dbpro-account-strip');
          const label = activePaid ? 'Active account' : ('Free trial: '+left+' day'+(left===1?'':'s')+' remaining');
          banner.innerHTML = '<span class="dbpro-trial-days">'+label+'</span>'+(activePaid?'<button id="manageSubBtn" class="dbpro-logout-btn" type="button" style="background:#0d9488;margin-right:4px" aria-label="Manage subscription">Manage plan</button>':'')+'<button id="trialLogoutBtn" class="dbpro-logout-btn" type="button" aria-label="Sign out">Sign out</button>';
          if(activePaid){const msb=el('manageSubBtn');if(msb)msb.onclick=()=>openCustomerPortal()}
          const lo=el('trialLogoutBtn');
          if(lo){
            let leaving=false;
            const logout=async(ev)=>{
              if(ev){ev.preventDefault();ev.stopPropagation();}
              if(leaving)return;
              leaving=true;
              lo.disabled=true;
              lo.textContent='Signing out…';
              try{ await sb.auth.signOut({scope:'local'}); }catch(e){ try{ await sb.auth.signOut(); }catch(_){} }
              try{
                Object.keys(localStorage).forEach(k=>{ if(/^sb-.*-auth-token$/i.test(k) || /supabase.*auth/i.test(k)) localStorage.removeItem(k); });
                Object.keys(sessionStorage).forEach(k=>{ if(/^sb-.*-auth-token$/i.test(k) || /supabase.*auth/i.test(k)) sessionStorage.removeItem(k); });
              }catch(e){}
              banner.style.display='none';
              setAuthMode('login');
              showGate(true);
              const email=el('trialEmail'); if(email) setTimeout(()=>email.focus(),80);
              leaving=false;
              lo.disabled=false;
              lo.textContent='Sign out';
            };
            lo.addEventListener('click',logout,{capture:true});
            lo.addEventListener('pointerup',logout,{capture:true});
          }
        }
      }else{
        accessState('expired');
        document.body.classList.add('trial-locked'); showExpired(true); showGate(true); if(banner) banner.style.display='none';
      }
      window.__DBPRO_PAYWALL__ = !(activePaid || trialActive);
    }catch(e){accessState('login'); showExpired(false); showGate(true); msg(friendlyTrialError(e))}
    })();
    try{return await dbpAuthInitPromise}catch(e){
      if(runGeneration===dbpAccessGeneration){accessState('login');showExpired(false);showGate(true);msg(friendlyTrialError(e));}
    }finally{dbpAuthInitPromise=null}
  }
  function validateTrialPassword(password){
    return {
      length: (password || '').length >= 8,
      upper: /[A-Z]/.test(password || ''),
      number: /[0-9]/.test(password || ''),
      symbol: /[^A-Za-z0-9]/.test(password || '')
    };
  }
  function trialPasswordIsStrong(password){
    const r = validateTrialPassword(password);
    return r.length && r.upper && r.number && r.symbol;
  }

  const backToCreateBtn=el('trialBackToCreate');
  if(backToCreateBtn) backToCreateBtn.addEventListener('click',()=>setAuthMode('create'));

  function updatePasswordRules(){
    const password=(el('trialPassword')?.value||'');
    const r=validateTrialPassword(password);
    const map={ruleLength:r.length, ruleUpper:r.upper, ruleNumber:r.number, ruleSymbol:r.symbol};
    Object.keys(map).forEach(id=>{const node=el(id); if(node){node.classList.toggle('ok', !!map[id]); node.classList.toggle('bad', !map[id]);}});
  }
  function friendlyTrialError(e){
    if(/load failed|failed to fetch|networkerror|network request failed|fetch failed/i.test(String(e&&e.message||e))){return trialLang()==='pt'?'Não foi possível conectar ao servidor. Verifique a internet e tente novamente.':'Could not connect to the server. Check your internet connection and try again.';}
    const text = (e && (e.message || String(e))) || '';
    const low = text.toLowerCase();
    const pt = trialLang()==='pt';
    if(low.includes('user_subscriptions') && (low.includes('not find') || low.includes('schema cache') || low.includes('does not exist'))){
      console.error('[DB Pro] Subscription setup error:', e);
      return pt
        ? 'Não foi possível verificar sua conta agora. Tente novamente em instantes.'
        : 'We could not verify your account right now. Please try again shortly.';
    }
    if(low.includes('network') || low.includes('fetch') || low.includes('timeout')){
      return pt
        ? 'Não foi possível conectar ao serviço. Verifique sua internet e tente novamente.'
        : 'Could not connect to the service. Check your internet connection and try again.';
    }
    console.error('[DB Pro] Trial check error:', e);
    return pt
      ? 'Não foi possível verificar sua conta agora. Tente novamente em instantes.'
      : 'We could not verify your account right now. Please try again shortly.';
  }
  function friendlyAuthErrorMessage(e){
    const text = (e && (e.message || String(e))) || '';
    const low = text.toLowerCase();
    if(low.includes('invalid login credentials') || low.includes('invalid credentials')){
      return 'Incorrect email or password. Check your details and try again.';
    }
    if(low.includes('email not confirmed') || low.includes('email_not_confirmed')){
      return 'Please confirm your email before signing in. Check your inbox, Spam, Promotions and Updates.';
    }
    if(low.includes('already registered') || low.includes('user already') || low.includes('already exists')){
      return 'This email may already have an account. Try signing in or use another email.';
    }
    if(low.includes('rate limit') || low.includes('too many') || low.includes('over_email_send_rate_limit')){
      return 'Too many attempts. Please wait a little and try again.';
    }
    return text || 'Could not complete this action. Check your information and try again.';
  }

  async function signup(){
    if(!sb){msg('Internet is required for login and trial check.'); try{await applyAccess();}catch(e){} if(!sb) return}
    const legalBox=el('legalAcceptCheckbox');
    if(!legalBox || !legalBox.checked){msg('You must agree to the Terms of Use and Privacy Policy before creating an account.'); return}
    const email=(el('trialEmail')?.value||'').trim(), password=(el('trialPassword')?.value||'');
    if(!email){msg('Enter your email.'); return}
    if(!trialPasswordIsStrong(password)){updatePasswordRules(); msg('Password must have at least 8 characters, 1 uppercase letter, 1 number and 1 symbol.'); return}
    msg('', false); msg('', true);
    const r = await sb.auth.signUp({
      email,
      password,
      options:{emailRedirectTo: getAuthRedirectUrl(), data:{legal_version:window.DECK_BUILDER_LEGAL_VERSION||'2026-07-08-v2',legal_accepted_at:new Date().toISOString(),dbpro_app:(function(){try{var e=window.DBPRO_EDITION;return e&&e.info?e.id:'full'}catch(_){return 'full'}})()}}
    });
    if(!r.error){
      const acceptedAt = new Date().toISOString();
      const legalVersion = window.DECK_BUILDER_LEGAL_VERSION||'2026-07-08-v2';
      localStorage.setItem('deck_builder_legal_version', legalVersion);
      localStorage.setItem('deck_builder_legal_accepted_at', acceptedAt);
      localStorage.setItem('deck_builder_legal_acceptance_text', 'Terms of Use + Privacy Policy + billing/cancellation/refund terms');
      try{
        const uid = r?.data?.user?.id || r?.data?.session?.user?.id || null;
        if(uid && sb){
          await sb.from('legal_acceptances').insert({
            user_id: uid,
            legal_version: legalVersion,
            accepted_at: acceptedAt,
            acceptance_method: 'required_clickwrap_checkbox',
            app_name: 'Deck Builder Pro'
          });
        }
      }catch(e){ console.warn('Legal acceptance server log unavailable:', e); }
    }
    if(r.error){msg(friendlyAuthErrorMessage(r.error)); return}
    if(r.data && r.data.session){ msg('Account created. You are signed in.', true); setTimeout(()=>location.reload(),600); return }
    msg('Account created. Check your email to confirm, then sign in. If it does not arrive, tap Resend confirmation email.', true); setAuthMode('pending');
  }

  async function resendConfirm(){
    if(!sb){msg('Internet is required for login and trial check.'); try{await applyAccess();}catch(e){} if(!sb) return}
    const email=(el('trialEmail')?.value||'').trim();
    if(!email){msg('Enter your email first, then tap resend.'); return}
    msg('', false); msg('', true);
    const r = await sb.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: getAuthRedirectUrl() }
    });
    if(r.error){msg(friendlyAuthErrorMessage(r.error)); return}
    msg('Confirmation email sent again. Check Inbox, Spam, Promotions and Updates.', true);
  }

  const DBP_LOGIN_ATTEMPTS_KEY='dbp_login_attempts_v218';
  function attemptState(){try{return JSON.parse(sessionStorage.getItem(DBP_LOGIN_ATTEMPTS_KEY)||'{}')}catch(e){return {}}}
  function setAttemptCount(email,count){
    const state=attemptState(); state[String(email||'').trim().toLowerCase()]=count;
    sessionStorage.setItem(DBP_LOGIN_ATTEMPTS_KEY,JSON.stringify(state));
    updateForgotPasswordVisibility(email,count);
  }
  function getAttemptCount(email){return Number(attemptState()[String(email||'').trim().toLowerCase()]||0)}
  function updateForgotPasswordVisibility(email,count){
    const btn=el('trialForgotPasswordBtn'); if(!btn) return;
    // Password recovery is a permanent escape route, not a penalty after failed attempts.
    btn.style.display='block';
    btn.hidden=false;
  }
  async function sendPasswordReset(){
    if(!sb){msg('Internet is required for login and trial check.'); return}
    const email=(el('trialEmail')?.value||'').trim();
    if(!email){msg('Enter your email.'); return}
    const normalized=email.toLowerCase();
    let deletedEmail='';
    try{deletedEmail=String(localStorage.getItem('dbpro_deleted_account_email_v1')||'').trim().toLowerCase()}catch(e){}
    if(deletedEmail && deletedEmail===normalized){
      msg(trialLang()==='pt'?'Esta conta foi excluída. Para continuar, toque em Criar conta e faça um novo cadastro.':'This account was deleted. To continue, tap Create account and register again.');
      return;
    }
    const btn=el('trialForgotPasswordBtn');
    if(btn){btn.disabled=true;btn.setAttribute('aria-busy','true')}
    msg('',false); msg('',true);
    try{
      const r=await sb.auth.resetPasswordForEmail(email,{redirectTo:getAuthRedirectUrl()});
      if(r.error){msg(friendlyAuthErrorMessage(r.error)); return}
      msg(trialLang()==='pt'?'Se existir uma conta ativa com este e-mail, o link de redefinição será enviado. Verifique Caixa de entrada, Spam, Promoções e Atualizações. Se a conta foi excluída, crie uma nova conta.':'If an active account exists for this email, a reset link will be sent. Check Inbox, Spam, Promotions and Updates. If the account was deleted, create a new account.',true);
    }catch(error){
      msg(friendlyAuthErrorMessage(error));
    }finally{
      if(btn){setTimeout(()=>{btn.disabled=false;btn.removeAttribute('aria-busy')},2500)}
    }
  }
  function showRecoveryDialog(){
    if(document.getElementById('dbpRecoveryOverlay')) return;
    const pt=String(trialLang()||'').startsWith('pt');
    const tx=pt?{
      title:'Criar nova senha',intro:'Crie uma nova senha para recuperar o acesso à sua conta.',p1:'Nova senha',p2:'Confirmar nova senha',show:'Mostrar',hide:'Ocultar',save:'Salvar nova senha',weak:'Fraca',medium:'Média',strong:'Forte',match:'As senhas coincidem.',noMatch:'As senhas não coincidem.',len:'Pelo menos 8 caracteres',upper:'Uma letra maiúscula',lower:'Uma letra minúscula',number:'Um número',symbol:'Um caractere especial',requirements:'Requisitos da senha'
    }:{
      title:'Create new password',intro:'Create a new password to regain access to your account.',p1:'New password',p2:'Confirm new password',show:'Show',hide:'Hide',save:'Save new password',weak:'Weak',medium:'Medium',strong:'Strong',match:'Passwords match.',noMatch:'Passwords do not match.',len:'At least 8 characters',upper:'One uppercase letter',lower:'One lowercase letter',number:'One number',symbol:'One special character',requirements:'Password requirements'
    };
    const wrap=document.createElement('div'); wrap.id='dbpRecoveryOverlay';
    wrap.innerHTML=`<div id="dbpRecoveryCard" role="dialog" aria-modal="true" aria-labelledby="dbpRecoveryTitle">
      <h2 id="dbpRecoveryTitle">${tx.title}</h2><p>${tx.intro}</p>
      <div class="dbp-recovery-field"><input id="dbpRecoveryPassword" type="password" autocomplete="new-password" placeholder="${tx.p1}" aria-label="${tx.p1}"><button class="dbp-password-toggle" type="button" data-target="dbpRecoveryPassword" aria-label="${tx.show}"><span aria-hidden="true">👁</span><span class="dbp-toggle-label">${tx.show}</span></button></div>
      <div class="dbp-recovery-field"><input id="dbpRecoveryPassword2" type="password" autocomplete="new-password" placeholder="${tx.p2}" aria-label="${tx.p2}"><button class="dbp-password-toggle" type="button" data-target="dbpRecoveryPassword2" aria-label="${tx.show}"><span aria-hidden="true">👁</span><span class="dbp-toggle-label">${tx.show}</span></button></div>
      <div id="dbpPasswordStrength" class="dbp-strength" aria-live="polite"><span></span><b></b></div>
      <div id="dbpRecoveryRules" class="dbp-recovery-rules" aria-label="${tx.requirements}">
        <div data-rule="len">○ ${tx.len}</div><div data-rule="upper">○ ${tx.upper}</div><div data-rule="lower">○ ${tx.lower}</div><div data-rule="number">○ ${tx.number}</div><div data-rule="symbol">○ ${tx.symbol}</div>
      </div>
      <div id="dbpPasswordMatch" class="dbp-password-match" aria-live="polite"></div>
      <button id="dbpSaveRecoveryPassword" type="button" disabled>${tx.save}</button><p id="dbpRecoveryMessage" aria-live="polite"></p>
    </div>`;
    document.body.appendChild(wrap);
    const p1=document.getElementById('dbpRecoveryPassword'), p2=document.getElementById('dbpRecoveryPassword2'), save=document.getElementById('dbpSaveRecoveryPassword'), match=document.getElementById('dbpPasswordMatch'), strength=document.getElementById('dbpPasswordStrength');
    const ruleEls={}; document.querySelectorAll('#dbpRecoveryRules [data-rule]').forEach(e=>ruleEls[e.dataset.rule]=e);
    document.querySelectorAll('.dbp-password-toggle').forEach(btn=>btn.onclick=()=>{const input=document.getElementById(btn.dataset.target);const show=input.type==='password';input.type=show?'text':'password';btn.querySelector('.dbp-toggle-label').textContent=show?tx.hide:tx.show;btn.setAttribute('aria-label',show?tx.hide:tx.show);btn.classList.toggle('is-visible',show)});
    function validate(){
      const v=p1.value||'', confirm=p2.value||'';
      const rules={len:v.length>=8,upper:/[A-Z]/.test(v),lower:/[a-z]/.test(v),number:/\d/.test(v),symbol:/[^A-Za-z0-9]/.test(v)};
      Object.entries(rules).forEach(([k,ok])=>{const e=ruleEls[k];if(e){e.classList.toggle('ok',ok);e.classList.toggle('bad',!ok);e.textContent=(ok?'✓ ':'○ ')+e.textContent.replace(/^[✓○]\s*/, '')}});
      const score=Object.values(rules).filter(Boolean).length;
      strength.className='dbp-strength '+(score<=2?'weak':score<=4?'medium':'strong'); strength.querySelector('b').textContent=v?(score<=2?tx.weak:score<=4?tx.medium:tx.strong):'';
      const same=!!confirm && v===confirm; match.textContent=confirm?(same?'✓ '+tx.match:'✕ '+tx.noMatch):''; match.className='dbp-password-match '+(same?'ok':'bad');
      p1.classList.toggle('valid',score===5); p2.classList.toggle('valid',same); save.disabled=!(score===5&&same);
    }
    p1.addEventListener('input',validate); p2.addEventListener('input',validate); validate(); p1.focus();
    save.onclick=async()=>{
      const out=document.getElementById('dbpRecoveryMessage'); out.textContent=''; save.disabled=true;
      const r=await sb.auth.updateUser({password:p1.value});
      if(r.error){out.textContent=friendlyAuthErrorMessage(r.error); validate(); return}
      out.textContent=trialTranslate('Your password was updated successfully. You can now sign in.'); out.className='success';
      dbpRecoveryFlowActive=false; cleanAuthCallbackUrl();
      setTimeout(async()=>{try{await sb.auth.signOut()}catch(e){} wrap.remove(); setAuthMode('login'); showGate(true); msg('Your password was updated successfully. You can now sign in.',true)},900);
    };
  }

  async function login(){
    const loginButton=el('trialLoginBtn');
    if(loginButton&&loginButton.disabled)return;
    if(loginButton)loginButton.disabled=true;
    try{
    if(!sb){msg('Internet is required for login and trial check.'); try{await applyAccess();}catch(e){} if(!sb) return}
    const email=(el('trialEmail')?.value||'').trim(), password=(el('trialPassword')?.value||'');
    if(!email || !password){msg('Enter email and password.'); return}
    const r = await sb.auth.signInWithPassword({email, password});
    if(r.error){
      const low=String(r.error.message||r.error).toLowerCase();
      if(low.includes('invalid login credentials') || low.includes('invalid credentials')){
        const count=getAttemptCount(email)+1; setAttemptCount(email,count);
        if(count>=3) msg('After 3 incorrect attempts, reset your password to regain access.');
        else msg(friendlyAuthErrorMessage(r.error));
      }else if(low.includes('email not confirmed') || low.includes('email_not_confirmed')){
        try{
          await sb.auth.resend({type:'signup',email,options:{emailRedirectTo:getAuthRedirectUrl()}});
        }catch(_){ }
        msg(trialLang()==='pt'
          ? 'O servidor ainda mostra este e-mail como não confirmado. Enviamos um novo link; abra o link mais recente e volte para entrar.'
          : 'The server still shows this email as unconfirmed. We sent a new link; open the newest link and return to sign in.');
      }else msg(friendlyAuthErrorMessage(r.error));
      return
    }
    setAttemptCount(email,0);
    if(r.data && r.data.user && r.data.user.email) rememberConfirmedEmail(r.data.user.email);
    if(r.data && r.data.user && isDeveloperUser(r.data.user)){
      grantDeveloperAccess();
      dbpAuthInitPromise=null;
      await applyAccess();
      return;
    }
    // A successful customer login must resume subscription enforcement.
    sessionStorage.removeItem('dbpro_developer_login_requested_v1');
    window.__DBPRO_AUTH_SWITCH__=false;
    location.reload();
    }catch(e){msg(friendlyTrialError(e));}
    finally{if(loginButton)loginButton.disabled=false;}
  }
  window.addEventListener('DOMContentLoaded', ()=>{
    const a=el('trialSignupBtn'), b=el('trialLoginBtn'), rr=el('trialResendBtn'), sc=el('trialSwitchToCreate'), sl=el('trialSwitchToLogin'), em=el('trialEmail'), fp=el('trialForgotPasswordBtn');
    const accountDeleted = new URLSearchParams(location.search).get('account_deleted')==='1';
    if(accountDeleted){
      let deletedEmail='';
      try{
        deletedEmail=String(localStorage.getItem('dbpro_deleted_account_email_v1')||'').trim().toLowerCase();
        if(deletedEmail){
          const remaining=confirmedEmails().filter(x=>x!==deletedEmail);
          localStorage.setItem(DBP_CONFIRMED_EMAILS_KEY,JSON.stringify(remaining));
          if(!remaining.length) localStorage.removeItem(DBP_AUTH_CONFIRMED_ON_DEVICE_KEY);
        }
      }catch(_){ }
      if(em && deletedEmail) em.value=deletedEmail;
    }
    const pw=el('trialPassword'), toggle=el('toggleTrialPassword');
    if(pw){ pw.addEventListener('input', updatePasswordRules); updatePasswordRules(); }
    if(toggle && pw){ toggle.onclick=()=>{ const showing=pw.type==='text'; pw.type=showing?'password':'text'; applyTrialAuthCopy(); }; }
    if(sc) sc.onclick=()=>setAuthMode('create'); if(sl) sl.onclick=()=>setAuthMode('login');
    if(em) em.addEventListener('input',()=>{ if(isKnownConfirmedEmail(em.value)) setAuthMode('login'); updateForgotPasswordVisibility(em.value); });
    applyTrialAuthCopy();
    setAuthMode(accountDeleted ? 'login' : (hasConfirmedAccountOnDevice() ? 'login' : 'create'));
    if(accountDeleted){
      msg(trialLang()==='pt'
        ? 'Sua conta foi excluída com sucesso. Crie uma nova conta para continuar.'
        : 'Your account was deleted successfully. Create a new account to continue.', true);
    }
    if(a) a.onclick=signup; if(b) b.onclick=login; if(rr) rr.onclick=resendConfirm; if(fp) fp.onclick=sendPasswordReset; updateForgotPasswordVisibility(em&&em.value);
    const pm=el('payMonthlyBtn'), py=el('payYearlyBtn');
    if(pm) pm.onclick=()=>{openPayment(STRIPE_MONTHLY_URL, 'Monthly');startPaymentPolling()};
    if(py) py.onclick=()=>{openPayment(STRIPE_YEARLY_URL, 'Yearly');startPaymentPolling()};
    const refresh=el('payRefreshBtn');
    if(refresh) refresh.onclick=async()=>{refresh.disabled=true;refresh.textContent='Checking…';try{await applyAccess()}catch(e){}refresh.disabled=false;refresh.textContent='I already paid — Refresh'};
    const restore=el('payRestoreBtn');
    if(restore) restore.onclick=async()=>{restore.disabled=true;restore.textContent='Restoring…';try{await applyAccess()}catch(e){}restore.disabled=false;restore.textContent='Restore Purchases'};
    const manage=el('payManageBtn'); if(manage) manage.onclick=()=>openCustomerPortal();
    // Hidden developer entry: no visible account-switch option is shown to customers.
    // Tap either expired-title area 7 times. Pointer events are captured at document
    // level so the shortcut also works on Android browsers and installed PWAs.
    let devTapCount=0, devTapTimer=null, devLoginOpening=false;
    async function openHiddenDeveloperLogin(){
      if(devLoginOpening) return;
      devLoginOpening=true;
      devTapCount=0;
      clearTimeout(devTapTimer);
      sessionStorage.setItem('dbpro_developer_login_requested_v1','1');
      window.__DBPRO_AUTH_SWITCH__=true;
      accessState('login');
      showExpired(false); setAuthMode('login'); showGate(true);

      // P84.22.97: never destroy an already valid developer session.
      // Previous code signed out and deleted Supabase auth tokens before checking
      // who was logged in, which could trap the owner behind the expired-trial gate.
      try{
        const current=sb ? await getStableSession() : null;
        if(current && isDeveloperUser(current.user)){
          await applyAccess();
          devLoginOpening=false;
          return;
        }
      }catch(e){}

      document.body.classList.remove('trial-locked');
      document.documentElement.classList.remove('trial-locked');
      showExpired(false);
      setAuthMode('login');
      showGate(true);
      const email=el('trialEmail');
      if(email){ email.value='ricardo.llukas@gmail.com'; setTimeout(()=>email.focus(),80); }
      msg('Developer sign in.', true);
      devLoginOpening=false;
    }
    let devLastTapAt=0;
    function registerDeveloperTap(target){
      if(!target || !target.closest) return;
      const hit=target.closest('#trialTitle, #trialExpiredBox .trial-warning');
      const expired=el('trialExpiredBox');
      if(!hit || !expired || getComputedStyle(expired).display==='none') return;
      const now=Date.now();
      // Android can dispatch touch/pointer/click for one physical tap. Ignore duplicates.
      if(now-devLastTapAt<180) return;
      devLastTapAt=now;
      devTapCount++;
      clearTimeout(devTapTimer);
      devTapTimer=setTimeout(()=>{devTapCount=0},6000);
      if(devTapCount>=7) openHiddenDeveloperLogin();
    }
    document.addEventListener('click',e=>registerDeveloperTap(e.target),true);
    document.addEventListener('pointerup',e=>registerDeveloperTap(e.target),true);
    applyAccess();
  });

  // --- Post-payment polling ---
  // After the user clicks a payment button and is sent to Stripe, poll
  // the subscription status every 5 seconds for up to 3 minutes so the
  // app unlocks automatically once the webhook updates the database.
  let paymentPollTimer=null;
  function startPaymentPolling(){
    if(paymentPollTimer) return;
    let attempts=0;
    const MAX=36; // 36 × 5s = 3 minutes
    paymentPollTimer=setInterval(async()=>{
      attempts++;
      if(attempts>MAX){clearInterval(paymentPollTimer);paymentPollTimer=null;return}
      try{
        if(!sb) return;
        const session=await getStableSession();
        if(!session) return;
        const r=await sb.from('user_subscriptions').select('subscription_status,paid_until').eq('user_id',session.user.id).maybeSingle();
        if(r.data){
          const status=getSubStatus(r.data);
          const paid=status==='active'&&(!r.data.paid_until||new Date(r.data.paid_until)>new Date());
          if(paid){
            clearInterval(paymentPollTimer);paymentPollTimer=null;
            location.reload();
          }
        }
      }catch(e){}
    },5000);
    // Stop polling if user navigates away and comes back
    document.addEventListener('visibilitychange',()=>{
      if(document.visibilityState==='visible'&&paymentPollTimer){
        // User returned from Stripe — do an immediate check
        setTimeout(async()=>{
          try{
            if(!sb) return;
            const session=await getStableSession();
            if(!session) return;
            const r=await sb.from('user_subscriptions').select('subscription_status,paid_until').eq('user_id',session.user.id).maybeSingle();
            if(r.data){
              const status=getSubStatus(r.data);
              const paid=status==='active'&&(!r.data.paid_until||new Date(r.data.paid_until)>new Date());
              if(paid){clearInterval(paymentPollTimer);paymentPollTimer=null;location.reload()}
            }
          }catch(e){}
        },800);
      }
    },{once:false});
  }
})();
