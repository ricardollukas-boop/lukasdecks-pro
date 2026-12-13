/* DB Pro P84.27.66 — the separate apps also sell the full DB Pro through Google Play: products full_monthly and
   full_yearly inside each app's own package. A person who already pays for this app on Google Play changes plan
   (the old subscription is replaced, the unused time becomes credit) instead of paying twice.
   P84.27.64 — Google Play Billing inside the Play apps.
   Decision (12/12/2026): the apps on Google Play sell their own subscription through Google Play
   (option 1). In the Play app (store mode) with the Digital Goods API available, the buttons of this
   app come back with the Google Play price, and buying opens the Google Play payment sheet.
   Every purchase goes to the server (play-verify), which checks it with Google and opens the app
   for the account. On every start the purchases on this phone are sent again (restore / renewal).
   Product ids in Play Console: <app>_monthly and <app>_yearly (app = stairs, deck, estimate, crew, full),
   each with one auto-renewing base plan. Without the Digital Goods API (old package, website) nothing changes. */
(function(){
  'use strict';
  if(!window.DBPRO_STORE_APP)return;
  if(!('getDigitalGoodsService' in window))return;
  var PKG={stairs:'com.sidekinlabs.dbstairs',deck:'com.sidekinlabs.dbdeck',estimate:'com.sidekinlabs.dbestimate',crew:'com.sidekinlabs.dbcrew',full:'com.lukasdecks.deckbuilderpro'};
  var PLAY='https://play.google.com/billing';
  function lang(){try{var l=String((window.__dbproLangChoice&&window.__dbproLangChoice())||localStorage.getItem('dbproLangChoice')||'en').toLowerCase();return l.indexOf('pt')===0?'pt':l.indexOf('es')===0?'es':'en'}catch(e){return 'en'}}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
  function ed(){var E=window.DBPRO_EDITION;return E&&E.id?E.id:'full'}
  function sku(app,p){return app+'_'+(p==='y'?'yearly':'monthly')}
  function sbc(){return window.DBP_SUPABASE_CLIENT||null}
  function msg(t){try{(window.appAlert||alert)(t)}catch(e){try{alert(t)}catch(_){}}}
  var service=null,busy=false,mine=[];

  function money(p){try{return new Intl.NumberFormat(navigator.language||'en-US',{style:'currency',currency:p.currency}).format(Number(p.value))}catch(e){return p.currency+' '+p.value}}

  /* send the purchases to the server; it checks them with Google and opens the app for this account */
  function verify(list){
    var c=sbc();if(!c||!c.functions||!list.length)return Promise.resolve(null);
    var app=ed(),pkg=PKG[app];if(!pkg)return Promise.resolve(null);
    var body={purchases:list.map(function(p){return {packageName:pkg,productId:p.itemId,purchaseToken:p.purchaseToken}})};
    return c.functions.invoke('play-verify',{body:body}).then(function(r){
      try{window.DBPRO_EDITION&&window.DBPRO_EDITION.refresh&&window.DBPRO_EDITION.refresh()}catch(e){}
      return r&&r.data||null;
    },function(){return null});
  }

  function buy(period,fullApp){
    if(busy||!service)return false;
    var c=sbc();
    if(!c||!c.auth){msg(T('Sign in first.','Entre na sua conta primeiro.','Inicia sesión primero.'));return false}
    var app=ed(),id=sku(fullApp?'full':app,period);busy=true;
    /* the full DB Pro bought in a separate app replaces this app's own Google Play subscription */
    var data={sku:id};
    if(fullApp&&app!=='full'){var old=null;mine.forEach(function(p){if(p&&p.purchaseToken&&p.itemId&&p.itemId.indexOf(app+'_')===0)old=p});if(old){data.oldSku=old.itemId;data.purchaseToken=old.purchaseToken;data.replacementMode='withTimeProration';data.prorationMode='immediateWithTimeProration'}}
    c.auth.getUser().then(function(r){
      var user=r&&r.data&&r.data.user;
      if(!user||!user.id){busy=false;msg(T('Sign in first.','Entre na sua conta primeiro.','Inicia sesión primero.'));return}
      var req;
      try{req=new PaymentRequest([{supportedMethods:PLAY,data:data}],{total:{label:'Total',amount:{currency:'USD',value:'0'}}})}
      catch(e){busy=false;msg(T('Google Play payment is not available on this phone.','O pagamento pelo Google Play não está disponível neste celular.','El pago con Google Play no está disponible en este teléfono.'));return}
      return req.show().then(function(res){
        var token=res&&res.details&&res.details.purchaseToken;
        if(!token){busy=false;try{res.complete('fail')}catch(e){}return}
        return verify([{itemId:id,purchaseToken:token}]).then(function(out){
          var ok=out&&out.results&&out.results[0]&&out.results[0].active;
          try{res.complete(ok?'success':'unknown')}catch(e){}
          busy=false;
          if(ok)msg(T('Thank you! Your subscription is active.','Obrigado! Sua assinatura está ativa.','¡Gracias! Tu suscripción está activa.'));
          else if(out&&out.results&&out.results[0]&&out.results[0].error==='purchase_belongs_to_another_account')msg(T('This Google Play subscription is already linked to another account.','Esta assinatura do Google Play já está ligada a outra conta.','Esta suscripción de Google Play ya está vinculada a otra cuenta.'));
          else msg(T('Payment received. It can take a minute to open; reopen the app if it does not.','Pagamento recebido. Pode levar um minuto para liberar; se não liberar, abra o app de novo.','Pago recibido. Puede tardar un minuto en activarse; si no, vuelve a abrir la app.'));
        });
      },function(err){busy=false;/* the person closed the Google Play sheet: nothing to do */});
    },function(){busy=false});
    return true;
  }

  function start(){
    window.getDigitalGoodsService(PLAY).then(function(s){
      if(!s)return;service=s;
      var app=ed();
      var css=document.createElement('style');css.id='dbpPlayCss';
      css.textContent=[
        'html.dbp-store-app.dbp-play-billing .ap,html.dbp-store-app.dbp-play-billing .dbp-ed-ap{display:block!important}',
        'html.dbp-store-app.dbp-play-billing #dbpEdBuy{display:block!important}',
        'html.dbp-store-app.dbp-play-billing #dbpEdSheet [data-e=buyM],html.dbp-store-app.dbp-play-billing #dbpEdSheet [data-e=buyY],html.dbp-store-app.dbp-play-billing .dbp-ed-ap [data-e=buyM],html.dbp-store-app.dbp-play-billing .dbp-ed-ap [data-e=buyY]{display:block!important}',
        'html.dbp-store-app.dbp-play-billing[data-dbp-edition] #dbpEdSheet .pr,html.dbp-store-app.dbp-play-billing[data-dbp-edition] #dbpEdSheet [data-e=plans]{display:none!important}',
        'html.dbp-store-app.dbp-play-billing:not([data-dbp-edition]) .plan-grid{display:grid!important}',
        'html.dbp-store-app.dbp-play-billing:not([data-dbp-edition]) #payMonthlyBtn,html.dbp-store-app.dbp-play-billing:not([data-dbp-edition]) #payYearlyBtn{display:block!important}',
        'html.dbp-store-app.dbp-play-billing:not([data-dbp-edition]) #dbpStoreNote{display:none!important}'
      ].join('');
      /* the prices of Google Play replace the website prices; without products in Play Console nothing is shown */
      s.getDetails([sku(app,'m'),sku(app,'y')]).then(function(d){
        if(!d||!d.length)throw new Error('no products');
        window.__dbpPlayBilling=true;
        document.documentElement.classList.add('dbp-play-billing');
        (document.head||document.documentElement).appendChild(css);
        var E=window.DBPRO_EDITION&&window.DBPRO_EDITION.info;
        (d||[]).forEach(function(it){var p=it&&it.price;if(!p)return;if(E){if(it.itemId===sku(app,'m'))E.price=money(p);if(it.itemId===sku(app,'y'))E.year=money(p)}});
        var old=document.querySelector('#trialGate .dbp-ed-ap');if(old)old.remove();
        return true;
      }).then(function(){
        window.DBPRO_PLAY_BUY=buy;
        try{var ED=window.DBPRO_EDITION;if(ED){ED.buy=function(p){return buy(p)};ED.__store=true}}catch(e){}
        note();
      },function(){/* no products yet: the store app stays as before */});
      /* P84.27.66: the full DB Pro sold inside a separate app (same package), only when its products exist */
      if(app!=='full')s.getDetails([sku('full','m'),sku('full','y')]).then(function(d){
        var m=null,y=null;(d||[]).forEach(function(it){if(!it||!it.price)return;if(it.itemId===sku('full','m'))m=it;if(it.itemId===sku('full','y'))y=it});
        if(!m||!y)return;
        window.DBPRO_PLAY_FULL={price:money(m.price),year:money(y.price),buy:function(p){return buy(p==='y'?'y':'m',true)}};
        document.documentElement.classList.add('dbp-play-full');
        var c2=document.createElement('style');c2.id='dbpPlayFullCss';c2.textContent='html.dbp-store-app.dbp-play-full #dbpEdFull{display:flex!important}';
        (document.head||document.documentElement).appendChild(c2);
        try{var ED=window.DBPRO_EDITION;if(ED&&ED.repaint)ED.repaint()}catch(e){}
      },function(){});
      /* restore and renew: the purchases on this phone go to the server on every start */
      var go=function(){s.listPurchases().then(function(list){list=(list||[]).filter(function(p){return p&&p.purchaseToken&&/_(monthly|yearly)$/.test(p.itemId)});mine=list;if(list.length)verify(list)},function(){})};
      go();setTimeout(go,3000);
      document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(go,800)});
      /* the full DB Pro app: the plans of the trial screen buy the full subscription through Google Play */
      document.addEventListener('click',function(ev){
        if(app!=='full')return;
        var b=ev.target.closest&&ev.target.closest('#payMonthlyBtn,#payYearlyBtn');if(!b)return;
        ev.preventDefault();ev.stopPropagation();ev.stopImmediatePropagation();buy(b.id==='payYearlyBtn'?'y':'m');
      },true);
    },function(){/* Google Play Billing not offered by this package: website prices stay hidden */});
  }
  function note(){
    var n=document.getElementById('dbpStoreNote');
    if(!n){var g=document.getElementById('trialGate'),grid=g&&g.querySelector('.plan-grid');if(!grid)return;n=document.createElement('p');n.id='dbpStoreNote';grid.parentNode.insertBefore(n,grid)}
    var E=window.DBPRO_EDITION&&window.DBPRO_EDITION.info;
    var t=E?T('Subscribe to keep using '+E.name+'.','Assine para continuar usando o '+E.name+'.','Suscríbete para seguir usando '+E.name+'.'):T('Subscribe to keep using DB Pro.','Assine para continuar usando o DB Pro.','Suscríbete para seguir usando DB Pro.');
    if(n.textContent!==t)n.textContent=t;
  }
  new MutationObserver(function(){if(window.DBPRO_PLAY_BUY)note()}).observe(document.documentElement,{childList:true,subtree:true});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
