/* DB Pro - Stair drawing (P84.27.12)
   Phone-first sheet: one big side view with only the overall measures, two zoomed
   details (step and base cut), a numbered legend, and - for the enlarged view,
   PNG and print - a full information table underneath.
   Geometry comes untouched from DBProStairConstructionCore. */
(function(global){
'use strict';
function $(id){return document.getElementById(id)}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function n2(v){return (Math.round(Number(v)*100)/100).toString()}
function uiLang(){var l='en';try{l=(typeof global.stairUiLang==='function'?global.stairUiLang():(global.currentLang||'en')).toLowerCase()}catch(e){}return l.indexOf('pt')===0?'pt':l.indexOf('es')===0?'es':'en'}
function fmt(v){var t;try{t=typeof global.formatImperialInches==='function'?global.formatImperialInches(Number(v)||0):n2(v)+'"'}catch(e){t=n2(v)+'"'}return String(t).replace(/^0\s+(?=\d+\/)/,'')}
function ftIn(inches){try{if(typeof global.formatFeetInchesFraction==='function')return String(global.formatFeetInchesFraction(Number(inches)||0)).replace(/'/g,'′').replace(/"/g,'″')}catch(e){}return fmt(inches)}
/* stairDrawingReversed / stairCarpenterMode are top-level `let`s of the calculator script */
function flag(name){try{if(name==='stairDrawingReversed')return stairDrawingReversed;if(name==='stairCarpenterMode')return stairCarpenterMode}catch(e){}return undefined}
function copy(){var L=uiLang(),D={
 pt:{title:'ESCADA — VISTA LATERAL',titleC:'LONGARINA — MARCAÇÃO DE CORTE',risers:'espelhos',treads:'pisadas',totalRise:'ALTURA TOTAL',totalRun:'AVANÇO TOTAL',detA:'DETALHE A — DEGRAU',detAc:'DETALHE A — MARCAÇÃO',detB:'DETALHE B — BASE DA LONGARINA',rise:'Espelho',run:'Pisada',cut:'Corte da longarina',finished:'Altura acabada',legend:'LEGENDA',
  l1:'Tábua do deck',l2:'Fascia',l3:'Pisada',l3b:'2 tábuas de 5 1/2″, vão de 1/4″',l4:'Espelho (tábua de fechamento)',l5:'Longarina 2×12 tratada',l6:'Patamar / piso acabado',l6b:'nivelado',pcs:'peças',
  info:'INFORMAÇÕES DA ESCADA',geometry:'GEOMETRIA',stringerH:'LONGARINA E MATERIAIS',frame:'Altura medida do frame',deckT:'Espessura da tábua do deck',total:'Altura total acabada',nR:'Quantidade de espelhos',nT:'Quantidade de pisadas',riseH:'Altura de cada espelho',runD:'Profundidade da pisada',totalRunL:'Avanço total',angle:'Inclinação',width:'Largura da escada',
  stock:'Madeira',qty:'Quantidade de longarinas',spacing:'Espaçamento máximo',slope:'Comprimento inclinado',minBoard:'Comprar peças de',cuts:'Cortes por longarina',bottom:'Corte inferior (no chão)',treadT:'Espessura do forro da pisada',throat:'Garganta mínima',treadLF:'Material das pisadas',
  note:'Confira o código de construção local, o patamar, as fixações e todas as medidas na obra antes de cortar.',made:'Gerado pelo DB Pro',oc:'entre eixos'},
 es:{title:'ESCALERA — VISTA LATERAL',titleC:'ZANCA — TRAZADO DE CORTE',risers:'contrahuellas',treads:'huellas',totalRise:'ALTURA TOTAL',totalRun:'RECORRIDO TOTAL',detA:'DETALLE A — PELDAÑO',detAc:'DETALLE A — TRAZADO',detB:'DETALLE B — BASE DE LA ZANCA',rise:'Contrahuella',run:'Huella',cut:'Corte de la zanca',finished:'Altura terminada',legend:'LEYENDA',
  l1:'Tabla del deck',l2:'Fascia',l3:'Huella',l3b:'2 tablas de 5 1/2″, separación de 1/4″',l4:'Contrahuella (tabla de cierre)',l5:'Zanca 2×12 tratada',l6:'Descanso / piso terminado',l6b:'nivelado',pcs:'piezas',
  info:'INFORMACIÓN DE LA ESCALERA',geometry:'GEOMETRÍA',stringerH:'ZANCA Y MATERIALES',frame:'Altura medida del frame',deckT:'Espesor de la tabla del deck',total:'Altura total terminada',nR:'Cantidad de contrahuellas',nT:'Cantidad de huellas',riseH:'Altura de cada contrahuella',runD:'Profundidad de la huella',totalRunL:'Recorrido total',angle:'Inclinación',width:'Ancho de la escalera',
  stock:'Madera',qty:'Cantidad de zancas',spacing:'Separación máxima',slope:'Longitud inclinada',minBoard:'Comprar piezas de',cuts:'Cortes por zanca',bottom:'Corte inferior (en el suelo)',treadT:'Espesor del acabado de la huella',throat:'Garganta mínima',treadLF:'Material de las huellas',
  note:'Verifique el código local, el descanso, las fijaciones y todas las medidas en obra antes de cortar.',made:'Generado por DB Pro',oc:'entre ejes'},
 en:{title:'STAIR — SIDE VIEW',titleC:'STRINGER — CUT LAYOUT',risers:'risers',treads:'treads',totalRise:'TOTAL RISE',totalRun:'TOTAL RUN',detA:'DETAIL A — STEP',detAc:'DETAIL A — LAYOUT',detB:'DETAIL B — STRINGER BASE',rise:'Rise',run:'Run',cut:'Stringer cut',finished:'Finished height',legend:'LEGEND',
  l1:'Deck board',l2:'Fascia',l3:'Tread',l3b:'two 5 1/2″ boards, 1/4″ gap',l4:'Riser (closing board)',l5:'2×12 treated stringer',l6:'Landing / finished grade',l6b:'level',pcs:'pcs',
  info:'STAIR INFORMATION',geometry:'GEOMETRY',stringerH:'STRINGER & MATERIALS',frame:'Measured frame height',deckT:'Deck board thickness',total:'Finished total rise',nR:'Number of risers',nT:'Number of treads',riseH:'Height of each riser',runD:'Tread depth',totalRunL:'Total run',angle:'Pitch',width:'Stair width',
  stock:'Lumber',qty:'Number of stringers',spacing:'Maximum spacing',slope:'Sloped length',minBoard:'Buy boards of',cuts:'Cuts per stringer',bottom:'Bottom cut (at ground)',treadT:'Tread finish thickness',throat:'Minimum throat',treadLF:'Tread material',
  note:'Verify local code, the landing, the attachments and every field measurement before cutting.',made:'Made with DB Pro',oc:'on center'}
 };return D[L]||D.en}

var INK='#0F1B2D',MUTED='#475569',LINE='#CBD5E1',BRAND='#E07800',NAVY='#16243A';
var FONT='Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif';

/* opts (optional): {host, title, topLabel, bottomLabel, uid} - used to draw each flight of a stair with a landing */
function render(raw,opts){
 opts=opts||{};var uid=opts.uid||'';
 var host=opts.host||$('stPreview');if(!host||!raw||raw.valid===false)return;
 var core=global.DBProStairConstructionCore;if(!core)return;
 var doc=core.build(raw),I=doc.input,G=doc.geometry,C=copy();
 if(!doc.valid){host.innerHTML='<div style="padding:24px;color:#991b1b;font-weight:700">Invalid stair geometry: '+esc(doc.errors.join(', '))+'</div>';return}
 var mir=flag('stairDrawingReversed')===false, carp=flag('stairCarpenterMode')===true;
 var W=1000,out=[],defs=[];
 function line(x1,y1,x2,y2,sw,color,dash){out.push('<line x1="'+n2(x1)+'" y1="'+n2(y1)+'" x2="'+n2(x2)+'" y2="'+n2(y2)+'" stroke="'+(color||INK)+'" stroke-width="'+(sw||2)+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+' stroke-linecap="round"/>')}
 function text(x,y,t,size,weight,anchor,color){out.push('<text x="'+n2(x)+'" y="'+n2(y)+'" font-family="'+FONT+'" font-size="'+(size||30)+'" font-weight="'+(weight||600)+'" text-anchor="'+(anchor||'start')+'" fill="'+(color||INK)+'">'+esc(t)+'</text>')}
 function tw(t,size){return String(t).length*size*.56}
 function tagW(value,caption){return Math.max(tw(value,36)+30,caption?tw(caption,20)*1.16+30:0)}
 function tag(cx,cy,value,caption){ /* measure label: white plate, big number, small caption above */
  var w=tagW(value,caption),h=caption?74:52;
  out.push('<rect x="'+n2(cx-w/2)+'" y="'+n2(cy-h/2)+'" width="'+n2(w)+'" height="'+h+'" rx="10" fill="#fff" stroke="'+INK+'" stroke-width="2"/>');
  if(caption){text(cx,cy-12,caption,20,700,'middle',MUTED);text(cx,cy+24,value,36,800,'middle')}else text(cx,cy+13,value,36,800,'middle');
  return w}
 function tick(x,y,vertical){if(vertical)line(x-12,y,x+12,y,3);else line(x,y-12,x,y+12,3)}
 function balloon(n,bx,by,ax,ay){line(bx,by,ax,ay,2,INK);out.push('<circle cx="'+n2(ax)+'" cy="'+n2(ay)+'" r="5" fill="'+INK+'"/><circle cx="'+n2(bx)+'" cy="'+n2(by)+'" r="23" fill="'+NAVY+'"/>');text(bx,by+10,n,28,800,'middle','#fff')}

 /* ---- model, in inches, y up; drawn once and reused by the main view and both details ---- */
 var m=[],LANDW=24,DECKW=20;
 function mrect(x,y,w,h,fill,stroke){m.push('<rect x="'+n2(x)+'" y="'+n2(y)+'" width="'+n2(w)+'" height="'+n2(h)+'" fill="'+fill+'" stroke="'+stroke+'"/>')}
 var WOOD='#EBD3A6',WOODS='#6B4A1F',FRAME='#DDBD86',BOARD='#9A5A28',BOARDS='#4A2A12',TRIM='#F4EFE6',TRIMS='#6B6258';
 mrect(G.landing.x,G.landing.y,LANDW,G.landing.height,'#D5D8DC','#7C838B');
 m.push('<polygon points="'+G.stringer.polygon.map(function(p){return n2(p.x)+','+n2(p.y)}).join(' ')+'" fill="'+WOOD+'" stroke="'+WOODS+'" stroke-linejoin="round"/>');
 mrect(-DECKW,I.totalRise-I.deckThickness-I.joistDepth,DECKW,I.joistDepth,FRAME,WOODS);
 mrect(G.deck.rim.x,G.deck.rim.y,G.deck.rim.width,G.deck.rim.height,WOOD,WOODS);
 if(!carp){
  mrect(-DECKW,I.totalRise-I.deckThickness,DECKW,I.deckThickness,BOARD,BOARDS);
  mrect(-I.fasciaThickness,G.deck.rim.y,I.fasciaThickness,G.deck.rim.height,TRIM,TRIMS);
  G.risers.forEach(function(r){mrect(r.x,r.bottomY,r.width,r.height,TRIM,TRIMS)});
  G.treads.forEach(function(t){
   if(I.boardCount===2){mrect(t.x,t.y-I.deckThickness,I.boardWidth,I.deckThickness,BOARD,BOARDS);mrect(t.x+I.boardWidth+I.boardGap,t.y-I.deckThickness,t.width-I.boardWidth-I.boardGap,I.deckThickness,BOARD,BOARDS)}
   else mrect(t.x,t.y-I.deckThickness,t.width,I.deckThickness,BOARD,BOARDS)});
 }
 defs.push('<g id="stM'+uid+'">'+m.join('')+'</g>');
 function place(ox,gy,s,clipId){ /* draws the model; returns the inch-to-sheet mapping */
  var tr='translate('+n2(ox)+','+n2(gy)+') scale('+n2(mir?-s:s)+','+n2(-s)+')';
  out.push((clipId?'<g clip-path="url(#'+clipId+')">':'<g>')+'<g transform="'+tr+'" stroke-width="'+n2(2.2/s)+'"><use href="#stM'+uid+'"/></g></g>');
  return {X:function(x){return ox+(mir?-1:1)*x*s},Y:function(y){return gy-y*s},s:s}}
 var dir=mir?-1:1;

 /* ---- header ---- */
 var cutRise=G.bottomStructuralRise, nStr=Math.max(2,Math.round(Number(raw.stringers)||0)||Math.ceil(I.width/12)+1);
 var spacing=nStr>1?I.width/(nStr-1):I.width;
 var boardFt=Math.ceil((G.stringerLength+6)/24)*2; /* sloped length plus 6 in of margin, rounded up to stock lengths */
 text(40,62,opts.title||(carp?C.titleC:C.title),38,800);
 text(40,104,I.risers+' '+C.risers+' × '+fmt(I.unitRise)+'   ·   '+I.treads+' '+C.treads+' × '+fmt(I.unitRun)+'   ·   '+G.angleDeg.toFixed(1)+'°',26,600,'start',MUTED);
 line(40,126,960,126,3,INK);

 /* ---- main side view: only the two overall measures ---- */
 var landRight=Math.max(I.totalRun,G.landing.x+LANDW), spanX=DECKW+landRight, below=-G.landing.y;
 var availW=920-190, s=Math.min(availW/spanX,660/(I.totalRise+below),16);
 var top=150, gy=top+84+I.totalRise*s;
 var usedW=spanX*s+190, left=40+(920-usedW)/2;
 var ox=mir?(W-(left+DECKW*s)):(left+DECKW*s);
 var M=place(ox,gy,s);
 line(M.X(-DECKW-3),gy,M.X(landRight+5),gy,2,'#7C838B','10 8');
 var xr=M.X(landRight)+dir*98, yTop=M.Y(I.totalRise), yMid=(yTop+gy)/2;
 line(M.X(0)+dir*6,yTop,xr+dir*14,yTop,1.6,MUTED,'6 7');line(xr,yTop,xr,gy,3);tick(xr,yTop,true);tick(xr,gy,true);
 tag(xr,yMid,fmt(I.totalRise),C.totalRise);
 var yd=gy+below*s+70;
 line(M.X(0),gy+8,M.X(0),yd+14,1.6,MUTED,'6 7');line(M.X(I.totalRun),gy+below*s+6,M.X(I.totalRun),yd+14,1.6,MUTED,'6 7');
 line(M.X(0),yd,M.X(I.totalRun),yd,3);tick(M.X(0),yd,false);tick(M.X(I.totalRun),yd,false);
 tag((M.X(0)+M.X(I.totalRun))/2,yd,fmt(I.totalRun),C.totalRun);
 /* numbered callouts */
 var kT=Math.min(I.treads-1,1), kR=Math.min(I.treads-1,Math.max(0,Math.floor(I.treads*.6)));
 if(!carp){
  balloon(1,M.X(-DECKW*.6),yTop-52,M.X(-DECKW*.6),M.Y(I.totalRise-I.deckThickness/2));
  balloon(2,M.X(-I.fasciaThickness/2)-dir*8,M.Y(I.totalRise-I.deckThickness-I.joistDepth)+58,M.X(-I.fasciaThickness/2),M.Y(I.totalRise-I.deckThickness-I.joistDepth*.6));
  var t3=G.treads[kT];balloon(3,M.X(t3.x+t3.width*.55)+dir*56,M.Y(t3.y)-64,M.X(t3.x+t3.width*.55),M.Y(t3.y-I.deckThickness/2));
  if(kR!==kT||I.treads===1){var r4=G.risers[kR];balloon(4,M.X(r4.x)+dir*88,M.Y(r4.bottomY+r4.height*.5)-30,M.X(r4.x+r4.width/2),M.Y(r4.bottomY+r4.height*.5))}
 }
 var le=G.stringer.lowerEdge,lmx=le[0].x+(le[1].x-le[0].x)*.45,lmy=le[0].y+(le[1].y-le[0].y)*.45;
 balloon(5,M.X(lmx)-dir*58,M.Y(lmy)+62,M.X(lmx)+dir*10,M.Y(lmy)-14);
 balloon(6,M.X(landRight-8)+dir*4,gy+below*s+44,M.X(landRight-8),gy+below*s*.5);
 var y=yd+70;

 /* ---- details: the two measures you mark on the board ---- */
 line(40,y,960,y,2,LINE);y+=20;
 var dH=384,dW=440;
 function detail(x0,title,cxIn,cyIn,sd,shiftX,shiftY,draw,foot){
  out.push('<rect x="'+x0+'" y="'+n2(y)+'" width="'+dW+'" height="'+dH+'" rx="18" fill="#F8FAFC" stroke="'+LINE+'" stroke-width="2"/>');
  text(x0+20,y+40,title,22,800,'start',MUTED);
  var bx=x0+14,by=y+56,bw=dW-28,bh=dH-70-(foot?44:0),id='stC'+uid+x0;
  defs.push('<clipPath id="'+id+'"><rect x="'+bx+'" y="'+n2(by)+'" width="'+bw+'" height="'+n2(bh)+'" rx="10"/></clipPath>');
  var cx=bx+bw/2+shiftX*dir,cy=by+bh/2+shiftY;
  draw(place(cx-dir*cxIn*sd,cy+cyIn*sd,sd,id),function(tx,ty,v,c){var w=tagW(v,c);tx=Math.max(bx+w/2+4,Math.min(bx+bw-w/2-4,tx));tag(tx,ty,v,c)});
  if(foot)text(x0+dW/2,y+dH-22,foot,22,700,'middle',MUTED);
 }
 var xa=mir?520:40, xb=mir?40:520;
 var k=Math.min(I.treads-1,Math.max(0,Math.floor(I.treads/2))), tk=G.treads[k], off=carp?I.deckThickness:0;
 var sdA=Math.min(190/I.unitRun,150/I.unitRise,22);
 detail(xa,carp?C.detAc:C.detA,(k+.5)*I.unitRun,tk.y-off-I.unitRise*.3,sdA,-100,26,function(D,tagIn){
  var x1=D.X(k*I.unitRun),x2=D.X((k+1)*I.unitRun),yt=D.Y(tk.y-off),yb=D.Y(tk.y-off-I.unitRise);
  var yl=yt-30;line(x1,yl,x2,yl,4,BRAND);tick(x1,yl,false);tick(x2,yl,false);
  tagIn((x1+x2)/2,yl-52,fmt(I.unitRun),C.run);
  var xv=x2+dir*40;line(x2+dir*8,yt,xv+dir*12,yt,1.6,MUTED,'6 7');line(x2+dir*8,yb,xv+dir*12,yb,1.6,MUTED,'6 7');
  line(xv,yt,xv,yb,4,BRAND);tick(xv,yt,true);tick(xv,yb,true);
  tagIn(xv+dir*(tagW(fmt(I.unitRise),C.rise)/2+16),(yt+yb)/2,fmt(I.unitRise),C.rise);
 });
 var lastTop=I.unitRise, sdB=Math.min(170/(I.unitRun*.8),170/(I.unitRise+4),22);
 var foot=(!carp&&Math.abs(lastTop-cutRise)>.01)?(fmt(cutRise)+' + '+fmt(lastTop-cutRise)+' = '+fmt(lastTop)+' '+C.finished.toLowerCase()):'';
 detail(xb,C.detB,I.totalRun-I.unitRun*.35,lastTop*.42,sdB,-122,8,function(D,tagIn){
  var xe=D.X(I.totalRun),y0=D.Y(0),yc=D.Y(cutRise);
  var xv=xe+dir*40;line(xe+dir*4,yc,xv+dir*12,yc,1.6,MUTED,'6 7');line(xv,y0,xv,yc,4,BRAND);tick(xv,y0,true);tick(xv,yc,true);
  tagIn(xv+dir*(tagW(fmt(cutRise),C.cut)/2+16),(y0+yc)/2,fmt(cutRise),C.cut);
 },foot);
 y+=dH+26;

 /* ---- legend ---- */
 text(40,y+22,C.legend,22,800,'start',MUTED);y+=44;
 var strItem=[5,C.l5,nStr+' '+C.pcs+' · '+boardFt+' ft'];
 var botItem=[6,opts.bottomLabel||C.l6,C.l6b];
 var items=carp?[strItem,botItem]:[[1,opts.topLabel||C.l1,fmt(I.deckThickness)],[2,C.l2,fmt(I.fasciaThickness)],[3,C.l3,C.l3b],[4,C.l4,fmt(I.riserThickness)],strItem,botItem];
 items.forEach(function(it){
  out.push('<circle cx="62" cy="'+n2(y+18)+'" r="20" fill="'+NAVY+'"/>');text(62,y+27,it[0],24,800,'middle','#fff');
  out.push('<text x="98" y="'+n2(y+28)+'" font-family="'+FONT+'" font-size="28" font-weight="700" fill="'+INK+'">'+esc(it[1])+'<tspan font-size="26" font-weight="500" fill="'+MUTED+'"> — '+esc(it[2])+'</tspan></text>');y+=52});
 var inlineH=y+14;

 /* ---- full sheet only (enlarged view, PNG, print): information table ---- */
 y=inlineH+10;line(40,y,960,y,3,INK);y+=50;text(40,y,C.info,30,800);y+=30;
 function table(x0,title,rows){var yy=y;out.push('<rect x="'+x0+'" y="'+n2(yy)+'" width="440" height="44" rx="8" fill="'+NAVY+'"/>');text(x0+16,yy+30,title,20,800,'start','#fff');yy+=44;
  rows.forEach(function(r,i){if(i%2===0)out.push('<rect x="'+x0+'" y="'+n2(yy)+'" width="440" height="46" fill="#F1F5F9"/>');text(x0+16,yy+31,r[0],21,500,'start',MUTED);text(x0+424,yy+31,r[1],23,800,'end');yy+=46});return yy}
 var yA=table(40,C.geometry,[[C.frame,fmt(I.frameHeight)],[C.deckT,fmt(I.deckThickness)],[C.total,fmt(I.totalRise)],[C.nR,String(I.risers)],[C.nT,String(I.treads)],[C.riseH,fmt(I.unitRise)],[C.runD,fmt(I.unitRun)],[C.totalRunL,fmt(I.totalRun)],[C.angle,G.angleDeg.toFixed(1)+'°'],[C.width,fmt(I.width)]]);
 var yB=table(520,C.stringerH,[[C.stock,'2×12 PT'],[C.qty,String(nStr)],[C.spacing,fmt(Math.round(spacing*16)/16)+' '+C.oc],[C.slope,ftIn(G.stringerLength)],[C.minBoard,boardFt+' ft'],[C.cuts,String(I.risers)],[C.bottom,fmt(cutRise)],[C.treadT,fmt(I.treadThickness)],[C.throat,fmt(G.stringer.minimumThroat)],[C.treadLF,n2(I.treads*I.boardCount*I.width/12)+' LF']]);
 y=Math.max(yA,yB)+26;
 var words=C.note.split(' '),l1=[],l2=[];words.forEach(function(w){if(tw(l1.concat(w).join(' '),22)<860&&!l2.length)l1.push(w);else l2.push(w)});
 out.push('<rect x="40" y="'+n2(y)+'" width="920" height="'+(l2.length?92:64)+'" rx="12" fill="#FFF4E5" stroke="#F3C98B" stroke-width="2"/>');text(60,y+40,l1.join(' '),22,600,'start','#8A4B00');if(l2.length)text(60,y+70,l2.join(' '),22,600,'start','#8A4B00');y+=(l2.length?120:92);
 text(40,y,C.made+' · '+new Date().toLocaleDateString(),20,600,'start',MUTED);
 var fullH=y+30;

 var report=core.invariantReport(doc);
 host.innerHTML='<svg viewBox="0 0 '+W+' '+n2(inlineH)+'" data-full-viewbox="0 0 '+W+' '+n2(fullH)+'" data-inline-height="'+n2(inlineH)+'" width="100%" style="display:block;width:100%;height:auto;background:#fff" role="img" aria-label="'+esc(C.title)+'" data-cad-invariants="'+(report.ok?'pass':'fail')+'"><defs>'+defs.join('')+'</defs><rect x="0" y="0" width="'+W+'" height="'+n2(fullH)+'" fill="#fff"/>'+out.join('')+'</svg>';
 host.style.overflow='hidden';host.setAttribute('data-dbpro-stair-blueprint-version','P84.27.12-phone-sheet');
}
global.DBProStairRenderers=global.DBProStairRenderers||{};
global.DBProStairRenderers.official={version:'P84.27.12',render:render};
setTimeout(function(){try{if(typeof global.stairTools==='function')global.stairTools()}catch(e){}},250);
})(window);
