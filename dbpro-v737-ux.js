(function(){
  'use strict';
  const menu=()=>document.getElementById('moreMenu');
  function backdrop(){
    let el=document.getElementById('dbproMoreBackdrop');
    if(!el){
      el=document.createElement('div');
      el.id='dbproMoreBackdrop';
      el.setAttribute('aria-hidden','true');
      document.body.appendChild(el);
      el.addEventListener('click',close);
    }
    return el;
  }
  function isOpen(){const m=menu();return !!m&&!m.classList.contains('hidden')}
  function sync(){
    const open=isOpen();
    backdrop().classList.toggle('is-open',open);
    document.body.classList.toggle('dbpro-more-open',open);
    const m=menu();
    if(m){m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-hidden',String(!open));}
  }
  function close(){const m=menu();if(m)m.classList.add('hidden');sync()}
  function open(){const m=menu();if(m)m.classList.remove('hidden');sync();setTimeout(()=>m?.focus?.({preventScroll:true}),0)}
  function install(){
    backdrop();
    const old=window.toggleMoreMenu;
    window.toggleMoreMenu=function(){
      if(isOpen()){close();return;}
      if(typeof old==='function') old.apply(this,arguments); else open();
      requestAnimationFrame(sync);
    };
    const m=menu();
    if(m){
      m.tabIndex=-1;
      m.addEventListener('click',e=>{if(e.target.closest('[data-more-key]')) setTimeout(close,0)});
      new MutationObserver(sync).observe(m,{attributes:true,attributeFilter:['class']});
    }
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen())close()});
    window.addEventListener('resize',sync,{passive:true});
    sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();
