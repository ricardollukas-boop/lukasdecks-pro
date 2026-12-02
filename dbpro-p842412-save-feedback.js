/* P84.24.12 — visible confirmation when a project is saved + no blank projects */
(function(){
  'use strict';
  function lang(){try{return window.__dbproLangChoice?window.__dbproLangChoice():'en'}catch(_){return 'en'}}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
  function css(){
    if(document.getElementById('dbpToastCss'))return;
    var s=document.createElement('style');s.id='dbpToastCss';
    s.textContent='#dbpToast{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 14px);transform:translate(-50%,-140%);z-index:2147483000;width:max-content;max-width:min(92vw,420px);box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:13px 18px;border-radius:14px;background:#152238;color:#fff;font:600 15px/1.3 Inter,system-ui,sans-serif;box-shadow:0 12px 32px rgba(11,22,38,.32);transition:transform .28s ease,opacity .28s ease;opacity:0;pointer-events:none}'+
    '#dbpToast.show{transform:translate(-50%,0);opacity:1}#dbpToast i{flex:0 0 26px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:15px;background:#16a34a;color:#fff}#dbpToast.warn i{background:#e07800}';
    document.head.appendChild(s);
  }
  var timer=null;
  function toast(msg,kind){
    css();
    var el=document.getElementById('dbpToast');
    if(!el){el=document.createElement('div');el.id='dbpToast';el.setAttribute('translate','no');el.setAttribute('role','status');el.setAttribute('aria-live','polite');document.body.appendChild(el)}
    el.className=kind==='warn'?'warn':'';
    el.innerHTML='<i>'+(kind==='warn'?'!':'✓')+'</i><span></span>';
    el.lastChild.textContent=msg;
    requestAnimationFrame(function(){el.classList.add('show')});
    clearTimeout(timer);timer=setTimeout(function(){el.classList.remove('show')},kind==='warn'?3800:2800);
  }
  window.dbproToast=toast;
  /* P84.24.19 — tools still in development answer the tap instead of doing nothing */
  document.addEventListener('click',function(e){
    var row=e.target&&e.target.closest&&e.target.closest('.dbpro-tool-row.coming');
    if(!row)return;
    toast(T('Coming soon. This tool is still in development.','Em breve. Esta ferramenta ainda está em desenvolvimento.','Próximamente. Esta herramienta aún está en desarrollo.'),'warn');
  },true);
  /* P84.24.22 — "Send to Estimate" forgot the deck area the drawing already calculated */
  function wrapSend(){
    var os=window.applyDrawingToEstimate;
    if(typeof os!=='function'||os.__dbpArea)return false;
    var w=function(){
      var area=0;try{area=parseFloat(String((document.getElementById('drawAreaSqft')||{}).textContent||'').replace(/,/g,''))||0}catch(_){}
      var ca=document.getElementById('customArea');
      if(area>0&&ca){ca.value=String(Math.round(area*100)/100)}
      var r=os.apply(this,arguments);
      try{if(area>0&&ca){ca.value=String(Math.round(area*100)/100);ca.dispatchEvent(new Event('input',{bubbles:true}));if(typeof window.calc==='function')window.calc()}}catch(_){}
      return r;
    };
    w.__dbpArea=true;window.applyDrawingToEstimate=w;return true;
  }
  if(!wrapSend()){var sn=0,siv=setInterval(function(){if(wrapSend()||++sn>40)clearInterval(siv)},250)}
  function val(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''}
  /* P84.24.14 — the detailed estimate did not store the chosen project status */
  function wrapCalc(){
    var oc=window.calc;
    if(typeof oc!=='function'||oc.__dbpStatus)return;
    var w=function(){var o=oc.apply(this,arguments);try{if(o&&typeof o==='object'&&!o.status){var s=document.getElementById('status');o.status=(s&&s.value)||'Pending'}}catch(_){}return o};
    w.__dbpStatus=true;window.calc=w;
  }
  function wrap(){
    wrapCalc();
    var orig=window.saveProject;
    if(typeof orig!=='function'||orig.__dbpSaveFeedback)return false;
    var w=function(){
      var total=0;try{var o=window.calc&&window.calc();total=Number(o&&o.total)||0}catch(_){}
      if(!val('project')&&!val('client')&&!val('jobAddress')&&total<=0){
        toast(T('Add a project name, customer or price before saving.','Informe o nome do projeto, o cliente ou um valor antes de salvar.','Indica el nombre del proyecto, el cliente o un precio antes de guardar.'),'warn');
        var f=document.getElementById('project');
        if(f&&f.getBoundingClientRect().width>0){try{f.scrollIntoView({block:'center',behavior:'smooth'});f.focus({preventScroll:true})}catch(_){}}
        return;
      }
      var editing=false;try{editing=!!localStorage.getItem('ld_editing_project_v19')}catch(_){}
      var st='';try{st=String((document.getElementById('status')||{}).value||'Pending').toLowerCase()}catch(_){}
      var r=orig.apply(this,arguments);
      /* open the Projects list on the tab where the project just saved lives */
      try{var g=(st.indexOf('paid')>=0||st.indexOf('pago')>=0)?'paid':(st.indexOf('complete')>=0||st.indexOf('final')>=0)?'done':st.indexOf('pend')>=0?'pending':'progress';window.__projectFilter=g;localStorage.setItem('dbproProjectFilter',g)}catch(_){}
      toast(editing?T('Project updated','Projeto atualizado','Proyecto actualizado'):T('Project saved','Projeto salvo','Proyecto guardado'));
      return r;
    };
    w.__dbpSaveFeedback=true;window.saveProject=w;return true;
  }
  if(!wrap()){var n=0,iv=setInterval(function(){if(wrap()||++n>40)clearInterval(iv)},250)}
  window.addEventListener('load',function(){setTimeout(wrap,1500)});
})();
