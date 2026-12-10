/* DB Pro P84.27.02 — 3D view made simple.
   A large model, three clear ways to show it (finished / frame only / see-through) and the options one tap away.
   This layer only rearranges the 3D window: every button here presses the viewer's own control. */
(function(){
  'use strict';
  if(window.__DBPRO_P8427_3D__)return;window.__DBPRO_P8427_3D__=true;
  function lang(){try{var l=window.__dbproLangChoice&&window.__dbproLangChoice();if(l)return l}catch(_){}try{return localStorage.getItem('dbproLangChoice')||'en'}catch(_){return 'en'}}
  function T(a){var l=lang();return l==='pt'?a[1]:l==='es'?a[2]:a[0]}
  function esc(v){return String(v==null?'':v).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var L={
    title:['Deck in 3D','Deck em 3D','Deck en 3D'],
    sub:['Drag to turn · pinch to zoom','Arraste para girar · pince para aproximar','Arrastra para girar · pellizca para acercar'],
    show:['Show','Mostrar','Mostrar'],
    full:['Finished','Pronto','Terminado'],structure:['Frame only','Só a estrutura','Solo la estructura'],xray:['See-through','Transparente','Transparente'],
    from:['Look from','Ver de','Ver desde'],
    iso:['Corner','Canto','Esquina'],top:['Top','Cima','Arriba'],front:['Front','Frente','Frente'],side:['Side','Lado','Lado'],
    rail:['Railing','Guarda-corpo','Barandilla'],colors:['Colors','Cores','Colores'],house:['House','Casa','Casa'],ground:['Ground','Chão','Suelo'],more:['More','Mais','Más'],less:['Less','Menos','Menos'],
    upto:['Build stage','Etapa da obra','Etapa de obra'],
    st:[['All','Tudo','Todo'],['Footings','Sapatas','Zapatas'],['Posts','Postes','Postes'],['Beams','Vigas','Vigas'],['Joists','Joists','Viguetas'],['Decking','Piso','Piso'],['Stairs','Escada','Escalera']],
    extras:['Extras','Extras','Extras'],
    explode:['Pulled apart','Peças separadas','Piezas separadas'],connectors:['Hardware','Ferragens','Herrajes'],realistic:['Realistic','Realista','Realista'],
    section:['Cross-section','Corte lateral','Corte lateral'],wire:['Lines only','Só linhas','Solo líneas'],
    assembly:['Build animation','Animação da montagem','Animación de montaje'],walk:['Walk around','Passeio','Recorrido'],present:['Show to client','Mostrar ao cliente','Mostrar al cliente']
  };
  var S={preset:'iso',more:false};
  function M(){return document.getElementById('dbproSafe3D')}
  function O(sel){var m=M();return m&&m.querySelector('.safe3d-controls '+sel)}
  function on(sel){var b=O(sel);return !!(b&&b.classList.contains('active'))}
  function press(sel){var b=O(sel);if(b)b.click()}
  function btn(attr,val,label,cls){return '<button type="button" '+attr+'="'+val+'"'+(cls?' class="'+cls+'"':'')+'>'+esc(T(label))+'</button>'}
  function build(){
    var m=M();if(!m||m.querySelector('#dbp273d'))return;
    var p=document.createElement('div');p.id='dbp273d';
    p.innerHTML=
      '<div class="r"><span class="l">'+esc(T(L.show))+'</span><div class="seg">'+btn('data-show','full',L.full)+btn('data-show','structure',L.structure)+btn('data-show','xray',L.xray)+'</div></div>'+
      '<div class="r"><span class="l">'+esc(T(L.from))+'</span><div class="seg">'+btn('data-from','iso',L.iso)+btn('data-from','top',L.top)+btn('data-from','front',L.front)+btn('data-from','side',L.side)+'</div></div>'+
      '<div class="r opts">'+btn('data-opt','rail',L.rail)+btn('data-opt','deckcolors',L.colors)+btn('data-opt','house',L.house)+btn('data-opt','ground',L.ground,'tg')+btn('data-opt','more',L.more)+'</div>'+
      '<div class="more" hidden>'+
        '<div class="r col"><span class="l">'+esc(T(L.upto))+'</span><div class="chips">'+L.st.map(function(x,i){return btn('data-stage2',i,x)}).join('')+'</div></div>'+
        '<div class="r col"><span class="l">'+esc(T(L.extras))+'</span><div class="chips">'+btn('data-opt','explode',L.explode,'tg')+btn('data-opt','connectors',L.connectors,'tg')+btn('data-opt','realistic',L.realistic,'tg')+btn('data-show','section',L.section)+btn('data-show','wire',L.wire)+btn('data-opt','assembly',L.assembly)+btn('data-opt','walk',L.walk)+btn('data-opt','presentation',L.present)+'</div></div>'+
      '</div>';
    m.appendChild(p);
    var t=m.querySelector('.safe3d-title'),s=m.querySelector('.safe3d-sub');
    if(t)t.textContent=T(L.title);if(s)s.textContent=T(L.sub);
    p.addEventListener('click',function(e){
      var b=e.target.closest&&e.target.closest('button');if(!b)return;
      var v;
      if((v=b.getAttribute('data-show'))){press('[data-mode="'+v+'"]')}
      else if((v=b.getAttribute('data-from'))){S.preset=v;press('[data-view="'+v+'"]')}
      else if((v=b.getAttribute('data-stage2'))!==null){press('[data-stage="'+v+'"]')}
      else if((v=b.getAttribute('data-opt'))){
        if(v==='more'){S.more=!S.more}
        else press('[data-'+v+']');
      }
      setTimeout(refresh,30);setTimeout(refresh,400);
    });
    var paper=m.querySelector('[data-paper]');
    if(paper){
      paper.addEventListener('pointerdown',function(){if(S.preset){S.preset='';refresh()}},true);
      try{new MutationObserver(fit).observe(paper,{childList:true})}catch(_){}
    }
    try{new MutationObserver(function(){if(m.classList.contains('open')&&!m.__dbp27open){m.__dbp27open=true;opened()}else if(!m.classList.contains('open'))m.__dbp27open=false}).observe(m,{attributes:true,attributeFilter:['class']})}catch(_){}
    if(m.classList.contains('open')){m.__dbp27open=true;opened()}
    refresh();fit();
  }
  /* the viewer starts on the finished deck; make the buttons say so */
  function opened(){S.preset='iso';setTimeout(function(){press('[data-mode="full"]');refresh()},60)}
  /* the model uses the middle of its sheet: crop the empty margins so it is drawn larger on a phone */
  function fit(){
    var m=M();if(!m)return;var svg=m.querySelector('[data-paper] svg[data-orbit-view]');
    if(svg&&svg.getAttribute('viewBox')!=='170 20 480 520')svg.setAttribute('viewBox','170 20 480 520');
  }
  function refresh(){
    var m=M();if(!m)return;var p=m.querySelector('#dbp273d');if(!p)return;
    [].forEach.call(p.querySelectorAll('[data-show]'),function(b){b.classList.toggle('on',on('[data-mode="'+b.getAttribute('data-show')+'"]'))});
    [].forEach.call(p.querySelectorAll('[data-from]'),function(b){b.classList.toggle('on',S.preset===b.getAttribute('data-from'))});
    [].forEach.call(p.querySelectorAll('[data-stage2]'),function(b){b.classList.toggle('on',on('[data-stage="'+b.getAttribute('data-stage2')+'"]'))});
    [].forEach.call(p.querySelectorAll('[data-opt]'),function(b){var v=b.getAttribute('data-opt');
      if(v==='more'){b.classList.toggle('on',S.more);var t=T(S.more?L.less:L.more);if(b.textContent!==t)b.textContent=t;return}
      if(v==='rail'||v==='deckcolors')return;
      b.classList.toggle('on',on('[data-'+v+']'))});
    var more=p.querySelector('.more');if(more&&more.hidden===S.more)more.hidden=!S.more;
  }
  function watch(){
    build();
    try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++)for(var k=0;k<ms[i].addedNodes.length;k++){if(ms[i].addedNodes[k].id==='dbproSafe3D'){setTimeout(build,0);return}}}).observe(document.body,{childList:true})}catch(_){}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch,{once:true});else watch();
})();
