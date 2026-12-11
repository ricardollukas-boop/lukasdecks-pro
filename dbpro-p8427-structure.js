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
      card.addEventListener('click',function(ev){var b=ev.target.closest('[data-st]');if(!b)return;var a=b.getAttribute('data-st');if(a==='open')sheet();if(a==='apply')apply()})}
    card.style.display='';card.className=st;
    var h='';
    if(st==='none'){
      h='<b>'+T('Frame: this deck needs '+need+' beam'+(need===1?'':'s'),'Estrutura: este deck precisa de '+need+' viga'+(need===1?'':'s'),'Estructura: este deck necesita '+need+' viga'+(need===1?'':'s'))+'</b><p>'+T('Calculated by the building code from the size of the deck.','Calculado pelo código de construção a partir do tamanho do deck.','Calculado por el código de construcción según el tamaño del deck.')+'</p><div class="sx-btns"><button type="button" class="p" data-st="apply">'+T('Place beams and posts','Colocar vigas e postes','Colocar vigas y postes')+'</button><button type="button" data-st="open">'+T('See the calculation','Ver o cálculo','Ver el cálculo')+'</button></div>';
    }else if(st==='ok'){
      h='<b>✓ '+T('Frame passes the code check','Estrutura confere com o código','La estructura cumple el código')+'</b><div class="sx-btns one"><button type="button" data-st="open">'+T('See the calculation','Ver o cálculo','Ver el cálculo')+'</button></div>';
    }else{
      var list=chk.issues.slice(0,3).map(function(i){return '<li>'+esc(issueText(i,chk.cfg))+'</li>'}).join('');
      if(chk.angled)list+='<li>'+T('A beam is drawn at an angle: it cannot be checked.','Há uma viga inclinada: não dá para conferir.','Hay una viga inclinada: no se puede revisar.')+'</li>';
      h='<b>'+T('Frame: does not pass the code','Estrutura: não passa no código','Estructura: no cumple el código')+'</b><ul>'+list+'</ul><p>'+T('This deck needs '+need+' beam'+(need===1?'':'s')+'.','Este deck precisa de '+need+' viga'+(need===1?'':'s')+'.','Este deck necesita '+need+' viga'+(need===1?'':'s')+'.')+'</p><div class="sx-btns"><button type="button" class="p" data-st="apply">'+T('Fix it by the code','Corrigir pelo código','Corregir por el código')+'</button><button type="button" data-st="open">'+T('See the calculation','Ver o cálculo','Ver el cálculo')+'</button></div>';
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
  window.DBPRO_STRUCT_UI={sync:sync,sheet:sheet};
  function init(){setInterval(function(){try{sync()}catch(_){}} ,900)}
  if(document.readyState==='complete')setTimeout(init,0);else window.addEventListener('load',function(){setTimeout(init,0)});
})();
