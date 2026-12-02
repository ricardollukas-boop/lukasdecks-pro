(function(){
 'use strict';
 function _tl(k){var L={pt:{calc:'Cálculos e quantidades',calcTitle:'Cálculos do desenho',calcSub:'Partes, área, perímetro e materiais',back:'Voltar',foot:'DB Pro · tela limpa e cálculos no menu'},en:{calc:'Calculations and quantities',calcTitle:'Drawing calculations',calcSub:'Parts, area, perimeter and materials',back:'Back',foot:'DB Pro · clean screen with calculations in menu'},es:{calc:'Cálculos y cantidades',calcTitle:'Cálculos del dibujo',calcSub:'Partes, área, perímetro y materiales',back:'Volver',foot:'DB Pro · pantalla limpia y cálculos en menú'}};var l=(document.documentElement.lang||'en').toLowerCase();var loc=l.indexOf('es')===0?'es':l.indexOf('pt')===0?'pt':'en';return (L[loc]&&L[loc][k])||L.en[k]||k;}
 function moveCalculation(){
  var drawer=document.getElementById('dbproV824Drawer');
  if(!drawer)return;
  var panel=drawer.querySelector('.dbpro-v824-panel');
  var list=drawer.querySelector('.dbpro-v824-list,.dbpro-v824-items');
  if(!panel||!list)return;
  var item=drawer.querySelector('.dbpro-v837-calc-item');
  if(!item){
   item=document.createElement('button');item.type='button';item.className='dbpro-v837-calc-item';item.setAttribute('data-v837-calc','open');
   item.innerHTML='<span class="dbpro-v824-icon">📐</span><span>'+_tl('calc')+'</span>';
   var material=list.querySelector('[data-v824-action="materials"]');
   if(material&&material.nextSibling)list.insertBefore(item,material.nextSibling);else list.appendChild(item);
  }
  var view=drawer.querySelector('.dbpro-v837-calc-view');
  if(!view){
   view=document.createElement('section');view.className='dbpro-v837-calc-view';
   view.innerHTML='<div class="dbpro-v837-calc-head"><button type="button" class="dbpro-v837-back" data-v837-calc="back" aria-label="'+_tl('back')+'">‹</button><div><h2>'+_tl('calcTitle')+'</h2><p>'+_tl('calcSub')+'</p></div></div><div class="dbpro-v837-calc-host"></div>';
   panel.insertBefore(view,panel.querySelector('.dbpro-v824-foot')||null);
  }
  var calc=document.getElementById('dbproV835Calc');
  var host=view.querySelector('.dbpro-v837-calc-host');
  if(calc&&host&&calc.parentNode!==host)host.appendChild(calc);
  var old=document.querySelector('#drawingPage .dbpro-parts-v833');if(old)old.style.display='none';
 }
 function openCalc(){var d=document.getElementById('dbproV824Drawer');if(!d)return;moveCalculation();d.classList.add('dbpro-v837-show-calc','open');d.setAttribute('aria-hidden','false');document.body.classList.add('dbpro-v824-menu-open')}
 function back(){var d=document.getElementById('dbproV824Drawer');if(d)d.classList.remove('dbpro-v837-show-calc')}
 document.addEventListener('click',function(e){
  var o=e.target.closest('[data-v837-calc="open"]');if(o){e.preventDefault();e.stopImmediatePropagation();openCalc();return}
  var b=e.target.closest('[data-v837-calc="back"]');if(b){e.preventDefault();e.stopImmediatePropagation();back();return}
  if(e.target.closest('[data-v824-close]'))back();
 },true);
 function install(){moveCalculation();document.querySelectorAll('#appVersionBadge').forEach(function(b){if(/^v\d+/i.test((b.textContent||'').trim()))b.textContent='v837'});var meta=document.querySelector('meta[name="dbpro-build"]');if(meta)meta.content='v837';window.DBPRO_BUILD='v837';var foot=document.querySelector('#dbproV824Drawer .dbpro-v824-foot');if(foot)foot.textContent=_tl('foot');}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(install,350)},{once:true});else setTimeout(install,350);
 setInterval(moveCalculation,900);
})();
