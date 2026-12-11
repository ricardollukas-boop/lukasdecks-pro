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
 /* "Top landing" read like the new platform option: say what it is - how the stair ends at the top */
 var tl=$('stTopLanding');if(tl){var lb=tl.parentElement&&tl.parentElement.querySelector('label');var want=T(['Top of the stair','Topo da escada','Parte superior de la escalera']);if(lb&&lb.textContent!==want)lb.textContent=want;
  var names={deck:T(['Ends at the deck floor','Termina no piso do deck','Termina en el piso del deck']),independent:T(['Has its own top tread','Tem um degrau próprio no topo','Tiene su propio peldaño arriba'])};
  [].forEach.call(tl.options,function(o){if(names[o.value]&&o.textContent!==names[o.value])o.textContent=names[o.value]})}
 var tf=$('stTreadFinishThickness');if(tf){var u=T(['in','pol.','pulg.']),tn={'1':'1 '+u,'1.5':'1 1/2 '+u,custom:T(['Custom','Personalizada','Personalizada'])};[].forEach.call(tf.options,function(o){if(tn[o.value]&&o.textContent!==tn[o.value])o.textContent=tn[o.value]})}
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
 var LL=landCalc(r);if(LL&&!LL.tooShort){landCutList(LL);return}
 var cut=Math.max(0,r.rise-(Number(r.treadThickness)||0)),boardFt=Math.ceil((r.stringer*12+6)/24)*2,pc=T(['pcs','peças','piezas']);
 sheet(T(['Cut list','Lista de cortes','Lista de cortes']),r.risers+' '+T(['risers','espelhos','contrahuellas'])+' · '+r.treads+' '+T(['treads','pisadas','huellas'])+' · '+f(r.width)+' '+T(['wide','de largura','de ancho']),[
  {title:T(['Stringers · 2×12 treated','Longarinas · 2×12 tratada','Zancas · 2×12 tratada']),rows:[[T(['Quantity','Quantidade','Cantidad']),r.stringers+' '+pc,1],[T(['Buy boards of','Comprar peças de','Comprar piezas de']),boardFt+' ft'],[T(['Mark on the square (rise × run)','Marcar no esquadro (espelho × pisada)','Marcar en la escuadra (contrahuella × huella)']),f(r.rise)+' × '+f(r.tread),1],[T(['Bottom cut at the ground','Corte inferior, no chão','Corte inferior, en el suelo']),f(cut),1],[T(['Sloped length','Comprimento inclinado','Longitud inclinada']),ft(r.stringer*12)]]},
  {title:T(['Treads','Pisadas','Huellas']),rows:[[T(['5 1/2″ boards, two per tread','Tábuas de 5 1/2″, duas por pisada','Tablas de 5 1/2″, dos por huella']),(r.treads*2)+' '+pc,1],[T(['Length of each','Comprimento de cada','Largo de cada una']),f(r.width)],[T(['Total','Total','Total']),(Math.round(r.treads*2*r.width/12*100)/100)+' LF']]},
  {title:T(['Riser boards (optional closing)','Tábuas de espelho (fechamento opcional)','Tablas de contrahuella (cierre opcional)']),rows:[[T(['Quantity','Quantidade','Cantidad']),r.treads+' '+pc],[T(['Length of each','Comprimento de cada','Largo de cada una']),f(r.width)]]}
 ],T(FOOT));
}
function hookSheets(){if(window.showStairCalculation!==showCalc){window.showStairCalculation=showCalc;try{showStairCalculation=showCalc}catch(e){}}if(window.generateStairCutList!==cutList){window.generateStairCutList=cutList;try{generateStairCutList=cutList}catch(e){}}}
/* ---------- P84.27.18 Stair with one landing (platform) ----------
   Every riser keeps the same height. The landing sits a whole number of risers above the
   ground, so the stair becomes two ordinary flights: ground -> landing and landing -> deck.
   Each flight is drawn by the same drawing engine as the straight stair. */
