(function(){
'use strict';

/* P84.22.95 — Smart Designer workflow + 2D/3D sync.
   The deck/frame mapping remains unchanged; stair X handedness is normalized to the 2D canvas
   visually stable. A stair placed on the right side in 2D opens on the right
   side in the initial 3D view; no geometry or stair attachment data is mirrored. */

var _RL={
 pt:{railLabel:'GUARDA-CORPO 3D',railTitle:'Modelo e dimensões',showRail:'Mostrar guarda-corpo do deck',model:'Modelo',wood:'Madeira',aluminum:'Alumínio',cable:'Cabo de aço',glass:'Vidro',height:'Altura (ft)',postSpacing:'Espaçamento dos posts (ft)',gate:'Gate na abertura da escada',apply:'Aplicar no 3D',houseLabel:'CASA 3D',houseTitle:'Parede, portas e janelas',showHouse:'Mostrar parede da casa',wallHeight:'Altura da parede (ft)',finish:'Revestimento',doorQty:'Quantidade de portas',doorModel:'Modelo da porta',windowQty:'Quantidade de janelas',windowModel:'Modelo da janela'},
 en:{railLabel:'RAILING 3D',railTitle:'Style and dimensions',showRail:'Show deck railing',model:'Style',wood:'Wood',aluminum:'Aluminum',cable:'Cable rail',glass:'Glass',height:'Height (ft)',postSpacing:'Post spacing (ft)',gate:'Gate at stair opening',apply:'Apply to 3D',houseLabel:'HOUSE 3D',houseTitle:'Wall, doors and windows',showHouse:'Show house wall',wallHeight:'Wall height (ft)',finish:'Finish',doorQty:'Number of doors',doorModel:'Door style',windowQty:'Number of windows',windowModel:'Window style'},
 es:{railLabel:'BARANDA 3D',railTitle:'Modelo y dimensiones',showRail:'Mostrar baranda del deck',model:'Modelo',wood:'Madera',aluminum:'Aluminio',cable:'Cable de acero',glass:'Vidrio',height:'Altura (ft)',postSpacing:'Espaciado de postes (ft)',gate:'Gate en la abertura de la escalera',apply:'Aplicar al 3D',houseLabel:'CASA 3D',houseTitle:'Pared, puertas y ventanas',showHouse:'Mostrar pared de la casa',wallHeight:'Altura de la pared (ft)',finish:'Acabado',doorQty:'Cantidad de puertas',doorModel:'Modelo de puerta',windowQty:'Cantidad de ventanas',windowModel:'Modelo de ventana'}
};
function _rt(k){var l=(document.documentElement.lang||'en').toLowerCase();var loc=l.indexOf('es')===0?'es':l.indexOf('pt')===0?'pt':'en';return (_RL[loc]&&_RL[loc][k])||_RL.en[k]||k;}
var modal=null,rendering=false,renderToken=0,currentModel=null,raf=0,assemblyTimer=0,walkTimer=0,walkStep=0,openWatchdog=0,lastRenderAt=0;
var view={yaw:168,pitch:58,zoom:1,panX:0,panY:0,mode:'structure',exploded:false,house:true,ground:true,connectors:true,realistic:true,presentation:false,constructionStage:0,assemblyPhase:null};
var pointers=new Map(),gesture=null;

/* P84.22.73: Deck and railing color config with real market colors */
var DECK_COLORS={
 'cedar':      {name:'Cedar',         top:'#c9935e',side:'#9a6b3a',grad:['#d4a06a','#b88248','#9a6b3a']},
 'saddle':     {name:'Saddle',         top:'#8b6238',side:'#6b4826',grad:['#9b7042','#7d5530','#6b4826']},
 'mocha':      {name:'Dark Walnut',    top:'#5c3d24',side:'#3e2816',grad:['#6b4a2e','#4f3420','#3e2816']},
 'ipe':        {name:'Ipe',            top:'#6a3525',side:'#4a2218',grad:['#7a4030','#5a2e20','#4a2218']},
 'spicedrum':  {name:'Spiced Rum',     top:'#9c6842',side:'#744c2a',grad:['#a87650','#8a5c38','#744c2a']},
 'grey':       {name:'Winchester Grey', top:'#8a8e90',side:'#6a6e70',grad:['#969a9c','#7e8284','#6a6e70']},
 'driftwood':  {name:'Driftwood',      top:'#b0a898',side:'#8a8278',grad:['#bab2a2','#a09888','#8a8278']},
 'silvermist': {name:'Silver Mist',    top:'#a8b0b4',side:'#828a8e',grad:['#b4bcc0','#96a0a4','#828a8e']},
 'lavarock':   {name:'Lava Rock',      top:'#3a3432',side:'#2a2422',grad:['#443e3c','#343230','#2a2422']},
 'coastline':  {name:'Coastline',      top:'#c4b8a4',side:'#988c78',grad:['#d0c4b0','#b4a890','#988c78']}
};
var RAIL_COLORS={
 'white':      {name:'Classic White',  post:'#f4f5f6',rail:'#f7f7f7',bal:'#d7dde2'},
 'black':      {name:'Matte Black',    post:'#2a2d30',rail:'#1e2124',bal:'#3a3e42'},
 'bronze':     {name:'Bronze',         post:'#5c4a38',rail:'#4a3c2e',bal:'#6e5c4a'},
 'brown':      {name:'Dark Brown',     post:'#4a3828',rail:'#3e2e20',bal:'#5c4a38'},
 'gray':       {name:'Slate Gray',     post:'#6a7078',rail:'#5a6068',bal:'#7a8088'},
 'wood':       {name:'Natural Wood',   post:'#8b5d31',rail:'#744c28',bal:'#9b6a3a'}
};
var deckColorConfig=(function(){try{return Object.assign({deck:'cedar',rail:'white'},JSON.parse(localStorage.getItem('dbproDeckColors')||'{}'))}catch(e){return {deck:'cedar',rail:'white'}}})();
function saveDeckColors(){try{localStorage.setItem('dbproDeckColors',JSON.stringify(deckColorConfig))}catch(e){}}
function openDeckColorPanel(){
 var old=document.getElementById('dbproDeckColorPanel');if(old)old.remove();
 function swatch(colors,selected,prefix){var h='';Object.keys(colors).forEach(function(k){var c=colors[k],sel=k===selected,bg=c.top||c.post;h+='<button type="button" data-'+prefix+'="'+k+'" style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 8px;border:'+( sel?'3px solid #1786d8':'2px solid #d1d5db')+';border-radius:14px;background:'+(sel?'#eef8ff':'#fff')+';cursor:pointer;min-width:70px" title="'+c.name+'"><span style="display:block;width:38px;height:38px;border-radius:10px;background:'+bg+';border:1px solid rgba(0,0,0,.15)"></span><span style="font-size:11px;font-weight:800;color:#1f2937;text-align:center;line-height:1.2">'+c.name+'</span></button>'});return h}
 var d=document.createElement('div');d.id='dbproDeckColorPanel';
 d.innerHTML='<div class="dcp-back"></div><div class="dcp-card"><div class="dcp-head"><div><small>DECK COLORS</small><h2>Board &amp; Railing Colors</h2></div><button type="button" data-dcclose>×</button></div><div class="dcp-section"><h3>Decking Board Color</h3><div class="dcp-swatches">'+swatch(DECK_COLORS,deckColorConfig.deck,'dcolor')+'</div></div><div class="dcp-section"><h3>Railing Color</h3><div class="dcp-swatches">'+swatch(RAIL_COLORS,deckColorConfig.rail,'rcolor')+'</div></div><button class="dcp-save" type="button" data-dcsave>Apply Colors</button></div>';
 var st=document.createElement('style');st.textContent='#dbproDeckColorPanel{position:fixed;inset:0;z-index:2147483001}.dcp-back{position:absolute;inset:0;background:rgba(15,23,42,.48)}.dcp-card{position:absolute;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(94vw,580px);max-height:88dvh;overflow:auto;background:#fff;border-radius:24px;padding:20px;box-sizing:border-box;box-shadow:0 24px 70px rgba(0,0,0,.3);font-family:Arial,sans-serif;color:#1f2937}.dcp-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin-bottom:14px}.dcp-head small{font-weight:900;color:#1786d8;letter-spacing:1px}.dcp-head h2{font-size:21px;margin:5px 0 0}.dcp-head button{width:48px;height:48px;border:0;border-radius:15px;background:#eef2f6;font-size:30px;color:#526170}.dcp-section{margin-bottom:18px}.dcp-section h3{font-size:16px;font-weight:900;margin:0 0 10px}.dcp-swatches{display:flex;flex-wrap:wrap;gap:8px}.dcp-save{width:100%;margin-top:10px;padding:15px;border:0;border-radius:15px;background:#168eea;color:#fff;font-size:17px;font-weight:900}';
 document.head.appendChild(st);document.body.appendChild(d);
 var selDeck=deckColorConfig.deck,selRail=deckColorConfig.rail;
 d.querySelectorAll('[data-dcolor]').forEach(function(b){b.onclick=function(){selDeck=b.getAttribute('data-dcolor');d.querySelectorAll('[data-dcolor]').forEach(function(x){x.style.border='2px solid #d1d5db';x.style.background='#fff'});b.style.border='3px solid #1786d8';b.style.background='#eef8ff'}});
 d.querySelectorAll('[data-rcolor]').forEach(function(b){b.onclick=function(){selRail=b.getAttribute('data-rcolor');d.querySelectorAll('[data-rcolor]').forEach(function(x){x.style.border='2px solid #d1d5db';x.style.background='#fff'});b.style.border='3px solid #1786d8';b.style.background='#eef8ff'}});
 function close(){d.remove();st.remove()}
 d.querySelector('.dcp-back').onclick=close;d.querySelector('[data-dcclose]').onclick=close;
 d.querySelector('[data-dcsave]').onclick=function(){deckColorConfig.deck=selDeck;deckColorConfig.rail=selRail;saveDeckColors();close();scheduleRender()};
}

var railConfig=(function(){try{return Object.assign({enabled:true,type:'vinyl',height:3,postSpacing:6,gate:false,pictureFrame:true,boardGap:.025},JSON.parse(localStorage.getItem('dbproRail3D')||'{}'))}catch(e){return {enabled:true,type:'vinyl',height:3,postSpacing:6,gate:false,pictureFrame:true,boardGap:.025}}})();
function saveRailConfig(){try{localStorage.setItem('dbproRail3D',JSON.stringify(railConfig))}catch(e){}}
/* P84.27.33: railing options found on the market + the safety code, in the app language */
var RAIL_TYPES=[
 {k:'wood',n:['Pressure-treated wood','Madeira tratada','Madera tratada'],d:['Lowest cost. Needs sealer or stain.','Menor custo. Pede selador ou stain.','Menor costo. Pide sellador o tinte.'],c:'wood'},
 {k:'composite',n:['Composite','Composite','Composite'],d:['Low upkeep. Thicker balusters.','Pouca manutenção. Balaústre mais grosso.','Poco mantenimiento. Balaustre más grueso.'],c:'brown'},
 {k:'vinyl',n:['Vinyl (PVC)','Vinyl (PVC)','Vinilo (PVC)'],d:['Low upkeep. Classic white.','Pouca manutenção. Branco clássico.','Poco mantenimiento. Blanco clásico.'],c:'white'},
 {k:'aluminum',n:['Aluminum','Alumínio','Aluminio'],d:['Does not rust. Thin balusters.','Não enferruja. Balaústre fino.','No se oxida. Balaustre fino.'],c:'black'},
 {k:'cable',n:['Stainless cable','Cabo de aço inox','Cable de acero inox'],d:['Open view. Cables every 3 in.','Vista livre. Cabos a cada 3″.','Vista libre. Cables cada 3″.'],c:'black'},
 {k:'rod',n:['Horizontal rods','Barras horizontais','Barras horizontales'],d:['Modern look. Rigid metal rods.','Visual moderno. Barras rígidas de metal.','Estilo moderno. Barras rígidas de metal.'],c:'black'},
 {k:'mesh',n:['Wire mesh panel','Tela metálica (hog wire)','Malla metálica (hog wire)'],d:['Welded wire panel in a frame.','Painel de arame soldado no quadro.','Panel de alambre soldado en marco.'],c:'black'},
 {k:'glass',n:['Tempered glass','Vidro temperado','Vidrio templado'],d:['Full view. Highest cost.','Vista total. Maior custo.','Vista total. Mayor costo.'],c:'black'}
];
function _r3(en,pt,es){var l='';try{l=(window.__dbproLangChoice&&window.__dbproLangChoice())||''}catch(e){}if(!l)l=(document.documentElement.lang||'en');l=String(l).toLowerCase();return l.indexOf('pt')===0?pt:l.indexOf('es')===0?es:en}
function railCodeLines(){
 var hIn=null;try{if(currentModel&&currentModel.stairs&&currentModel.stairs.length)hIn=Math.round(stairHeightInches(currentModel.stairs[0]))}catch(e){}
 var L=[];
 if(hIn!=null)L.push('<b>'+(hIn>30?_r3('Your deck is '+hIn+'″ above the ground: a guard is required.','Seu deck está a '+hIn+'″ do chão: guarda-corpo obrigatório.','Tu deck está a '+hIn+'″ del suelo: baranda obligatoria.'):_r3('Your deck is '+hIn+'″ above the ground: the code does not require a guard, but if you build one it must be strong.','Seu deck está a '+hIn+'″ do chão: o código não exige guarda-corpo, mas se fizer ele tem de ser firme.','Tu deck está a '+hIn+'″ del suelo: el código no exige baranda, pero si la haces debe ser firme.'))+'</b>');
 L.push(_r3('Required when the floor is more than 30″ above the ground.','Obrigatório quando o piso fica a mais de 30″ do chão.','Obligatoria cuando el piso está a más de 30″ del suelo.'));
 L.push(_r3('Height: at least 36″ on the deck. On stairs: 34″ to 38″ above the line of the step edges.','Altura: no mínimo 36″ no deck. Na escada: 34″ a 38″ acima da linha da ponta dos degraus.','Altura: mínimo 36″ en el deck. En la escalera: 34″ a 38″ sobre la línea del borde de los escalones.'));
 L.push(_r3('Openings: a 4″ ball must not pass (4 3/8″ on the side of stairs; 6″ in the triangle under the bottom rail of a stair).','Aberturas: uma bola de 4″ não pode passar (4 3/8″ na lateral da escada; 6″ no triângulo embaixo do trilho da escada).','Aberturas: una bola de 4″ no debe pasar (4 3/8″ en el lado de la escalera; 6″ en el triángulo bajo el riel de la escalera).'));
 L.push(_r3('Handrail: required on stairs with 4 or more risers, 34″ to 38″ high, with a round grip of 1 1/4″ to 2″.','Corrimão: obrigatório em escada com 4 ou mais espelhos, a 34″–38″ de altura, com pegada redonda de 1 1/4″ a 2″.','Pasamanos: obligatorio en escaleras con 4 o más contrahuellas, a 34″–38″ de altura, con agarre redondo de 1 1/4″ a 2″.'));
 L.push(_r3('Strength: the top must hold 200 lb pushed in any direction.','Resistência: o topo tem de aguentar 200 lb empurrando em qualquer direção.','Resistencia: la parte superior debe soportar 200 lb en cualquier dirección.'));
 L.push(_r3('Some cities and all commercial jobs ask for 42″. Confirm with the local inspector.','Algumas cidades e toda obra comercial pedem 42″. Confirme com o inspetor local.','Algunas ciudades y toda obra comercial piden 42″. Confirma con el inspector local.'));
 return L;
}
function openRailPanel(){
 var old=document.getElementById('dbproRailPanel');if(old)old.remove();
 var selPost=railConfig.post||'auto',selCap=railConfig.cap||'flat',selMount=railConfig.mount||'top';
 var sel=railConfig.type,hIn=Math.round(railConfig.height*12)>=40?42:36,sp=[4,6,8].indexOf(Number(railConfig.postSpacing))>=0?Number(railConfig.postSpacing):6;
 var d=document.createElement('div');d.id='dbproRailPanel';
 function chips(attr,list,cur,fmt){return list.map(function(v){return '<button type="button" '+attr+'="'+v+'" class="rp-chip'+(v===cur?' on':'')+'" translate="no">'+fmt(v)+'</button>'}).join('')}
 var types=RAIL_TYPES.map(function(t){return '<button type="button" class="rp-type'+(t.k===sel?' on':'')+'" data-rt="'+t.k+'"><b translate="no">'+_r3(t.n[0],t.n[1],t.n[2])+'</b><span>'+_r3(t.d[0],t.d[1],t.d[2])+'</span></button>'}).join('');
 d.innerHTML='<div class="rp-back"></div><div class="rp-card"><div class="rp-head"><div><small>'+_r3('RAILING','GUARDA-CORPO','BARANDA')+'</small><h2>'+_r3('Type, height and safety code','Tipo, altura e código de segurança','Tipo, altura y código de seguridad')+'</h2></div><button type="button" data-rclose aria-label="Close">×</button></div>'+
  '<label class="rp-check"><input type="checkbox" data-renabled '+(railConfig.enabled?'checked':'')+'> '+_r3('Show the railing','Mostrar o guarda-corpo','Mostrar la baranda')+'</label>'+
  '<div class="rp-lab">'+_r3('Type','Tipo','Tipo')+'</div><div class="rp-types">'+types+'</div>'+
  '<div class="rp-lab">'+_r3('Height','Altura','Altura')+'</div><div class="rp-row">'+chips('data-rh',[36,42],hIn,function(v){return v+'″'+(v===36?' · '+_r3('code minimum','mínimo do código','mínimo del código'):'')})+'</div>'+
  '<div class="rp-lab">'+_r3('Distance between posts','Distância entre postes','Distancia entre postes')+'</div><div class="rp-row">'+chips('data-rs',[4,6,8],sp,function(v){return v+'′'})+'</div><p class="rp-note">'+_r3('6′ is the usual limit for wood posts. Use 8′ only if the maker of the system allows it.','6′ é o limite usual para poste de madeira. Use 8′ só se o fabricante do sistema permitir.','6′ es el límite usual para poste de madera. Usa 8′ solo si el fabricante lo permite.')+'</p>'+
  '<div class="rp-lab">'+_r3('Post','Poste','Poste')+'</div><div class="rp-row">'+[['auto',_r3('Automatic','Automático','Automático')],['m25',_r3('Metal 2 1/2″','Metal 2 1/2″','Metal 2 1/2″')],['m3',_r3('Metal 3″','Metal 3″','Metal 3″')],['w4',_r3('Wood 4×4','Madeira 4×4','Madera 4×4')],['s4',_r3('Sleeve over 4×4','Capa sobre 4×4','Funda sobre 4×4')],['w6',_r3('Wood 6×6','Madeira 6×6','Madera 6×6')]].map(function(o){return '<button type="button" data-rp="'+o[0]+'" class="rp-chip'+(o[0]===selPost?' on':'')+'" translate="no">'+o[1]+'</button>'}).join('')+'</div><p class="rp-note">'+_r3('Automatic picks the usual post for the type: 4×4 for wood, sleeve for composite and vinyl, metal for the others.','Automático escolhe o poste usual do tipo: 4×4 na madeira, capa no composite e no vinyl, metal nos outros.','Automático elige el poste usual del tipo: 4×4 en madera, funda en composite y vinilo, metal en los demás.')+'</p>'+
  '<div class="rp-lab">'+_r3('Post cap','Tampa do poste','Tapa del poste')+'</div><div class="rp-row">'+[['flat',_r3('Flat','Reta','Plana')],['pyr',_r3('Pyramid','Pirâmide','Pirámide')],['ball',_r3('Ball','Bola','Bola')],['light',_r3('With light','Com luz','Con luz')]].map(function(o){return '<button type="button" data-rc="'+o[0]+'" class="rp-chip'+(o[0]===selCap?' on':'')+'">'+o[1]+'</button>'}).join('')+'</div><p class="rp-note">'+_r3('Metal posts always get a flat cap.','Poste de metal fica sempre com tampa reta.','El poste de metal siempre lleva tapa plana.')+'</p>'+
  '<div class="rp-lab">'+_r3('How the post is fixed','Como o poste é preso','Cómo se fija el poste')+'</div><div class="rp-row">'+[['top',_r3('On top of the deck','Por cima do piso','Sobre el piso')],['fascia',_r3('On the side (fascia)','Na lateral (fascia)','En el lateral (fascia)')]].map(function(o){return '<button type="button" data-rm="'+o[0]+'" class="rp-chip'+(o[0]===selMount?' on':'')+'">'+o[1]+'</button>'}).join('')+'</div><p class="rp-note">'+_r3('Either way the post needs blocking in the frame under it. Do not notch a 4×4 post.','Nos dois casos o poste pede bloqueio na estrutura embaixo dele. Não faça entalhe em poste 4×4.','En ambos casos el poste pide bloqueo en la estructura debajo. No hagas muesca en un poste 4×4.')+'</p>'+
  '<label class="rp-check rp-gate"><input type="checkbox" data-rgate '+(railConfig.gate?'checked':'')+'> '+_r3('Gate at the top of the stairs','Portão no topo da escada','Puerta en lo alto de la escalera')+'</label>'+
  '<div class="rp-code"><b>'+_r3('Safety code (IRC R312 and R311.7.8)','Código de segurança (IRC R312 e R311.7.8)','Código de seguridad (IRC R312 y R311.7.8)')+'</b><ul>'+railCodeLines().map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul><p>'+_r3('The 3D already draws it this way: balusters with a 3 3/4″ gap, cables every 3″, rods every 4″ and the stair rail at 36″.','O 3D já desenha assim: balaústres com vão de 3 3/4″, cabos a cada 3″, barras a cada 4″ e o da escada a 36″.','El 3D ya lo dibuja así: balaustres con 3 3/4″ de espacio, cables cada 3″, barras cada 4″ y el de la escalera a 36″.')+'</p></div>'+
  '<button class="rp-save" type="button" data-rsave>'+_r3('Apply','Aplicar','Aplicar')+'</button></div>';
 var st=document.createElement('style');st.textContent='#dbproRailPanel{position:fixed;inset:0;z-index:2147483001}.rp-back{position:absolute;inset:0;background:rgba(15,23,42,.48)}.rp-card{position:absolute;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(94vw,540px);max-height:88dvh;overflow:auto;background:#fff;border-radius:22px;padding:16px;box-sizing:border-box;box-shadow:0 24px 70px rgba(0,0,0,.3);font-family:Inter,system-ui,sans-serif;color:#0F1B2D}.rp-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}.rp-head small{font-weight:800;color:#B45F00;letter-spacing:.8px;font-size:12px}.rp-head h2{font-size:19px;line-height:1.25;margin:4px 0 12px}.rp-head button{flex:none;width:44px;height:44px;border:0;border-radius:12px;background:#eef2f6;font-size:26px;color:#475569}.rp-check{display:flex!important;align-items:center;gap:10px;background:#f4f7fb;padding:12px;border-radius:12px;font-weight:700;font-size:15px}.rp-check input{width:22px;height:22px;flex:none}.rp-gate{margin-top:12px}.rp-lab{font-size:12.5px;font-weight:800;color:#475569;text-transform:uppercase;letter-spacing:.5px;margin:14px 0 6px}.rp-types{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rp-type{text-align:left;min-height:64px;padding:9px 10px;border:1.5px solid #CBD5E1;border-radius:12px;background:#fff;display:grid;gap:2px;align-content:start;font-family:inherit;color:#0F1B2D}.rp-type b{font-size:14px;line-height:1.2}.rp-type span{font-size:12px;line-height:1.3;color:#64748B}.rp-type.on{border-color:#E07800;background:#FFF4E5}.rp-row{display:flex;gap:8px;flex-wrap:wrap}.rp-chip{min-height:44px;padding:0 14px;border:1.5px solid #CBD5E1;border-radius:12px;background:#fff;font:700 14.5px/1.2 Inter,system-ui,sans-serif;color:#0F1B2D}.rp-chip.on{border-color:#E07800;background:#FFF4E5;color:#B45F00}.rp-note{margin:6px 0 0;font-size:12.5px;line-height:1.4;color:#64748B}.rp-code{margin-top:14px;border:1px solid #E2E8F0;border-radius:12px;padding:12px;background:#F8FAFC}.rp-code>b{font-size:14px}.rp-code ul{margin:8px 0 0;padding-left:18px;display:grid;gap:5px;font-size:13.5px;line-height:1.4}.rp-code p{margin:8px 0 0;font-size:12.5px;line-height:1.4;color:#475569}.rp-save{width:100%;min-height:50px;margin-top:14px;border:0;border-radius:12px;background:#E07800;color:#fff;font:800 16px/1 Inter,system-ui,sans-serif}';
 document.head.appendChild(st);document.body.appendChild(d);
 function pick(attr,cls,b){d.querySelectorAll('['+attr+']').forEach(function(x){x.classList.toggle('on',x===b)})}
 d.addEventListener('click',function(ev){var t=ev.target.closest('[data-rt]');if(t){sel=t.getAttribute('data-rt');pick('data-rt','on',t);return}
  var h=ev.target.closest('[data-rh]');if(h){hIn=Number(h.getAttribute('data-rh'));pick('data-rh','on',h);return}
  var rp=ev.target.closest('[data-rp]');if(rp){selPost=rp.getAttribute('data-rp');pick('data-rp','on',rp);return}
  var rcp=ev.target.closest('[data-rc]');if(rcp){selCap=rcp.getAttribute('data-rc');pick('data-rc','on',rcp);return}
  var rm=ev.target.closest('[data-rm]');if(rm){selMount=rm.getAttribute('data-rm');pick('data-rm','on',rm);return}
  var s=ev.target.closest('[data-rs]');if(s){sp=Number(s.getAttribute('data-rs'));pick('data-rs','on',s)}});
 function close(){d.remove();st.remove()}d.querySelector('.rp-back').onclick=close;d.querySelector('[data-rclose]').onclick=close;
 d.querySelector('[data-rsave]').onclick=function(){
  railConfig.enabled=d.querySelector('[data-renabled]').checked;
  if(sel!==railConfig.type){var def=null;RAIL_TYPES.forEach(function(t){if(t.k===sel)def=t.c});if(def&&RAIL_COLORS[def]){deckColorConfig.rail=def;saveDeckColors()}}
  railConfig.post=selPost;railConfig.cap=selCap;railConfig.mount=selMount;
  railConfig.type=sel;railConfig.height=hIn/12;railConfig.postSpacing=sp;railConfig.gate=d.querySelector('[data-rgate]').checked;saveRailConfig();close();scheduleRender()};
}

var houseConfig=(function(){try{return Object.assign({enabled:true,height:9,finish:'vinyl',doors:1,doorType:'sliding',windows:1,windowType:'double'},JSON.parse(localStorage.getItem('dbproHouse3D')||'{}'))}catch(e){return {enabled:true,height:9,finish:'vinyl',doors:1,doorType:'sliding',windows:1,windowType:'double'}}})();
function saveHouseConfig(){try{localStorage.setItem('dbproHouse3D',JSON.stringify(houseConfig))}catch(e){}}
function openHousePanel(){
 var old=document.getElementById('dbproHousePanel');if(old)old.remove();
 var d=document.createElement('div');d.id='dbproHousePanel';d.innerHTML='<div class="hp-back"></div><div class="hp-card"><div class="hp-head"><div><small>'+_rt('houseLabel')+'</small><h2>'+_rt('houseTitle')+'</h2></div><button type="button" data-hclose>×</button></div><label class="hp-check"><input type="checkbox" data-henabled '+(houseConfig.enabled?'checked':'')+'> '+_rt('showHouse')+'</label><div class="hp-grid"><label>'+_rt('wallHeight')+'<input type="number" min="7" max="20" step="0.5" data-hheight value="'+houseConfig.height+'"></label><label>'+_rt('finish')+'<select data-hfinish><option value="vinyl">Vinyl siding</option><option value="brick">Brick</option><option value="stucco">Stucco</option><option value="wood">Wood siding</option><option value="stone">Stone</option></select></label><label>'+_rt('doorQty')+'<input type="number" min="0" max="4" step="1" data-hdoors value="'+houseConfig.doors+'"></label><label>'+_rt('doorModel')+'<select data-hdoortype><option value="single">Single door</option><option value="double">Double/French door</option><option value="sliding">Sliding door</option><option value="patio">Patio door</option></select></label><label>'+_rt('windowQty')+'<input type="number" min="0" max="8" step="1" data-hwindows value="'+houseConfig.windows+'"></label><label>'+_rt('windowModel')+'<select data-hwindowtype><option value="single">Single hung</option><option value="double">Double hung</option><option value="sliding">Sliding window</option><option value="casement">Casement</option><option value="picture">Picture window</option></select></label></div><button class="hp-save" type="button" data-hsave>'+_rt('apply')+'</button></div>';
 var st=document.createElement('style');st.textContent='#dbproHousePanel{position:fixed;inset:0;z-index:2147483001}.hp-back{position:absolute;inset:0;background:rgba(15,23,42,.48)}.hp-card{position:absolute;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(92vw,560px);max-height:88dvh;overflow:auto;background:#fff;border-radius:24px;padding:20px;box-sizing:border-box;box-shadow:0 24px 70px rgba(0,0,0,.3);font-family:Arial,sans-serif;color:#1f2937}.hp-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}.hp-head small{font-weight:900;color:#1786d8;letter-spacing:1px}.hp-head h2{font-size:23px;margin:5px 0 14px}.hp-head button{width:48px;height:48px;border:0;border-radius:15px;background:#eef2f6;font-size:30px;color:#526170}.hp-check{display:flex!important;align-items:center;gap:10px;background:#eef8ff;padding:14px;border-radius:14px;font-weight:800;margin-bottom:14px}.hp-check input{width:22px;height:22px}.hp-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.hp-grid label{font-size:14px;font-weight:800}.hp-grid input,.hp-grid select{width:100%;box-sizing:border-box;margin-top:7px;padding:13px;border:1px solid #cbd5e1;border-radius:13px;background:#fff;font-size:16px;font-weight:700}.hp-save{width:100%;margin-top:18px;padding:15px;border:0;border-radius:15px;background:#168eea;color:#fff;font-size:17px;font-weight:900}@media(max-width:520px){.hp-grid{grid-template-columns:1fr}.hp-card{padding:17px}}';document.head.appendChild(st);document.body.appendChild(d);
 d.querySelector('[data-hfinish]').value=houseConfig.finish;d.querySelector('[data-hdoortype]').value=houseConfig.doorType;d.querySelector('[data-hwindowtype]').value=houseConfig.windowType;
 function close(){d.remove();st.remove()}d.querySelector('.hp-back').onclick=close;d.querySelector('[data-hclose]').onclick=close;d.querySelector('[data-hsave]').onclick=function(){houseConfig.enabled=d.querySelector('[data-henabled]').checked;houseConfig.height=clamp(d.querySelector('[data-hheight]').value,7,20);houseConfig.finish=d.querySelector('[data-hfinish]').value;houseConfig.doors=Math.round(clamp(d.querySelector('[data-hdoors]').value,0,4));houseConfig.doorType=d.querySelector('[data-hdoortype]').value;houseConfig.windows=Math.round(clamp(d.querySelector('[data-hwindows]').value,0,8));houseConfig.windowType=d.querySelector('[data-hwindowtype]').value;view.house=houseConfig.enabled;saveHouseConfig();var b=modal&&modal.querySelector('[data-house]');if(b)b.classList.toggle('active',view.house);close();scheduleRender()};
}

function n(v,d){v=Number(v);return Number.isFinite(v)&&Math.abs(v)<=100000?v:(d||0)}
function clamp(v,a,b){v=n(v,a);return Math.max(a,Math.min(b,v))}
function fmt(v){/* P84.27.04: nearest 1/16 in */var six=Math.round(Math.max(0,Number(v)||0)*192),f=Math.floor(six/192),r=six-f*192,inch=Math.floor(r/16),q=r%16,fr='';if(q){var d=q%2?1:q%4?2:q%8?4:8;fr=' '+(q/d)+'/'+(16/d)}return f+"'-"+inch+fr+'"'}
function lumberDepth(size,def){var m=String(size||'').match(/2x(\d+)/i);return m?Math.max(.3,Number(m[1])/12):def}
function lumberThick(){return 1.5/12}
function state(){return window.__DBPRO_DRAW_STATE||null}
function scale(){var e=document.getElementById('drawScale'),v=n(e&&e.value,24);return v>0?v:24}
function stairHeightInches(q){
 var candidates=[q&&q.deckHeight,q&&q.height,q&&q.deckHeightInches];
 for(var i=0;i<candidates.length;i++){var v=Number(candidates[i]);if(Number.isFinite(v)&&v>0)return Math.max(1,Math.min(144,v))}
 var risers=Math.max(2,Math.round(n(q&&q.risers,Math.max(1,n(q&&q.steps,4))+1)));
 var rise=Number(q&&q.rise);if(Number.isFinite(rise)&&rise>0)return Math.max(1,Math.min(144,rise*risers));
 var panel=document.getElementById('stairPanelHeight'),pv=Number(panel&&panel.value);if(Number.isFinite(pv)&&pv>0)return Math.max(1,Math.min(144,pv));
 return Math.max(1,Math.min(144,risers*7.5));
}

// P84.21.119 — recorta os joists na abertura real da escada antes de gerar o 3D.
function clipJoistsAtStairs(joists,stairs){
 if(!Array.isArray(joists)||!joists.length||!Array.isArray(stairs)||!stairs.length)return joists||[];
 var result=joists.slice();
 stairs.forEach(function(st){
  var ap=st&&st.attachPoint;if(!ap)return;
  var nx=0,ny=1;
  if(st.attachNormal&&Number.isFinite(Number(st.attachNormal.nx))&&Number.isFinite(Number(st.attachNormal.ny))){var nl=Math.hypot(Number(st.attachNormal.nx),Number(st.attachNormal.ny))||1;nx=Number(st.attachNormal.nx)/nl;ny=Number(st.attachNormal.ny)/nl}
  else{var a=(Number(st.rotation)||0)*Math.PI/180;nx=-Math.sin(a);ny=Math.cos(a)}
  var ux=ny,uy=-nx;
  var half=Math.max(.3,Number(st.width)||3)/2+.10;
  var run=Math.max(.6,(Number(st.steps)||1)*(Number(st.tread)||.9))+.18;
  var next=[];
  result.forEach(function(j){Array.prototype.push.apply(next,subtractOpening(j,ap,ux,uy,nx,ny,half,run))});
  result=next;
 });
 return result;
}
function subtractOpening(j,ap,ux,uy,nx,ny,half,run){
 var ax=j.a.x-ap.x,ay=j.a.y-ap.y,bx=j.b.x-ap.x,by=j.b.y-ap.y;
 var x0=ax*ux+ay*uy,y0=ax*nx+ay*ny,x1=bx*ux+by*uy,y1=bx*nx+by*ny;
 var dx=x1-x0,dy=y1-y0,t0=0,t1=1;
 function clip(p,q){if(Math.abs(p)<1e-9)return q>=0;var r=q/p;if(p<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}return true}
 // Stair opening rectangle: stair width and full run from header to beyond the deck.
 if(!(clip(-dx,x0+half)&&clip(dx,half-x0)&&clip(-dy,y0)&&clip(dy,run-y0))||t1<=t0)return [j];
 var eps=.025,out=[];
 function point(t){return {x:j.a.x+(j.b.x-j.a.x)*t,y:j.a.y+(j.b.y-j.a.y)*t}}
 if(t0>eps){var e0=Math.max(0,t0-eps);if(e0>eps)out.push({a:j.a,b:point(e0),size:j.size})}
 if(t1<1-eps){var s1=Math.min(1,t1+eps);if(1-s1>eps)out.push({a:point(s1),b:j.b,size:j.size})}
 return out;
}

/* P84.27.29: a deck drawn as two or more closed shapes that touch or overlap (for example a big
   rectangle plus a smaller one beside it) is one deck. This returns the outline of the union, so the
   3D does not put a railing across the middle or leave part of the floor open. Rectangular (square-corner)
   drawings get an exact union; drawings with angled sides only lose the sides that fall inside another shape. */
function unionOutline(sides){
 var TOL=2.5,out={sides:sides,area:0,merged:false};
 if(!sides||sides.length<6)return out;
 function near(p,q){return Math.abs(p.x-q.x)<=TOL&&Math.abs(p.y-q.y)<=TOL}
 var left=sides.slice(),loops=[],loose=[];
 while(left.length){
  var first=left.shift(),pts=[first.a,first.b],used=[first],cur=first.b,guard=0,closed=false;
  while(guard++<400){
   if(pts.length>3&&near(cur,pts[0])){closed=true;break}
   var hit=-1,rev=false;
   for(var i=0;i<left.length;i++){if(near(left[i].a,cur)){hit=i;break}if(near(left[i].b,cur)){hit=i;rev=true;break}}
   if(hit<0)break;var q=left.splice(hit,1)[0];used.push(q);cur=rev?q.a:q.b;pts.push(cur);
  }
  if(closed){pts.pop();loops.push({pts:pts,sides:used})}else loose=loose.concat(used);
 }
 if(loops.length<2)return out;
 function inside(L,x,y){var c=false,p=L.pts;for(var i=0,j=p.length-1;i<p.length;j=i++){if((p[i].y>y)!==(p[j].y>y)&&x<(p[j].x-p[i].x)*(y-p[i].y)/((p[j].y-p[i].y)||1e-9)+p[i].x)c=!c}return c}
 var ortho=loops.every(function(L){return L.sides.every(function(q){return Math.abs(q.a.x-q.b.x)<=TOL||Math.abs(q.a.y-q.b.y)<=TOL})});
 if(!ortho){
  /* angled drawing: drop the sides whose middle lies inside another shape */
  var keep=[];
  loops.forEach(function(L,li){L.sides.forEach(function(q){var mx=(q.a.x+q.b.x)/2,my=(q.a.y+q.b.y)/2,dx=q.b.y-q.a.y,dy=-(q.b.x-q.a.x),l=Math.hypot(dx,dy)||1,ex=dx/l*3,ey=dy/l*3;
   var hid=loops.some(function(M,mi){return mi!==li&&inside(M,mx+ex,my+ey)&&inside(M,mx-ex,my-ey)});if(!hid)keep.push(q)})});
  return {sides:keep.concat(loose),area:0,merged:keep.length!==sides.length-loose.length};
 }
 function uniq(vals){vals.sort(function(a,b){return a-b});var r=[];vals.forEach(function(v){if(!r.length||v-r[r.length-1]>TOL)r.push(v)});return r}
 var xs=[],ys=[];loops.forEach(function(L){L.pts.forEach(function(p){xs.push(p.x);ys.push(p.y)})});xs=uniq(xs);ys=uniq(ys);
 if(xs.length<2||ys.length<2||xs.length*ys.length>40000)return out;
 var nx=xs.length-1,ny=ys.length-1,cell=[],area=0;
 for(var j=0;j<ny;j++){cell[j]=[];for(var i2=0;i2<nx;i2++){var cx=(xs[i2]+xs[i2+1])/2,cy=(ys[j]+ys[j+1])/2,inn=loops.some(function(L){return inside(L,cx,cy)});cell[j][i2]=inn;if(inn)area+=(xs[i2+1]-xs[i2])*(ys[j+1]-ys[j])}}
 function at(i,j){return i>=0&&j>=0&&i<nx&&j<ny&&cell[j][i]}
 var segs=[];
 /* horizontal boundary runs */
 for(var jy=0;jy<=ny;jy++){var start=null;for(var ix=0;ix<=nx;ix++){var b=ix<nx&&(at(ix,jy-1)!==at(ix,jy));if(b&&start===null)start=ix;if((!b||ix===nx)&&start!==null){segs.push({a:{x:xs[start],y:ys[jy]},b:{x:xs[ix],y:ys[jy]}});start=null}
   /* break a run where the inside flips side, so corners stay corners */
   if(b&&start!==null&&ix+1<nx&&(at(ix+1,jy-1)!==at(ix+1,jy))&&(at(ix,jy)!==at(ix+1,jy))){segs.push({a:{x:xs[start],y:ys[jy]},b:{x:xs[ix+1],y:ys[jy]}});start=ix+1}}}
 for(var kx=0;kx<=nx;kx++){var st2=null;for(var ky=0;ky<=ny;ky++){var b2=ky<ny&&(at(kx-1,ky)!==at(kx,ky));if(b2&&st2===null)st2=ky;if((!b2||ky===ny)&&st2!==null){segs.push({a:{x:xs[kx],y:ys[st2]},b:{x:xs[kx],y:ys[ky]}});st2=null}
   if(b2&&st2!==null&&ky+1<ny&&(at(kx-1,ky+1)!==at(kx,ky+1))&&(at(kx,ky)!==at(kx,ky+1))){segs.push({a:{x:xs[kx],y:ys[st2]},b:{x:xs[kx],y:ys[ky+1]}});st2=ky+1}}}
 /* a run must also stop where a perpendicular boundary crosses it (T corners) */
 function split(list){var res=[];list.forEach(function(q){var hor=Math.abs(q.a.y-q.b.y)<1e-6,cuts=[];
   list.forEach(function(o){var oh=Math.abs(o.a.y-o.b.y)<1e-6;if(oh===hor)return;[o.a,o.b].forEach(function(p){if(hor){if(Math.abs(p.y-q.a.y)<1e-6&&p.x>Math.min(q.a.x,q.b.x)+1e-6&&p.x<Math.max(q.a.x,q.b.x)-1e-6)cuts.push(p.x)}else{if(Math.abs(p.x-q.a.x)<1e-6&&p.y>Math.min(q.a.y,q.b.y)+1e-6&&p.y<Math.max(q.a.y,q.b.y)-1e-6)cuts.push(p.y)}})});
   if(!cuts.length){res.push(q);return}
   cuts.sort(function(a,b){return a-b});var prev=hor?Math.min(q.a.x,q.b.x):Math.min(q.a.y,q.b.y),end=hor?Math.max(q.a.x,q.b.x):Math.max(q.a.y,q.b.y);
   cuts.concat([end]).forEach(function(c){if(c-prev>1e-6)res.push(hor?{a:{x:prev,y:q.a.y},b:{x:c,y:q.a.y}}:{a:{x:q.a.x,y:prev},b:{x:q.a.x,y:c}});prev=c})});return res}
 segs=split(segs);
 return {sides:segs.concat(loose),area:area,merged:true};
}
window.dbproUnionOutline=unionOutline;
function model(){
 var st=state(),items=st&&Array.isArray(st.items)?st.items:[],sc=scale();
 var per=[],jo=[],be=[],fo=[],stairs=[];
 items.slice(0,1200).forEach(function(it){
  if(!it)return;
  if(it.type==='footing'&&Number.isFinite(Number(it.x))&&Number.isFinite(Number(it.y))){fo.push(it);return}
  if(it.type==='stair'){stairs.push(it);return}
  if(it.type!=='side'||!it.a||!it.b)return;
  var a={x:n(it.a.x),y:n(it.a.y)},b={x:n(it.b.x),y:n(it.b.y)};
  if(it.joist)jo.push({a:a,b:b,size:it.size||'2x10'});
  else if(it.beam)be.push({a:a,b:b,size:it.size||'2x10',plies:Math.max(1,Math.min(6,Math.round(n(it.plies,2)))),type:it.beamType||'drop',ref:it});
  else if(!it.dimension&&it.type!=='dim')per.push({a:a,b:b});
 });
 try{var un=unionOutline(per);if(un&&un.merged&&un.sides.length>=3)per=un.sides}catch(_){}
 var pts=[];per.forEach(function(q){pts.push(q.a,q.b)});if(!pts.length){jo.concat(be).forEach(function(q){pts.push(q.a,q.b)})}
 if(!pts.length)return null;
 var minX=Math.min.apply(null,pts.map(function(p){return p.x})),maxX=Math.max.apply(null,pts.map(function(p){return p.x})),minY=Math.min.apply(null,pts.map(function(p){return p.y})),maxY=Math.max.apply(null,pts.map(function(p){return p.y}));
 if(!(maxX>minX&&maxY>minY))return null;
 var m_w=(maxX-minX)/sc, m_h=(maxY-minY)/sc;
 function pt(p){return {x:(p.x-minX)/sc,y:(p.y-minY)/sc}}
 var mappedStairs=stairs.map(function(q){/* P84.22.91: preserve the exact 2D stair side in 3D; no horizontal mirroring. */var ap=q.attachPoint&&Number.isFinite(Number(q.attachPoint.x))&&Number.isFinite(Number(q.attachPoint.y))?{x:(n(q.attachPoint.x)-minX)/sc,y:(n(q.attachPoint.y)-minY)/sc}:null;var an=q.attachNormal&&Number.isFinite(Number(q.attachNormal.nx))&&Number.isFinite(Number(q.attachNormal.ny))?{nx:n(q.attachNormal.nx),ny:n(q.attachNormal.ny)}:null;var deckHeight=stairHeightInches(q),maxRiser=clamp(Number.isFinite(Number(q.maxRiser))?Number(q.maxRiser):7.75,4,9),auto=q.autoSteps!==false;var risers=auto?Math.max(2,Math.ceil(deckHeight/maxRiser)):Math.max(2,Math.round(n(q.risers,Math.max(1,n(q.steps,4))+1)));risers=Math.min(24,risers);var steps=Math.max(1,Math.min(23,risers-1)),rise=deckHeight/risers;return {x:(n(q.x)-minX)/sc,y:(n(q.y)-minY)/sc,width:clamp(q.width,.5,12),steps:steps,risers:risers,rise:rise,tread:clamp(q.tread,.25,1.5),rotation:n(q.rotation),deckHeight:deckHeight,maxRiser:maxRiser,autoSteps:auto,attachPoint:ap,attachNormal:an,attachedEdge:q.attachedEdge,stairType:q.stairType||'straight',landUp:n(q.landUp,0),landLen:n(q.landLen,0)}});
 var mappedPer=per.map(function(q){return {a:pt(q.a),b:pt(q.b)}});
 var mappedJoists=jo.map(function(q){return {a:pt(q.a),b:pt(q.b),size:q.size}});
 // Keep interior joists inside the rim/ledger faces. The 2D side paths represent
 // the framing centerlines, while the 3D rim has real 1.5 in thickness. Endpoints
 // touching a perimeter line are therefore pulled inward by half that thickness
 // plus a tiny visual clearance. Stair-trimmed ends are not affected.
 function pointSegmentDistance(p,a,b){
  var dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy;if(!l2)return Math.hypot(p.x-a.x,p.y-a.y);
  var t=((p.x-a.x)*dx+(p.y-a.y)*dy)/l2;t=Math.max(0,Math.min(1,t));
  return Math.hypot(p.x-(a.x+t*dx),p.y-(a.y+t*dy));
 }
 function touchesPerimeter(p){
  var tol=Math.max(.045,lumberThick()*.65);
  return mappedPer.some(function(edge){return pointSegmentDistance(p,edge.a,edge.b)<=tol});
 }
 function pullInside(p,other){
  var dx=other.x-p.x,dy=other.y-p.y,L=Math.hypot(dx,dy)||1;
  var inset=lumberThick()/2+.012;
  return {x:p.x+dx/L*inset,y:p.y+dy/L*inset};
 }
 /* P84.22.73-v3: Clip helpers for raw pixel coords */
 function rawPointInDeck(px,py){
  var cr=0;
  for(var pi=0;pi<per.length;pi++){
   var pa=per[pi].a,pb=per[pi].b;
   if((pa.y>py)===(pb.y>py))continue;
   var ix=pa.x+(py-pa.y)*(pb.x-pa.x)/((pb.y-pa.y)||1e-9);
   if(ix>px)cr++;
  }
  return(cr%2)===1;
 }
 function clipBeamRaw(qa,qb){
  if(per.length<3)return [{a:qa,b:qb}];
  var ax=qa.x,ay=qa.y,bx=qb.x,by=qb.y,rx=bx-ax,ry=by-ay,ts=[0,1];
  for(var ei=0;ei<per.length;ei++){
   var ea=per[ei].a,eb=per[ei].b,sx=eb.x-ea.x,sy=eb.y-ea.y;
   var den=rx*sy-ry*sx;if(Math.abs(den)<1e-8)continue;
   var ddx=ea.x-ax,ddy=ea.y-ay;
   var t=(ddx*sy-ddy*sx)/den,u=(ddx*ry-ddy*rx)/den;
   if(t>-1e-7&&t<1+1e-7&&u>-1e-7&&u<1+1e-7)ts.push(Math.max(0,Math.min(1,t)));
  }
  ts.sort(function(c,d){return c-d});
  var uniq=[];ts.forEach(function(t){if(!uniq.length||Math.abs(t-uniq[uniq.length-1])>1e-5)uniq.push(t)});
  var segs=[];
  for(var ni=0;ni<uniq.length-1;ni++){
   var t0=uniq[ni],t1=uniq[ni+1];if(t1-t0<1e-6)continue;
   var tm=(t0+t1)/2;
   if(!rawPointInDeck(ax+rx*tm,ay+ry*tm))continue;
   segs.push({a:{x:ax+rx*t0,y:ay+ry*t0},b:{x:ax+rx*t1,y:ay+ry*t1}});
  }
  return segs;
 }
 /* Clip joists to deck perimeter */
 try{
  var clippedJoists=[];
  jo.forEach(function(q){
   var segs=clipBeamRaw(q.a,q.b);
   for(var si=0;si<segs.length;si++){
    var sa=pt(segs[si].a),sb=pt(segs[si].b);
    if(touchesPerimeter(sa))sa=pullInside(sa,sb);
    if(touchesPerimeter(sb))sb=pullInside(sb,sa);
    if(Math.hypot(sb.x-sa.x,sb.y-sa.y)>.08)clippedJoists.push({a:sa,b:sb,size:q.size});
   }
  });
  mappedJoists=clippedJoists;
 }catch(e){/* fallback: use unclipped joists */}
 mappedJoists=clipJoistsAtStairs(mappedJoists,mappedStairs);
 /* Clip beams to deck perimeter */
 var mappedBeams=[];
 try{
  be.forEach(function(q){
   var segs=clipBeamRaw(q.a,q.b);
   for(var si=0;si<segs.length;si++){
    var sa=pt(segs[si].a),sb=pt(segs[si].b);
    if(Math.hypot(sb.x-sa.x,sb.y-sa.y)>.08)
     mappedBeams.push({a:sa,b:sb,size:q.size,plies:q.plies,type:q.type,ref:q.ref});
   }
  });
 }catch(e){/* fallback: use unclipped beams */
  mappedBeams=be.map(function(q){return {a:pt(q.a),b:pt(q.b),size:q.size,plies:q.plies,type:q.type,ref:q.ref}});
 }
 return {w:m_w,h:m_h,sourceCount:items.length,per:mappedPer,jo:mappedJoists,be:mappedBeams,fo:fo.map(function(q){return {x:(n(q.x)-minX)/sc,y:(n(q.y)-minY)/sc,dia:n(q.dia,16),depth:n(q.depth,36),post:q.post||'6x6',beamRef:q.beamRef}}),stairs:mappedStairs};
}
function makeSectionSvg(m){
 if(!m)return '<div class="safe3d-error">Draw a perimeter to generate the cross-section.</div>';
 var W=820,H=560,deckY=190,groundY=455;
 var beam=m.be[0]||null,footing=m.fo[0]||null;
 var joistDepth=54,decking=12,beamDepth=72;
 var x0=120,x1=690,mid=(x0+x1)/2,postX=beam?mid:520;
 var out=[];
 out.push('<svg class="section-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Deck structural cross-section"><style>');
 out.push('.sbg{fill:#fff}.wood{fill:#b37a43;stroke:#5f3d20;stroke-width:2}.wood2{fill:#d5a26b;stroke:#6b4423;stroke-width:1.5}.concrete{fill:#d9dde0;stroke:#667078;stroke-width:2}.soil{fill:#f4f1eb;stroke:#b6a98f;stroke-width:1.5}.dim{stroke:#1f5da8;stroke-width:1.5;fill:none}.txt{font:700 14px Arial;fill:#24313a}.sub{font:600 12px Arial;fill:#53616a}.call{stroke:#4b5563;stroke-width:1.2;fill:none}</style><rect class="sbg" width="820" height="560"/>');
 out.push('<text class="txt" x="28" y="34">SECTION A–A · DECK FRAMING</text><text class="sub" x="28" y="55">Corte esquemático baseado na estrutura do 2D</text>');
 out.push('<rect class="soil" x="55" y="'+groundY+'" width="710" height="70"/>');
 out.push('<rect class="wood2" x="'+x0+'" y="'+deckY+'" width="'+(x1-x0)+'" height="'+decking+'"/>');
 out.push('<rect class="wood" x="'+(x0+18)+'" y="'+(deckY+decking)+'" width="'+(x1-x0-36)+'" height="'+joistDepth+'"/>');
 if(beam)out.push('<rect class="wood" x="'+(postX-120)+'" y="'+(deckY+decking+joistDepth)+'" width="240" height="'+beamDepth+'"/>');
 if(footing){out.push('<rect class="wood" x="'+(postX-18)+'" y="'+(deckY+decking+joistDepth+beamDepth)+'" width="36" height="'+(groundY-(deckY+decking+joistDepth+beamDepth)-12)+'"/>');out.push('<ellipse class="concrete" cx="'+postX+'" cy="'+(groundY+18)+'" rx="42" ry="18"/><rect class="concrete" x="'+(postX-42)+'" y="'+(groundY+18)+'" width="84" height="55"/><ellipse class="concrete" cx="'+postX+'" cy="'+(groundY+73)+'" rx="42" ry="18"/>')}
 out.push('<path class="dim" d="M90 '+deckY+' V'+groundY+' M82 '+deckY+' H98 M82 '+groundY+' H98"/><text class="txt" x="36" y="'+((deckY+groundY)/2)+'" transform="rotate(-90 36 '+((deckY+groundY)/2)+')">DECK HEIGHT</text>');
 out.push('<path class="call" d="M'+(x1-40)+' '+(deckY+6)+' H760"/><text class="sub" x="610" y="'+(deckY-8)+'">Decking boards</text>');
 out.push('<path class="call" d="M'+(x1-70)+' '+(deckY+decking+joistDepth/2)+' H760"/><text class="sub" x="620" y="'+(deckY+decking+joistDepth/2-8)+'">Joist framing</text>');
 if(beam)out.push('<path class="call" d="M'+(postX+120)+' '+(deckY+decking+joistDepth+beamDepth/2)+' H760"/><text class="sub" x="640" y="'+(deckY+decking+joistDepth+beamDepth/2-8)+'">'+beam.plies+'-ply '+beam.size+' beam</text>');
 if(footing)out.push('<path class="call" d="M'+(postX+42)+' '+(groundY+48)+' H760"/><text class="sub" x="640" y="'+(groundY+40)+'">Ø'+Math.round(footing.dia)+' in footing · '+Math.round(footing.depth)+' in deep</text>');
 out.push('<text class="sub" x="28" y="540">Verify spans, loads, soil, frost depth and local code before construction.</text></svg>');
 return out.join('');
}
function makeSvg(m){
 if(view.mode==='section')return makeSectionSvg(m);
 if(!m)return '<div class="safe3d-error">Draw a perimeter to generate the model.</div>';
 var stairDeckHeight=(m.stairs&&m.stairs.length)?stairHeightInches(m.stairs[0]):(window.dbproDeckHeightIn?window.dbproDeckHeightIn():36),deckZ=stairDeckHeight/12,beamZ=Math.max(.35,deckZ-.92),W=820,H=560,groundZ=0,cx=m.w/2,cy=m.h/2;
 var ex=view.exploded?1:0,deckLift=ex*1.65,joistLift=ex*.75,beamDrop=ex*.8;
 /* P84.27.22: the camera frames the deck together with its stairs, so a long stair is not cut off. */
 var fitSpan=Math.max(m.w,m.h),fitBox={x0:0,y0:0,x1:m.w,y1:m.h};
 (function(){
  var x0=0,y0=0,x1=m.w,y1=m.h,any=false;
  function add(x,y){if(!isFinite(x)||!isFinite(y))return;any=true;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
  (m.stairs||[]).forEach(function(q){
   var R=Math.max(2,Math.round(Number(q.risers)||q.steps+1)),t=q.stairType,land=t&&t!=='straight'&&R>=4,up=land?Math.min(R-2,Math.max(2,Math.round(Number(q.landUp)||Math.round(R/2)))):0,low=R-up;
   var run=land?(up-1)*q.tread:q.steps*q.tread,nx=0,ny=1,ax,ay;
   if(q.attachPoint&&q.attachNormal){var nl=Math.hypot(q.attachNormal.nx,q.attachNormal.ny)||1;nx=q.attachNormal.nx/nl;ny=q.attachNormal.ny/nl;ax=q.attachPoint.x;ay=q.attachPoint.y}
   else{var ang=(q.rotation||0)*Math.PI/180;nx=-Math.sin(ang);ny=Math.cos(ang);if(q.attachPoint){ax=q.attachPoint.x;ay=q.attachPoint.y}else{ax=q.x-nx*run/2;ay=q.y-ny*run/2}}
   var lx=ny,ly=-nx,h=q.width/2,len=land?Math.max(t==='front'?2:q.width,Number(q.landLen)||Math.max(3,q.width)):0,lowRun=land?(low-1)*q.tread:0;
   var far=run+len+(t==='front'?lowRun:0)+.8,sl=(land&&(t==='right'||t==='both'))?lowRun+.8:0,sr=(land&&(t==='left'||t==='both'))?lowRun+.8:0;
   add(ax+lx*h,ay+ly*h);add(ax-lx*h,ay-ly*h);add(ax+nx*far+lx*(h+sl),ay+ny*far+ly*(h+sl));add(ax+nx*far-lx*(h+sr),ay+ny*far-ly*(h+sr));
  });
  if(any){cx=(x0+x1)/2;cy=(y0+y1)/2;fitSpan=Math.max(x1-x0,y1-y0)}
  fitBox={x0:x0,y0:y0,x1:x1,y1:y1};
 })();
 var base=Math.min(48,510/Math.max(2,fitSpan+6))*view.zoom;
 var yaw=view.yaw*Math.PI/180,pitch=view.pitch*Math.PI/180;
 function P(x,y,z){
  var X=x-cx,Y=y-cy,Z=z-3.2;
  var xr=X*Math.cos(yaw)-Y*Math.sin(yaw),yr=X*Math.sin(yaw)+Y*Math.cos(yaw);
  var yr2=yr*Math.cos(pitch)-Z*Math.sin(pitch),zr=yr*Math.sin(pitch)+Z*Math.cos(pitch);
  return {x:410+view.panX-xr*base,y:300+view.panY-zr*base*.86,depth:yr2};
 }
 function path(ps,cls){return '<path class="'+cls+'" d="M'+ps.map(function(p){return p.x.toFixed(1)+' '+p.y.toFixed(1)}).join('L')+'Z"/>'}
 function line(a,b,cls){return '<line class="'+cls+'" x1="'+a.x.toFixed(1)+'" y1="'+a.y.toFixed(1)+'" x2="'+b.x.toFixed(1)+'" y2="'+b.y.toFixed(1)+'"/>'}
 function box(a,b,z,depth,width,cls){
  var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,nx=-dy/L*(width/2),ny=dx/L*(width/2),q=[{x:a.x+nx,y:a.y+ny},{x:b.x+nx,y:b.y+ny},{x:b.x-nx,y:b.y-ny},{x:a.x-nx,y:a.y-ny}],top=q.map(function(p){return P(p.x,p.y,z)}),bot=q.map(function(p){return P(p.x,p.y,z-depth)});return path(top,cls+' top')+path([top[1],top[2],bot[2],bot[1]],cls+' side')+path([top[2],top[3],bot[3],bot[2]],cls+' side')
 }
 function slopeBox(a,b,z1,z2,height,width,cls){
 var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,nx=-dy/L*(width/2),ny=dx/L*(width/2);
 var pts=[P(a.x+nx,a.y+ny,z1),P(b.x+nx,b.y+ny,z2),P(b.x-nx,b.y-ny,z2),P(a.x-nx,a.y-ny,z1),P(a.x+nx,a.y+ny,z1-height),P(b.x+nx,b.y+ny,z2-height),P(b.x-nx,b.y-ny,z2-height),P(a.x-nx,a.y-ny,z1-height)];
 return path([pts[0],pts[1],pts[2],pts[3]],cls+' top')+path([pts[0],pts[1],pts[5],pts[4]],cls+' side')+path([pts[1],pts[2],pts[6],pts[5]],cls+' side');
}
function houseWall(){
 if(!view.house||!houseConfig.enabled||view.mode==='wire')return '';
 var z0=Math.max(0,deckZ-.1),z1=z0+clamp(houseConfig.height,7,20),edge='top',st=m.stairs&&m.stairs[0];
 if(st&&st.attachNormal){var nx=n(st.attachNormal.nx),ny=n(st.attachNormal.ny);if(Math.abs(ny)>=Math.abs(nx)&&ny<0)edge='bottom'}
 var L=(edge==='left'||edge==='right')?m.h:m.w,wallOffset=.18;
 function WP(pos,z){if(edge==='bottom')return P(pos,m.h+wallOffset,z);if(edge==='left')return P(-wallOffset,pos,z);if(edge==='right')return P(m.w+wallOffset,pos,z);return P(pos,-wallOffset,z)}
 var cls='housewall finish-'+houseConfig.finish,zg=groundZ-.02,out=path([WP(0,zg),WP(L,zg),WP(L,z1),WP(0,z1)],cls)+line(WP(0,z1),WP(L,z1),'outline');houseNear=((edge==='bottom'?1:-1)*Math.cos(yaw))*Math.cos(pitch)<-.02;
 // Revestimento visual: linhas of siding, juntas of madeira, tijolo ou pedra.
 var textureStep=houseConfig.finish==='brick'?.55:houseConfig.finish==='stone'?.8:houseConfig.finish==='wood'?.72:.42;
 if(houseConfig.finish!=='stucco')for(var tz=zg+textureStep;tz<z1;tz+=textureStep)out+=line(WP(.04,tz),WP(L-.04,tz),'walltexture');
 if(houseConfig.finish==='brick')for(var bz=zg+.25,row=0;bz<z1;bz+=.55,row++){for(var bx=(row%2?.45:.15);bx<L;bx+=.9)out+=line(WP(bx,bz-.25),WP(bx,bz+.25),'walltexture brickjoint')}
 function opening(pos,w,bottom,h,type){var l=Math.max(.15,pos-w/2),r=Math.min(L-.15,pos+w/2);if(r<=l)return;var p=[WP(l,z0+bottom),WP(r,z0+bottom),WP(r,z0+bottom+h),WP(l,z0+bottom+h)];
  /* P84.22.73: Enhanced realistic door and window rendering */
  out+=path(p,type);
  /* Outer frame trim (thicker, visible casing) */
  out+=line(WP(l,z0+bottom),WP(l,z0+bottom+h),'frame-outer')+line(WP(r,z0+bottom),WP(r,z0+bottom+h),'frame-outer')+line(WP(l,z0+bottom+h),WP(r,z0+bottom+h),'frame-outer')+line(WP(l,z0+bottom),WP(r,z0+bottom),'frame-outer');
  /* Inner frame */
  var il=l+.08,ir=r-.08,ib=z0+bottom+.08,it=z0+bottom+h-.08;
  out+=line(WP(il,ib),WP(il,it),'frame')+line(WP(ir,ib),WP(ir,it),'frame')+line(WP(il,it),WP(ir,it),'frame')+line(WP(il,ib),WP(ir,ib),'frame');
  if(type.indexOf('door')>=0){
    if(houseConfig.doorType==='sliding'||houseConfig.doorType==='patio'){
      /* Sliding/patio glass door: two panels, handle bar, bottom track */
      var mid=(l+r)/2;
      out+=line(WP(mid,z0+bottom+.12),WP(mid,z0+bottom+h-.12),'glassline-heavy');
      /* Glass reflection highlights */
      out+=line(WP(l+.3,z0+bottom+h*.2),WP(l+.3,z0+bottom+h*.8),'glass-reflect');
      out+=line(WP(mid+.3,z0+bottom+h*.15),WP(mid+.3,z0+bottom+h*.75),'glass-reflect');
      /* Bottom track */
      out+=line(WP(l+.05,z0+bottom+.06),WP(r-.05,z0+bottom+.06),'track');
      /* Top track */
      out+=line(WP(l+.05,z0+bottom+h-.06),WP(r-.05,z0+bottom+h-.06),'track-top');
      /* Handle bar on right panel */
      var hx=mid-.15,hz1=z0+bottom+h*.42,hz2=z0+bottom+h*.58;
      out+=line(WP(hx,hz1),WP(hx,hz2),'door-handle-bar');
    }else if(houseConfig.doorType==='double'){
      var dm=(l+r)/2;
      out+=line(WP(dm,z0+bottom+.08),WP(dm,z0+bottom+h-.08),'glassline-heavy');
      /* Glass panels with reflection */
      out+=line(WP(l+.35,z0+bottom+h*.2),WP(l+.35,z0+bottom+h*.7),'glass-reflect');
      out+=line(WP(r-.35,z0+bottom+h*.2),WP(r-.35,z0+bottom+h*.7),'glass-reflect');
      /* Decorative cross in each panel */
      out+=line(WP((l+dm)/2,z0+bottom+h*.3),WP((l+dm)/2,z0+bottom+h*.7),'glass-muntin');
      out+=line(WP((dm+r)/2,z0+bottom+h*.3),WP((dm+r)/2,z0+bottom+h*.7),'glass-muntin');
      /* Door handles */
      var hy=z0+bottom+h*.48;
      out+='<circle class="doorhandle" cx="'+WP(dm-.14,hy).x.toFixed(1)+'" cy="'+WP(dm-.14,hy).y.toFixed(1)+'" r="3"/>';
      out+='<circle class="doorhandle" cx="'+WP(dm+.14,hy).x.toFixed(1)+'" cy="'+WP(dm+.14,hy).y.toFixed(1)+'" r="3"/>';
    }else{
      /* Single door with panel detail */
      var pw=r-l,ph=h;
      out+=line(WP(l+pw*.2,z0+bottom+ph*.55),WP(l+pw*.2,z0+bottom+ph*.9),'panel-line');
      out+=line(WP(l+pw*.8,z0+bottom+ph*.55),WP(l+pw*.8,z0+bottom+ph*.9),'panel-line');
      out+=line(WP(l+pw*.2,z0+bottom+ph*.55),WP(l+pw*.8,z0+bottom+ph*.55),'panel-line');
      out+=line(WP(l+pw*.2,z0+bottom+ph*.9),WP(l+pw*.8,z0+bottom+ph*.9),'panel-line');
      /* Upper glass panel */
      out+=line(WP(l+pw*.2,z0+bottom+ph*.12),WP(l+pw*.2,z0+bottom+ph*.48),'panel-line');
      out+=line(WP(l+pw*.8,z0+bottom+ph*.12),WP(l+pw*.8,z0+bottom+ph*.48),'panel-line');
      out+=line(WP(l+pw*.2,z0+bottom+ph*.12),WP(l+pw*.8,z0+bottom+ph*.12),'panel-line');
      out+=line(WP(l+pw*.2,z0+bottom+ph*.48),WP(l+pw*.8,z0+bottom+ph*.48),'panel-line');
      /* Handle */
      out+='<circle class="doorhandle" cx="'+WP(r-.2,z0+bottom+h*.48).x.toFixed(1)+'" cy="'+WP(r-.2,z0+bottom+h*.48).y.toFixed(1)+'" r="3.2"/>';
    }
  }else{
    /* Window rendering */
    var midx=(l+r)/2,midz=z0+bottom+h/2;
    /* Mullions / grid */
    out+=line(WP(midx,z0+bottom+.08),WP(midx,z0+bottom+h-.08),'glassline-heavy');
    if(houseConfig.windowType!=='picture')out+=line(WP(l+.08,midz),WP(r-.08,midz),'glassline-heavy');
    /* Glass reflection */
    out+=line(WP(l+.25,z0+bottom+h*.15),WP(l+.25,z0+bottom+h*.85),'glass-reflect');
    if(houseConfig.windowType==='double'||houseConfig.windowType==='casement'){
      /* Extra mullion detail for double/casement */
      out+=line(WP((l+midx)/2,z0+bottom+.1),WP((l+midx)/2,z0+bottom+h-.1),'glass-muntin');
      out+=line(WP((midx+r)/2,z0+bottom+.1),WP((midx+r)/2,z0+bottom+h-.1),'glass-muntin');
    }
    /* Sill (thicker, more visible) */
    out+=line(WP(l-.12,z0+bottom-.06),WP(r+.12,z0+bottom-.06),'sill-heavy');
    out+=line(WP(l-.1,z0+bottom-.12),WP(r+.1,z0+bottom-.12),'sill');
    /* Header */
    out+=line(WP(l-.1,z0+bottom+h+.06),WP(r+.1,z0+bottom+h+.06),'sill');
  }
 }
 var doors=Math.max(0,houseConfig.doors|0),wins=Math.max(0,houseConfig.windows|0),doorW=houseConfig.doorType==='single'?3:houseConfig.doorType==='double'?6:6.5,doorH=6.8;
 for(var i=0;i<doors;i++)opening(L*(i+1)/(doors+1),Math.min(doorW,L*.38),0,doorH,'door opening-'+houseConfig.doorType);
 for(var j=0;j<wins;j++){var pos=L*(j+1)/(wins+1);var blocked=false;for(var k=0;k<doors;k++)if(Math.abs(pos-L*(k+1)/(doors+1))<Math.min(doorW,4))blocked=true;if(!blocked)opening(pos,Math.min(houseConfig.windowType==='picture'?5:3.4,L*.28),3.2,houseConfig.windowType==='picture'?3.6:3,'window opening-'+houseConfig.windowType)}
 return out;
}
function post(x,y,size){var w=size==='4x4'?3.5/12:5.5/12,z1=beamZ-beamDrop-lumberDepth((m.be[0]||{}).size,.8)+.01,z0=.05,q=[{x:x-w/2,y:y-w/2},{x:x+w/2,y:y-w/2},{x:x+w/2,y:y+w/2},{x:x-w/2,y:y+w/2}],top=q.map(function(p){return P(p.x,p.y,z1)}),bot=q.map(function(p){return P(p.x,p.y,z0)});return path(top,'post top')+path([top[1],top[2],bot[2],bot[1]],'post side')+path([top[2],top[3],bot[3],bot[2]],'post side')}
 /* P84.27.33: one railing builder for deck, landing and stairs. Sizes follow the real parts and the code:
    balusters with a 3 3/4 in clear gap (limit 4 in), cables every 3 in, rods every 4 in, bottom gap under 4 in. */
 var RS=({wood:{kind:'bal',post:3.5,top:3.5,bal:1.5},composite:{kind:'bal',post:4.5,top:3.5,bal:1.4},vinyl:{kind:'bal',post:4,top:3.5,bal:1.25},aluminum:{kind:'bal',post:2.5,top:2,bal:.75},cable:{kind:'cable',post:2.5,top:2,bal:.19},rod:{kind:'rod',post:2.5,top:2,bal:.5},mesh:{kind:'mesh',post:3.5,top:3.5,bal:.2},glass:{kind:'glass',post:2.5,top:2,bal:0}})[railConfig.type]||{kind:'bal',post:4,top:3.5,bal:1.25};
 /* P84.27.35: railing posts drawn as real posts (size, cap and mounting chosen in the panel), not as a thin line */
 var RPK=railConfig.post&&railConfig.post!=='auto'?railConfig.post:({wood:'w4',mesh:'w4',composite:'s4',vinyl:'s4'})[railConfig.type]||'m25';
 var RP=({m25:{w:2.5,up:0,metal:1},m3:{w:3,up:0,metal:1},w4:{w:3.5,up:3},s4:{w:5,up:3},w6:{w:5.5,up:3}})[RPK]||{w:3.5,up:3};
 function shadeHex(hex,f){var m=/^#?([0-9a-f]{6})$/i.exec(String(hex||''));if(!m)return hex;var v=parseInt(m[1],16),r=Math.round(((v>>16)&255)*f),g=Math.round(((v>>8)&255)*f),b=Math.round((v&255)*f);return '#'+((1<<24)+(Math.min(255,r)<<16)+(Math.min(255,g)<<8)+Math.min(255,b)).toString(16).slice(1)}
 function prism(x,y,w,zb,zt,fill){
  var hw=w/2,c=[[x-hw,y-hw],[x+hw,y-hw],[x+hw,y+hw],[x-hw,y+hw]],T=c.map(function(q){return P(q[0],q[1],zt)}),B=c.map(function(q){return P(q[0],q[1],zb)}),f=[],k;
  for(k=0;k<4;k++){var j=(k+1)%4;f.push({d:(T[k].depth+T[j].depth+B[k].depth+B[j].depth)/4,s:'<path d="M'+[T[k],T[j],B[j],B[k]].map(function(q){return q.x.toFixed(1)+' '+q.y.toFixed(1)}).join('L')+'Z" fill="'+shadeHex(fill,k%2?.72:.86)+'" stroke="rgba(0,0,0,.35)" stroke-width=".5"/>'})}
  f.sort(function(m1,m2){return m2.d-m1.d});
  return f.map(function(q){return q.s}).join('')+'<path d="M'+T.map(function(q){return q.x.toFixed(1)+' '+q.y.toFixed(1)}).join('L')+'Z" fill="'+fill+'" stroke="rgba(0,0,0,.35)" stroke-width=".5"/>';
 }
 function railPost(x,y,z0,h,stairRun){
  var w=RP.w/12,col=(RAIL_COLORS[deckColorConfig.rail]||RAIL_COLORS.white).post,top=z0+h+RP.up/12,zb=z0-((railConfig.mount==='fascia'&&!stairRun)?.9:.06),s=prism(x,y,w,zb,top,col),cap=RP.metal?'flat':(railConfig.cap||'flat'),cw=w+.1;
  if(cap==='light')s+=prism(x,y,w+.02,top-.16,top-.04,'#fde68a');
  s+=prism(x,y,cw,top,top+.06,col);
  if(cap==='pyr'){var ap=P(x,y,top+.06+cw*.42),hc=cw/2,cc=[[x-hc,y-hc],[x+hc,y-hc],[x+hc,y+hc],[x-hc,y+hc]].map(function(q){return P(q[0],q[1],top+.06)}),tf=[];for(var k=0;k<4;k++){var j=(k+1)%4;tf.push({d:(cc[k].depth+cc[j].depth)/2,s:'<path d="M'+cc[k].x.toFixed(1)+' '+cc[k].y.toFixed(1)+'L'+cc[j].x.toFixed(1)+' '+cc[j].y.toFixed(1)+'L'+ap.x.toFixed(1)+' '+ap.y.toFixed(1)+'Z" fill="'+shadeHex(col,k%2?.78:.92)+'" stroke="rgba(0,0,0,.35)" stroke-width=".5"/>'})}tf.sort(function(m1,m2){return m2.d-m1.d});s+=tf.map(function(q){return q.s}).join('')}
  if(cap==='ball'){var r=w*.42,bc=P(x,y,top+.06+r*.9);s+='<circle cx="'+bc.x.toFixed(1)+'" cy="'+bc.y.toFixed(1)+'" r="'+Math.max(2,r*base).toFixed(1)+'" fill="'+col+'" stroke="rgba(0,0,0,.4)" stroke-width=".6"/>'}
  return s;
 }
 function guardRun(a,b,za,zb,h,skipA,skipB,stairRun){
  var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy);if(L<.3)return '';
  var out=[],count=Math.max(1,Math.ceil(L/Math.max(3,railConfig.postSpacing)-1e-6)),br=stairRun?.34:.28,top=h-.1,i,t,z;
  function rp(t,dz){return P(a.x+dx*t,a.y+dy*t,za+(zb-za)*t+dz)}
  if(RS.kind==='glass'){for(i=0;i<count;i++){var t0=i/count+.12/L,t1=(i+1)/count-.12/L;if(t1>t0)out.push(path([rp(t0,.25),rp(t1,.25),rp(t1,top-.05),rp(t0,top-.05)],'railglass'))}}
  else if(RS.kind==='cable'||RS.kind==='rod'){var stepH=(RS.kind==='cable'?3:4)/12,nl=Math.max(1,Math.ceil(h/stepH)-1);for(i=1;i<=nl;i++){z=h*i/(nl+1);out.push(line(rp(0,z),rp(1,z),RS.kind==='cable'?'railcable':'railrod'))}}
  else if(RS.kind==='mesh'){var g=4/12,nv=Math.min(400,Math.floor(L/g));for(i=1;i<=nv;i++){t=i*g/L;if(t<1)out.push(line(rp(t,br),rp(t,top),'railmesh'))}for(z=br+g;z<top-.05;z+=g)out.push(line(rp(0,z),rp(1,z),'railmesh'));out.push(line(rp(0,br),rp(1,br),'deckbottomrail'));out.push(line(rp(0,top),rp(1,top),'deckbottomrail'))}
  else{var ctr=(RS.bal+3.75)/12,nb=Math.min(400,Math.max(1,Math.ceil(L/ctr)));for(i=1;i<nb;i++){t=i/nb;out.push(line(rp(t,br),rp(t,top),'deckbaluster'))}out.push(line(rp(0,br),rp(1,br),'deckbottomrail'))}

  for(i=0;i<=count;i++){if((i===0&&skipA)||(i===count&&skipB))continue;t=i/count;out.push(railPost(a.x+dx*t,a.y+dy*t,za+(zb-za)*t,h,stairRun))}
  out.push(line(rp(0,h),rp(1,h),'decktoprail'));
  return out.join('');
 }
 function deckRailing(){
  if(!railConfig.enabled||view.mode==='structure'||view.mode==='wire'||!showAt(5))return '';
  var out=[],zs=deckZ+deckLift+.06,railZ=zs+railConfig.height,baseZ=zs+.1;
  function nearHouseEdge(a,b){
   var eps=.22,st=m.stairs&&m.stairs[0],edge='top';
   if(st&&st.attachNormal){var hx=n(st.attachNormal.nx),hy=n(st.attachNormal.ny);if(Math.abs(hy)>=Math.abs(hx)&&hy<0)edge='bottom'}
   if(edge==='top')return Math.abs(a.y)<eps&&Math.abs(b.y)<eps;
   return Math.abs(a.y-m.h)<eps&&Math.abs(b.y-m.h)<eps;
  }
  function pointOnSegment(p,a,b){var dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;if(!p||L2<1e-6)return null;var t=((p.x-a.x)*dx+(p.y-a.y)*dy)/L2;t=Math.max(0,Math.min(1,t));var x=a.x+dx*t,y=a.y+dy*t;if(Math.hypot(p.x-x,p.y-y)>.35)return null;return {t:t,x:x,y:y,L:Math.sqrt(L2)}}
  m.per.forEach(function(q){
   if(nearHouseEdge(q.a,q.b))return;
   /* an opening for every stair on this edge, not only the first one */
   var gaps=[];(m.stairs||[]).forEach(function(st){if(!st.attachPoint)return;var hit=pointOnSegment(st.attachPoint,q.a,q.b);if(!hit)return;var dt=(Math.max(2.2,st.width+.30)/2)/Math.max(.001,hit.L);gaps.push([Math.max(0,hit.t-dt),Math.min(1,hit.t+dt)])});
   gaps.sort(function(c,d){return c[0]-d[0]});
   function pt(t){return {x:q.a.x+(q.b.x-q.a.x)*t,y:q.a.y+(q.b.y-q.a.y)*t}}
   var cur=0;gaps.forEach(function(gp){if(gp[0]-cur>.03)out.push(guardRun(pt(cur),pt(gp[0]),zs,zs,railConfig.height));
    if(railConfig.gate){var ga=pt(gp[0]),gb=pt(gp[1]);out.push(line(P(ga.x,ga.y,baseZ+.16),P(gb.x,gb.y,railZ-.08),'gatebar'));out.push(line(P(gb.x,gb.y,baseZ+.16),P(ga.x,ga.y,railZ-.08),'gatebar'));out.push(line(P(ga.x,ga.y,railZ),P(gb.x,gb.y,railZ),'decktoprail'))}
    cur=Math.max(cur,gp[1])});
   if(1-cur>.03)out.push(guardRun(pt(cur),pt(1),zs,zs,railConfig.height));
  });
  return out.join('');
 }
 var o=[];
 var phase=view.assemblyPhase;
 function showAt(n){var active=phase===null?view.constructionStage:phase;return !active||active>=n}
 var showStructure=view.mode!=='decking';
 var showDecking=view.mode==='decking'||view.mode==='full'||view.mode==='xray';
 o.push('<svg data-orbit-view class="'+(view.mode==='wire'?'wire ':view.mode==='xray'?'xray ':'')+(view.realistic?'realistic ':'')+'rail-type-'+railConfig.type+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Deck structural model"><style>');
 o.push('.bg{fill:url(#dbproSky)}.realistic .bg{fill:url(#dbproSkyReal)}.wire .top,.wire .side,.wire .foot,.wire .stair{fill:none!important;stroke:#374151!important;stroke-width:1.1!important}.decking.top{fill:#c99763;stroke:#76502d;stroke-width:.6}.xray .decking.top,.xray .decking.side{opacity:.22}.housewall{fill:#eef1f3;stroke:#7b8790;stroke-width:1.2;opacity:.96}.finish-brick{fill:#b86f58}.finish-stucco{fill:#eadfce}.finish-wood{fill:#c49563}.finish-stone{fill:#a8a29a}.door{fill:#b8ddf0;stroke:#2c4a5e;stroke-width:1.6}.opening-single{fill:#6b4a2e;stroke:#3d2a18;stroke-width:1.4}.opening-double{fill:#a8d4e8;stroke:#3a5c6e;stroke-width:1.4}.opening-sliding{fill:#9acce5;stroke:#2c4a5e;stroke-width:1.4}.opening-patio{fill:#9acce5;stroke:#2c4a5e;stroke-width:1.4}.window{fill:#a0d4ee;stroke:#3a5f72;stroke-width:1.4}.glassline{stroke:#718b9a;stroke-width:1}.glasssoft{stroke:#9db6c3;stroke-width:.65}.glassline-heavy{stroke:#5a7888;stroke-width:1.8}.glass-reflect{stroke:#ffffff;stroke-width:.9;opacity:.35}.glass-muntin{stroke:#8aa3b0;stroke-width:.7;opacity:.6}.frame{stroke:#eef2f5;stroke-width:3.4}.frame-outer{stroke:#c8d0d6;stroke-width:4.5}.track{stroke:#4b5f6d;stroke-width:1.5}.track-top{stroke:#5a6e7b;stroke-width:1.2}.door-handle-bar{stroke:#c0a040;stroke-width:3;stroke-linecap:round}.panel-line{stroke:#7a8a96;stroke-width:1.2;opacity:.5}.sill{stroke:#d9dee2;stroke-width:3}.sill-heavy{stroke:#bcc4cb;stroke-width:4.5}.walltexture{stroke:#66747d;stroke-width:.45;opacity:.34}.brickjoint{opacity:.28}.doorhandle{fill:#d9a928;stroke:#6b4f12;stroke-width:.6}.decking.side{fill:#9b693c;stroke:#76502d;stroke-width:.7}.rim .top,.rim.top{fill:#b9834f;stroke:#6b4423;stroke-width:1}.rim.side{fill:#8b5e34;stroke:#6b4423;stroke-width:1}.joist.top{fill:#d7aa72;stroke:#7c5732;stroke-width:.75}.joist.side{fill:#b98450;stroke:#7c5732;stroke-width:.75}.beam.top{fill:#9f6a35;stroke:#4b3421;stroke-width:1.2}.beam.side{fill:#75491f;stroke:#4b3421;stroke-width:1.2}.post.top{fill:#98704c;stroke:#49311f}.post.side{fill:#735033;stroke:#49311f}.foot{fill:#d9dde0;stroke:#6b7378;stroke-width:1}.ground{fill:#e8efe5;stroke:#b5c2ae;stroke-width:1;opacity:.72}.realistic .ground{fill:url(#grassPattern);opacity:1;stroke:#6d9a58;stroke-width:.8}.connector{fill:#aeb6bd;stroke:#4b5563;stroke-width:.7}.shadow{fill:#000;opacity:.10}.realistic .decking.top{fill:url(#deckBoardGradient)}.realistic .decking.side{fill:#7f4f28}.realistic .pictureframe.top{fill:url(#pictureFrameGradient)}.realistic .rim.top,.realistic .joist.top{fill:url(#treatedWoodGradient)}.realistic .beam.top{fill:#875326}.realistic .post.top{fill:#765034}.realistic .top,.realistic .side,.realistic .stair,.realistic .riser,.realistic .stringer,.realistic .housewall,.realistic .deckrailpost,.realistic .decktoprail{filter:url(#modelShadow)}.stair{fill:#c8955d;stroke:#624526;stroke-width:1}.riser{fill:#a87340;stroke:#624526;stroke-width:.8}.stringer{fill:#9a6738;stroke:#51361f;stroke-width:1}.railpost,.deckrailpost{stroke:#f4f5f6;stroke-width:9;stroke-linecap:square}.handrail,.decktoprail{stroke:#f7f7f7;stroke-width:9;stroke-linecap:round}.baluster,.deckbaluster{stroke:#d7dde2;stroke-width:1.65}.stairbottomrail{stroke:#e9ecef;stroke-width:5}.rail-type-wood .railpost,.rail-type-wood .deckrailpost{stroke:#8b5d31}.rail-type-wood .handrail,.rail-type-wood .decktoprail{stroke:#744c28}.rail-type-wood .baluster,.rail-type-wood .deckbaluster,.rail-type-wood .stairbottomrail{stroke:#9b6a3a}.rail-type-aluminum .railpost,.rail-type-aluminum .deckrailpost{stroke:#313840;stroke-width:6}.rail-type-aluminum .handrail,.rail-type-aluminum .decktoprail{stroke:#20262c;stroke-width:6}.rail-type-aluminum .baluster,.rail-type-aluminum .deckbaluster,.rail-type-aluminum .stairbottomrail{stroke:#3f4850;stroke-width:1.5}.rail-type-cable .railpost,.rail-type-cable .deckrailpost{stroke:#434b52;stroke-width:6}.rail-type-cable .handrail,.rail-type-cable .decktoprail{stroke:#30373d;stroke-width:6}.rail-type-glass .railpost,.rail-type-glass .deckrailpost{stroke:#eef3f6;stroke-width:8}.rail-type-glass .handrail,.rail-type-glass .decktoprail{stroke:#f7fafc;stroke-width:8}.hanger{fill:#9da5ab;stroke:#4b5563;stroke-width:.8}.deckrailpost{stroke:#f4f5f6;stroke-width:9;stroke-linecap:square}.decktoprail{stroke:#f7f7f7;stroke-width:9;stroke-linecap:round}.deckbottomrail{stroke:#e9ecef;stroke-width:5}.deckbaluster{stroke:#d7dde2;stroke-width:1.65}.postcap{fill:#f8fafc;stroke:#aab4bd;stroke-width:.8}.pictureframe.top{fill:#b57940;stroke:#68431f;stroke-width:.8}.pictureframe.side{fill:#86562e;stroke:#68431f;stroke-width:.8}.railglass{fill:#cfeaf5;fill-opacity:.38;stroke:#8eb5c7;stroke-width:.8}.railcable{stroke:#7d8790;stroke-width:1}.gatebar{stroke:#d7dde2;stroke-width:2.5}.realistic .deckrailpost,.realistic .decktoprail{stroke:#fbfcfd;filter:url(#railShadow)}.realistic .deckbottomrail{stroke:#eef2f5}.realistic .deckbaluster{stroke:#c8d0d7;stroke-width:1.9}.realistic .stair,.realistic .riser,.realistic .stringer{filter:url(#stairShadow)}.realistic .housewall{fill:url(#sidingGradient)}.outline{fill:none;stroke:#27343d;stroke-width:1.5}.txt{font:700 13px Arial;fill:#27343d}.sub{font:600 11px Arial;fill:#5d6971}</style><defs><linearGradient id="dbproSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef7ff"/><stop offset="1" stop-color="#ffffff"/></linearGradient><linearGradient id="dbproSkyReal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8dcf8"/><stop offset="0.35" stop-color="#d6ecff"/><stop offset="0.7" stop-color="#f0f8ff"/><stop offset="1" stop-color="#ffffff"/></linearGradient><linearGradient id="deckBoardGradient" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#c4946a"/><stop offset=".35" stop-color="#a87a50"/><stop offset=".65" stop-color="#96693e"/><stop offset="1" stop-color="#b0845a"/></linearGradient><linearGradient id="pictureFrameGradient" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a86632"/><stop offset=".5" stop-color="#7d4722"/><stop offset="1" stop-color="#a86632"/></linearGradient><linearGradient id="treatedWoodGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4a06a"/><stop offset="1" stop-color="#9a6335"/></linearGradient><linearGradient id="sidingGradient" x1="0" y1="0" x2=".05" y2="1"><stop offset="0" stop-color="#f5f7f9"/><stop offset=".4" stop-color="#e8ecf0"/><stop offset=".8" stop-color="#dde3e8"/><stop offset="1" stop-color="#d0d8de"/></linearGradient><pattern id="grassPattern" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#8fb87a"/><path d="M2 24l2-8M6 24l3-11M11 24l1-7M15 24l-1-9M19 24l2-6M22 20l-2-5M8 22l-1-5M17 22l1-4" stroke="#6d9a58" stroke-width=".6" opacity=".5"/><path d="M4 24l1-5M13 24l-1-6M20 24l-1-4M9 22l2-7" stroke="#a3c992" stroke-width=".5" opacity=".35"/></pattern><filter id="modelShadow" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="1" dy="10" stdDeviation="8" flood-color="#0f1520" flood-opacity=".22"/></filter><filter id="railShadow" x="-40%" y="-40%" width="180%" height="200%"><feDropShadow dx="0" dy="3" stdDeviation="2.2" flood-color="#334155" flood-opacity=".25"/></filter><filter id="stairShadow" x="-40%" y="-40%" width="180%" height="200%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#3f2a1c" flood-opacity=".22"/></filter></defs><rect class="bg" width="820" height="560"/>');
 o.push('<text class="txt" x="24" y="31">Structural model true to 2D</text><text class="sub" x="24" y="51">'+fmt(m.w)+' × '+fmt(m.h)+' · '+m.jo.length+' joists · '+m.be.length+' beams · '+m.fo.length+' posts · '+m.stairs.length+' stairs</text>');
 /* P84.22.73: Dynamic deck and rail colors */
 var dc=DECK_COLORS[deckColorConfig.deck]||DECK_COLORS.cedar,rc=RAIL_COLORS[deckColorConfig.rail]||RAIL_COLORS.white;
 o.push('<style>.decking.top{fill:'+dc.top+'!important}.decking.side{fill:'+dc.side+'!important}.realistic .decking.top{fill:url(#deckBoardGradientDyn)!important}.realistic .decking.side{fill:'+dc.side+'!important}.stair{fill:'+dc.top+'!important}.riser{fill:'+dc.side+'!important}.stringer{fill:'+dc.side+'!important}.pictureframe.top{fill:'+dc.top+'!important}.pictureframe.side{fill:'+dc.side+'!important}.deckrailpost{stroke:'+rc.post+'!important}.decktoprail{stroke:'+rc.rail+'!important}.deckbaluster{stroke:'+rc.bal+'!important}.deckbottomrail{stroke:'+rc.bal+'!important}.railpost{stroke:'+rc.post+'!important}.handrail{stroke:'+rc.rail+'!important}.baluster{stroke:'+rc.bal+'!important}.stairbottomrail{stroke:'+rc.bal+'!important}.postcap{fill:'+rc.post+'!important}.realistic .deckrailpost{stroke:'+rc.post+'!important}.realistic .decktoprail{stroke:'+rc.rail+'!important}.realistic .deckbaluster{stroke:'+rc.bal+'!important}</style>');
 (function(){function pw(inch,min){return Math.max(min,inch/12*base).toFixed(2)}
  o.push('<style>[data-orbit-view] .deckrailpost{stroke-width:'+pw(RS.post,2.4)+'px!important;stroke-linecap:butt!important}[data-orbit-view] .decktoprail{stroke-width:'+pw(RS.top,2.2)+'px!important}[data-orbit-view] .deckbottomrail{stroke-width:'+pw(1.5,1.3)+'px!important}[data-orbit-view] .deckbaluster{stroke-width:'+pw(RS.bal,.9)+'px!important}[data-orbit-view] .railcable{stroke:#8a939b;stroke-width:'+pw(.19,.7)+'px!important}[data-orbit-view] .railrod{stroke:'+rc.bal+';stroke-width:'+pw(.5,1.1)+'px}[data-orbit-view] .railmesh{stroke:#4b5563;stroke-width:'+pw(.2,.6)+'px}</style>')})();
 o.push('<defs><linearGradient id="deckBoardGradientDyn" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="'+dc.grad[0]+'"/><stop offset=".5" stop-color="'+dc.grad[1]+'"/><stop offset="1" stop-color="'+dc.grad[2]+'"/></linearGradient></defs>');
 if(view.ground){var ga=P(Math.min(-8,fitBox.x0-6),Math.min(-3,fitBox.y0-2),groundZ-.03),gb=P(Math.max(m.w+8,fitBox.x1+6),Math.min(-3,fitBox.y0-2),groundZ-.03),gc=P(Math.max(m.w+8,fitBox.x1+6),Math.max(m.h+10,fitBox.y1+8),groundZ-.03),gd=P(Math.min(-8,fitBox.x0-6),Math.max(m.h+10,fitBox.y1+8),groundZ-.03);o.push(path([ga,gb,gc,gd],'ground'));if(view.realistic){var sa=P(-.3,-.3,groundZ-.02),sb=P(m.w+.5,-.3,groundZ-.02),sc=P(m.w+.5,m.h+.7,groundZ-.02),sd=P(-.3,m.h+.7,groundZ-.02);o.push(path([sa,sb,sc,sd],'shadow'))}}
 if(!m.jo.length&&!m.be.length&&!m.fo.length&&!m.stairs.length)o.push('<text class="sub" x="24" y="75">Somente o perímetro existe no 2D.</text>');
 var houseNear=false,houseSvg=houseWall();if(!houseNear)o.push(houseSvg);var stairBackAt=o.length;
 if(showStructure&&showAt(1))m.fo.forEach(function(f){var cTop=P(f.x,f.y,groundZ+.35),cBot=P(f.x,f.y,groundZ-.02),rx=Math.max(8,f.dia/2.2)*view.zoom;o.push('<path class="foot" d="M'+(cTop.x-rx).toFixed(1)+' '+cTop.y.toFixed(1)+' A '+rx.toFixed(1)+' '+(rx*.34).toFixed(1)+' 0 0 0 '+(cTop.x+rx).toFixed(1)+' '+cTop.y.toFixed(1)+' L '+(cBot.x+rx*.82).toFixed(1)+' '+cBot.y.toFixed(1)+' A '+(rx*.82).toFixed(1)+' '+(rx*.29).toFixed(1)+' 0 0 1 '+(cBot.x-rx*.82).toFixed(1)+' '+cBot.y.toFixed(1)+' Z"/>');o.push(post(f.x,f.y,f.post));if(view.connectors&&view.mode!=='wire'&&showAt(4))o.push(box({x:f.x-.16,y:f.y},{x:f.x+.16,y:f.y},.28,.08,.38,'connector'))});
 if(showStructure&&showAt(3))m.be.forEach(function(q){var plyW=lumberThick();for(var pi=0;pi<Math.max(1,q.plies);pi++){var dx=q.b.x-q.a.x,dy=q.b.y-q.a.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,off=(pi-(q.plies-1)/2)*plyW;o.push(box({x:q.a.x+nx*off,y:q.a.y+ny*off},{x:q.b.x+nx*off,y:q.b.y+ny*off},beamZ-beamDrop,lumberDepth(q.size,.8),plyW*.96,'beam'))}});if(view.connectors&&view.mode!=='wire'&&showStructure&&showAt(4))m.be.forEach(function(b){var mid={x:(b.a.x+b.b.x)/2,y:(b.a.y+b.b.y)/2};o.push(box({x:mid.x-.12,y:mid.y},{x:mid.x+.12,y:mid.y},beamZ-beamDrop+.18,.18,.28,'connector'))});
 if(showStructure&&showAt(3))m.be.forEach(function(q){var aa=P(q.a.x,q.a.y,beamZ-beamDrop+.02),bb=P(q.b.x,q.b.y,beamZ-beamDrop+.02);o.push('<circle cx="'+aa.x.toFixed(1)+'" cy="'+aa.y.toFixed(1)+'" r="4.5" fill="#495057"/><circle cx="'+bb.x.toFixed(1)+'" cy="'+bb.y.toFixed(1)+'" r="4.5" fill="#495057"/>')});
 /* P84.27.31: when no joists were drawn in 2D, the 3D shows them at the spacing chosen in Structure (out from the house), so the frame is not empty. */
 var prep3=null;try{prep3=window.DBPRO_DECKPREP?window.DBPRO_DECKPREP.planFt():null}catch(e){prep3=null}
 var joList=m.jo;
 if(!joList.length&&m.per.length>=3&&m.be.length){joList=[];try{var sc=(window.DBPRO_STRUCT&&window.DBPRO_STRUCT.cfg)||{};if(typeof sc==='function')sc=sc();var jsp=Math.max(1,Number(sc.spacing)||16)/12,jsz=sc.joist||'2x10';
  for(var jx=jsp;jx<m.w-.2&&joList.length<200;jx+=jsp){var ys=[];m.per.forEach(function(e){var x0=e.a.x,x1=e.b.x;if((x0>jx)===(x1>jx))return;ys.push(e.a.y+(jx-x0)*(e.b.y-e.a.y)/(x1-x0))});ys.sort(function(c,d){return c-d});
   for(var yi=0;yi+1<ys.length;yi+=2)if(ys[yi+1]-ys[yi]>.3)joList.push({a:{x:jx,y:ys[yi]},b:{x:jx,y:ys[yi+1]},size:jsz})}}catch(e){joList=m.jo}}
 if(showStructure&&showAt(4)&&prep3&&!prep3.empty){var pjz=deckZ-.08+joistLift,pjd=lumberDepth((joList[0]||{}).size,.75);
  prep3.joists.concat(prep3.lines,prep3.blocks).forEach(function(q){o.push(box(q.a,q.b,pjz,pjd,lumberThick(),'joist'))});
  prep3.corners.forEach(function(q){o.push(box(q.a,q.b,pjz,.125,.46,'joist'))})}
 if(showStructure&&showAt(4))joList.forEach(function(q){o.push(box(q.a,q.b,deckZ-.08+joistLift,lumberDepth(q.size,.75),lumberThick(),'joist'))});
 if((showStructure||view.mode==='decking'||view.mode==='full'||view.mode==='xray')&&showAt(4))m.per.forEach(function(q){o.push(box(q.a,q.b,deckZ+joistLift,.83,lumberThick(),'rim'))});
 if(showAt(4))m.per.forEach(function(q){o.push(line(P(q.a.x,q.a.y,deckZ+.06),P(q.b.x,q.b.y,deckZ+.06),'outline'))});
 if(showDecking&&showAt(5)){var smartDeck=window.DBPRO_DESIGNER_DECKING||{},boardW=5.5/12,gap=clamp((Number(smartDeck.boardGap)||.1875)/12,.008,.042),step=boardW+gap,pf=(smartDeck.pictureFrame!==undefined?!!smartDeck.pictureFrame:railConfig.pictureFrame);if(prep3)pf=false;var frameW=pf?boardW:0,deckDir=smartDeck.deckDirection||'auto';if(deckDir==='auto'){var firstJo=m.jo&&m.jo[0],jdx=firstJo?Math.abs(firstJo.b.x-firstJo.a.x):0,jdy=firstJo?Math.abs(firstJo.b.y-firstJo.a.y):0;deckDir=jdy>=jdx?'horizontal':'vertical'}var usableH=Math.max(0,m.h-frameW*2),count=Math.min(100,Math.max(1,Math.floor(usableH/step)));
  /* P84.22.73: clip decking boards to deck perimeter polygon (L/U/T) */
  function clipBoardModel(ax,ay,bx,by){
   if(m.per.length<3)return [{a:{x:ax,y:ay},b:{x:bx,y:by}}];
   var rx=bx-ax,ry=by-ay,ts=[0,1];
   for(var ei=0;ei<m.per.length;ei++){
    var ea=m.per[ei].a,eb=m.per[ei].b,sx=eb.x-ea.x,sy=eb.y-ea.y;
    var den=rx*sy-ry*sx;if(Math.abs(den)<1e-8)continue;
    var dx=ea.x-ax,dy=ea.y-ay;
    var t=(dx*sy-dy*sx)/den,u=(dx*ry-dy*rx)/den;
    if(t>-1e-7&&t<1+1e-7&&u>-1e-7&&u<1+1e-7)ts.push(Math.max(0,Math.min(1,t)));
   }
   ts.sort(function(c,d){return c-d});
   var uniq=[];ts.forEach(function(t){if(!uniq.length||Math.abs(t-uniq[uniq.length-1])>1e-5)uniq.push(t)});
   var segs=[];
   for(var ni=0;ni<uniq.length-1;ni++){
    var t0=uniq[ni],t1=uniq[ni+1];if(t1-t0<1e-6)continue;
    var tm=(t0+t1)/2,cr=0;
    for(var ci=0;ci<m.per.length;ci++){
     var ca=m.per[ci].a,cb=m.per[ci].b;
     if((ca.y>ay+ry*tm)===(cb.y>ay+ry*tm))continue;
     var ix=ca.x+(ay+ry*tm-ca.y)*(cb.x-ca.x)/((cb.y-ca.y)||1e-9);
     if(ix>ax+rx*tm)cr++;
    }
    if(cr%2===1)segs.push({a:{x:ax+rx*t0,y:ay+ry*t0},b:{x:ax+rx*t1,y:ay+ry*t1}});
   }
   return segs;
  }
  if(deckDir==='vertical'){var usableW=Math.max(0,m.w-frameW*2),countV=Math.min(100,Math.max(1,Math.floor(usableW/step)));for(var di=0;di<=countV;di++){var xx=Math.min(m.w-frameW,frameW+di*step);var bSegs=clipBoardModel(xx,frameW,xx,m.h-frameW);for(var bs=0;bs<bSegs.length;bs++){o.push(box(bSegs[bs].a,bSegs[bs].b,deckZ+.12+deckLift,1/12,Math.max(.1,boardW-gap*.35),'decking'))}}}else{for(var di=0;di<=count;di++){var yy=Math.min(m.h-frameW,frameW+di*step);var bSegs=clipBoardModel(frameW,yy,m.w-frameW,yy);for(var bs=0;bs<bSegs.length;bs++){o.push(box(bSegs[bs].a,bSegs[bs].b,deckZ+.12+deckLift,1/12,Math.max(.1,boardW-gap*.35),'decking'))}}}
  if(pf){
   var pfSegs;
   pfSegs=clipBoardModel(0,frameW/2,m.w,frameW/2);for(var ps=0;ps<pfSegs.length;ps++)o.push(box(pfSegs[ps].a,pfSegs[ps].b,deckZ+.125+deckLift,1/12,frameW,'pictureframe'));
   pfSegs=clipBoardModel(0,m.h-frameW/2,m.w,m.h-frameW/2);for(var ps=0;ps<pfSegs.length;ps++)o.push(box(pfSegs[ps].a,pfSegs[ps].b,deckZ+.125+deckLift,1/12,frameW,'pictureframe'));
   pfSegs=clipBoardModel(frameW/2,frameW,frameW/2,m.h-frameW);for(var ps=0;ps<pfSegs.length;ps++)o.push(box(pfSegs[ps].a,pfSegs[ps].b,deckZ+.125+deckLift,1/12,frameW,'pictureframe'));
   pfSegs=clipBoardModel(m.w-frameW/2,frameW,m.w-frameW/2,m.h-frameW);for(var ps=0;ps<pfSegs.length;ps++)o.push(box(pfSegs[ps].a,pfSegs[ps].b,deckZ+.125+deckLift,1/12,frameW,'pictureframe'));
  }}
 /* P84.27.34: border (picture frame) and breaker boards chosen in Structure > Decking, on top of the field boards; they follow any deck shape */
 if(showDecking&&showAt(5)&&prep3&&!prep3.empty){var pz=deckZ+.13+deckLift;prep3.strips.forEach(function(st){o.push(path(st.map(function(q){return P(q.x,q.y,pz)}),'pictureframe top'))});prep3.breakers.forEach(function(b){o.push(box(b.a,b.b,pz+.005,1/12,5.5/12,'pictureframe'))})}
 o.push(deckRailing());
  /* P84.27.22: a stair with a landing becomes upper flight + platform + lower flight(s). */
  function expandStairs(list,topZ,botZ){
   var out=[];
   (list||[]).forEach(function(s){
    var t=s.stairType,R=Math.max(2,Math.round(Number(s.risers)||s.steps+1));
    if(!t||t==='straight'||R<4){out.push(s);return}
    var up=Math.min(R-2,Math.max(2,Math.round(Number(s.landUp)||Math.round(R/2)))),low=R-up,W=s.width,T=s.tread;
    var len=Math.max(t==='front'?2:W,Number(s.landLen)||Math.max(3,W)),run1=(up-1)*T,nx=0,ny=1,ax,ay;
    if(s.attachPoint&&s.attachNormal){var nl=Math.hypot(s.attachNormal.nx,s.attachNormal.ny)||1;nx=s.attachNormal.nx/nl;ny=s.attachNormal.ny/nl;ax=s.attachPoint.x;ay=s.attachPoint.y}
    else{var ang=(s.rotation||0)*Math.PI/180;nx=-Math.sin(ang);ny=Math.cos(ang);if(s.attachPoint){ax=s.attachPoint.x;ay=s.attachPoint.y}else{ax=s.x-nx*run1/2;ay=s.y-ny*run1/2}}
    var lx=ny,ly=-nx,h=W/2,landZ=botZ+(topZ-botZ)*low/R,mid=run1+len/2;
    function flight(px,py,dx,dy,steps,risers,zt,zb,noPad){return {x:px,y:py,width:W,steps:steps,risers:risers,tread:T,rotation:0,attachPoint:{x:px,y:py},attachNormal:{nx:dx,ny:dy},topZ:zt,botZ:zb,noPad:noPad,sub:true}}
    out.push(flight(ax,ay,nx,ny,up-1,up,topZ,landZ,true));
    out.push({landingBox:true,a:{x:ax+nx*run1,y:ay+ny*run1},b:{x:ax+nx*(run1+len),y:ay+ny*(run1+len)},width:W,z:landZ,ground:botZ,lx:lx,ly:ly,t:t});
    if(t==='right'||t==='both')out.push(flight(ax+nx*mid+lx*h,ay+ny*mid+ly*h,lx,ly,low-1,low,landZ,botZ,false));
    if(t==='left'||t==='both')out.push(flight(ax+nx*mid-lx*h,ay+ny*mid-ly*h,-lx,-ly,low-1,low,landZ,botZ,false));
    if(t==='front')out.push(flight(ax+nx*(run1+len),ay+ny*(run1+len),nx,ny,low-1,low,landZ,botZ,false));
   });
   return out;
  }
  var frameOnly=view.mode==='structure';
  var renderStairPart=function(s){
  if(s.landingBox){
   var hw=s.width/2,postH=Math.max(.05,s.z-.72-s.ground);
   [s.a,s.b].forEach(function(e,ei){[-1,1].forEach(function(sd){var d=ei?-.2:.2,ex=(s.b.x-s.a.x),ey=(s.b.y-s.a.y),el=Math.hypot(ex,ey)||1,px=e.x+ex/el*d+s.lx*sd*(hw-.2),py=e.y+ey/el*d+s.ly*sd*(hw-.2);o.push(box({x:px-.15,y:py},{x:px+.15,y:py},s.z-.72,postH,.3,'post'))})});
   o.push(box(s.a,s.b,s.z-.1,.62,s.width,'rim'));
   if(!frameOnly)o.push(box(s.a,s.b,s.z,.1,s.width+.08,'stair'));
   /* P84.27.33: guard on the open sides of the landing */
   if(railConfig.enabled&&!frameOnly){
    var gh=Math.min(railConfig.height,3.5),ex2=s.b.x-s.a.x,ey2=s.b.y-s.a.y,el2=Math.hypot(ex2,ey2)||1,fx=ex2/el2,fy=ey2/el2,T2=s.t,W2=s.width;
    function lp(d,sd){return {x:s.a.x+fx*d+s.lx*sd*hw,y:s.a.y+fy*d+s.ly*sd*hw}}
    if(T2!=='front')o.push(guardRun(lp(el2,1),lp(el2,-1),s.z,s.z,gh));
    [1,-1].forEach(function(sd){var open=(sd===1&&(T2==='right'||T2==='both'))||(sd===-1&&(T2==='left'||T2==='both'));
     if(!open){o.push(guardRun(lp(0,sd),lp(el2,sd),s.z,s.z,gh));return}
     var lo=el2/2-W2/2-.15,hi=el2/2+W2/2+.15;if(lo>.5)o.push(guardRun(lp(0,sd),lp(lo,sd),s.z,s.z,gh));if(el2-hi>.5)o.push(guardRun(lp(hi,sd),lp(el2,sd),s.z,s.z,gh))});
   }
   return;
  }
  var run=s.steps*s.tread,ux=1,uy=0,nx=0,ny=1,attachX=s.x,attachY=s.y;
  if(s.attachPoint){
   attachX=s.attachPoint.x;attachY=s.attachPoint.y;
   if(s.attachNormal){var nl=Math.hypot(s.attachNormal.nx,s.attachNormal.ny)||1;nx=s.attachNormal.nx/nl;ny=s.attachNormal.ny/nl;ux=ny;uy=-nx}
   else{var aa=(s.rotation||0)*Math.PI/180;ux=Math.cos(aa);uy=Math.sin(aa);nx=-Math.sin(aa);ny=Math.cos(aa)}
  }else{
   var ang=(s.rotation||0)*Math.PI/180;ux=Math.cos(ang);uy=Math.sin(ang);nx=-Math.sin(ang);ny=Math.cos(ang);attachX=s.x-nx*run/2;attachY=s.y-ny*run/2
  }
  var riserCount=Math.max(2,Math.round(Number(s.risers)||s.steps+1));
  var groundContactZ=(s.botZ!=null?s.botZ:groundZ+.02), deckTopZ=(s.topZ!=null?s.topZ:deckZ+deckLift-.02);
  var rise=(deckTopZ-groundContactZ)/riserCount;
  var treadDepth=Math.max(.55,s.tread),treadThickness=.14;
  var stringerCount=s.width>=5?4:s.width>=3.5?3:2;

  function stairPoint(dist,off,z){return P(attachX+nx*dist+ux*off,attachY+ny*dist+uy*off,z)}
  function stringerFace(off,sideShift){
   var shifted=off+sideShift,top=[];
   // Real sawtooth profile: each tread stays horizontal and each riser vertical.
   top.push(stairPoint(0,shifted,deckTopZ-.02));
   for(var i=0;i<s.steps;i++){
    var z=deckTopZ-rise*(i+1),d0=i*treadDepth,d1=(i+1)*treadDepth;
    top.push(stairPoint(d0,shifted,z));
    top.push(stairPoint(d1,shifted,z));
   }
   // Parte inferior contínua da longarina 2x12, sem formar triângulo invertido.
   var outerBottom=stairPoint(run,shifted,groundContactZ),innerBottom=stairPoint(0,shifted,Math.max(groundContactZ,deckTopZ-1.0));
   return top.concat([outerBottom,innerBottom]);
  }
  // Longarinas dentadas: faces paralelas e pequena espessura lateral.
  for(var si=0;si<stringerCount;si++){
   var off=(si-(stringerCount-1)/2)*(Math.max(.2,s.width-.42)/(Math.max(1,stringerCount-1))),th=.075;
   var f1=stringerFace(off,-th),f2=stringerFace(off,th);
   o.push(path(f1,'stringer side'));
   o.push(path(f2,'stringer side'));
   // Tampa superior visível ao longo dos recortes.
   for(var ti=0;ti<s.steps;ti++){
    var tz=deckTopZ-rise*(ti+1),td0=ti*treadDepth,td1=(ti+1)*treadDepth;
    o.push(path([stairPoint(td0,off-th,tz),stairPoint(td1,off-th,tz),stairPoint(td1,off+th,tz),stairPoint(td0,off+th,tz)],'stringer top'));
   }
  }

  var treadLevels=[];
  for(var i=0;i<s.steps;i++){
   var z=deckTopZ-rise*(i+1),d0=i*treadDepth,d1=(i+1)*treadDepth;
   var center=(d0+d1)/2,px=attachX+nx*center,py=attachY+ny*center;
   var a={x:px-ux*s.width/2,y:py-uy*s.width/2},b={x:px+ux*s.width/2,y:py+uy*s.width/2};
   treadLevels.push({x:px,y:py,z:z,d:center});
   // Tread resting on stringers, with subtle nosing overhang.
   if(!frameOnly)o.push(box(a,b,z+treadThickness,treadThickness,Math.max(.58,treadDepth+.06),'stair'));
   // Espelho vertical fecha cada degrau e deixa o apoio visual contínuo até o solo.
   var rfA={x:attachX+nx*d1-ux*s.width/2,y:attachY+ny*d1-uy*s.width/2};
   var rfB={x:attachX+nx*d1+ux*s.width/2,y:attachY+ny*d1+uy*s.width/2};
   var nextZ=(i===s.steps-1)?groundContactZ:(deckTopZ-rise*(i+2));
   if(!frameOnly)o.push(box(rfA,rfB,z,Math.max(.04,z-nextZ),.075,'riser'));
  }
  // Pequeno patamar de apoio no nível do solo, sob o último degrau.
  var padCenter=run+.32,padA={x:attachX+nx*padCenter-ux*(s.width+.35)/2,y:attachY+ny*padCenter-uy*(s.width+.35)/2},padB={x:attachX+nx*padCenter+ux*(s.width+.35)/2,y:attachY+ny*padCenter+uy*(s.width+.35)/2};
  if(!s.noPad)o.push(box(padA,padB,groundContactZ+.025,.10,.72,'foot'));

  // Cabeçalho of ligação da escada ao rim joist.
  var ta={x:attachX-ux*s.width/2,y:attachY-uy*s.width/2},tb={x:attachX+ux*s.width/2,y:attachY+uy*s.width/2};
  o.push(box(ta,tb,deckTopZ-.01,.48,.22,'beam'));
  [-1,1].forEach(function(side){var hx=attachX+ux*side*(s.width/2-.18),hy=attachY+uy*side*(s.width/2-.18);o.push(box({x:hx-nx*.04,y:hy-ny*.04},{x:hx+nx*.20,y:hy+ny*.20},deckTopZ-.08,.26,.20,'hanger'))});

  /* P84.27.33: stair guard built by the same railing builder. Top of the guard at 36 in above the line of the step edges (code: 34 to 38 in). */
  if(railConfig.enabled&&!frameOnly){
   var stairH=Math.min(railConfig.height,3);
   [-1,1].forEach(function(side){
    var openingHalf=Math.max(1.1,(s.width+.30)/2),off=side*openingHalf,bot=treadLevels[treadLevels.length-1]||{d:run-.5*treadDepth,z:groundContactZ+rise};
    var A={x:attachX+ux*off,y:attachY+uy*off},B={x:attachX+nx*bot.d+ux*off,y:attachY+ny*bot.d+uy*off};
    o.push(guardRun(A,B,deckTopZ+.02,bot.z,stairH,!s.sub,false,true));
   });
  }
 };
 /* P84.27.31: a stair on the far side of the deck is painted before the deck, so the deck covers it; a stair on the near side is painted after. */
 if(view.mode!=='wire'&&showAt(6)){var stairBack=[];(m.stairs||[]).forEach(function(st){
  var nx0=0,ny0=1;if(st.attachNormal){nx0=n(st.attachNormal.nx);ny0=n(st.attachNormal.ny)}else{var a0=(st.rotation||0)*Math.PI/180;nx0=-Math.sin(a0);ny0=Math.cos(a0)}
  var away=(nx0*Math.sin(yaw)+ny0*Math.cos(yaw))*Math.cos(pitch)>.02,keep=o;o=[];
  expandStairs([st],deckZ+deckLift-.02,groundZ+.02).forEach(renderStairPart);
  var svg=o.join('');o=keep;if(away)stairBack.push(svg);else o.push(svg);
 });if(stairBack.length)o.splice(stairBackAt,0,stairBack.join(''))}


 /* P84.27.31: seen from behind, the house is in front of the deck - painted last and see-through so the deck stays visible */
 if(houseNear&&houseSvg)o.push('<g opacity=".3">'+houseSvg+'</g>');
 if(phase!==null)o.push('<text class="txt" x="24" y="78">Assembly: '+['Footings','Posts','Beams','Joists','Decking','Stairs'][Math.max(0,Math.min(5,phase-1))]+'</text>');
 if(phase===null&&view.constructionStage)o.push('<text class="txt" x="24" y="78">Stage: '+['','Sapatas','Posts','Beams','Joists','Decking','Escada'][view.constructionStage]+'</text>');
 o.push('<g class="model-info"><rect x="625" y="78" width="165" height="132" rx="10" fill="#ffffff" stroke="#cbd3d9"/><text class="txt" x="642" y="104">Model Summary</text><text class="sub" x="642" y="127">Deck: '+fmt(m.w)+' × '+fmt(m.h)+'</text><text class="sub" x="642" y="147">Height: '+Math.round(stairDeckHeight)+' in · Joists: '+m.jo.length+'</text><text class="sub" x="642" y="167">Beams: '+m.be.length+'</text><text class="sub" x="642" y="187">Posts: '+m.fo.length+' · Stairs: '+m.stairs.length+'</text></g>');
 o.push('<text class="sub" x="24" y="535">Drag to rotate · pinch to zoom · two fingers to move</text></svg>');
 return o.join('');
}
function renderNow(){if(!modal||!currentModel||!modal.classList.contains('open'))return;var paper=modal.querySelector('[data-paper]');if(!paper)return;try{paper.innerHTML=makeSvg(currentModel);lastRenderAt=Date.now()}catch(err){show3DError('The 3D model could not be updated.',err)}}
function scheduleRender(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;renderNow()})}
function clearOpenWatchdog(){if(openWatchdog){clearTimeout(openWatchdog);openWatchdog=0}}
function show3DError(message,err){clearOpenWatchdog();rendering=false;var paper=modal&&modal.querySelector('[data-paper]');if(paper){paper.innerHTML='<div class="safe3d-error"><strong>'+String(message||'Could not generate the structural model.')+'</strong><div class="safe3d-error-actions"><button type="button" data-retry3d>Try again</button><button type="button" data-close3d>Close</button></div></div>';var retry=paper.querySelector('[data-retry3d]'),close=paper.querySelector('[data-close3d]');if(retry)retry.onclick=function(){open3D(true)};if(close)close.onclick=close3D}if(err)console.error('DB Pro 3D structural',err)}
function resetView(){view.yaw=168;view.pitch=58;view.zoom=1;view.panX=0;view.panY=0;scheduleRender()}
function setMode(mode){view.mode=mode||'structure';if(view.mode==='section')view.exploded=false;modal&&modal.querySelectorAll('[data-mode]').forEach(function(b){b.classList.toggle('active',b.getAttribute('data-mode')===view.mode)});scheduleRender()}
function stopAssembly(){if(assemblyTimer){clearInterval(assemblyTimer);assemblyTimer=0}view.assemblyPhase=null;var b=modal&&modal.querySelector('[data-assembly]');if(b){b.classList.remove('active');b.textContent='Assembly'}}
function toggleAssembly(){if(assemblyTimer){stopAssembly();scheduleRender();return}view.exploded=false;view.constructionStage=0;view.mode='full';view.assemblyPhase=0;setMode('full');var b=modal&&modal.querySelector('[data-assembly]');if(b){b.classList.add('active');b.textContent='Parar montagem'}assemblyTimer=setInterval(function(){view.assemblyPhase++;if(view.assemblyPhase>6){stopAssembly()}scheduleRender()},650);scheduleRender()}
function toggleExplode(){stopAssembly();view.exploded=!view.exploded;var b=modal&&modal.querySelector('[data-explode]');if(b){b.classList.toggle('active',view.exploded);b.textContent=view.exploded?'Montar estrutura':'Explode Structure'}scheduleRender()}
function setPreset(name){/* P84.27.02: the camera stands in the yard, so the house is behind the deck and Top matches the 2D drawing */if(name==='top'){view.yaw=180;view.pitch=90}else if(name==='front'){view.yaw=180;view.pitch=15}else if(name==='side'){view.yaw=270;view.pitch=15}else{view.yaw=168;view.pitch=58}view.panX=0;view.panY=0;scheduleRender()}
function midpoint(a,b){return{x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function bindOrbit(m){var paper=m.querySelector('[data-paper]');
 paper.addEventListener('pointerdown',function(e){if(!m.classList.contains('open'))return;paper.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){var ar=Array.from(pointers.values());gesture={mid:midpoint(ar[0],ar[1]),dist:distance(ar[0],ar[1]),zoom:view.zoom,panX:view.panX,panY:view.panY}}else gesture=null;e.preventDefault()});
 paper.addEventListener('pointermove',function(e){if(!pointers.has(e.pointerId))return;var old=pointers.get(e.pointerId),dx=e.clientX-old.x,dy=e.clientY-old.y;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1){/* P84.27.02: the model follows the finger (drag right turns it right, drag down tilts it toward you) */view.yaw-=dx*.55;view.pitch=Math.max(8,Math.min(88,view.pitch+dy*.45))}else if(pointers.size>=2){var ar=Array.from(pointers.values()),mid=midpoint(ar[0],ar[1]),dist=distance(ar[0],ar[1]);if(!gesture)gesture={mid:mid,dist:dist,zoom:view.zoom,panX:view.panX,panY:view.panY};view.zoom=Math.max(.45,Math.min(3.2,gesture.zoom*(dist/Math.max(1,gesture.dist))));view.panX=gesture.panX+(mid.x-gesture.mid.x);view.panY=gesture.panY+(mid.y-gesture.mid.y)}scheduleRender();e.preventDefault()});
 function end(e){pointers.delete(e.pointerId);if(pointers.size<2)gesture=null}
 paper.addEventListener('pointerup',end);paper.addEventListener('pointercancel',end);
 paper.addEventListener('wheel',function(e){view.zoom=Math.max(.45,Math.min(3.2,view.zoom*(e.deltaY>0?.9:1.1)));scheduleRender();e.preventDefault()},{passive:false});
}
function stopWalk(){if(walkTimer){clearInterval(walkTimer);walkTimer=0}var b=modal&&modal.querySelector('[data-walk]');if(b){b.classList.remove('active');b.textContent='Walkthrough'}}
function toggleWalk(){if(walkTimer){stopWalk();return}stopAssembly();view.mode='full';setMode('full');walkStep=0;var b=modal&&modal.querySelector('[data-walk]');if(b){b.classList.add('active');b.textContent='Parar passeio'}walkTimer=setInterval(function(){walkStep++;view.yaw=110+walkStep*2.6;view.pitch=24+Math.sin(walkStep/8)*7;view.zoom=1.18+Math.sin(walkStep/11)*.12;view.panX=Math.sin(walkStep/14)*55;view.panY=18+Math.cos(walkStep/13)*16;if(walkStep>70)stopWalk();scheduleRender()},90)}
function togglePresentation(forceOff){
 if(!modal)return;
 view.presentation=forceOff===true?false:!view.presentation;
 modal.classList.toggle('presentation',view.presentation);
 var b=modal.querySelector('[data-presentation]');
 if(b){b.classList.toggle('active',view.presentation);b.textContent=view.presentation?'Exit Presentation':'Client Presentation'}
 if(view.presentation){stopAssembly();stopWalk();view.realistic=true;view.mode='full';view.exploded=false;view.constructionStage=0;setMode('full');var rb=modal.querySelector('[data-realistic]');if(rb)rb.classList.add('active')}
 scheduleRender();
}
function toggleRealistic(){view.realistic=!view.realistic;var b=modal&&modal.querySelector('[data-realistic]');if(b)b.classList.toggle('active',view.realistic);scheduleRender()}
function setConstructionStage(stage){stopAssembly();view.constructionStage=Math.max(0,Math.min(6,Number(stage)||0));modal&&modal.querySelectorAll('[data-stage]').forEach(function(b){b.classList.toggle('active',Number(b.getAttribute('data-stage'))===view.constructionStage)});scheduleRender()}
function ensureModal(){if(modal&&modal.isConnected)return modal;modal=document.createElement('div');modal.id='dbproSafe3D';modal.setAttribute('aria-hidden','true');modal.innerHTML='<div class="safe3d-head"><div><div class="safe3d-title">Structural Visualization</div><div class="safe3d-sub">Drag to rotate · pinch to zoom</div></div><button type="button" data-close>Close</button></div><div class="safe3d-controls" aria-label="Model modes"><button type="button" data-mode="structure" class="active">Structure</button><button type="button" data-mode="decking">Decking</button><button type="button" data-mode="xray">X-Ray</button><button type="button" data-mode="wire">Wireframe</button><button type="button" data-mode="full">Full</button><button type="button" data-mode="section">Section</button><button type="button" data-realistic>Realistic</button><button type="button" data-rail>Railing</button><button type="button" data-deckcolors>Deck Colors</button><button type=\"button\" data-house>House Wall</button><button type="button" data-ground>Ground</button><button type="button" data-explode>Explode Structure</button><button type="button" data-connectors>Connectors</button><button type="button" data-assembly>Assembly</button><button type="button" data-walk>Walkthrough</button><button type="button" data-presentation>Client Presentation</button></div><div class="safe3d-controls safe3d-stages" aria-label="Construction stages"><button type="button" data-stage="0" class="active">All</button><button type="button" data-stage="1">Footings</button><button type="button" data-stage="2">Posts</button><button type="button" data-stage="3">Beams</button><button type="button" data-stage="4">Joists</button><button type="button" data-stage="5">Decking</button><button type="button" data-stage="6">Stairs</button></div><div class="safe3d-controls safe3d-views" aria-label="Model views"><button type="button" data-view="iso">Isometric</button><button type="button" data-view="top">Top</button><button type="button" data-view="front">Front</button><button type="button" data-view="side">Side</button><button type="button" data-reset>Center</button></div><div class="safe3d-stage"><button type="button" class="safe3d-exit-presentation" data-exit-presentation>Exit Presentation</button><div class="safe3d-paper" data-paper></div></div>';document.body.appendChild(modal);modal.querySelector('[data-close]').addEventListener('click',function(e){e.preventDefault();close3D()});modal.querySelectorAll('[data-mode]').forEach(function(b){b.addEventListener('click',function(){setMode(b.getAttribute('data-mode'))})});modal.querySelector('[data-rail]').addEventListener('click',function(){openRailPanel()});modal.querySelector('[data-rail]').classList.toggle('active',railConfig.enabled);modal.querySelector('[data-house]').addEventListener('click',function(){openHousePanel()});modal.querySelector('[data-deckcolors]').addEventListener('click',function(){openDeckColorPanel()});view.house=houseConfig.enabled;modal.querySelector('[data-house]').classList.toggle('active',view.house);modal.querySelector('[data-ground]').addEventListener('click',function(){view.ground=!view.ground;this.classList.toggle('active',view.ground);scheduleRender()});modal.querySelector('[data-ground]').classList.toggle('active',view.ground);modal.querySelector('[data-realistic]').addEventListener('click',toggleRealistic);modal.querySelector('[data-realistic]').classList.toggle('active',view.realistic);modal.querySelectorAll('[data-stage]').forEach(function(b){b.addEventListener('click',function(){setConstructionStage(b.getAttribute('data-stage'))})});modal.querySelector('[data-explode]').addEventListener('click',toggleExplode);modal.querySelector('[data-connectors]').addEventListener('click',function(){view.connectors=!view.connectors;this.classList.toggle('active',view.connectors);scheduleRender()});modal.querySelector('[data-connectors]').classList.toggle('active',view.connectors);modal.querySelector('[data-assembly]').addEventListener('click',toggleAssembly);modal.querySelector('[data-walk]').addEventListener('click',toggleWalk);modal.querySelector('[data-presentation]').addEventListener('click',function(){togglePresentation(false)});modal.querySelector('[data-exit-presentation]').addEventListener('click',function(){togglePresentation(true)});modal.querySelectorAll('[data-view]').forEach(function(b){b.addEventListener('click',function(){setPreset(b.getAttribute('data-view'))})});modal.querySelector('[data-reset]').addEventListener('click',resetView);bindOrbit(modal);return modal}
function close3D(){stopAssembly();stopWalk();if(modal){modal.classList.remove('presentation')}view.presentation=false;clearOpenWatchdog();renderToken++;rendering=false;if(raf){cancelAnimationFrame(raf);raf=0}pointers.clear();gesture=null;currentModel=null;if(!modal)return;modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.documentElement.classList.remove('dbpro-safe3d-open');var p=modal.querySelector('[data-paper]');if(p)p.innerHTML=''}
function open3D(force){
 if(rendering&&!force)return;
 clearOpenWatchdog();rendering=true;
 var token=++renderToken,m=ensureModal(),paper=m.querySelector('[data-paper]');
 m.classList.add('open');m.setAttribute('aria-hidden','false');document.documentElement.classList.add('dbpro-safe3d-open');
 paper.innerHTML='<div class="safe3d-loading">Preparing professional 3D model…<small>Reading the 2D drawing</small></div>';
 try{
  var st=state(),count=st&&Array.isArray(st.items)?st.items.length:0;
  if(!count){show3DError('No 2D drawing found. Create or open a drawing before generating the 3D model.');return}
  var next=model();
  if(token!==renderToken||!modal||!modal.classList.contains('open')){rendering=false;return}
  if(!next){show3DError('No valid perimeter or structural lines were found in the 2D drawing.');return}
  if(!Number.isFinite(next.w)||!Number.isFinite(next.h)||next.w<=0||next.h<=0){show3DError('The 2D drawing dimensions are not valid for generating the 3D model.');return}
  currentModel=next;view.yaw=168;view.pitch=58;view.zoom=1;view.panX=0;view.panY=0;view.realistic=true;view.mode='full';view.exploded=false;view.constructionStage=0;
  paper.innerHTML=makeSvg(currentModel);
  lastRenderAt=Date.now();rendering=false;clearOpenWatchdog();
 }catch(err){show3DError('The 2D drawing could not be converted into a structural model.',err)}
}
function is3DButton(t){return t&&t.closest?t.closest('#drawingPage .smart-view-switch button:nth-child(2), #dbpro3DSafeButton'):null}
var installedButton=null;
function installDirect3DButton(){
 var old=document.querySelector('#drawingPage .smart-view-switch button:nth-child(2), #dbpro3DSafeButton');
 if(!old||old===installedButton)return;
 var b=old.cloneNode(true);
 b.id=old.id||'dbpro3DSafeButton';
 b.type='button';
 b.removeAttribute('onclick');
 b.dataset.dbpro3dDirect='1008';
 old.replaceWith(b);
 installedButton=b;
 b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();open3D(true)},false);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installDirect3DButton,{once:true});
