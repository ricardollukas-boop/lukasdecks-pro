/* DB Pro P84.27.12 - Stair calculator screen, organized for the phone.
   Order: measurements in -> summary -> drawing -> numbers to cut -> actions.
   Calls the calculator's own functions; nothing is recalculated here. */
(function(){
'use strict';
function $(id){return document.getElementById(id)}
function lang(){try{var l=String((window.__dbproLangChoice&&window.__dbproLangChoice())||localStorage.getItem('dbproLangChoice')||'en').toLowerCase();return l.indexOf('pt')===0?'pt':l.indexOf('es')===0?'es':'en'}catch(e){return 'en'}}
function T(a){return a[{en:0,pt:1,es:2}[lang()]]||a[0]}
var lastR=null;var DEC=/\s*·\s*-?[\d.,]+\s*in\s*$/;
function tidy(){
 /* one way of writing a measure: the tape fraction. Decimals stay in "Advanced details". */
 ['stFrameHeightResult','stDeckThicknessResult','stCalculatedHeightResult','stRiserHeight','stBottomRiser','stRun','stTotalRiseDisplay','stTreadDepthDisplay'].forEach(function(id){var e=$(id);if(e&&DEC.test(e.textContent))e.textContent=e.textContent.replace(DEC,'')});
 var m=$('stTreadMaterial');if(m&&lastR&&lastR.valid){ /* the drawing uses two 5 1/2 in boards per tread, so the material is counted the same way */
  var pcs=lastR.treads*2,lf=Math.round(pcs*lastR.width/12*100)/100;m.textContent=lf+' LF';
  var sp=m.parentElement.querySelector('span'),nt=sp.querySelector('.dbp27-tm-note');if(!nt){nt=document.createElement('small');nt.className='dbp27-st-note dbp27-tm-note';sp.appendChild(nt)}
  nt.textContent=pcs+' × 5 1/2″ · '+f(lastR.width)}
 var tape=$('stTapeRiser');if(tape&&tape.parentElement)tape.parentElement.style.display='none';
 var st=$('stStringers');if(st&&st.parentElement&&!st.parentElement.querySelector('.dbp27-st-note')&&Number(st.textContent)>0){var s=document.createElement('small');s.className='dbp27-st-note';st.parentElement.querySelector('span').appendChild(s)}
 var note=document.querySelector('#calculatorPage .dbp27-st-note');if(note)note.textContent=T(['12″ on center','12″ entre eixos','12″ entre ejes']);
}
function build(){
 var wrap=$('stPreviewWrap'),sum=$('stSmartSummary'),exp=$('stExpandDrawing'),rev=$('stReverse'),carp=$('stCarpenterMode');
 if(!wrap||!sum||!exp)return false;
 var card=wrap.closest('.card')||wrap.parentElement;card.classList.add('dbp27-stairs');
 if(!$('dbp27StDraw')){
  var box=document.createElement('section');box.id='dbp27StDraw';
  box.innerHTML='<div class="dbp27-st-head"><b></b><span></span></div><div class="dbp27-st-acts"></div>';
  sum.parentNode.insertBefore(box,sum.nextSibling);
  box.insertBefore(wrap,box.querySelector('.dbp27-st-acts'));
  var acts=box.querySelector('.dbp27-st-acts');[exp,rev,carp].forEach(function(b){if(b)acts.appendChild(b)});
  wrap.addEventListener('click',function(){if(!exp.disabled)exp.click()});
 }
 wrap.style.display='block';
 var calc=$('stShowCalc'),cut=$('stCutList');if(calc&&cut&&calc.parentNode!==cut.parentNode){var old=calc.parentNode;cut.parentNode.insertBefore(calc,cut.nextSibling);if(old&&!old.children.length)old.style.display='none'}
 var h=$('dbp27StDraw').querySelector('.dbp27-st-head');
 h.firstChild.textContent=T(['Stair drawing','Desenho da escada','Dibujo de la escalera']);
 h.lastChild.textContent=T(['Tap the drawing to enlarge, save or print.','Toque no desenho para ampliar, salvar ou imprimir.','Toque el dibujo para ampliar, guardar o imprimir.']);
 var valid=!exp.disabled;$('dbp27StDraw').classList.toggle('empty',!valid);
 return true;
}
/* ---- calculation and cut list as readable sheets (they were plain text alerts, partly in English) ---- */
function f(v){try{return String(window.formatImperialInches(Number(v)||0)).replace(/^0\s+(?=\d+\/)/,'')}catch(e){return v+'"'}}
function ft(inches){try{return String(window.formatFeetInchesFraction(Number(inches)||0)).replace(/'/g,'′').replace(/"/g,'″')}catch(e){return f(inches)}}
function esc(v){return String(v).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function sheet(title,sub,groups,foot){
 var old=$('dbp27StSheet');if(old)old.remove();
 var o=document.createElement('div');o.id='dbp27StSheet';
 var h='<div class="dbp27-ss-box" role="dialog" aria-modal="true"><div class="dbp27-ss-top"><div><b>'+esc(title)+'</b><span>'+esc(sub)+'</span></div><button type="button" class="dbp27-ss-x" aria-label="'+esc(T(['Close','Fechar','Cerrar']))+'">✕</button></div><div class="dbp27-ss-body">';
 groups.forEach(function(g){h+='<div class="dbp27-ss-group">'+(g.title?'<h4>'+esc(g.title)+'</h4>':'');g.rows.forEach(function(r){h+='<div class="dbp27-ss-row'+(r[2]?' key':'')+'"><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>'});h+='</div>'});
 h+='<p class="dbp27-ss-foot">'+esc(foot)+'</p></div><div class="dbp27-ss-bottom"><button type="button" class="dbp27-ss-ok">'+esc(T(['Close','Fechar','Cerrar']))+'</button></div></div>';
 o.innerHTML=h;document.body.appendChild(o);
 function close(){o.remove()}
 o.addEventListener('click',function(e){if(e.target===o||e.target.closest('.dbp27-ss-x,.dbp27-ss-ok'))close()});
}
var FOOT=['Verify local code, the landing, the attachments and every field measurement before cutting.','Confira o código de construção local, o patamar, as fixações e todas as medidas na obra antes de cortar.','Verifique el código local, el descanso, las fijaciones y todas las medidas en obra antes de cortar.'];
function need(r){if(r&&r.valid)return true;var m=T(['Enter the stair measurements first.','Preencha as medidas da escada primeiro.','Ingrese primero las medidas de la escalera.']);if(window.DBPRO_SIMPLE_NAV&&window.DBPRO_SIMPLE_NAV.toast)window.DBPRO_SIMPLE_NAV.toast(m);else if(typeof window.appAlert==='function')window.appAlert(m);return false}
function showCalc(){
 var r=window.stairTools();if(!need(r))return;
 var cut=Math.max(0,r.rise-(Number(r.treadThickness)||0)),deckTop=r.topLanding==='deck';
 sheet(T(['How it was calculated','Como foi calculado','Cómo se calculó']),T(['Step by step','Passo a passo','Paso a paso']),[
  {title:T(['1 · Total height','1 · Altura total','1 · Altura total']),rows:[[T(['Frame height you measured','Altura do frame que você mediu','Altura del frame que midió']),f(r.frameHeight)],[T(['+ deck board','+ tábua do deck','+ tabla del deck']),f(r.deckThickness)],[T(['= Finished height','= Altura acabada','= Altura terminada']),f(r.total),1]]},
  {title:T(['2 · Risers','2 · Espelhos','2 · Contrahuellas']),rows:[[f(r.total)+' ÷ '+r.risers+' '+T(['risers','espelhos','contrahuellas']),f(r.rise),1],[T(['Limit used','Limite usado','Límite usado']),f(r.maxR)+(r.mode==='auto'?' · '+T(['automatic','automático','automático']):' · '+T(['manual','manual','manual']))]]},
  {title:T(['3 · Treads and run','3 · Pisadas e avanço','3 · Huellas y recorrido']),rows:[[deckTop?T(['Treads (the deck is the top landing)','Pisadas (o deck é o patamar de cima)','Huellas (el deck es el descanso superior)']):T(['Treads','Pisadas','Huellas']),String(r.treads)],[r.treads+' × '+f(r.tread),f(r.run),1]]},
  {title:T(['4 · Stringer','4 · Longarina','4 · Zanca']),rows:[[T(['Bottom cut','Corte inferior','Corte inferior'])+': '+f(r.rise)+' − '+f(r.treadThickness),f(cut),1],[T(['Pitch','Inclinação','Inclinación']),(Number(r.angle)||0).toFixed(1)+'°'],[T(['Sloped length','Comprimento inclinado','Longitud inclinada']),ft(r.stringer*12)]]}
 ],T(FOOT));
}
function cutList(){
 var r=window.stairTools();if(!need(r))return;
 var cut=Math.max(0,r.rise-(Number(r.treadThickness)||0)),boardFt=Math.ceil((r.stringer*12+6)/24)*2,pc=T(['pcs','peças','piezas']);
 sheet(T(['Cut list','Lista de cortes','Lista de cortes']),r.risers+' '+T(['risers','espelhos','contrahuellas'])+' · '+r.treads+' '+T(['treads','pisadas','huellas'])+' · '+f(r.width)+' '+T(['wide','de largura','de ancho']),[
  {title:T(['Stringers · 2×12 treated','Longarinas · 2×12 tratada','Zancas · 2×12 tratada']),rows:[[T(['Quantity','Quantidade','Cantidad']),r.stringers+' '+pc,1],[T(['Buy boards of','Comprar peças de','Comprar piezas de']),boardFt+' ft'],[T(['Mark on the square (rise × run)','Marcar no esquadro (espelho × pisada)','Marcar en la escuadra (contrahuella × huella)']),f(r.rise)+' × '+f(r.tread),1],[T(['Bottom cut at the ground','Corte inferior, no chão','Corte inferior, en el suelo']),f(cut),1],[T(['Sloped length','Comprimento inclinado','Longitud inclinada']),ft(r.stringer*12)]]},
  {title:T(['Treads','Pisadas','Huellas']),rows:[[T(['5 1/2″ boards, two per tread','Tábuas de 5 1/2″, duas por pisada','Tablas de 5 1/2″, dos por huella']),(r.treads*2)+' '+pc,1],[T(['Length of each','Comprimento de cada','Largo de cada una']),f(r.width)],[T(['Total','Total','Total']),(Math.round(r.treads*2*r.width/12*100)/100)+' LF']]},
  {title:T(['Riser boards (optional closing)','Tábuas de espelho (fechamento opcional)','Tablas de contrahuella (cierre opcional)']),rows:[[T(['Quantity','Quantidade','Cantidad']),r.treads+' '+pc],[T(['Length of each','Comprimento de cada','Largo de cada una']),f(r.width)]]}
 ],T(FOOT));
}
function hookSheets(){if(window.showStairCalculation!==showCalc){window.showStairCalculation=showCalc;try{showStairCalculation=showCalc}catch(e){}}if(window.generateStairCutList!==cutList){window.generateStairCutList=cutList;try{generateStairCutList=cutList}catch(e){}}}
var busy=false;
function wrapTools(){
 if(typeof window.stairTools!=='function'||window.stairTools.__dbp27)return;
 var orig=window.stairTools;
 var w=function(){var r=orig.apply(this,arguments);lastR=r;if(!busy){busy=true;try{build();tidy()}catch(e){}busy=false}return r};
 w.__dbp27=true;window.stairTools=w;try{stairTools=w}catch(e){}
}
function start(){wrapTools();hookSheets();if(build()){tidy();try{window.stairTools()}catch(e){}}}
[300,1200,3000].forEach(function(t){setTimeout(start,t)});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-tool-id],#dbp27Home [data-go],#dbp27Bar [data-go]');if(t)setTimeout(start,350)},true);
})();