var LKEY='dbp27StairLandingV1';
function landState(){var d={on:false,k:0,dir:'left',len:0};try{var v=JSON.parse(localStorage.getItem(LKEY)||'null');if(v){d.on=!!v.on;d.k=Number(v.k)||0;d.dir=v.dir||'left';d.len=Number(v.len)||0}}catch(e){}return d}
function landSave(st){try{localStorage.setItem(LKEY,JSON.stringify(st))}catch(e){}}
function landCalc(r){
 var st=landState();if(!st.on||!r||!r.valid)return null;
 var N=Math.round(r.risers),rise=r.rise,tread=r.tread,w=r.width||48;
 if(N<4)return {tooShort:true,N:N};
 var k=Math.round(st.k)||Math.round(N/2);k=Math.max(2,Math.min(N-2,k));
 var len=st.len>0?st.len:Math.max(36,w),dir=st.dir;
 function flight(n){var run=(n-1)*tread,h=n*rise,slope=Math.sqrt(h*h+run*run);return {risers:n,treads:n-1,height:h,run:run,slope:slope,boardFt:Math.ceil((slope+6)/24)*2,cut:Math.max(0,rise-(Number(r.treadThickness)||0))}}
 var lo=flight(k),up=flight(N-k);
 var landW=dir==='uturn'?2*w:w, landL=dir==='straight'?len:Math.max(len,w);
 /* footprint measured from the deck edge: out = away from the deck, side = along the deck */
 var out,side;
 if(dir==='straight'){out=up.run+landL+lo.run;side=w}
 else if(dir==='uturn'){out=up.run+landL;side=2*w}
 else if(dir==='both'){out=up.run+landL;side=w+2*lo.run}
 else{out=up.run+landL;side=w+lo.run}
 return {N:N,k:k,rise:rise,tread:tread,w:w,dir:dir,len:len,lo:lo,up:up,landW:landW,landL:landL,landH:lo.height,landFrame:lo.height-(Number(r.deckThickness)||0),loCount:dir==='both'?2:1,out:out,side:side,stringers:r.stringers,deckT:Number(r.deckThickness)||0,treadT:Number(r.treadThickness)||0};
}
var DIRS=[['left',['Turns left','Vira à esquerda','Gira a la izquierda']],['right',['Turns right','Vira à direita','Gira a la derecha']],['both',['Both sides','Para os dois lados','Para los dos lados']],['straight',['Straight ahead','Reto, para frente','Recto, hacia adelante']],['uturn',['U-turn','Volta (U)','Vuelta (U)']]];
function landUI(){
 var card=document.querySelector('#calculatorPage .dbp27-stairs');if(!card)return;
 var box=$('dbp27Land');
 if(!box){
  var anchor=$('stTopLanding');anchor=anchor&&anchor.closest('.fields');if(!anchor)return;
  box=document.createElement('section');box.id='dbp27Land';anchor.parentNode.insertBefore(box,anchor.nextSibling);
  box.addEventListener('click',function(e){
   var b=e.target.closest('[data-l]');if(!b)return;var st=landState(),a=b.getAttribute('data-l'),v=b.getAttribute('data-v');
   var L=landCalc(lastR)||{};
   if(a==='on')st.on=v==='1';
   else if(a==='dir')st.dir=v;
   else if(a==='k'){var cur=L.k||st.k||2;st.k=cur+(v==='+'?1:-1)}
   else if(a==='up'){var cu=L.k||st.k||2;st.k=cu+(v==='+'?-1:1)} /* one more step above the landing is one less below it */
   landSave(st);try{window.stairTools()}catch(_){}});
  box.addEventListener('change',function(e){
   if(e.target.id==='dbp27LandH'){var s2=landState(),hv=0;try{hv=typeof window.parseMeasure==='function'?Number(window.parseMeasure(e.target.value)):parseFloat(e.target.value)}catch(_){hv=parseFloat(e.target.value)}if(hv>0&&lastR&&lastR.rise>0){s2.k=Math.round(hv/lastR.rise);landSave(s2);e.target.value='';e.target.blur();try{window.stairTools()}catch(_){}}return}
   if(e.target.id==='dbp27LandLen'){var st=landState(),val=0;try{val=typeof window.parseMeasure==='function'?Number(window.parseMeasure(e.target.value)):parseFloat(e.target.value)}catch(_){val=parseFloat(e.target.value)}st.len=val>0?val:0;landSave(st);try{window.stairTools()}catch(_){}}});
 }
 var st=landState(),L=landCalc(lastR),h='';
 h+='<h3>'+esc(T(['Landing (platform)','Patamar (plataforma)','Descanso (plataforma)']))+'</h3><p class="l-sub">'+esc(T(['For stairs that stop on a platform and continue, straight or turning.','Para escada que para numa plataforma e continua, reta ou fazendo curva.','Para escalera que se detiene en una plataforma y continúa, recta o girando.']))+'</p>';
 h+='<div class="l-seg"><button type="button" data-l="on" data-v="0" class="'+(st.on?'':'on')+'">'+esc(T(['No landing','Sem patamar','Sin descanso']))+'</button><button type="button" data-l="on" data-v="1" class="'+(st.on?'on':'')+'">'+esc(T(['With landing','Com patamar','Con descanso']))+'</button></div>';
 if(st.on){
  if(!lastR||!lastR.valid)h+='<p class="l-note">'+esc(T(['Enter the height above first.','Preencha a altura acima primeiro.','Ingrese primero la altura arriba.']))+'</p>';
  else if(L&&L.tooShort)h+='<p class="l-note warn">'+esc(T(['This stair has only '+L.N+' risers. A landing needs at least 4.','Esta escada tem só '+L.N+' espelhos. Para ter patamar precisa de pelo menos 4.','Esta escalera tiene solo '+L.N+' contrahuellas. Un descanso necesita al menos 4.']))+'</p>';
  else if(L){
   var up=L.N-L.k,stp=function(act,val,minus,plus){return '<div class="l-step"><button type="button" data-l="'+act+'" data-v="-"'+(minus?' disabled':'')+' aria-label="-">−</button><b>'+val+'</b><button type="button" data-l="'+act+'" data-v="+"'+(plus?' disabled':'')+' aria-label="+">+</button></div>'};
   h+='<p class="l-total">'+esc(T(['This stair has ','Esta escada tem ','Esta escalera tiene ']))+'<strong>'+L.N+' '+esc(T(['steps','degraus','peldaños']))+'</strong>'+esc(T([' of ',' de ',' de ']))+'<strong>'+esc(f(L.rise))+'</strong>. '+esc(T(['Choose how to split them.','Escolha como dividir.','Elija cómo dividirlos.']))+'</p>';
   h+='<label>'+esc(T(['Steps from the deck down to the landing','Degraus do deck até o patamar','Peldaños del deck al descanso']))+'</label>'+stp('up',up,up<=2,up>=L.N-2);
   h+='<label>'+esc(T(['Steps from the landing down to the ground','Degraus do patamar até o chão','Peldaños del descanso al suelo']))+'</label>'+stp('k',L.k,L.k<=2,L.k>=L.N-2);
   h+='<p class="l-res">'+esc(T(['Landing at ','Patamar a ','Descanso a ']))+'<strong>'+esc(f(L.landH))+'</strong>'+esc(T([' from the ground',' do chão',' del suelo']))+'</p>';
   h+='<label for="dbp27LandH">'+esc(T(['Or type the landing height you want, more or less (in)','Ou digite a altura do patamar que você quer, mais ou menos (pol.)','O escriba la altura del descanso que quiere, más o menos (pulg.)']))+'</label><input id="dbp27LandH" type="text" inputmode="text" placeholder="'+esc(T(['Ex: 48','Ex: 48','Ej: 48']))+'" value=""><p class="l-hint">'+esc(T(['The app moves the landing to the closest step.','O app leva o patamar para o degrau mais próximo.','La app lleva el descanso al peldaño más cercano.']))+'</p>';
   h+='<label>'+esc(T(['Which way it goes after the landing (going down)','Para que lado segue depois do patamar (descendo)','Hacia dónde sigue después del descanso (bajando)']))+'</label><div class="l-dirs">'+DIRS.map(function(d){return '<button type="button" data-l="dir" data-v="'+d[0]+'" class="'+(L.dir===d[0]?'on':'')+'">'+esc(T(d[1]))+'</button>'}).join('')+'</div>';
   h+='<label for="dbp27LandLen">'+esc(T(['Landing length (in)','Comprimento do patamar (pol.)','Largo del descanso (pulg.)']))+'</label><input id="dbp27LandLen" type="text" inputmode="text" value="'+esc(String(Math.round(L.len*16)/16))+'"><p class="l-hint">'+esc(T(['Usually at least the stair width.','Normalmente, no mínimo a largura da escada.','Normalmente, al menos el ancho de la escalera.']))+'</p>';
  }
 }
 if(box.__html!==h){var keep=document.activeElement&&(document.activeElement.id==='dbp27LandLen'||document.activeElement.id==='dbp27LandH');if(!keep){box.innerHTML=h;box.__html=h}}
 landOut(L);
}
function planSvg(L){
 /* top view: deck edge on top, stair going away from it */
 var w=L.w,up=L.up.run,lo=L.lo.run,lw=L.landW,ll=L.landL,dir=L.dir,rects=[],minX,maxX,maxY;
 var ux=0;if(dir==='uturn')ux=0; /* upper flight occupies x 0..w */
 var U={x:0,y:0,w:w,h:up},P,Lo;
 if(dir==='straight'){P={x:0,y:up,w:w,h:ll};Lo={x:0,y:up+ll,w:w,h:lo,ax:'v',sign:1}}
 else if(dir==='uturn'){P={x:0,y:up,w:2*w,h:ll};Lo={x:w,y:up-lo,w:w,h:lo,ax:'v',sign:-1}}
 else if(dir==='left'||dir==='both'){P={x:0,y:up,w:w,h:ll};Lo={x:w,y:up,w:lo,h:ll,ax:'h',sign:1}} /* going down, facing away from the deck, left is +x in this view */
 else{P={x:0,y:up,w:w,h:ll};Lo={x:-lo,y:up,w:lo,h:ll,ax:'h',sign:-1}}
 var Lo2=dir==='both'?{x:-lo,y:up,w:lo,h:ll,ax:'h',sign:-1}:null;
 minX=Math.min(U.x,P.x,Lo.x,Lo2?Lo2.x:0);maxX=Math.max(U.x+U.w,P.x+P.w,Lo.x+Lo.w);var minY=Math.min(0,Lo.y);maxY=Math.max(P.y+P.h,Lo.y+Lo.h);
 var W=1000,pad=120,sc=Math.min((W-2*pad)/(maxX-minX),560/(maxY-minY+18)),ox=(W-(maxX-minX)*sc)/2-minX*sc,oy=210-minY*sc;
 var H=Math.round((maxY-minY)*sc+210+110),o=[];
 function X(v){return ox+v*sc}function Y(v){return oy+v*sc}
 function txt(x,y,t,size,wgt,anchor,col){o.push('<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" font-family="Inter,system-ui,sans-serif" font-size="'+size+'" font-weight="'+wgt+'" text-anchor="'+(anchor||'middle')+'" fill="'+(col||'#0F1B2D')+'">'+esc(t)+'</text>')}
 function rect(R,fill){o.push('<rect x="'+X(R.x).toFixed(1)+'" y="'+Y(R.y).toFixed(1)+'" width="'+(R.w*sc).toFixed(1)+'" height="'+(R.h*sc).toFixed(1)+'" fill="'+fill+'" stroke="#6B4A1F" stroke-width="2.5"/>')}
 /* deck */
 var dL=X(minX)-70,dR=X(maxX)+70;o.push('<rect x="'+dL.toFixed(1)+'" y="'+(Y(0)-70).toFixed(1)+'" width="'+(dR-dL).toFixed(1)+'" height="70" fill="#9A5A28" stroke="#4A2A12" stroke-width="2.5"/>');txt((dL+dR)/2,Y(0)-26,T(['DECK','DECK','DECK']),30,800,'middle','#fff');
 rect(U,'#EBD3A6');rect(P,'#D9C2A0');rect(Lo,'#EBD3A6');if(Lo2)rect(Lo2,'#EBD3A6');
 /* tread lines */
 var i;for(i=1;i<=L.up.treads;i++){var yy=Y(i*L.tread);o.push('<line x1="'+X(0).toFixed(1)+'" y1="'+yy.toFixed(1)+'" x2="'+X(w).toFixed(1)+'" y2="'+yy.toFixed(1)+'" stroke="#6B4A1F" stroke-width="1.5"/>')}
 for(i=1;i<=L.lo.treads;i++){if(Lo.ax==='v'){var y2=Lo.sign>0?Y(Lo.y+i*L.tread):Y(Lo.y+Lo.h-i*L.tread);o.push('<line x1="'+X(Lo.x).toFixed(1)+'" y1="'+y2.toFixed(1)+'" x2="'+X(Lo.x+Lo.w).toFixed(1)+'" y2="'+y2.toFixed(1)+'" stroke="#6B4A1F" stroke-width="1.5"/>')}else{var x2=Lo.sign>0?X(Lo.x+i*L.tread):X(Lo.x+Lo.w-i*L.tread);o.push('<line x1="'+x2.toFixed(1)+'" y1="'+Y(Lo.y).toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+Y(Lo.y+Lo.h).toFixed(1)+'" stroke="#6B4A1F" stroke-width="1.5"/>')}}
 if(Lo2){for(i=1;i<=L.lo.treads;i++){var x3=X(Lo2.x+Lo2.w-i*L.tread);o.push('<line x1="'+x3.toFixed(1)+'" y1="'+Y(Lo2.y).toFixed(1)+'" x2="'+x3.toFixed(1)+'" y2="'+Y(Lo2.y+Lo2.h).toFixed(1)+'" stroke="#6B4A1F" stroke-width="1.5"/>')}}
 /* arrows: direction going down */
 function arrow(x1,y1,x2,y2){var a=Math.atan2(y2-y1,x2-x1),s=16;o.push('<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" stroke="#E07800" stroke-width="5" stroke-linecap="round"/><polygon points="'+x2.toFixed(1)+','+y2.toFixed(1)+' '+(x2-s*Math.cos(a-.5)).toFixed(1)+','+(y2-s*Math.sin(a-.5)).toFixed(1)+' '+(x2-s*Math.cos(a+.5)).toFixed(1)+','+(y2-s*Math.sin(a+.5)).toFixed(1)+'" fill="#E07800"/>')}
 arrow(X(w/2),Y(up*.15),X(w/2),Y(up*.85));
 if(Lo.ax==='v'){if(Lo.sign>0)arrow(X(Lo.x+w/2),Y(Lo.y+lo*.15),X(Lo.x+w/2),Y(Lo.y+lo*.85));else arrow(X(Lo.x+w/2),Y(Lo.y+lo*.85),X(Lo.x+w/2),Y(Lo.y+lo*.15))}
 else{if(Lo.sign>0)arrow(X(Lo.x+lo*.15),Y(Lo.y+Lo.h/2),X(Lo.x+lo*.85),Y(Lo.y+Lo.h/2));else arrow(X(Lo.x+lo*.85),Y(Lo.y+Lo.h/2),X(Lo.x+lo*.15),Y(Lo.y+Lo.h/2))}
 if(Lo2)arrow(X(Lo2.x+lo*.85),Y(Lo2.y+Lo2.h/2),X(Lo2.x+lo*.15),Y(Lo2.y+Lo2.h/2));
 /* numbered parts */
 function badge(n,x,y){o.push('<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="24" fill="#16243A"/>');txt(x,y+10,n,28,800,'middle','#fff')}
 badge(1,X(U.x+U.w/2)+ (U.w*sc>120?40:0),Y(U.y+U.h/2));badge(2,X(P.x+P.w/2),Y(P.y+P.h/2));if(Lo2)badge(3,X(Lo2.x+Lo2.w/2),Y(Lo2.y+Lo2.h/2)+(Lo2.h*sc>100?34:0));badge(3,X(Lo.x+Lo.w/2)+(Lo.ax==='v'&&Lo.w*sc>120?40:0),Y(Lo.y+Lo.h/2)+(Lo.ax==='h'?-0:0)+(Lo.ax==='h'&&Lo.h*sc>100?34:0));
 /* overall size */
 var by=Y(maxY)+46;o.push('<line x1="'+X(minX).toFixed(1)+'" y1="'+by+'" x2="'+X(maxX).toFixed(1)+'" y2="'+by+'" stroke="#0F1B2D" stroke-width="3"/>');txt((X(minX)+X(maxX))/2,by+40,f(maxX-minX),34,800);
 var bx=X(maxX)+44;o.push('<line x1="'+bx.toFixed(1)+'" y1="'+Y(0).toFixed(1)+'" x2="'+bx.toFixed(1)+'" y2="'+Y(maxY).toFixed(1)+'" stroke="#0F1B2D" stroke-width="3"/>');
 o.push('<text x="'+(bx+16).toFixed(1)+'" y="'+((Y(0)+Y(maxY))/2).toFixed(1)+'" font-family="Inter,system-ui,sans-serif" font-size="34" font-weight="800" fill="#0F1B2D" transform="rotate(90 '+(bx+16).toFixed(1)+' '+((Y(0)+Y(maxY))/2).toFixed(1)+')" text-anchor="middle">'+esc(f(maxY))+'</text>');
 txt(40,56,T(['TOP VIEW','VISTA DE CIMA','VISTA SUPERIOR']),34,800,'start');txt(40,92,T(['The arrows show the way down.','As setas mostram o sentido de descida.','Las flechas muestran el sentido de bajada.']),24,500,'start','#475569');
 return '<svg viewBox="0 0 '+W+' '+H+'" width="100%" style="display:block;width:100%;height:auto;background:#fff" role="img" aria-label="'+esc(T(['Top view of the stair with landing','Vista de cima da escada com patamar','Vista superior de la escalera con descanso']))+'">'+o.join('')+'</svg>';
}
function landOut(L){
 var card=document.querySelector('#calculatorPage .dbp27-stairs');if(!card)return;
 var on=!!(L&&!L.tooShort);card.classList.toggle('dbp27-land-on',on);
 var out=$('dbp27LandOut');
 function hideOld(flag){ /* the rows and headings of the single straight flight give way to the landing results; action buttons stay */
  if(!out)return;var n=out.nextElementSibling;
  while(n){if(n.id!=='dbp27StCode'&&!n.querySelector('button')&&n.tagName!=='BUTTON')n.classList.toggle('dbp27-land-hide',flag);n=n.nextElementSibling}}
 if(!on){if(out){out.style.display='none';hideOld(false)}return}
 if(!out){out=document.createElement('section');out.id='dbp27LandOut';var a=$('dbp27StDraw')||$('stSmartSummary');a.parentNode.insertBefore(out,a.nextSibling)}
 out.style.display='block';hideOld(true);
 var sig=JSON.stringify([L.loCount,L.N,L.k,L.rise,L.tread,L.w,L.dir,L.len,L.deckT,L.treadT,L.stringers,lang()]);
 if(out.__sig===sig)return;out.__sig=sig;
 function tile(a,b){return '<div><span>'+esc(a)+'</span><b>'+esc(b)+'</b></div>'}
 function row(a,b,key){return '<div class="lo-row'+(key?' key':'')+'"><span>'+esc(a)+'</span><b>'+esc(b)+'</b></div>'}
 function big(n,a,b,c){return '<div class="lo-line"><i>'+n+'</i><div><span>'+esc(a)+'</span><b>'+esc(b)+'</b>'+(c?'<small>'+esc(c)+'</small>':'')+'</div></div>'}
 var stepW=T(['steps','degraus','peldaños']),tw2=function(n){return n+' '+T(['treads','pisadas','huellas'])+' + '};
 var h='<div class="lo-sum"><div class="lo-title">'+esc(T(['Your stair, from the deck down','Sua escada, do deck para baixo','Su escalera, del deck hacia abajo']))+'</div>'+
  big(1,T(['From the deck to the landing','Do deck até o patamar','Del deck al descanso']),L.up.risers+' '+stepW,tw2(L.up.treads)+T(['the landing','o patamar','el descanso']))+
  big(2,T(['Landing height','Altura do patamar','Altura del descanso']),f(L.landH),T(['Top of its frame: ','Topo do frame: ','Parte superior del frame: '])+f(L.landFrame)+' · '+T(['size ','tamanho ','tamaño '])+f(L.landW)+' × '+f(L.landL))+
  big(3,T(['From the landing to the ground','Do patamar até o chão','Del descanso al suelo']),L.lo.risers+' '+stepW,tw2(L.lo.treads)+T(['the ground','o chão','el suelo'])+(L.loCount>1?' · '+T(['on each side','de cada lado','a cada lado']):''))+
  '<div class="lo-each">'+esc(T(['Every step: ','Cada degrau: ','Cada peldaño: ']))+'<b>'+esc(f(L.rise))+'</b>'+esc(T([' high × ',' de altura × ',' de alto × ']))+'<b>'+esc(f(L.tread))+'</b>'+esc(T([' deep',' de pisada',' de huella']))+'<br>'+esc(T(['Space used: ','Espaço ocupado: ','Espacio ocupado: ']))+'<b>'+esc(ft(L.side)+' × '+ft(L.out))+'</b></div></div>';
 h+='<div class="lo-card"><div id="dbp27LandPlan">'+planSvg(L)+'</div><div class="lo-legend"><div><i>1</i>'+esc(T(['Upper flight: landing to deck','Lance de cima: do patamar ao deck','Tramo superior: del descanso al deck']))+'</div><div><i>2</i>'+esc(T(['Landing','Patamar','Descanso']))+'</div><div><i>3</i>'+esc(T(['Lower flight: ground to landing','Lance de baixo: do chão ao patamar','Tramo inferior: del suelo al descanso']))+'</div></div></div>';
 function flightCard(title,F,times){times=times||1;return '<div class="lo-card"><h4>'+esc(title)+'</h4>'+row(T(['Risers','Espelhos','Contrahuellas']),String(F.risers))+row(T(['Treads','Pisadas','Huellas']),String(F.treads))+row(T(['Height of this flight','Altura deste lance','Altura de este tramo']),f(F.height))+row(T(['Run of this flight','Avanço deste lance','Recorrido de este tramo']),f(F.run))+row(T(['Mark on the square (rise × run)','Marcar no esquadro (espelho × pisada)','Marcar en la escuadra']),f(L.rise)+' × '+f(L.tread),1)+row(T(['Stringer bottom cut','Corte inferior da longarina','Corte inferior de la zanca']),f(F.cut),1)+row(T(['Stringers','Longarinas','Zancas']),(L.stringers*times)+' × 2×12 · '+F.boardFt+' ft')+(times>1?row(T(['Build','Fazer','Hacer']),T(['2 equal flights, one to each side','2 lances iguais, um para cada lado','2 tramos iguales, uno a cada lado']),1):'')+'</div>'}
 h+='<div class="lo-card"><h4>'+esc(T(['2 · Landing','2 · Patamar','2 · Descanso']))+'</h4>'+row(T(['Finished height (top of the boards)','Altura acabada (em cima das tábuas)','Altura terminada (sobre las tablas)']),f(L.landH),1)+row(T(['Top of the landing frame','Topo do frame do patamar','Parte superior del frame del descanso']),f(L.landFrame),1)+row(T(['Size','Tamanho','Tamaño']),f(L.landW)+' × '+f(L.landL))+row(T(['Decking area','Área de piso','Área de piso']),(Math.round(L.landW*L.landL/144*10)/10)+' sq ft')+'</div>';
 h+=flightCard(T(['1 · Upper flight','1 · Lance de cima','1 · Tramo superior']),L.up)+'<div class="lo-draw" id="dbp27LandUp"></div>';
 h+=flightCard(L.loCount>1?T(['3 · Lower flights (2)','3 · Lances de baixo (2)','3 · Tramos inferiores (2)']):T(['3 · Lower flight','3 · Lance de baixo','3 · Tramo inferior']),L.lo,L.loCount)+'<div class="lo-draw" id="dbp27LandLo"></div>';
 h+='<p class="lo-note">'+esc(T(['All risers have the same height, as the code requires. The upper stringers rest on the finished landing. Size the landing posts, beams and footings for your site.','Todos os espelhos têm a mesma altura, como o código exige. As longarinas de cima apoiam sobre o piso pronto do patamar. Dimensione postes, vigas e sapatas do patamar conforme a obra.','Todas las contrahuellas tienen la misma altura, como exige el código. Las zancas superiores se apoyan sobre el piso terminado del descanso. Dimensione postes, vigas y zapatas del descanso según la obra.']))+'</p>';
 out.innerHTML=h;
 var R=window.DBProStairRenderers&&window.DBProStairRenderers.official;
 if(R&&lastR){
  var base={deckThickness:L.deckT,treadThickness:L.treadT,tread:L.tread,width:L.w,stringers:L.stringers,topLanding:'deck',nosing:lastR.nosing,valid:true};
  try{R.render(Object.assign({},base,{total:L.up.height,frameHeight:L.up.height-L.deckT,risers:L.up.risers}),{host:$('dbp27LandUp'),uid:'U',title:T(['UPPER FLIGHT — LANDING TO DECK','LANCE DE CIMA — DO PATAMAR AO DECK','TRAMO SUPERIOR — DEL DESCANSO AL DECK']),bottomLabel:T(['Landing (finished)','Patamar (piso pronto)','Descanso (terminado)'])})}catch(e){}
  try{R.render(Object.assign({},base,{total:L.lo.height,frameHeight:L.lo.height-L.deckT,risers:L.lo.risers}),{host:$('dbp27LandLo'),uid:'L',title:T(['LOWER FLIGHT — GROUND TO LANDING','LANCE DE BAIXO — DO CHÃO AO PATAMAR','TRAMO INFERIOR — DEL SUELO AL DESCANSO']),topLabel:T(['Landing board','Tábua do patamar','Tabla del descanso']),bottomLabel:T(['Ground / finished grade','Chão / piso acabado','Suelo / piso terminado'])})}catch(e){}
 }
}
function landCutList(L){
 var pc=T(['pcs','peças','piezas']);
 function grp(title,F,times){times=times||1;return {title:title,rows:[[T(['Stringers 2×12','Longarinas 2×12','Zancas 2×12']),(L.stringers*times)+' '+pc+' · '+F.boardFt+' ft',1],[T(['Mark on the square (rise × run)','Marcar no esquadro (espelho × pisada)','Marcar en la escuadra']),f(L.rise)+' × '+f(L.tread),1],[T(['Bottom cut','Corte inferior','Corte inferior']),f(F.cut),1],[T(['Sloped length','Comprimento inclinado','Longitud inclinada']),ft(F.slope)],[T(['Tread boards 5 1/2″','Tábuas de pisada 5 1/2″','Tablas de huella 5 1/2″']),(F.treads*2*times)+' '+pc+' × '+f(L.w)],[T(['Riser boards (optional)','Tábuas de espelho (opcional)','Tablas de contrahuella (opcional)']),(F.treads*times)+' '+pc+' × '+f(L.w)]]}}
 sheet(T(['Cut list','Lista de cortes','Lista de cortes']),L.N+' '+T(['risers','espelhos','contrahuellas'])+' · '+T(['with landing','com patamar','con descanso']),[
  grp(T(['Upper flight · landing to deck','Lance de cima · do patamar ao deck','Tramo superior · del descanso al deck']),L.up),
  {title:T(['Landing','Patamar','Descanso']),rows:[[T(['Top of the frame','Topo do frame','Parte superior del frame']),f(L.landFrame),1],[T(['Size','Tamanho','Tamaño']),f(L.landW)+' × '+f(L.landL)],[T(['Decking area','Área de piso','Área de piso']),(Math.round(L.landW*L.landL/144*10)/10)+' sq ft']]},
  grp(L.loCount>1?T(['Lower flights (2) · ground to landing','Lances de baixo (2) · do chão ao patamar','Tramos inferiores (2) · del suelo al descanso']):T(['Lower flight · ground to landing','Lance de baixo · do chão ao patamar','Tramo inferior · del suelo al descanso']),L.lo,L.loCount)
 ],T(FOOT));
}
/* P84.27.27: code check panel (IRC R311.7 / R312, the residential code most US towns adopt) */
function codeCheck(){
 var r=lastR,sum=$('stSmartSummary');if(!sum)return;
 var box=$('dbp27StCode');
 if(!r||!r.valid){if(box)box.style.display='none';return}
 if(!box){box=document.createElement('section');box.id='dbp27StCode';var dr=$('dbp27StDraw');(dr||sum).parentNode.insertBefore(box,(dr||sum).nextSibling)}
 box.style.display='';
 var L=null;try{L=landCalc(r)}catch(e){}
 if(L&&(L.tooShort||!L.up||!L.lo))L=null;box.classList.remove('dbp27-land-hide');
 var rise=Number(r.rise)||0,tread=Number(r.tread)||0,width=Number(r.width)||0,total=Number(r.total)||0,rows=[],bad=0,warn=0;
 function row(st,title,detail){if(st==='bad')bad++;if(st==='warn')warn++;rows.push('<div class="cc-row '+st+'"><i>'+(st==='ok'?'✓':st==='bad'?'✕':'!')+'</i><div><b>'+title+'</b><small>'+detail+'</small></div></div>')}
 row(rise<=7.75+1e-6?'ok':'bad',T(['Step height: ','Altura do degrau: ','Altura del escalón: '])+f(rise),rise<=7.75+1e-6?T(['Within the limit of 7 3/4″.','Dentro do limite de 7 3/4″.','Dentro del límite de 7 3/4″.']):T(['Above the limit of 7 3/4″. Add one more step.','Acima do limite de 7 3/4″. Coloque um degrau a mais.','Por encima del límite de 7 3/4″. Agrega un escalón más.']));
 row(tread>=10-1e-6?'ok':'bad',T(['Tread depth: ','Profundidade do piso: ','Profundidad de la huella: '])+f(tread),tread>=10-1e-6?T(['At least 10″, as required.','Pelo menos 10″, como exigido.','Al menos 10″, como se exige.']):T(['Below the minimum of 10″.','Abaixo do mínimo de 10″.','Por debajo del mínimo de 10″.']));
 row(width>=36-1e-6?'ok':'bad',T(['Stair width: ','Largura da escada: ','Ancho de la escalera: '])+f(width),width>=36-1e-6?T(['At least 36″, as required.','Pelo menos 36″, como exigido.','Al menos 36″, como se exige.']):T(['Below the minimum of 36″.','Abaixo do mínimo de 36″.','Por debajo del mínimo de 36″.']));
 var maxFlight=L?Math.max(L.up.height,L.lo.height):total;
 row(maxFlight<=151+1e-6?'ok':'bad',T(['Height without a landing: ','Altura sem patamar: ','Altura sin descanso: '])+f(maxFlight),maxFlight<=151+1e-6?T(['A flight can rise up to 12′ 7″ before it needs a landing.','Um lance pode subir até 12′ 7″ antes de precisar de patamar.','Un tramo puede subir hasta 12′ 7″ antes de necesitar descanso.']):T(['Above 12′ 7″: this stair needs a landing. Turn on "With landing" above.','Acima de 12′ 7″: esta escada precisa de patamar. Ligue "Com patamar" acima.','Por encima de 12′ 7″: esta escalera necesita descanso. Activa "Con descanso" arriba.']));
 var throat=11.25-(rise*tread)/Math.sqrt(rise*rise+tread*tread);
 row(throat>=3.5?'ok':'warn',T(['Wood left in the 2×12 stringer: ','Madeira que sobra na longarina 2×12: ','Madera que queda en la zanca 2×12: '])+f(throat),throat>=3.5?T(['At least 3 1/2″ after the cuts.','Pelo menos 3 1/2″ depois dos cortes.','Al menos 3 1/2″ después de los cortes.']):T(['Less than 3 1/2″ after the cuts: the stringer gets weak. Use a shallower tread or a lower step.','Menos de 3 1/2″ depois dos cortes: a longarina fica fraca. Use um piso menor ou um degrau mais baixo.','Menos de 3 1/2″ después de los cortes: la zanca queda débil. Usa una huella menor o un escalón más bajo.']));
 var comfort=rise+tread;
 row(comfort>=17&&comfort<=18.5?'ok':'warn',T(['Comfort: step + tread = ','Conforto: degrau + piso = ','Comodidad: escalón + huella = '])+f(comfort),comfort>=17&&comfort<=18.5?T(['Between 17″ and 18″ feels natural to walk.','Entre 17″ e 18″ é confortável de subir.','Entre 17″ y 18″ es cómodo de subir.']):T(['Outside 17″ to 18″: it works, but it feels steep or stretched.','Fora de 17″ a 18″: funciona, mas fica íngreme ou esticada.','Fuera de 17″ a 18″: funciona, pero se siente empinada o estirada.']));
 if(Number(r.risers)>=4)row('info',T(['Handrail needed','Precisa de corrimão','Necesita pasamanos']),T(['Stairs with 4 or more steps need a handrail 34″ to 38″ high.','Escada com 4 degraus ou mais precisa de corrimão entre 34″ e 38″ de altura.','Una escalera con 4 escalones o más necesita pasamanos de 34″ a 38″ de altura.']));
 if(total>30)row('info',T(['Guard needed on the open sides','Precisa de guarda-corpo nos lados abertos','Necesita baranda en los lados abiertos']),T(['The stair rises more than 30″ above the ground.','A escada sobe mais de 30″ acima do chão.','La escalera sube más de 30″ sobre el suelo.']));
 var head=bad?T(['Needs attention before building','Precisa de atenção antes de construir','Necesita atención antes de construir']):warn?T(['Passes the code. See the notes.','Passa no código. Veja as observações.','Pasa el código. Mira las notas.']):T(['Passes the code checks','Passa na conferência do código','Pasa la revisión del código']);
 box.className=bad?'bad':warn?'warn':'ok';
 box.innerHTML='<div class="cc-head"><b>'+T(['Code check','Conferência do código','Revisión del código'])+'</b><span>'+head+'</span></div>'+rows.join('')+'<p class="cc-foot">'+T(['Based on the IRC (R311.7 and R312), the residential code most US towns use. Your town may be stricter: confirm with the local inspector.','Baseado no IRC (R311.7 e R312), o código residencial usado na maioria das cidades dos EUA. A sua cidade pode ser mais exigente: confirme com o inspetor local.','Basado en el IRC (R311.7 y R312), el código residencial que usa la mayoría de las ciudades de EE. UU. Tu ciudad puede ser más estricta: confirma con el inspector local.'])+'</p>';
}
var busy=false;
function wrapTools(){
 if(typeof window.stairTools!=='function'||window.stairTools.__dbp27)return;
 var orig=window.stairTools;
 var w=function(){var r=orig.apply(this,arguments);lastR=r;if(!busy){busy=true;try{build();tidy();landUI()}catch(e){}try{codeCheck()}catch(e2){}busy=false}return r};
 w.__dbp27=true;window.stairTools=w;try{stairTools=w}catch(e){}
}
function start(){wrapTools();hookSheets();if(build()){tidy();try{window.stairTools()}catch(e){}}}
[300,1200,3000].forEach(function(t){setTimeout(start,t)});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-tool-id],#dbp27Home [data-go],#dbp27Bar [data-go]');if(t)setTimeout(start,350)},true);
})();
