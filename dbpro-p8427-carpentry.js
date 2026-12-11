/* DB Pro P84.27.28 — Two job-site calculators the deck calculators people use have and this app lacked:
   baluster spacing (how many, the exact gap, and where to mark each one) and squaring a frame by its diagonal. */
(function(){
  'use strict';
  function $(id){return document.getElementById(id)}
  function lang(){try{return (window.__dbproLangChoice&&window.__dbproLangChoice())||localStorage.getItem('dbproLangChoice')||'en'}catch(_){return 'en'}}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
  /* inches from: 45 · 45.5 · 45 1/2 · 3' 9 1/2" · 6' */
  function inches(v){
    var t=String(v==null?'':v).trim().toLowerCase().replace(',','.').replace(/[″”“]/g,'"').replace(/[′’‘]/g,"'").replace(/\s*(ft|feet|pés|pé|pies|pie)\b\.?/g,"'").replace(/\s*(in|inch|inches|pol|pulg)\b\.?/g,'"');
    if(!t)return NaN;
    function frac(x){x=x.replace(/"/g,'').trim();if(!x)return 0;var m=x.match(/^(\d+(?:\.\d+)?)\s+(\d+)\s*\/\s*(\d+)$/);if(m&&+m[3])return parseFloat(m[1])+(+m[2])/(+m[3]);m=x.match(/^(\d+)\s*\/\s*(\d+)$/);if(m&&+m[2])return (+m[1])/(+m[2]);return /^\d+(\.\d+)?$/.test(x)?parseFloat(x):NaN}
    var m=t.match(/^([^']*)'(.*)$/);
    if(m){var f=frac(m[1]),i=frac(m[2]);return isFinite(f)&&isFinite(i)?f*12+i:NaN}
    return frac(t);
  }
  function fi(v,down){var n=down?Math.floor(v*16+1e-9):Math.round(v*16),w=Math.floor(n/16),r=n-w*16,d=16;while(r&&r%2===0){r/=2;d/=2}return (w||!r?w:'')+(r?(w?' ':'')+r+'/'+d:'')+'″'}
  function ftin(v){var n=Math.round(v*16),ft=Math.floor(n/192),rest=(n-ft*192)/16;return (ft?ft+'′ ':'')+fi(rest)}

  var TOOLS={
    balusters:{name:['Baluster spacing','Espaçamento dos balaústres','Separación de balaustres'],sub:['How many, the exact gap and where to mark','Quantos, o vão exato e onde marcar','Cuántos, el espacio exacto y dónde marcar'],
      icon:'<path d="M4 6h16M4 19h16M7 6v13M10.5 6v13M14 6v13M17.5 6v13"/>'},
    square:{name:['Square the frame','Esquadro pela diagonal','Escuadra por la diagonal'],sub:['The diagonal that makes the corners square','A diagonal que deixa os cantos no esquadro','La diagonal que deja las esquinas a escuadra'],
      icon:'<path d="M5 5h14v14H5z"/><path d="M5 19L19 5"/>'}
  };
  function ico(p){return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}

  /* ---------- rows in the Tools list ---------- */
  var built='';
  function addRows(){
    var box=$('dbp27ToolsHome');if(!box)return;
    var g=$('dbp27OwnTools');
    if(g&&g.parentNode===box&&built===lang())return;
    if(g&&g.parentNode)g.parentNode.removeChild(g);
    g=document.createElement('div');g.id='dbp27OwnTools';
    var h='<h2>'+T('Carpentry','Carpintaria','Carpintería')+'</h2><div class="dbp27-th-card">';
    Object.keys(TOOLS).forEach(function(k){var t=TOOLS[k];h+='<button type="button" class="dbp27-th-row" data-own="'+k+'"><span class="dbp27-th-ico">'+ico(t.icon)+'</span><span class="dbp27-th-txt"><b>'+T(t.name[0],t.name[1],t.name[2])+'</b><small>'+T(t.sub[0],t.sub[1],t.sub[2])+'</small></span><span class="dbp27-th-chev">›</span></button>'});
    g.innerHTML=h+'</div>';box.appendChild(g);built=lang();
    g.addEventListener('click',function(ev){var b=ev.target.closest('[data-own]');if(b)open(b.getAttribute('data-own'))});
  }

  /* ---------- sheet ---------- */
  function close(){var w=$('dbp27Carp');if(w&&w.parentNode)w.parentNode.removeChild(w)}
  function field(id,label,val,hint){return '<label><span>'+label+'</span><input id="'+id+'" value="'+val+'" inputmode="text" autocomplete="off" autocapitalize="off">'+(hint?'<small>'+hint+'</small>':'')+'</label>'}
  function open(kind){
    close();var t=TOOLS[kind];if(!t)return;
    var w=document.createElement('div');w.id='dbp27Carp';
    var ex=T('e.g. 68 1/2 or 5\' 8 1/2"','ex.: 68 1/2 ou 5\' 8 1/2"','ej.: 68 1/2 o 5\' 8 1/2"');
    var h='<div class="cp-bar"><button type="button" id="cpClose" aria-label="'+T('Back','Voltar','Volver')+'">←</button><b>'+T(t.name[0],t.name[1],t.name[2])+'</b></div><div class="cp-body">';
    if(kind==='balusters')h+='<div class="cp-card">'
      +field('cpL',T('Opening between the posts (in)','Vão entre os postes (pol.)','Espacio entre los postes (pulg.)'),'',ex)
      +'<label><span>'+T('Baluster width','Largura do balaústre','Ancho del balaustre')+'</span><select id="cpW"><option value="1.5">1 1/2″ ('+T('wood 2×2','madeira 2×2','madera 2×2')+')</option><option value="0.75">3/4″ ('+T('metal','metal','metal')+')</option><option value="1.25">1 1/4″</option><option value="1">1″</option><option value="3.5">3 1/2″ (2×4)</option></select></label>'
      +'<label><span>'+T('Largest gap allowed','Maior vão permitido','Mayor espacio permitido')+'</span><select id="cpG"><option value="4">'+T('under 4″ (code)','menos de 4″ (código)','menos de 4″ (código)')+'</option><option value="3.5">3 1/2″</option><option value="3">3″</option></select></label>'
      +'</div><div id="cpOut"></div>';
    else h+='<div class="cp-card">'
      +field('cpA',T('One side','Um lado','Un lado'),'',T('e.g. 16\' or 12\' 6"','ex.: 16\' ou 12\' 6"','ej.: 16\' o 12\' 6"'))
      +field('cpB',T('The other side','O outro lado','El otro lado'),'','')
      +'<p class="cp-hint">'+T('A number alone is read as feet here (16 = 16 ft).','Aqui um número sozinho é lido como pés (16 = 16 pés).','Aquí un número solo se lee como pies (16 = 16 pies).')+'</p></div><div id="cpOut"></div>';
    w.innerHTML=h+'</div>';document.body.appendChild(w);
    $('cpClose').onclick=close;
    var run=kind==='balusters'?balusters:square;
    w.addEventListener('input',run);w.addEventListener('change',run);run();
    var first=w.querySelector('input');if(first)setTimeout(function(){try{first.focus()}catch(_){}} ,80);
  }
  function balusters(){
    var out=$('cpOut'),L=inches($('cpL').value),bw=Number($('cpW').value),mg=Number($('cpG').value);
    if(!$('cpL').value.trim()){out.innerHTML='';return}
    if(!(L>bw+1&&L<=600)){out.innerHTML='<p class="cp-err">'+T('Type the opening in inches, for example 68 1/2.','Digite o vão em polegadas, por exemplo 68 1/2.','Escribe el espacio en pulgadas, por ejemplo 68 1/2.')+'</p>';return}
    var n=Math.max(0,Math.ceil((L-mg)/(bw+mg)-1e-9)),gap=(L-n*bw)/(n+1);
    function ok(g){return mg>=4?g<4-1e-9:g<=mg+1e-9}
    var guard=0;while(!ok(gap)&&guard++<500){n++;gap=(L-n*bw)/(n+1)}
    var h='<div class="cp-res"><div><small>'+T('Balusters','Balaústres','Balaustres')+'</small><b>'+n+'</b></div><div><small>'+T('Gap between them','Vão entre eles','Espacio entre ellos')+'</small><b>'+fi(gap,true)+'</b></div><div><small>'+T('Centre to centre','De centro a centro','De centro a centro')+'</small><b>'+fi(gap+bw)+'</b></div></div>';
    h+='<p class="cp-note">'+T('All gaps are equal, including the two at the posts. Exact gap: ','Todos os vãos ficam iguais, inclusive os dois junto aos postes. Vão exato: ','Todos los espacios quedan iguales, incluso los dos junto a los postes. Espacio exacto: ')+(Math.round(gap*1000)/1000)+'″.</p>';
    if(n>0){h+='<div class="cp-card"><b class="cp-t">'+T('Where to mark, from the first post','Onde marcar, a partir do primeiro poste','Dónde marcar, desde el primer poste')+'</b><p class="cp-hint">'+T('Each mark is the near edge of a baluster.','Cada marca é a borda mais próxima de um balaústre.','Cada marca es el borde más cercano de un balaustre.')+'</p><ol class="cp-marks">';
      for(var i=0;i<n&&i<80;i++)h+='<li><span>'+(i+1)+'</span><b>'+fi(gap+i*(gap+bw))+'</b></li>';
      h+='</ol>'+(n>80?'<p class="cp-hint">…</p>':'')+'</div>'}
    out.innerHTML=h;
  }
  function square(){
    var out=$('cpOut'),fa=window.DBPRO_SHAPES&&window.DBPRO_SHAPES.feet,a=fa?fa($('cpA').value):NaN,b=fa?fa($('cpB').value):NaN;
    if(!$('cpA').value.trim()||!$('cpB').value.trim()){out.innerHTML='';return}
    if(!(a>0&&b>0&&a<=500&&b<=500)){out.innerHTML='<p class="cp-err">'+T('Type the two sides, for example 16\' and 12\'.','Digite os dois lados, por exemplo 16\' e 12\'.','Escribe los dos lados, por ejemplo 16\' y 12\'.')+'</p>';return}
    var d=Math.sqrt(a*a+b*b)*12,k=Math.floor(Math.min(a/3,b/4)),k2=Math.floor(Math.min(a/4,b/3));k=Math.max(k,k2);
    var h='<div class="cp-res one"><div><small>'+T('Diagonal','Diagonal','Diagonal')+'</small><b>'+ftin(d)+'</b></div></div>'
      +'<p class="cp-note">'+T('Measure corner to corner both ways. When the two diagonals read ','Meça de canto a canto nos dois sentidos. Quando as duas diagonais derem ','Mide de esquina a esquina en los dos sentidos. Cuando las dos diagonales den ')+ftin(d)+T(', the frame is square.',', a estrutura está no esquadro.',', la estructura está a escuadra.')+'</p>';
    if(k>=1)h+='<div class="cp-card"><b class="cp-t">'+T('Quick check with the 3-4-5 rule','Conferência rápida pela regra 3-4-5','Revisión rápida con la regla 3-4-5')+'</b><p class="cp-hint">'+T('From one corner, mark '+(3*k)+'′ on one side and '+(4*k)+'′ on the other. The distance between the marks must be '+(5*k)+'′.','A partir de um canto, marque '+(3*k)+'′ em um lado e '+(4*k)+'′ no outro. A distância entre as marcas tem que dar '+(5*k)+'′.','Desde una esquina, marca '+(3*k)+'′ en un lado y '+(4*k)+'′ en el otro. La distancia entre las marcas debe dar '+(5*k)+'′.')+'</p></div>';
    out.innerHTML=h;
  }
  window.DBPRO_CARPENTRY={open:open,close:close,inches:inches};
  function init(){setInterval(function(){try{addRows()}catch(_){}} ,800)}
  if(document.readyState==='complete')setTimeout(init,0);else window.addEventListener('load',function(){setTimeout(init,0)});
})();
