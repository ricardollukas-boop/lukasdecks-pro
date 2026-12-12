(function(){
  'use strict';
  const BUILD=window.DBPRO_CONFIG.version;
  let logoutBusy=false;

  function $(id){return document.getElementById(id)}
  function lang(){ return 'en'; }
  function pt(){ return false; }
  function safeJson(s){try{return JSON.parse(s)}catch(e){return null}}
  function daysFromEnd(end){
    const t=new Date(end||0).getTime();
    if(!Number.isFinite(t)) return null;
    return Math.max(0,Math.ceil((t-Date.now())/86400000));
  }
  function localTrialDays(){
    const candidates=[];
    try{
      const d=safeJson(localStorage.getItem('dbp_device_trial_v1'));
      if(d&&d.trial_end)candidates.push(daysFromEnd(d.trial_end));
      for(let i=0;i<localStorage.length;i++){
        const k=localStorage.key(i)||'';
        if(!/trial|subscription/i.test(k))continue;
        const v=safeJson(localStorage.getItem(k));
        if(v&&v.trial_end)candidates.push(daysFromEnd(v.trial_end));
        if(v&&v.trial_expires_at)candidates.push(daysFromEnd(v.trial_expires_at));
      }
    }catch(e){}
    const finite=candidates.filter(Number.isFinite);
    return finite.length?Math.min.apply(null,finite):null;
  }
  function setText(days,paid){
    const text=$('dbproTrialDaysText');
    if(!text)return;
    if(paid){text.textContent='Active account';return;}
    const d=Number.isFinite(days)?days:30;
    text.textContent='Free trial: '+d+' day'+(d===1?'':'s')+' remaining';
  }
  function ensureStrip(){
    let banner=$('trialBanner');
    if(!banner){
      banner=document.createElement('div');banner.id='trialBanner';
      document.body.insertBefore(banner,document.body.firstChild);
    }
    banner.className='dbpro-v716-account-strip';
    banner.style.setProperty('display','flex','important');
    banner.innerHTML='<span id="dbproTrialDaysText" class="dbpro-v716-trial-days"></span><button id="dbproV716Logout" class="dbpro-v716-logout" type="button">'+'Sign out'+'</button>';
    setText(localTrialDays(),false);
    const btn=$('dbproV716Logout');
    if(btn)btn.addEventListener('click',logout,{passive:false});
    return banner;
  }
  async function fetchDays(){
    let days=localTrialDays(),paid=false;
    try{
      const sb=window.DBP_SUPABASE_CLIENT||window.dbpSupabase||window.supabaseClient;
      if(sb&&sb.auth&&typeof sb.auth.getSession==='function'){
        const res=await Promise.race([
          sb.auth.getSession(),
          new Promise(resolve=>setTimeout(()=>resolve({data:{session:null}}),2500))
        ]);
        const session=res&&res.data&&res.data.session;
        if(session&&session.user&&sb.from){
          const q=await Promise.race([
            sb.from('user_subscriptions').select('trial_end,subscription_status,status,paid_until').eq('user_id',session.user.id).maybeSingle(),
            new Promise(resolve=>setTimeout(()=>resolve({data:null,error:null}),2500))
          ]);
          const sub=q&&q.data;
          if(sub){
            const status=String(sub.subscription_status||sub.status||'').toLowerCase();
            /* P84.27.16: the column trial_expires_at never existed on the server, so this whole request failed (HTTP 400) and a paying user was shown as "free trial". A Stripe trial with a card on file counts as an active account too. */paid=(status==='active'||status==='trialing')&&(!sub.paid_until||new Date(sub.paid_until)>new Date());
            const serverDays=daysFromEnd(sub.trial_end||sub.trial_expires_at);
            if(Number.isFinite(serverDays))days=serverDays;
          }
        }
      }
    }catch(e){}
    setText(days,paid);
  }
  function clearAuthStorage(){
    try{
      [localStorage,sessionStorage].forEach(store=>{
        const keys=[];for(let i=0;i<store.length;i++)keys.push(store.key(i));
        keys.forEach(k=>{if(k&&(/sb-.*-auth-token/i.test(k)||/supabase.*auth/i.test(k)||/dbp.*auth.*token/i.test(k)))store.removeItem(k)});
      });
    }catch(e){}
  }
  async function logout(ev){
    if(ev){ev.preventDefault();ev.stopPropagation()}
    if(logoutBusy)return;
    logoutBusy=true;
    const btn=$('dbproV716Logout');
    if(btn){btn.disabled=true;btn.textContent='Signing out…'}
    try{
      const clients=[window.DBP_SUPABASE_CLIENT,window.dbpSupabase,window.supabaseClient].filter(Boolean);
      for(const c of clients){
        if(c.auth&&typeof c.auth.signOut==='function'){
          try{await Promise.race([c.auth.signOut(),new Promise(r=>setTimeout(r,2200))])}catch(e){}
        }
      }
    }finally{
      clearAuthStorage();
      const gate=$('trialGate');
      if(gate){
        gate.classList.add('dbpro-v716-force-login','auth-login');
        gate.classList.remove('auth-create','auth-pending');
        gate.style.setProperty('display','flex','important');
      }
      document.body.classList.add('trial-locked');
      const email=$('trialEmail');if(email)setTimeout(()=>email.focus(),100);
      if(btn){btn.disabled=false;btn.textContent='Sign out'}
      logoutBusy=false;
    }
  }
  function markBuild(){
    document.querySelectorAll('#appVersionBadge').forEach(b=>b.textContent=BUILD);
    window.DBPRO_LOGOUT=logout;window.DBPRO_BUILD=BUILD;
  }
  function boot(){ensureStrip();markBuild();fetchDays();setTimeout(fetchDays,1800)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
  window.addEventListener('dbpro:language-changed',()=>{ensureStrip();fetchDays()});
  setTimeout(boot,700);
})();
