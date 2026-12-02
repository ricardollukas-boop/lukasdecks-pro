(function(){
'use strict';
if(window.__DBPRO_P842292__)return;
window.__DBPRO_P842292__=true;

var KEY='dbproSmartDesignerV2292';
var MAT_KEY='dbproMaterialSettingsV818';
var RAIL_KEY='dbproRail3D';
var defaults={ledger:'auto',deckDirection:'auto',pictureFrame:true,boardGap:.1875};

function load(){
 try{return Object.assign({},defaults,JSON.parse(localStorage.getItem(KEY)||'{}'))}
 catch(e){return Object.assign({},defaults)}
}
function save(v){
 try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}
 window.DBPRO_DESIGNER_DECKING=v;
}
function state(){return window.__DBPRO_DRAW_STATE||null}
function per(){
 var st=state();
 return st&&Array.isArray(st.items)?st.items.filter(function(q){
  return q&&q.type==='side'&&!q.beam&&!q.dimension&&!q.joist&&q.a&&q.b
 }):[]
}
function dist(a,b){return Math.hypot(Number(b.x)-Number(a.x),Number(b.y)-Number(a.y))}
function bounds(items){
 var xs=[],ys=[];items.forEach(function(q){xs.push(Number(q.a.x),Number(q.b.x));ys.push(Number(q.a.y),Number(q.b.y))});
 return xs.length?{minX:Math.min.apply(null,xs),maxX:Math.max.apply(null,xs),minY:Math.min.apply(null,ys),maxY:Math.max.apply(null,ys)}:null
}
function chooseLedger(items,choice){
 if(!items.length||choice==='none')return null;
 var marked=items.find(function(q){return q.houseLedger||q.ledger||/ledger|house wall/i.test(String(q.label||''))});
 if(choice==='auto'&&marked)return marked;
 var b=bounds(items);if(!b)return null;
 var target;
 if(choice==='left')target={axis:'x',v:b.minX};
 else if(choice==='right')target={axis:'x',v:b.maxX};
 else if(choice==='bottom')target={axis:'y',v:b.maxY};
 else target={axis:'y',v:b.minY}; // auto/top
 var scored=items.map(function(q){
  var mid={x:(Number(q.a.x)+Number(q.b.x))/2,y:(Number(q.a.y)+Number(q.b.y))/2};
  var delta=Math.abs(mid[target.axis]-target.v);
  var orientationPenalty=target.axis==='x'?Math.abs(Number(q.b.x)-Number(q.a.x)):Math.abs(Number(q.b.y)-Number(q.a.y));
  return {q:q,score:delta*1000+orientationPenalty-dist(q.a,q.b)*.01}
 }).sort(function(a,b){return a.score-b.score});
 return scored.length?scored[0].q:null
}
function applyLedger(choice){
 var items=per();
 items.forEach(function(q){
  delete q.houseLedger; delete q.ledger;
  if(q.__dbproLedgerForced){
   if(q.__dbproPrevRail!==undefined)q.rail=q.__dbproPrevRail;
   if(q.__dbproPrevFascia!==undefined)q.fascia=q.__dbproPrevFascia;
   delete q.__dbproLedgerForced;delete q.__dbproPrevRail;delete q.__dbproPrevFascia;
  }
 });
 var edge=chooseLedger(items,choice);
 if(edge){
  edge.houseLedger=true;edge.ledger=true;
  edge.__dbproPrevRail=edge.rail;edge.__dbproPrevFascia=edge.fascia;edge.__dbproLedgerForced=true;
  edge.rail=false;edge.fascia=false;
 }
 try{window.drawRender&&window.drawRender()}catch(e){}
 return edge
}
function syncLinked(cfg){
 // Materials: use the same structural/decking choices instead of asking twice.
 try{
  var m=JSON.parse(localStorage.getItem(MAT_KEY)||'{}');
  var modal=document.getElementById('dbproStructureModal');
  if(modal){
   var sp=Number((modal.querySelector('#dbsSpacing')||{}).value);
   var pl=Number((modal.querySelector('#dbsBeamPlies')||{}).value);
   if(sp)m.joistSpacing=sp;if(pl)m.beamPly=pl;
  }
  m.boardDirection=cfg.deckDirection==='horizontal'?'width':cfg.deckDirection==='vertical'?'depth':'auto';
  m.boardGap=Number(cfg.boardGap)||.1875;
  localStorage.setItem(MAT_KEY,JSON.stringify(m));
 }catch(e){}
 // 3D already has picture-frame/gap support. Keep its storage compatible too.
 try{
  var r=JSON.parse(localStorage.getItem(RAIL_KEY)||'{}');
  r.pictureFrame=!!cfg.pictureFrame;
  r.boardGap=(Number(cfg.boardGap)||.1875)/12;
  localStorage.setItem(RAIL_KEY,JSON.stringify(r));
 }catch(e){}
 window.DBPRO_DESIGNER_DECKING=cfg;
 try{window.dbproRefreshMaterialList&&window.dbproRefreshMaterialList()}catch(e){}
 try{window.dbproRenderTechnicalPlan&&window.dbproRenderTechnicalPlan()}catch(e){}
 try{window.dbproRefresh3D&&window.dbproRefresh3D()}catch(e){}
}
function readModal(){
 var m=document.getElementById('dbproStructureModal'),old=load();
 if(!m)return old;
 return {
  ledger:(m.querySelector('#dbsLedger')||{}).value||old.ledger,
  deckDirection:(m.querySelector('#dbsDeckDirection')||{}).value||old.deckDirection,
  pictureFrame:((m.querySelector('#dbsPictureFrame')||{}).value||String(old.pictureFrame))!=='false',
  boardGap:Number((m.querySelector('#dbsBoardGap')||{}).value)||old.boardGap
 }
}
function restoreModal(){
 var m=document.getElementById('dbproStructureModal');if(!m)return;
 var c=load(),map={dbsLedger:c.ledger,dbsDeckDirection:c.deckDirection,dbsPictureFrame:String(c.pictureFrame),dbsBoardGap:String(c.boardGap)};
 Object.keys(map).forEach(function(id){var e=m.querySelector('#'+id);if(e)e.value=map[id]});
}
function augment(){
 var m=document.getElementById('dbproStructureModal');
 if(!m||m.querySelector('#dbsSmartDeckSetup'))return false;
 var sections=m.querySelectorAll('.dbs-section');if(!sections.length)return false;
 var s=document.createElement('div');s.className='dbs-section';s.id='dbsSmartDeckSetup';
 s.innerHTML='<h3>1. Deck setup</h3><div class="dbs-grid">'+
 '<label>House / Ledger<select id="dbsLedger"><option value="auto">Auto</option><option value="top">Top side</option><option value="bottom">Bottom side</option><option value="left">Left side</option><option value="right">Right side</option><option value="none">Freestanding / no ledger</option></select></label>'+
 '<label>Deck boards<select id="dbsDeckDirection"><option value="auto">Auto — perpendicular to joists</option><option value="horizontal">Horizontal</option><option value="vertical">Vertical</option></select></label>'+
 '<label>Picture frame<select id="dbsPictureFrame"><option value="true">Yes</option><option value="false">No</option></select></label>'+
 '<label>Board gap<select id="dbsBoardGap"><option value=".125">1/8 in</option><option value=".1875">3/16 in</option><option value=".25">1/4 in</option></select></label>'+
 '</div><div class="dbs-info" style="margin-top:10px">One setup feeds Structure, 3D, Technical Sheet and Materials. No duplicate tools are added to the drawing toolbar.</div>';
 sections[0].parentNode.insertBefore(s,sections[0]);
 var titles=m.querySelectorAll('.dbs-section h3');
 // New section is #1. Renumber only the original sections.
 if(titles[1])titles[1].textContent='2. Joists';
 if(titles[2])titles[2].textContent='3. Beams';
 if(titles[3])titles[3].textContent='4. Posts and footings';
 restoreModal();
 var saveBtn=m.querySelector('.dbs-save');
 if(saveBtn&&!saveBtn.__dbpro2292){
  saveBtn.__dbpro2292=true;
  saveBtn.addEventListener('click',function(){
   var cfg=readModal();save(cfg);applyLedger(cfg.ledger);syncLinked(cfg);
  },true);
 }
 return true
}
function syncTechnicalSheet(){
 var p=document.getElementById('dbproPlanModal');if(!p)return;
 var sel=p.querySelector('#dbpLedger');if(!sel||sel.__dbpro2292)return;
 sel.__dbpro2292=true;
 var cfg=load();if(['auto','top','bottom','left','right','none'].indexOf(cfg.ledger)>=0)sel.value=cfg.ledger;
 try{sel.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}
}
function tick(){
 augment();syncTechnicalSheet();
}
save(load());
document.addEventListener('click',function(e){
 if(e.target.closest('#dbproStructureButton'))setTimeout(function(){augment();restoreModal()},20);
 if(e.target.closest('[onclick*="dbproOpenStructure"],[data-action="structure"]'))setTimeout(function(){augment();restoreModal()},20);
},true);
var obs=new MutationObserver(function(){tick()});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){obs.observe(document.body,{childList:true,subtree:true});setTimeout(tick,250)},{once:true});
else{obs.observe(document.body,{childList:true,subtree:true});setTimeout(tick,250)}
window.DBPRO_SMART_DESIGNER_SETTINGS=function(){return load()};
})();