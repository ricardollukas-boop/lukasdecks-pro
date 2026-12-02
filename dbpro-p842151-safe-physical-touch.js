(function(){
'use strict';
const SELECTOR='#dbproPanel-measureCalc .cc-keygrid button,#dbproPanel-measureCalc .cc-all-fracs button,#dbproPanel-measureCalc .cc-clear button';
const MOVE_LIMIT=8;
const MIN_PRESS=45;
let active=null;

function buttonFromEvent(e){
  const b=e.target&&e.target.closest?e.target.closest('button'):null;
  return b&&b.matches(SELECTOR)?b:null;
}
function reset(item,animate){
  if(!item)return;
  item.el.classList.remove('cc-touch-pressed');
  if(animate){
    item.el.classList.add('cc-touch-release');
    setTimeout(()=>item.el.classList.remove('cc-touch-release'),140);
  }else item.el.classList.remove('cc-touch-release');
}
function cancel(){
  if(!active)return;
  const item=active;
  active=null;
  reset(item,false);
}
function down(e){
  if(e.pointerType==='mouse'&&e.button!==0)return;
  const el=buttonFromEvent(e);
  if(!el||el.disabled)return;
  cancel();
  el.classList.remove('cc-touch-release');
  el.classList.add('cc-touch-pressed');
  active={el,id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),moved:false};
}
function move(e){
  if(!active||active.id!==e.pointerId)return;
  if(Math.hypot(e.clientX-active.x,e.clientY-active.y)>MOVE_LIMIT){
    active.moved=true;
    cancel();
  }
}
function up(e){
  if(!active||active.id!==e.pointerId)return;
  const item=active;
  active=null;
  if(item.moved){reset(item,false);return;}
  const wait=Math.max(0,MIN_PRESS-(performance.now()-item.t));
  setTimeout(()=>reset(item,true),wait);
}
function cancelEvent(e){
  if(!active||active.id!==e.pointerId)return;
  cancel();
}

document.addEventListener('pointerdown',down,{passive:true,capture:true});
document.addEventListener('pointermove',move,{passive:true,capture:true});
document.addEventListener('pointerup',up,{passive:true,capture:true});
document.addEventListener('pointercancel',cancelEvent,{passive:true,capture:true});
document.addEventListener('scroll',cancel,{passive:true,capture:true});
window.addEventListener('blur',cancel);
})();
