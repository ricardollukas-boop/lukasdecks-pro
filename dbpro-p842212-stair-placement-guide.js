(function(){
  'use strict';
  const ID='dbproStairPlacementGuideFinal';
  let edgeChosen=false;

  function page(){ return document.getElementById('drawingPage'); }
  function stage(){ return document.querySelector('#drawingPage .smart-canvas-stage'); }
  function drawState(){ return window.__DBPRO_DRAW_STATE || null; }

  function ensureGuide(){
    let el=document.getElementById(ID);
    const host=stage();
    if(!host) return null;
    if(!el){
      el=document.createElement('div');
      el.id=ID;
      el.setAttribute('role','status');
      el.setAttribute('aria-live','polite');
      el.innerHTML='<span aria-hidden="true">ℹ</span><strong>Select a highlighted edge to place the stairs.</strong>';
    }
    if(el.parentNode!==host) host.insertBefore(el,host.firstChild);
    host.style.setProperty('position','relative','important');
    const rules={
      position:'absolute', top:'68px', left:'50%', right:'auto',
      display:'none', alignItems:'center', gap:'8px', zIndex:'2147483000',
      maxWidth:'calc(100% - 28px)', padding:'7px 10px',
      border:'1.5px solid #f97316', borderRadius:'12px',
      background:'rgba(255,255,255,.98)', color:'#7c2d12',
      boxShadow:'0 8px 22px rgba(15,23,42,.18)',
      font:'700 12px/1.25 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif',
      pointerEvents:'none', opacity:'1', visibility:'visible', transform:'translateX(-50%)',
      boxSizing:'border-box', whiteSpace:'normal'
    };
    Object.entries(rules).forEach(([k,v])=>el.style.setProperty(k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),v,'important'));
    return el;
  }

  function show(){
    edgeChosen=false;
    const el=ensureGuide();
    if(!el) return;
    el.hidden=false;
    el.removeAttribute('hidden');
    el.setAttribute('aria-hidden','false');
    el.style.setProperty('display','flex','important');
  }

  function hide(markChosen){
    if(markChosen) edgeChosen=true;
    const el=document.getElementById(ID);
    if(!el) return;
    el.style.setProperty('display','none','important');
    el.hidden=true;
    el.setAttribute('aria-hidden','true');
  }

  function isStairButton(node){ return !!(node && node.closest && node.closest('#drawingPage [data-draw-tool="stair"]')); }
  function isOtherTool(node){ return !!(node && node.closest && node.closest('#drawingPage [data-draw-tool]:not([data-draw-tool="stair"])')); }

  // Capture the user's actual tool tap. This does not depend on which legacy
  // setDrawMode implementation wins the global-function race.
  document.addEventListener('click',function(ev){
    if(isStairButton(ev.target)){
      edgeChosen=false;
      requestAnimationFrame(show);
      setTimeout(show,0);
      setTimeout(show,120);
    }else if(isOtherTool(ev.target)){
      hide(false);
    }
  },true);

  function wrapGlobals(){
    const modeFn=window.setDrawMode;
    if(typeof modeFn==='function' && !modeFn.__p842212){
      const wrapped=function(mode){
        const result=modeFn.apply(this,arguments);
        if(mode==='stair') setTimeout(show,0); else hide(false);
        return result;
      };
      wrapped.__p842212=true;
      window.setDrawMode=wrapped;
    }
    const dialogFn=window.drawCreateStairDialog;
    if(typeof dialogFn==='function' && !dialogFn.__p842212){
      const wrappedDialog=function(){
        hide(true);
        return dialogFn.apply(this,arguments);
      };
      wrappedDialog.__p842212=true;
      window.drawCreateStairDialog=wrappedDialog;
    }
  }

  function sync(){
    wrapGlobals();
    const p=page(), s=drawState();
    if(!p || p.classList.contains('hidden')){ hide(false); return; }
    if(s && s.mode==='stairEdge' && !edgeChosen){
      const stairBtn=document.querySelector('#drawingPage [data-draw-tool="stair"]');
      if(stairBtn && stairBtn.classList.contains('active')){
        const el=document.getElementById(ID);
        if(!el || el.hidden || getComputedStyle(el).display==='none') show();
      }
    }else if(!s || s.mode!=='stairEdge'){
      hide(false);
    }
  }

  function init(){ ensureGuide(); wrapGlobals(); sync(); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
  setTimeout(init,100); setTimeout(init,500); setTimeout(init,1200);
  setInterval(sync,250);

  window.DBPRO_STAIR_GUIDE={show,hide:()=>hide(false)};
})();
