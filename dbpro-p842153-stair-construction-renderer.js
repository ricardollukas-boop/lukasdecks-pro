(function(global){
'use strict';
function $(id){return document.getElementById(id)}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function clean(v){return Number(v).toFixed(2).replace(/\.00$/,'').replace(/(\.\d)0$/,'$1')}
function uiLang(){var l='en';try{l=(typeof global.stairUiLang==='function'?global.stairUiLang():(global.currentLang||'en')).toLowerCase()}catch(e){}return l.indexOf('pt')===0?'pt':l.indexOf('es')===0?'es':'en'}
function fmt(v){try{return typeof global.formatImperialInches==='function'?global.formatImperialInches(Number(v)||0):clean(v)+'"'}catch(e){return clean(v)+'"'}}
function copy(){var L=uiLang(),D={
 pt:{title:'PLANO TÉCNICO DA ESCADA',sub:'PLANO OF CONSTRUÇÃO · COTAS EM POLEGADAS',risers:'espelhos',treads:'pisadas',deck:'Tábua do deck',deckSub:'espessura',fascia:'Fascia',fasciaSub:'acabamento vertical',over:'Overhang',boards:'2 tábuas de 5 1/2"',gap:'vão de 1/4"',landing:'Patamar / solo acabado',landingSub:'superfície nivelada de apoio',info:'INFORMAÇÕES DA ESCADA',geometry:'GEOMETRIA',materials:'MATERIAIS E DETALHES',calc:'CÁLCULOS E RECOMENDAÇÕES',frame:'Altura medida do frame',deckT:'Espessura da tábua',treadT:'Espessura do forro da pisada',total:'Altura total acabada',rise:'Altura acabada dos espelhos',run:'Profundidade da pisada',totalRun:'Avanço total',slope:'Comprimento inclinado',angle:'Inclinação',width:'Largura da escada',stringers:'Longarinas recomendadas',stringer:'Longarina',bottom:'Último corte da zanca (no chão)',throat:'Garganta mínima',finish:'Acabamento',min:'Comprimento mínimo da 2×12',cuts:'Quantidade de cortes',area:'Área ocupada',project:'PROJETO:',client:'CLIENTE:',notes:'NOTAS:',date:'DATA:',units:'POLEGADAS',ext:'ESCADA EXTERNA',note:'CONFIRA O CÓDIGO LOCAL, O PATAMAR, AS FIXAÇÕES E TODAS AS MEDIDAS EM OBRA ANTES DO CORTE.'},
 es:{title:'PLANO TÉCNICO OF LA ESCALERA',sub:'PLANO OF CONSTRUCCIÓN · COTAS EN PULGADAS',risers:'contrahuellas',treads:'huellas',deck:'Tabla del deck',deckSub:'espesor',fascia:'Fascia',fasciaSub:'acabado vertical',over:'Voladizo',boards:'2 tablas de 5 1/2"',gap:'separación de 1/4"',landing:'Descanso / suelo terminado',landingSub:'superficie nivelada of apoyo',info:'INFORMACIÓN OF LA ESCALERA',geometry:'GEOMETRÍA',materials:'MATERIALES Y DETALLES',calc:'CÁLCULOS Y RECOMENDACIONES',frame:'Altura medida del frame',deckT:'Espesor de la tabla',treadT:'Espesor del acabado de la huella',total:'Altura total terminada',rise:'Altura terminada de contrahuellas',run:'Profundidad de huella',totalRun:'Recorrido total',slope:'Longitud inclinada',angle:'Inclinación',width:'Ancho de escalera',stringers:'Zancas recomendadas',stringer:'Zanca',bottom:'Último corte de la zanca (en el suelo)',throat:'Garganta mínima',finish:'Terminación',min:'Longitud mínima of 2×12',cuts:'Cantidad de cortes',area:'Área ocupada',project:'PROYECTO:',client:'CLIENTE:',notes:'NOTAS:',date:'FECHA:',units:'PULGADAS',ext:'ESCALERA EXTERIOR',note:'VERIFIQUE EL CÓDIGO LOCAL, EL DESCANSO, LAS FIJACIONES Y TODAS LAS MEDIDAS EN OBRA ANTES OF CORTAR.'},
 en:{title:'STAIR CONSTRUCTION PLAN',sub:'TECHNICAL BLUEPRINT · DIMENSIONS IN INCHES',risers:'risers',treads:'treads',deck:'Deck board',deckSub:'thickness',fascia:'Fascia',fasciaSub:'vertical finish board',over:'Overhang',boards:'Two 5 1/2" boards',gap:'1/4" gap',landing:'Landing / finished grade',landingSub:'level bearing surface',info:'STAIR INFORMATION',geometry:'GEOMETRY',materials:'MATERIALS & DETAILS',calc:'CALCULATIONS & RECOMMENDATIONS',frame:'Measured frame height',deckT:'Deck-board thickness',treadT:'Tread finish thickness',total:'Finished total rise',rise:'Finished riser height',run:'Tread depth',totalRun:'Total run',slope:'Sloped length',angle:'Pitch',width:'Stair width',stringers:'Recommended stringers',stringer:'Stringer',bottom:'Last stringer cut at ground',throat:'Minimum throat',finish:'Finish',min:'Minimum 2×12 length',cuts:'Stringer cut count',area:'Footprint area',project:'PROJECT:',client:'CLIENT:',notes:'NOTES:',date:'DATE:',units:'INCHES',ext:'EXTERIOR STAIR',note:'VERIFY LOCAL CODE, LANDING, ATTACHMENTS AND ALL FIELD MEASUREMENTS BEFORE CUTTING.'}
 };return D[L]||D.en}
function render(raw){
 var host=$('stPreview');if(!host||!raw||raw.valid===false)return;
 var core=global.DBProStairConstructionCore;if(!core)return;
 var doc=core.build(raw),I=doc.input,G=doc.geometry,C=copy();
 if(!doc.valid){host.innerHTML='<div style="padding:24px;color:#991b1b;font-weight:700">Invalid stair geometry: '+esc(doc.errors.join(', '))+'</div>';return}
 var W=1800,H=1120,panelX=1370,panelY=20,panelW=410;
 var view={x:38,y:145,w:1288,h:720};
 var leftModel=34,rightModel=28,topModel=I.joistDepth+12,bottomModel=10;
 var modelW=I.totalRun+leftModel+rightModel,modelH=I.totalRise+topModel+bottomModel;
 var s=Math.min((view.w-90)/modelW,(view.h-90)/modelH,14.5);
 var ox=view.x+110+leftModel*s,groundY=view.y+38+(I.totalRise+topModel)*s;
 function X(x){return ox+x*s}function Y(y){return groundY-y*s}
 var out=[];
 function line(x1,y1,x2,y2,sw,color,dash){out.push('<line x1="'+clean(x1)+'" y1="'+clean(y1)+'" x2="'+clean(x2)+'" y2="'+clean(y2)+'" stroke="'+(color||'#111827')+'" stroke-width="'+(sw||1.35)+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+' vector-effect="non-scaling-stroke"/>')}
 function text(x,y,t,size,weight,anchor,color){out.push('<text x="'+clean(x)+'" y="'+clean(y)+'" font-family="Arial,Helvetica,sans-serif" font-size="'+(size||16)+'" font-weight="'+(weight||500)+'" text-anchor="'+(anchor||'start')+'" fill="'+(color||'#111827')+'">'+esc(t)+'</text>')}
 function poly(points,fill,stroke,sw){out.push('<polygon points="'+points.map(function(p){return clean(X(p.x))+','+clean(Y(p.y))}).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linejoin="miter"/>')}
 function rectM(x,y,w,h,fill,stroke,sw){out.push('<rect x="'+clean(X(x))+'" y="'+clean(Y(y+h))+'" width="'+clean(w*s)+'" height="'+clean(h*s)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>')}
 function arrowH(x,y,dir){out.push('<path d="M'+clean(x)+' '+clean(y)+'l'+(dir*9)+' -4.5v9z" fill="#111827"/>')}
 function arrowV(x,y,dir){out.push('<path d="M'+clean(x)+' '+clean(y)+'l-4.5 '+(dir*9)+'h9z" fill="#111827"/>')}
 function dimH(x1,x2,y,label,e1,e2){line(x1,e1,x1,y,1);line(x2,e2,x2,y,1);line(x1,y,x2,y,1.2);arrowH(x1,y,1);arrowH(x2,y,-1);text((x1+x2)/2,y-9,label,16,800,'middle')}
 function dimV(x,y1,y2,label,e1,e2,left){line(e1,y1,x,y1,1);line(e2,y2,x,y2,1);line(x,y1,x,y2,1.2);arrowV(x,y1,1);arrowV(x,y2,-1);text(x+(left?-12:13),(y1+y2)/2+5,label,16,800,left?'end':'start')}
 function leader(labelX,labelY,kneeX,kneeY,anchorX,anchorY,a,b){line(labelX,labelY,kneeX,kneeY,1.25);line(kneeX,kneeY,anchorX,anchorY,1.25);out.push('<circle cx="'+clean(anchorX)+'" cy="'+clean(anchorY)+'" r="3.2" fill="#111827"/>');text(labelX,labelY-7,a,16,800);if(b)text(labelX,labelY+14,b,13,500,'start','#475569')}
 function row(y,a,b){text(panelX+18,y,a,13.3,600,'start','#374151');text(panelX+panelW-18,y,b,14.2,800,'end');line(panelX+16,y+10,panelX+panelW-16,y+10,.7,'#d1d5db')}
 out.push('<defs><linearGradient id="v153Wood" x1="0" y1="0" x2="1" y2=".15"><stop offset="0" stop-color="#f0ddba"/><stop offset=".55" stop-color="#dfbf87"/><stop offset="1" stop-color="#cca166"/></linearGradient><pattern id="v153Grain" width="260" height="100" patternUnits="userSpaceOnUse"><rect width="260" height="100" fill="url(#v153Wood)"/><path d="M-25 20C30 2 82 31 143 15S218 20 282 1M-20 58C43 34 94 68 160 45S225 47 277 28M5 88C64 63 126 95 202 67" fill="none" stroke="#876037" stroke-width="1" opacity=".14"/></pattern><linearGradient id="v153Board" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a96328"/><stop offset=".48" stop-color="#814313"/><stop offset="1" stop-color="#572808"/></linearGradient><pattern id="v153Concrete" width="50" height="34" patternUnits="userSpaceOnUse"><rect width="50" height="34" fill="#d6d6d2"/><circle cx="9" cy="9" r="1.3" fill="#999994"/><circle cx="31" cy="23" r="1.6" fill="#aaa9a5"/></pattern></defs>');
 out.push('<rect x="10" y="10" width="1780" height="1100" fill="#fff" stroke="#111827" stroke-width="1.5"/>');
 text(34,52,C.title,29,900);text(34,82,C.sub,13,700,'start','#374151');text(34,116,I.risers+' '+C.risers+' × '+fmt(I.unitRise)+'  ·  '+I.treads+' '+C.treads+'  ·  '+G.angleDeg.toFixed(1)+'°',17,700);line(34,135,1338,135,2.3);
 // Foundation.
 rectM(G.landing.x,G.landing.y,G.landing.width,G.landing.height,'url(#v153Concrete)','#858580',1.5);
 // One continuous stringer, behind all installed components.
 poly(G.stringer.polygon,'url(#v153Grain)','#5b3e1d',2.05);
 // Structural deck and rim conceal the connection exactly as in construction.
 rectM(-30,I.totalRise-I.deckThickness-I.joistDepth,30,I.joistDepth,'url(#v153Grain)','#654720',1.65);
 rectM(-30,I.totalRise-I.deckThickness,30,I.deckThickness,'url(#v153Board)','#4b2913',1.55);
 rectM(G.deck.rim.x,G.deck.rim.y,G.deck.rim.width,G.deck.rim.height,'url(#v153Grain)','#5b3e1d',1.35);
 rectM(-I.fasciaThickness,G.deck.rim.y,I.fasciaThickness,G.deck.rim.height,'#eee9df','#625d55',1.05);
 // Optional connection block under the rim: visual construction detail, not a fake tread.
 rectM(G.deck.blocking.x,G.deck.blocking.y,G.deck.blocking.width,G.deck.blocking.height,'#d8b77e','#654720',1.05);
 // Riser boards then physical tread assemblies.
 G.risers.forEach(function(r){rectM(r.x,r.bottomY,r.width,r.height,'#f1ede5','#625d55',1.0)});
 G.treads.forEach(function(t){
  rectM(t.x,t.y-I.deckThickness,t.width,I.deckThickness,'url(#v153Board)','#482611',1.55);
  if(I.boardCount===2){var j=t.x+I.boardWidth;rectM(j,t.y-I.deckThickness,I.boardGap,I.deckThickness,'#fbfbfa','#3f210f',.5)}
 });
 // Explicit bearing and connection cuts.
 line(X(G.stringer.bottomSeat[0].x),Y(0),X(G.stringer.bottomSeat[1].x),Y(0),2,'#4b3520');
 line(X(0),Y(G.stringer.topPlumb[0].y),X(0),Y(G.stringer.topPlumb[1].y),1.2,'#5b3e1d');
 // Dimensions.
 var topY=Y(I.totalRise),bottomY=Y(0),overallX=X(I.totalRun)+92;
 dimV(overallX,topY,bottomY,fmt(I.totalRise),overallX-35,overallX-35,false);
 dimH(X(0),X(I.totalRun),bottomY+86,fmt(I.totalRun),bottomY+18,bottomY+18);
 dimV(X(I.totalRun)+44,Y(G.bottomStructuralRise),Y(0),fmt(G.bottomStructuralRise),X(I.totalRun)+7,X(I.totalRun)+7,false);
 var di=Math.max(1,Math.min(I.treads-2,Math.floor(I.treads*.52))),x1=X(di*I.unitRun),x2=X((di+1)*I.unitRun),yt=Y(I.totalRise-(di+1)*I.unitRise);
 dimH(x1+8,x2-8,yt+34,fmt(I.unitRun),yt+7,yt+7);
 dimV(x1-20,yt,Y(I.totalRise-(di+2)*I.unitRise),fmt(I.unitRise),x1,x1,true);
 // Dedicated callout lanes. They cannot cross because each occupies a separate lane.
 leader(view.x+430,view.y+25,view.x+365,view.y+25,X(-8),Y(I.totalRise-I.deckThickness/2),C.deck,fmt(I.deckThickness)+' '+C.deckSub);
 leader(view.x+425,view.y+135,view.x+360,view.y+135,X(-I.fasciaThickness/2),Y(I.totalRise-I.deckThickness-I.joistDepth*.45),C.fascia+' '+fmt(I.fasciaThickness),C.fasciaSub);
 var ot=G.treads[1]||G.treads[0];
 leader(view.x+790,view.y+235,view.x+725,view.y+235,X(ot.frontX),Y(ot.y-I.deckThickness/2),C.over,fmt(I.nosing));
 var bt=G.treads[Math.max(0,Math.min(G.treads.length-1,Math.floor(G.treads.length*.68)))];
 var bx=Math.min(panelX-360,Math.max(view.x+790,X(bt.x)+45)),by=Math.max(view.y+315,Y(bt.y)-65);
 leader(bx,by,bx-70,by,X(bt.x+I.boardWidth+I.boardGap/2),Y(bt.y-I.deckThickness/2),C.boards,C.gap);
 leader(X(I.totalRun)+190,bottomY+102,X(I.totalRun)+130,bottomY+102,X(I.totalRun+5),Y(-2),C.landing,C.landingSub);
 // Technical information panel.
 out.push('<rect x="'+panelX+'" y="'+panelY+'" width="'+panelW+'" height="846" fill="#fff" stroke="#111827" stroke-width="1.5"/><rect x="'+panelX+'" y="'+panelY+'" width="'+panelW+'" height="46" fill="#111827"/>');text(panelX+18,panelY+31,C.info,17,850,'start','#fff');
 var ry=panelY+78;text(panelX+18,ry,C.geometry,13,850,'start','#374151');ry+=30;
 var stringers=Math.max(2,Math.ceil(I.width/24)+1);
 [[C.frame,fmt(I.frameHeight)],[C.deckT,fmt(I.deckThickness)],[C.total,fmt(I.totalRise)],[C.risers+' / '+C.treads,I.risers+' / '+I.treads],[C.rise,fmt(I.unitRise)],[C.run,fmt(I.unitRun)],[C.totalRun,fmt(I.totalRun)],[C.slope,fmt(G.stringerLength)],[C.angle,G.angleDeg.toFixed(1)+'°'],[C.width,fmt(I.width)],[C.stringers,String(stringers)]].forEach(function(a){row(ry,a[0],a[1]);ry+=34});
 text(panelX+18,ry+14,C.materials,13,850,'start','#374151');ry+=43;
 [[C.stringer,'2×12 PT'],[C.bottom,fmt(G.bottomStructuralRise)],[C.treadT,fmt(I.treadThickness)],[C.throat,fmt(G.stringer.minimumThroat)],[C.deck,fmt(I.deckThickness)],[C.fascia,fmt(I.fasciaThickness)],[C.over,fmt(I.nosing)],[C.gap,fmt(I.boardGap)],[C.finish,uiLang()==='es'?'Madera':uiLang()==='pt'?'Madeira':'Wood']].forEach(function(a){row(ry,a[0],a[1]);ry+=34});
 text(panelX+18,ry+14,C.calc,13,850,'start','#374151');ry+=43;
 [[C.min,(Math.ceil(G.stringerLength/24)*2)+' ft'],[C.cuts,String(I.risers)],[C.stringers,String(stringers)],[C.area,(I.totalRun*I.width/144).toFixed(1)+' ft²']].forEach(function(a){row(ry,a[0],a[1]);ry+=34});
 // Title block.
 var fy=930,fh=160;line(20,fy,1780,fy,2);line(20,fy+fh,1780,fy+fh,2);[20,190,500,690,1160,1330,1495,1650,1780].forEach(function(xx){line(xx,fy,xx,fy+fh,1.3)});
 text(48,fy+50,'DB',42,950);text(48,fy+103,'PRO',34,950);text(210,fy+28,C.project,12,800,'start','#475569');text(210,fy+76,C.ext,16,750);text(520,fy+28,C.client,12,800,'start','#475569');text(520,fy+76,'DB PRO',16,750);text(710,fy+28,C.notes,12,800,'start','#475569');text(710,fy+60,C.note,10.2,650,'start','#374151');text(1208,fy+28,'ESCALA:',12,800,'start','#475569');text(1246,fy+78,'NTS',17,800,'middle');text(1365,fy+28,'UNIDADES:',12,800,'start','#475569');text(1412,fy+78,C.units,15,800,'middle');text(1520,fy+28,C.date,12,800,'start','#475569');text(1572,fy+78,new Date().toLocaleDateString(),14,750,'middle');text(1680,fy+28,'REV:',12,800,'start','#475569');text(1714,fy+78,'06',18,850,'middle');
 var report=core.invariantReport(doc);
 host.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="100%" style="display:block;width:100%;height:auto;background:#fff" role="img" aria-label="'+esc(C.title)+'" data-cad-invariants="'+(report.ok?'pass':'fail')+'">'+out.join('')+'</svg>';
 host.style.overflow='hidden';host.setAttribute('data-dbpro-stair-blueprint-version','P84.21.157-dynamic-bottom-cut');
}
global.DBProStairRenderers=global.DBProStairRenderers||{};
global.DBProStairRenderers.official={version:'P84.21.157',render:render};
setTimeout(function(){try{if(typeof global.stairTools==='function')global.stairTools()}catch(e){}},250);
})(window);
