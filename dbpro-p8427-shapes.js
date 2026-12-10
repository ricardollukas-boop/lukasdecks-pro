/* DB Pro P84.27.26 — Start the deck drawing from a ready-made shape.
   Deck design tools start from a template and ask for the measurements; drawing every side by
   hand stays available. Shown only while the drawing has no sides. */
(function(){
  'use strict';
  function $(id){return document.getElementById(id)}
  function lang(){try{return (window.__dbproLangChoice&&window.__dbproLangChoice())||localStorage.getItem('dbproLangChoice')||'en'}catch(_){return 'en'}}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
  function toast(m){try{if(window.DBPRO_SIMPLE_NAV&&window.DBPRO_SIMPLE_NAV.toast)window.DBPRO_SIMPLE_NAV.toast(m)}catch(_){}}
  /* feet from: 16 · 16.5 · 16' 6" · 16 6 · 16' 6 1/2" · 16 1/2 */
  function feet(v){
    var t=String(v==null?'':v).trim().toLowerCase().replace(',','.').replace(/[″”“]/g,'"').replace(/[′’‘]/g,"'").replace(/\s*(ft|feet|pés|pé|pies|pie)\b\.?/g,"'").replace(/\s*(in|inch|inches|pol|pulg)\b\.?/g,'"');
    if(!t)return NaN;
    function frac(x){x=x.trim();if(!x)return 0;var m=x.match(/^(\d+(?:\.\d+)?)\s+(\d+)\s*\/\s*(\d+)$/);if(m&&+m[3])return parseFloat(m[1])+(+m[2])/(+m[3]);m=x.match(/^(\d+)\s*\/\s*(\d+)$/);if(m&&+m[2])return (+m[1])/(+m[2]);var n=parseFloat(x);return isFinite(n)&&/^\d+(\.\d+)?$/.test(x)?n:NaN}
    var m=t.match(/^([^']*)'(.*)$/);
    if(m){var f=frac(m[1]),i=frac(m[2].replace(/"/g,''));return isFinite(f)&&isFinite(i)?f+i/12:NaN}
    if(t.indexOf('"')>-1){var only=frac(t.replace(/"/g,''));return isFinite(only)?only/12:NaN}
    var sp=t.match(/^(\d+)\s+(\d+(?:\.\d+)?)$/);if(sp)return (+sp[1])+parseFloat(sp[2])/12; /* 16 6 = 16 ft 6 in */
    return frac(t);
  }
  function show(ft){var n=Math.round(ft*12*16),whole=Math.floor(n/(12*16)),rest=n-whole*12*16,inch=Math.floor(rest/16),r=rest-inch*16,d=16;while(r&&r%2===0){r/=2;d/=2}
    return whole+"'"+((inch||r)?' '+(inch||(r?'':'0'))+(r?(inch?' ':'')+r+'/'+d:'')+'"':'')}

  var SHAPES=[
    ['rect',['Rectangle','Retângulo','Rectángulo'],'M5 9h30v22H5z'],
    ['L',['L shape','Em L','En L'],'M5 9h30v12H22v10H5z'],
    ['cut',['Cut corners','Cantos cortados','Esquinas cortadas'],'M5 9h30v15l-7 7H12l-7-7z']
  ];
  var hidden=false,built='';
  function page(){return $('drawingPage')}
  function visible(){var p=page();return !!(p&&!p.classList.contains('hidden')&&p.offsetParent)}
  function empty(){try{return typeof window.drawSideCount==='function'&&window.drawSideCount()===0}catch(_){return false}}

  function card(){
    var c=$('dbp27Start');
    if(c&&built===lang())return c;
    if(c)c.parentNode.removeChild(c);
    var tools=$('dbp27Tools');if(!tools)return null;
    c=document.createElement('div');c.id='dbp27Start';
    var h='<b>'+T('Start with the shape of the deck','Comece pelo formato do deck','Empieza por la forma del deck')+'</b><p>'+T('Choose a shape and type the measurements. The app draws it for you.','Escolha um formato e digite as medidas. O app desenha para você.','Elige una forma y escribe las medidas. La app lo dibuja por ti.')+'</p><div class="st-grid">';
    SHAPES.forEach(function(s){h+='<button type="button" data-shape="'+s[0]+'"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 5h34" stroke="#94A3B8" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 5"/><path d="'+s[2]+'" fill="#FFF4E5" stroke="#E07800" stroke-width="2" stroke-linejoin="round"/></svg><span>'+T(s[1][0],s[1][1],s[1][2])+'</span></button>'});
    h+='<button type="button" data-shape="free"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M7 31l4-1L31 10l-3-3L8 27z" fill="#F1F5F9" stroke="#475569" stroke-width="2" stroke-linejoin="round"/></svg><span>'+T('Draw by hand','Desenhar à mão','Dibujar a mano')+'</span></button></div>';
    c.innerHTML=h;tools.parentNode.insertBefore(c,tools);
    c.addEventListener('click',function(ev){var b=ev.target.closest('[data-shape]');if(!b)return;var k=b.getAttribute('data-shape');
      if(k==='free'){hidden=true;sync();try{var t=document.querySelector('#dbp27Tools [data-draw-tool="side"]');if(t)t.click()}catch(_){ }toast(T('Drag on the grid to draw each side.','Arraste na grade para desenhar cada lado.','Arrastra en la cuadrícula para dibujar cada lado.'));return}
      sheet(k)});
    built=lang();return c;
  }
  function sync(){
    if(!visible())return;
    var want=!hidden&&empty(),c=want?card():$('dbp27Start');
    if(c)c.style.display=want?'':'none';
    if(!empty())hidden=false; /* after "Clear drawing" the shapes come back */
  }

  /* ---------- measurements sheet ---------- */
  function sheet(kind){
    closeSheet();
    var s=SHAPES.filter(function(x){return x[0]===kind})[0],w=document.createElement('div');w.id='dbp27ShapeSheet';
    function f(id,label,val,hint){return '<label><span>'+label+'</span><input id="'+id+'" value="'+val+'" inputmode="text" autocomplete="off" autocapitalize="off">'+(hint?'<small>'+hint+'</small>':'')+'</label>'}
    var ex=T('e.g. 16 or 16\' 6"','ex.: 16 ou 16\' 6"','ej.: 16 o 16\' 6"');
    var h='<div class="sh-card"><div class="sh-head"><b>'+T(s[1][0],s[1][1],s[1][2])+'</b><button type="button" id="shClose" aria-label="'+T('Close','Fechar','Cerrar')+'">✕</button></div>'
      +'<p>'+T('Measurements in feet. The dotted line is the house.','Medidas em pés. A linha pontilhada é a casa.','Medidas en pies. La línea punteada es la casa.')+'</p>'
      +'<div id="shPrev"></div>'
      +'<div class="sh-two">'+f('shW',T('Width, along the house','Largura, ao longo da casa','Ancho, a lo largo de la casa'),'16',ex)+f('shD',T('Depth, out from the house','Profundidade, saindo da casa','Fondo, saliendo de la casa'),'12',ex)+'</div>';
    if(kind==='L')h+='<div class="sh-two">'+f('shNW',T('Cut-out width','Largura do recorte','Ancho del recorte'),'8','')+f('shND',T('Cut-out depth','Profundidade do recorte','Fondo del recorte'),'6','')+'</div>'
      +'<div class="sh-seg" id="shSide"><button type="button" data-side="right" class="on">'+T('Cut-out on the right','Recorte à direita','Recorte a la derecha')+'</button><button type="button" data-side="left">'+T('Cut-out on the left','Recorte à esquerda','Recorte a la izquierda')+'</button></div>';
    if(kind==='cut')h+=f('shC',T('Size of each cut corner','Tamanho de cada canto cortado','Tamaño de cada esquina cortada'),'3','');
    h+='<div class="sh-err" id="shErr"></div><button type="button" class="sh-ok" id="shOk">'+T('Create the deck','Criar o deck','Crear el deck')+'</button></div>';
    w.innerHTML=h;document.body.appendChild(w);
    var side='right';
    function read(){
      var o={w:feet($('shW').value),d:feet($('shD').value),side:side},err='';
      if(!(o.w>=2&&o.w<=120)||!(o.d>=2&&o.d<=120))err=T('Type the width and the depth in feet, between 2 and 120.','Digite a largura e a profundidade em pés, entre 2 e 120.','Escribe el ancho y el fondo en pies, entre 2 y 120.');
      if(!err&&kind==='L'){o.nw=feet($('shNW').value);o.nd=feet($('shND').value);
        if(!(o.nw>=1&&o.nw<=o.w-1)||!(o.nd>=1&&o.nd<=o.d-1))err=T('The cut-out must be smaller than the deck (at least 1 ft less on each side).','O recorte precisa ser menor que o deck (pelo menos 1 pé a menos em cada medida).','El recorte debe ser menor que el deck (al menos 1 pie menos en cada medida).')}
      if(!err&&kind==='cut'){o.c=feet($('shC').value);if(!(o.c>=.5&&o.c<=Math.min(o.w/2,o.d)-.5))err=T('The cut corner is too big for this deck.','O canto cortado está grande demais para este deck.','La esquina cortada es demasiado grande para este deck.')}
      o.err=err;o.area=err?0:(kind==='L'?o.w*o.d-o.nw*o.nd:kind==='cut'?o.w*o.d-o.c*o.c:o.w*o.d);return o;
    }
    function prev(){
      var o=read(),box=$('shPrev');$('shErr').textContent=o.err;$('shOk').disabled=!!o.err;
      if(o.err){box.innerHTML='';return}
      var W=o.w,D=o.d,P;
      if(kind==='L')P=o.side==='left'?[[0,0],[W,0],[W,D],[o.nw,D],[o.nw,D-o.nd],[0,D-o.nd]]:[[0,0],[W,0],[W,D-o.nd],[W-o.nw,D-o.nd],[W-o.nw,D],[0,D]];
      else if(kind==='cut')P=[[0,0],[W,0],[W,D-o.c],[W-o.c,D],[o.c,D],[0,D-o.c]];
      else P=[[0,0],[W,0],[W,D],[0,D]];
      var k=Math.min(230/W,120/D),ox=(320-W*k)/2,oy=34;
      var pts=P.map(function(p){return (ox+p[0]*k).toFixed(1)+','+(oy+p[1]*k).toFixed(1)}).join(' ');
      box.innerHTML='<svg viewBox="0 0 320 '+(oy+D*k+34).toFixed(0)+'" role="img"><path d="M'+(ox-14)+' '+(oy-4)+'H'+(ox+W*k+14)+'" stroke="#94A3B8" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7"/><polygon points="'+pts+'" fill="#FFF4E5" stroke="#E07800" stroke-width="2.5" stroke-linejoin="round"/>'
        +'<text x="160" y="'+(oy-12)+'" text-anchor="middle">'+show(W)+'</text><text x="'+(ox-8)+'" y="'+(oy+D*k/2+4)+'" text-anchor="end">'+show(D)+'</text>'
        +'<text x="160" y="'+(oy+D*k+24)+'" text-anchor="middle" class="a">'+(Math.round(o.area*10)/10)+' sq ft</text></svg>';
    }
    w.addEventListener('input',prev);
    var sd=$('shSide');if(sd)sd.addEventListener('click',function(ev){var b=ev.target.closest('[data-side]');if(!b)return;side=b.getAttribute('data-side');var bs=sd.querySelectorAll('button');for(var i=0;i<bs.length;i++)bs[i].classList.toggle('on',bs[i]===b);prev()});
    $('shClose').onclick=closeSheet;
    w.addEventListener('click',function(ev){if(ev.target===w)closeSheet()});
    $('shOk').onclick=function(){
      var o=read();if(o.err)return;
      var ok=false;try{ok=window.drawAddSizedShape(kind,o)}catch(e){try{console.warn('[shapes]',e)}catch(_){}}
      closeSheet();
      if(ok){sync();toast(T('Deck created: '+(Math.round(o.area*10)/10)+' sq ft. Next: tap Stairs and then the edge where it goes.','Deck criado: '+(Math.round(o.area*10)/10)+' sq ft. Agora toque em Escada e depois na borda onde ela fica.','Deck creado: '+(Math.round(o.area*10)/10)+' sq ft. Ahora toca Escalera y luego el borde donde va.'))}
      else toast(T('Could not create the shape. Try again.','Não consegui criar o formato. Tente de novo.','No pude crear la forma. Intenta de nuevo.'));
    };
    prev();
  }
  function closeSheet(){var w=$('dbp27ShapeSheet');if(w&&w.parentNode)w.parentNode.removeChild(w)}

  window.DBPRO_SHAPES={feet:feet,show:show,sheet:sheet,sync:sync};
  function init(){setInterval(function(){try{sync()}catch(_){}} ,700)}
  if(document.readyState==='complete')setTimeout(init,0);else window.addEventListener('load',function(){setTimeout(init,0)});
})();
