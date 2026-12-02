(function(global){
'use strict';
var EPS=1e-8;
function finite(v){v=Number(v);return Number.isFinite(v)?v:NaN}
function positive(v){v=finite(v);return Number.isFinite(v)&&v>EPS?v:NaN}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function pt(x,y){return {x:x,y:y}}
function signedArea(poly){var s=0;for(var i=0;i<poly.length;i++){var a=poly[i],b=poly[(i+1)%poly.length];s+=a.x*b.y-b.x*a.y}return s/2}
function orient(a,b,c){return (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)}
function properCross(a,b,c,d){var o1=orient(a,b,c),o2=orient(a,b,d),o3=orient(c,d,a),o4=orient(c,d,b);return o1*o2<-EPS&&o3*o4<-EPS}
function selfIntersects(poly){for(var i=0;i<poly.length;i++){var a=poly[i],b=poly[(i+1)%poly.length];for(var j=i+1;j<poly.length;j++){if(Math.abs(i-j)<=1||(i===0&&j===poly.length-1))continue;var c=poly[j],d=poly[(j+1)%poly.length];if(properCross(a,b,c,d))return true}}return false}
function normalize(raw){
 raw=raw||{};var errors=[];
 var total=finite(raw.total),frame=finite(raw.frameHeight),deck=finite(raw.deckThickness);
 if(!Number.isFinite(deck)||deck<0){deck=1;errors.push('DECK_THICKNESS_ASSUMED')}
 if(!Number.isFinite(total)&&Number.isFinite(frame))total=frame+deck;
 if(!Number.isFinite(total)||total<=0)errors.push('TOTAL_RISE_REQUIRED');
 var risers=Math.round(positive(raw.risers));if(!Number.isFinite(risers)||risers<2)errors.push('RISER_COUNT_REQUIRED');
 var topLanding=raw.topLanding==null||raw.topLanding==='deck'?'deck':'separate';
 var treads=topLanding==='deck'?(risers-1):Math.round(positive(raw.treads));
 var run=positive(raw.tread);if(!Number.isFinite(run))errors.push('UNIT_RUN_REQUIRED');
 var rise=(Number.isFinite(total)&&Number.isFinite(risers)&&risers>0)?total/risers:0;
 var width=positive(raw.width);if(!Number.isFinite(width))width=48;
 var nosing=finite(raw.nosing);if(!Number.isFinite(nosing)||nosing<=0)nosing=.75;
 var boardWidth=positive(raw.treadBoardWidth);if(!Number.isFinite(boardWidth))boardWidth=5.5;
 var boardCount=Math.max(1,Math.round(positive(raw.treadBoardCount)||2));
 var boardGap=finite(raw.treadGap);if(!Number.isFinite(boardGap)||boardGap<0)boardGap=.25;
 var treadThickness=positive(raw.treadThickness);if(!Number.isFinite(treadThickness))treadThickness=Number.isFinite(deck)&&deck>0?deck:1;
 var fascia=positive(raw.fasciaThickness);if(!Number.isFinite(fascia))fascia=.5;
 var riserT=positive(raw.riserThickness);if(!Number.isFinite(riserT))riserT=.5;
 var joistDepth=positive(raw.joistDepth);if(!Number.isFinite(joistDepth))joistDepth=11.25;
 var stockDepth=positive(raw.stringerStockDepth);if(!Number.isFinite(stockDepth))stockDepth=11.25;
 var throat=positive(raw.stringerThroat);if(!Number.isFinite(throat))throat=5;
 throat=clamp(throat,3.5,stockDepth-1.25);
 var assembly=boardCount*boardWidth+(boardCount-1)*boardGap;
 if(Number.isFinite(run)&&assembly<nosing+run-EPS)errors.push('TREAD_ASSEMBLY_TOO_SHALLOW');
 return {valid:errors.filter(function(e){return e!=='DECK_THICKNESS_ASSUMED'}).length===0,errors:errors,
  totalRise:total||0,frameHeight:Number.isFinite(frame)?frame:(total-deck),deckThickness:deck,
  risers:risers||0,treads:treads||0,unitRise:rise,unitRun:run||0,totalRun:(run||0)*(treads||0),
  topLanding:topLanding,width:width,nosing:nosing,boardWidth:boardWidth,boardCount:boardCount,boardGap:boardGap,
  treadAssemblyDepth:assembly,treadThickness:treadThickness,fasciaThickness:fascia,riserThickness:riserT,joistDepth:joistDepth,
  stockDepth:stockDepth,targetThroat:throat,topConnection:raw.topConnection||'blocking-hanger',
  bottomSupport:raw.bottomSupport||'concrete-pad',raw:raw};
}
function solve(I){
 var errors=[];if(!I.valid)return {valid:false,errors:I.errors.slice()};
 var rise=I.unitRise,run=I.unitRun,R=I.risers,T=I.treads;
 var bottomStructuralRise=Math.max(0,rise-I.treadThickness);
 var theta=Math.atan2(rise,run),slope=rise/run,cos=Math.cos(theta);
 // Finished cut line: deck is the top landing; the first physical tread is one rise below it.
 var saw=[pt(0,I.totalRise-rise-I.deckThickness)];
 for(var i=0;i<T;i++){
   var y=I.totalRise-(i+1)*rise-I.deckThickness,x=(i+1)*run;
   saw.push(pt(x,y));
   if(i<T-1)saw.push(pt(x,y-rise));
 }
 // A true parallel lower edge, giving a constant throat through the full stringer.
 var verticalOffset=I.targetThroat/cos;
 function lowerY(x){return I.totalRise-rise-I.deckThickness-slope*x-verticalOffset}
 var lowerTop=pt(0,lowerY(0));
 var rawSeatStart=(I.totalRise-rise-I.deckThickness-verticalOffset)/slope;
 var seatLength=Math.max(3.5,Math.min(7.25,run*.65));
 var seatEnd=I.totalRun;
 var seatStart=Math.min(rawSeatStart,seatEnd-seatLength);
 seatStart=Math.max(I.totalRun-run,seatStart);
 var lowerAtSeat=pt(seatStart,0);
 var polygon=saw.concat([pt(seatEnd,0),lowerAtSeat,lowerTop]);
 if(signedArea(polygon)<0)polygon.reverse();
 if(selfIntersects(polygon))errors.push('STRINGER_SELF_INTERSECTION');
 if(seatEnd-seatStart<3.5-EPS)errors.push('BOTTOM_BEARING_TOO_SHORT');
 var topPlumb=[lowerTop,pt(0,I.totalRise-rise-I.deckThickness)];
 var bottomPlumb=[pt(seatEnd,bottomStructuralRise),pt(seatEnd,0)];
 var treads=[];
 for(i=0;i<T;i++){
   var seatX=i*run,topY=I.totalRise-(i+1)*rise;
   // Place the exact physical assembly: overhang in front, any surplus behind the next riser.
   var physical=Math.max(I.treadAssemblyDepth,run+I.nosing);
   treads.push({index:i,x:seatX-I.nosing,y:topY,width:physical,height:I.deckThickness,
    frontX:seatX-I.nosing,seatStartX:seatX,seatEndX:seatX+run,backX:seatX-I.nosing+physical});
 }
 var riserBoards=[];
 for(i=0;i<T;i++){
   var faceX=i*run,upper=I.totalRise-i*rise,lower=I.totalRise-(i+1)*rise;
   riserBoards.push({index:i,x:faceX-I.riserThickness,y:lower,width:I.riserThickness,
    height:Math.max(.1,upper-lower-I.deckThickness),bottomY:lower,topY:upper-I.deckThickness});
 }
 var blocking={x:-3.5,y:I.totalRise-I.deckThickness-I.joistDepth,width:3.5,height:Math.min(7.25,I.joistDepth)};
 return {valid:errors.length===0,errors:errors,angleDeg:theta*180/Math.PI,stringerLength:Math.hypot(I.totalRise,I.totalRun),
  bottomStructuralRise:bottomStructuralRise,
  stringer:{polygon:polygon,sawtooth:saw,lowerEdge:[lowerTop,lowerAtSeat],topPlumb:topPlumb,
   bottomSeat:[lowerAtSeat,pt(seatEnd,0)],bottomPlumb:bottomPlumb,minimumThroat:I.targetThroat,stockDepth:I.stockDepth},
  treads:treads,risers:riserBoards,
  deck:{surfaceY:I.totalRise,frameTopY:I.totalRise-I.deckThickness,joinX:0,joistDepth:I.joistDepth,
   rim:{x:-1.5,y:I.totalRise-I.deckThickness-I.joistDepth,width:1.5,height:I.joistDepth},blocking:blocking},
  landing:{x:I.totalRun-6,y:-5,width:36,height:5,type:I.bottomSupport}};
}
function build(raw){var input=normalize(raw),geometry=solve(input),errors=(input.errors||[]).concat(geometry.errors||[]);return {version:'P84.21.155',input:input,geometry:geometry,valid:input.valid&&geometry.valid,errors:errors}}
function invariantReport(doc){var I=doc.input,G=doc.geometry,c=[];function add(n,ok,v){c.push({name:n,ok:!!ok,value:v})}
 add('validInput',I.valid,I.errors);add('treadsEqualRisersMinusOne',I.topLanding!=='deck'||I.treads===I.risers-1,I.treads+'/'+I.risers);
 add('uniformRise',Math.abs(I.unitRise*I.risers-I.totalRise)<1e-7,I.unitRise);add('uniformRun',Math.abs(I.unitRun*I.treads-I.totalRun)<1e-7,I.unitRun);
 add('bottomSeatHorizontal',G.valid&&Math.abs(G.stringer.bottomSeat[0].y-G.stringer.bottomSeat[1].y)<EPS,G.valid?G.stringer.bottomSeat:null);
 add('simpleStringer',G.valid&&!selfIntersects(G.stringer.polygon),G.valid?G.stringer.polygon.length:null);add('minimumThroat',G.valid&&G.stringer.minimumThroat>=3.5,G.valid?G.stringer.minimumThroat:null);
 return {ok:c.every(function(x){return x.ok}),checks:c};}
global.DBProStairConstructionCore={version:'P84.21.155',normalize:normalize,solve:solve,build:build,invariantReport:invariantReport};
})(window);
