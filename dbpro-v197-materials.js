(function(){

;(function(){
var _ml=window.__DBPRO_ACTIVE_LANGUAGE__||localStorage.getItem('deckBuilderLanguageV31')||'en';
window.__MAT_L=function(en,pt,es){return _ml==='pt'||_ml==='pt-PT'?pt:_ml==='es'?es:en};
})();
  'use strict';
  const BUILD='v207-materials-hidden';
  const LS_LISTS='dbpro_material_lists_v197';
  const LS_FAVS='dbpro_hardware_favorites_v197';
  let activeHardwareCat='Joist Hangers';
  const $=(id)=>document.getElementById(id);
  const esc=(s)=>String(s==null?'':s).replace(/[&<>"']/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=(v)=>{const n=Number(String(v||'').replace(/[^0-9.\-]/g,''));return Number.isFinite(n)?n:0};
  const fmt=(v)=>{try{return Number(v||0).toLocaleString('en-US',{style:'currency',currency:'USD'})}catch(e){return '$'+Number(v||0).toFixed(2)}};
  const getLists=()=>{try{return JSON.parse(localStorage.getItem(LS_LISTS)||'[]')}catch(e){return []}};
  const setLists=(x)=>localStorage.setItem(LS_LISTS,JSON.stringify(x||[]));
  const getFavs=()=>{try{return JSON.parse(localStorage.getItem(LS_FAVS)||'[]')}catch(e){return []}};
  const setFavs=(x)=>localStorage.setItem(LS_FAVS,JSON.stringify(x||[]));

  const hardware=[
    {id:'lus26',cat:'Joist Hangers',brand:'Simpson Strong-Tie',name:'LUS26',fits:'2x6 joists',use:'Ledger or beam joist connection',fasteners:'10d nails / SD connector screws',unit:'pcs',price:1.25,color:'#ef4444',material:'Galvanized steel',finish:'ZMAX/G90 style',pkg:'Single hanger',compat:'2x6 • PT/KD lumber • ledger • beam',code:'Verify local code and Simpson schedule'},
    {id:'lus28',cat:'Joist Hangers',brand:'Simpson Strong-Tie',name:'LUS28',fits:'2x8 joists',use:'Ledger or beam joist connection',fasteners:'10d nails / SD connector screws',unit:'pcs',price:1.55,color:'#dc2626',material:'Galvanized steel',finish:'ZMAX/G90 style',pkg:'Single hanger',compat:'2x8 • PT/KD lumber • ledger • beam',code:'Verify local code and Simpson schedule'},
    {id:'lus210',cat:'Joist Hangers',brand:'Simpson Strong-Tie',name:'LUS210',fits:'2x10 joists',use:'Ledger or beam joist connection',fasteners:'10d nails / SD connector screws',unit:'pcs',price:2.05,color:'#b91c1c',material:'Galvanized steel',finish:'ZMAX/G90 style',pkg:'Single hanger',compat:'2x10 • PT/KD lumber • ledger • beam',code:'Verify local code and Simpson schedule'},
    {id:'hus26',cat:'Heavy Hangers',brand:'Simpson Strong-Tie',name:'HUS26',fits:'Double shear 2x6',use:'Higher load joist/header connection',fasteners:'10d nails',unit:'pcs',price:3.75,color:'#991b1b',material:'Galvanized steel',finish:'ZMAX/G90 style',pkg:'Single hanger',compat:'2x6 • higher-load header/beam connections',code:'Engineer/plan approval may be required'},
    {id:'grk-rss',cat:'Structural Screws',brand:'GRK',name:'RSS Structural Screw',fits:'Framing and beams',use:'Structural fastening where approved',fasteners:'Star drive',unit:'box',price:42,color:'#f59e0b',material:'Hardened steel',finish:'Exterior coating',pkg:'Box / count varies',compat:'beams • posts • blocking • framing',code:'Use approved size and spacing from manufacturer'},
    {id:'sdws',cat:'Structural Screws',brand:'Simpson Strong-Tie',name:'SDWS Timber Screw',fits:'Ledgers / posts / framing',use:'Exterior structural wood fastening',fasteners:'Hex/washer head',unit:'box',price:39,color:'#d97706',material:'Carbon steel',finish:'Exterior coating',pkg:'Box / count varies',compat:'ledger • post • framing',code:'Use Simpson published load tables'},
    {id:'headlok',cat:'Structural Screws',brand:'FastenMaster',name:'HeadLOK',fits:'Ledger / framing',use:'Structural wood screw for heavy duty connections',fasteners:'Spider drive',unit:'box',price:45,color:'#f97316',material:'Structural steel screw',finish:'Exterior coating',pkg:'Box / count varies',compat:'ledger • rim • posts • beams',code:'Follow FastenMaster installation guide'},
    {id:'trex-hideaway',cat:'Hidden Fasteners',brand:'Trex',name:'Hideaway Universal Clip',fits:'Trex grooved boards',use:'Hidden fastening for grooved composite decking',fasteners:'Clip + screw',unit:'box',price:54,color:'#16a34a',material:'Polymer/metal clip',finish:'Black clip',pkg:'Box / coverage varies',compat:'Trex grooved decking',code:'Use board manufacturer instructions'},
    {id:'camo-edge',cat:'Hidden Fasteners',brand:'CAMO',name:'Edge Clip',fits:'Grooved deck boards',use:'Hidden fastening system',fasteners:'Clip + screw',unit:'box',price:49,color:'#15803d',material:'Clip + coated screw',finish:'Exterior coated',pkg:'Box / coverage varies',compat:'common grooved composite/PVC boards',code:'Verify board compatibility'},
    {id:'concealoc',cat:'Hidden Fasteners',brand:'TimberTech',name:'CONCEALoc',fits:'TimberTech grooved boards',use:'Hidden fastener system',fasteners:'Clip + screw',unit:'box',price:57,color:'#166534',material:'Stainless/clip system',finish:'Hidden fastener',pkg:'Box / coverage varies',compat:'TimberTech grooved decking',code:'Use TimberTech install guide'},
    {id:'trex-protect',cat:'Joist Tape',brand:'Trex',name:'Trex Protect Tape',fits:'Joists / beams',use:'Protects framing from water intrusion',fasteners:'Self-adhesive tape',unit:'roll',price:26,color:'#0f766e',material:'Butyl tape',finish:'Black waterproof tape',pkg:'Roll',compat:'joists • beams • rim • ledger',code:'Apply to dry, clean framing'},
    {id:'gtape',cat:'Joist Tape',brand:'G-Tape',name:'G-Tape 3040BK',fits:'Joists / beams / ledger',use:'Acrylic flashing and joist tape',fasteners:'Self-adhesive tape',unit:'roll',price:31,color:'#0d9488',material:'Acrylic adhesive tape',finish:'Black tape',pkg:'Roll',compat:'joists • beams • sheathing • ledger',code:'Apply per temperature instructions'},
    {id:'post-base',cat:'Post Bases',brand:'Simpson Strong-Tie',name:'ABA / ABU Post Base',fits:'4x4 / 6x6 posts',use:'Post to concrete attachment',fasteners:'Anchor bolt + nails/screws',unit:'pcs',price:18,color:'#64748b',material:'Galvanized steel',finish:'ZMAX/G90 style',pkg:'Single base',compat:'wood posts • concrete footings',code:'Check uplift/lateral requirements'},
    {id:'ledgerlok',cat:'Ledger Fasteners',brand:'FastenMaster',name:'LedgerLOK',fits:'Deck ledger',use:'Ledger board fastening',fasteners:'Hex head screw',unit:'box',price:48,color:'#7c3aed',material:'Structural screw',finish:'Exterior coating',pkg:'Box / count varies',compat:'ledger to rim/band joist',code:'Follow approved ledger schedule'},
    {id:'flashing',cat:'Flashing',brand:'Generic',name:'Deck Ledger Flashing',fits:'Ledger board',use:'Water management behind ledger',fasteners:'Tape / metal flashing',unit:'roll',price:24,color:'#2563eb',material:'PVC/metal/tape flashing',finish:'Water barrier',pkg:'Roll / piece',compat:'ledger • house wall • water control',code:'Required by most deck best practices'}
  ];

  function productSvg(item){
    const c=encodeURIComponent(item.color||'#d97706');
    const label=encodeURIComponent(item.name);
    const brand=encodeURIComponent(item.brand);
    const cat=encodeURIComponent(item.cat);
    const isScrew=/screw|lok|rss|sdws/i.test(item.name);
    const isTape=/tape|flashing/i.test(item.name+' '+item.cat);
    const isClip=/clip|hideaway|concealoc|fastener/i.test(item.name+' '+item.cat);
    let product;
    if(isScrew){product="%3Cg transform='translate(78 118) rotate(-18 95 50)'%3E%3Crect x='20' y='42' width='170' height='28' rx='14' fill='"+c+"'/%3E%3Cpolygon points='186,42 232,56 186,70' fill='%23334155'/%3E%3Ccircle cx='28' cy='56' r='24' fill='%23e2e8f0' stroke='%2394a3b8'/%3E%3Cline x1='18' y1='56' x2='38' y2='56' stroke='%2364758b' stroke-width='6'/%3E%3C/g%3E";}
    else if(isTape){product="%3Cg transform='translate(90 80)'%3E%3Ccircle cx='92' cy='92' r='68' fill='"+c+"' opacity='.95'/%3E%3Ccircle cx='92' cy='92' r='32' fill='%23fff' opacity='.9'/%3E%3Crect x='142' y='78' width='70' height='28' rx='8' fill='"+c+"' opacity='.75'/%3E%3C/g%3E";}
    else if(isClip){product="%3Cg transform='translate(92 76)'%3E%3Crect x='20' y='38' width='128' height='92' rx='20' fill='"+c+"'/%3E%3Crect x='102' y='18' width='32' height='132' rx='16' fill='%23222' opacity='.18'/%3E%3Ccircle cx='62' cy='84' r='14' fill='%23fff' opacity='.85'/%3E%3C/g%3E";}
    else {product="%3Cg transform='translate(86 70)'%3E%3Crect x='18' y='16' width='100' height='190' rx='15' fill='"+c+"'/%3E%3Crect x='72' y='70' width='74' height='126' rx='10' fill='%23fff' opacity='.72'/%3E%3Ccircle cx='47' cy='55' r='11' fill='%23fff' opacity='.88'/%3E%3Ccircle cx='47' cy='108' r='11' fill='%23fff' opacity='.88'/%3E%3Ccircle cx='47' cy='160' r='11' fill='%23fff' opacity='.88'/%3E%3C/g%3E";}
    return 'data:image/svg+xml;utf8,'+
      "%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E"+
      "%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop stop-color='%23fff7ed'/%3E%3Cstop offset='1' stop-color='%23f8fafc'/%3E%3C/linearGradient%3E%3Cfilter id='s'%3E%3CfeDropShadow dx='0' dy='16' stdDeviation='18' flood-color='%230f172a' flood-opacity='.16'/%3E%3C/filter%3E%3C/defs%3E"+
      "%3Crect width='640' height='360' rx='32' fill='url(%23g)'/%3E"+
      "%3Crect x='30' y='30' width='580' height='300' rx='28' fill='white' stroke='%23e5e7eb'/%3E"+
      "%3Crect x='58' y='58' width='190' height='244' rx='26' fill='"+c+"' opacity='.10'/%3E"+
      "%3Cg filter='url(%23s)'%3E"+product+"%3C/g%3E"+
      "%3Ctext x='275' y='95' font-family='Arial' font-size='21' font-weight='800' fill='%23111827'%3E"+brand+"%3C/text%3E"+
      "%3Ctext x='275' y='147' font-family='Arial' font-size='40' font-weight='900' fill='%23111827'%3E"+label+"%3C/text%3E"+
      "%3Crect x='275' y='174' width='250' height='34' rx='17' fill='%23fff7ed'/%3E"+
      "%3Ctext x='296' y='197' font-family='Arial' font-size='16' font-weight='900' fill='%23c2410c'%3E"+cat+"%3C/text%3E"+
      "%3Ctext x='275' y='248' font-family='Arial' font-size='18' fill='%23475569'%3EProduct reference image%3C/text%3E"+
      "%3C/svg%3E";
  }


  function buildStyles(){
    if($('dbpro-v197-materials-style'))return;
    const s=document.createElement('style'); s.id='dbpro-v197-materials-style';
    s.textContent=`
      #materialsPage .materials-hero{background:linear-gradient(135deg,#0f172a,#1e293b 58%,#ea580c);color:#fff;border-radius:26px;padding:24px;margin-bottom:18px;box-shadow:0 14px 34px rgba(15,23,42,.18);position:relative;overflow:hidden}
      #materialsPage .materials-hero:after{content:"";position:absolute;right:-40px;top:-40px;width:160px;height:160px;border-radius:50%;background:rgba(255,255,255,.10)}
      #materialsPage .materials-hero .eyebrow{font-size:12px;text-transform:uppercase;letter-spacing:.12em;color:#fed7aa;font-weight:900;margin-bottom:8px}
      #materialsPage .materials-hero h1{margin:0 0 6px;font-size:32px;letter-spacing:-.03em} #materialsPage .materials-hero p{margin:0;color:#ffedd5;font-weight:650;max-width:560px;line-height:1.35}
      .materials-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px;margin:14px 0 18px}.material-card{background:#fff;border:1px solid #e5e7eb;border-radius:22px;padding:18px;box-shadow:0 8px 24px rgba(15,23,42,.07);display:flex;flex-direction:column;gap:10px;min-height:170px;transition:transform .16s ease,box-shadow .16s ease}.material-card:hover{transform:translateY(-2px);box-shadow:0 12px 30px rgba(15,23,42,.11)}.material-card .icon{font-size:34px;width:52px;height:52px;border-radius:18px;background:#fff7ed;display:flex;align-items:center;justify-content:center}.material-card h2{margin:0;font-size:19px;letter-spacing:-.01em}.material-card p{margin:0;color:#64748b;font-size:13px;line-height:1.45}.material-card button{margin-top:auto}
      .materials-panel{background:#fff;border:1px solid #e5e7eb;border-radius:22px;padding:18px;box-shadow:0 8px 24px rgba(15,23,42,.06);margin-top:14px}.materials-panel.hidden{display:none!important}.materials-toolbar{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.materials-toolbar h2{margin:0}.materials-table{width:100%;border-collapse:collapse}.materials-table th,.materials-table td{padding:10px 8px;border-bottom:1px solid #eef2f7;text-align:left;font-size:13px}.materials-table th{color:#64748b;font-size:12px;text-transform:uppercase;letter-spacing:.04em}.materials-total{display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,#ecfdf5,#f0fdf4);border:1px solid #86efac;border-radius:18px;padding:16px 18px;margin-top:14px}.materials-total span{font-weight:800;color:#166534}.materials-total b{font-size:28px;color:#047857}.material-actions{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:12px}.hardware-cats{display:flex;gap:8px;overflow:auto;padding-bottom:8px;margin-bottom:12px}.hardware-cats button{white-space:nowrap}.hardware-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.hardware-item{border:1px solid #e2e8f0;border-radius:18px;background:#fff;box-shadow:0 7px 20px rgba(15,23,42,.055);padding:12px}.hardware-main{display:grid;grid-template-columns:108px minmax(0,1fr);gap:13px;align-items:center}.hardware-thumb{display:block;width:108px;height:108px;object-fit:cover;border-radius:15px;border:1px solid #eef2f7;background:#f8fafc;cursor:pointer}.hardware-summary{min-width:0}.hardware-item h3{margin:3px 0 5px;font-size:20px;line-height:1.05}.brand-badge{display:inline-flex;align-items:center;background:#fff7ed;color:#c2410c;border:1px solid #fed7aa;border-radius:999px;padding:4px 8px;font-size:9px;font-weight:900;text-transform:uppercase;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hw-fit{font-size:13px;color:#475569;line-height:1.35}.hw-price{margin-top:7px;font-size:14px;font-weight:900;color:#111827}.compat{margin-top:10px;background:#ecfdf5;border:1px solid #bbf7d0;color:#166534;border-radius:11px;padding:8px 10px;font-size:11px;font-weight:800}.hw-details{margin-top:9px;border:1px solid #e5e7eb;border-radius:12px;background:#f8fafc;overflow:hidden}.hw-details summary{cursor:pointer;list-style:none;padding:10px 12px;font-size:12px;font-weight:900;color:#334155;display:flex;justify-content:space-between;align-items:center}.hw-details summary::-webkit-details-marker{display:none}.hw-details summary:after{content:'+';font-size:18px;line-height:1;color:#d97706}.hw-details[open] summary:after{content:'−'}.hw-detail-body{padding:0 12px 11px}.hardware-item .meta{color:#64748b;font-size:12px;line-height:1.45}.spec-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:9px}.spec-pill{background:#fff;border:1px solid #eef2f7;border-radius:10px;padding:7px}.spec-pill b{display:block;color:#64748b;text-transform:uppercase;font-size:9px;letter-spacing:.04em}.spec-pill span{display:block;color:#111827;font-weight:750;font-size:11px;margin-top:2px}.hardware-item .hw-actions{display:grid;grid-template-columns:1fr 48px;gap:8px;margin-top:10px}.hardware-item .hw-actions button{margin:0;min-height:46px}.hw-small-actions{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:8px}.hw-small-actions button{font-size:11px;padding:8px 6px;margin:0}.materials-empty{padding:18px;border:1px dashed #cbd5e1;border-radius:16px;text-align:center;color:#64748b;background:#f8fafc}.price-suppliers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.price-supplier{border:1px solid #e5e7eb;border-radius:18px;padding:15px;background:#fff;box-shadow:0 5px 16px rgba(15,23,42,.05)}.price-supplier b{display:block;font-size:16px}.price-supplier span{display:block;color:#64748b;font-size:12px;margin:4px 0 9px}.fav-on{background:#fff7ed!important;color:#9a3412!important;border-color:#fed7aa!important}
      .materials-pro-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin-bottom:14px}.materials-pro-head h2{margin:3px 0 4px;font-size:24px}.materials-pro-head p{margin:0;color:#64748b}.materials-kicker{font-size:10px;font-weight:900;letter-spacing:.14em;color:#c2410c}.materials-ready{background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;border-radius:999px;padding:7px 10px;font-size:11px;font-weight:900;white-space:nowrap}.materials-project-summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:12px 0}.materials-project-summary>div{background:#f8fafc;border:1px solid #e5e7eb;border-radius:14px;padding:10px}.materials-project-summary span{display:block;font-size:10px;text-transform:uppercase;letter-spacing:.05em;color:#64748b;font-weight:800}.materials-project-summary b{display:block;margin-top:3px;font-size:13px;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.materials-stepbar{display:flex;gap:7px;overflow:auto;padding:3px 0 12px}.materials-stepbar span{white-space:nowrap;padding:7px 10px;border-radius:999px;background:#f1f5f9;color:#64748b;font-size:11px;font-weight:800}.materials-stepbar span.active{background:#fff7ed;color:#c2410c;border:1px solid #fed7aa}.materials-step-card{border:1px solid #e5e7eb;border-radius:18px;padding:15px;background:#fff}.materials-step-title{display:flex;gap:10px;align-items:center;margin-bottom:13px}.materials-step-title>span{width:32px;height:32px;border-radius:11px;background:#ea580c;color:white;display:grid;place-items:center;font-weight:900}.materials-step-title b{display:block;font-size:15px}.materials-step-title small{display:block;color:#64748b;margin-top:2px}.input-suffix{display:flex;align-items:center;border:1px solid #d1d5db;border-radius:12px;overflow:hidden;background:#fff}.input-suffix input{border:0!important;border-radius:0!important;flex:1}.input-suffix span{padding:0 12px;color:#64748b;font-weight:800}.materials-dim-box{padding:13px;border-radius:13px;background:#f8fafc;border:1px dashed #cbd5e1;color:#475569;font-weight:700}.materials-pro-actions{display:grid;grid-template-columns:2fr 1fr;gap:9px;margin-top:13px}.materials-pro-actions button{min-height:50px;border-radius:14px;font-weight:900}.materials-disclaimer{margin:10px 2px 0;color:#64748b;font-size:11px;line-height:1.4}
      @media(max-width:700px){.materials-project-summary{grid-template-columns:1fr 1fr}.materials-pro-head{align-items:center}.materials-ready{display:none}.materials-pro-actions{grid-template-columns:1fr}.materials-grid,.hardware-list,.price-suppliers{grid-template-columns:1fr}.material-actions{grid-template-columns:1fr 1fr}#materialsPage .materials-hero{padding:18px}.hardware-item{padding:11px}.hardware-main{grid-template-columns:92px minmax(0,1fr);gap:11px}.hardware-thumb{width:92px;height:92px}.hardware-item h3{font-size:18px}.spec-grid{grid-template-columns:1fr 1fr}.materials-toolbar input{width:100%}}
    `;
    document.head.appendChild(s);
  }

  function injectPage(){
    if($('materialsPage'))return;
    const sec=document.createElement('section'); sec.className='page hidden'; sec.id='materialsPage';
    sec.innerHTML=`
      <div class="materials-hero"><div class="eyebrow">DB PRO • MATERIAIS</div><h1><span class="hero-icon">📦</span><span>Materiais</span></h1><p>Crie listas de materiais, compare preços, organize ferragens e prepare seus pedidos em um só lugar.</p></div>
      <div class="materials-grid">
        <div class="material-card"><div class="card-top"><div class="icon">📋</div><span class="card-tag">LISTA</span></div><h2>Gerador of Lista de Materiais</h2><p>Crie uma lista completa com base nas medidas do projeto.</p><button class="primary" type="button" onclick="DBPMaterials.open('builder')">Criar Lista</button></div>
        <div class="material-card"><div class="card-top"><div class="icon">💲</div><span class="card-tag">PREÇOS</span></div><h2>Comparar Preços</h2><p>Pesquise fornecedores próximos e compare valores antes de comprar.</p><button class="secondary" type="button" onclick="DBPMaterials.open('prices')">Pesquisar Preços</button></div>
        <div class="material-card"><div class="card-top"><div class="icon">🔩</div><span class="card-tag">FERRAGENS</span></div><h2>Biblioteca of Ferragens</h2><p>Encontre ferragens por categoria e adicione-as diretamente à lista.</p><button class="primary" type="button" onclick="DBPMaterials.open('hardware')">Abrir Biblioteca</button></div>
        <div class="material-card"><div class="card-top"><div class="icon">💾</div><span class="card-tag">SALVAS</span></div><h2>Listas Salvas</h2><p>Acesse, duplique, compartilhe ou exclua suas listas.</p><button class="secondary" type="button" onclick="DBPMaterials.open('saved')">Ver Listas</button></div>
      </div>
      <div class="materials-panel hidden" id="matBuilderPanel"></div>
      <div class="materials-panel hidden" id="matResultsPanel"></div>
      <div class="materials-panel hidden" id="matPricePanel"></div>
      <div class="materials-panel hidden" id="matHardwarePanel"></div>
      <div class="materials-panel hidden" id="matSavedPanel"></div>`;
    const footer=document.querySelector('footer');
    if(footer) document.body.insertBefore(sec,footer); else document.body.appendChild(sec);
  }

  function injectMenu(){
    const menu=$('moreMenu'); if(!menu || menu.querySelector('[data-materials-link]'))return;
    const d=document.createElement('div'); d.setAttribute('data-materials-link','1'); d.textContent='Materials'; d.onclick=()=>{ if(typeof openMorePage==='function')openMorePage('materials'); else if(typeof showPage==='function')showPage('materials',null); };
    menu.insertBefore(d,menu.firstChild);
  }

  function currentDims(){
    const w=num($('width')?.value||$('dpWidth')?.value); const l=num($('length')?.value||$('dpLength')?.value);
    const area=w*l; return {w,l,area};
  }
  function baseItems(){
    const d=currentDims(); const area=d.area || 160;
    const deckBoards=Math.ceil((area*1.08)/7.33); // 5.5" x 16ft coverage approx
    const joists=Math.max(4,Math.ceil((d.w||12)/(16/12))+1);
    const beams=Math.max(2,Math.ceil((d.l||16)/8));
    const posts=Math.max(4,beams*3);
    const footings=posts;
    return [
      {cat:'Decking',item:'Deck Boards 5.5 in x 16 ft',qty:deckBoards,unit:'pcs',price:32,note:'Includes ~8% waste'},
      {cat:'Framing',item:'Joists 2x10x16',qty:joists,unit:'pcs',price:22,note:'Adjust for final span/spacing'},
      {cat:'Framing',item:'Beam Lumber 2x10x16',qty:beams*2,unit:'pcs',price:24,note:'Double-ply beam estimate'},
      {cat:'Posts',item:'6x6 Posts',qty:posts,unit:'pcs',price:38,note:'Edit based on height'},
      {cat:'Footings',item:'Concrete Bags 80 lb',qty:footings*3,unit:'bags',price:6.5,note:'Typical footing allowance'},
      {cat:'Hardware',item:'Joist Hangers',qty:joists,unit:'pcs',price:1.75,note:'Choose exact size in Hardware Library'},
      {cat:'Protection',item:'Joist Tape',qty:Math.max(2,Math.ceil(joists/8)),unit:'rolls',price:26,note:'Protect framing'},
      {cat:'Fasteners',item:'Structural / Deck Screws',qty:2,unit:'boxes',price:45,note:'Adjust by brand'}
    ];
  }
  function calcTotal(items){return (items||[]).reduce((s,x)=>s+(num(x.qty)*num(x.price)),0)}
  function getWorkingList(){try{return JSON.parse(sessionStorage.getItem('dbpro_current_material_list')||'null')||baseItems()}catch(e){return baseItems()}}
  function setWorkingList(items){sessionStorage.setItem('dbpro_current_material_list',JSON.stringify(items||[]));}

  function table(items){
    return `<table class="materials-table"><thead><tr><th>Category</th><th>Item</th><th>Qty</th><th>Unit</th><th>Unit $</th><th>Total</th><th></th></tr></thead><tbody>`+
      (items||[]).map((x,i)=>`<tr><td>${esc(x.cat)}</td><td><b>${esc(x.item)}</b><div class="small">${esc(x.note||'')}</div></td><td><input style="width:70px" type="number" value="${esc(x.qty)}" onchange="DBPMaterials.editQty(${i},this.value)"></td><td>${esc(x.unit)}</td><td><input style="width:82px" type="number" step="0.01" value="${esc(x.price)}" onchange="DBPMaterials.editPrice(${i},this.value)"></td><td>${fmt(num(x.qty)*num(x.price))}</td><td><button class="danger" type="button" onclick="DBPMaterials.removeItem(${i})">X</button></td></tr>`).join('')+
      `</tbody></table><div class="materials-total"><span><b>Estimated Materials Cost</b><br><small>Editable estimate. Confirm prices before purchase.</small></span><b>${fmt(calcTotal(items))}</b></div>`;
  }
  function renderResults(items){
    setWorkingList(items);
    const p=$('matResultsPanel'); if(!p)return;
    p.classList.remove('hidden');
    p.innerHTML=`<div class="materials-toolbar"><div><h2>Material List</h2><span class="small">Editable quantities, prices, and notes.</span></div><button class="secondary" type="button" onclick="DBPMaterials.addManual()">+ Add Item</button></div>${table(items)}<div class="material-actions"><button class="primary" onclick="DBPMaterials.saveList()">Save List</button><button class="secondary" onclick="DBPMaterials.shareList()">Share</button><button class="secondary" onclick="DBPMaterials.exportPDF()">Export PDF</button><button class="secondary" onclick="DBPMaterials.open('prices')">Find Prices</button></div>`;
  }

  function scrollToMaterialsPanel(id){
    const move=()=>{
      const panel=$(id);
      if(!panel || panel.classList.contains('hidden'))return;
      panel.scrollIntoView({behavior:'smooth',block:'start'});
    };
    requestAnimationFrame(()=>requestAnimationFrame(move));
    setTimeout(move,260);
  }

  function openBuilder(){
    hidePanels('matBuilderPanel');
    const d=currentDims();
    const projectName=($('projectName')?.value||$('customer')?.value||'Projeto atual').trim();
    const today=new Date().toLocaleDateString();
    $('matBuilderPanel').innerHTML=`
      <div class="materials-pro-head">
        <div><span class="materials-kicker">MATERIAIS PRO</span><h2>Gerador of Lista de Materiais</h2><p>Configure o projeto em etapas simples e gere uma lista editável.</p></div>
        <span class="materials-ready">Pronto para gerar</span>
      </div>
      <div class="materials-project-summary">
        <div><span>Projeto</span><b>${esc(projectName)}</b></div>
        <div><span>Área</span><b>${d.area?d.area.toFixed(0)+' ft²':'160 ft² (modelo)'}</b></div>
        <div><span>Tipo</span><b id="matTypeSummary">Composite</b></div>
        <div><span>Data</span><b>${esc(today)}</b></div>
      </div>
      <div class="materials-stepbar"><span class="active">1 Dimensions</span><span>2 Framing</span><span>3 Decking</span><span>4 Stairs</span><span>5 Railing</span><span>6 Hardware</span></div>
      <div class="materials-step-card">
        <div class="materials-step-title"><span>1</span><div><b>Configuração principal</b><small>Use os padrões abaixo ou ajuste para o projeto.</small></div></div>
        <div class="fields">
          <div><label>Tipo de deck</label><select id="matDeckType" onchange="document.getElementById('matTypeSummary').textContent=this.value"><option>Composite</option><option>Madeira tratada</option><option>PVC</option></select></div>
          <div><label>Marca do decking</label><select id="matBrand"><option>Trex</option><option>TimberTech</option><option>Fiberon</option><option>Deckorators</option><option>Pressure Treated Wood</option></select></div>
          <div><label>Largura da prancha</label><select id="matBoard"><option>5.5 in</option><option>3.5 in</option><option>Custom</option></select></div>
          <div><label>Tamanho da estrutura</label><select id="matFrame"><option>2x10</option><option>2x8</option><option>2x12</option></select></div>
          <div><label>Espaçamento das joists</label><select id="matJoistSpacing"><option>16 in OC</option><option>12 in OC</option></select></div>
          <div><label>Desperdício</label><div class="input-suffix"><input id="matWaste" type="number" value="8" min="0" max="25"><span>%</span></div></div>
          <div><label>Stairs</label><select id="matStairs"><option value="0">No stairs</option><option value="3">3 steps</option><option value="4">4 steps</option><option value="6">6 steps</option><option value="custom">Custom</option></select></div>
          <div><label>${__MAT_L('Railing','Guarda-corpo','Baranda')}</label><select id="matRailing"><option value="0">Sem guarda-corpo</option><option>Vinyl</option><option>Composite</option><option>Aluminum</option><option>Wood</option></select></div>
          <div class="full"><label>Detected dimensions</label><div class="materials-dim-box">${d.area?esc(d.w+' ft × '+d.l+' ft = '+d.area.toFixed(0)+' ft²'):'No dimensions found. A default list of 160 ft² will be used.'}</div></div>
        </div>
      </div>
      <div class="materials-pro-actions"><button class="primary" onclick="DBPMaterials.generate()">Generate Material List</button><button class="secondary" onclick="DBPMaterials.open('hardware')">Add Hardware</button></div>
      <p class="materials-disclaimer">Confira medidas, códigos locais e especificações do fabricante antes da compra.</p>`;
    scrollToMaterialsPanel('matBuilderPanel');
  }
  function generate(){
    const items=baseItems();
    const brand=$('matBrand')?.value||'Decking';
    const waste=num($('matWaste')?.value||8);
    items[0].item=brand+' Deck Boards 5.5 in x 16 ft';
    items[0].note='Includes ~'+waste+'% waste';
    if(waste!==8){items[0].qty=Math.ceil(items[0].qty*(1+(waste-8)/100));}
    renderResults(items);
  }
  function hidePanels(keep){['matBuilderPanel','matResultsPanel','matPricePanel','matHardwarePanel','matSavedPanel'].forEach(id=>{const el=$(id); if(el) el.classList.toggle('hidden',id!==keep && id!=='matResultsPanel')}); const el=$(keep); if(el)el.classList.remove('hidden');}

  function openPrices(){
    hidePanels('matPricePanel');
    const q=encodeURIComponent((document.getElementById('jobAddress')?.value||document.getElementById('customer')?.value||'near me')+' deck materials');
    const suppliers=[['Home Depot','https://www.google.com/search?q=Home+Depot+deck+materials+'+q],['Lowe\'s','https://www.google.com/search?q=Lowes+deck+materials+'+q],['84 Lumber','https://www.google.com/search?q=84+Lumber+deck+materials+'+q],['Builders FirstSource','https://www.google.com/search?q=Builders+FirstSource+deck+materials+'+q]];
    $('matPricePanel').innerHTML=`<div class="materials-toolbar"><h2>Price Finder</h2><span class="small">Live prices require supplier checkout confirmation.</span></div><div class="materials-empty">Search nearby suppliers, compare availability, and confirm today's prices before purchase.</div><div class="price-suppliers">${suppliers.map(s=>`<div class="price-supplier"><b>${esc(s[0])}</b><span>Search material prices and nearby stores.</span><button class="primary" onclick="window.open('${s[1]}','_blank')">Open Search</button></div>`).join('')}</div>`;
  }

  function buildHardwareUtilityStyles(){
    if($('dbpro-v206-hardware-style'))return;
    const s=document.createElement('style'); s.id='dbpro-v206-hardware-style';
    s.textContent=`
      .hw-assistant{background:linear-gradient(145deg,#0f172a,#1e293b);color:#fff;border-radius:20px;padding:16px;margin-bottom:14px;box-shadow:0 12px 28px rgba(15,23,42,.2)}
      .hw-assistant-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px}.hw-assistant h2{margin:0;font-size:20px;color:#fff}.hw-assistant p{margin:4px 0 0;color:#cbd5e1;font-size:12px;line-height:1.4}.hw-assistant-badge{background:#f59e0b;color:#fff;border-radius:999px;padding:5px 9px;font-size:9px;font-weight:900;letter-spacing:.06em;white-space:nowrap}
      .hw-assistant-grid{display:grid;grid-template-columns:1.25fr 1fr .7fr;gap:8px}.hw-assistant label{display:block;color:#cbd5e1;font-size:10px;font-weight:800;margin-bottom:5px}.hw-assistant select,.hw-assistant input{width:100%;min-height:44px;border:1px solid #475569;border-radius:12px;background:#fff;color:#111827;padding:9px 10px;font-size:13px}.hw-assistant .primary{width:100%;margin-top:10px;min-height:48px;border-radius:13px}
      .hw-recommendation{margin-top:12px;background:#fff;color:#111827;border-radius:15px;padding:13px;display:none}.hw-recommendation.show{display:block}.hw-rec-top{display:flex;justify-content:space-between;gap:10px;align-items:center}.hw-rec-top h3{margin:0;font-size:18px}.hw-rec-reason{font-size:12px;color:#475569;line-height:1.4;margin-top:5px}.hw-rec-summary{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:10px}.hw-rec-summary div{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:8px}.hw-rec-summary span{display:block;color:#64748b;font-size:9px;text-transform:uppercase;font-weight:800}.hw-rec-summary b{display:block;margin-top:2px;font-size:13px}.hw-rec-actions{display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:10px}.hw-rec-actions button{margin:0;min-height:43px}
      .hw-catalog-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:10px 0}.hw-catalog-head h3{margin:0;font-size:16px}.hw-catalog-head small{color:#64748b}
      .hardware-list{display:block!important}.hardware-item{padding:11px!important;margin-bottom:9px!important;border-radius:15px!important}.hardware-main{grid-template-columns:64px minmax(0,1fr) auto!important;gap:10px!important}.hardware-thumb{width:64px!important;height:64px!important;border-radius:12px!important}.hardware-item h3{font-size:17px!important;margin:2px 0!important}.hw-fit{font-size:11px!important;line-height:1.25!important}.hw-price{font-size:12px!important;margin-top:4px!important}.hw-quick{display:flex;flex-direction:column;align-items:flex-end;gap:6px}.hw-qty{display:flex;align-items:center;border:1px solid #dbe2ea;border-radius:10px;overflow:hidden;background:#fff}.hw-qty button{min-height:34px!important;width:32px!important;padding:0!important;margin:0!important;border:0!important;background:#f1f5f9!important;color:#111827!important}.hw-qty input{width:38px!important;height:34px!important;padding:0!important;text-align:center!important;border:0!important;font-weight:900!important}.hw-add{min-height:36px!important;padding:7px 10px!important;margin:0!important;font-size:11px!important;border-radius:10px!important}.hw-more{margin-top:8px;border-top:1px solid #eef2f7;padding-top:8px;display:flex;justify-content:space-between;align-items:center;gap:8px}.hw-more span{font-size:10px;color:#64748b}.hw-more button{min-height:34px!important;padding:6px 10px!important;margin:0!important;font-size:10px!important}.compat{display:none!important}.hw-details{display:none!important}.hw-actions{display:none!important}
      @media(max-width:700px){.hw-assistant-grid{grid-template-columns:1fr 1fr}.hw-assistant-grid>div:first-child{grid-column:1/-1}.hw-rec-summary{grid-template-columns:1fr 1fr}.hardware-main{grid-template-columns:58px minmax(0,1fr) auto!important}.hardware-thumb{width:58px!important;height:58px!important}.brand-badge{font-size:8px!important;padding:3px 6px!important}.hw-fit b:nth-of-type(2),.hw-fit br{display:none}.hw-quick{min-width:78px}}
    `;
    document.head.appendChild(s);
  }

  function recommendedHardware(task,size){
    task=String(task||'joist').toLowerCase(); size=String(size||'2x8').toLowerCase();
    if(task==='joist') return hardware.find(h=>h.id===(size==='2x6'?'lus26':size==='2x10'?'lus210':'lus28'));
    if(task==='heavy') return hardware.find(h=>h.id==='hus26');
    if(task==='ledger') return hardware.find(h=>h.id==='ledgerlok');
    if(task==='beam') return hardware.find(h=>h.id==='grk-rss');
    if(task==='decking') return hardware.find(h=>h.id==='trex-hideaway');
    if(task==='protect') return hardware.find(h=>h.id==='trex-protect');
    if(task==='post') return hardware.find(h=>h.id==='post-base');
    return hardware[0];
  }
  function recommendHardware(){
    const task=$('hwTask')?.value||'joist', size=$('hwSize')?.value||'2x8';
    const qty=Math.max(1,Math.round(num($('hwProjectQty')?.value)||1));
    const h=recommendedHardware(task,size); if(!h)return;
    const box=$('hwRecommendation'); if(!box)return;
    const taskNames={joist:'Ligação joist–ledger/beam',heavy:'Ligação de carga maior',ledger:'Fixação do ledger',beam:'Montagem of beam/frame',decking:'Fixação oculta do decking',protect:'Proteção da estrutura',post:'Poste no concreto'};
    box.dataset.hardwareId=h.id; box.dataset.qty=qty;
    box.innerHTML=`<div class="hw-rec-top"><div><span class="brand-badge">${esc(h.brand)}</span><h3>${esc(h.name)}</h3></div><b>${fmt(h.price*qty)}</b></div><div class="hw-rec-reason"><b>${__MAT_L('Recommended for:','Recomendação para:','Recomendado para:')}</b> ${esc(taskNames[task]||h.use)}. ${__MAT_L('Compatible with','Compatível com','Compatible con')} ${esc(h.fits)}. ${__MAT_L('Include','Inclua','Incluya')} ${qty} ${esc(h.unit)} ${__MAT_L('in the list and confirm the manufacturer fastener pattern.','na lista e confirme o padrão de fixadores do fabricante.','en la lista y confirme el patrón de fijaciones del fabricante.')}</div><div class="hw-rec-summary"><div><span>${__MAT_L('Quantity','Quantidade','Cantidad')}</span><b>${qty} ${esc(h.unit)}</b></div><div><span>${__MAT_L('Fasteners','Fixadores','Fijaciones')}</span><b>${esc(h.fasteners)}</b></div><div><span>${__MAT_L('Approx. cost','Custo aprox.','Costo aprox.')}</span><b>${fmt(h.price*qty)}</b></div></div><div class="hw-rec-actions"><button class="primary" onclick="DBPMaterials.addRecommended()">Add recommended kit</button><button class="secondary" onclick="DBPMaterials.hardwareInfo('${esc(h.id)}')">Details</button></div>`;
    box.classList.add('show');
  }
  function addRecommended(){
    const box=$('hwRecommendation'); if(!box)return;
    const h=hardware.find(x=>x.id===box.dataset.hardwareId); if(!h)return;
    const qty=Math.max(1,Math.round(num(box.dataset.qty)||1));
    const items=getWorkingList();
    items.push({cat:h.cat,item:h.brand+' '+h.name,qty,unit:h.unit,price:h.price,note:h.fits+' • '+h.use+' • '+h.fasteners});
    if(/hanger/i.test(h.name) && !items.some(x=>/connector nails|connector screws/i.test(x.item))){
      items.push({cat:'Fasteners',item:'Approved Connector Nails / Screws',qty:1,unit:'box',price:38,note:'Confirm exact fastener type and quantity from manufacturer schedule'});
    }
    renderResults(items); toast('Kit recomendado adicionado à lista.');
  }
  function changeHwQty(id,delta){const el=$('hwqty-'+id); if(!el)return; el.value=Math.max(1,Math.round(num(el.value)+delta));}
  function addHardwareQty(id){const el=$('hwqty-'+id); addHardware(id,Math.max(1,Math.round(num(el?.value)||1)));}

  function openHardware(cat, shouldScroll=false){
    hidePanels('matHardwarePanel'); buildHardwareUtilityStyles();
    const cats=[...new Set(hardware.map(h=>h.cat))];
    activeHardwareCat=cat||activeHardwareCat||cats[0];
    const favs=getFavs();
    const list=activeHardwareCat==='Favorites'?hardware.filter(h=>favs.includes(h.id)):hardware.filter(h=>h.cat===activeHardwareCat);
    const tabCats=['Favorites'].concat(cats);
    $('matHardwarePanel').innerHTML=`
      <section class="hw-assistant">
        <div class="hw-assistant-head"><div><h2>Assistente of Ferragens</h2><p>Escolha o trabalho. O DB Pro recomenda a peça, a quantidade e os fixadores que devem ser conferidos.</p></div><span class="hw-assistant-badge">FERRAMENTA</span></div>
        <div class="hw-assistant-grid">
          <div><label>O que você vai conectar?</label><select id="hwTask"><option value="joist">Joist no ledger ou beam</option><option value="heavy">Joist/header com carga maior</option><option value="ledger">Ledger na casa</option><option value="beam">Beam, post ou blocking</option><option value="decking">Decking com fixação oculta</option><option value="protect">Proteger joists e beams</option><option value="post">Poste no concreto</option></select></div>
          <div><label>Tamanho principal</label><select id="hwSize"><option>2x6</option><option selected>2x8</option><option>2x10</option><option>2x12</option><option>4x4</option><option>6x6</option></select></div>
          <div><label>Quantity</label><input id="hwProjectQty" type="number" min="1" value="12"></div>
        </div>
        <button class="primary" onclick="DBPMaterials.recommendHardware()">Encontrar ferragem certa</button>
        <div id="hwRecommendation" class="hw-recommendation"></div>
      </section>
      <div class="materials-toolbar"><div><h2>Catálogo rápido</h2><span class="small">Use somente quando já souber qual produto precisa.</span></div><input id="hwSearch" placeholder="Buscar por código, tamanho ou uso" oninput="DBPMaterials.searchHardware(this.value)"></div>
      <div class="hardware-cats">${tabCats.map(c=>`<button class="${c===activeHardwareCat?'primary':'secondary'}" onclick="DBPMaterials.openHardware('${esc(c)}',false)">${c==='Favorites'?'★ Favorites':esc(c)}</button>`).join('')}</div>
      <div class="hardware-list" id="hardwareList">${list.length?list.map(h=>hwCard(h,favs)).join(''):`<div class="materials-empty">No favorites yet. Mark the hardware you use frequently.</div>`}</div>`;
    if(shouldScroll) scrollToMaterialsPanel('matHardwarePanel');
  }
  function hwCard(h,favs){
    const fav=favs.includes(h.id);
    return `<div class="hardware-item"><div class="hardware-main"><img class="hardware-thumb" src="${productSvg(h)}" alt="${esc(h.brand+' '+h.name)}" onclick="DBPMaterials.hardwareInfo('${esc(h.id)}')"><div class="hardware-summary"><span class="brand-badge">${esc(h.brand)}</span><h3>${esc(h.name)}</h3><div class="hw-fit"><b>${__MAT_L('Fits:','Serve:','Sirve para:')}</b> ${esc(h.fits)}<br><b>${__MAT_L('Use:','Uso:','Uso:')}</b> ${esc(h.use)}</div><div class="hw-price">${fmt(h.price)} / ${esc(h.unit)}</div></div><div class="hw-quick"><div class="hw-qty"><button onclick="DBPMaterials.changeHwQty('${esc(h.id)}',-1)">−</button><input id="hwqty-${esc(h.id)}" type="number" min="1" value="1"><button onclick="DBPMaterials.changeHwQty('${esc(h.id)}',1)">+</button></div><button class="primary hw-add" onclick="DBPMaterials.addHardwareQty('${esc(h.id)}')">Add</button></div></div><div class="hw-more"><span>${esc(h.fasteners)}</span><div><button class="secondary ${fav?'fav-on':''}" onclick="DBPMaterials.toggleFav('${esc(h.id)}')">${fav?'★':'☆'}</button> <button class="secondary" onclick="DBPMaterials.hardwareInfo('${esc(h.id)}')">Details</button></div></div></div>`;
  }
  function searchHardware(q){
    q=String(q||'').toLowerCase().trim(); const favs=getFavs();
    const base=activeHardwareCat==='Favorites'?hardware.filter(h=>favs.includes(h.id)):hardware;
    const list=(q?base.filter(h=>[h.name,h.brand,h.cat,h.fits,h.use,h.fasteners,h.material,h.finish,h.compat,h.code].join(' ').toLowerCase().includes(q)):base.filter(h=>activeHardwareCat==='Favorites'||h.cat===activeHardwareCat));
    const box=$('hardwareList'); if(box) box.innerHTML=list.length?list.map(h=>hwCard(h,favs)).join(''):`<div class="materials-empty">No hardware found. Try product code, brand, size, or category.</div>`;
  }
  function addHardware(id,providedQty){
    const h=hardware.find(x=>x.id===id); if(!h)return;
    let qty=providedQty;
    if(qty==null){if(typeof appPrompt==='function'){appPrompt('How many '+h.name+'?','1',v=>addHardware(id,v),'Quantity');return;}return;}
    qty=Math.max(1,Math.round(num(qty)||1));
    const items=getWorkingList();
    items.push({cat:h.cat,item:h.brand+' '+h.name,qty,unit:h.unit,price:h.price,note:h.fits+' • '+h.use+' • '+h.fasteners});
    renderResults(items);
    toast(qty+' '+h.name+' added to Material List.');
  }
  function toggleFav(id){let f=getFavs(); f=f.includes(id)?f.filter(x=>x!==id):f.concat(id); setFavs(f); openHardware(activeHardwareCat);}
  function hardwareInfo(id){
    const h=hardware.find(x=>x.id===id); if(!h)return;
    const msg=`${h.brand} ${h.name}\n\nFits: ${h.fits}\nUse: ${h.use}\nFasteners: ${h.fasteners}\nMaterial: ${h.material}\nFinish: ${h.finish}\nPackage: ${h.pkg}\nCompatibility: ${h.compat}\nCode note: ${h.code}\n\nAlways verify local code, approved fastener schedule, and manufacturer installation instructions before purchase.`;
    toast(msg);
  }
  function checkManufacturer(id){
    const h=hardware.find(x=>x.id===id); if(!h)return;
    const q=encodeURIComponent(h.brand+' '+h.name+' manufacturer installation guide');
    window.open('https://www.google.com/search?q='+q,'_blank');
  }


  function openSaved(){
    hidePanels('matSavedPanel');
    const lists=getLists();
    $('matSavedPanel').innerHTML=`<div class="materials-toolbar"><h2>Saved Material Lists</h2><button class="primary" onclick="DBPMaterials.open('builder')">Create New</button></div>`+(lists.length?lists.map((l,i)=>`<div class="card" style="margin-bottom:10px"><b>${esc(l.name)}</b><br><span class="small">${esc(l.date)} • ${l.items.length} items • ${fmt(calcTotal(l.items))}</span><div class="btnrow"><button class="primary" onclick="DBPMaterials.loadList(${i})">Open</button><button class="secondary" onclick="DBPMaterials.duplicateList(${i})">Duplicate</button><button class="secondary" onclick="DBPMaterials.shareSaved(${i})">Share</button><button class="danger" onclick="DBPMaterials.deleteList(${i})">Delete</button></div></div>`).join(''):`<div class="materials-empty"><b>No saved lists yet.</b><br>Generate your first material list and save it here.</div>`);
  }
  function saveList(){const items=getWorkingList();const save=name=>{if(!name)return;const lists=getLists();lists.unshift({name,date:new Date().toLocaleString(),items});setLists(lists);toast('Material list saved.');openSaved();};if(typeof appPrompt==='function')appPrompt('List name','Material List '+new Date().toLocaleDateString(),save,'Save Material List');}
  function loadList(i){const l=getLists()[i]; if(!l)return; renderResults(l.items); toast('List opened.');}
  function duplicateList(i){const lists=getLists(); const l=lists[i]; if(!l)return; lists.unshift({...l,name:l.name+' Copy',date:new Date().toLocaleString(),items:JSON.parse(JSON.stringify(l.items))}); setLists(lists); openSaved();}
  function deleteList(i){const lists=getLists(); lists.splice(i,1); setLists(lists); openSaved();}
  function shareSaved(i){const l=getLists()[i]; if(l) shareText(formatList(l.items,l.name));}
  function formatList(items,title){return (title||'DB Pro Material List')+'\n\n'+items.map(x=>`${x.cat}: ${x.qty} ${x.unit} - ${x.item} (${fmt(num(x.qty)*num(x.price))})`).join('\n')+'\n\nEstimated Total: '+fmt(calcTotal(items));}
  function shareText(text){if(navigator.share){navigator.share({title:'DB Pro Material List',text}).catch(()=>navigator.clipboard?.writeText(text));}else{navigator.clipboard?.writeText(text); toast('Copied to clipboard.');}}
  function toast(msg){if(typeof appAlert==='function')appAlert(msg); else alert(msg);}

  window.DBPMaterials={
    open:(what)=>{ if(typeof showPage==='function')showPage('materials',null); if(what==='builder')openBuilder(); else if(what==='prices')openPrices(); else if(what==='hardware')openHardware(undefined,true); else if(what==='saved')openSaved();},
    generate, openHardware, searchHardware, addHardware, addHardwareQty, changeHwQty, recommendHardware, addRecommended, toggleFav, hardwareInfo, checkManufacturer, saveList, loadList, duplicateList, deleteList, shareSaved,
    editQty:(i,v)=>{const items=getWorkingList(); if(items[i])items[i].qty=num(v); renderResults(items);},
    editPrice:(i,v)=>{const items=getWorkingList(); if(items[i])items[i].price=num(v); renderResults(items);},
    removeItem:(i)=>{const items=getWorkingList(); items.splice(i,1); renderResults(items);},
    addManual:()=>{const add=item=>{if(!item)return;const items=getWorkingList();items.push({cat:'Custom',item,qty:1,unit:'pcs',price:0,note:'Added manually'});renderResults(items);};if(typeof appPrompt==='function')appPrompt('Item name','Custom Material',add,'Add Material');},
    shareList:()=>shareText(formatList(getWorkingList(),'DB Pro Material List')),
    exportPDF:()=>{const w=window.open('','_blank'); if(!w)return; w.document.write('<html><head><title>Material List</title><style>body{font-family:Arial;padding:28px}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ddd;padding:8px;text-align:left}h1{margin-bottom:4px}</style></head><body><h1>DB Pro Material List</h1><p>Generated '+new Date().toLocaleString()+'</p>'+table(getWorkingList()).replaceAll('input','span data-old-input')+'</body></html>'); w.document.close(); setTimeout(()=>w.print(),300);}
  };

  function init(){
    // Materials is temporarily hidden from the public interface.
    // The feature code and saved user data remain preserved for a future release.
    try{
      document.querySelectorAll('[data-materials-link]').forEach(el=>el.remove());
      const page=$('materialsPage'); if(page)page.remove();
      const oldOpenMore=window.openMorePage;
      if(typeof oldOpenMore==='function' && !oldOpenMore.__dbproMaterialsGuard){
        const guarded=function(page){ return page==='materials' ? oldOpenMore.call(this,'projects') : oldOpenMore.apply(this,arguments); };
        guarded.__dbproMaterialsGuard=true; window.openMorePage=guarded;
      }
      document.title='DB Pro v207';
      document.querySelectorAll('#appVersionBadge').forEach(b=>{if((b.textContent||'').match(/v19[0-9]|v20[0-9]/))b.textContent=window.DBPRO_CONFIG.version});
      const meta=document.querySelector('meta[name="dbpro-build"]'); if(meta)meta.setAttribute('content',BUILD);
    }catch(e){}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init); else init();
})();
