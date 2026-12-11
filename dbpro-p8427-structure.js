/* DB Pro P84.27.30 — Frame by the code, on the drawing screen.
   A card tells whether the beams that are drawn respect the 2021 IRC span tables (R507.5 and R507.6),
   how many beams the deck needs, and puts beams and posts in the right places with one tap.
   The numbers come from window.DBPRO_STRUCT (drawing engine); this file is only the screen. */
(function(){
  'use strict';
  function $(id){return document.getElementById(id)}
  function lang(){try{return (window.__dbproLangChoice&&window.__dbproLangChoice())||localStorage.getItem('dbproLangChoice')||'en'}catch(_){return 'en'}}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function toast(m){try{if(window.DBPRO_SIMPLE_NAV&&window.DBPRO_SIMPLE_NAV.toast)window.DBPRO_SIMPLE_NAV.toast(m)}catch(_){}}
  function ft(v){ /* feet as 8′ or 7′ 4″ */
    var n=Math.round((Number(v)||0)*12),f=Math.floor(n/12),i=n-f*12;return f+'′'+(i?' '+i+'″':'')}
  function S(){return window.DBPRO_STRUCT}
  function visible(){var p=$('drawingPage');return !!(p&&!p.classList.contains('hidden')&&p.offsetParent)}
  function beamName(b){var p=String(b).split('-');return T(p[0]+' boards '+p[1].replace('x','×'),p[0]+' tábuas '+p[1].replace('x','×'),p[0]+' tablas '+p[1].replace('x','×'))}
  function spName(k){return k==='DF'?'Douglas Fir / Hem-Fir / SPF':'Southern Pine'}

  function issueText(i,c){
    var jn=c.joist.replace('x','×');
    if(i.k==='cant')return T('Where the deck is '+ft(i.xb-i.xa)+' wide, the joists hang '+ft(i.cant)+' past the last beam. The most allowed there is '+ft(i.allow)+'.','No trecho de '+ft(i.xb-i.xa)+' de largura, as vigotas passam '+ft(i.cant)+' além da última viga. O máximo permitido ali é '+ft(i.allow)+'.','En el tramo de '+ft(i.xb-i.xa)+' de ancho, las viguetas pasan '+ft(i.cant)+' más allá de la última viga. Lo máximo permitido allí es '+ft(i.allow)+'.');
    if(i.k==='span')return T('The joists run '+ft(i.span)+' between supports. A '+jn+' every '+c.spacing+'″ can span up to '+ft(i.max)+'.','As vigotas vencem '+ft(i.span)+' entre apoios. Uma '+jn+' a cada '+c.spacing+'″ vence no máximo '+ft(i.max)+'.','Las viguetas cubren '+ft(i.span)+' entre apoyos. Una '+jn+' cada '+c.spacing+'″ cubre como máximo '+ft(i.max)+'.');
    if(i.k==='nobeam')return T('The part that goes '+ft(i.depth)+' out from the house has no beam.','A parte que sai '+ft(i.depth)+' da casa está sem viga.','La parte que sale '+ft(i.depth)+' de la casa no tiene viga.');
    if(i.k==='nostart')return T('A part of the deck does not touch the house and has no beam at its start.','Uma parte do deck não encosta na casa e está sem viga no começo.','Una parte del deck no toca la casa y no tiene viga al comienzo.');
    if(i.k==='postgap')return T('Posts are '+ft(i.gap)+' apart. This beam can span up to '+ft(i.max)+' between posts.','Os postes estão a '+ft(i.gap)+' um do outro. Esta viga vence no máximo '+ft(i.max)+' entre postes.','Los postes están a '+ft(i.gap)+' uno del otro. Esta viga cubre como máximo '+ft(i.max)+' entre postes.');
    if(i.k==='posts')return T('A beam has fewer than 2 posts.','Uma viga está com menos de 2 postes.','Una viga tiene menos de 2 postes.');
    if(i.k==='beamsize')return T('The chosen beam is too small for these joists.','A viga escolhida é pequena demais para estas vigotas.','La viga elegida es demasiado pequeña para estas viguetas.');
    return '';
  }

  /* ---------- card ---------- */
  var sig='';
  function sync(){
    if(!visible()||!S())return;
    var tools=$('dbp27Tools');if(!tools)return;
    var chk=null;try{chk=S().check()}catch(_){}
    var card=$('dbp27Struct');
    if(!chk){if(card)card.style.display='none';sig='';return}
    var pl=null;try{pl=S().plan()}catch(_){}
    var need=pl?pl.zones.reduce(function(n,z){return n+z.beams.length},0):0;
    var st=chk.beams===0?'none':(chk.ok?'ok':'bad');
    var s=lang()+'|'+st+'|'+need+'|'+JSON.stringify(chk.issues)+'|'+chk.angled+'|'+JSON.stringify(chk.cfg);
    if(card&&s===sig){card.style.display='';return}
    sig=s;
    if(!card){card=document.createElement('div');card.id='dbp27Struct';tools.parentNode.insertBefore(card,tools.nextSibling);
      card.addEventListener('click',function(ev){var b=ev.target.closest('[data-st]');if(!b)return;var a=b.getAttribute('data-st');if(a==='open')sheet();if(a==='apply')apply();if(a==='deck')deckSheet();if(a==='inspect')inspectSheet()})}
    card.style.display='';card.className=st;
    var h='';
    /* P84.27.31: one compact row, so the drawing keeps the screen; the details are in the sheet. */
    var DK='<button type="button" data-st="deck">'+T('Boards','Piso','Piso')+'</button><button type="button" data-st="inspect">'+T('Inspect','Inspeção','Inspección')+'</button>';
    var nb=need+' '+T('beam'+(need===1?'':'s'),'viga'+(need===1?'':'s'),'viga'+(need===1?'':'s'));
    if(st==='none'){
      h='<b>'+T('Needs '+nb,'Precisa de '+nb,'Necesita '+nb)+'</b><button type="button" class="p" data-st="apply">'+T('Place','Colocar','Colocar')+'</button><button type="button" data-st="open">'+T('Calc','Cálculo','Cálculo')+'</button>'+DK
    }else if(st==='ok'){
      h='<b>✓ '+T('Frame OK','Estrutura OK','Estructura OK')+'</b><button type="button" data-st="open">'+T('Calc','Cálculo','Cálculo')+'</button>'+DK;
    }else{
      h='<b>✕ '+T('Frame fails','Não passa','No cumple')+'</b><button type="button" class="p" data-st="apply">'+T('Fix','Corrigir','Corregir')+'</button><button type="button" data-st="open">'+T('Why','Por quê','Por qué')+'</button>'+DK;
    }
    card.innerHTML=h;
  }
  function apply(){
    var had=0;try{had=S().check().beams}catch(_){}
    function go(){var ok=false;try{ok=S().apply()}catch(e){try{console.warn('[structure]',e)}catch(_){}}
      closeSheet();sig='';sync();toast(ok?T('Beams and posts placed by the code. If you change the deck, tap again to recalculate.','Vigas e postes colocados pelo código. Se mudar o deck, toque de novo para recalcular.','Vigas y postes colocados por el código. Si cambias el deck, toca de nuevo para recalcular.'):T('Could not place the frame.','Não consegui colocar a estrutura.','No pude colocar la estructura.'))}
    if(had>0){
      var msg=T('The beams and their posts that are in the drawing will be replaced by the ones calculated by the code. Continue?','As vigas e os postes delas que estão no desenho serão trocados pelos calculados pelo código. Continuar?','Las vigas y sus postes que están en el dibujo se cambiarán por los calculados por el código. ¿Continuar?');
      confirmBox(msg,go);
    }else go();
  }
  function confirmBox(msg,yes){
    var w=document.createElement('div');w.id='dbp27StructConfirm';
    w.innerHTML='<div class="sx-cf"><p>'+esc(msg)+'</p><div><button type="button" id="sxNo">'+T('Cancel','Cancelar','Cancelar')+'</button><button type="button" class="p" id="sxYes">'+T('Replace','Trocar','Cambiar')+'</button></div></div>';
    document.body.appendChild(w);
    function close(){if(w.parentNode)w.parentNode.removeChild(w)}
    $('sxNo').onclick=close;$('sxYes').onclick=function(){close();yes()};
  }

  /* ---------- calculation sheet ---------- */
  function closeSheet(){var w=$('dbp27StructSheet');if(w&&w.parentNode)w.parentNode.removeChild(w)}
  function sheet(){
    closeSheet();
    var w=document.createElement('div');w.id='dbp27StructSheet';document.body.appendChild(w);
    w.addEventListener('click',function(ev){if(ev.target===w)closeSheet();var b=ev.target.closest('[data-st]');if(b&&b.getAttribute('data-st')==='apply')apply();if(ev.target.closest('#sxClose'))closeSheet()});
    w.addEventListener('change',function(ev){var k=ev.target.getAttribute&&ev.target.getAttribute('data-cfg');if(!k)return;var c=S().cfg();c[k]=k==='spacing'?Number(ev.target.value):ev.target.value;S().save(c);paintSheet();sig='';sync()});
    paintSheet();
  }
  function paintSheet(){
    var w=$('dbp27StructSheet');if(!w)return;
    var pl=S().plan(),chk=S().check(),c=S().cfg();
    function opt(v,cur,label){return '<option value="'+v+'"'+(String(cur)===String(v)?' selected':'')+'>'+label+'</option>'}
    var h='<div class="sx-card"><div class="sx-head"><b>'+T('Frame by the code','Estrutura pelo código','Estructura por el código')+'</b><button type="button" id="sxClose" aria-label="'+T('Close','Fechar','Cerrar')+'">✕</button></div>';
    h+='<div class="sx-grid">'
      +'<label><span>'+T('Wood','Madeira','Madera')+'</span><select data-cfg="species">'+opt('SP',c.species,spName('SP'))+opt('DF',c.species,spName('DF'))+'</select></label>'
      +'<label><span>'+T('Joist','Vigota (joist)','Vigueta (joist)')+'</span><select data-cfg="joist">'+['2x6','2x8','2x10','2x12'].map(function(v){return opt(v,c.joist,v.replace('x','×'))}).join('')+'</select></label>'
      +'<label><span>'+T('Joist spacing','Distância entre vigotas','Distancia entre viguetas')+'</span><select data-cfg="spacing">'+[12,16,24].map(function(v){return opt(v,c.spacing,v+'″')}).join('')+'</select></label>'
      +'<label><span>'+T('Beam','Viga','Viga')+'</span><select data-cfg="beam">'+['2-2x8','2-2x10','2-2x12','3-2x8','3-2x10','3-2x12'].map(function(v){return opt(v,c.beam,beamName(v))}).join('')+'</select></label></div>';
    if(!pl){h+='<p class="sx-p">'+T('Draw the deck first.','Desenhe o deck primeiro.','Dibuja el deck primero.')+'</p></div>';w.innerHTML=h;return}
    h+='<p class="sx-p"><b>'+T('Joists','Vigotas','Viguetas')+':</b> '+T(c.joist.replace('x','×')+' every '+c.spacing+'″ in '+spName(c.species)+' can span up to '+ft(pl.maxJoist)+' between supports.',c.joist.replace('x','×')+' a cada '+c.spacing+'″ em '+spName(c.species)+' vence no máximo '+ft(pl.maxJoist)+' entre apoios.',c.joist.replace('x','×')+' cada '+c.spacing+'″ en '+spName(c.species)+' cubre como máximo '+ft(pl.maxJoist)+' entre apoyos.')+'</p>';
    pl.zones.forEach(function(z){
      var n=z.beams.length,pos=z.beams.map(function(b){return ft(b.at)}).join(T(' and ',' e ',' y '));
      h+='<div class="sx-zone"><b>'+(pl.zones.length>1?T('Part '+ft(z.xb-z.xa)+' wide, '+ft(z.depth)+' out from the house','Parte com '+ft(z.xb-z.xa)+' de largura, saindo '+ft(z.depth)+' da casa','Parte de '+ft(z.xb-z.xa)+' de ancho, saliendo '+ft(z.depth)+' de la casa'):T('Deck goes '+ft(z.depth)+' out from the house','O deck sai '+ft(z.depth)+' da casa','El deck sale '+ft(z.depth)+' de la casa'))+'</b>'
        +'<p>'+T(n+' beam'+(n===1?'':'s')+', at '+pos+' from the house. Joists span '+ft(z.span)+(z.cant>0?' and hang '+ft(z.cant)+' past the last beam.':'.'),n+' viga'+(n===1?'':'s')+', a '+pos+' da casa. As vigotas vencem '+ft(z.span)+(z.cant>0?' e passam '+ft(z.cant)+' além da última viga.':'.'),n+' viga'+(n===1?'':'s')+', a '+pos+' de la casa. Las viguetas cubren '+ft(z.span)+(z.cant>0?' y pasan '+ft(z.cant)+' más allá de la última viga.':'.'))+'</p>';
      z.beams.forEach(function(b){
        h+='<div class="sx-beam'+(b.ok?'':' bad')+'"><span>'+T('Beam at ','Viga a ','Viga a ')+ft(b.at)+'</span><small>'+(b.ok?T(beamName(c.beam)+', '+ft(b.len)+' long · '+b.posts.n+' posts, '+ft(b.posts.s)+' apart (limit '+ft(b.S)+')',beamName(c.beam)+', '+ft(b.len)+' de comprimento · '+b.posts.n+' postes, a '+ft(b.posts.s)+' um do outro (limite '+ft(b.S)+')',beamName(c.beam)+', '+ft(b.len)+' de largo · '+b.posts.n+' postes, a '+ft(b.posts.s)+' uno del otro (límite '+ft(b.S)+')'):T('This beam size is not allowed for these joists. Choose a bigger beam.','Este tamanho de viga não é permitido para estas vigotas. Escolha uma viga maior.','Este tamaño de viga no se permite para estas viguetas. Elige una viga mayor.'))+'</small></div>';
      });
      h+='</div>';
    });
    if(chk&&chk.beams>0){
      h+='<div class="sx-zone '+(chk.ok?'good':'warn')+'"><b>'+T('What is in the drawing now','O que está no desenho agora','Lo que está en el dibujo ahora')+'</b>';
      if(chk.ok)h+='<p>'+T('The beams and posts drawn pass these checks.','As vigas e os postes desenhados passam nestas conferências.','Las vigas y los postes dibujados pasan estas revisiones.')+'</p>';
      else{h+='<ul>'+chk.issues.map(function(i){return '<li>'+esc(issueText(i,chk.cfg))+'</li>'}).join('')+(chk.angled?'<li>'+T('A beam is drawn at an angle: it cannot be checked.','Há uma viga inclinada: não dá para conferir.','Hay una viga inclinada: no se puede revisar.')+'</li>':'')+'</ul>'}
      h+='</div>';
    }
    h+='<button type="button" class="sx-ok" data-st="apply"'+(pl.ok?'':' disabled')+'>'+T('Place these beams and posts in the drawing','Colocar estas vigas e postes no desenho','Colocar estas vigas y postes en el dibujo')+'</button>';
    h+='<div class="sx-note"><b>'+T('What this calculation uses and what it does not cover','O que este cálculo usa e o que ele não cobre','Qué usa este cálculo y qué no cubre')+'</b><ul>'
      +'<li>'+T('2021 IRC tables R507.6 (joists) and R507.5 (beams): 40 psf live load, 10 psf dead load, No. 2 treated lumber.','Tabelas R507.6 (vigotas) e R507.5 (vigas) do IRC 2021: carga de uso de 40 psf, carga própria de 10 psf, madeira tratada No. 2.','Tablas R507.6 (viguetas) y R507.5 (vigas) del IRC 2021: carga de uso de 40 psf, carga propia de 10 psf, madera tratada No. 2.')+'</li>'
      +'<li>'+T('It assumes the house is on the top side of the drawing, with a ledger, and that the joists run out from the house.','Considera a casa no lado de cima do desenho, com ledger, e as vigotas saindo da casa.','Considera la casa en el lado de arriba del dibujo, con ledger, y las viguetas saliendo de la casa.')+'</li>'
      +'<li>'+T('Where the code gives a range, the app takes the safer number, so it may ask for one more post than a detailed calculation.','Onde o código dá uma faixa, o app usa o número mais seguro. Por isso pode pedir um poste a mais do que um cálculo detalhado.','Donde el código da un rango, la app usa el número más seguro. Por eso puede pedir un poste más que un cálculo detallado.')+'</li>'
      +'<li>'+T('Not covered: footing size (depends on the soil and the load), post height, ledger fastening, snow above 40 psf, hot tubs and roofs.','Não cobre: tamanho da sapata (depende do solo e da carga), altura do poste, fixação do ledger, neve acima de 40 psf, banheiras e coberturas.','No cubre: tamaño de la zapata (depende del suelo y la carga), altura del poste, fijación del ledger, nieve sobre 40 psf, jacuzzis y techos.')+'</li>'
      +'<li>'+T('Your town may use another edition or its own rules. The permit office has the final word.','A sua cidade pode usar outra edição ou regras próprias. A palavra final é do departamento de permit.','Tu ciudad puede usar otra edición o reglas propias. La última palabra es de la oficina de permisos.')+'</li></ul></div></div>';
    var sc=w.querySelector('.sx-card'),top=sc?sc.scrollTop:0;w.innerHTML=h;var s2=w.querySelector('.sx-card');if(s2)s2.scrollTop=top;
  }
  /* P84.27.34: decking pattern - picture frame and breaker board - and the framing each one needs */
  function D(){return window.DBPRO_DECKPREP}
  function deckSheet(){
    closeSheet();if(!D())return;
    var w=document.createElement('div');w.id='dbp27StructSheet';document.body.appendChild(w);
    w.addEventListener('click',function(ev){if(ev.target===w||ev.target.closest('#sxClose')||ev.target.closest('[data-dkdone]')){closeSheet();return}
      var b=ev.target.closest('[data-pf],[data-dv]');if(!b)return;var v={};if(b.hasAttribute('data-pf'))v.pf=Number(b.getAttribute('data-pf'));else v.div=Number(b.getAttribute('data-dv'));D().save(v);paintDeck()});
    paintDeck();
  }
  function paintDeck(){
    var w=$('dbp27StructSheet');if(!w||!D())return;
    var p=D().plan(),c=p.cfg,t=p.tot;
    function chips(attr,cur,list){return '<div class="sx-chips">'+list.map(function(o){return '<button type="button" '+attr+'="'+o[0]+'"'+(o[0]===cur?' class="on"':'')+'>'+o[1]+'</button>'}).join('')+'</div>'}
    var none=T('None','Sem','Sin');
    var h='<div class="sx-card"><div class="sx-head"><b>'+T('Decking: border and divider','Piso: moldura e divisor','Piso: marco y divisor')+'</b><button type="button" id="sxClose" aria-label="'+T('Close','Fechar','Cerrar')+'">✕</button></div>';
    h+='<p class="sx-p">'+T('Choose the pattern of the deck boards. The app shows the extra framing each one needs, so it is built before the boards go on.','Escolha o desenho do piso. O app mostra a estrutura extra que cada um pede, para ela ser feita antes de pôr as tábuas.','Elige el diseño del piso. La app muestra la estructura extra que cada uno pide, para hacerla antes de poner las tablas.')+'</p>';
    h+='<div class="sx-zone"><b>'+T('Border (picture frame)','Moldura (picture frame)','Marco (picture frame)')+'</b>'+chips('data-pf',c.pf,[[0,none],[1,T('1 board','1 tábua','1 tabla')],[2,T('2 boards','2 tábuas','2 tablas')]])+'</div>';
    h+='<div class="sx-zone"><b>'+T('Divider (breaker board)','Divisor (breaker board)','Divisor (breaker board)')+'</b>'+chips('data-dv',c.div,[[0,none],[1,T('1 in the middle','1 no meio','1 en el medio')],[2,T('2 (in thirds)','2 (em terços)','2 (en tercios)')]]);
    if(!c.div&&p.w>20)h+='<p>'+T('This deck is '+ft(p.w)+' wide. The longest boards are 20 ft, so without a divider the boards need butt joints.','Este deck tem '+ft(p.w)+' de largura. As tábuas mais longas têm 20 pés; sem divisor o piso fica com emendas.','Este deck tiene '+ft(p.w)+' de ancho. Las tablas más largas son de 20 pies; sin divisor el piso queda con empalmes.')+'</p>';
    h+='</div>';
    if(!p.empty){
      var L=[];
      if(t.joists)L.push(T(t.joists+' extra joist'+(t.joists===1?'':'s')+', the longest '+ft(t.joistMax)+' ('+Math.ceil(t.joistFt)+' lin ft in all)',t.joists+' vigota'+(t.joists===1?'':'s')+' extra'+(t.joists===1?'':'s')+', a maior com '+ft(t.joistMax)+' ('+Math.ceil(t.joistFt)+' pés lineares no total)',t.joists+' vigueta'+(t.joists===1?'':'s')+' extra'+(t.joists===1?'':'s')+', la mayor de '+ft(t.joistMax)+' ('+Math.ceil(t.joistFt)+' pies lineales en total)'));
      if(t.blocks)L.push(T(t.blocks+' blocks, one every 16″',t.blocks+' blocos, um a cada 16″',t.blocks+' bloques, uno cada 16″'));
      if(t.lineFt>0)L.push(T(Math.ceil(t.lineFt)+' lin ft of blocking between the joists under the angled border',Math.ceil(t.lineFt)+' pés lineares de bloqueio entre as vigotas, embaixo da moldura inclinada',Math.ceil(t.lineFt)+' pies lineales de bloqueo entre las viguetas, bajo el marco inclinado'));
      if(t.corners)L.push(T(t.corners+' flat blocks, one under each corner of the border',t.corners+' blocos deitados, um embaixo de cada canto da moldura',t.corners+' bloques planos, uno bajo cada esquina del marco'));
      var B=[];
      if(t.pfFt>0)B.push(T('Border boards: '+Math.ceil(t.pfFt)+' lin ft','Tábuas da moldura: '+Math.ceil(t.pfFt)+' pés lineares','Tablas del marco: '+Math.ceil(t.pfFt)+' pies lineales'));
      if(t.divFt>0)B.push(T('Divider boards: '+Math.ceil(t.divFt)+' lin ft','Tábuas do divisor: '+Math.ceil(t.divFt)+' pés lineares','Tablas del divisor: '+Math.ceil(t.divFt)+' pies lineales'));
      h+='<div class="sx-zone good"><b>'+T('Extra framing to build','Estrutura extra para fazer','Estructura extra por hacer')+'</b><ul>'+L.concat(B).map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul><p>'+T('It is drawn in orange on the plan and shows in the 3D.','Aparece em laranja no desenho e também no 3D.','Aparece en naranja en el dibujo y también en el 3D.')+'</p></div>';
      h+='<div class="sx-note"><b>'+T('How the app frames it','Como o app monta','Cómo lo arma la app')+'</b><ul>'
        +(c.pf?'<li>'+T('Border along the joists: two extra joists side by side under the seam (one holds the inner edge of the border, the other holds the ends of the field boards) and blocks every 16″ back to the rim.','Moldura no sentido das vigotas: duas vigotas extras lado a lado embaixo da junta (uma segura a beirada de dentro da moldura, a outra segura as pontas das tábuas do meio) e blocos a cada 16″ até a rim.','Marco en el sentido de las viguetas: dos viguetas extra lado a lado bajo la junta (una sostiene el borde interior del marco, la otra las puntas de las tablas del centro) y bloques cada 16″ hasta la rim.')+'</li><li>'+T('Border across the joists (front): the joists already hold it. Angled border: blocking between the joists under the seam.','Moldura atravessando as vigotas (frente): as vigotas já seguram. Moldura inclinada: bloqueio entre as vigotas embaixo da junta.','Marco cruzando las viguetas (frente): las viguetas ya lo sostienen. Marco inclinado: bloqueo entre las viguetas bajo la junta.')+'</li>':'')
        +(c.div?'<li>'+T('Divider: two extra joists 6″ apart, with blocks every 16″ between them. The divider sits on the blocks and the board ends sit on the joists.','Divisor: duas vigotas extras a 6″ uma da outra, com blocos a cada 16″ entre elas. O divisor apoia nos blocos e as pontas das tábuas apoiam nas vigotas.','Divisor: dos viguetas extra a 6″ una de otra, con bloques cada 16″ entre ellas. El divisor apoya en los bloques y las puntas de las tablas en las viguetas.')+'</li>':'')
        +'<li>'+T('No border on the house side. Follow the guide of the maker of your deck boards: some ask for closer blocking.','Sem moldura no lado da casa. Siga o guia do fabricante do seu piso: alguns pedem bloqueio mais perto.','Sin marco en el lado de la casa. Sigue la guía del fabricante de tu piso: algunos piden bloqueo más cerca.')+'</li></ul></div>';
    }
    h+='<button type="button" class="sx-ok" data-dkdone>'+T('Done','Pronto','Listo')+'</button></div>';
    var sc=w.querySelector('.sx-card'),top=sc?sc.scrollTop:0;w.innerHTML=h;var s2=w.querySelector('.sx-card');if(s2)s2.scrollTop=top;
  }
  /* P84.27.38: inspection checklist - what the inspector looks at, with the numbers of this deck (2021 IRC R507) */
  var INS_KEY='dbp27InspectV1';
  function insGet(){try{return JSON.parse(localStorage.getItem(INS_KEY)||'{}')||{}}catch(e){return {}}}
  function insSet(o){try{localStorage.setItem(INS_KEY,JSON.stringify(o))}catch(e){}}
  function insData(){
    var r=null;try{r=S().inspect()}catch(e){}
    if(!r||!r.ok)return null;
    var G=[],L=r.ledger,F=r.footing,sq=Math.round(r.maxTrib);
    /* 1 footings */
    var a=[];
    if(r.posts&&F)a.push(['f1',T('Largest area on one post: about '+sq+' sq ft. Footing at least '+F[2]+'″ round or '+F[1]+'″ square, '+F[3]+'″ thick (soil of 1,500 psf).','Maior área em um poste: cerca de '+sq+' ft². Sapata de no mínimo '+F[2]+'″ redonda ou '+F[1]+'″ quadrada, com '+F[3]+'″ de espessura (solo de 1.500 psf).','Mayor área en un poste: unos '+sq+' ft². Zapata de mínimo '+F[2]+'″ redonda o '+F[1]+'″ cuadrada, de '+F[3]+'″ de espesor (suelo de 1.500 psf).')]);
    else if(r.tribOver)a.push(['f1',T('One post carries more than 160 sq ft. That is outside the code table: add posts or get an engineer.','Um poste carrega mais de 160 ft². Isso está fora da tabela do código: ponha mais postes ou chame um engenheiro.','Un poste carga más de 160 ft². Está fuera de la tabla del código: agrega postes o llama a un ingeniero.')]);
    else a.push(['f1',T('Place the beams and posts first (Structure) and the app works out the footing size.','Coloque as vigas e os postes primeiro (Estrutura) e o app calcula o tamanho da sapata.','Coloca primero las vigas y los postes (Estructura) y la app calcula el tamaño de la zapata.')]);
    a.push(['f2',T('Bottom of the footing below the local frost line, on undisturbed soil. Ask the inspector for the depth in your town.','Fundo da sapata abaixo da linha de gelo local, em solo firme e não mexido. Pergunte ao inspetor a fundura na sua cidade.','Fondo de la zapata bajo la línea de helada local, en suelo firme. Pregunta al inspector la profundidad en tu ciudad.')]);
    a.push(['f3',T('The hole is inspected open, before the concrete. Do not pour before the inspector sees it.','O buraco é inspecionado aberto, antes do concreto. Não concrete antes de o inspetor ver.','El hoyo se inspecciona abierto, antes del concreto. No vacíes antes de que el inspector lo vea.')]);
    a.push(['f4',T('Post held to the footing by a metal post base, or set 12″ into the ground or concrete.','Poste preso na sapata por base metálica (post base), ou com 12″ dentro do solo ou do concreto.','Poste fijado a la zapata con base metálica (post base), o 12″ dentro del suelo o concreto.')]);
    G.push({t:T('1. Footings','1. Sapatas','1. Zapatas'),i:a});
    /* 2 ledger */
    a=[];
    if(r.ledgerFt>0){
      if(L)a.push(['l1',T('Ledger of '+ft(r.ledgerFt)+' with joists of '+ft(r.firstSpan)+': 1/2″ lag screws every '+L.lag+'″ ('+L.nLag+' screws), or 1/2″ through-bolts every '+L.bolt+'″ ('+L.nBolt+' bolts). With up to 1″ of sheathing behind the ledger: bolts every '+L.bolt1+'″ ('+L.nBolt1+').','Ledger de '+ft(r.ledgerFt)+' com vigotas de '+ft(r.firstSpan)+': lag screws de 1/2″ a cada '+L.lag+'″ ('+L.nLag+' parafusos), ou bolts passantes de 1/2″ a cada '+L.bolt+'″ ('+L.nBolt+' bolts). Com até 1″ de chapa atrás do ledger: bolts a cada '+L.bolt1+'″ ('+L.nBolt1+').','Ledger de '+ft(r.ledgerFt)+' con viguetas de '+ft(r.firstSpan)+': lag screws de 1/2″ cada '+L.lag+'″ ('+L.nLag+' tornillos), o pernos pasantes de 1/2″ cada '+L.bolt+'″ ('+L.nBolt+' pernos). Con hasta 1″ de tablero detrás del ledger: pernos cada '+L.bolt1+'″ ('+L.nBolt1+').')]);
      else a.push(['l1',T('The joists span more than 18 ft to the first beam. That is outside the ledger table: move the beam or get an engineer.','As vigotas vencem mais de 18 pés até a primeira viga. Isso está fora da tabela do ledger: mude a viga ou chame um engenheiro.','Las viguetas salvan más de 18 pies hasta la primera viga. Está fuera de la tabla del ledger: mueve la viga o llama a un ingeniero.')]);
      a.push(['l2',T('Two rows, staggered up and down. At least 2″ from the top and from the ends, 3/4″ from the bottom, rows 1 5/8″ to 5″ apart. Washer on every bolt.','Duas fileiras, alternando em cima e embaixo. No mínimo 2″ do topo e das pontas, 3/4″ de baixo, fileiras com 1 5/8″ a 5″ entre elas. Arruela em todo bolt.','Dos filas, alternando arriba y abajo. Mínimo 2″ del borde superior y de los extremos, 3/4″ del inferior, filas a 1 5/8″–5″. Arandela en cada perno.')]);
      a.push(['l3',T('Lag screw: the tip must pass through the house band joist. Never nails or deck screws alone.','Lag screw: a ponta tem de atravessar a band joist da casa. Nunca só pregos ou parafusos de deck.','Lag screw: la punta debe atravesar la band joist de la casa. Nunca solo clavos o tornillos de deck.')]);
      a.push(['l4',T('Ledger at least 2×8 and as deep as the joists. Fixed to the wood band joist of the house: not to brick veneer, not to an overhanging floor.','Ledger de no mínimo 2×8 e da altura das vigotas. Preso na band joist de madeira da casa: não em tijolo de revestimento, não em piso em balanço.','Ledger mínimo 2×8 y de la altura de las viguetas. Fijado a la band joist de madera de la casa: no a ladrillo de revestimiento ni a un piso en voladizo.')]);
      a.push(['l5',T('Siding removed and flashing behind and over the ledger, so water cannot reach the house.','Siding retirado e flashing atrás e por cima do ledger, para a água não chegar na casa.','Siding retirado y flashing detrás y sobre el ledger, para que el agua no llegue a la casa.')]);
      a.push(['l6',T('Lateral load: 2 hold-down ties of 1,500 lb, each within 24″ of an end of the deck, tying a deck joist to a house joist. Or 4 ties of 750 lb.','Carga lateral: 2 tirantes (hold-down) de 1.500 lb, cada um a até 24″ de uma ponta do deck, ligando uma vigota do deck a uma vigota da casa. Ou 4 tirantes de 750 lb.','Carga lateral: 2 tensores (hold-down) de 1.500 lb, cada uno a máx. 24″ de un extremo del deck, uniendo una vigueta del deck a una de la casa. O 4 tensores de 750 lb.')]);
    }else a.push(['l0',T('No ledger found on the top side of the drawing. A deck that stands alone needs a beam near the house and bracing.','Não achei ledger no lado de cima do desenho. Deck solto da casa precisa de viga perto da casa e de travamento.','No encontré ledger en el lado superior del dibujo. Un deck separado necesita viga cerca de la casa y arriostramiento.')]);
    G.push({t:T('2. Ledger (fixing to the house)','2. Ledger (fixação na casa)','2. Ledger (fijación a la casa)'),i:a});
    /* 3 joists */
    a=[];
    if(r.hangers)a.push(['j1',T(r.hangers+' joist hangers at the ledger, sized for the joist ('+r.cfg.joist+'). Every hole filled with the nail or screw the maker lists. No deck screws, no roofing nails.',r.hangers+' joist hangers no ledger, do tamanho da vigota ('+r.cfg.joist+'). Todos os furos preenchidos com o prego ou parafuso que o fabricante indica. Nada de parafuso de deck nem prego de telhado.',r.hangers+' joist hangers en el ledger, del tamaño de la vigueta ('+r.cfg.joist+'). Todos los agujeros con el clavo o tornillo que indica el fabricante. Nada de tornillos de deck ni clavos de techo.')]);
    if(r.ties)a.push(['j2',T(r.ties+' hurricane ties: one at every joist where it sits on a beam.',r.ties+' hurricane ties: um em cada vigota, onde ela apoia na viga.',r.ties+' hurricane ties: uno en cada vigueta, donde apoya en la viga.')]);
    a.push(['j3',T('Joist that frames into the side of a beam: joist hanger there too.','Vigota que chega na lateral de uma viga: joist hanger ali também.','Vigueta que llega al costado de una viga: joist hanger ahí también.')]);
    a.push(['j4',T('Rim joist or blocking at the ends, so the joists cannot roll over.','Rim joist ou bloqueio nas pontas, para as vigotas não tombarem.','Rim joist o bloqueo en los extremos, para que las viguetas no se vuelquen.')]);
    a.push(['j5',T('Spans and cantilever as in Structure > Calculation.','Vãos e balanço conforme Estrutura > Cálculo.','Luces y voladizo según Estructura > Cálculo.')]);
    G.push({t:T('3. Joists','3. Vigotas','3. Viguetas'),i:a});
    /* 4 beams and posts */
    a=[];
    a.push(['b1',T('Beam plies nailed together: 2 rows of 10d nails every 16″ along each edge.','Tábuas da viga pregadas entre si: 2 fileiras de pregos 10d a cada 16″ em cada borda.','Tablas de la viga clavadas entre sí: 2 filas de clavos 10d cada 16″ en cada borde.')]);
    a.push(['b2',T('Beam joints only over a post. The beam sits fully on the post (at least 1 1/2″ of bearing).','Emenda de viga só em cima de poste. A viga apoia inteira no poste (no mínimo 1 1/2″ de apoio).','Empalme de viga solo sobre un poste. La viga apoya completa en el poste (mínimo 1 1/2″ de apoyo).')]);
    if(r.posts)a.push(['b3',T(r.posts+' post caps (post to beam) and '+r.posts+' post bases (post to footing). Or a 6×6 post notched for the beam with two 1/2″ bolts and washers.',r.posts+' post caps (poste na viga) e '+r.posts+' post bases (poste na sapata). Ou poste 6×6 entalhado para a viga, com dois bolts de 1/2″ e arruelas.',r.posts+' post caps (poste a viga) y '+r.posts+' post bases (poste a zapata). O poste 6×6 con muesca para la viga, con dos pernos de 1/2″ y arandelas.')]);
    a.push(['b4',T('Post size by height: 4×4 only for short posts with small loads (up to about 8 ft); 6×6 for the rest, up to 14 ft. Check Table R507.4 for your case.','Bitola do poste pela altura: 4×4 só para poste baixo e pouca carga (até cerca de 8 pés); 6×6 para o resto, até 14 pés. Confira a Tabela R507.4 para o seu caso.','Sección del poste por altura: 4×4 solo para postes bajos y poca carga (hasta unos 8 pies); 6×6 para el resto, hasta 14 pies. Revisa la Tabla R507.4.')]);
    G.push({t:T('4. Beams and posts','4. Vigas e postes','4. Vigas y postes'),i:a});
    /* 5 metal */
    a=[];
    a.push(['m1',T('Every connector, bolt, nail and screw hot-dip galvanized or stainless steel. Treated wood eats plain steel.','Toda ferragem, bolt, prego e parafuso galvanizado a fogo (hot-dip) ou de aço inox. Madeira tratada corrói aço comum.','Todo herraje, perno, clavo y tornillo galvanizado en caliente (hot-dip) o inoxidable. La madera tratada corroe el acero común.')]);
    a.push(['m2',T('Lumber stamped for the use: ground contact where it touches the ground or concrete.','Madeira com o selo certo: ground contact onde encosta no solo ou no concreto.','Madera con el sello correcto: ground contact donde toca el suelo o el concreto.')]);
    G.push({t:T('5. Hardware and wood','5. Ferragens e madeira','5. Herrajes y madera')+'',i:a});
    /* 6 stairs and guards */
    a=[];
    a.push(['s1',T('Stairs: riser up to 7 3/4″, tread at least 10″, all steps equal within 3/8″, width at least 36″. The app checks these in the stair tool.','Escada: espelho até 7 3/4″, piso de no mínimo 10″, degraus iguais com diferença de até 3/8″, largura mínima de 36″. O app confere isso na ferramenta da escada.','Escalera: contrahuella hasta 7 3/4″, huella mínimo 10″, escalones iguales con hasta 3/8″ de diferencia, ancho mínimo 36″. La app lo revisa en la herramienta de escalera.')]);
    a.push(['s2',T('Stringers fixed to the deck with metal connectors, and sitting on a solid pad or footing at the bottom.','Longarinas presas no deck com ferragem metálica, e apoiadas em base firme ou sapata embaixo.','Zancas fijadas al deck con herraje metálico, y apoyadas en base firme o zapata abajo.')]);
    a.push(['s3',T('Guard at least 36″ high when the floor is more than 30″ above the ground'+(r.deckIn?(r.deckIn>30?' (yours is '+Math.round(r.deckIn)+'″: required)':' (yours is '+Math.round(r.deckIn)+'″: not required)'):'')+'. No opening that lets a 4″ ball pass. Top holds 200 lb.','Guarda-corpo de no mínimo 36″ quando o piso fica a mais de 30″ do chão'+(r.deckIn?(r.deckIn>30?' (o seu está a '+Math.round(r.deckIn)+'″: obrigatório)':' (o seu está a '+Math.round(r.deckIn)+'″: não é exigido)'):'')+'. Nenhuma abertura que passe uma bola de 4″. O topo aguenta 200 lb.','Baranda de mínimo 36″ cuando el piso está a más de 30″ del suelo'+(r.deckIn?(r.deckIn>30?' (el tuyo está a '+Math.round(r.deckIn)+'″: obligatoria)':' (el tuyo está a '+Math.round(r.deckIn)+'″: no se exige)'):'')+'. Ninguna abertura que deje pasar una bola de 4″. La parte superior soporta 200 lb.')]);
    a.push(['s4',T('Handrail on stairs with 4 or more risers, 34″ to 38″ high, easy to grip.','Corrimão em escada com 4 ou mais espelhos, a 34″–38″ de altura, fácil de segurar.','Pasamanos en escaleras con 4 o más contrahuellas, a 34″–38″ de altura, fácil de agarrar.')]);
    G.push({t:T('6. Stairs and railing','6. Escada e guarda-corpo','6. Escalera y baranda'),i:a});
    return {r:r,groups:G};
  }
  function insText(){
    var d=insData();if(!d)return '';var done=insGet(),o=[T('DECK INSPECTION CHECKLIST','CHECKLIST DE INSPEÇÃO DO DECK','LISTA DE INSPECCIÓN DEL DECK'),ft(d.r.w)+' × '+ft(d.r.d),''];
    d.groups.forEach(function(g){o.push(g.t.toUpperCase());g.i.forEach(function(it){o.push((done[it[0]]?'[x] ':'[ ] ')+it[1])});o.push('')});
    o.push(T('Based on the 2021 IRC, section R507. Confirm with your local inspector.','Baseado no IRC 2021, seção R507. Confirme com o inspetor local.','Basado en el IRC 2021, sección R507. Confirma con el inspector local.'));
    return o.join('\n');
  }
  function inspectSheet(){
    closeSheet();var w=document.createElement('div');w.id='dbp27StructSheet';document.body.appendChild(w);
    w.addEventListener('click',function(ev){
      if(ev.target===w||ev.target.closest('#sxClose')||ev.target.closest('[data-insdone]')){closeSheet();return}
      if(ev.target.closest('[data-insreset]')){insSet({});paintInspect();return}
      if(ev.target.closest('[data-inssend]')){var txt=insText();try{if(navigator.share){navigator.share({text:txt}).catch(function(){});return}}catch(e){}try{navigator.clipboard.writeText(txt);var b=ev.target.closest('[data-inssend]');b.textContent=T('Copied','Copiado','Copiado')}catch(e){}return}
    });
    w.addEventListener('change',function(ev){var c=ev.target.closest('input[data-ins]');if(!c)return;var o=insGet();if(c.checked)o[c.getAttribute('data-ins')]=1;else delete o[c.getAttribute('data-ins')];insSet(o);var n=w.querySelector('.sx-count');if(n)n.textContent=insCount()});
    paintInspect();
  }
  function insCount(){var d=insData();if(!d)return '';var done=insGet(),n=0,t=0;d.groups.forEach(function(g){g.i.forEach(function(it){t++;if(done[it[0]])n++})});return T(n+' of '+t+' checked',n+' de '+t+' conferidos',n+' de '+t+' revisados')}
  function paintInspect(){
    var w=$('dbp27StructSheet');if(!w)return;var d=insData(),done=insGet();
    var h='<div class="sx-card"><div class="sx-head"><b>'+T('Inspection and hardware','Inspeção e ferragens','Inspección y herrajes')+'</b><button type="button" id="sxClose" aria-label="'+T('Close','Fechar','Cerrar')+'">✕</button></div>';
    if(!d){h+='<p class="sx-p">'+T('Draw the deck first.','Desenhe o deck primeiro.','Dibuja el deck primero.')+'</p>'}
    else{
      h+='<p class="sx-p">'+T('What the inspector looks at, with the numbers of this deck. Tick each item as you check it on the job.','O que o inspetor olha, com os números deste deck. Marque cada item conforme conferir na obra.','Lo que mira el inspector, con los números de este deck. Marca cada punto al revisarlo en la obra.')+'</p><p class="sx-count">'+insCount()+'</p>';
      d.groups.forEach(function(g){h+='<div class="sx-zone"><b>'+esc(g.t)+'</b>'+g.i.map(function(it){return '<label class="sx-ins"><input type="checkbox" data-ins="'+it[0]+'"'+(done[it[0]]?' checked':'')+'><span>'+esc(it[1])+'</span></label>'}).join('')+'</div>'});
      h+='<div class="sx-note"><b>'+T('Usual inspections','Inspeções de costume','Inspecciones habituales')+'</b><ul><li>'+T('Footings: holes open, before the concrete.','Sapatas: buracos abertos, antes do concreto.','Zapatas: hoyos abiertos, antes del concreto.')+'</li><li>'+T('Framing: before the deck boards hide the ledger and the hardware.','Estrutura: antes de o piso esconder o ledger e as ferragens.','Estructura: antes de que el piso tape el ledger y los herrajes.')+'</li><li>'+T('Final: stairs, railing and everything finished.','Final: escada, guarda-corpo e tudo pronto.','Final: escalera, baranda y todo terminado.')+'</li></ul><p>'+T('Numbers from the 2021 IRC, section R507 (40 psf live load, 1,500 psf soil), the residential code in Pennsylvania and Philadelphia. Your town can have its own rules, and snow above 40 psf changes the tables. The inspector has the last word.','Números do IRC 2021, seção R507 (carga de 40 psf, solo de 1.500 psf), o código residencial da Pensilvânia e de Philadelphia. Sua cidade pode ter regras próprias, e neve acima de 40 psf muda as tabelas. A palavra final é do inspetor.','Números del IRC 2021, sección R507 (carga de 40 psf, suelo de 1.500 psf), el código residencial de Pensilvania y Filadelfia. Tu ciudad puede tener reglas propias, y nieve sobre 40 psf cambia las tablas. El inspector tiene la última palabra.')+'</p></div>';
      h+='<div class="sx-row2"><button type="button" class="sx-sec" data-inssend>'+T('Send the list','Enviar a lista','Enviar la lista')+'</button><button type="button" class="sx-sec" data-insreset>'+T('Clear the ticks','Limpar as marcas','Borrar las marcas')+'</button></div>';
    }
    h+='<button type="button" class="sx-ok" data-insdone>'+T('Done','Pronto','Listo')+'</button></div>';
    var sc=w.querySelector('.sx-card'),top=sc?sc.scrollTop:0;w.innerHTML=h;var s2=w.querySelector('.sx-card');if(s2)s2.scrollTop=top;
  }
  window.DBPRO_STRUCT_UI={sync:sync,sheet:sheet,deckSheet:deckSheet,inspectSheet:inspectSheet,inspectText:insText};
  function init(){setInterval(function(){try{sync()}catch(_){}} ,900)}
  if(document.readyState==='complete')setTimeout(init,0);else window.addEventListener('load',function(){setTimeout(init,0)});
})();