else installDirect3DButton();
new MutationObserver(function(){installDirect3DButton()}).observe(document.documentElement,{childList:true,subtree:true});
window.dbproOpen3D=open3D;window.dbproClose3D=close3D;window.DBPRO_3D_BUILD='v1008-railing-transition-p84.22.91';
/* P84.27.44: scene data for the realistic 3D view (dbpro-p8427-real3d.js) */
window.dbproDeckSceneData=function(){var m=model();var dh=(m.stairs&&m.stairs.length)?stairHeightInches(m.stairs[0]):(window.dbproDeckHeightIn?window.dbproDeckHeightIn():36);var prep=null;try{prep=window.DBPRO_DECKPREP?window.DBPRO_DECKPREP.planFt():null}catch(e){}
 return {m:m,deckIn:dh,deckKey:deckColorConfig.deck,railKey:deckColorConfig.rail,deckColors:DECK_COLORS,railColors:RAIL_COLORS,rail:railConfig,house:houseConfig,prep:prep,
  saveHouse:function(){saveHouseConfig();try{scheduleRender()}catch(e){}},setDeck:function(k){deckColorConfig.deck=k;saveDeckColors();try{scheduleRender()}catch(e){}},setRail:function(k){deckColorConfig.rail=k;saveDeckColors();try{scheduleRender()}catch(e){}}}};
})();
