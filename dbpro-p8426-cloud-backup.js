/* P84.26.10 — Cloud backup of the user's own data (projects, companies, team, hours).
   One private row per account in dbpro_user_backups. Never overwrites this device without the user's OK. */
(function(){
  'use strict';
  if(window.__DBPRO_CLOUD_BACKUP__)return;window.__DBPRO_CLOUD_BACKUP__=true;
  var TABLE='dbpro_user_backups';
  var KEYS=['ld_projects_v12','ld_projects_v11','ld_companies_v12','ld_active_company_v12','ld_helpers_v12','ld_settings_v11','deck_builder_company_profile_v19','deckActualProfitV22','deckProfitRatesV20',
    'dbproCrewHelpersV1','dbproCrewEntriesV1','dbproTeamV2Crews','dbproTeamV2Imported','dbproCrewImportedV1','dbproMaterialAgendaV2','dbproMaterialNotesV1','dbproMaterialPlannerV1','dbproMaterialSettingsV818',
    'dbpro_material_lists_v197','dbpro_hardware_favorites_v197','dbproQuickAccessV2','dbproQuickAccessFavV1','dbproToolFavorites','dbproSmartDesignerV2292'];
  var CORE=['ld_projects_v12','ld_companies_v12','dbproCrewHelpersV1','dbproCrewEntriesV1','dbproTeamV2Crews'];
  var LK='dbproCloudBackupState'; /* {at:server updated_at this device last saw, hash:last uploaded hash} */
  var ST={status:'idle',meta:null,conflict:false,auth:null,table:true,busy:false,confirm:false,msg:''};
  function lang(){try{var l=window.__dbproLangChoice&&window.__dbproLangChoice();if(l)return l}catch(_){}try{return localStorage.getItem('dbproLangChoice')||'en'}catch(_){return 'en'}}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
  function esc(v){return String(v==null?'':v).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function toast(m,k){if(typeof window.dbproToast==='function')window.dbproToast(m,k)}
  function sb(){return window.DBP_SUPABASE_CLIENT||null}
  function st(){try{return JSON.parse(localStorage.getItem(LK)||'{}')||{}}catch(_){return {}}}
  function setSt(o){try{localStorage.setItem(LK,JSON.stringify(o))}catch(_){}}
  function devId(){var k='dbproBackupDevice',v='';try{v=localStorage.getItem(k)||'';if(!v){v=(crypto.randomUUID?crypto.randomUUID():'d'+Date.now()+Math.random().toString(16).slice(2));localStorage.setItem(k,v)}}catch(_){}return v}
  function devLabel(){var u=navigator.userAgent||'';return /iPhone|iPad/.test(u)?'iPhone/iPad':/Android/.test(u)?'Android':/Mac/.test(u)?'Mac':/Windows/.test(u)?'Windows':'Web'}
  function snapshot(){var o={};KEYS.forEach(function(k){try{var v=localStorage.getItem(k);if(v!=null&&v!=='')o[k]=v}catch(_){}});return o}
  function hash(o){var s=KEYS.map(function(k){return k+'='+(o[k]||'')}).join('\u0001'),h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return String(h)+':'+s.length}
  function isEmptyLocal(){return CORE.every(function(k){try{var v=localStorage.getItem(k);if(!v)return true;var j=JSON.parse(v);return Array.isArray(j)?j.length===0:(j&&typeof j==='object'?Object.keys(j).length===0:!j)}catch(_){return true}})}
  function fdt(iso){try{return new Date(iso).toLocaleString(lang()==='pt'?'pt-BR':lang()==='es'?'es-US':'en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}catch(_){return String(iso||'')}}
  function user(){var c=sb();if(!c||!c.auth||!c.auth.getSession)return Promise.resolve(null);return c.auth.getSession().then(function(r){var s=r&&r.data&&r.data.session;return s&&s.user?s.user:null}).catch(function(){return null})}
  function noTable(e){return /relation .* does not exist|could not find the table|schema cache|PGRST205|42P01/i.test(String(e&&(e.message||e.code||e)||''))}
  function fetchMeta(){
    return user().then(function(u){ST.auth=!!u;if(!u)return null;
      return sb().from(TABLE).select('updated_at,device_id,device_label,bytes').eq('user_id',u.id).maybeSingle().then(function(r){if(r.error){if(noTable(r.error))ST.table=false;throw r.error}ST.table=true;ST.meta=r.data||null;return ST.meta})});
  }
  function upload(manual){
    if(ST.busy)return Promise.resolve(false);
    return user().then(function(u){ST.auth=!!u;if(!u){if(manual)toast(T('Sign in to back up your data.','Entre na sua conta para fazer o backup.','Inicia sesión para hacer la copia.'),'warn');return false}
      var snap=snapshot(),h=hash(snap),body=JSON.stringify(snap),now=new Date().toISOString();
      if(!manual&&isEmptyLocal())return false; /* never auto-upload an empty device over a real backup */
      ST.busy=true;paint();
      return sb().from(TABLE).upsert({user_id:u.id,data:snap,updated_at:now,device_id:devId(),device_label:devLabel(),bytes:body.length},{onConflict:'user_id'}).then(function(r){
        ST.busy=false;if(r.error){if(noTable(r.error))ST.table=false;throw r.error}
        ST.table=true;ST.meta={updated_at:now,device_id:devId(),device_label:devLabel(),bytes:body.length};ST.conflict=false;setSt({at:now,hash:h});
        if(manual)toast(T('Backup saved to the cloud','Backup salvo na nuvem','Copia guardada en la nube'));paint();return true});
    }).catch(function(e){ST.busy=false;if(manual)toast(ST.table?T('Could not save the backup. Check the internet.','Não foi possível salvar o backup. Verifique a internet.','No se pudo guardar la copia. Revisa internet.'):T('Cloud backup is not turned on yet.','O backup na nuvem ainda não está ativado.','La copia en la nube aún no está activada.'),'warn');paint();return false});
  }
  function restore(){
    if(ST.busy)return;ST.busy=true;paint();
    user().then(function(u){if(!u)throw new Error('auth');return sb().from(TABLE).select('data,updated_at').eq('user_id',u.id).maybeSingle()}).then(function(r){
      if(r.error)throw r.error;if(!r.data||!r.data.data)throw new Error('empty');
      var d=r.data.data;window.__DBPRO_ALLOW_EXPLICIT_ENTRY_DELETE__=true;
      try{KEYS.forEach(function(k){if(typeof d[k]==='string')localStorage.setItem(k,d[k]);else localStorage.removeItem(k)})}finally{window.__DBPRO_ALLOW_EXPLICIT_ENTRY_DELETE__=false}
      setSt({at:r.data.updated_at,hash:hash(snapshot())});
      toast(T('Backup restored. Reloading…','Backup restaurado. Recarregando…','Copia restaurada. Recargando…'));setTimeout(function(){location.reload()},900);
    }).catch(function(){ST.busy=false;ST.confirm=false;toast(T('Could not restore the backup.','Não foi possível restaurar o backup.','No se pudo restaurar la copia.'),'warn');paint()});
  }
  /* periodic: upload when data changed; stop and ask when another device saved a newer backup */
  function tick(){
    if(document.hidden||ST.busy||!sb()||!ST.table)return;
    var s=st(),h=hash(snapshot());
    if(ST.meta===null&&ST.auth===null)return;
    if(ST.conflict||h===s.hash)return;
    fetchMeta().then(function(m){
      if(m&&m.device_id!==devId()&&(!s.at||String(m.updated_at)>String(s.at))){ST.conflict=true;paint();return}
      return upload(false)}).catch(function(){});
  }
  function boot(){
    if(!sb())return setTimeout(boot,1500);
    fetchMeta().then(function(m){
      var s=st();
      if(m&&isEmptyLocal())return ask(m);
      if(m&&m.device_id!==devId()&&(!s.at||String(m.updated_at)>String(s.at))&&!isEmptyLocal())ST.conflict=true;
      paint();if(!ST.conflict)tick();
    }).catch(function(){paint()});
  }
  function ask(m){
    if(document.getElementById('dbpBkAsk'))return;css();try{var w=document.getElementById('dbp27Welcome');if(w)w.remove();document.querySelectorAll('#dbp27TourShade,#dbp27TourHole,#dbp27TourCard').forEach(function(e){e.remove()})}catch(_){}
    var d=document.createElement('div');d.id='dbpBkAsk';d.setAttribute('translate','no');
    d.innerHTML='<div class="sh"><h2>'+T('Restore your data?','Restaurar seus dados?','¿Restaurar tus datos?')+'</h2><p>'+T('This device has no projects yet, and your account has a cloud backup from ','Este aparelho ainda não tem projetos, e sua conta tem um backup na nuvem de ','Este dispositivo aún no tiene proyectos, y tu cuenta tiene una copia en la nube del ')+'<b>'+esc(fdt(m.updated_at))+'</b> ('+esc(m.device_label||'')+').</p><button type="button" class="b pri" data-k="y">'+T('Restore backup','Restaurar backup','Restaurar copia')+'</button><button type="button" class="b" data-k="n">'+T('Not now','Agora não','Ahora no')+'</button></div>';
    d.addEventListener('click',function(e){var b=e.target.closest('[data-k]');if(!b)return;d.remove();if(b.getAttribute('data-k')==='y')restore();else{ST.conflict=true;paint()}});
    document.body.appendChild(d);
  }
  function css(){
    if(document.getElementById('dbpBkCss'))return;var s=document.createElement('style');s.id='dbpBkCss';
    s.textContent='#dbpBk{background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:16px;margin:0 0 16px;color:#0f172a}#dbpBk h2{margin:0 0 4px;font-size:18px;font-weight:700}#dbpBk p{margin:0 0 10px;font-size:14px;line-height:1.45;color:#475569}#dbpBk p.ok{color:#15803d;font-weight:600}#dbpBk p.warn{color:#9a3412;background:#fff7ed;border:1px solid #fdba74;border-radius:10px;padding:10px}'+
    '#dbpBk .b,#dbpBkAsk .b{display:block;width:100%;min-height:48px;border-radius:14px;font-size:16px;font-weight:700;margin-top:8px;border:1px solid #cbd5e1;background:#f1f5f9;color:#0f172a}#dbpBk .b.pri,#dbpBkAsk .b.pri{background:#1976d2;border-color:#1976d2;color:#fff}#dbpBk .b.danger{background:#b91c1c;border-color:#b91c1c;color:#fff}#dbpBk .b:disabled{opacity:.55}'+
    '#dbpBkAsk{position:fixed;inset:0;z-index:99991;background:rgba(15,23,42,.55);display:flex;align-items:flex-end;justify-content:center}#dbpBkAsk .sh{background:#fff;width:100%;max-width:560px;border-radius:22px 22px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom));box-sizing:border-box;color:#0f172a}#dbpBkAsk h2{margin:0 0 8px;font-size:20px}#dbpBkAsk p{margin:0 0 8px;font-size:15px;line-height:1.45;color:#334155}';
    document.head.appendChild(s);
  }
  function paint(){
    var page=document.getElementById('profilePage');if(!page)return;css();
    var box=document.getElementById('dbpBk');
    if(!box){box=document.createElement('section');box.id='dbpBk';box.setAttribute('translate','no');var bar=page.querySelector(':scope > .dbpro-secondary-actionbar'),h1=page.querySelector(':scope > h1,:scope > .sub');var after=h1||bar;if(after&&after.nextSibling)page.insertBefore(box,(page.querySelector(':scope > .sub')||after).nextSibling);else page.appendChild(box);
      box.addEventListener('click',function(e){var b=e.target.closest('[data-k]');if(!b||b.disabled)return;var k=b.getAttribute('data-k');
        if(k==='up'){ST.conflict=false;upload(true)}else if(k==='re'){ST.confirm=true;paint()}else if(k==='re2'){ST.confirm=false;restore()}else if(k==='no'){ST.confirm=false;paint()}})}
    var m=ST.meta,h='<h2>'+T('Cloud backup','Backup na nuvem','Copia en la nube')+'</h2>';
    if(!ST.table)h+='<p>'+T('Cloud backup is not turned on yet.','O backup na nuvem ainda não está ativado.','La copia en la nube aún no está activada.')+'</p>';
    else if(ST.auth===false)h+='<p>'+T('Sign in to keep a copy of your projects, companies, team and hours in your account.','Entre na sua conta para guardar uma cópia dos seus projetos, empresas, equipe e horas.','Inicia sesión para guardar una copia de tus proyectos, empresas, equipo y horas.')+'</p>';
    else{
      h+='<p>'+T('Your projects, companies, team and hours are copied to your account automatically, so you can recover them on another phone.','Seus projetos, empresas, equipe e horas são copiados para a sua conta automaticamente, para você recuperar em outro celular.','Tus proyectos, empresas, equipo y horas se copian a tu cuenta automáticamente, para recuperarlos en otro teléfono.')+'</p>';
      if(m)h+='<p class="ok">'+T('Last backup: ','Último backup: ','Última copia: ')+esc(fdt(m.updated_at))+' · '+esc(m.device_label||'')+(m.device_id===devId()?' ('+T('this device','este aparelho','este dispositivo')+')':'')+'</p>';else h+='<p>'+T('No backup yet.','Nenhum backup ainda.','Aún no hay copia.')+'</p>';
      if(ST.conflict&&m)h+='<p class="warn">'+T('There is a newer backup made on another device. Choose: restore it here, or keep this device and overwrite the backup.','Existe um backup mais novo feito em outro aparelho. Escolha: restaurar aqui, ou manter este aparelho e substituir o backup.','Hay una copia más nueva hecha en otro dispositivo. Elige: restaurarla aquí, o mantener este dispositivo y reemplazar la copia.')+'</p>';
      h+='<button type="button" class="b pri" data-k="up"'+(ST.busy?' disabled':'')+'>'+(ST.busy?T('Working…','Aguarde…','Espera…'):(ST.conflict?T('Keep this device and back up now','Manter este aparelho e fazer backup agora','Mantener este dispositivo y copiar ahora'):T('Back up now','Fazer backup agora','Copiar ahora')))+'</button>';
      if(m)h+=ST.confirm?'<p class="warn" style="margin-top:10px">'+T('This replaces the data on this device with the backup. It cannot be undone.','Isso substitui os dados deste aparelho pelos do backup. Não dá para desfazer.','Esto reemplaza los datos de este dispositivo con la copia. No se puede deshacer.')+'</p><button type="button" class="b danger" data-k="re2">'+T('Yes, restore','Sim, restaurar','Sí, restaurar')+'</button><button type="button" class="b" data-k="no">'+T('Cancel','Cancelar','Cancelar')+'</button>':'<button type="button" class="b" data-k="re"'+(ST.busy?' disabled':'')+'>'+T('Restore from backup','Restaurar do backup','Restaurar desde la copia')+'</button>';
    }
    if(box.__h!==h){box.__h=h;box.innerHTML=h}
  }
  window.dbproCloudBackup={now:function(){return upload(true)},state:ST,refresh:function(){return fetchMeta().then(paint,paint)}};
  function start(){setTimeout(boot,3500);setInterval(tick,45000);setInterval(function(){if(!document.hidden&&document.getElementById('profilePage')&&document.getElementById('profilePage').offsetParent)paint()},1500);
    document.addEventListener('visibilitychange',function(){if(document.hidden){var s=st();if(!ST.conflict&&ST.table&&ST.auth&&hash(snapshot())!==s.hash)upload(false)}})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
