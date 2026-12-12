(function(){
 'use strict';
 const ENDPOINT_NAME='delete-account';
 const BUILD='p842138-hard-delete-auth-user';
 /* P84.27.48: follows the app language (English, Portuguese and Spanish) */
 const ES={'The secure connection is still loading. Please try again.':'La conexión segura aún está cargando. Inténtalo de nuevo.','Sign in before requesting account deletion.':'Inicia sesión antes de pedir la eliminación de la cuenta.','Delete my account':'Eliminar mi cuenta','This action is permanent. Your account and associated data will be deleted.':'Esta acción es permanente. Tu cuenta y los datos asociados serán eliminados.','You cannot undo this action.':'No podrás deshacer esta acción.','Projects, teams, reports, and preferences stored on this device will also be removed.':'Los proyectos, equipos, informes y preferencias guardados en este dispositivo también se eliminarán.','Confirm your password':'Confirma tu contraseña','Yes, I understand this action is permanent.':'Sí, entiendo que esta acción es permanente.','Cancel':'Cancelar','Delete permanently':'Eliminar para siempre','Verifying your identity…':'Verificando tu identidad…','Incorrect password. The account was not deleted.':'Contraseña incorrecta. La cuenta no fue eliminada.','Deleting your account and data…':'Eliminando tu cuenta y tus datos…','The deletion confirmation was not accepted by the server.':'El servidor no aceptó la confirmación de eliminación.','Your session expired. Sign in again and try once more.':'Tu sesión expiró. Inicia sesión otra vez e inténtalo de nuevo.','Your session was not authorized. Sign in again and try once more.':'Tu sesión no fue autorizada. Inicia sesión otra vez e inténtalo de nuevo.','The server could not complete the deletion.':'El servidor no pudo completar la eliminación.','The server did not confirm permanent account deletion.':'El servidor no confirmó la eliminación permanente de la cuenta.','The server still recognizes this account. Deletion was not completed safely.':'El servidor aún reconoce esta cuenta. La eliminación no se completó de forma segura.','Your account was deleted successfully. Create a new account to continue.':'Tu cuenta fue eliminada. Crea una cuenta nueva para continuar.','Could not delete the account.':'No se pudo eliminar la cuenta.','Delete Account':'Eliminar mi cuenta'};
 const t=(pt,en)=>{
  let lang='en';try{lang=String((window.__dbproLangChoice&&window.__dbproLangChoice())||localStorage.getItem('dbproLangChoice')||localStorage.getItem('deckBuilderLanguageV31')||document.documentElement.lang||'en').toLowerCase()}catch(e){}
  return lang.startsWith('pt')?pt:lang.startsWith('es')?(ES[en]||en):en;
 };
 function client(){return window.DBP_SUPABASE_CLIENT||null}
 function clearLocalUserData(){
  const preserve=['dbproLangChoice','deckBuilderLanguageV31','deckBuilderLanguageV30','dbproLanguage','dbpro_language','appLanguage','dbp_device_id_v1','dbp_device_trial_v1','dbpro_onboarding_seen_v373'];
  try{
   [...Object.keys(localStorage)].forEach(k=>{if(!preserve.includes(k))localStorage.removeItem(k)});
   sessionStorage.clear();
  }catch(e){}
 }
 function close(){document.getElementById('dbproDeleteOverlay')?.remove();document.body.classList.remove('dbpro-account-delete-busy')}
 async function openDialog(){
  if(document.getElementById('dbproDeleteOverlay'))return;
  const sb=client();
  if(!sb){alert(t('A conexão segura ainda está carregando. Tente novamente.','The secure connection is still loading. Please try again.'));return}
  const {data}=await sb.auth.getUser();
  const email=data&&data.user&&data.user.email||'';
  if(!email){alert(t('Entre na sua conta antes de solicitar a exclusão.','Sign in before requesting account deletion.'));return}
  const wrap=document.createElement('div');wrap.id='dbproDeleteOverlay';
  wrap.innerHTML=`<section id="dbproDeleteCard" role="dialog" aria-modal="true" aria-labelledby="dbproDeleteTitle">
   <h2 id="dbproDeleteTitle">${t('Excluir minha conta','Delete my account')}</h2>
   <p>${t('Esta ação é permanente. Sua conta e os dados associados serão excluídos.','This action is permanent. Your account and associated data will be deleted.')}</p>
   <div class="danger-box"><b>${t('Você não poderá desfazer esta ação.','You cannot undo this action.')}</b><br>${t('Projetos, equipes, relatórios e preferências armazenadas neste dispositivo também serão removidos.','Projects, teams, reports, and preferences stored on this device will also be removed.')}</div>
   <label for="dbproDeletePassword">${t('Confirme sua senha','Confirm your password')}</label>
   <input id="dbproDeletePassword" type="password" autocomplete="current-password" placeholder="••••••••">
   <label class="dbpro-delete-check"><input id="dbproDeletePhrase" type="checkbox"><span>${t('Sim, eu entendo que esta ação é permanente.','Yes, I understand this action is permanent.')}</span></label>
   <div id="dbproDeleteStatus" aria-live="polite"></div>
   <div class="actions"><button id="dbproDeleteCancel" type="button">${t('Cancelar','Cancel')}</button><button id="dbproDeleteConfirm" type="button" disabled>${t('Excluir permanentemente','Delete permanently')}</button></div>
  </section>`;
  document.body.appendChild(wrap);document.body.classList.add('dbpro-account-delete-busy');
  const password=wrap.querySelector('#dbproDeletePassword'),phrase=wrap.querySelector('#dbproDeletePhrase'),confirm=wrap.querySelector('#dbproDeleteConfirm'),status=wrap.querySelector('#dbproDeleteStatus');
  const validate=()=>{confirm.disabled=!(password.value.length>=1&&phrase.checked)};
  password.addEventListener('input',validate);phrase.addEventListener('change',validate);
  wrap.querySelector('#dbproDeleteCancel').onclick=close;
  wrap.addEventListener('click',e=>{if(e.target===wrap)close()});
  confirm.onclick=async()=>{
   confirm.disabled=true;password.disabled=true;phrase.disabled=true;status.className='';status.textContent=t('Verificando sua identidade…','Verifying your identity…');
   try{
    const auth=await sb.auth.signInWithPassword({email,password:password.value});
    if(auth.error)throw new Error(t('Senha incorreta. A conta não foi excluída.','Incorrect password. The account was not deleted.'));
    status.textContent=t('Excluindo sua conta e seus dados…','Deleting your account and data…');
    const result=await sb.functions.invoke(ENDPOINT_NAME,{body:{confirmation:'DELETE'}});
    if(result.error){
     let message=result.error.message||'';
     try{
      const response=result.error.context;
      if(response&&typeof response.clone==='function'){
       const payload=await response.clone().json();
       if(payload&&payload.error)message=payload.error;
      }
     }catch(e){}
     const friendly={
      'Confirmation required':t('A confirmação de exclusão não foi aceita pelo servidor.','The deletion confirmation was not accepted by the server.'),
      'Invalid session':t('Sua sessão expirou. Entre novamente e tente outra vez.','Your session expired. Sign in again and try once more.'),
      'Unauthorized':t('Sua sessão não foi autorizada. Entre novamente e tente outra vez.','Your session was not authorized. Sign in again and try once more.')
     }[message];
     throw new Error(friendly||message||t('Não foi possível concluir a exclusão no servidor.','The server could not complete the deletion.'));
    }
    if(!result.data||result.data.deleted!==true||result.data.hardDeleted!==true)throw new Error((result.data&&result.data.error)||t('O servidor não confirmou a exclusão permanente da conta.','The server did not confirm permanent account deletion.'));

    // Confirm with the Auth server that the account no longer exists. This avoids
    // displaying success while a cached/local session is still accepted.
    let removedFromAuth=false;
    for(let attempt=0;attempt<4;attempt++){
     try{
      const check=await sb.auth.getUser();
      if(check.error||!check.data||!check.data.user){removedFromAuth=true;break}
     }catch(e){removedFromAuth=true;break}
     await new Promise(resolve=>setTimeout(resolve,350*(attempt+1)));
    }
    if(!removedFromAuth)throw new Error(t('O servidor ainda reconhece esta conta. A exclusão não foi concluída com segurança.','The server still recognizes this account. Deletion was not completed safely.'));

    try{await sb.auth.signOut({scope:'global'})}catch(e){try{await sb.auth.signOut({scope:'local'})}catch(_){} }
    clearLocalUserData();
    try{
     localStorage.setItem('dbpro_account_deleted_v1',String(Date.now()));
     localStorage.setItem('dbpro_onboarding_seen_v373','1');
     localStorage.setItem('dbpro_deleted_account_email_v1',String(email||'').trim().toLowerCase());
    }catch(e){}
    status.className='success';status.textContent=t('Sua conta foi excluída com sucesso. Crie uma nova conta para continuar.','Your account was deleted successfully. Create a new account to continue.');
    setTimeout(()=>{location.replace(location.pathname+'?account_deleted=1')},1500);
   }catch(err){
    status.className='error';status.textContent=String(err&&err.message||err||t('Não foi possível excluir a conta.','Could not delete the account.'));
    confirm.disabled=false;password.disabled=false;phrase.disabled=false;
   }
  };
  password.focus();
 }
 function bindButton(b){
  if(!b)return;
  b.type='button';
  b.classList.add('dbpro-delete-account-btn');
  b.textContent=t('Excluir minha conta','Delete Account');
  b.removeAttribute('href');
  b.removeAttribute('target');
  b.removeAttribute('rel');
  if(b.dataset.dbproDeleteBound==='1')return;
  b.dataset.dbproDeleteBound='1';
  b.addEventListener('click',openDialog);
 }
 function ensureVisibleButton(){
  document.querySelectorAll('a[href="account-deletion.html"]').forEach(a=>{
   const b=document.createElement('button');
   b.className=a.className||'';
   bindButton(b);
   a.replaceWith(b);
  });
  document.querySelectorAll('.dbpro-delete-account-btn,#dbproDeleteAccountBtn').forEach(bindButton);

  const legal=document.querySelector('#legalMenuOverlay, #legalPanel, #legalPage, section[id*="legal" i], .legal-page');
  if(!legal)return;
  let links=legal.querySelector('.legal-links');
  if(!links){
   const privacy=[...legal.querySelectorAll('button,a')].find(el=>/view privacy|pol[ií]tica of privacidade/i.test((el.textContent||'').trim()));
   if(privacy){links=privacy.parentElement;}
  }
  if(!links)return;
  if(!links.querySelector('.dbpro-delete-account-btn,#dbproDeleteAccountBtn')){
   const b=document.createElement('button');
   b.id='dbproDeleteAccountBtn';
   bindButton(b);
   links.appendChild(b);
  }
 }
 function install(){
  ensureVisibleButton();
  const observer=new MutationObserver(()=>ensureVisibleButton());
  observer.observe(document.documentElement,{subtree:true,childList:true});
  window.addEventListener('hashchange',ensureVisibleButton);
  document.addEventListener('click',()=>setTimeout(ensureVisibleButton,50),true);
  setTimeout(ensureVisibleButton,250);
  setTimeout(ensureVisibleButton,1000);
 }
 window.DBPRO_ACCOUNT_DELETION={open:openDialog,ensureButton:ensureVisibleButton,build:BUILD};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
})();
