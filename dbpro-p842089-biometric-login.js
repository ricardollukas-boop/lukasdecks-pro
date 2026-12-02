(function(){
  'use strict';
  const VERSION='P84.20.89';
  const state={available:false,enabled:false,busy:false,bridge:null};
  const pending=new Map(); let requestSeq=0;
  const pt=()=>/^pt/i.test(document.documentElement.lang||navigator.language||'');
  const t=(a,b)=>pt()?a:b;

  window.DBProBiometricCallback=function(requestId,result){
    const item=pending.get(String(requestId)); if(!item) return;
    pending.delete(String(requestId));
    try{ if(typeof result==='string') result=JSON.parse(result); }catch(_){ }
    if(result&&result.error) item.reject(new Error(result.error)); else item.resolve(result);
  };

  function iosCall(action,payload){
    return new Promise((resolve,reject)=>{
      const handler=window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.dbproBiometric;
      if(!handler) return reject(new Error('iOS biometric bridge unavailable'));
      const requestId=String(++requestSeq); pending.set(requestId,{resolve,reject});
      handler.postMessage(Object.assign({action,requestId},payload||{}));
      setTimeout(()=>{ if(pending.has(requestId)){pending.delete(requestId);reject(new Error('Biometric request timed out'));}},20000);
    });
  }
  async function androidCall(action,payload){
    const b=window.DBProBiometric; if(!b) throw new Error('Android biometric bridge unavailable');
    let raw;
    if(action==='status'&&typeof b.getStatus==='function') raw=b.getStatus();
    else if(action==='authenticate'&&typeof b.authenticate==='function') raw=b.authenticate();
    else if(action==='enable'&&typeof b.enable==='function') raw=b.enable(JSON.stringify(payload||{}));
    else if(action==='disable'&&typeof b.disable==='function') raw=b.disable();
    else throw new Error('Unsupported biometric action');
    if(raw&&typeof raw.then==='function') raw=await raw;
    try{ return typeof raw==='string'?JSON.parse(raw):raw; }catch(_){ return raw; }
  }
  function detectBridge(){
    if(window.DBProBiometric) return 'android';
    if(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.dbproBiometric) return 'ios';
    return null;
  }
  function call(action,payload){ return state.bridge==='android'?androidCall(action,payload):iosCall(action,payload); }
  async function refreshStatus(){
    state.bridge=detectBridge(); if(!state.bridge) return false;
    try{
      const r=await call('status');
      state.available=!!(r===true||(r&&r.available));
      state.enabled=!!(r&&r.enabled);
      return state.available;
    }catch(_){ state.available=false; return false; }
  }
  function biometricIcon(){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3.5A4.5 4.5 0 0 0 3.5 8v3"/><path d="M16 3.5A4.5 4.5 0 0 1 20.5 8v3"/><path d="M7 10v2.5a5 5 0 0 0 10 0V10"/><path d="M10 10v3a2 2 0 0 0 4 0v-3"/><path d="M5 17c1.5 2.4 3.9 3.5 7 3.5s5.5-1.1 7-3.5"/></svg>'}
  function ensureLoginButton(){
    const login=document.getElementById('trialLoginBtn'); if(!login||document.getElementById('dbproBiometricLoginBtn')) return;
    const btn=document.createElement('button'); btn.type='button'; btn.id='dbproBiometricLoginBtn'; btn.innerHTML=biometricIcon()+'<span>'+t('Entrar com digital ou Face ID','Sign in with biometrics')+'</span>';
    login.insertAdjacentElement('afterend',btn); btn.addEventListener('click',biometricLogin);
    if(state.available&&state.enabled) btn.classList.add('is-available');
  }
  async function biometricLogin(){
    if(state.busy) return; state.busy=true;
    const btn=document.getElementById('dbproBiometricLoginBtn'); if(btn) btn.disabled=true;
    try{
      const result=await call('authenticate',{reason:t('Entrar no DB Pro','Sign in to DB Pro')});
      if(!result||!result.access_token||!result.refresh_token) throw new Error(t('Sessão biométrica não encontrada. Entre com a senha e ative novamente.','Biometric session was not found. Sign in with your password and enable it again.'));
      const client=window.DBP_SUPABASE_CLIENT;
      if(!client||!client.auth) throw new Error(t('Serviço de login indisponível.','Sign-in service unavailable.'));
      const out=await client.auth.setSession({access_token:result.access_token,refresh_token:result.refresh_token});
      if(out.error) throw out.error;
      location.reload();
    }catch(err){ alert(err&&err.message?err.message:t('Não foi possível usar a biometria.','Biometric sign-in failed.')); }
    finally{state.busy=false;if(btn)btn.disabled=false;}
  }
  function removeModal(){ const m=document.getElementById('dbproBiometricOffer'); if(m)m.remove(); }
  function showEnableOffer(session){
    if(!state.available||state.enabled||!session||!session.access_token||document.getElementById('dbproBiometricOffer')) return;
    if(localStorage.getItem('dbproBiometricOfferLater')==='1') return;
    const wrap=document.createElement('div'); wrap.id='dbproBiometricOffer'; wrap.className='dbpro-biometric-modal';
    wrap.innerHTML='<div class="dbpro-biometric-card" role="dialog" aria-modal="true"><div class="dbpro-biometric-mark">'+biometricIcon()+'</div><h2>'+t('Ativar entrada rápida?','Enable quick sign-in?')+'</h2><p>'+t('Use a digital ou o reconhecimento facial do celular para entrar no DB Pro sem digitar a senha.','Use your phone biometrics to sign in to DB Pro without typing your password.')+'</p><div class="dbpro-biometric-actions"><button id="dbproEnableBiometric" type="button">'+t('Ativar digital / Face ID','Enable biometrics')+'</button><button class="dbpro-biometric-later" id="dbproBiometricLater" type="button">'+t('Agora não','Not now')+'</button></div><p class="dbpro-biometric-note">'+t('O DB Pro não recebe sua digital ou seu rosto. A validação é feita pelo sistema do celular e a sessão fica protegida no Keystore/Keychain.','DB Pro never receives your fingerprint or face data. Verification is handled by your phone and the session is protected in Keystore/Keychain.')+'</p></div>';
    document.body.appendChild(wrap);
    document.getElementById('dbproBiometricLater').onclick=()=>{localStorage.setItem('dbproBiometricOfferLater','1');removeModal();};
    document.getElementById('dbproEnableBiometric').onclick=async()=>{
      const b=document.getElementById('dbproEnableBiometric'); b.disabled=true;
      try{
        const r=await call('enable',{access_token:session.access_token,refresh_token:session.refresh_token,email:session.user&&session.user.email||'',version:VERSION});
        if(!(r===true||(r&&r.enabled))) throw new Error(t('Não foi possível ativar a biometria.','Could not enable biometrics.'));
        state.enabled=true; localStorage.removeItem('dbproBiometricOfferLater'); removeModal();
      }catch(err){alert(err&&err.message?err.message:t('Não foi possível ativar a biometria.','Could not enable biometrics.'));b.disabled=false;}
    };
  }
  async function connectToAuth(){
    for(let i=0;i<40;i++){
      const client=window.DBP_SUPABASE_CLIENT;
      if(client&&client.auth){
        try{
          const current=await client.auth.getSession(); const session=current&&current.data&&current.data.session;
          if(session) showEnableOffer(session);
          client.auth.onAuthStateChange((event,s)=>{ if(event==='SIGNED_IN'&&s) setTimeout(()=>showEnableOffer(s),250); });
        }catch(_){ }
        return;
      }
      await new Promise(r=>setTimeout(r,250));
    }
  }
  async function init(){
    await refreshStatus(); ensureLoginButton();
    const btn=document.getElementById('dbproBiometricLoginBtn');
    if(btn) btn.classList.toggle('is-available',state.available&&state.enabled);
    if(state.available) connectToAuth();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();
