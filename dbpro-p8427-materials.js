/* DB Pro P84.27.27 — Material list from the drawing, rebuilt.
   The old list was in English only, showed an area of 0 and left out hardware.
   This one works out the real area of any closed shape, picks lumber lengths the yard sells
   (even feet), adds ledger, rim, hangers and screws, and speaks the app's language.
   Same settings key as before, so saved preferences carry over. */
(function(){
  'use strict';
  var KEY='dbproMaterialSettingsV818';
  var DEF={joistSpacing:16,boardWidth:5.5,boardGap:.1875,boardStock:16,waste:10,joistStock:12,boardDirection:'auto',beamPly:2,concretePerFooting:2};
  function $(id){return document.getElementById(id)}
  function lang(){try{return (window.__dbproLangChoice&&window.__dbproLangChoice())||localStorage.getItem('dbproLangChoice')||'en'}catch(_){return 'en'}}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function r1(n){return Math.round((Number(n)||0)*10)/10}
  function cfg(){var o={},k;for(k in DEF)o[k]=DEF[k];try{var s=JSON.parse(localStorage.getItem(KEY)||'{}');for(k in s)if(s[k]!=null&&s[k]!=='')o[k]=s[k]}catch(_){}
    /* the old default of 12 in is kept only if the person chose it; 16 in on centre is the common spacing */
    return o}
  function saveCfg(o){try{localStorage.setItem(KEY,JSON.stringify(o))}catch(_){}}
  function scale(){var e=$('drawScale');return Math.max(1,Number(e&&e.value)||24)}
  function toast(m){try{if(window.DBPRO_SIMPLE_NAV&&window.DBPRO_SIMPLE_NAV.toast)window.DBPRO_SIMPLE_NAV.toast(m)}catch(_){}}
  function even(ft){var n=Math.ceil(ft-1e-6);if(n%2)n++;return Math.max(8,n)}

  function calc(){
    var st=window.__DBPRO_DRAW_STATE||{items:[]},sc=scale(),c=cfg();
    function len(q){return q&&q.a&&q.b?Math.hypot(q.b.x-q.a.x,q.b.y-q.a.y)/sc:0}
    var items=st.items||[];
    var sides=items.filter(function(x){return x&&x.type==='side'&&!x.beam&&!x.dimension&&!x.joist&&!x.auto&&!x.autoStructure});
    var beams=items.filter(function(x){return x&&x.type==='side'&&x.beam});
    var foots=items.filter(function(x){return x&&x.type==='footing'});
    var stairs=items.filter(function(x){return x&&x.type==='stair'});
    var x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    sides.forEach(function(q){[q.a,q.b].forEach(function(p){if(!p)return;x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y)})});
    var w=isFinite(x0)?(x1-x0)/sc:0,d=isFinite(y0)?(y1-y0)/sc:0;
    /* real area: follow the sides around the shape */
    var area=0,closed=false;
    if(sides.length>=3){
      var left=sides.slice(1),pts=[sides[0].a,sides[0].b],cur=sides[0].b,guard=0,tol=3;
      while(left.length&&guard++<500){var hit=-1,rev=false;
        for(var i=0;i<left.length;i++){if(Math.hypot(left[i].a.x-cur.x,left[i].a.y-cur.y)<=tol){hit=i;break}if(Math.hypot(left[i].b.x-cur.x,left[i].b.y-cur.y)<=tol){hit=i;rev=true;break}}
        if(hit<0)break;var q=left.splice(hit,1)[0];cur=rev?q.a:q.b;pts.push(cur)}
      if(!left.length&&Math.hypot(cur.x-pts[0].x,cur.y-pts[0].y)<=tol){closed=true;var s=0;for(var j=0;j<pts.length-1;j++)s+=pts[j].x*pts[j+1].y-pts[j+1].x*pts[j].y;area=Math.abs(s)/2/(sc*sc)}
    }
    /* two or more shapes that touch count as one deck */
    if(!closed&&typeof window.dbproUnionOutline==='function'){try{var un=window.dbproUnionOutline(sides.map(function(q){return {a:{x:q.a.x,y:q.a.y},b:{x:q.b.x,y:q.b.y},rail:q.rail,fascia:q.fascia}}));if(un&&un.merged&&un.area>0){area=un.area/(sc*sc);closed=true;sides=un.sides.map(function(q){return {a:q.a,b:q.b,fascia:true,rail:false}})}}catch(_){}}
    if(!closed)area=w*d;
    var perim=sides.reduce(function(n,q){return n+len(q)},0);
    var railLf=sides.filter(function(q){return q.rail}).reduce(function(n,q){return n+len(q)},0);
    var fasciaLf=sides.filter(function(q){return q.fascia!==false}).reduce(function(n,q){return n+len(q)},0);
    /* house on the top edge: ledger along the width, joists run out from the house */
    var ledger=sides.filter(function(q){return Math.abs(q.a.y-q.b.y)<3&&Math.abs((q.a.y+q.b.y)/2-y0)<3}).reduce(function(n,q){return n+len(q)},0);
    var rim=Math.max(0,perim-ledger);
    var waste=1+(Number(c.waste)||0)/100;
    var course=(Number(c.boardWidth)+Number(c.boardGap))/12;
    var along=c.boardDirection==='depth'?d:w; /* boards normally run along the house */
    var deckLf=course?area/course:0;
    var stock=along>0&&along<=20?even(along):Number(c.boardStock)||16;
    var boards=deckLf?Math.ceil(deckLf*waste/stock):0;
    var courses=course?Math.ceil((c.boardDirection==='depth'?w:d)/course):0;
    var jSpan=c.boardDirection==='depth'?w:d,jRun=c.boardDirection==='depth'?d:w;
    var jLines=jSpan&&jRun?Math.ceil(jRun*12/(Number(c.joistSpacing)||16))+1:0;
    var jStock=jSpan>0&&jSpan<=20?even(jSpan):Number(c.joistStock)||12;
    var jPieces=jSpan<=20?jLines:Math.ceil(jLines*jSpan*waste/jStock);
    var beamLf=beams.reduce(function(n,q){return n+len(q)},0),beamDrawn=beamLf>0;
    if(!beamDrawn)beamLf=jRun; /* one beam across, until the person draws it */
    var ply=Math.max(1,Number(c.beamPly)||2);
    var bStock=beamLf>0&&beamLf<=20?even(beamLf):16,bPieces=beamLf?Math.ceil(beamLf/bStock)*ply:0;
    var footDrawn=foots.length>0,footN=footDrawn?foots.length:(beamLf?Math.max(2,Math.ceil(beamLf/8)+1):0);
    var stairSteps=stairs.reduce(function(n,x){return n+Math.max(1,Math.round(Number(x.steps)||4))},0);
    var treadLf=stairs.reduce(function(n,x){return n+Math.max(1,Math.round(Number(x.steps)||4))*Math.max(1,Number(x.width)||4)*2},0)*waste;
    var stringers=stairs.reduce(function(n,x){var wd=Math.max(1,Number(x.width)||4);return n+Math.max(3,Math.ceil(wd*12/16)+1)},0);
    var screws=Math.ceil(courses*jLines*2*1.05/50)*50;
    return {c:c,has:sides.length>0,closed:closed,area:area,w:w,d:d,perim:perim,ledger:ledger,rim:rim,
      boards:boards,stock:stock,deckLf:deckLf*waste,courses:courses,
      fasciaLf:fasciaLf,fasciaBoards:Math.ceil(fasciaLf*waste/12),
      jLines:jLines,jStock:jStock,jPieces:jPieces,jSpan:jSpan,
      beamLf:beamLf,beamDrawn:beamDrawn,bStock:bStock,bPieces:bPieces,ply:ply,
      foots:footN,footDrawn:footDrawn,bags:Math.ceil(footN*(Number(c.concretePerFooting)||2)),
      hangers:jLines,screws:screws,ledgerBolts:ledger?Math.ceil(ledger*12/16)*2:0,
      rimPieces:rim?Math.ceil(rim*waste/(jStock||12)):0,ledgerPieces:ledger?Math.ceil(ledger/(ledger<=20?even(ledger):16)):0,ledgerStock:ledger<=20&&ledger>0?even(ledger):16,
      railLf:railLf,railSections:Math.ceil(railLf/6),railPosts:railLf?Math.max(2,Math.ceil(railLf/6)+1):0,
      stairs:stairs.length,stairSteps:stairSteps,treadBoards:treadLf?Math.ceil(treadLf/(stock||16)):0,stringers:stringers};
  }

  function rows(m){
    var c=m.c,S=[],EX='exact',ES='estimated';
    function sec(t,list){S.push({t:t,rows:list.filter(Boolean)})}
    function row(name,qty,kind,note){return {n:name,q:qty,k:kind,note:note||''}}
    var ft=T('ft','pés','pies'),pcs=T('pcs','peças','piezas');
    var dp=null;try{var dpp=window.DBPRO_DECKPREP&&window.DBPRO_DECKPREP.plan();if(dpp&&!dpp.empty)dp=dpp.tot}catch(e){dp=null}
    var ins=null;try{ins=window.DBPRO_STRUCT&&window.DBPRO_STRUCT.inspect?window.DBPRO_STRUCT.inspect():null;if(ins&&!ins.ok)ins=null}catch(e){ins=null}
    sec(T('Decking and trim','Piso e acabamento','Piso y acabado'),[
      row(T('Deck boards '+m.stock+' ft','Tábuas do piso de '+m.stock+' pés','Tablas del piso de '+m.stock+' pies'),m.boards+' '+pcs,m.closed?ES:ES,T(r1(m.deckLf)+' lin ft with '+c.waste+'% waste',r1(m.deckLf)+' pés lineares com '+c.waste+'% de sobra',r1(m.deckLf)+' pies lineales con '+c.waste+'% de sobra')),
      row(T('Fascia boards 12 ft','Tábuas de fascia de 12 pés','Tablas de fascia de 12 pies'),m.fasciaBoards+' '+pcs,ES,r1(m.fasciaLf)+' '+T('lin ft','pés lineares','pies lineales')),
      (dp&&dp.pfFt>0)?row(T('Border boards (picture frame)','Tábuas da moldura (picture frame)','Tablas del marco (picture frame)'),Math.ceil(dp.pfFt)+' '+T('lin ft','pés lineares','pies lineales'),EX,T('Already inside the deck area: fewer field boards are needed.','Já está dentro da área do piso: sobram menos tábuas do meio.','Ya está dentro del área del piso: se necesitan menos tablas del centro.')):null,
      (dp&&dp.divFt>0)?row(T('Divider boards (breaker)','Tábuas do divisor (breaker)','Tablas del divisor (breaker)'),Math.ceil(dp.divFt)+' '+T('lin ft','pés lineares','pies lineales'),EX,''):null,
      m.stairs?row(T('Stair tread boards','Tábuas dos degraus da escada','Tablas de los escalones'),m.treadBoards+' '+pcs,ES,m.stairSteps+' '+T('steps','degraus','escalones')):null]);
    sec(T('Frame','Estrutura','Estructura'),[
      m.ledger?row(T('Ledger board '+m.ledgerStock+' ft','Ledger (na casa) de '+m.ledgerStock+' pés','Ledger (en la casa) de '+m.ledgerStock+' pies'),m.ledgerPieces+' '+pcs,ES,r1(m.ledger)+' '+T('lin ft along the house','pés lineares ao longo da casa','pies lineales a lo largo de la casa')):null,
      row(T('Joists '+m.jStock+' ft','Vigotas (joists) de '+m.jStock+' pés','Viguetas (joists) de '+m.jStock+' pies'),m.jPieces+' '+pcs,ES,T('every '+c.joistSpacing+'″ on centre, span '+r1(m.jSpan)+' ft','a cada '+c.joistSpacing+'″ de centro a centro, vão de '+r1(m.jSpan)+' pés','cada '+c.joistSpacing+'″ de centro a centro, luz de '+r1(m.jSpan)+' pies')),
      m.rim?row(T('Rim joists '+m.jStock+' ft','Rim (contorno) de '+m.jStock+' pés','Rim (contorno) de '+m.jStock+' pies'),m.rimPieces+' '+pcs,ES,r1(m.rim)+' '+T('lin ft','pés lineares','pies lineales')):null,
      (dp&&dp.joists)?row(T('Extra joists for the border and divider','Vigotas extras para moldura e divisor','Viguetas extra para marco y divisor'),dp.joists+' '+pcs,EX,T(Math.ceil(dp.joistFt)+' lin ft, the longest '+r1(dp.joistMax)+' ft',Math.ceil(dp.joistFt)+' pés lineares, a maior com '+r1(dp.joistMax)+' pés',Math.ceil(dp.joistFt)+' pies lineales, la mayor de '+r1(dp.joistMax)+' pies')):null,
      (dp&&(dp.blocks||dp.corners||dp.lineFt>0))?row(T('Blocking for the border and divider','Blocos para moldura e divisor','Bloques para marco y divisor'),(dp.blocks+dp.corners)+' '+pcs,EX,T('one every 16″','um a cada 16″','uno cada 16″')+(dp.lineFt>0?' + '+Math.ceil(dp.lineFt)+' '+T('lin ft under the angled border','pés lineares embaixo da moldura inclinada','pies lineales bajo el marco inclinado'):'')):null,
      row(T('Beam boards '+m.bStock+' ft','Tábuas da viga de '+m.bStock+' pés','Tablas de la viga de '+m.bStock+' pies'),m.bPieces+' '+pcs,m.beamDrawn?EX:ES,m.beamDrawn?T(r1(m.beamLf)+' lin ft drawn, '+m.ply+' boards thick',r1(m.beamLf)+' pés lineares desenhados, '+m.ply+' tábuas de espessura',r1(m.beamLf)+' pies lineales dibujados, '+m.ply+' tablas de espesor'):T('One beam across, '+m.ply+' boards thick. Draw the beams for the exact number.','Uma viga atravessando, com '+m.ply+' tábuas de espessura. Desenhe as vigas para o número exato.','Una viga atravesando, de '+m.ply+' tablas de espesor. Dibuja las vigas para el número exacto.')),
      row(T('Posts and footings','Postes e sapatas','Postes y zapatas'),String(m.foots),m.footDrawn?EX:ES,m.footDrawn?'':T('About one every 8 ft of beam. Draw the footings for the exact number.','Cerca de uma a cada 8 pés de viga. Desenhe as sapatas para o número exato.','Cerca de una cada 8 pies de viga. Dibuja las zapatas para el número exacto.')),
      row(T('Concrete bags','Sacos de concreto','Sacos de concreto'),String(m.bags),m.footDrawn?EX:ES,c.concretePerFooting+' '+T('per footing','por sapata','por zapata')),
      m.stairs?row(T('Stair stringers 2×12','Longarinas da escada 2×12','Zancas de la escalera 2×12'),m.stringers+' '+pcs,ES,T('One every 16″ of stair width','Uma a cada 16″ de largura da escada','Una cada 16″ de ancho de la escalera')):null]);
    sec(T('Hardware','Ferragens','Herrajes'),[
      row(T('Joist hangers','Suportes de vigota (joist hangers)','Soportes de vigueta (joist hangers)'),String(ins&&ins.hangers?ins.hangers:m.hangers),ins&&ins.joistsDrawn?EX:ES,T('One per joist at the ledger','Um por vigota, no ledger','Uno por vigueta, en el ledger')),
      (ins&&ins.ties)?row(T('Hurricane ties (joist to beam)','Hurricane ties (vigota na viga)','Hurricane ties (vigueta a viga)'),String(ins.ties),ins.joistsDrawn?EX:ES,T('One per joist on each beam','Um por vigota em cada viga','Uno por vigueta en cada viga')):null,
      (ins&&ins.posts)?row(T('Post caps and post bases','Post caps e post bases','Post caps y post bases'),ins.posts+' + '+ins.posts,EX,T('One cap and one base per post','Um cap e uma base por poste','Un cap y una base por poste')):null,
      (ins&&ins.lateral)?row(T('Lateral hold-down ties, 1,500 lb','Tirantes laterais (hold-down) de 1.500 lb','Tensores laterales (hold-down) de 1.500 lb'),String(ins.lateral),EX,T('One near each end of the deck','Um perto de cada ponta do deck','Uno cerca de cada extremo del deck')):null,
      row(T('Deck screws','Parafusos do piso','Tornillos del piso'),'≈ '+m.screws,ES,T('2 per board at every joist','2 por tábua em cada vigota','2 por tabla en cada vigueta')),
      (ins&&ins.ledger)?row(T('Ledger fasteners, 1/2″','Fixadores do ledger, 1/2″','Fijadores del ledger, 1/2″'),ins.ledger.nLag+' lag / '+ins.ledger.nBolt+' bolts',EX,T('Lag screws every '+ins.ledger.lag+'″ or through-bolts every '+ins.ledger.bolt+'″, in 2 staggered rows, with washers','Lag screws a cada '+ins.ledger.lag+'″ ou bolts passantes a cada '+ins.ledger.bolt+'″, em 2 fileiras alternadas, com arruelas','Lag screws cada '+ins.ledger.lag+'″ o pernos pasantes cada '+ins.ledger.bolt+'″, en 2 filas alternadas, con arandelas')):(m.ledgerBolts?row(T('Ledger structural screws','Parafusos estruturais do ledger','Tornillos estructurales del ledger'),'≈ '+m.ledgerBolts,ES,T('2 rows, one every 16″','2 fileiras, um a cada 16″','2 filas, uno cada 16″')):null)]);
    if(m.railLf>0)sec(T('Railing','Guarda-corpo','Baranda'),[
      row(T('Railing length','Comprimento do guarda-corpo','Largo de la baranda'),r1(m.railLf)+' '+T('lin ft','pés lineares','pies lineales'),EX),
      row(T('6 ft sections','Seções de 6 pés','Secciones de 6 pies'),String(m.railSections),ES),
      row(T('Railing posts','Postes do guarda-corpo','Postes de la baranda'),String(m.railPosts),ES)]);
    return S;
  }
  function badge(k){return k==='exact'?'<em class="ex">'+T('from the drawing','pelo desenho','por el dibujo')+'</em>':'<em class="es" translate="no">'+T('approximate','aproximado','aproximado')+'</em>'}
  function text(m){
    var L=['DB Pro — '+T('Material list','Lista de materiais','Lista de materiales'),T('Deck','Deck','Deck')+': '+r1(m.w)+' × '+r1(m.d)+' ft · '+r1(m.area)+' sq ft',''];
    rows(m).forEach(function(s){L.push(s.t.toUpperCase());s.rows.forEach(function(r){L.push('• '+r.n+': '+r.q)});L.push('')});
    L.push(T('Quantities are estimates. Check spans, code and the supplier before buying.','As quantidades são estimativas. Confira vãos, código e o fornecedor antes de comprar.','Las cantidades son estimaciones. Revisa luces, código y el proveedor antes de comprar.'));
    return L.join('\n');
  }
  function body(m){
    if(!m.has)return '<p class="mt-empty">'+T('Draw the deck first. The list is calculated from the drawing.','Desenhe o deck primeiro. A lista é calculada pelo desenho.','Dibuja el deck primero. La lista se calcula por el dibujo.')+'</p>';
    var c=m.c,h='<div class="mt-sum"><div><small>'+T('Area','Área','Área')+'</small><b>'+r1(m.area)+' sq ft</b></div><div><small>'+T('Size','Tamanho','Tamaño')+'</small><b>'+r1(m.w)+' × '+r1(m.d)+' ft</b></div><div><small>'+T('Perimeter','Perímetro','Perímetro')+'</small><b>'+r1(m.perim)+' ft</b></div></div>';
    if(!m.closed)h+='<p class="mt-warn">'+T('The shape is not closed, so the area is approximate (width × depth).','O formato não está fechado, então a área é aproximada (largura × profundidade).','La forma no está cerrada, así que el área es aproximada (ancho × fondo).')+'</p>';
    rows(m).forEach(function(s){h+='<section><h4>'+esc(s.t)+'</h4>';s.rows.forEach(function(r){h+='<div class="mt-row"><div><b>'+esc(r.n)+'</b> '+badge(r.k)+(r.note?'<small>'+esc(r.note)+'</small>':'')+'</div><span>'+esc(r.q)+'</span></div>'});h+='</section>'});
    function opt(v,cur,label){return '<option value="'+v+'"'+(String(cur)===String(v)?' selected':'')+'>'+label+'</option>'}
    h+='<details class="mt-set"><summary>'+T('Change how it is calculated','Mudar como é calculado','Cambiar cómo se calcula')+'</summary><div class="mt-grid">'
      +'<label><span>'+T('Joist spacing','Distância entre vigotas','Distancia entre viguetas')+'</span><select data-mat="joistSpacing">'+opt(12,c.joistSpacing,'12″')+opt(16,c.joistSpacing,'16″')+opt(24,c.joistSpacing,'24″')+'</select></label>'
      +'<label><span>'+T('Waste','Sobra','Sobra')+'</span><select data-mat="waste">'+opt(5,c.waste,'5%')+opt(10,c.waste,'10%')+opt(15,c.waste,'15%')+'</select></label>'
      +'<label><span>'+T('Deck board width','Largura da tábua do piso','Ancho de la tabla del piso')+'</span><select data-mat="boardWidth">'+opt(3.5,c.boardWidth,'3 1/2″')+opt(5.5,c.boardWidth,'5 1/2″')+'</select></label>'
      +'<label><span>'+T('Boards run','As tábuas correm','Las tablas corren')+'</span><select data-mat="boardDirection">'+opt('auto',c.boardDirection,T('along the house','ao longo da casa','a lo largo de la casa'))+opt('depth',c.boardDirection,T('out from the house','saindo da casa','saliendo de la casa'))+'</select></label>'
      +'<label><span>'+T('Beam thickness','Espessura da viga','Espesor de la viga')+'</span><select data-mat="beamPly">'+opt(2,c.beamPly,T('2 boards','2 tábuas','2 tablas'))+opt(3,c.beamPly,T('3 boards','3 tábuas','3 tablas'))+'</select></label>'
      +'<label><span>'+T('Concrete bags per footing','Sacos de concreto por sapata','Sacos de concreto por zapata')+'</span><select data-mat="concretePerFooting">'+opt(1,c.concretePerFooting,'1')+opt(2,c.concretePerFooting,'2')+opt(3,c.concretePerFooting,'3')+opt(4,c.concretePerFooting,'4')+'</select></label>'
      +'</div></details>';
    h+='<p class="mt-note">'+T('Lumber sizes (2×8, 2×10…) depend on the span and on your local code: the list gives lengths and quantities. Check everything before buying.','As bitolas (2×8, 2×10…) dependem do vão e do código local: a lista dá comprimentos e quantidades. Confira tudo antes de comprar.','Las secciones (2×8, 2×10…) dependen de la luz y del código local: la lista da largos y cantidades. Revisa todo antes de comprar.')+'</p>';
    return h;
  }
  function paint(){
    var b=$('dbp27MatBody');if(!b)return;var m=calc();b.innerHTML=body(m);
    var a=$('dbp27MatActions');if(a)a.style.display=m.has?'':'none';
    try{localStorage.setItem('dbproLastMaterialList',JSON.stringify({date:new Date().toISOString(),version:'p8427',text:text(m)}))}catch(_){}
  }
  function close(){printDone();['dbp27Mat','dbproMaterialModal'].forEach(function(i){var e=$(i);if(e&&e.parentNode)e.parentNode.removeChild(e)})}
  function printDone(){document.body.classList.remove('dbp27-mat-print');var s=$('dbp27MatPrintCss');if(s&&s.parentNode)s.parentNode.removeChild(s)}
  function printPrep(){
    if(!$('dbp27Mat'))return false;printDone();
    var s=document.createElement('style');s.id='dbp27MatPrintCss';
    s.textContent='@page{size:8.5in 11in!important;margin:.6in!important}@media print{html,body{background:#fff!important;height:auto!important;overflow:visible!important}body.dbp27-mat-print>*:not(#dbp27Mat):not(style){display:none!important}body.dbp27-mat-print #dbp27Mat{position:static!important;display:block!important;background:#fff!important;visibility:visible!important;padding:0!important}body.dbp27-mat-print #dbp27Mat *{visibility:visible!important}body.dbp27-mat-print #dbp27Mat .mt-sheet{max-height:none!important;overflow:visible!important;border-radius:0!important;box-shadow:none!important;padding:0!important;width:auto!important}body.dbp27-mat-print #dbp27Mat .no-print,body.dbp27-mat-print #dbp27Mat .mt-actions,body.dbp27-mat-print #dbp27Mat details{display:none!important}body.dbp27-mat-print #dbp27Mat .mt-sheet{display:block!important}body.dbp27-mat-print #dbp27Mat #dbp27MatBody>*{margin-bottom:10px}body.dbp27-mat-print #dbp27Mat section,body.dbp27-mat-print #dbp27Mat .mt-row{break-inside:avoid}body.dbp27-mat-print #dbp27Mat em,body.dbp27-mat-print #dbp27Mat .mt-sum div{-webkit-print-color-adjust:exact;print-color-adjust:exact}}';
    document.body.appendChild(s);document.body.classList.add('dbp27-mat-print');return true;
  }
  function open(){
    close();
    var el=document.createElement('div');el.id='dbp27Mat';
    el.innerHTML='<div class="mt-sheet" role="dialog" aria-modal="true"><div class="mt-head"><div><b>'+T('Material list','Lista de materiais','Lista de materiales')+'</b><small>'+T('Calculated from your drawing','Calculada pelo seu desenho','Calculada por tu dibujo')+'</small></div><button type="button" class="no-print" id="dbp27MatClose" aria-label="'+T('Close','Fechar','Cerrar')+'">✕</button></div><div id="dbp27MatBody"></div>'
      +'<div class="mt-actions no-print" id="dbp27MatActions"><button type="button" id="dbp27MatCopy">'+T('Copy','Copiar','Copiar')+'</button><button type="button" id="dbp27MatShare">'+T('Send','Enviar','Enviar')+'</button><button type="button" class="p" id="dbp27MatPdf">PDF</button></div></div>';
    document.body.appendChild(el);paint();
    el.addEventListener('click',function(ev){if(ev.target===el)close()});
    $('dbp27MatClose').onclick=close;
    el.addEventListener('change',function(ev){var t=ev.target,k=t.getAttribute&&t.getAttribute('data-mat');if(!k)return;var c=cfg();c[k]=k==='boardDirection'?t.value:Number(t.value);saveCfg(c);var open=!!el.querySelector('details[open]');paint();if(open){var d=el.querySelector('details');if(d)d.open=true}});
    $('dbp27MatCopy').onclick=function(){var t=text(calc());window.__dbp27LastMatText=t;try{navigator.clipboard.writeText(t).then(function(){toast(T('List copied','Lista copiada','Lista copiada'))},function(){})}catch(_){}};
    $('dbp27MatShare').onclick=function(){var t=text(calc());window.__dbp27LastMatText=t;if(navigator.share){navigator.share({title:T('Material list','Lista de materiais','Lista de materiales'),text:t}).catch(function(){});return}try{navigator.clipboard.writeText(t);toast(T('Copied. Paste it in a message.','Copiado. Cole em uma mensagem.','Copiado. Pégalo en un mensaje.'))}catch(_){}};
    $('dbp27MatPdf').onclick=function(){if(!printPrep())return;var once=function(){window.removeEventListener('afterprint',once);printDone()};window.addEventListener('afterprint',once);setTimeout(function(){try{window.print()}catch(_){printDone()}},80)};
  }
  function init(){window.dbproOpenMaterialList=open;window.dbproRefreshMaterialList=paint}
  window.DBPRO_MATERIALS={calc:calc,open:open,text:function(){return text(calc())},printPrep:printPrep,printDone:printDone};
  if(document.readyState==='complete')setTimeout(init,0);else window.addEventListener('load',function(){setTimeout(init,0)});
  [800,2500].forEach(function(t){setTimeout(init,t)});
})();
