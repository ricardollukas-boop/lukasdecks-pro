/* DB Pro P84.24.01 — Language choice (English / Português / Español).
   One source of truth: localStorage "dbproLangChoice". Default: English.
   Shown on the welcome/sign-in screen and in More > Language. */
(function(){
  'use strict';
  if (window.__DBPRO_P8424_LANG__) return;
  window.__DBPRO_P8424_LANG__ = true;

  var CK = 'dbproLangChoice';
  var LEGACY = ['dbproLang','dbproLanguage','dbproPreferredLanguage','deckBuilderLanguageV31','deckBuilderLanguageV30','lang','language','appLanguage','dbpro_language','dbpro_lang','db_lang','dbproUserLanguage'];
  var OPTS = [
    {v:'en', flag:'🇺🇸', name:'English'},
    {v:'pt', flag:'🇧🇷', name:'Português'},
    {v:'es', flag:'🇪🇸', name:'Español'}
  ];
  var TITLE = {en:'Language', pt:'Idioma', es:'Idioma'};
  var CLOSE = {en:'Close', pt:'Fechar', es:'Cerrar'};

  function cur(){ return window.__dbproLangChoice ? window.__dbproLangChoice() : 'en'; }

  function choose(v){
    if (v === cur()) return;
    try {
      localStorage.setItem(CK, v);
      LEGACY.forEach(function(k){ localStorage.setItem(k, v); });
    } catch(e) {}
    /* Reload so every screen starts in the chosen language. */
    location.reload();
  }
  window.dbproSetLanguageChoice = choose;

  function css(){
    if (document.getElementById('dbpro-p8424-lang-css')) return;
    var st = document.createElement('style');
    st.id = 'dbpro-p8424-lang-css';
    st.textContent =
      '.dbp-lang-seg{border:1px solid #e2e8f0;display:flex;gap:6px;justify-content:center;margin:2px auto 12px;padding:4px;background:#eef1f5;border-radius:999px;width:max-content;max-width:100%}' +
      '#trialGate .dbp-lang-seg button,.dbp-lang-seg button{all:unset!important;box-sizing:border-box!important;cursor:pointer!important;display:flex!important;align-items:center!important;gap:6px!important;padding:8px 13px!important;margin:0!important;width:auto!important;min-height:0!important;border-radius:999px!important;background:transparent!important;box-shadow:none!important;font:600 13px/1 system-ui,-apple-system,sans-serif!important;color:#475569!important;white-space:nowrap!important}' +
      '#trialGate .dbp-lang-seg button[aria-pressed="true"],.dbp-lang-seg button[aria-pressed="true"]{background:#fff!important;color:#0f172a!important;box-shadow:0 1px 4px rgba(15,23,42,.2)!important}' +
      '.dbp-lang-seg button:focus-visible{outline:2px solid #c2410c!important;outline-offset:2px!important}' +
      '#dbpLangModal{position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;padding:20px}' +
      '#dbpLangModal .box{background:#fff;border-radius:18px;padding:20px;width:min(340px,100%);box-shadow:0 20px 50px rgba(0,0,0,.25)}' +
      '#dbpLangModal h3{margin:0 0 14px;font:700 18px system-ui,-apple-system,sans-serif;color:#0f172a;text-align:center}' +
      '#dbpLangModal .opt{all:unset!important;display:flex!important;width:100%!important;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;width:100%;padding:14px;border:1.5px solid #e2e8f0;border-radius:12px;margin-bottom:8px;font:600 16px system-ui,-apple-system,sans-serif;color:#0f172a}' +
      '#dbpLangModal .opt[aria-pressed="true"]{border-color:#c2410c;background:#fff7ed}' +
      '.dbp-ln::after{content:attr(data-n)}' +
      '#dbpLangModal .close{all:unset;cursor:pointer;display:block;text-align:center;width:100%;padding:10px;margin-top:4px;color:#64748b;font:600 14px system-ui,-apple-system,sans-serif}';
    document.head.appendChild(st);
  }

  /* 1) Segmented control on the welcome / sign-in card */
  function authChooser(){
    var card = document.querySelector('#trialGate .trial-card');
    var title = document.getElementById('trialTitle');
    if (!card || !title || document.getElementById('dbpLangSeg')) return;
    var seg = document.createElement('div');
    seg.id = 'dbpLangSeg';
    seg.className = 'dbp-lang-seg';
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', 'Language / Idioma');
    OPTS.forEach(function(o){
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(o.v === cur()));
      b.setAttribute('translate','no'); b.setAttribute('data-v', o.v); b.setAttribute('aria-label', o.name); b.innerHTML = '<span class="dbp-ln" data-n="' + o.flag + ' ' + o.name + '"></span>';
      b.addEventListener('click', function(){ choose(o.v); });
      seg.appendChild(b);
    });
    title.insertAdjacentElement('afterend', seg);
  }

  /* 2) "Language" item in the More menu + modal */
  function openModal(){
    var L = cur();
    var m = document.getElementById('dbpLangModal');
    if (m) m.remove();
    m = document.createElement('div');
    m.id = 'dbpLangModal';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="box" translate="no"><h3><span class="dbp-ln" data-n="🌐 ' + TITLE[L] + '"></span></h3>' +
      OPTS.map(function(o){ return '<button type="button" translate="no" aria-label="' + o.name + '" class="opt" data-v="' + o.v + '" aria-pressed="' + (o.v === L) + '"><span class="dbp-ln" data-n="' + o.flag + '  ' + o.name + '"></span></button>'; }).join('') +
      '<button type="button" class="close" translate="no"><span class="dbp-ln" data-n="' + CLOSE[L] + '"></span></button></div>';
    m.addEventListener('click', function(e){
      var t = e.target.closest ? e.target.closest('[data-v],.close') : null;
      if (e.target === m || (t && t.classList.contains('close'))) { m.remove(); return; }
      if (t && t.dataset.v) choose(t.dataset.v);
    });
    document.body.appendChild(m);
    var mm = document.getElementById('moreMenu');
    if (mm) mm.classList.add('hidden');
  }
  window.dbproOpenLanguageChoice = openModal;

  function seg(id){
    var seg = document.createElement('div');
    seg.id = id; seg.className = 'dbp-lang-seg'; seg.setAttribute('role','group'); seg.setAttribute('aria-label','Language / Idioma');
    OPTS.forEach(function(o){
      var b = document.createElement('button'); b.type='button';
      b.setAttribute('translate','no'); b.setAttribute('data-v',o.v); b.setAttribute('aria-label',o.name);
      b.setAttribute('aria-pressed', String(o.v === cur()));
      b.innerHTML = '<span class="dbp-ln" data-n="' + o.flag + ' ' + o.name + '"></span>';
      b.addEventListener('click', function(e){ e.stopPropagation(); choose(o.v); });
      seg.appendChild(b);
    });
    return seg;
  }
  function moreItem(){
    var mm = document.getElementById('moreMenu');
    if (!mm || document.getElementById('dbpLangSegMore')) return;
    var old = mm.querySelector('[data-more-key="language"]'); if (old) old.remove();
    var wrap = document.createElement('div');
    wrap.id = 'dbpLangSegMoreWrap';
    wrap.setAttribute('data-more-key','language');
    wrap.style.cssText = 'padding:10px 12px 2px;text-align:center';
    var s = seg('dbpLangSegMore'); s.style.margin = '0 auto';
    wrap.appendChild(s);
    var head = mm.querySelector('.dbpro-more-header');
    if (head) { wrap.removeAttribute('data-more-key'); wrap.style.cssText = 'flex:0 0 100%;width:100%;padding:10px 0 0;text-align:center'; head.style.flexWrap = 'wrap'; head.appendChild(wrap); }
    else mm.insertBefore(wrap, mm.firstChild);
  }
  setInterval(function(){ try { moreItem(); } catch(e) {} }, 1500);

  function refreshAuth(){
    try { if (window.dbproApplyTrialAuthCopy) window.dbproApplyTrialAuthCopy(); } catch(e) {}
    try { if (window.dbproRenderWelcome) window.dbproRenderWelcome(); } catch(e) {}
  }

  function boot(){
    css();
    authChooser();
    moreItem();
    if (cur() !== 'en') {
      refreshAuth();
      setTimeout(refreshAuth, 300);
      setTimeout(refreshAuth, 1300);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once:true});
  else boot();
  window.addEventListener('pageshow', function(){ authChooser(); moreItem(); });
})();
