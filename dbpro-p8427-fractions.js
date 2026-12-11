/* DB Pro P84.27.43 — fractions in every measurement field.
   When a measurement field (feet or inches) is in use, a strip of tape-measure fractions (1/16 to 15/16) and the ′ ″ marks
   appears under it, and a line shows how the app reads the value (e.g. "= 12′ 6 1/2″"). Works in every calculator,
   the estimate and the labor price screen, without changing how they calculate. */
(function(){
  'use strict';
  if(window.__DBP27_FRACTIONS__)return;window.__DBP27_FRACTIONS__=true;
  function lang(){var l='';try{l=(window.__dbproLangChoice&&window.__dbproLangChoice())||''}catch(e){}if(!l)l=document.documentElement.lang||'en';l=String(l).toLowerCase();return l.indexOf('pt')===0?'pt':l.indexOf('es')===0?'es':'en'}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
  var FR=['1/16','1/8','3/16','1/4','5/16','3/8','7/16','1/2','9/16','5/8','11/16','3/4','13/16','7/8','15/16'];

  /* which fields are measurements, and in feet or inches */
  function labelOf(inp){
    var t='';if(inp.id){var l=document.querySelector('label[for="'+inp.id+'"]');if(l)t=l.textContent}
    if(!t){var p=inp.parentElement;for(var i=0;i<3&&p&&!t;i++){var l2=p.querySelector('label');if(l2&&!l2.contains(inp))t=l2.textContent;p=p.parentElement}}
    return (t+' '+(inp.placeholder||'')).toLowerCase();
  }
  function unitOf(inp){
    if(!inp||inp.tagName!=='INPUT')return null;
    if(inp.type!=='text'&&inp.type!=='search'&&inp.type!=='')return null;
    if(inp.closest('#dbp27Legal,#dbproPlanModal,.dbp-fields,[data-no-fraction]'))return null;
    if(inp.dataset.dbpUnit)return inp.dataset.dbpUnit==='x'?null:inp.dataset.dbpUnit;
    var s=labelOf(inp),u=null;
    if(/\$|%|preço|price|precio|custo|cost|costo|quantidade|quantity|cantidad|dias|days|días|horas|hours|nome|name|nombre|e-?mail|telefone|phone|endereço|address|cliente|client|search|buscar/.test(s))u=null;
    else if(/\((pol|in|pulg)\b|\bpol\.|polegada|inch|pulgada|\bin\)|\(in\b/.test(s))u='in';
    else if(/\((pés|ft|pies)\b|\bpés\b|\bfeet\b|\bpies\b|\bft\)|lineares|linear|ex:\s*\d+\s*ft/.test(s))u='ft';
    inp.dataset.dbpUnit=u||'x';return u;
  }

  /* read "12' 6 1/2\"", "12 ft 6 in", "6 1/2", "6,5", "12-6" */
  function parse(v,unit){
    var s=String(v||'').trim().toLowerCase().replace(/,/g,'.').replace(/[″”]/g,'"').replace(/[′’]/g,"'");if(!s)return null;
    s=s.replace(/\b(ft|feet|pés|pes|pies)\b/g,"'").replace(/\b(in|inch|inches|pol|polegadas?|pulg|pulgadas?)\b\.?/g,'"');
    var ft=0,inch=0,m,hasFt=s.indexOf("'")>=0;
    function num(t){t=t.trim();if(!t)return 0;var r=/^(\d+(?:\.\d+)?)?\s*(?:(\d+)\s*\/\s*(\d+))?$/.exec(t);if(!r)return NaN;var a=r[1]?parseFloat(r[1]):0;if(r[2]){var d=parseFloat(r[3]);if(!d)return NaN;a+=parseFloat(r[2])/d}return a}
    if(hasFt){var parts=s.split("'");ft=num(parts[0]);inch=num((parts[1]||'').replace(/"/g,'').replace(/^\s*-\s*/,''));}
    else{var x=num(s.replace(/"/g,''));if(unit==='ft'&&s.indexOf('"')<0)ft=x;else inch=x}
    if(isNaN(ft)||isNaN(inch))return null;return ft*12+inch; /* inches */
  }
  function show(inches,unit){
    var s16=Math.round(inches*16),neg=s16<0;s16=Math.abs(s16);var whole=Math.floor(s16/16),f=s16%16,fr='';
    if(f){var d=16;while(f%2===0){f/=2;d/=2}fr=f+'/'+d}
    if(unit==='ft'){var ftv=Math.floor(whole/12),inn=whole%12;return (neg?'−':'')+ftv+'′ '+inn+(fr?' '+fr:'')+'″'}
    return (neg?'−':'')+(whole||!fr?whole:'')+(fr?(whole?' ':'')+fr:'')+'″';
  }

  var css=document.createElement('style');css.textContent=
   '.dbp27-fr{margin:6px 0 2px;font-family:Inter,system-ui,sans-serif}'
  +'.dbp27-fr{width:100%;max-width:100%;min-width:0;box-sizing:border-box;grid-column:1 / -1}.dbp27-fr .fr-row{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;padding:2px 0 6px}'
  +'.dbp27-fr button{min-width:0;min-height:42px;padding:0 2px;border:1.5px solid #CBD5E1;border-radius:11px;background:#fff;color:#16243A;font:700 14.5px/1 Inter,system-ui,sans-serif}.dbp27-fr button.mk{grid-column:span 2}'
  +'.dbp27-fr button.mk{background:#16243A;border-color:#16243A;color:#fff}.dbp27-fr button.on{border-color:#E07800;background:#FFF4E5;color:#B45F00}'
  +'.dbp27-fr .fr-read{font:700 13.5px/1.3 Inter,system-ui,sans-serif;color:#B45F00;min-height:18px}.dbp27-fr .fr-read.bad{color:#B91C1C}';
  document.head.appendChild(css);

  var strip=null,cur=null;
  function setVal(inp,v){inp.value=v;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}))}
  function read(){
    if(!strip||!cur)return;var u=unitOf(cur),el=strip.querySelector('.fr-read'),v=cur.value.trim();
    if(!v){el.textContent='';el.classList.remove('bad');return}
    var p=parse(v,u);if(p==null){el.textContent=T('Not a measure. Example: ','Medida não reconhecida. Exemplo: ','Medida no reconocida. Ejemplo: ')+(u==='ft'?"12' 6 1/2\"":'7 3/4');el.classList.add('bad');return}
    el.classList.remove('bad');el.textContent=T('The app reads: ','O app vai usar: ','La app usará: ')+show(p,u);
    var m=/(\d+)\s*\/\s*(\d+)\s*"?\s*$/.exec(v),cf=m?m[1]+'/'+m[2]:'';
    strip.querySelectorAll('[data-fr]').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-fr')===cf)});
  }
  function addFraction(inp,fr){
    var v=inp.value.replace(/\s*\d+\s*\/\s*\d+\s*("?)\s*$/,'$1').replace(/\s+$/,'');
    var q=/"$/.test(v);if(q)v=v.slice(0,-1).replace(/\s+$/,'');
    if(!/\d$/.test(v)&&v!=='')v=v; /* e.g. after ' mark */
    if(v==='')v='0';
    v=v+' '+fr+(q?'"':'');
    setVal(inp,v);
  }
  function build(inp){
    var u=unitOf(inp);if(!u)return;
    if(strip&&cur===inp)return;remove();
    cur=inp;strip=document.createElement('div');strip.className='dbp27-fr';strip.setAttribute('translate','no');
    var h='<div class="fr-row">';
    if(u==='ft')h+='<button type="button" class="mk" data-mk="\'">′ '+T('ft','pés','pies')+'</button>';
    h+='<button type="button" class="mk" data-mk="&quot;">″ '+T('in','pol','pulg')+'</button>';
    FR.forEach(function(f){h+='<button type="button" data-fr="'+f+'">'+f+'</button>'});
    h+='</div><div class="fr-read"></div>';strip.innerHTML=h;
    strip.addEventListener('pointerdown',function(ev){if(ev.target.closest('button'))ev.preventDefault()});
    strip.addEventListener('mousedown',function(ev){if(ev.target.closest('button'))ev.preventDefault()});
    strip.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b||!cur)return;ev.preventDefault();
      if(b.hasAttribute('data-fr'))addFraction(cur,b.getAttribute('data-fr'));
      else{var mk=b.getAttribute('data-mk'),v=cur.value.replace(/\s+$/,'');if(mk==="'"){if(v.indexOf("'")<0)setVal(cur,(v||'0')+"' ")}else{if(!/"$/.test(v))setVal(cur,(v||'0')+'"')}}
      try{cur.focus({preventScroll:true})}catch(e){}read()});
    var host=inp.closest('.field,.fields > div,label')||inp;
    if(host===inp||host.tagName==='LABEL'&&host.contains(inp)&&host.parentElement&&host.parentElement.classList.contains('fields'))host=inp;
    inp.insertAdjacentElement('afterend',strip);
    read();
  }
  function remove(){if(strip){strip.remove()}strip=null;cur=null}
  document.addEventListener('focusin',function(ev){var t=ev.target;if(unitOf(t))build(t)},true);
  document.addEventListener('focusout',function(ev){var t=ev.target;if(t!==cur)return;setTimeout(function(){if(document.activeElement!==cur)remove()},180)},true);
  document.addEventListener('input',function(ev){if(ev.target===cur)read()},true);
  window.DBPRO_FRACTIONS={parse:parse,show:show,unitOf:unitOf};
})();
