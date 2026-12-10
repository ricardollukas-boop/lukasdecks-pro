(function(){
 'use strict';
 var ID='dbproV835Calc';
 function el(id){return document.getElementById(id)}
 function fmtFt(v){v=Math.max(0,Number(v)||0);/* P84.27.04: nearest 1/16 in */var six=Math.round(v*12*16),f=Math.floor(six/192),r=six-f*192,i=Math.floor(r/16),q=r%16,fr='';if(q){var d=q%2?1:q%4?2:q%8?4:8;fr=' '+(q/d)+'/'+(16/d)}return f+"'-"+i+fr+'"'}
 function n(v,d){return (Number(v)||0).toFixed(d==null?1:d)}
 function ensure(){
  var page=el('drawingPage'); if(!page)return null;
  var box=el(ID); if(box)return box;
  box=document.createElement('section');box.id=ID;box.className='dbpro-v835-calc';
  box.innerHTML='<h3>Materials and all parts</h3><p class="sub">Auto-calculated from the actual drawing outline.</p><div class="dbpro-v835-controls"><label>Decking waste<input id="dbproV835Waste" type="number" min="0" max="30" step="1" value="10">%</label><label>Board usable width<select id="dbproV835Board"><option value="5.5">5.5 in</option><option value="5.25">5.25 in</option><option value="3.5">3.5 in</option></select></label><label>Joist spacing<select id="dbproV835Spacing"><option value="16">16 in OC</option><option value="12">12 in OC</option><option value="24">24 in OC</option></select></label></div><div class="dbpro-v835-metrics"></div><div class="dbpro-v835-segments"></div><div class="dbpro-v835-note"></div>';
  var old=page.querySelector('.dbpro-parts-v833');if(old)old.style.display='none';
  var stage=page.querySelector('.smart-canvas-stage');if(stage&&stage.parentNode)stage.parentNode.insertBefore(box,stage.nextSibling);else page.appendChild(box);
  ['dbproV835Waste','dbproV835Board','dbproV835Spacing'].forEach(function(x){el(x).addEventListener('input',update,{passive:true});el(x).addEventListener('change',update,{passive:true})});
  return box;
 }
 function metric(k,v){return '<div class="dbpro-v835-metric">'+k+'<b>'+v+'</b></div>'}
 function update(){
  var box=ensure(),d; if(!box)return;
  try{d=window.DBPRO_DRAW_STATUS&&window.DBPRO_DRAW_STATUS()}catch(e){d=null}
  if(!d)return;
  var area=Math.max(0,Number(d.area)||0), perimeter=Math.max(0,Number(d.perimeter)||0);
  var waste=Math.max(0,Math.min(30,Number(el('dbproV835Waste').value)||0))/100;
  var boardWidth=Math.max(1,Number(el('dbproV835Board').value)||5.5)/12;
  var spacing=Math.max(6,Number(el('dbproV835Spacing').value)||16)/12;
  var deckArea=area*(1+waste), deckLF=boardWidth?deckArea/boardWidth:0;
  var board12=Math.ceil(deckLF/12);
  var width=Math.max(0,Number(d.width)||0),depth=Math.max(0,Number(d.depth)||0);
  var joistQty=width&&depth?Math.ceil(width/spacing)+1:0;
  var joistLF=joistQty*depth;
  box.querySelector('.dbpro-v835-metrics').innerHTML=
   metric('Actual area',area?n(area,1)+' ft²':'—')+
   metric('Perimeter / fascia',perimeter?fmtFt(perimeter):'—')+
   metric('Decking with waste',area?n(deckArea,1)+' ft²':'—')+
   metric('Decking linear',area?n(deckLF,0)+' LF':'—')+
   metric('Tábuas equivalentes de 12 ft',area?String(board12):'—')+
   metric('Joists estimados',joistQty?joistQty+' peças':'—')+
   metric('Joists lineares',joistLF?n(joistLF,0)+' LF':'—')+
   metric('Guarda-corpo máximo',perimeter?fmtFt(perimeter):'—');
  var seg=d.segments||[];
  box.querySelector('.dbpro-v835-segments').innerHTML=seg.length?seg.map(function(s){return '<div class="dbpro-v835-segment">Parte '+s.index+': '+fmtFt(s.length)+'</div>'}).join(''):'<div class="dbpro-v835-segment">Desenhe os lados para calcular.</div>';
  var note=box.querySelector('.dbpro-v835-note');
  note.textContent=d.closed?'Quantidades de joists e tábuas são estimativas de compra. Confirme direção do decking, vãos, vigas, footings, escadas e código local antes de construir.':'O contorno está aberto. Conecte a última linha à primeira para calcular a área e os materiais.';
  document.querySelectorAll('#appVersionBadge').forEach(function(b){if(/^v\d+/i.test((b.textContent||'').trim()))b.textContent='v835'});
  window.DBPRO_BUILD='v835';
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){ensure();update();setInterval(update,700)},{once:true});else{ensure();update();setInterval(update,700)}
 document.addEventListener('click',function(e){if(e.target.closest('[data-page="drawing"],[onclick*="drawing"]'))setTimeout(function(){ensure();update()},180)},true);
})();
