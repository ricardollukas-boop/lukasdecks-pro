/* DB Pro P84.26 — Team: three independent tabs.
   1) Other crews (created and managed here, hours by the leader or typed in)
   2) My crew (people who work with me + my time log)
   3) Information (hours, days, absences and balance per crew and per person; week / half-month / month)
   Data: dbproCrewHelpersV1 (+crewId), dbproCrewEntriesV1 (unchanged format), dbproTeamV2Crews. */
(function(){
  'use strict';
  var HK='dbproCrewHelpersV1',EK='dbproCrewEntriesV1',CK='dbproTeamV2Crews',TABK='dbproTeamV3Tab',MINE='mine';
  var S={tab:'mine',date:ymd(new Date()),sel:{},editId:null,person:null,crewForm:null,logCrew:null,showLink:false,period:'week',off:0,open:{},confirm:null,day:ymd(new Date()),form:{project:'',ih:'7',im:'00',ia:'AM',oh:'3',om:'30',oa:'PM',lunch:'30',notes:''},out:{},exc:{},excOpen:null,linkOpen:null,busy:false,inbox:{rows:[],notes:[],at:0,loading:false,auth:true,v2:false},rejNote:{},reply:{},pics:{},picsOpen:{},syncing:{},syncFail:{},notesAll:{}};
  function lang(){try{return window.__dbproLangChoice?window.__dbproLangChoice():'en'}catch(_){return 'en'}}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
  function load(k){try{var v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v:[]}catch(_){return []}}
  function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}
  /* the app blocks silent removal of time entries; a delete the person confirmed here is explicit */
  function saveDel(k,v){window.__DBPRO_ALLOW_EXPLICIT_ENTRY_DELETE__=true;try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}finally{window.__DBPRO_ALLOW_EXPLICIT_ENTRY_DELETE__=false}}
  function uid(){try{return crypto.randomUUID()}catch(_){return 'id-'+Date.now()+'-'+Math.random().toString(16).slice(2)}}
  function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function parse(s){var p=String(s||'').split('-').map(Number);return new Date(p[0]||2000,(p[1]||1)-1,p[2]||1,12)}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function money(n){return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(n)||0)}
  function mins(cin,cout,lunch){var a=String(cin||'').split(':').map(Number),b=String(cout||'').split(':').map(Number);if(a.length<2||b.length<2||isNaN(a[0])||isNaN(b[0]))return 0;var m=(b[0]*60+(b[1]||0))-(a[0]*60+(a[1]||0));if(m<0)m+=1440;return Math.max(0,m-(Number(lunch)||0))}
  function hoursOf(e){return mins(e.clockIn,e.clockOut,e.lunch)/60}
  function payOf(e,h){if(!h)return 0;return h.payType==='daily'?(Number(h.rate)||0):hoursOf(e)*(Number(h.rate)||0)}
  function fh(n){if(typeof window.dbproFormatHours==='function')return window.dbproFormatHours(n);return fhEn(n)}
  function fhEn(n){var m=Math.round((Number(n)||0)*60);return Math.floor(m/60)+'h'+(m%60?' '+(m%60)+'m':'')}
  function nDays(n){return n+' '+(n===1?T('day','dia','día'):T('days','dias','días'))}
  function loc(){return lang()==='pt'?'pt-BR':lang()==='es'?'es-US':'en-US'}
  function fdate(s,long){try{return parse(s).toLocaleDateString(loc(),long?{weekday:'long',month:'short',day:'numeric'}:{month:'short',day:'numeric'})}catch(_){return s}}
  function fshort(s){try{return parse(s).toLocaleDateString(loc(),{weekday:'short',day:'numeric',month:'numeric'})}catch(_){return s}}
  function byId(list,id){for(var i=0;i<list.length;i++)if(String(list[i].id)===String(id))return list[i];return null}
  function legacy(){try{if(typeof window.ctRender==='function')window.ctRender()}catch(_){}}
  function toast(m,k){if(typeof window.dbproToast==='function')window.dbproToast(m,k)}

  /* ---------- P84.27.25: overtime, paid marks, week helpers ---------- */
  var OTK='dbp27TeamOvertimeV1',PAIDK='dbp27TeamPaidV1';
  function obj(k){try{var v=JSON.parse(localStorage.getItem(k)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch(_){return {}}}
  function ot(){var o=obj(OTK);return {on:!!o.on,limit:Number(o.limit)||40,mult:Number(o.mult)||1.5}}
  function mondayOf(s){var d=parse(s),day=d.getDay();d.setDate(d.getDate()+(day===0?-6:1-day));return ymd(d)}
  function paidKey(w,id){return w[0]+'|'+w[1]+'|'+id}
  /* ---------- data ---------- */
  function crews(){return load(CK)}
  function helpers(){
    var hs=load(HK),cs=crews(),ch=false,cch=false;
    hs.forEach(function(h){
      if(h.crewId&&(h.crewId===MINE||byId(cs,h.crewId)))return;
      if(h.logBy==='leader'){var c=cs[0];if(!c){c={id:uid(),name:T('Crew 1','Equipe 1','Equipo 1'),job:''};cs.push(c);cch=true}h.crewId=c.id}else h.crewId=MINE;
      ch=true});
    if(cch)save(CK,cs);if(ch)save(HK,hs);
    return hs}
  function crewPeople(cid,all){return (all||helpers()).filter(function(h){return h.crewId===cid})}
  function activeIn(cid){return crewPeople(cid).filter(function(h){return h.status!=='inactive'})}
  function entries(){return load(EK)}
  function crewName(cid){if(cid===MINE)return T('My crew','Minha equipe','Mi equipo');var c=byId(crews(),cid);return c?c.name:T('Removed crew','Equipe removida','Equipo eliminado')}
  function jobs(){var out=[],seen={};function add(n){n=String(n||'').trim();if(n&&!seen[n.toLowerCase()]){seen[n.toLowerCase()]=1;out.push(n)}}
    try{(JSON.parse(localStorage.getItem('ld_projects_v12')||'[]')||[]).forEach(function(p){add(p.project)})}catch(_){}
    crews().forEach(function(c){add(c.job)});entries().slice(-60).reverse().forEach(function(e){add(e.project)});return out.slice(0,30)}
  function weekRange(off){var d=new Date();d.setHours(12,0,0,0);var day=d.getDay(),diff=day===0?-6:1-day;var mon=new Date(d);mon.setDate(d.getDate()+diff+off*7);var sun=new Date(mon);sun.setDate(mon.getDate()+6);return [ymd(mon),ymd(sun)]}
  function range(){
    var d=new Date();d.setHours(12,0,0,0);
    if(S.period==='month'){var a=new Date(d.getFullYear(),d.getMonth()+S.off,1,12),b=new Date(a.getFullYear(),a.getMonth()+1,0,12);return [ymd(a),ymd(b)]}
    if(S.period==='fortnight'){var idx=d.getFullYear()*24+d.getMonth()*2+(d.getDate()>15?1:0)+S.off,y=Math.floor(idx/24),r=idx-y*24,m=Math.floor(r/2),h=r%2;
      var s=new Date(y,m,h?16:1,12),e=h?new Date(y,m+1,0,12):new Date(y,m,15,12);return [ymd(s),ymd(e)]}
    return weekRange(S.off)}
  function periodName(){return S.off!==0?'':S.period==='month'?T('This month','Este mês','Este mes'):S.period==='fortnight'?T('This half-month','Esta quinzena','Esta quincena'):T('This week','Esta semana','Esta semana')}

  /* ---------- styles ---------- */
  function css(){
    if(document.getElementById('dbpTeamCss'))return;
    var s=document.createElement('style');s.id='dbpTeamCss';
    s.textContent=[
    '#crewtimePage.dbp-team-v2>*:not(#dbpTeam):not(#ctTeamPane):not(.dbpro-team-back-wrap){display:none!important}',
    '#crewtimePage.dbp-team-v2>#ctTeamPane{display:none!important}',
    '#crewtimePage.dbp-team-v2[data-dbp-tab="others"][data-dbp-link="1"]>#ctTeamPane{display:block!important;padding:0!important;margin:0!important;background:none!important;border:0!important;box-shadow:none!important}',
    '#crewtimePage.dbp-team-v2>#ctTeamPane>*{display:none!important}',
    '#crewtimePage.dbp-team-v2[data-dbp-tab="others"]>#ctTeamPane>#dbproV898CrewsSection,#crewtimePage.dbp-team-v2[data-dbp-tab="others"]>#ctTeamPane>#dbproLeaderInboxPanel{display:block!important;margin-top:14px!important}',
    '#crewtimePage.dbp-team-v2 #dbproV898CrewsSection .dbpro-manager-head>div,#crewtimePage.dbp-team-v2 #dbproV898CrewsSection .dbpro-head-copy,#crewtimePage.dbp-team-v2 #dbproV898CrewsSection .dbpro-manager-head>h2,#crewtimePage.dbp-team-v2 #dbproV898CrewsSection .dbpro-manager-head>p{display:none!important}',
    'body.dbp-team-v2-on #dbproV892Guide,body.dbp-team-v2-on #dbproV906ChangeStart{display:none!important}',
    '#dbpTeam{font-family:inherit;color:#152238;display:block;margin:0 0 4px}','#dbpTeam *{box-sizing:border-box}',
    '#dbpTeam h1{font-size:24px;font-weight:700;margin:4px 0 12px;letter-spacing:-.01em}',
    '#dbpTeam .sub{font-size:14px;color:#64748b;margin:0 0 14px}',
    '#dbpTeam .tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:14px;padding:5px;margin:0 0 14px}',
    '#dbpTeam .tabs button{appearance:none;border:0;background:transparent;border-radius:10px;min-height:46px;font:600 13.5px/1.15 inherit;color:#475569;cursor:pointer;padding:4px}',
    '#dbpTeam .tabs button.on{background:#fff;color:#152238;box-shadow:0 1px 3px rgba(11,22,38,.14)}',
    '#dbpTeam>.tabs button.on{background:#12365a;color:#fff}',
    '#dbpTeam .card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px;margin:0 0 14px;box-shadow:0 1px 2px rgba(11,22,38,.04)}',
    '#dbpTeam .card h2{font-size:17px;font-weight:700;margin:0 0 2px}',
    '#dbpTeam .card .hint{font-size:13px;color:#64748b;margin:0 0 12px}',
    '#dbpTeam .intro{font-size:14px;color:#475569;margin:0 2px 14px}',
    '#dbpTeam label{display:block;font-size:12px;font-weight:600;color:#475569;margin:12px 0 5px;letter-spacing:.02em}',
    '#dbpTeam input,#dbpTeam select{width:100%;min-height:46px;border:1px solid #cbd5e1;border-radius:12px;padding:0 12px;font:400 16px inherit;color:#152238;background:#fff;appearance:auto}',
    '#dbpTeam input[type=checkbox]{width:22px;min-height:22px;height:22px;padding:0;margin:0;flex:0 0 22px}',
    '#dbpTeam .check{display:flex;align-items:center;gap:10px;margin:14px 0 0;font-size:14px;font-weight:600;color:#334155;text-transform:none;letter-spacing:0}',
    '#dbpTeam input:focus,#dbpTeam select:focus{outline:2px solid #1677d2;outline-offset:1px;border-color:#1677d2}',
    '#dbpTeam .row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '#dbpTeam input.big{font-size:26px;font-weight:700;text-align:center;min-height:60px}',
    '#dbpTeam .subw.abs{color:#94a3b8}','#dbpTeam .how h2{margin:0 0 10px}','#dbpTeam .howr{display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-top:1px solid #e2e8f0}','#dbpTeam .howr:first-of-type{border-top:0}','#dbpTeam .howr>span{flex:none;width:30px;height:30px;border-radius:50%;background:#fff4e5;color:#b45f00;font-weight:800;display:flex;align-items:center;justify-content:center}','#dbpTeam .howr b{display:block;font-size:16px}','#dbpTeam .howr small{display:block;color:#64748b;font-size:14px;margin-top:2px}','#dbpTeam .subpics{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}','#dbpTeam .subpics img,#dbpTeam .nb img{width:84px;height:84px;object-fit:cover;border-radius:10px;border:1px solid #e2e8f0;display:block}','#dbpTeam .subpics .ld{width:84px;height:84px;border-radius:10px;background:#f1f5f9}','#dbpTeam .rjnote{margin-top:10px}','#dbpTeam .notes{margin-top:14px;padding-top:14px;border-top:1px solid #e2e8f0}','#dbpTeam .notes .nh{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}','#dbpTeam .tag.new{background:#fee2e2;color:#b91c1c}','#dbpTeam .nb{background:#f1f5f9;border-radius:12px;padding:8px 10px;margin:6px 0;max-width:88%}','#dbpTeam .nb.me{background:#fff4e5;margin-left:auto}','#dbpTeam .nb small{display:block;font-size:12px;color:#64748b}','#dbpTeam .nb p{margin:2px 0 0;font-size:15px;white-space:pre-wrap}','#dbpTeam .notes textarea{margin:8px 0}','#dbpTeam .lnk{background:none;border:0;color:#b45f00;font-weight:600;padding:4px 0;text-decoration:underline;cursor:pointer;font-size:14px}','#dbpTeam .linkbox{margin-top:14px;padding-top:14px;border-top:1px solid #e2e8f0}','#dbpTeam .linkbox .url{font-size:13px;color:#334155;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:10px;padding:10px;margin:10px 0;word-break:break-all;user-select:all}','#dbpTeam .warnp{font-size:14px;color:#9a3412;background:#fff7ed;border:1px solid #fdba74;border-radius:10px;padding:10px;margin:10px 0}','#dbpTeam .notice{font-size:15px;font-weight:700;color:#9a3412;background:#fff7ed;border:1px solid #fdba74;border-radius:12px;padding:12px;margin-bottom:14px}','#dbpTeam .subbox{border:1px solid #fdba74;background:#fff7ed;border-radius:14px;padding:12px;margin-top:12px}','#dbpTeam .subbox .subh{display:flex;align-items:center;gap:8px;flex-wrap:wrap}','#dbpTeam .subbox .subh b{font-size:15px;color:#0f172a}','#dbpTeam .subbox small{display:block;font-size:13px;color:#475569;margin-top:4px}','#dbpTeam .subbox small.note{font-style:italic}','#dbpTeam .subw{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:8px 0;border-top:1px solid #fed7aa;margin-top:8px}','#dbpTeam .subw b{font-size:15px;color:#0f172a}','#dbpTeam .subw i{font-style:normal;font-weight:700;color:#0f172a;grid-row:1/3;grid-column:2;align-self:center}','#dbpTeam .subw span{font-size:13px;color:#475569}',
    '#dbpTeam .std{background:#f1f5f9;border:1px solid #cbd5e1;border-radius:16px;padding:14px;margin-top:16px}','#dbpTeam .std h3,#dbpTeam .today h3{margin:0;font-size:17px;font-weight:700;color:#0f172a}','#dbpTeam .std .hint{margin:4px 0 0}','#dbpTeam .today{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin:20px 0 8px}','#dbpTeam .today small{font-size:12px;color:#64748b;text-align:right;max-width:55%}','#dbpTeam .wk{display:flex;align-items:center;gap:12px;border:1px solid #e2e8f0;border-radius:14px;padding:12px;margin-top:8px;background:#fff}','#dbpTeam .wk .main{flex:1;min-width:0}','#dbpTeam .wk .main b{display:block;font-size:16px;color:#0f172a}','#dbpTeam .wk .main small{font-size:13px;font-weight:600;color:#15803d}','#dbpTeam .wk.off .main small{color:#64748b}','#dbpTeam .wk.exc .main small{color:#c2410c}','#dbpTeam .wk.off{background:#f8fafc}','#dbpTeam .wk.off .main b{color:#64748b}','#dbpTeam .ck{flex:none;width:34px;height:34px;border-radius:9px;border:2px solid #94a3b8;background:#fff;color:#fff;font-size:20px;font-weight:700;line-height:1;padding:0}','#dbpTeam .ck.on{background:#1976d2;border-color:#1976d2}','#dbpTeam .ck:disabled{background:#15803d;border-color:#15803d;opacity:.8}','#dbpTeam .wk .btn.sm{width:auto;flex:none}','#dbpTeam .excbox{border:1px dashed #fdba74;background:#fff7ed;border-radius:14px;padding:4px 12px 12px;margin-top:6px}',
    '#dbpTeam .trow{display:grid;grid-template-columns:1fr auto 1fr 72px;gap:8px;align-items:center}','#dbpTeam .trow i{font-style:normal;font-size:26px;font-weight:700;color:#475569}','#dbpTeam .ampm{min-height:60px;border-radius:12px;border:1px solid #cbd5e1;background:#f1f5f9;color:#0f172a;font-size:18px;font-weight:700}',
    '#dbpTeam .stepper{display:grid;grid-template-columns:54px 54px 1fr 54px 54px;gap:6px;align-items:stretch}',
    '#dbpTeam .stp{appearance:none;border:1px solid #cbd5e1;background:#f8fafc;color:#152238;border-radius:12px;min-height:54px;height:54px;margin:0;font:700 15px inherit;cursor:pointer;padding:0;touch-action:manipulation}',
    '#dbpTeam .stp:active{background:#dbeafe;border-color:#1677d2}',
    '#dbpTeam .tval{display:grid;place-items:center;border:1px solid #cbd5e1;border-radius:12px;background:#fff;font-size:20px;font-weight:700;letter-spacing:.01em;height:54px;margin:0}',
    '#dbpTeam .chips{display:flex;flex-wrap:wrap;gap:8px}',
    '#dbpTeam .chip{appearance:none;border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:999px;min-height:40px;padding:0 14px;font:600 14px inherit;cursor:pointer}',
    '#dbpTeam .chip.on{background:#1677d2;border-color:#1677d2;color:#fff}','#dbpTeam .chip.ghost{border-style:dashed;color:#1677d2}',
    '#dbpTeam .btn{appearance:none;border:0;border-radius:12px;min-height:48px;padding:0 16px;font:600 15px inherit;cursor:pointer;background:#1677d2;color:#fff;width:100%}',
    '#dbpTeam .btn.orange{background:#e07800}','#dbpTeam .btn.soft{background:#f1f5f9;color:#152238;border:1px solid #e2e8f0}',
    '#dbpTeam .btn.sm{min-height:38px;width:auto;font-size:13px;padding:0 12px;border-radius:10px}',
    '#dbpTeam .btn.danger{background:#fef2f2;color:#b42318;border:1px solid #fecaca}','#dbpTeam .btn:disabled{opacity:.5;cursor:not-allowed}',
    '#dbpTeam .preview{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}',
    '#dbpTeam .kpi{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px 6px;text-align:center}',
    '#dbpTeam .kpi span{display:block;font-size:11px;font-weight:600;color:#64748b;letter-spacing:.04em;text-transform:uppercase}',
    '#dbpTeam .kpi b{display:block;font-size:17px;font-weight:700;margin-top:3px}','#dbpTeam .kpi.pay b{color:#15803d}',
    '#dbpTeam .item{display:flex;align-items:center;gap:10px;padding:12px 0;border-top:1px solid #f1f5f9}',
    '#dbpTeam .item.first{border-top:0}',
    '#dbpTeam .item .main{flex:1;min-width:0}',
    '#dbpTeam .item .main b{display:block;font-size:15px;font-weight:600}',
    '#dbpTeam .item .main small{display:block;font-size:13px;color:#64748b;margin-top:2px}',
    '#dbpTeam .item .amt{text-align:right;white-space:nowrap}','#dbpTeam .item .amt b{display:block;font-size:15px;font-weight:700}',
    '#dbpTeam .item .amt small{display:block;font-size:12px;color:#15803d;font-weight:600}',
    '#dbpTeam .acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}',
    '#dbpTeam .ava{flex:0 0 38px;width:38px;height:38px;border-radius:50%;background:#eff6ff;color:#0f5fae;display:grid;place-items:center;font-weight:700;font-size:15px}',
    '#dbpTeam .ava.off{background:#f1f5f9;color:#94a3b8}',
    '#dbpTeam .tag{display:inline-block;font-size:11px;font-weight:600;border-radius:999px;padding:2px 8px;background:#f1f5f9;color:#64748b;margin-left:6px;vertical-align:middle}',
    '#dbpTeam .tag.lead{background:#fff7ed;color:#b45309}','#dbpTeam .tag.miss{background:#fef2f2;color:#b42318;margin-left:0}','#dbpTeam .tag.ok{background:#f0fdf4;color:#15803d;margin-left:0}',
    '#dbpTeam .empty{background:#f8fafc;border-radius:12px;padding:14px;text-align:center;color:#64748b;font-size:14px}',
    '#dbpTeam .week{display:flex;align-items:center;gap:8px;margin:0 0 12px}','#dbpTeam .week b{flex:1;text-align:center;font-size:15px;font-weight:600}',
    '#dbpTeam .week button{appearance:none;border:1px solid #e2e8f0;background:#fff;border-radius:12px;width:46px;height:46px;font-size:20px;color:#152238;cursor:pointer}',
    '#dbpTeam .detail{background:#f8fafc;border-radius:12px;padding:6px 12px;margin:0 0 8px;font-size:13px;color:#334155}',
    '#dbpTeam .detail div{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-top:1px solid #e2e8f0}','#dbpTeam .detail div:first-child{border-top:0}',
    '#dbpTeam .detail .abs{color:#b42318}',
    '#dbpTeam .crewhead{display:flex;align-items:flex-start;gap:10px;margin:0 0 4px}','#dbpTeam .crewhead h2{flex:1}',
    '#dbpTeam .crewhead .tot{text-align:right;white-space:nowrap;font-size:13px;color:#64748b}','#dbpTeam .crewhead .tot b{display:block;font-size:17px;color:#152238}',
    '#dbpTeam .sec{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#64748b;margin:20px 2px 8px}',
    '#dbpTeam .names{font-size:14px;color:#334155;margin:4px 0 0;line-height:1.5}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------- shared pieces ---------- */
  function personForm(){
    var p=S.person,h='',other=p.crewId!==MINE;
    h+='<div class="card"><h2>'+(p.id?T('Edit person','Editar pessoa','Editar persona'):T('New person','Nova pessoa','Nueva persona'))+' · '+esc(crewName(p.crewId))+'</h2>';
    h+='<label>'+T('Name','Nome','Nombre')+'</label><input type="text" data-p="name" value="'+esc(p.name)+'" placeholder="'+T('Full name','Nome completo','Nombre completo')+'">';
    h+='<label>'+T('Phone (optional)','Telefone (opcional)','Teléfono (opcional)')+'</label><input type="tel" data-p="phone" value="'+esc(p.phone)+'" placeholder="(000) 000-0000">';
    h+='<div class="row2"><div><label>'+T('Paid','Pagamento','Pago')+'</label><select data-p="payType"><option value="hourly"'+(p.payType!=='daily'?' selected':'')+'>'+T('Per hour','Por hora','Por hora')+'</option><option value="daily"'+(p.payType==='daily'?' selected':'')+'>'+T('Per day','Por dia','Por día')+'</option></select></div><div><label>'+T('Rate ($)','Valor ($)','Tarifa ($)')+'</label><input type="number" inputmode="decimal" min="0" step="0.5" data-p="rate" value="'+esc(p.rate)+'" placeholder="0"></div></div>';
    if(other)h+='<label class="check"><input type="checkbox" data-p="isLeader"'+(p.isLeader?' checked':'')+'> '+T('This person is the crew leader','Esta pessoa é o líder da equipe','Esta persona es el líder del equipo')+'</label>';
    h+='<div style="height:14px"></div><button class="btn orange" data-a="saveP">'+T('Save person','Salvar pessoa','Guardar persona')+'</button><div style="height:8px"></div><button class="btn soft" data-a="cancelP">'+T('Cancel','Cancelar','Cancelar')+'</button></div>';
    return h;
  }
  function personRow(p,es,first){
    var mine=es.filter(function(e){return String(e.helperId)===String(p.id)}),hh=mine.reduce(function(n,e){return n+hoursOf(e)},0),off=p.status==='inactive',c=S.confirm==='p:'+p.id;
    return '<div class="item'+(first?' first':'')+'"><div class="ava'+(off?' off':'')+'">'+esc(String(p.name||'?').trim().charAt(0).toUpperCase())+'</div><div class="main"><b>'+esc(p.name)+(p.isLeader?'<span class="tag lead">'+T('leader','líder','líder')+'</span>':'')+(off?'<span class="tag">'+T('inactive','inativo','inactivo')+'</span>':'')+'</b><small>'+money(p.rate)+(p.payType==='daily'?T('/day','/dia','/día'):T('/hour','/hora','/hora'))+' · '+T('this week','esta semana','esta semana')+' '+fh(hh)+'</small>'+
      '<div class="acts"><button class="btn soft sm" data-a="editP" data-id="'+esc(p.id)+'">'+T('Edit','Editar','Editar')+'</button><button class="btn soft sm" data-a="togP" data-id="'+esc(p.id)+'">'+(off?T('Activate','Ativar','Activar'):T('Deactivate','Desativar','Desactivar'))+'</button>'+(c?'<button class="btn danger sm" data-a="delP2" data-id="'+esc(p.id)+'">'+T('Confirm delete','Confirmar exclusão','Confirmar')+'</button>':'<button class="btn soft sm" data-a="delP" data-id="'+esc(p.id)+'">'+T('Delete','Excluir','Eliminar')+'</button>')+'</div></div></div>';
  }
  function entryRow(e,p,first){
    var c=S.confirm==='e:'+e.id;
    return '<div class="item'+(first?' first':'')+'"><div class="main"><b>'+esc(p?p.name:T('Removed person','Pessoa removida','Persona eliminada'))+(e.source==='crew-link'?'<span class="tag lead">'+T('sent by leader','enviado pelo líder','enviado por el líder')+'</span>':'')+'</b><small>'+esc(e.project||T('No job','Sem obra','Sin obra'))+'</small><small>'+esc(ft(e.clockIn)+' – '+ft(e.clockOut)+(Number(e.lunch)?' · '+T('lunch','almoço','almuerzo')+' '+Number(e.lunch)+' min':''))+'</small>'+
      '<div class="acts"><button class="btn soft sm" data-a="editE" data-id="'+esc(e.id)+'">'+T('Edit','Editar','Editar')+'</button>'+(c?'<button class="btn danger sm" data-a="delE2" data-id="'+esc(e.id)+'">'+T('Confirm delete','Confirmar exclusão','Confirmar')+'</button>':'<button class="btn soft sm" data-a="delE" data-id="'+esc(e.id)+'">'+T('Delete','Excluir','Eliminar')+'</button>')+'</div></div>'+
      '<div class="amt"><b>'+fh(hoursOf(e))+'</b><small>'+money(payOf(e,p))+'</small></div></div>';
  }
  function t24(h,m,a){h=Math.max(0,Math.min(23,parseInt(h,10)||0));m=Math.max(0,Math.min(59,parseInt(m,10)||0));if(h<=12){if(a==='PM'&&h<12)h+=12;if(a==='AM'&&h===12)h=0}return h*60+m}
  function p2(n){return String(n).padStart(2,'0')}
  function hm(x){return p2(Math.floor(x/60))+':'+p2(x%60)}
  function flunch(){return Math.max(0,Math.min(600,parseInt(S.form.lunch,10)||0))}
  function timesOf(f){return {cin:hm(t24(f.ih,f.im,f.ia)),cout:hm(t24(f.oh,f.om,f.oa)),lunch:Math.max(0,Math.min(600,parseInt(f.lunch,10)||0))}}
  function times(){return timesOf(S.form)}
  function minsOf(f){var t=timesOf(f);return mins(t.cin,t.cout,t.lunch)}
  function pform(id){return S.exc[id]||S.form}
  function loggedMap(cid){var m={},pids={};crewPeople(cid,helpers()).forEach(function(p){pids[p.id]=1});entries().forEach(function(e){if(e.date===S.date&&pids[e.helperId])m[e.helperId]=e});return m}
  function working(cid){var lg=loggedMap(cid);return activeIn(cid).filter(function(p){return !S.out[p.id]&&!lg[p.id]})}
  function totals(cid){var hs=working(cid),mn=0,pay=0;hs.forEach(function(p){var t=timesOf(pform(p.id));mn+=mins(t.cin,t.cout,t.lunch);pay+=payOf({clockIn:t.cin,clockOut:t.cout,lunch:t.lunch},p)});return {n:hs.length,h:mn/60,pay:pay}}
  function tfield(F,lbl,kh,km,ka,pid){var d=pid?function(k){return 'data-x="'+esc(pid)+'|'+k+'"'}:function(k){return 'data-f="'+k+'"'};
    return '<label>'+lbl+'</label><div class="trow"><input type="number" inputmode="numeric" pattern="[0-9]*" min="0" max="23" '+d(kh)+' value="'+esc(F[kh])+'" class="big" placeholder="'+T('hour','hora','hora')+'"><i>:</i><input type="number" inputmode="numeric" pattern="[0-9]*" min="0" max="59" '+d(km)+' value="'+esc(F[km])+'" class="big" placeholder="min"><button type="button" class="ampm" data-a="'+(pid?'xampm':'ampm')+'"'+(pid?' data-id="'+esc(pid)+'"':'')+' data-v="'+ka+'">'+esc(F[ka])+'</button></div>'}
  function tblock(F,pid){return tfield(F,T('Clock in','Entrada','Entrada'),'ih','im','ia',pid)+'<label>'+T('Lunch (minutes)','Almoço (minutos)','Almuerzo (minutos)')+'</label><input type="number" inputmode="numeric" pattern="[0-9]*" min="0" max="600" '+(pid?'data-x="'+esc(pid)+'|lunch"':'data-f="lunch"')+' value="'+esc(F.lunch)+'" class="big">'+tfield(F,T('Clock out','Saída','Salida'),'oh','om','oa',pid)}
  function fmins(){var t=times();return mins(t.cin,t.cout,t.lunch)}
  function t12(v){var a=String(v||'').split(':').map(Number);if(a.length<2||isNaN(a[0]))return null;var h=a[0],m=a[1]||0;return {h:String(h%12||12),m:p2(m),a:h>=12?'PM':'AM'}}
  function ft(v){var t=t12(v);return t?t.h+':'+t.m+' '+t.a:''}
  function ftime(v){var p=String(v||'').split(':').map(Number);if(p.length<2||isNaN(p[0]))return '--:--';if(lang()!=='en')return String(p[0]).padStart(2,'0')+':'+String(p[1]).padStart(2,'0');var h=p[0]%12||12;return h+':'+String(p[1]).padStart(2,'0')+' '+(p[0]<12?'AM':'PM')}
  function stepper(key,label,val){
    function b(d,txt){return '<button type="button" class="stp" data-a="step" data-k="'+key+'" data-v="'+d+'" aria-label="'+esc(label+' '+txt)+'">'+txt+'</button>'}
    return '<label>'+esc(label)+'</label><div class="stepper">'+b(-60,'−1h')+b(-15,'−15')+'<div class="tval">'+esc(ftime(val))+'</div>'+b(15,'+15')+b(60,'+1h')+'</div>'}
  /* time log for one crew (cid) */
  function logCard(cid){
    var hs=activeIn(cid),all=helpers(),f=S.form,h='';
    var lg=loggedMap(cid),tot=totals(cid),ep=S.editId?byId(all,(byId(entries(),S.editId)||{}).helperId):null;
    h+='<div class="card"><h2>'+(S.editId?T('Edit entry','Editar lançamento','Editar registro')+(ep?' · '+esc(ep.name):''):T('Log hours','Marcar horas','Registrar horas'))+(cid!==MINE&&!S.editId?' · '+esc(crewName(cid)):'')+'</h2>';
    if(!hs.length){h+='<p class="hint">'+T('Add the first person to start logging hours.','Adicione a primeira pessoa para começar a marcar as horas.','Agrega a la primera persona para empezar a registrar horas.')+'</p><button class="btn" data-a="newP" data-v="'+esc(cid)+'">+ '+T('Add person','Adicionar pessoa','Agregar persona')+'</button>'+(cid!==MINE?'<div style="height:8px"></div><button class="btn soft" data-a="closeLog">'+T('Back','Voltar','Volver')+'</button>':'')+'</div>';return h}
    h+='<div class="row2"><div><label>'+T('Date','Data','Fecha')+'</label><input type="date" data-f="date" value="'+esc(S.date)+'"></div><div><label>'+T('Job','Obra','Obra')+'</label><input type="text" list="dbpTeamJobs" data-f="project" placeholder="'+T('Job name','Nome da obra','Nombre de la obra')+'" value="'+esc(f.project)+'"><datalist id="dbpTeamJobs">'+jobs().map(function(j){return '<option value="'+esc(j)+'">'}).join('')+'</datalist></div></div>';
    h+='<label>'+T('Note (optional)','Observação (opcional)','Nota (opcional)')+'</label><input type="text" data-f="notes" value="'+esc(f.notes||'')+'">';
    if(S.editId){h+=tblock(f,null)}
    else{
      h+='<div class="std"><h3>'+T('Crew standard time','Horário padrão da equipe','Horario estándar del equipo')+'</h3><p class="hint">'+T('Fill it in once. The same time applies to everyone who worked.','Preencha uma vez. O mesmo horário vale para todos que trabalharam.','Complétalo una vez. El mismo horario vale para todos los que trabajaron.')+'</p>'+tblock(f,null)+'</div>';
      h+='<div class="today"><h3>'+T("Today's crew",'Equipe de hoje','Equipo de hoy')+'</h3><small>'+T('Uncheck who was absent or set an exception','Desmarque quem faltou ou ajuste uma exceção','Desmarca quien faltó o ajusta una excepción')+'</small></div>';
      hs.forEach(function(p){var done=lg[p.id],on=!done&&!S.out[p.id],ex=S.exc[p.id],st,cls;
        if(done){st=T('Already logged','Já marcado','Ya registrado')+' — '+fh(hoursOf(done));cls='done'}
        else if(!on){st=T('Absent','Faltou','Faltó');cls='off'}
        else if(ex){st=T('Worked — exception','Trabalhou — exceção','Trabajó — excepción');cls='exc'}
        else{st=T('Worked — standard time','Trabalhou — horário padrão','Trabajó — horario estándar');cls='ok'}
        h+='<div class="wk '+cls+'"><button type="button" class="ck'+(on||done?' on':'')+'" data-a="tog" data-id="'+esc(p.id)+'"'+(done?' disabled':'')+' aria-label="'+esc(p.name)+'">'+(on||done?'✓':'')+'</button><div class="main"><b>'+esc(p.name)+'</b><small>'+esc(st)+'</small></div>'+(on?'<button type="button" class="btn soft sm" data-a="exc" data-id="'+esc(p.id)+'">'+T('Exception','Exceção','Excepción')+'</button>':'')+'</div>';
        if(on&&ex&&S.excOpen===p.id)h+='<div class="excbox">'+tblock(ex,p.id)+'<div style="height:10px"></div><button type="button" class="btn soft" data-a="excOff" data-id="'+esc(p.id)+'">'+T('Back to standard time','Voltar ao horário padrão','Volver al horario estándar')+'</button></div>';
      });
    }
    if(!S.editId)h+='<div class="preview" data-prev="1"><div class="kpi"><span>'+T('People','Pessoas','Personas')+'</span><b>'+tot.n+'</b></div><div class="kpi"><span>'+T('Total hours','Total de horas','Total de horas')+'</span><b>'+fh(tot.h)+'</b></div><div class="kpi pay"><span>'+T('Pay','A pagar','A pagar')+'</span><b>'+money(tot.pay)+'</b></div></div>';
    else h+='<div style="height:14px"></div>';

    h+='<button class="btn orange" data-a="saveDay" data-v="'+esc(cid)+'">'+(S.editId?T('Save changes','Salvar alterações','Guardar cambios'):T('Save hours','Salvar horas','Guardar horas'))+'</button>';
    if(S.editId)h+='<div style="height:8px"></div><button class="btn soft" data-a="cancelEdit">'+T('Cancel','Cancelar','Cancelar')+'</button>';
    else if(cid!==MINE)h+='<div style="height:8px"></div><button class="btn soft" data-a="closeLog">'+T('Done','Concluir','Listo')+'</button>';
    h+='</div>';
    var pids={};crewPeople(cid,all).forEach(function(p){pids[p.id]=1});
    var day=entries().filter(function(e){return e.date===S.date&&pids[e.helperId]}).sort(function(a,b){return String(a.clockIn).localeCompare(String(b.clockIn))});
    h+='<div class="card"><h2>'+esc(fdate(S.date,true))+'</h2><p class="hint">'+(day.length?day.length+' '+T('entries','lançamentos','registros')+' · '+fh(day.reduce(function(n,e){return n+hoursOf(e)},0))+' · '+money(day.reduce(function(n,e){return n+payOf(e,byId(all,e.helperId))},0)):T('Nothing logged on this date yet.','Nada marcado nesta data ainda.','Nada registrado en esta fecha todavía.'))+'</p>';
    day.forEach(function(e,i){h+=entryRow(e,byId(all,e.helperId),i===0)});
    h+='</div>';
    return h;
  }

  /* ---------- tab: my crew ---------- */
  function vMine(){
    if(S.person)return personForm();
    var all=helpers(),ps=crewPeople(MINE,all).sort(function(a,b){return (a.status==='inactive')-(b.status==='inactive')||String(a.name).localeCompare(String(b.name))});
    var w=weekRange(0),es=entries().filter(function(e){return e.date>=w[0]&&e.date<=w[1]});
    var h='<p class="intro">'+T('The crew that works with you. You log their hours here.','A equipe que trabalha com você. Você marca as horas aqui.','El equipo que trabaja contigo. Tú registras las horas aquí.')+'</p>';
    try{
      var actv=ps.filter(function(p){return p.status!=='inactive'}),allE=entries(),mineIds={};ps.forEach(function(p){mineIds[p.id]=1});
      if(actv.length&&allE.some(function(e){return mineIds[e.helperId]})){
        var td=ymd(new Date()),miss=[],d0=parse(w[0]);
        for(var di=0;di<5;di++){var dd=new Date(d0);dd.setDate(d0.getDate()+di);var ds=ymd(dd);if(ds>=td)break;if(!es.some(function(e){return e.date===ds&&mineIds[e.helperId]}))miss.push(ds)}
        if(miss.length)h+='<div class="card" style="border-color:#f3d9b1;background:#fff9f0"><h2 style="font-size:15px">'+T('Days of this week with no hours','Dias desta semana sem horas marcadas','Días de esta semana sin horas')+'</h2><p class="hint">'+T('Tap a day to log it now. If nobody worked, ignore it.','Toque no dia para marcar agora. Se ninguém trabalhou, ignore.','Toca un día para registrarlo ahora. Si nadie trabajó, ignóralo.')+'</p><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">'+miss.map(function(m){return '<button class="btn sm soft" data-a="goDay" data-v="'+m+'">'+esc(fshort(m))+'</button>'}).join('')+'</div></div>';
      }
    }catch(_){}
    h+=logCard(MINE);
    if(ps.length){ /* with nobody yet, the card above already asks for the first person: no second identical button */
    h+='<div class="card"><h2>'+T('People in my crew','Pessoas da minha equipe','Personas de mi equipo')+' ('+ps.length+')</h2><div style="height:6px"></div>';
    ps.forEach(function(p,i){h+=personRow(p,es,i===0)});
    h+='<div style="height:12px"></div><button class="btn soft" data-a="newP" data-v="'+MINE+'">+ '+T('Add person','Adicionar pessoa','Agregar persona')+'</button></div>';
    }
    return h;
  }
  /* ---------- tab: other crews ---------- */
  /* ---------- leader link + inbox (DB Pro Crew app) ---------- */
  var IMPK='dbproTeamV2Imported';
  function sbc(){return window.DBP_SUPABASE_CLIENT||null}
  function crewBase(){var PUB='https://ricardollukas-boop.github.io/lukasdecks-pro/crew/';try{var h=location.hostname,pr=location.protocol;
    /* inside the phone app (Capacitor) or on this computer the address is not public: use the public DB Crew */
    if(pr!=='https:'||!h||/^(localhost|127\.|10\.|192\.168\.)/.test(h))return /^(localhost|127\.)/.test(h)&&pr==='http:'&&/8765$/.test(location.port)?location.origin+location.pathname.replace(/[^\/]*$/,'')+'crew/':PUB;
    return location.origin+location.pathname.replace(/[^\/]*$/,'')+'crew/'}catch(_){}return PUB}
  function crewUrl(tok){var b=crewBase();return b+(b.indexOf('?')<0?'?':'&')+'crew_invite='+encodeURIComponent(tok)}
  function sigOf(cid){return activeIn(cid).map(function(p){return p.id+'|'+p.name}).sort().join('~')}
  function rpc(name,args){var c=sbc();if(!c)return Promise.reject(new Error('offline'));return c.rpc(name,args||{}).then(function(r){if(r&&r.error)throw r.error;return r?r.data:null})}
  function rpcErr(e){var m=String(e&&(e.message||e)||'');if(/auth|jwt|session|required/i.test(m))return T('Sign in to your account to use the leader link.','Entre na sua conta para usar o link do líder.','Inicia sesión en tu cuenta para usar el enlace del líder.');return T('Could not reach the server. Check the internet and try again.','Não foi possível falar com o servidor. Verifique a internet e tente de novo.','No se pudo conectar con el servidor. Revisa internet e inténtalo de nuevo.')}
  function setLink(cid,link){var cs=crews(),c=byId(cs,cid);if(!c)return;if(link)c.link=link;else delete c.link;save(CK,cs)}
  function createLink(cid){
    var c=byId(crews(),cid),ps=activeIn(cid);if(!c||S.busy)return;
    if(!ps.length)return toast(T('Add the crew people first.','Adicione as pessoas da equipe primeiro.','Agrega primero a las personas del equipo.'),'warn');
    var lead=ps.filter(function(p){return p.isLeader})[0],tok=uid().replace(/-/g,'');
    S.busy=true;render();
    rpc('dbpro_create_crew_team',{p_name:c.name,p_leader_name:lead?lead.name:'',p_leader_phone:lead?(lead.phone||''):'',p_invite_token:tok,p_members:ps.map(function(p){return {helper_id:String(p.id),helper_name:p.name}})})
      .then(function(id){setLink(cid,{teamId:id,token:tok,sig:sigOf(cid)});S.linkOpen=cid;toast(T('Leader link created','Link do líder criado','Enlace del líder creado'));syncOne(cid,true)})
      .catch(function(e){toast(rpcErr(e),'warn')}).then(function(){S.busy=false;render()});
  }
  function syncKey(c){return sigOf(c.id)+'#'+c.name+'#'+jobsFor(c).join('|')}
  function jobsFor(c){var l=[];if(c.job)l.push(String(c.job));jobs().forEach(function(j){if(l.indexOf(j)<0)l.push(j)});return l.slice(0,30)}
  function syncOne(cid,force){
    var c=byId(crews(),cid);if(!c||!c.link||!c.link.teamId||S.syncing[cid])return Promise.resolve();
    var key=syncKey(c);if(!force&&c.link.sync===key)return Promise.resolve();
    S.syncing[cid]=1;
    return rpc('dbpro_crew_sync_v2',{p_team_id:c.link.teamId,p_name:c.name,p_members:activeIn(cid).map(function(p){return {helper_id:String(p.id),helper_name:p.name}}),p_jobs:jobsFor(c),p_company:null})
      .then(function(){var cs=crews(),cc=byId(cs,cid);if(cc&&cc.link){cc.link.sync=key;cc.link.sig=sigOf(cid);save(CK,cs)}delete S.syncFail[cid]})
      .catch(function(){S.syncFail[cid]=1}).then(function(){delete S.syncing[cid]});
  }
  function syncAll(){if(!sbc())return;crews().forEach(function(c){if(c.link)syncOne(c.id)})}
  function revokeLink(cid,then){
    var c=byId(crews(),cid);if(!c||!c.link||S.busy)return;S.busy=true;render();
    rpc('dbpro_revoke_crew_team',{p_team_id:c.link.teamId}).then(function(){setLink(cid,null);S.busy=false;if(then)then();else{toast(T('Link turned off','Link desativado','Enlace desactivado'));render()}})
      .catch(function(e){S.busy=false;toast(rpcErr(e),'warn');render()});
  }
  function copyLink(cid){var c=byId(crews(),cid);if(!c||!c.link)return;var u=crewUrl(c.link.token),ok=function(){toast(T('Link copied','Link copiado','Enlace copiado'))};
    try{if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(u).then(ok,function(){fallbackCopy(u,ok)})}catch(_){}fallbackCopy(u,ok)}
  function fallbackCopy(u,ok){try{var t=document.createElement('textarea');t.value=u;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();ok()}catch(_){}}
  function shareLink(cid){var c=byId(crews(),cid);if(!c||!c.link)return;var u=crewUrl(c.link.token),txt=T('Open this link to log the crew hours in DB Crew:','Abra este link para marcar as horas da equipe no DB Crew:','Abre este enlace para registrar las horas del equipo en DB Crew:');
    if(navigator.share){navigator.share({title:c.name,text:txt,url:u}).catch(function(){})}else copyLink(cid)}
  function importedSet(){var m={};load(IMPK).forEach(function(x){m[String(x)]=1});entries().forEach(function(e){if(e.cloudSubmissionId)m[String(e.cloudSubmissionId)]=1});return m}
  function pendingRows(){var imp=importedSet();return (S.inbox.rows||[]).filter(function(r){return r&&r.id&&!r.imported_at&&String(r.review_status||'pending')==='pending'&&!imp[String(r.id)]})}
  function rowCrew(r){var all=helpers(),cnt={},best=null;(r.workers||[]).forEach(function(w){var p=byId(all,w.helper_id);if(p&&p.crewId&&p.crewId!==MINE){cnt[p.crewId]=(cnt[p.crewId]||0)+1;if(!best||cnt[p.crewId]>cnt[best])best=p.crewId}});
    if(!best){var c=crews().filter(function(x){return String(x.name||'').trim().toLowerCase()===String(r.team_name||'').trim().toLowerCase()})[0];if(c)best=c.id}return best}
  function loadInbox(force){
    if(S.inbox.loading||!sbc())return;if(!force&&Date.now()-S.inbox.at<60000)return;
    S.inbox.loading=true;S.inbox.at=Date.now();
    rpc('dbpro_crew_inbox_v2').then(function(d){if(typeof d==='string'){try{d=JSON.parse(d)}catch(_){d=null}}if(!d||!Array.isArray(d.submissions))throw new Error('v2');S.inbox.rows=d.submissions;S.inbox.notes=Array.isArray(d.notes)?d.notes:[];S.inbox.v2=true;S.inbox.auth=true;syncAll()})
      .catch(function(e){if(/auth|jwt|session|required/i.test(String(e&&e.message||'')))throw e;return rpc('dbpro_list_crew_messages_v416').then(function(d){if(typeof d==='string'){try{d=JSON.parse(d)}catch(_){d=[]}}S.inbox.rows=Array.isArray(d)?d:[];S.inbox.auth=true})})
      .catch(function(e){if(/auth|jwt|session|required/i.test(String(e&&e.message||'')))S.inbox.auth=false})
      .then(function(){S.inbox.loading=false;if(S.tab==='others'&&!S.person&&!S.crewForm&&!S.logCrew)render()});
  }
  function markImported(id){var l=load(IMPK);if(l.indexOf(String(id))<0){l.push(String(id));save(IMPK,l.slice(-500))}}
  function approveSub(id){
    var r=(S.inbox.rows||[]).filter(function(x){return String(x.id)===String(id)})[0];if(!r||S.busy)return;
    var all=helpers(),cid=rowCrew(r),es=entries(),n=0,miss=0;
    if(!es.some(function(e){return String(e.cloudSubmissionId)===String(id)})){
      (r.workers||[]).forEach(function(w){var p=byId(all,w.helper_id)||(cid?crewPeople(cid,all).filter(function(x){return String(x.name).trim().toLowerCase()===String(w.helper_name||'').trim().toLowerCase()})[0]:null);
        if(w.absent)return;if(!p||!w.clock_in||!w.clock_out){miss++;return}
        es.push({id:uid(),helperId:p.id,date:String(r.work_date).slice(0,10),project:r.project||'',clockIn:String(w.clock_in).slice(0,5),clockOut:String(w.clock_out).slice(0,5),lunch:Number(w.lunch_minutes)||0,notes:[r.notes,w.notes].filter(Boolean).join(' — '),source:'crew-link',cloudSubmissionId:String(id)});n++});
      if(n)save(EK,es)}
    markImported(id);S.busy=true;
    toast(n?T('Approved: hours saved for '+n+' people','Aprovado: horas salvas para '+n+' pessoa(s)','Aprobado: horas guardadas para '+n+' persona(s)')+(miss?' · '+miss+' '+T('not found','não encontrada(s)','no encontrada(s)'):''):T('Nobody in this submission is in your crews.','Ninguém deste envio está nas suas equipes.','Nadie de este envío está en tus equipos.'),n?undefined:'warn');
    legacy();render();
    rpc('dbpro_review_crew_submission_v322',{p_submission_id:id,p_status:'approved',p_note:''}).then(function(){return rpc('dbpro_mark_crew_submission_imported',{p_submission_id:id})}).catch(function(){}).then(function(){S.busy=false;loadInbox(true)});
  }
  function rejectSub(id){if(S.busy)return;S.busy=true;render();
    rpc('dbpro_review_crew_submission_v322',{p_submission_id:id,p_status:'rejected',p_note:String(S.rejNote[id]||'').trim()}).then(function(){markImported(id);toast(T('Submission rejected','Envio recusado','Envío rechazado'))}).catch(function(e){toast(rpcErr(e),'warn')}).then(function(){S.busy=false;S.confirm=null;render();loadInbox(true)})}
  function subBox(r){
    var all=helpers(),tot=0,cf=S.confirm==='s:'+r.id;
    var nAbs=0,rows=(r.workers||[]).map(function(w){if(w.absent){nAbs++;return '<div class="subw abs"><b>'+esc(w.helper_name||'')+'</b><span>'+T('Absent','Faltou','Faltó')+'</span><i></i></div>'}var mn=mins(w.clock_in,w.clock_out,w.lunch_minutes);tot+=mn;return '<div class="subw"><b>'+esc(w.helper_name||'')+'</b><span>'+esc(ft(w.clock_in)+' – '+ft(w.clock_out)+(Number(w.lunch_minutes)?' · '+T('lunch','almoço','almuerzo')+' '+Number(w.lunch_minutes)+' min':''))+'</span><i>'+fh(mn/60)+'</i></div>'}).join('');
    var phs=Array.isArray(r.photos)?r.photos:[],pics='';
    if(phs.length){if(S.picsOpen[r.id])pics='<div class="subpics">'+phs.map(function(pid){return S.pics[pid]?'<a href="'+S.pics[pid]+'" target="_blank" rel="noopener"><img src="'+S.pics[pid]+'" alt=""></a>':'<span class="ld"></span>'}).join('')+'</div>';else pics='<button class="btn soft sm" data-a="subPics" data-id="'+esc(r.id)+'">'+T('See photos','Ver fotos','Ver fotos')+' ('+phs.length+')</button>'}
    return '<div class="subbox"><div class="subh"><span class="tag lead">'+T('sent by leader','enviado pelo líder','enviado por el líder')+'</span><b>'+esc(fdate(String(r.work_date).slice(0,10),true))+'</b></div><small>'+esc(r.project||T('No job','Sem obra','Sin obra'))+' · '+(function(n){return n+' '+(n===1?T('person','pessoa','persona'):T('people','pessoas','personas'))})((r.workers||[]).length-nAbs)+(nAbs?' · '+nAbs+' '+T('absent','falta(s)','falta(s)'):'')+' · '+fh(tot/60)+'</small>'+(r.updated_at?'<small class="note">'+T('Corrected by the leader','Corrigido pelo líder','Corregido por el líder')+'</small>':'')+(r.notes?'<small class="note">'+esc(r.notes)+'</small>':'')+rows+pics+(cf?'<textarea class="rjnote" data-rj="'+esc(r.id)+'" rows="2" maxlength="400" placeholder="'+T('Reason (the leader sees it)','Motivo (o líder vê)','Motivo (el líder lo ve)')+'">'+esc(S.rejNote[r.id]||'')+'</textarea>':'')+
      '<div class="row2" style="margin-top:10px"><button class="btn orange" data-a="subOk" data-id="'+esc(r.id)+'"'+(S.busy?' disabled':'')+'>'+T('Approve','Aprovar','Aprobar')+'</button>'+(cf?'<button class="btn danger" data-a="subNo2" data-id="'+esc(r.id)+'">'+T('Confirm reject','Confirmar recusa','Confirmar rechazo')+'</button>':'<button class="btn soft" data-a="subNo" data-id="'+esc(r.id)+'">'+T('Reject','Recusar','Rechazar')+'</button>')+'</div></div>';
  }
  function notesOf(c){if(!c.link||!c.link.teamId)return [];return (S.inbox.notes||[]).filter(function(n){return String(n.team_id)===String(c.link.teamId)})}
  function noteBlock(c){
    if(!c.link||!S.inbox.v2)return '';
    var ns=notesOf(c),unread=ns.filter(function(n){return n.from==='leader'&&!n.seen_at}).length,all=S.notesAll[c.id],show=all?ns:ns.slice(-3),h='<div class="notes"><div class="nh"><b>'+T('Messages with the leader','Recados com o líder','Mensajes con el líder')+'</b>'+(unread?'<span class="tag new">'+unread+' '+T('new','novo(s)','nuevo(s)')+'</span>':'')+'</div>';
    if(!ns.length)h+='<p class="hint" style="margin:6px 0">'+T('No messages yet. The leader can send messages and photos from DB Crew.','Nenhum recado ainda. O líder pode mandar recados e fotos pelo DB Crew.','Aún no hay mensajes. El líder puede enviar mensajes y fotos desde DB Crew.')+'</p>';
    if(ns.length>show.length)h+='<button class="lnk" data-a="noteMore" data-id="'+esc(c.id)+'">'+T('See all','Ver todos','Ver todos')+' ('+ns.length+')</button>';
    show.forEach(function(n){var me=n.from==='owner';h+='<div class="nb '+(me?'me':'')+'"><small>'+(me?T('You','Você','Tú'):T('Leader','Líder','Líder'))+' · '+esc(fstamp(n.created_at))+'</small>'+(n.body?'<p>'+esc(n.body)+'</p>':'')+(n.has_photo?(S.pics[n.id]?'<a href="'+S.pics[n.id]+'" target="_blank" rel="noopener"><img src="'+S.pics[n.id]+'" alt=""></a>':'<button class="lnk" data-a="notePic" data-id="'+esc(n.id)+'">'+T('See photo','Ver foto','Ver foto')+'</button>'):'')+'</div>'});
    h+='<textarea data-rp="'+esc(c.id)+'" rows="2" maxlength="1000" placeholder="'+T('Message to the leader','Recado para o líder','Mensaje para el líder')+'">'+esc(S.reply[c.id]||'')+'</textarea><button class="btn soft" data-a="noteSend" data-id="'+esc(c.id)+'"'+(S.busy?' disabled':'')+'>'+T('Send message','Enviar recado','Enviar mensaje')+'</button></div>';
    return h}
  function fstamp(iso){try{var d=new Date(iso);return d.toLocaleDateString(loc(),{month:'short',day:'numeric'})+' '+d.toLocaleTimeString(loc(),{hour:'numeric',minute:'2-digit'})}catch(_){return ''}}
  function loadPic(pid){if(S.pics[pid])return Promise.resolve();return rpc('dbpro_crew_owner_photo_v2',{p_id:pid}).then(function(d){if(d)S.pics[pid]=d})}
  function sendNote(cid){var c=byId(crews(),cid),body=String(S.reply[cid]||'').trim();if(!c||!c.link||!body||S.busy)return;S.busy=true;render();
    rpc('dbpro_crew_owner_note_v2',{p_team_id:c.link.teamId,p_body:body}).then(function(){S.reply[cid]='';toast(T('Message sent to the leader','Recado enviado ao líder','Mensaje enviado al líder'))}).catch(function(e){toast(rpcErr(e),'warn')}).then(function(){S.busy=false;S.inbox.loading=false;loadInbox(true);render()})}
  function linkBlock(c){
    var h='<div class="linkbox">',open=S.linkOpen===c.id;
    if(!c.link){h+='<button class="btn soft" data-a="mkLink" data-id="'+esc(c.id)+'"'+(S.busy?' disabled':'')+'>'+T('Create leader link','Criar link do líder','Crear enlace del líder')+'</button><p class="hint" style="margin:8px 0 0">'+T('The leader opens the link in DB Crew, logs the crew day (with absences and photos) and sends it for you to approve. If you change the people or the jobs, the link stays the same.','O líder abre o link no DB Crew, marca o dia da equipe (com faltas e fotos) e envia para você aprovar. Se mudar as pessoas ou as obras, o link continua o mesmo.','El líder abre el enlace en DB Crew, registra el día del equipo (con faltas y fotos) y lo envía para que lo apruebes. Si cambias las personas o las obras, el enlace sigue igual.')+'</p>'}
    else{var changed=c.link.sig!==sigOf(c.id)&&!!S.syncFail[c.id],cf=S.confirm==='l:'+c.id;
      h+='<button class="btn soft" data-a="tgLink" data-id="'+esc(c.id)+'">'+T('Leader link','Link do líder','Enlace del líder')+' · '+T('active','ativo','activo')+' '+(open?'▴':'▾')+'</button>';
      if(changed)h+='<p class="warnp">'+T('The crew people changed. Create a new link and send it to the leader again.','As pessoas da equipe mudaram. Gere um novo link e envie de novo ao líder.','Las personas del equipo cambiaron. Genera un nuevo enlace y envíalo otra vez al líder.')+'</p><button class="btn" data-a="reLink" data-id="'+esc(c.id)+'"'+(S.busy?' disabled':'')+'>'+T('Create new link','Gerar novo link','Generar nuevo enlace')+'</button>';
      if(open)h+='<div class="url">'+esc(crewUrl(c.link.token))+'</div><div class="row2"><button class="btn" data-a="cpLink" data-id="'+esc(c.id)+'">'+T('Copy','Copiar','Copiar')+'</button><button class="btn orange" data-a="shLink" data-id="'+esc(c.id)+'">'+T('Share','Compartilhar','Compartir')+'</button></div><div style="height:8px"></div>'+(cf?'<button class="btn danger" data-a="offLink2" data-id="'+esc(c.id)+'">'+T('Confirm: turn off this link','Confirmar: desativar este link','Confirmar: desactivar este enlace')+'</button>':'<button class="btn soft" data-a="offLink" data-id="'+esc(c.id)+'">'+T('Turn off link','Desativar link','Desactivar enlace')+'</button>')}
    return h+'</div>';
  }
  function vOthers(){
    if(S.person)return personForm();
    var h='';
    if(S.crewForm){var c=S.crewForm;
      return '<div class="card"><h2>'+(c.id?T('Edit crew','Editar equipe','Editar equipo'):T('New crew','Nova equipe','Nuevo equipo'))+'</h2><label>'+T('Crew name','Nome da equipe','Nombre del equipo')+'</label><input type="text" data-c="name" value="'+esc(c.name)+'" placeholder="'+T('Example: Carlos’ crew','Ex.: Equipe do Carlos','Ej.: Equipo de Carlos')+'"><label>'+T('Job (optional)','Obra (opcional)','Obra (opcional)')+'</label><input type="text" list="dbpTeamJobs2" data-c="job" value="'+esc(c.job)+'" placeholder="'+T('Job name','Nome da obra','Nombre de la obra')+'"><datalist id="dbpTeamJobs2">'+jobs().map(function(j){return '<option value="'+esc(j)+'">'}).join('')+'</datalist><div style="height:14px"></div><button class="btn orange" data-a="saveC">'+T('Save crew','Salvar equipe','Guardar equipo')+'</button><div style="height:8px"></div><button class="btn soft" data-a="cancelC">'+T('Cancel','Cancelar','Cancelar')+'</button></div>';
    }
    if(S.logCrew&&byId(crews(),S.logCrew))return logCard(S.logCrew);
    var cs=crews(),all=helpers(),w=weekRange(0),es=entries().filter(function(e){return e.date>=w[0]&&e.date<=w[1]});
    loadInbox(false);var pend=pendingRows(),byCrew={},orphan=[];pend.forEach(function(r){var k=rowCrew(r);if(k&&byId(cs,k))(byCrew[k]=byCrew[k]||[]).push(r);else orphan.push(r)});
    h+='<p class="intro">'+T('Crews you send to jobs when you are not on site. The leader logs the hours, or you type them in.','Equipes que você manda para trabalhos em que não está na obra. O líder marca as horas, ou você mesmo lança.','Equipos que envías a trabajos donde no estás en la obra. El líder registra las horas, o las ingresas tú.')+'</p>';
    h+='<button class="btn" data-a="newC">+ '+T('New crew','Nova equipe','Nuevo equipo')+'</button><div style="height:14px"></div>';
    if(pend.length)h+='<div class="notice">'+pend.length+' '+T('submission(s) from leaders waiting for your approval','envio(s) de líder aguardando sua aprovação','envío(s) de líder esperando tu aprobación')+'</div>';
    if(orphan.length){h+='<div class="card"><h2>'+T('Received from other links','Recebidos de outros links','Recibidos de otros enlaces')+'</h2>';orphan.forEach(function(r){h+='<p class="hint">'+esc(r.team_name||'')+'</p>'+subBox(r)});h+='</div>'}
    if(!cs.length)h+='<div class="card how"><h2>'+T('How it works','Como funciona','Cómo funciona')+'</h2>'+[
      [T('Create the crew','Crie a equipe','Crea el equipo'),T('Name, the job and the people who go.','Nome, a obra e as pessoas que vão.','Nombre, la obra y las personas que van.')],
      [T('Send the link to the leader','Mande o link ao líder','Envía el enlace al líder'),T('He opens DB Crew on his phone. Free, no account, in English, Portuguese or Spanish.','Ele abre o DB Crew no celular. Grátis, sem conta, em inglês, português ou espanhol.','Lo abre en DB Crew en su teléfono. Gratis, sin cuenta, en inglés, portugués o español.')],
      [T('Approve the hours','Aprove as horas','Aprueba las horas'),T('The day arrives here with absences, photos and messages. One tap and it goes into the reports.','O dia chega aqui com faltas, fotos e recados. Um toque e entra nos relatórios.','El día llega aquí con faltas, fotos y mensajes. Un toque y entra en los informes.')]
    ].map(function(x,i){return '<div class="howr"><span>'+(i+1)+'</span><div><b>'+x[0]+'</b><small>'+x[1]+'</small></div></div>'}).join('')+'<button class="btn orange" data-a="newC" style="margin-top:12px">'+T('Create the first crew','Criar a primeira equipe','Crear el primer equipo')+'</button><p class="hint" style="margin:10px 0 0">'+T('No leader? You can also type the hours yourself.','Sem líder? Você também pode lançar as horas você mesmo.','¿Sin líder? También puedes ingresar las horas tú mismo.')+'</p></div>';
    cs.forEach(function(c){
      var ps=crewPeople(c.id,all).sort(function(a,b){return (b.isLeader?1:0)-(a.isLeader?1:0)||String(a.name).localeCompare(String(b.name))}),cc=S.confirm==='c:'+c.id;
      var th=0;es.forEach(function(e){if(ps.some(function(p){return String(p.id)===String(e.helperId)}))th+=hoursOf(e)});
      h+='<div class="card"><div class="crewhead"><h2>'+esc(c.name)+'</h2><div class="tot">'+T('this week','esta semana','esta semana')+'<b>'+fh(th)+'</b></div></div><p class="hint">'+(c.job?esc(c.job)+' · ':'')+ps.length+' '+T('people','pessoas','personas')+'</p>';
      h+='<div class="row2"><button class="btn orange" data-a="openLog" data-id="'+esc(c.id)+'">'+T('Log hours','Marcar horas','Registrar horas')+'</button><button class="btn soft" data-a="newP" data-v="'+esc(c.id)+'">+ '+T('Person','Pessoa','Persona')+'</button></div><div style="height:6px"></div>';
      ps.forEach(function(p,i){h+=personRow(p,es,i===0)});
      (byCrew[c.id]||[]).forEach(function(r){h+=subBox(r)});
      h+=linkBlock(c)+noteBlock(c);
      h+='<div class="acts" style="margin-top:12px"><button class="btn soft sm" data-a="editC" data-id="'+esc(c.id)+'">'+T('Edit crew','Editar equipe','Editar equipo')+'</button>'+(cc?'<button class="btn danger sm" data-a="delC2" data-id="'+esc(c.id)+'">'+T('Confirm: delete crew and its people','Confirmar: excluir equipe e pessoas','Confirmar: eliminar equipo y personas')+'</button>':'<button class="btn soft sm" data-a="delC" data-id="'+esc(c.id)+'">'+T('Delete crew','Excluir equipe','Eliminar equipo')+'</button>')+'</div></div>';
    });
    if(cs.length||pend.length)h+='<button class="btn soft" data-a="inboxRefresh">'+(S.inbox.loading?T('Checking…','Verificando…','Verificando…'):T('Check for hours sent by leaders','Verificar horas enviadas pelos líderes','Verificar horas enviadas por los líderes'))+'</button>';
    if(!S.inbox.auth&&(cs.length||pend.length))h+='<p class="hint" style="margin-top:8px">'+T('Sign in to your account to receive the hours sent by leaders.','Entre na sua conta para receber as horas enviadas pelos líderes.','Inicia sesión para recibir las horas enviadas por los líderes.')+'</p>';
    return h;
  }
  /* ---------- tab: information ---------- */
  function info(){
    var w=range(),all=helpers(),cs=[{id:MINE,name:crewName(MINE)}].concat(crews());
    var es=entries().filter(function(e){return e.date>=w[0]&&e.date<=w[1]&&hoursOf(e)>0}).sort(function(a,b){return a.date.localeCompare(b.date)});
    var out=[],TH=0,TP=0,TD=0,TPaid=0,TOT=0,JB={},O=ot(),PD=obj(PAIDK);
    cs.forEach(function(c){
      var ps=crewPeople(c.id,all),ids={};ps.forEach(function(p){ids[p.id]=p});
      var ce=es.filter(function(e){return ids[e.helperId]}),dates={};ce.forEach(function(e){dates[e.date]=1});
      var dl=Object.keys(dates).sort(),ch=0,cp=0,cd=0;
      var people=ps.map(function(p){
        var mine=ce.filter(function(e){return String(e.helperId)===String(p.id)}),pd={},hh=0,pay=0,wk={},oth=0,otp=0;
        mine.forEach(function(e){var eh=hoursOf(e),ep=payOf(e,p);hh+=eh;pay+=ep;pd[e.date]=1;var m=mondayOf(e.date);wk[m]=(wk[m]||0)+eh;
          var jn=String(e.project||'').trim(),jk=jn.toLowerCase();if(!JB[jk])JB[jk]={name:jn,h:0,pay:0};JB[jk].h+=eh;JB[jk].pay+=ep});
        if(O.on&&p.payType!=='daily'){Object.keys(wk).forEach(function(m){if(wk[m]>O.limit)oth+=wk[m]-O.limit});otp=oth*(Number(p.rate)||0)*(O.mult-1);pay+=otp}
        var worked=Object.keys(pd).length,absent=p.status==='inactive'?[]:dl.filter(function(d){return !pd[d]});
        var pk=PD[paidKey(w,p.id)]||null;if(pk&&mine.length)TPaid+=pay;
        ch+=hh;cp+=pay;cd+=worked;TOT+=oth;
        return {p:p,h:hh,pay:pay,days:worked,absent:absent,rows:mine,ot:oth,otPay:otp,paid:(pk&&mine.length)?pk:null}}).filter(function(x){return x.p.status!=='inactive'||x.rows.length});
      people.sort(function(a,b){return (b.p.isLeader?1:0)-(a.p.isLeader?1:0)||String(a.p.name).localeCompare(String(b.p.name))});
      TH+=ch;TP+=cp;TD+=cd;
      out.push({c:c,people:people,h:ch,pay:cp,days:dl.length,pdays:cd,dates:dl})});
    var jl=Object.keys(JB).map(function(k){return JB[k]}).sort(function(a,b){return b.h-a.h});
    return {w:w,crews:out,h:TH,pay:TP,pdays:TD,n:es.length,paid:TPaid,ot:TOT,jobs:jl,O:O};
  }
  function vInfo(){
    var d=info(),h='';
    h+='<div class="card"><div class="tabs" style="margin-bottom:12px">'+[['week',T('Week','Semana','Semana')],['fortnight',T('2 weeks','Quinzena','Quincena')],['month',T('Month','Mês','Mes')]].map(function(p){return '<button data-a="period" data-v="'+p[0]+'"'+(S.period===p[0]?' class="on"':'')+'>'+p[1]+'</button>'}).join('')+'</div>';
    h+='<div class="week"><button data-a="wkPrev" aria-label="Previous">‹</button><b>'+esc(fdate(d.w[0]))+' – '+esc(fdate(d.w[1]))+(periodName()?'<br><small style="font-weight:400;color:#64748b">'+periodName()+'</small>':'')+'</b><button data-a="wkNext" aria-label="Next"'+(S.off>=0?' disabled style="opacity:.35"':'')+'>›</button></div>';
    h+='<div class="preview" style="margin:0 0 12px"><div class="kpi"><span>'+T('Hours','Horas','Horas')+'</span><b>'+fh(d.h)+'</b></div><div class="kpi"><span>'+T('Days worked','Dias trabalhados','Días trabajados')+'</span><b>'+d.pdays+'</b></div><div class="kpi pay"><span>'+(d.paid>0?T('Still to pay','Falta pagar','Falta pagar'):T('To pay','A pagar','A pagar'))+'</span><b>'+money(Math.max(0,d.pay-d.paid))+'</b></div></div>';
    if(d.paid>0)h+='<p class="hint" style="margin:-4px 0 10px">'+T('Already paid','Já pago','Ya pagado')+': <b>'+money(d.paid)+'</b> '+T('of','de','de')+' '+money(d.pay)+'</p>';
    if(d.O.on&&d.ot>0)h+='<p class="hint" style="margin:-4px 0 10px">'+T('Overtime in this period','Hora extra neste período','Horas extra en este período')+': <b>'+fh(d.ot)+'</b></p>';
    h+='<div class="row2"><button class="btn" data-a="pdf"'+(d.n?'':' disabled')+'>'+T('Report (PDF)','Relatório (PDF)','Informe (PDF)')+'</button><button class="btn soft" data-a="csv"'+(d.n?'':' disabled')+'>'+T('Spreadsheet (CSV)','Planilha (CSV)','Hoja (CSV)')+'</button></div>';
    h+='<label data-a="ot" style="display:flex;gap:10px;align-items:flex-start;margin:14px 0 0;cursor:pointer;font-weight:600;font-size:13.5px;line-height:1.4;color:#152238"><span style="flex:none;width:24px;height:24px;border-radius:7px;border:2px solid '+(d.O.on?'#e07800':'#94a3b8')+';background:'+(d.O.on?'#e07800':'#fff')+';color:#fff;display:grid;place-items:center;font-size:15px">'+(d.O.on?'✓':'')+'</span><span>'+T('Pay overtime: above '+d.O.limit+' h in the week (Mon to Sun), the hour is worth '+d.O.mult+'×. Only for people paid by the hour.','Pagar hora extra: acima de '+d.O.limit+' h na semana (segunda a domingo), a hora vale '+String(d.O.mult).replace('.',',')+'×. Só para quem recebe por hora.','Pagar horas extra: por encima de '+d.O.limit+' h en la semana (lunes a domingo), la hora vale '+String(d.O.mult).replace('.',',')+'×. Solo para quien cobra por hora.')+'</span></label></div>';
    /* hours and labor cost per job */
    if(d.jobs.length&&(d.jobs.length>1||d.jobs[0].name)){
      h+='<div class="card"><h2>'+T('Hours per job','Horas por obra','Horas por obra')+'</h2><p class="hint">'+T('How much labor each job used in this period.','Quanto de mão de obra cada obra usou neste período.','Cuánta mano de obra usó cada obra en este período.')+'</p>';
      d.jobs.forEach(function(j,i){h+='<div class="item'+(i===0?' first':'')+'"><div class="main"><b>'+esc(j.name||T('No job name','Sem nome de obra','Sin nombre de obra'))+'</b></div><div class="amt"><b>'+fh(j.h)+'</b><small>'+money(j.pay)+'</small></div></div>'});
      h+='</div>';
    }
    /* totals per crew */
    h+='<div class="card"><h2>'+T('Hours per crew','Horas por equipe','Horas por equipo')+'</h2><div style="height:6px"></div>';
    d.crews.forEach(function(x,i){h+='<div class="item'+(i===0?' first':'')+'"><div class="main"><b>'+esc(x.c.name)+'</b><small>'+T('worked on','trabalhou em','trabajó en')+' '+nDays(x.days)+' · '+x.people.length+' '+T('people','pessoas','personas')+'</small></div><div class="amt"><b>'+fh(x.h)+'</b><small>'+money(x.pay)+'</small></div></div>'});
    h+='</div>';
    /* who was absent on a given day */
    var all=helpers(),dayE=entries().filter(function(e){return e.date===S.day&&hoursOf(e)>0});
    h+='<div class="card"><h2>'+T('Who worked and who was absent','Quem trabalhou e quem faltou','Quién trabajó y quién faltó')+'</h2><label>'+T('Day','Dia','Día')+'</label><input type="date" data-f="day" value="'+esc(S.day)+'"><div style="height:6px"></div>';
    d.crews.forEach(function(x,i){var ps=crewPeople(x.c.id,all).filter(function(p){return p.status!=='inactive'});if(!ps.length)return;
      var ok=[],no=[];ps.forEach(function(p){(dayE.some(function(e){return String(e.helperId)===String(p.id)})?ok:no).push(p.name)});
      h+='<div class="item"><div class="main"><b>'+esc(x.c.name)+'</b>'+(ok.length?'<p class="names"><span class="tag ok">'+T('worked','trabalhou','trabajó')+' '+ok.length+'</span> '+esc(ok.join(', '))+'</p>'+(no.length?'<p class="names"><span class="tag miss">'+T('absent','faltou','faltó')+' '+no.length+'</span> '+esc(no.join(', '))+'</p>':''):'<p class="names" style="color:#64748b">'+T('This crew has no hours on this day.','Esta equipe não tem horas neste dia.','Este equipo no tiene horas este día.')+'</p>')+'</div></div>'});
    h+='</div>';
    /* per crew, per person */
    h+='<div class="sec">'+T('Balance per person, crew by crew','Balanço de cada pessoa, equipe por equipe','Balance de cada persona, equipo por equipo')+'</div>';
    d.crews.forEach(function(x){
      h+='<div class="card"><div class="crewhead"><h2>'+esc(x.c.name)+'</h2><div class="tot">'+nDays(x.days)+'<b>'+fh(x.h)+'</b></div></div><p class="hint">'+T('Tap a name to see each day.','Toque no nome para ver cada dia.','Toca un nombre para ver cada día.')+'</p>';
      if(!x.people.length)h+='<div class="empty">'+T('No people in this crew.','Sem pessoas nesta equipe.','Sin personas en este equipo.')+'</div>';
      x.people.forEach(function(q,i){var op=S.open[q.p.id];
        h+='<div class="item'+(i===0?' first':'')+'" data-a="openP" data-id="'+esc(q.p.id)+'" style="cursor:pointer"><div class="ava">'+esc(String(q.p.name||'?').charAt(0).toUpperCase())+'</div><div class="main"><b>'+esc(q.p.name)+(q.p.isLeader?'<span class="tag lead">'+T('leader','líder','líder')+'</span>':'')+'</b><small>'+nDays(q.days)+' · '+fh(q.h)+(q.absent.length?' · <span style="color:#b42318;font-weight:600">'+q.absent.length+' '+(q.absent.length===1?T('absence','falta','falta'):T('absences','faltas','faltas'))+'</span>':'')+(q.ot>0?' · '+T('overtime','hora extra','extra')+' '+fh(q.ot):'')+' '+(op?'▴':'▾')+'</small></div><div class="amt"><b style="color:#15803d">'+money(q.pay)+'</b>'+(q.paid?'<small><span class="tag ok">'+T('paid','pago','pagado')+'</span></small>':'')+'</div></div>';
        if(op){h+='<div class="detail">';
          var byDate={};q.rows.forEach(function(e){(byDate[e.date]=byDate[e.date]||[]).push(e)});
          x.dates.forEach(function(dt){if(byDate[dt])byDate[dt].forEach(function(e){h+='<div><span>'+esc(fshort(dt))+(e.project?' · '+esc(e.project):'')+'</span><b>'+fh(hoursOf(e))+'</b></div>'});else if(q.absent.indexOf(dt)>=0)h+='<div class="abs"><span>'+esc(fshort(dt))+'</span><b>'+T('absent','faltou','faltó')+'</b></div>'});
          if(!x.dates.length)h+='<div><span>'+T('No hours in this period.','Sem horas neste período.','Sin horas en este período.')+'</span></div>';
          if(q.ot>0)h+='<div><span>'+T('Overtime','Hora extra','Horas extra')+' '+fh(q.ot)+'</span><b>+'+money(q.otPay)+'</b></div>';
          if(q.paid)h+='<div><span style="color:#15803d;font-weight:600">'+T('Paid on','Pago em','Pagado el')+' '+esc(fdate(q.paid.date))+'</span><b>'+money(q.paid.amt)+'</b></div>';
          h+='</div>';
          if(q.rows.length)h+='<div class="row2" style="margin:0 0 12px"><button class="btn sm soft" style="width:100%" data-a="sendP" data-id="'+esc(q.p.id)+'">'+T('Send to this person','Enviar para a pessoa','Enviar a la persona')+'</button>'+(q.paid?'<button class="btn sm soft" style="width:100%" data-a="unPaid" data-id="'+esc(q.p.id)+'">'+T('Undo paid','Desfazer pago','Deshacer pago')+'</button>':'<button class="btn sm" style="width:100%;background:#15803d;color:#fff" data-a="markPaid" data-id="'+esc(q.p.id)+'">'+T('Mark as paid','Marcar como pago','Marcar como pagado')+'</button>')+'</div>'}});
      h+='</div>'});
    h+='<p class="intro" style="font-size:12px">'+T('An absence is counted when the crew worked on a day and the person has no hours on it.','A falta é contada quando a equipe trabalhou no dia e a pessoa não tem horas nele.','Se cuenta una falta cuando el equipo trabajó ese día y la persona no tiene horas.')+'</p>';
    return h;
  }
  function sendPerson(id){
    var d=info(),q=null,cn='';d.crews.forEach(function(x){x.people.forEach(function(y){if(String(y.p.id)===String(id)){q=y;cn=x.c.name}})});
    if(!q)return;
    var L=[q.p.name,fdate(d.w[0])+' – '+fdate(d.w[1]),''];
    q.rows.forEach(function(e){L.push(fshort(e.date)+': '+fh(hoursOf(e))+(e.project?' · '+e.project:''))});
    L.push('');L.push(T('Days worked','Dias trabalhados','Días trabajados')+': '+q.days);L.push(T('Total hours','Total de horas','Total de horas')+': '+fh(q.h));
    if(q.ot>0)L.push(T('Overtime','Hora extra','Horas extra')+': '+fh(q.ot)+' (+'+money(q.otPay)+')');
    L.push(T('Total','Total','Total')+': '+money(q.pay)+(q.paid?' — '+T('paid on','pago em','pagado el')+' '+fdate(q.paid.date):''));
    var text=L.join('\n');window.__dbp27LastTeamText=text;
    if(navigator.share){navigator.share({title:q.p.name,text:text}).catch(function(){});return}
    try{navigator.clipboard.writeText(text);toast(T('Copied. Paste it in a message.','Copiado. Cole em uma mensagem.','Copiado. Pégalo en un mensaje.'))}catch(_){fallbackCopy(text)}
  }
  function csv(){
    var d=info();if(!d.n)return;
    function c(v){v=String(v==null?'':v);return /[",\n;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
    var rows=[[T('Date','Data','Fecha'),T('Crew','Equipe','Equipo'),T('Person','Pessoa','Persona'),T('Job','Obra','Obra'),T('In','Entrada','Entrada'),T('Out','Saída','Salida'),T('Lunch (min)','Almoço (min)','Almuerzo (min)'),T('Hours','Horas','Horas'),T('Pay','Valor','Pago')]];
    d.crews.forEach(function(x){x.people.forEach(function(q){q.rows.forEach(function(e){rows.push([e.date,x.c.name,q.p.name,e.project||'',e.clockIn||'',e.clockOut||'',Number(e.lunch)||0,(Math.round(hoursOf(e)*100)/100).toFixed(2),(Math.round(payOf(e,q.p)*100)/100).toFixed(2)])});
      if(q.ot>0)rows.push([d.w[1],x.c.name,q.p.name,T('Overtime premium','Adicional de hora extra','Adicional de horas extra'),'','','',(Math.round(q.ot*100)/100).toFixed(2),(Math.round(q.otPay*100)/100).toFixed(2)])})});
    rows.push([]);rows.push([T('Total','Total','Total'),'','','','','','',(Math.round(d.h*100)/100).toFixed(2),(Math.round(d.pay*100)/100).toFixed(2)]);
    var text='\ufeff'+rows.map(function(r){return r.map(c).join(',')}).join('\r\n');window.__dbp27LastTeamCsv=text;
    try{var b=new Blob([text],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='DBPro-'+T('hours','horas','horas')+'-'+d.w[0]+'.csv';document.body.appendChild(a);a.click();setTimeout(function(){try{document.body.removeChild(a);URL.revokeObjectURL(u)}catch(_){}} ,800);toast(T('Spreadsheet saved to your downloads','Planilha salva nos seus downloads','Hoja guardada en tus descargas'))}catch(_){toast(T('Could not save the file here.','Não consegui salvar o arquivo aqui.','No pude guardar el archivo aquí.'),'warn')}
  }
  function pdfDone(){document.body.classList.remove('dbp27-team-print');['dbp27TeamPrint','dbp27TeamPrintCss'].forEach(function(i){var e=document.getElementById(i);if(e&&e.parentNode)e.parentNode.removeChild(e)})}
  function pdfPrep(){
    var d=info();if(!d.n)return false;pdfDone();
    var pr={};try{pr=(typeof getProfile==='function'?getProfile():{})||{}}catch(_){}
    var body=d.crews.filter(function(x){return x.people.length}).map(function(x){return '<h2>'+esc(x.c.name)+' <span>'+nDays(x.days)+' · '+fh(x.h)+' · '+money(x.pay)+'</span></h2><table><thead><tr><th>'+T('Person','Pessoa','Persona')+'</th><th>'+T('Days','Dias','Días')+'</th><th>'+T('Absences','Faltas','Faltas')+'</th><th>'+T('Hours','Horas','Horas')+'</th>'+(d.O.on?'<th>'+T('Overtime','Hora extra','Extra')+'</th>':'')+'<th>'+T('Pay','Valor','Pago')+'</th></tr></thead><tbody>'+
      x.people.map(function(q){return '<tr><td>'+esc(q.p.name)+(q.p.isLeader?' ('+T('leader','líder','líder')+')':'')+(q.paid?' ✓ '+T('paid','pago','pagado'):'')+'</td><td>'+q.days+'</td><td>'+(q.absent.length?q.absent.length+' ('+q.absent.map(function(a){return fdate(a)}).join(', ')+')':'0')+'</td><td>'+fh(q.h)+'</td>'+(d.O.on?'<td>'+(q.ot>0?fh(q.ot):'—')+'</td>':'')+'<td>'+money(q.pay)+'</td></tr>'}).join('')+'</tbody></table>'}).join('');
    var jobs=(d.jobs.length&&(d.jobs.length>1||d.jobs[0].name))?'<h2>'+T('Hours per job','Horas por obra','Horas por obra')+'</h2><table><thead><tr><th>'+T('Job','Obra','Obra')+'</th><th>'+T('Hours','Horas','Horas')+'</th><th>'+T('Labor cost','Custo de mão de obra','Costo de mano de obra')+'</th></tr></thead><tbody>'+d.jobs.map(function(j){return '<tr><td>'+esc(j.name||T('No job name','Sem nome de obra','Sin nombre de obra'))+'</td><td>'+fh(j.h)+'</td><td>'+money(j.pay)+'</td></tr>'}).join('')+'</tbody></table>':'';
    var el=document.createElement('div');el.id='dbp27TeamPrint';
    el.innerHTML='<h1>'+esc(pr.company||'')+(pr.company?' — ':'')+T('Crew hours report','Relatório de horas da equipe','Informe de horas del equipo')+'</h1><p>'+(S.period==='month'?T('Month','Mês','Mes'):S.period==='fortnight'?T('Half-month','Quinzena','Quincena'):T('Week','Semana','Semana'))+' · '+esc(fdate(d.w[0]))+' – '+esc(fdate(d.w[1]))+'</p>'+body+jobs+'<div class="tot"><div>'+T('Total hours','Total de horas','Total de horas')+' <b>'+fh(d.h)+'</b></div><div>'+T('Days worked','Dias trabalhados','Días trabajados')+' <b>'+d.pdays+'</b></div><div>'+T('Total','Total','Total')+' <b>'+money(d.pay)+'</b></div>'+(d.paid>0?'<div>'+T('Still to pay','Falta pagar','Falta pagar')+' <b>'+money(Math.max(0,d.pay-d.paid))+'</b></div>':'')+'</div>';
    document.body.appendChild(el);
    var st=document.createElement('style');st.id='dbp27TeamPrintCss';
    st.textContent='@media screen{#dbp27TeamPrint{display:none}}@page{size:8.5in 11in!important;margin:.6in!important}@media print{html,body{background:#fff!important;height:auto!important;overflow:visible!important}body.dbp27-team-print>*:not(#dbp27TeamPrint):not(style){display:none!important}#dbp27TeamPrint{display:block!important;visibility:visible!important;font:13px/1.4 Arial,Helvetica,sans-serif;color:#111}#dbp27TeamPrint *{visibility:visible!important}#dbp27TeamPrint h1{font-size:19px;margin:0}#dbp27TeamPrint p{margin:2px 0 6px;color:#555}#dbp27TeamPrint h2{font-size:15px;margin:20px 0 6px;border-bottom:2px solid #16243A;padding-bottom:4px}#dbp27TeamPrint h2 span{font-weight:normal;color:#555;font-size:12px;margin-left:8px}#dbp27TeamPrint table{width:100%;border-collapse:collapse}#dbp27TeamPrint th,#dbp27TeamPrint td{display:table-cell!important;border-bottom:1px solid #ddd;padding:6px 8px;text-align:left}#dbp27TeamPrint tr{display:table-row!important}#dbp27TeamPrint thead{display:table-header-group!important}#dbp27TeamPrint th{background:#f3f4f6;font-size:11px;text-transform:uppercase;letter-spacing:.04em;-webkit-print-color-adjust:exact;print-color-adjust:exact}#dbp27TeamPrint td:last-child,#dbp27TeamPrint th:last-child{text-align:right;white-space:nowrap}#dbp27TeamPrint tr{break-inside:avoid}#dbp27TeamPrint .tot{margin-top:20px;display:flex;flex-wrap:wrap;gap:8px 26px;justify-content:flex-end;font-size:14px}#dbp27TeamPrint .tot b{font-size:17px}}';
    document.body.appendChild(st);document.body.classList.add('dbp27-team-print');return true;
  }
  function pdf(){
    if(!pdfPrep())return;
    var once=function(){window.removeEventListener('afterprint',once);pdfDone()};
    window.addEventListener('afterprint',once);
    setTimeout(function(){try{window.print()}catch(_){pdfDone()}},80);
  }
  window.DBPRO_TEAM_REPORT={prep:pdfPrep,done:pdfDone};

  /* ---------- render + actions ---------- */
  function root(){return document.getElementById('dbpTeam')}
  function render(){
    var r=root();if(!r)return;
    var page=document.getElementById('crewtimePage');
    if(page)page.setAttribute('data-dbp-link',S.showLink?'1':'0');
    if(page)page.setAttribute('data-dbp-tab',S.tab==='others'&&!S.person&&!S.crewForm&&!S.logCrew?'others':S.tab==='others'?'others-form':S.tab);
    var act=document.activeElement,key=act&&r.contains(act)?(act.getAttribute('data-f')?'data-f':act.getAttribute('data-p')?'data-p':act.getAttribute('data-c')?'data-c':''):'',keep=key?{k:key,v:act.getAttribute(key),s:act.selectionStart,e:act.selectionEnd}:null;
    /* P84.27.14: your own crew first; the third tab is the reports, so it says so */var tabs=[['mine',T('My crew','Minha equipe','Mi equipo')],['others',T('Other crews','Outras equipes','Otros equipos')],['info',T('Reports','Relatórios','Informes')]];
    r.innerHTML='<h1>'+T('Team','Equipe','Equipo')+'</h1><div class="tabs">'+tabs.map(function(t){return '<button data-a="tab" data-v="'+t[0]+'"'+(S.tab===t[0]?' class="on"':'')+'>'+t[1]+'</button>'}).join('')+'</div>'+(S.tab==='others'?vOthers():S.tab==='info'?vInfo():vMine());
    if(keep){var el=r.querySelector('['+keep.k+'="'+keep.v+'"]');if(el){try{el.focus({preventScroll:true});if(keep.s!=null&&el.setSelectionRange&&/text|tel/.test(el.type))el.setSelectionRange(keep.s,keep.e)}catch(_){}}}
  }
  function setTab(t){S.tab=t;S.confirm=null;S.person=null;S.crewForm=null;S.logCrew=null;S.editId=null;S.sel={};S.out={};S.exc={};S.excOpen=null;try{localStorage.setItem(TABK,t)}catch(_){}render()}
  function saveDay(cid){
    var f=S.form,es=entries(),proj=String(f.project||'').trim(),note=String(f.notes||'').trim(),tt;
    if(S.editId){
      if(fmins()<=0)return toast(T('Check clock in, lunch and clock out.','Confira entrada, almoço e saída.','Revisa entrada, almuerzo y salida.'),'warn');
      tt=times();var e=byId(es,S.editId);if(e){e.date=S.date;e.project=proj;e.clockIn=tt.cin;e.clockOut=tt.cout;e.lunch=tt.lunch;e.notes=note}save(EK,es);S.editId=null;S.sel={};S.form.notes='';toast(T('Entry updated','Lançamento atualizado','Registro actualizado'))}
    else{
      var ws=working(cid);
      if(!ws.length)return toast(T('Nobody left to log on this date.','Ninguém para marcar nesta data.','Nadie para registrar en esta fecha.'),'warn');
      var bad=ws.filter(function(p){return minsOf(pform(p.id))<=0})[0];
      if(bad)return toast(T('Check clock in, lunch and clock out','Confira entrada, almoço e saída',' Revisa entrada, almuerzo y salida')+(S.exc[bad.id]?' — '+bad.name:'')+'.','warn');
      ws.forEach(function(p){var t=timesOf(pform(p.id));es.push({id:uid(),helperId:p.id,date:S.date,project:proj,clockIn:t.cin,clockOut:t.cout,lunch:t.lunch,notes:note})});save(EK,es);
      toast(T('Hours saved for '+ws.length+' people','Horas salvas para '+ws.length+' pessoa(s)','Horas guardadas para '+ws.length+' persona(s)'));S.exc={};S.excOpen=null;S.form.notes=''}

    legacy();render();
  }
  function act(a,el){
    var id=el.getAttribute('data-id'),v=el.getAttribute('data-v'),hs,p,e,cs,c;
    switch(a){
      case 'tab':setTab(v);break;
      case 'sel':S.sel[id]=!S.sel[id];render();break;
      case 'selAll':hs=activeIn(v);var allOn=hs.length&&hs.every(function(h){return S.sel[h.id]});S.sel={};if(!allOn)hs.forEach(function(h){S.sel[h.id]=true});render();break;
      case 'step':var k=el.getAttribute('data-k'),pp=String(S.form[k]||'07:00').split(':').map(Number),mm=((pp[0]||0)*60+(pp[1]||0)+Number(v)+1440)%1440;mm=Math.round(mm/15)*15%1440;S.form[k]=String(Math.floor(mm/60)).padStart(2,'0')+':'+String(mm%60).padStart(2,'0');render();break;
      case 'mkLink':createLink(id);break;
      case 'tgLink':S.linkOpen=S.linkOpen===id?null:id;S.confirm=null;render();break;
      case 'cpLink':copyLink(id);break;
      case 'shLink':shareLink(id);break;
      case 'offLink':S.confirm='l:'+id;render();break;
      case 'offLink2':S.confirm=null;revokeLink(id);break;
      case 'reLink':revokeLink(id,function(){createLink(id)});break;
      case 'subOk':approveSub(id);break;
      case 'subPics':S.picsOpen[id]=1;render();(function(){var r=(S.inbox.rows||[]).filter(function(x){return String(x.id)===String(id)})[0];Promise.all(((r&&r.photos)||[]).map(loadPic)).then(render,render)})();break;
      case 'notePic':loadPic(id).then(render,function(){toast(T('Could not open the photo.','Não deu para abrir a foto.','No se pudo abrir la foto.'),'warn')});break;
      case 'noteMore':S.notesAll[id]=1;render();break;
      case 'noteSend':sendNote(id);break;
      case 'subNo':S.confirm='s:'+id;render();break;
      case 'subNo2':rejectSub(id);break;
      case 'inboxRefresh':loadInbox(true);render();break;
      case 'ampm':S.form[v]=S.form[v]==='AM'?'PM':'AM';render();break;
      case 'xampm':if(S.exc[id]){S.exc[id][v]=S.exc[id][v]==='AM'?'PM':'AM';render()}break;
      case 'tog':S.out[id]=!S.out[id];if(S.out[id]&&S.excOpen===id)S.excOpen=null;render();break;
      case 'exc':if(!S.exc[id]){var b0=S.form;S.exc[id]={ih:b0.ih,im:b0.im,ia:b0.ia,oh:b0.oh,om:b0.om,oa:b0.oa,lunch:b0.lunch}}S.excOpen=S.excOpen===id?null:id;render();break;
      case 'excOff':delete S.exc[id];S.excOpen=null;render();break;
      case 'saveDay':saveDay(v);break;
      case 'cancelEdit':S.editId=null;S.sel={};render();break;
      case 'openLog':S.logCrew=id;S.sel={};S.out={};S.exc={};S.excOpen=null;S.editId=null;c=byId(crews(),id);if(c&&c.job)S.form.project=c.job;render();try{root().scrollIntoView({block:'start'})}catch(_){}break;
      case 'toggleLink':S.showLink=!S.showLink;render();if(S.showLink){try{var rr2=window.ctRefreshCloudSubmissions&&window.ctRefreshCloudSubmissions();if(rr2&&rr2.catch)rr2.catch(function(){})}catch(_){}}break;
      case 'closeLog':S.logCrew=null;S.sel={};S.editId=null;render();break;
      case 'editE':e=byId(entries(),id);if(!e)break;p=byId(helpers(),e.helperId);S.editId=e.id;S.date=e.date;S.sel={};S.sel[e.helperId]=true;var ti=t12(e.clockIn)||{h:'7',m:'00',a:'AM'},to=t12(e.clockOut)||{h:'3',m:'30',a:'PM'};S.form={project:e.project||'',ih:ti.h,im:ti.m,ia:ti.a,oh:to.h,om:to.m,oa:to.a,lunch:String(Number(e.lunch)||0),notes:e.notes||''};if(p&&p.crewId!==MINE){S.tab='others';S.logCrew=p.crewId}else{S.tab='mine';S.logCrew=null}render();try{root().scrollIntoView({block:'start',behavior:'smooth'})}catch(_){}break;
      case 'delE':S.confirm='e:'+id;render();break;
      case 'delE2':saveDel(EK,entries().filter(function(x){return String(x.id)!==String(id)}));S.confirm=null;if(S.editId===id)S.editId=null;legacy();toast(T('Entry deleted','Lançamento excluído','Registro eliminado'));render();break;
      case 'newP':S.person={id:'',name:'',phone:'',payType:'hourly',rate:'',crewId:v||MINE,isLeader:false};render();try{root().scrollIntoView({block:'start'})}catch(_){}break;
      case 'editP':p=byId(helpers(),id);if(p){S.person={id:p.id,name:p.name||'',phone:p.phone||'',payType:p.payType||'hourly',rate:p.rate==null?'':p.rate,crewId:p.crewId||MINE,isLeader:!!p.isLeader};render();try{root().scrollIntoView({block:'start'})}catch(_){}}break;
      case 'cancelP':S.person=null;render();break;
      case 'saveP':p=S.person;if(!String(p.name||'').trim())return toast(T('Enter the name.','Informe o nome.','Indica el nombre.'),'warn');
        hs=helpers();var ex=p.id?byId(hs,p.id):null,mineC=p.crewId===MINE,lead=!mineC&&!!p.isLeader;
        if(lead)hs.forEach(function(x){if(x.crewId===p.crewId)x.isLeader=false});
        if(ex){ex.name=String(p.name).trim();ex.phone=p.phone;ex.payType=p.payType;ex.rate=Number(p.rate)||0;ex.isLeader=lead;ex.role=lead?'Foreman':(ex.role||'Helper')}
        else{var nid=uid();if(mineC||S.logCrew===p.crewId)S.sel[nid]=true;hs.push({id:nid,name:String(p.name).trim(),role:lead?'Foreman':'Helper',phone:p.phone||'',email:'',payType:p.payType,rate:Number(p.rate)||0,schedule:'weekly',status:'active',crewId:p.crewId,logBy:mineC?'me':'leader',isLeader:lead})}
        save(HK,hs);S.person=null;legacy();toast(T('Person saved','Pessoa salva','Persona guardada'));render();break;
      case 'togP':hs=helpers();p=byId(hs,id);if(p){p.status=p.status==='inactive'?'active':'inactive';save(HK,hs);delete S.sel[id];legacy();render()}break;
      case 'delP':S.confirm='p:'+id;render();break;
      case 'delP2':save(HK,helpers().filter(function(x){return String(x.id)!==String(id)}));S.confirm=null;delete S.sel[id];legacy();toast(T('Person deleted. Past hours are kept.','Pessoa excluída. As horas já marcadas foram mantidas.','Persona eliminada. Las horas registradas se mantienen.'));render();break;
      case 'newC':S.crewForm={id:'',name:'',job:''};render();break;
      case 'editC':c=byId(crews(),id);if(c){S.crewForm={id:c.id,name:c.name||'',job:c.job||''};render()}break;
      case 'cancelC':S.crewForm=null;render();break;
      case 'saveC':c=S.crewForm;if(!String(c.name||'').trim())return toast(T('Enter the crew name.','Informe o nome da equipe.','Indica el nombre del equipo.'),'warn');
        cs=crews();var ec=c.id?byId(cs,c.id):null;if(ec){ec.name=String(c.name).trim();ec.job=String(c.job||'').trim()}else cs.push({id:uid(),name:String(c.name).trim(),job:String(c.job||'').trim()});
        save(CK,cs);S.crewForm=null;toast(T('Crew saved','Equipe salva','Equipo guardado'));render();break;
      case 'delC':S.confirm='c:'+id;render();break;
      case 'delC2':c=byId(crews(),id);if(c&&c.link){rpc('dbpro_revoke_crew_team',{p_team_id:c.link.teamId}).catch(function(){})}save(CK,crews().filter(function(x){return String(x.id)!==String(id)}));save(HK,load(HK).filter(function(x){return x.crewId!==id}));S.confirm=null;legacy();toast(T('Crew deleted. Past hours are kept.','Equipe excluída. As horas já marcadas foram mantidas.','Equipo eliminado. Las horas registradas se mantienen.'));render();break;
      case 'wkPrev':S.off--;S.open={};render();break;
      case 'wkNext':if(S.off<0){S.off++;S.open={};render()}break;
      case 'period':S.period=v;S.off=0;S.open={};try{localStorage.setItem('dbproTeamV2Period',v)}catch(_){}render();break;
      case 'openP':S.open[id]=!S.open[id];render();break;
      case 'pdf':pdf();break;
      case 'csv':csv();break;
      case 'ot':var oo=ot();oo.on=!oo.on;try{localStorage.setItem(OTK,JSON.stringify(oo))}catch(_){}render();break;
      case 'markPaid':case 'unPaid':
        var di=info(),qq=null;di.crews.forEach(function(x){x.people.forEach(function(q){if(String(q.p.id)===String(id))qq=q})});
        if(!qq)break;var pdm=obj(PAIDK),kk=paidKey(di.w,id);
        if(a==='markPaid'){pdm[kk]={amt:Math.round(qq.pay*100)/100,date:ymd(new Date())};toast(T('Marked as paid','Marcado como pago','Marcado como pagado'))}else delete pdm[kk];
        try{localStorage.setItem(PAIDK,JSON.stringify(pdm))}catch(_){}render();break;
      case 'sendP':sendPerson(id);break;
      case 'goDay':if(v){if(v!==S.date){S.out={};S.exc={};S.excOpen=null}S.date=v;render()}break;
    }
  }
  function onClick(ev){var r=root(),el=ev.target.closest('[data-a]');if(!el||!r.contains(el))return;if(el.disabled)return;ev.preventDefault();act(el.getAttribute('data-a'),el)}
  function onInput(ev){var t=ev.target,x=t.getAttribute('data-x');var rj=t.getAttribute('data-rj'),rp=t.getAttribute('data-rp');if(rj){S.rejNote[rj]=t.value;return}if(rp){S.reply[rp]=t.value;return}if(x){var xp=x.split('|');if(S.exc[xp[0]]){S.exc[xp[0]][xp[1]]=t.value;updPreview()}return}var f=t.getAttribute('data-f'),p=t.getAttribute('data-p'),c=t.getAttribute('data-c');
    if(f==='date'){if(t.value){if(t.value!==S.date){S.out={};S.exc={};S.excOpen=null}S.date=t.value;if(ev.type==='change')render()}}
    else if(f==='day'){if(t.value){S.day=t.value;if(ev.type==='change')render()}}
    else if(f){S.form[f]=t.value;if(f!=='project'&&f!=='notes')updPreview()}
    else if(p&&S.person){S.person[p]=t.type==='checkbox'?t.checked:t.value}
    else if(c&&S.crewForm){S.crewForm[c]=t.value}}
  function updPreview(){var r=root();if(!r||S.editId)return;var tot=totals(S.tab==='others'?S.logCrew:MINE),k=r.querySelectorAll('[data-prev] .kpi b');if(k.length===3){k[0].textContent=tot.n;k[1].textContent=fh(tot.h);k[2].textContent=money(tot.pay)}}

  function mount(){
    var page=document.getElementById('crewtimePage');if(!page)return false;
    css();
    var r=root();
    if(!r){r=document.createElement('section');r.id='dbpTeam';r.setAttribute('translate','no');r.setAttribute('data-no-auto-translate','1');
      r.addEventListener('click',onClick);r.addEventListener('input',onInput);r.addEventListener('change',onInput);
      var back=page.querySelector(':scope>.dbpro-team-back-wrap');
      if(back&&back.nextSibling)page.insertBefore(r,back.nextSibling);else page.insertBefore(r,page.firstChild);
      try{var t=localStorage.getItem(TABK);if(t==='others'||t==='mine'||t==='info')S.tab=t;var pr=localStorage.getItem('dbproTeamV2Period');if(pr==='week'||pr==='fortnight'||pr==='month')S.period=pr}catch(_){}
      page.classList.add('dbp-team-v2');document.body.classList.add('dbp-team-v2-on');
      render();
    }
    return true;
  }
  function hookNav(){
    var sp=window.showPage;
    if(typeof sp==='function'&&!sp.__dbpTeamV2){var w2=function(id){var r=sp.apply(this,arguments);if(id==='crewtime'){try{if(!S.editId)S.date=ymd(new Date());mount();render()}catch(_){}}return r};w2.__dbpTeamV2=true;for(var k in sp)try{w2[k]=sp[k]}catch(_){}window.showPage=w2}
  }
  function boot(){if(mount())hookNav();var n=0,iv=setInterval(function(){mount();hookNav();if(++n>12)clearInterval(iv)},500)}
  window.dbproTeamV2={render:render,setTab:setTab};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
