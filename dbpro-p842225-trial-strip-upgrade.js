(function(){
  'use strict';
  var BUILD='P84.22.31';
  var busy=false;
  var lastOpen=0;

  function ensurePlansModal(){
    var modal=document.getElementById('dbproEarlyPlanModal');
    if(modal)return modal;
    modal=document.createElement('div');
    modal.id='dbproEarlyPlanModal';
    modal.className='dbpro-plan-modal';
    modal.setAttribute('aria-hidden','true');
    modal.innerHTML=''
      +'<div class="dbpro-plan-backdrop" data-close-plans></div>'
      +'<section class="dbpro-plan-sheet" role="dialog" aria-modal="true" aria-labelledby="dbproPlanTitle">'
      +'<button class="dbpro-plan-close" type="button" aria-label="Close plans" data-close-plans>×</button>'
      +'<span class="dbpro-plan-kicker">DB PRO MEMBERSHIP</span>'
      +'<h2 id="dbproPlanTitle">Choose your plan</h2>'
      +'<p>Subscribe now or continue using every free-trial day. Viewing plans does not end your trial.</p>'
      +'<div class="dbpro-plan-options">'
      +'<button class="dbpro-plan-option" type="button" data-plan="monthly"><span><b>Monthly</b><small>Flexible monthly access</small></span><strong>$14.99/mo</strong></button>'
      +'<button class="dbpro-plan-option recommended" type="button" data-plan="yearly"><em>BEST VALUE</em><span><b>Annual</b><small>Best for active deck builders</small></span><strong>$99/year</strong></button>'
      +'</div>'
      +'<button class="dbpro-restore-purchases" type="button">Restore Purchases</button>'
      +'<small class="dbpro-plan-note">Your current trial remains active until you complete a purchase.</small>'
      +'</section>';
    document.body.appendChild(modal);
    modal.addEventListener('click',function(ev){
      if(ev.target.closest('[data-close-plans]')){closePlans();return;}
      var option=ev.target.closest('[data-plan]');
      if(option){
        var source=document.getElementById(option.dataset.plan==='yearly'?'payYearlyBtn':'payMonthlyBtn');
        if(source){source.click();}else{window.alert('This plan will be available through the App Store purchase screen.');}
        return;
      }
      if(ev.target.closest('.dbpro-restore-purchases')){
        var refresh=document.getElementById('payRefreshBtn');
        if(refresh)refresh.click();
        else window.alert('No previous purchase was found on this device.');
      }
    });
    return modal;
  }

  function openPlans(ev){
    if(ev){ev.preventDefault();ev.stopPropagation();}
    var now=Date.now();
    if(now-lastOpen<350)return;
    lastOpen=now;
    try{
      if(typeof window.dbproOpenEarlyPlans==='function'){
        window.dbproOpenEarlyPlans();
        var existing=document.getElementById('dbproEarlyPlanModal');
        if(existing && existing.classList.contains('open'))return;
      }
    }catch(err){console.warn('[DB Pro] Existing plans opener failed; using fallback.',err);}
    var modal=ensurePlansModal();
    modal.classList.add('open');
    modal.style.display='flex';
    modal.setAttribute('aria-hidden','false');
    document.documentElement.classList.add('dbpro-plan-open');
  }

  function closePlans(){
    var modal=document.getElementById('dbproEarlyPlanModal');
    if(modal){modal.classList.remove('open');modal.style.removeProperty('display');modal.setAttribute('aria-hidden','true');}
    document.documentElement.classList.remove('dbpro-plan-open');
  }
  window.dbproOpenEarlyPlansSafe=openPlans;
  window.dbproCloseEarlyPlansSafe=closePlans;

  function isPaidBanner(banner){
    var text=(banner&&banner.textContent||'').toLowerCase();
    return /active account|active plan|paid plan|subscription active|manage plan/.test(text);
  }
  function isTrialBanner(banner){
    var text=(banner&&banner.textContent||'').toLowerCase();
    return /free trial|day[s]? remaining|trial active/.test(text);
  }
  function hideLegacyCard(){
    var legacy=document.getElementById('subscriptionPanel');
    if(legacy){legacy.hidden=true;legacy.setAttribute('aria-hidden','true');legacy.style.setProperty('display','none','important');}
  }
  function buildTrialLabel(daysNode,banner){
    if(!daysNode)return;
    var source=(daysNode.textContent||banner.textContent||'');
    var match=source.match(/(\d+)\s+day/i);
    var count=match?match[1]:'';
    daysNode.classList.add('dbpro-trial-days');
    daysNode.innerHTML='<span class="dbpro-trial-title-line">Free Trial</span>'
      +'<span class="dbpro-trial-separator" aria-hidden="true">•</span>'
      +'<span class="dbpro-trial-sub-line">'+(count?count+' day'+(count==='1'?'':'s')+' remaining':'Trial active')+'</span>';
  }
  function bindButton(button){
    if(!button||button.dataset.dbproPlansBound==='1')return;
    button.dataset.dbproPlansBound='1';
    button.onclick=openPlans;
    button.addEventListener('pointerup',function(e){if(e.pointerType==='touch'||e.pointerType==='pen')openPlans(e);},{passive:false});
    button.addEventListener('touchend',openPlans,{passive:false});
    button.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){openPlans(e);}});
  }
  function normalize(){
    if(busy)return;
    busy=true;
    try{
      hideLegacyCard();
      var banner=document.getElementById('trialBanner');
      if(!banner||banner.style.display==='none'||!banner.textContent.trim())return;
      var paid=isPaidBanner(banner);
      var trial=isTrialBanner(banner)&&!paid;
      var existingOffer=banner.querySelector('.dbpro-trial-offer');
      var existingButton=banner.querySelector('#dbproViewPlansStrip');
      if(!trial){if(existingButton)existingButton.remove();if(existingOffer)existingOffer.remove();return;}
      var daysNode=banner.querySelector('.dbpro-trial-days,.dbpro-v716-trial-days,#dbproTrialDaysText');
      if(!daysNode)return;
      buildTrialLabel(daysNode,banner);
      var offer=existingOffer;
      if(!offer){offer=document.createElement('div');offer.className='dbpro-trial-offer';banner.insertBefore(offer,banner.firstChild);}
      if(daysNode.parentNode!==offer)offer.appendChild(daysNode);
      var button=banner.querySelector('#dbproViewPlansStrip');
      if(!button){button=document.createElement('button');button.type='button';button.id='dbproViewPlansStrip';button.className='dbpro-view-plans-strip';button.textContent='View Plans';button.setAttribute('aria-label','View subscription plans');}
      bindButton(button);
      if(button.parentNode!==offer)offer.appendChild(button);
      var logout=banner.querySelector('#trialLogoutBtn,#dbproV716Logout,.dbpro-logout-btn,.dbpro-v716-logout');
      var actions=banner.querySelector('.dbpro-trial-strip-actions');
      if(!actions){actions=document.createElement('span');actions.className='dbpro-trial-strip-actions';banner.appendChild(actions);}
      if(logout&&logout.parentNode!==actions)actions.appendChild(logout);
    }finally{busy=false;}
  }
  function start(){
    normalize();
    var banner=document.getElementById('trialBanner');
    if(banner)new MutationObserver(normalize).observe(banner,{childList:true,subtree:true,characterData:true,attributes:true});
    document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#dbproViewPlansStrip');if(b)openPlans(e);},true);
    [100,600,1800].forEach(function(ms){setTimeout(normalize,ms);});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  window.DBPRO_BUILD='DB Pro 1.0 '+BUILD;
})();
