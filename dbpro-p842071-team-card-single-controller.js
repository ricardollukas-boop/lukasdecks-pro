(function(){
  'use strict';
  if(window.__DBPRO_P842071_TEAM_CARD_SINGLE_CONTROLLER__) return;
  window.__DBPRO_P842071_TEAM_CARD_SINGLE_CONTROLLER__ = true;

  var openId = null;
  var wrappedRender = null;

  function esc(value){
    if(window.CSS && typeof CSS.escape === 'function') return CSS.escape(String(value));
    return String(value).replace(/(["'\\.#:[\],=])/g,'\\$1');
  }
  function root(){ return document.getElementById('crewtimePage'); }
  function row(id){ var r=root(); return r ? r.querySelector('[data-team-row="'+esc(id)+'"]') : null; }
  function detail(id){ var r=root(); return r ? r.querySelector('[data-team-detail="'+esc(id)+'"]') : null; }

  function apply(){
    var r=root();
    if(!r) return;
    r.querySelectorAll('[data-team-row]').forEach(function(el){
      var id=String(el.getAttribute('data-team-row'));
      el.setAttribute('aria-expanded', String(openId !== null && id === String(openId)));
    });
    r.querySelectorAll('[data-team-detail]').forEach(function(el){
      var id=String(el.getAttribute('data-team-detail'));
      el.classList.toggle('open', openId !== null && id === String(openId));
    });
  }

  function toggle(id){
    id=String(id);
    openId = String(openId) === id ? null : id;
    apply();
  }

  function stripOldRowHandlers(){
    var r=root();
    if(!r) return;
    r.querySelectorAll('[data-team-row]').forEach(function(el){
      el.removeAttribute('onclick');
      el.removeAttribute('onkeydown');
      el.style.removeProperty('touch-action');
      el.style.webkitTapHighlightColor='transparent';
    });
  }

  function install(){
    window.ctToggleTeamRow = toggle;
    window.ctToggleTeamRow.__dbproP842071 = true;
    stripOldRowHandlers();
    apply();
  }

  function wrapRender(){
    var current=window.ctRender;
    if(typeof current !== 'function' || current === wrappedRender || current.__dbproP842071) return;
    function wrapped(){
      var result=current.apply(this,arguments);
      install();
      return result;
    }
    wrapped.__dbproP842071=true;
    wrappedRender=wrapped;
    window.ctRender=wrapped;
  }

  function interactive(target){
    return !!target.closest('button,a,input,select,textarea,label,[role="menu"],.dbpro-v914-more-menu');
  }

  window.addEventListener('click', function(event){
    var target=event.target;
    if(!(target instanceof Element)) return;
    var el=target.closest('#crewtimePage [data-team-row]');
    if(!el || interactive(target)) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    toggle(el.getAttribute('data-team-row'));
  }, true);

  window.addEventListener('keydown', function(event){
    if(event.key !== 'Enter' && event.key !== ' ') return;
    var target=event.target;
    if(!(target instanceof Element)) return;
    var el=target.closest('#crewtimePage [data-team-row]');
    if(!el) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    toggle(el.getAttribute('data-team-row'));
  }, true);

  function boot(){ install(); wrapRender(); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();
