(function(){
  'use strict';
  const BUILD='p842144-auth-persistent-session';
  let decided=false;
  let signedIn=false;
  let verifying=false;


  function isPublicCrewPortal(){
    try{
      return !!(window.__DBPRO_CREW_INVITE_TOKEN__ ||
        new URLSearchParams(location.search||'').get('crew_invite') ||
        document.documentElement.classList.contains('dbpro-crew-public'));
    }catch(_){ return false; }
  }

  function isDeletionFlow(){
    try{
      return !!(localStorage.getItem('dbpro_account_deleted_v1') || new URLSearchParams(location.search||'').get('account_deleted')==='1');
    }catch(_){ return false; }
  }

  function gate(show){
    if(isPublicCrewPortal()) show=false;
    else if(window.__DBPRO_ACCESS_STATE__==='recovery') show=false;
    else if(!window.__DBPRO_ACCESS_STATE__ || ['pending','login','expired'].includes(window.__DBPRO_ACCESS_STATE__) || window.__DBPRO_AUTH_SWITCH__===true) show=true;
    const g=document.getElementById('trialGate');
    if(g){
      g.style.display=show?'flex':'none';
      g.classList.toggle('dbpro-v141-forced',!!show);
    }
    const banner=document.getElementById('trialBanner');
    if(banner&&show) banner.style.display='none';
    const panel=document.getElementById('subscriptionPanel');
    if(panel&&show) panel.style.display='none';
    document.documentElement.classList.toggle('dbpro-auth-required',!!show);
    if(document.body) document.body.classList.toggle('dbpro-auth-required',!!show);
  }

  function creationMode(){
    const g=document.getElementById('trialGate');
    if(!g)return;
    g.classList.remove('auth-login','auth-pending','email-confirmed','auth-confirmed');
    g.classList.add('auth-create');
    const pt=String(localStorage.getItem('deckBuilderLanguageV31')||document.documentElement.lang||'').toLowerCase().startsWith('pt');
    const success=document.getElementById('trialSuccess');
    if(success){
      success.textContent=pt?'Sua conta foi excluída com sucesso. Crie uma nova conta para continuar.':'Your account was deleted successfully. Create a new account to continue.';
      success.style.display='block';
    }
  }

  function showSignedOut(){
    if(isPublicCrewPortal()){ signedIn=false; decided=true; gate(false); return; }
    signedIn=false;
    decided=true;
    gate(true);
    if(isDeletionFlow()) creationMode();
  }

  function showSignedIn(){
    signedIn=true;
    decided=true;
    gate(false);
  }

  async function readPersistedSession(){
    if(verifying)return;
    const sb=window.DBP_SUPABASE_CLIENT;
    if(!sb||!sb.auth)return;
    verifying=true;
    try{
      // getSession reads the persisted local session first and does not require the
      // user to enter the password again. Never erase a stored session because of
      // a temporary network error during app startup.
      const result=await sb.auth.getSession();
      const session=result&&result.data&&result.data.session;
      if(session&&session.user){
        showSignedIn();
        return;
      }

      // Supabase may still be hydrating storage on iOS/Android WebView. Give the
      // INITIAL_SESSION event and storage restoration a brief chance to finish.
      await new Promise(r=>setTimeout(r,450));
      const retry=await sb.auth.getSession();
      const retrySession=retry&&retry.data&&retry.data.session;
      if(retrySession&&retrySession.user) showSignedIn();
      else if(!decided) showSignedOut();
    }catch(err){
      // Keep the existing screen/session state on transient startup failures.
      // The login gate is shown only when Supabase positively reports no session
      // or emits SIGNED_OUT.
      console.warn('[DB Pro] Persistent session check postponed:',err);
    }finally{
      verifying=false;
    }
  }

  function connect(sb){
    sb.auth.onAuthStateChange((event,session)=>{
      if(event==='SIGNED_OUT'){
        showSignedOut();
        return;
      }
      if(session&&session.user && (event==='INITIAL_SESSION'||event==='SIGNED_IN'||event==='TOKEN_REFRESHED'||event==='USER_UPDATED')){
        showSignedIn();
      }else if(event==='INITIAL_SESSION'&&!session){
        showSignedOut();
      }
    });
    readPersistedSession();
  }

  function boot(){
    if(isPublicCrewPortal()){ gate(false); decided=true; return; }
    // The login overlay starts hidden. This prevents the quick login-screen flash
    // while the persisted Supabase session is restored on Android and iOS.
    gate(false);

    if(isDeletionFlow()){
      showSignedOut();
      creationMode();
      return;
    }

    let attempts=0;
    const wait=setInterval(()=>{
      const sb=window.DBP_SUPABASE_CLIENT;
      if(sb&&sb.auth){
        clearInterval(wait);
        connect(sb);
      }else if(++attempts>=80){
        clearInterval(wait);
        // The main authentication module will display its own offline message.
        if(!decided) readPersistedSession();
      }
    },125);

    document.addEventListener('visibilitychange',()=>{
      if(!document.hidden && signedIn) readPersistedSession();
    });
    window.addEventListener('pageshow',()=>{ if(signedIn) readPersistedSession(); });
  }

  window.DBPRO_AUTH_HARD_GATE={verify:readPersistedSession,build:BUILD};
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();
