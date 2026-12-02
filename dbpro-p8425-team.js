/* DB Pro P84.25 — Team tab rebuilt: Today / People / Payroll.
   Same data as before (dbproCrewHelpersV1, dbproCrewEntriesV1); crew links and the leader inbox keep their original engine. */
(function(){
  'use strict';
  var HK='dbproCrewHelpersV1',EK='dbproCrewEntriesV1',TABK='dbproTeamV2Tab';
  var S={tab:'today',date:ymd(new Date()),sel:{},showAll:false,editId:null,person:null,period:'week',off:0,open:{},confirm:null,form:{project:'',cin:'07:00',cout:'15:30',lunch:30,notes:''}};
  function lang(){try{return window.__dbproLangChoice?window.__dbproLangChoice():'en'}catch(_){return 'en'}}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
  function load(k){try{var v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v:[]}catch(_){return []}}
  function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}
  /* the app blocks silent removal of time entries; a delete the person confirmed here is explicit */
  function saveDel(k,v){window.__DBPRO_ALLOW_EXPLICIT_ENTRY_DELETE__=true;try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}finally{window.__DBPRO_ALLOW_EXPLICIT_ENTRY_DELETE__=false}}
  function fhEn(n){var m=Math.round((Number(n)||0)*60);return Math.floor(m/60)+'h'+(m%60?' '+(m%60)+'m':'')}
  function nDays(n){return n+' '+(n===1?T('day','dia','día'):T('days','dias','días'))}
  function uid(){try{return crypto.randomUUID()}catch(_){return 'id-'+Date.now()+'-'+Math.random().toString(16).slice(2)}}
  function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function parse(s){var p=String(s||'').split('-').map(Number);return new Date(p[0]||2000,(p[1]||1)-1,p[2]||1,12)}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function money(n){return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(n)||0)}
  function mins(cin,cout,lunch){var a=String(cin||'').split(':').map(Number),b=String(cout||'').split(':').map(Number);if(a.length<2||b.length<2||isNaN(a[0])||isNaN(b[0]))return 0;var m=(b[0]*60+(b[1]||0))-(a[0]*60+(a[1]||0));if(m<0)m+=1440;return Math.max(0,m-(Number(lunch)||0))}
  function hoursOf(e){return mins(e.clockIn,e.clockOut,e.lunch)/60}
  function payOf(e,h){if(!h)return 0;return h.payType==='daily'?(Number(h.rate)||0):hoursOf(e)*(Number(h.rate)||0)}
  function fh(n){if(typeof window.dbproFormatHours==='function')return window.dbproFormatHours(n);var t=Math.round((Number(n)||0)*60);return Math.floor(t/60)+'h'+(t%60?' '+(t%60)+'m':'')}
  function fdate(s,long){try{return parse(s).toLocaleDateString(lang()==='pt'?'pt-BR':lang()==='es'?'es-US':'en-US',long?{weekday:'long',month:'short',day:'numeric'}:{month:'short',day:'numeric'})}catch(_){return s}}
  function weekRange(off){var d=new Date();d.setHours(12,0,0,0);var day=d.getDay(),diff=day===0?-6:1-day;var mon=new Date(d);mon.setDate(d.getDate()+diff+off*7);var sun=new Date(mon);sun.setDate(mon.getDate()+6);return [ymd(mon),ymd(sun)]}
  function range(){
    var d=new Date();d.setHours(12,0,0,0);
    if(S.period==='month'){var a=new Date(d.getFullYear(),d.getMonth()+S.off,1,12),b=new Date(a.getFullYear(),a.getMonth()+1,0,12);return [ymd(a),ymd(b)]}
    if(S.period==='fortnight'){var idx=d.getFullYear()*24+d.getMonth()*2+(d.getDate()>15?1:0)+S.off,y=Math.floor(idx/24),r=idx-y*24,m=Math.floor(r/2),h=r%2;
      var s=new Date(y,m,h?16:1,12),e=h?new Date(y,m+1,0,12):new Date(y,m,15,12);return [ymd(s),ymd(e)]}
    return weekRange(S.off)}
  function periodName(){return S.off!==0?'':S.period==='month'?T('This month','Este mês','Este mes'):S.period==='fortnight'?T('This half-month','Esta quinzena','Esta quincena'):T('This week','Esta semana','Esta semana')}
  function helpers(){return load(HK)}
  function active(){return helpers().filter(function(h){return h.status!=='inactive'})}
  function entries(){return load(EK)}
  function isMine(h){return h&&h.logBy!=='leader'}
  function shown(){var a=active();if(S.showAll||S.editId)return a;var m=a.filter(isMine);return m}
  function byId(list,id){for(var i=0;i<list.length;i++)if(String(list[i].id)===String(id))return list[i];return null}
  function legacy(){try{if(typeof window.ctRender==='function')window.ctRender()}catch(_){}}
  function toast(m,k){if(typeof window.dbproToast==='function')window.dbproToast(m,k)}
  function jobs(){var out=[],seen={};function add(n){n=String(n||'').trim();if(n&&!seen[n.toLowerCase()]){seen[n.toLowerCase()]=1;out.push(n)}}
    try{(JSON.parse(localStorage.getItem('ld_projects_v12')||'[]')||[]).forEach(function(p){add(p.project)})}catch(_){}
    entries().slice(-60).reverse().forEach(function(e){add(e.project)});return out.slice(0,30)}

  /* ---------- styles ---------- */
  function css(){
    if(document.getElementById('dbpTeamCss'))return;
    var s=document.createElement('style');s.id='dbpTeamCss';
    s.textContent=[
    '#crewtimePage.dbp-team-v2>*:not(#dbpTeam):not(#ctTeamPane):not(.dbpro-team-back-wrap){display:none!important}',
    '#crewtimePage.dbp-team-v2>#ctTeamPane{display:none!important}',
    '#crewtimePage.dbp-team-v2[data-dbp-tab="today"]>#ctTeamPane,#crewtimePage.dbp-team-v2[data-dbp-tab="people"]>#ctTeamPane{display:block!important;padding:0!important;margin:0!important;background:none!important;border:0!important;box-shadow:none!important}',
    '#crewtimePage.dbp-team-v2>#ctTeamPane>*{display:none!important}',
    '#crewtimePage.dbp-team-v2[data-dbp-tab="people"]>#ctTeamPane>#dbproV898CrewsSection{display:block!important;margin-top:14px!important}',
    '#crewtimePage.dbp-team-v2[data-dbp-tab="today"]>#ctTeamPane>#dbproLeaderInboxPanel{display:block!important;margin-top:14px!important}',
    '#crewtimePage.dbp-team-v2 #dbproV898CrewsSection .dbpro-manager-head>div,#crewtimePage.dbp-team-v2 #dbproV898CrewsSection .dbpro-head-copy,#crewtimePage.dbp-team-v2 #dbproV898CrewsSection .dbpro-manager-head>h2,#crewtimePage.dbp-team-v2 #dbproV898CrewsSection .dbpro-manager-head>p{display:none!important}',
    'body.dbp-team-v2-on #dbproV892Guide,body.dbp-team-v2-on #dbproV906ChangeStart{display:none!important}',
    '#dbpTeam{font-family:inherit;color:#152238;display:block;margin:0 0 4px}',
    '#dbpTeam *{box-sizing:border-box}',
    '#dbpTeam h1{font-size:24px;font-weight:700;margin:4px 0 2px;letter-spacing:-.01em}',
    '#dbpTeam .sub{font-size:14px;color:#64748b;margin:0 0 14px}',
    '#dbpTeam .tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:14px;padding:5px;margin:0 0 14px}',
    '#dbpTeam .tabs button{appearance:none;border:0;background:transparent;border-radius:10px;min-height:44px;font:600 13.5px/1.15 inherit;color:#475569;cursor:pointer;padding:4px 4px}',
    '#dbpTeam .tabs button.on{background:#fff;color:#152238;box-shadow:0 1px 3px rgba(11,22,38,.14)}',
    '#dbpTeam .card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px;margin:0 0 14px;box-shadow:0 1px 2px rgba(11,22,38,.04)}',
    '#dbpTeam .card h2{font-size:17px;font-weight:700;margin:0 0 2px}',
    '#dbpTeam .card .hint{font-size:13px;color:#64748b;margin:0 0 12px}',
    '#dbpTeam label{display:block;font-size:12px;font-weight:600;color:#475569;margin:12px 0 5px;letter-spacing:.02em}',
    '#dbpTeam input,#dbpTeam select{width:100%;min-height:46px;border:1px solid #cbd5e1;border-radius:12px;padding:0 12px;font:400 16px inherit;color:#152238;background:#fff;appearance:auto}',
    '#dbpTeam input:focus,#dbpTeam select:focus{outline:2px solid #1677d2;outline-offset:1px;border-color:#1677d2}',
    '#dbpTeam .row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '#dbpTeam .chips{display:flex;flex-wrap:wrap;gap:8px}',
    '#dbpTeam .chip{appearance:none;border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:999px;min-height:40px;padding:0 14px;font:600 14px inherit;cursor:pointer}',
    '#dbpTeam .chip.on{background:#1677d2;border-color:#1677d2;color:#fff}',
    '#dbpTeam .chip.ghost{border-style:dashed;color:#1677d2}',
    '#dbpTeam .btn{appearance:none;border:0;border-radius:12px;min-height:48px;padding:0 16px;font:600 15px inherit;cursor:pointer;background:#1677d2;color:#fff;width:100%}',
    '#dbpTeam .btn.orange{background:#e07800}',
    '#dbpTeam .btn.soft{background:#f1f5f9;color:#152238;border:1px solid #e2e8f0}',
    '#dbpTeam .btn.sm{min-height:38px;width:auto;font-size:13px;padding:0 12px;border-radius:10px}',
    '#dbpTeam .btn.danger{background:#fef2f2;color:#b42318;border:1px solid #fecaca}',
    '#dbpTeam .btn:disabled{opacity:.5;cursor:not-allowed}',
    '#dbpTeam .preview{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}',
    '#dbpTeam .kpi{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px 8px;text-align:center}',
    '#dbpTeam .kpi span{display:block;font-size:11px;font-weight:600;color:#64748b;letter-spacing:.04em;text-transform:uppercase}',
    '#dbpTeam .kpi b{display:block;font-size:18px;font-weight:700;margin-top:3px}',
    '#dbpTeam .kpi.pay b{color:#15803d}',
    '#dbpTeam .item{display:flex;align-items:center;gap:10px;padding:12px 0;border-top:1px solid #f1f5f9}',
    '#dbpTeam .item:first-of-type{border-top:0}',
    '#dbpTeam .item .main{flex:1;min-width:0}',
    '#dbpTeam .item .main b{display:block;font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#dbpTeam .item .main small{display:block;font-size:13px;color:#64748b;margin-top:2px}',
    '#dbpTeam .item .amt{text-align:right;white-space:nowrap}',
    '#dbpTeam .item .amt b{display:block;font-size:15px;font-weight:700}',
    '#dbpTeam .item .amt small{display:block;font-size:12px;color:#15803d;font-weight:600}',
    '#dbpTeam .acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}',
    '#dbpTeam .ava{flex:0 0 40px;width:40px;height:40px;border-radius:50%;background:#eff6ff;color:#0f5fae;display:grid;place-items:center;font-weight:700;font-size:15px}',
    '#dbpTeam .ava.off{background:#f1f5f9;color:#94a3b8}',
    '#dbpTeam .tag{display:inline-block;font-size:11px;font-weight:600;border-radius:999px;padding:2px 8px;background:#f1f5f9;color:#64748b;margin-left:6px;vertical-align:middle}',
    '#dbpTeam .empty{background:#f8fafc;border-radius:12px;padding:14px;text-align:center;color:#64748b;font-size:14px}',
    '#dbpTeam .week{display:flex;align-items:center;gap:8px;margin:0 0 12px}',
    '#dbpTeam .week b{flex:1;text-align:center;font-size:15px;font-weight:600}',
    '#dbpTeam .week button{appearance:none;border:1px solid #e2e8f0;background:#fff;border-radius:12px;width:46px;height:46px;font-size:20px;color:#152238;cursor:pointer}',
    '#dbpTeam .detail{background:#f8fafc;border-radius:12px;padding:4px 12px;margin:0 0 6px}',
    '#dbpTeam .detail .item{padding:9px 0}',
    '#dbpTeam .sec{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#64748b;margin:18px 2px 8px}',
    '#dbpTeam .steps{display:grid;gap:8px;margin:0 0 14px}','#dbpTeam .steps div{display:flex;gap:10px;align-items:flex-start;font-size:14px;color:#334155}','#dbpTeam .steps i{flex:0 0 24px;width:24px;height:24px;border-radius:50%;background:#12365a;color:#fff;font-style:normal;font-weight:700;font-size:13px;display:grid;place-items:center}',
    '#dbpTeam .daterow{display:flex;gap:8px;align-items:end}',
    '#dbpTeam .daterow>div{flex:1}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------- views ---------- */
  function vToday(){
    var hs=shown(),all=helpers(),es=entries(),f=S.form,nAll=active().length,nLead=nAll-active().filter(isMine).length;
    var day=es.filter(function(e){return e.date===S.date}).sort(function(a,b){return String(a.clockIn).localeCompare(String(b.clockIn))});
    var selIds=hs.filter(function(h){return S.sel[h.id]}).map(function(h){return h.id});
    var hrs=mins(f.cin,f.cout,f.lunch)/60,pay=0;selIds.forEach(function(id){pay+=payOf({clockIn:f.cin,clockOut:f.cout,lunch:f.lunch},byId(hs,id))});
    var h='';
    if(S.person)return personForm();
    h+='<div class="card"><h2>'+(S.editId?T('Edit entry','Editar lançamento','Editar registro'):T('Log hours','Registrar horas','Registrar horas'))+'</h2><p class="hint">'+T('For the crew that works with you. Pick who worked, set the times and save.','Para a equipe que trabalha com você. Escolha quem trabalhou, informe os horários e salve.','Para el equipo que trabaja contigo. Elige quién trabajó, indica los horarios y guarda.')+'</p>';
    if(!hs.length){h+='<div class="empty">'+(nAll?T('Everyone is in a crew with a leader. The leader logs their hours.','Todos estão em equipes com líder. Quem marca as horas é o líder.','Todos están en equipos con líder. El líder registra las horas.'):T('No one in your crew yet. Add the first person to start logging hours.','Ainda não há ninguém na sua equipe. Adicione a primeira pessoa para começar a marcar as horas.','Aún no hay nadie en tu equipo. Agrega a la primera persona para empezar a registrar horas.'))+'</div><div style="height:12px"></div>'+(nAll?'<button class="btn soft" data-a="showAll">'+T('Log hours for them anyway','Marcar horas deles mesmo assim','Registrar sus horas de todos modos')+'</button>':'<button class="btn" data-a="newP" data-v="me">+ '+T('Add person to my crew','Adicionar pessoa à minha equipe','Agregar persona a mi equipo')+'</button><div style="height:8px"></div><button class="btn soft" data-a="goPeople">'+T('Manage crews with a leader','Administrar equipes com líder','Administrar equipos con líder')+'</button>')+'</div>';}
    else{
      h+='<label>'+T('Who worked?','Quem trabalhou?','¿Quién trabajó?')+'</label><div class="chips">';
      if(!S.editId)h+='<button class="chip ghost" data-a="selAll">'+(selIds.length===hs.length?T('Clear','Limpar','Limpiar'):T('Everyone','Todos','Todos'))+'</button>';
      hs.forEach(function(p){if(S.editId&&!S.sel[p.id])return;h+='<button class="chip'+(S.sel[p.id]?' on':'')+'" data-a="sel" data-id="'+esc(p.id)+'"'+(S.editId?' disabled':'')+'>'+esc(p.name)+'</button>'});
      if(!S.editId)h+='<button class="chip ghost" data-a="newP" data-v="me">+ '+T('Person','Pessoa','Persona')+'</button>';
      if(!S.editId&&nLead)h+='<button class="chip ghost" data-a="showAll">'+(S.showAll?T('Only my crew','Só minha equipe','Solo mi equipo'):'+ '+nLead+' '+T('with a leader','com líder','con líder'))+'</button>';
      h+='</div>';
      h+='<div class="row2"><div><label>'+T('Date','Data','Fecha')+'</label><input type="date" data-f="date" value="'+esc(S.date)+'"></div><div><label>'+T('Job','Obra','Obra')+'</label><input type="text" list="dbpTeamJobs" data-f="project" placeholder="'+T('Job name','Nome da obra','Nombre de la obra')+'" value="'+esc(f.project)+'"><datalist id="dbpTeamJobs">'+jobs().map(function(j){return '<option value="'+esc(j)+'">'}).join('')+'</datalist></div></div>';
      h+='<div class="row2"><div><label>'+T('Clock in','Entrada','Entrada')+'</label><input type="time" data-f="cin" value="'+esc(f.cin)+'"></div><div><label>'+T('Clock out','Saída','Salida')+'</label><input type="time" data-f="cout" value="'+esc(f.cout)+'"></div></div>';
      h+='<label>'+T('Lunch break','Intervalo de almoço','Pausa de almuerzo')+'</label><div class="chips">'+[0,30,45,60].map(function(m){return '<button class="chip'+(Number(f.lunch)===m?' on':'')+'" data-a="lunch" data-v="'+m+'">'+(m?m+' min':T('None','Sem','Sin'))+'</button>'}).join('')+'</div>';
      h+='<div class="preview"><div class="kpi"><span>'+T('People','Pessoas','Personas')+'</span><b>'+selIds.length+'</b></div><div class="kpi"><span>'+T('Hours each','Horas cada','Horas c/u')+'</span><b>'+fh(hrs)+'</b></div><div class="kpi pay"><span>'+T('Pay','A pagar','A pagar')+'</span><b>'+money(pay)+'</b></div></div>';
      h+='<button class="btn orange" data-a="saveDay">'+(S.editId?T('Save changes','Salvar alterações','Guardar cambios'):T('Save hours','Salvar horas','Guardar horas'))+'</button>';
      if(S.editId)h+='<div style="height:8px"></div><button class="btn soft" data-a="cancelEdit">'+T('Cancel','Cancelar','Cancelar')+'</button>';
      else h+='<div style="height:8px"></div><button class="btn soft" data-a="copyY">'+T('Copy yesterday to this date','Copiar ontem para esta data','Copiar ayer a esta fecha')+'</button>';
      h+='</div>';
    }
    h+='<div class="card"><h2>'+T('Entries for','Lançamentos de','Registros de')+' '+esc(fdate(S.date,true))+'</h2><p class="hint">'+(day.length?day.length+' '+T('entries','lançamentos','registros')+' · '+fh(day.reduce(function(n,e){return n+hoursOf(e)},0))+' · '+money(day.reduce(function(n,e){return n+payOf(e,byId(all,e.helperId))},0)):T('Nothing logged on this date yet.','Nada lançado nesta data ainda.','Nada registrado en esta fecha todavía.'))+'</p>';
    day.forEach(function(e){h+=entryRow(e,byId(all,e.helperId),true)});
    h+='</div>';
    h+='<div class="sec">'+T('Hours sent by crew leaders','Horas enviadas pelos líderes','Horas enviadas por los líderes')+'</div><p class="sub" style="margin:-2px 2px 0">'+T('Crews you are not on site with: the leader logs the hours and they arrive here for you to approve.','Equipes em que você não está na obra: o líder marca as horas e elas chegam aqui para você aprovar.','Equipos en los que no estás en la obra: el líder registra las horas y llegan aquí para que las apruebes.')+'</p>';
    return h;
  }
  function entryRow(e,p,withName){
    var c=S.confirm==='e:'+e.id;
    return '<div class="item"><div class="main"><b>'+esc(withName?(p?p.name:T('Removed person','Pessoa removida','Persona eliminada')):fdate(e.date,true))+(e.source==='crew-link'?'<span class="tag">'+T('leader','líder','líder')+'</span>':'')+'</b><small>'+esc(e.project||T('No job','Sem obra','Sin obra'))+' · '+esc(e.clockIn||'--')+'–'+esc(e.clockOut||'--')+(Number(e.lunch)?' · '+Number(e.lunch)+' min':'')+'</small>'+
      '<div class="acts"><button class="btn soft sm" data-a="editE" data-id="'+esc(e.id)+'">'+T('Edit','Editar','Editar')+'</button>'+(c?'<button class="btn danger sm" data-a="delE2" data-id="'+esc(e.id)+'">'+T('Confirm delete','Confirmar exclusão','Confirmar')+'</button>':'<button class="btn soft sm" data-a="delE" data-id="'+esc(e.id)+'">'+T('Delete','Excluir','Eliminar')+'</button>')+'</div></div>'+
      '<div class="amt"><b>'+fh(hoursOf(e))+'</b><small>'+money(payOf(e,p))+'</small></div></div>';
  }
  function personForm(){
    var p=S.person,h='';
      h+='<div class="card"><h2>'+(p.id?T('Edit person','Editar pessoa','Editar persona'):T('New person','Nova pessoa','Nueva persona'))+'</h2>';
      h+='<label>'+T('Name','Nome','Nombre')+'</label><input type="text" data-p="name" value="'+esc(p.name)+'" placeholder="'+T('Full name','Nome completo','Nombre completo')+'">';
      h+='<div class="row2"><div><label>'+T('Role','Função','Función')+'</label><select data-p="role">'+[['Helper',T('Helper','Ajudante','Ayudante')],['Lead Carpenter',T('Lead Carpenter','Carpinteiro líder','Carpintero líder')],['Foreman',T('Foreman','Encarregado','Capataz')],['Subcontractor',T('Subcontractor','Subcontratado','Subcontratista')],['Other',T('Other','Outro','Otro')]].map(function(o){return '<option value="'+o[0]+'"'+(p.role===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></div><div><label>'+T('Phone','Telefone','Teléfono')+'</label><input type="tel" data-p="phone" value="'+esc(p.phone)+'" placeholder="(000) 000-0000"></div></div>';
      h+='<div class="row2"><div><label>'+T('Paid','Pagamento','Pago')+'</label><select data-p="payType"><option value="hourly"'+(p.payType!=='daily'?' selected':'')+'>'+T('Per hour','Por hora','Por hora')+'</option><option value="daily"'+(p.payType==='daily'?' selected':'')+'>'+T('Per day','Por dia','Por día')+'</option></select></div><div><label>'+T('Rate ($)','Valor ($)','Tarifa ($)')+'</label><input type="number" inputmode="decimal" min="0" step="0.5" data-p="rate" value="'+esc(p.rate)+'" placeholder="0"></div></div>';
      h+='<label>'+T('Who logs this person’s hours?','Quem marca as horas desta pessoa?','¿Quién registra las horas de esta persona?')+'</label><select data-p="logBy"><option value="me"'+(p.logBy!=='leader'?' selected':'')+'>'+T('I do (works with me)','Eu (trabalha comigo)','Yo (trabaja conmigo)')+'</option><option value="leader"'+(p.logBy==='leader'?' selected':'')+'>'+T('A crew leader (I am not on site)','O líder da equipe (não estou na obra)','El líder del equipo (no estoy en la obra)')+'</option></select>';
      h+='<div style="height:14px"></div><button class="btn orange" data-a="saveP">'+T('Save person','Salvar pessoa','Guardar persona')+'</button><div style="height:8px"></div><button class="btn soft" data-a="cancelP">'+T('Cancel','Cancelar','Cancelar')+'</button></div>';
    return h;
  }
  function vPeople(){
    var hs=helpers().slice().sort(function(a,b){return (a.status==='inactive')-(b.status==='inactive')||String(a.name).localeCompare(String(b.name))});
    var w=weekRange(0),es=entries().filter(function(e){return e.date>=w[0]&&e.date<=w[1]});
    var h='';
    if(S.person)return personForm();
    function rowP(p){
      var mine=es.filter(function(e){return String(e.helperId)===String(p.id)}),hh=mine.reduce(function(n,e){return n+hoursOf(e)},0),pp=mine.reduce(function(n,e){return n+payOf(e,p)},0),off=p.status==='inactive',c=S.confirm==='p:'+p.id;
      return '<div class="item"><div class="ava'+(off?' off':'')+'">'+esc(String(p.name||'?').trim().charAt(0).toUpperCase())+'</div><div class="main"><b>'+esc(p.name)+(off?'<span class="tag">'+T('inactive','inativo','inactivo')+'</span>':'')+'</b><small>'+money(p.rate)+(p.payType==='daily'?T('/day','/dia','/día'):T('/hour','/hora','/hora'))+(p.phone?' · '+esc(p.phone):'')+'</small>'+
        '<div class="acts"><button class="btn soft sm" data-a="editP" data-id="'+esc(p.id)+'">'+T('Edit','Editar','Editar')+'</button><button class="btn soft sm" data-a="togP" data-id="'+esc(p.id)+'">'+(off?T('Activate','Ativar','Activar'):T('Deactivate','Desativar','Desactivar'))+'</button>'+(c?'<button class="btn danger sm" data-a="delP2" data-id="'+esc(p.id)+'">'+T('Confirm delete','Confirmar exclusão','Confirmar')+'</button>':'<button class="btn soft sm" data-a="delP" data-id="'+esc(p.id)+'">'+T('Delete','Excluir','Eliminar')+'</button>')+'</div></div>'+
        '<div class="amt"><b>'+fh(hh)+'</b><small>'+money(pp)+'</small></div></div>';
    }
    var mineL=hs.filter(isMine),leadL=hs.filter(function(p){return !isMine(p)});
    h+='<div class="card"><h2>'+T('My crew','Minha equipe','Mi equipo')+' ('+mineL.length+')</h2><p class="hint">'+T('People who work with you. You log their hours in “Log hours”.','Quem trabalha com você. Você marca as horas em “Registrar horas”.','Quienes trabajan contigo. Tú registras sus horas en “Registrar horas”.')+'</p><button class="btn" data-a="newP" data-v="me">+ '+T('Add person','Adicionar pessoa','Agregar persona')+'</button><div style="height:6px"></div>';
    if(!mineL.length)h+='<div style="height:8px"></div><div class="empty">'+T('No one in your crew yet.','Ninguém na sua equipe ainda.','Nadie en tu equipo todavía.')+'</div>';
    mineL.forEach(function(p){h+=rowP(p)});
    h+='</div>';
    h+='<div class="card"><h2>'+T('Crews with a leader','Equipes com líder','Equipos con líder')+' ('+leadL.length+' '+T('people','pessoas','personas')+')</h2><p class="hint">'+T('For jobs you send a crew to and are not on site. The leader logs the hours from a link.','Para trabalhos em que você manda uma equipe e não está na obra. O líder marca as horas por um link.','Para trabajos donde envías un equipo y no estás en la obra. El líder registra las horas desde un enlace.')+'</p>'+
      '<div class="steps"><div><i>1</i><span>'+T('Add the leader and the helpers here.','Cadastre aqui o líder e os ajudantes.','Agrega aquí al líder y a los ayudantes.')+'</span></div><div><i>2</i><span>'+T('Create the crew below and choose the leader.','Crie a equipe abaixo e escolha o líder.','Crea el equipo abajo y elige al líder.')+'</span></div><div><i>3</i><span>'+T('Send the link. The hours arrive in “Log hours” for you to approve.','Envie o link. As horas chegam em “Registrar horas” para você aprovar.','Envía el enlace. Las horas llegan a “Registrar horas” para que las apruebes.')+'</span></div></div>'+
      '<button class="btn soft" data-a="newP" data-v="leader">+ '+T('Add leader or helper','Adicionar líder ou ajudante','Agregar líder o ayudante')+'</button><div style="height:6px"></div>';
    leadL.forEach(function(p){h+=rowP(p)});
    h+='</div>';
    return h;
  }
  function weekData(){
    var w=range(),all=helpers(),es=entries().filter(function(e){return e.date>=w[0]&&e.date<=w[1]}).sort(function(a,b){return a.date.localeCompare(b.date)||String(a.clockIn).localeCompare(String(b.clockIn))});
    var people={},jobsM={},th=0,tp=0,days={};
    es.forEach(function(e){var p=byId(all,e.helperId),hh=hoursOf(e),pp=payOf(e,p),k=String(e.helperId);
      (people[k]=people[k]||{p:p,id:k,h:0,pay:0,days:{},rows:[]});people[k].h+=hh;people[k].pay+=pp;people[k].days[e.date]=1;people[k].rows.push(e);
      var j=e.project||T('No job','Sem obra','Sin obra');(jobsM[j]=jobsM[j]||{h:0,pay:0});jobsM[j].h+=hh;jobsM[j].pay+=pp;th+=hh;tp+=pp;days[e.date+'|'+k]=1});
    return {w:w,es:es,people:Object.keys(people).map(function(k){return people[k]}).sort(function(a,b){return String(a.p&&a.p.name).localeCompare(String(b.p&&b.p.name))}),jobs:jobsM,th:th,tp:tp,days:Object.keys(days).length,nd:Object.keys(es.reduce(function(o,e){o[e.date]=1;return o},{})).length};
  }
  function vPayroll(){
    var d=weekData(),h='';
    h+='<div class="card"><div class="tabs" style="margin-bottom:12px">'+[['week',T('Week','Semana','Semana')],['fortnight',T('2 weeks','Quinzena','Quincena')],['month',T('Month','Mês','Mes')]].map(function(p){return '<button data-a="period" data-v="'+p[0]+'"'+(S.period===p[0]?' class="on"':'')+'>'+p[1]+'</button>'}).join('')+'</div>';
    h+='<div class="week"><button data-a="wkPrev" aria-label="Previous">‹</button><b>'+esc(fdate(d.w[0]))+' – '+esc(fdate(d.w[1]))+(periodName()?'<br><small style="font-weight:400;color:#64748b">'+periodName()+'</small>':'')+'</b><button data-a="wkNext" aria-label="Next"'+(S.off>=0?' disabled style="opacity:.35"':'')+'>›</button></div>';
    h+='<div class="preview" style="margin-top:0"><div class="kpi"><span>'+T('Hours','Horas','Horas')+'</span><b>'+fh(d.th)+'</b></div><div class="kpi"><span>'+T('Workdays','Diárias','Jornadas')+'</span><b>'+d.days+'</b></div><div class="kpi pay"><span>'+T('To pay','A pagar','A pagar')+'</span><b>'+money(d.tp)+'</b></div></div><div class="preview" style="margin-top:-6px"><div class="kpi"><span>'+T('People','Pessoas','Personas')+'</span><b>'+d.people.length+'</b></div><div class="kpi"><span>'+T('Jobs','Obras','Obras')+'</span><b>'+Object.keys(d.jobs).length+'</b></div><div class="kpi"><span>'+T('Avg / day','Média / dia','Prom. / día')+'</span><b>'+money(d.nd?d.tp/d.nd:0)+'</b></div></div>';
    h+='<button class="btn" data-a="pdf"'+(d.es.length?'':' disabled')+'>'+T('Report (PDF)','Relatório (PDF)','Informe (PDF)')+'</button></div>';
    h+='<div class="card"><h2>'+T('Pay per person','Quanto pagar a cada um','Cuánto pagar a cada uno')+'</h2><p class="hint">'+T('Tap a name to see the days.','Toque no nome para ver os dias.','Toca un nombre para ver los días.')+'</p>';
    if(!d.people.length)h+='<div class="empty">'+T('No hours logged in this period.','Nenhuma hora lançada neste período.','No hay horas registradas en este período.')+'</div>';
    d.people.forEach(function(x){var nm=x.p?x.p.name:T('Removed person','Pessoa removida','Persona eliminada'),op=S.open[x.id];
      h+='<div class="item" data-a="openP" data-id="'+esc(x.id)+'" style="cursor:pointer"><div class="ava">'+esc(String(nm).charAt(0).toUpperCase())+'</div><div class="main"><b>'+esc(nm)+'</b><small>'+nDays(Object.keys(x.days).length)+' · '+fh(x.h)+' '+(op?'▴':'▾')+'</small></div><div class="amt"><b style="color:#15803d;font-size:17px">'+money(x.pay)+'</b></div></div>';
      if(op){h+='<div class="detail">';x.rows.forEach(function(e){h+=entryRow(e,x.p,false)});h+='</div>'}});
    h+='</div>';
    var mh=0,mp=0,lh=0,lp=0;d.es.forEach(function(e){var p=byId(helpers(),e.helperId),x=hoursOf(e),y=payOf(e,p);if(e.source==='crew-link'){lh+=x;lp+=y}else{mh+=x;mp+=y}});
    h+='<div class="card"><h2>'+T('Who logged the hours','Quem marcou as horas','Quién registró las horas')+'</h2><div style="height:6px"></div><div class="item"><div class="main"><b>'+T('My crew (logged by me)','Minha equipe (marcadas por mim)','Mi equipo (registradas por mí)')+'</b><small>'+fh(mh)+'</small></div><div class="amt"><b>'+money(mp)+'</b></div></div><div class="item"><div class="main"><b>'+T('Crews with a leader','Equipes com líder','Equipos con líder')+'</b><small>'+fh(lh)+'</small></div><div class="amt"><b>'+money(lp)+'</b></div></div></div>';
    var jk=Object.keys(d.jobs);
    if(jk.length){h+='<div class="card"><h2>'+T('Labor cost per job','Custo de mão de obra por obra','Costo de mano de obra por obra')+'</h2><div style="height:6px"></div>';jk.sort().forEach(function(j){h+='<div class="item"><div class="main"><b>'+esc(j)+'</b><small>'+fh(d.jobs[j].h)+'</small></div><div class="amt"><b>'+money(d.jobs[j].pay)+'</b></div></div>'});h+='</div>'}
    return h;
  }
  function pdf(){
    var d=weekData();if(!d.es.length)return;
    var prof={};try{prof=JSON.parse(localStorage.getItem('ld_profile_v12')||localStorage.getItem('ld_profile')||'{}')||{}}catch(_){}
    var rows=d.people.map(function(x){var nm=x.p?x.p.name:'Removed';
      return '<tr class="p"><td colspan="5">'+esc(nm)+' <span>'+esc(x.p?(money(x.p.rate)+(x.p.payType==='daily'?'/day':'/hour')):'')+'</span></td><td>'+fhEn(x.h)+'</td><td>'+money(x.pay)+'</td></tr>'+
      x.rows.map(function(e){return '<tr><td>'+esc(e.date)+'</td><td>'+esc(e.project||'')+'</td><td>'+esc(e.clockIn||'')+'</td><td>'+esc(e.clockOut||'')+'</td><td>'+(Number(e.lunch)||0)+' min</td><td>'+fhEn(hoursOf(e))+'</td><td>'+money(payOf(e,x.p))+'</td></tr>'}).join('')}).join('');
    var html='<!doctype html><html><head><meta charset="utf-8"><title>Crew Time Report '+d.w[0]+'</title><style>body{font:13px/1.4 Arial,Helvetica,sans-serif;color:#111;margin:28px}h1{font-size:20px;margin:0}p{margin:2px 0 14px;color:#555}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #ddd;padding:6px 8px;text-align:left}th{background:#f3f4f6;font-size:11px;text-transform:uppercase;letter-spacing:.04em}tr.p td{background:#eef4fb;font-weight:bold}tr.p span{font-weight:normal;color:#555;margin-left:8px}td:nth-last-child(-n+2),th:nth-last-child(-n+2){text-align:right;white-space:nowrap}.tot{margin-top:16px;display:flex;gap:28px;justify-content:flex-end;font-size:15px}.tot b{font-size:18px}@media print{body{margin:12mm}}</style></head><body><h1>'+esc(prof.company||prof.name||'Crew Time Report')+'</h1><p>Crew Time Report · '+(S.period==='month'?'Month':S.period==='fortnight'?'Half-month':'Week')+' · '+esc(d.w[0])+' to '+esc(d.w[1])+'</p><table><thead><tr><th>Date</th><th>Job</th><th>In</th><th>Out</th><th>Lunch</th><th>Hours</th><th>Pay</th></tr></thead><tbody>'+rows+'</tbody></table><div class="tot"><div>Total hours <b>'+fhEn(d.th)+'</b></div><div>Total payroll <b>'+money(d.tp)+'</b></div></div><script>window.onload=function(){setTimeout(function(){window.print()},200)}<\/script></body></html>';
    var w=window.open('','_blank');
    if(!w){toast(T('Allow pop-ups to open the report.','Permita pop-ups para abrir o relatório.','Permite las ventanas emergentes para abrir el informe.'),'warn');return}
    w.document.open();w.document.write(html);w.document.close();
  }

  /* ---------- render + actions ---------- */
  function root(){return document.getElementById('dbpTeam')}
  function render(){
    var r=root();if(!r)return;
    var page=document.getElementById('crewtimePage');if(page)page.setAttribute('data-dbp-tab',S.tab);
    var act=document.activeElement,keep=act&&r.contains(act)&&(act.getAttribute('data-f')||act.getAttribute('data-p'))?{k:act.getAttribute('data-f')?'data-f':'data-p',v:act.getAttribute('data-f')||act.getAttribute('data-p'),s:act.selectionStart,e:act.selectionEnd}:null;
    var tabs=[['people',T('Team','Equipe','Equipo')],['today',T('Log hours','Registrar horas','Registrar horas')],['payroll',T('Summary','Balanço','Balance')]];
    r.innerHTML='<h1>'+T('Team','Equipe','Equipo')+'</h1><p class="sub">'+T('Your people, their hours and what to pay.','Suas pessoas, as horas delas e quanto pagar.','Tu gente, sus horas y cuánto pagar.')+'</p><div class="tabs">'+tabs.map(function(t){return '<button data-a="tab" data-v="'+t[0]+'"'+(S.tab===t[0]?' class="on"':'')+'>'+t[1]+'</button>'}).join('')+'</div>'+(S.tab==='people'?vPeople():S.tab==='payroll'?vPayroll():vToday());
    if(keep){var el=r.querySelector('['+keep.k+'="'+keep.v+'"]');if(el){try{el.focus({preventScroll:true});if(keep.s!=null&&el.setSelectionRange&&/text|tel/.test(el.type))el.setSelectionRange(keep.s,keep.e)}catch(_){}}}
  }
  function setTab(t){S.tab=t;S.confirm=null;try{localStorage.setItem(TABK,t)}catch(_){}render();if(t==='today'){try{window.ctRefreshCloudSubmissions&&window.ctRefreshCloudSubmissions()}catch(_){}}}
  function saveDay(){
    var f=S.form,hs=active(),ids=hs.filter(function(h){return S.sel[h.id]}).map(function(h){return h.id});
    if(!ids.length)return toast(T('Select at least one person.','Selecione pelo menos uma pessoa.','Selecciona al menos una persona.'),'warn');
    if(!f.cin||!f.cout)return toast(T('Enter clock in and clock out.','Informe a entrada e a saída.','Indica la entrada y la salida.'),'warn');
    if(mins(f.cin,f.cout,f.lunch)<=0)return toast(T('Check the times: total hours is zero.','Confira os horários: o total de horas deu zero.','Revisa los horarios: el total de horas es cero.'),'warn');
    var es=entries();
    if(S.editId){var e=byId(es,S.editId);if(e){e.date=S.date;e.project=String(f.project||'').trim();e.clockIn=f.cin;e.clockOut=f.cout;e.lunch=Number(f.lunch)||0}save(EK,es);S.editId=null;S.sel={};toast(T('Entry updated','Lançamento atualizado','Registro actualizado'))}
    else{var dup=0;ids.forEach(function(id){if(es.some(function(x){return x.date===S.date&&String(x.helperId)===String(id)&&x.clockIn===f.cin&&x.clockOut===f.cout})){dup++;return}es.push({id:uid(),helperId:id,date:S.date,project:String(f.project||'').trim(),clockIn:f.cin,clockOut:f.cout,lunch:Number(f.lunch)||0,notes:''})});save(EK,es);
      var n=ids.length-dup;toast(n?T('Hours saved for '+n+' people','Horas salvas para '+n+' pessoa(s)','Horas guardadas para '+n+' persona(s)'):T('These hours were already logged.','Essas horas já estavam lançadas.','Estas horas ya estaban registradas.'),n?undefined:'warn');S.sel={}}
    legacy();render();
  }
  function act(a,el){
    var id=el.getAttribute('data-id'),v=el.getAttribute('data-v'),es,hs,p,e;
    switch(a){
      case 'tab':setTab(v);break;
      case 'goPeople':setTab('people');break;
      case 'sel':S.sel[id]=!S.sel[id];render();break;
      case 'showAll':S.showAll=!S.showAll;if(!S.showAll){active().forEach(function(x){if(!isMine(x))delete S.sel[x.id]})}render();break;
      case 'selAll':hs=shown();var allOn=hs.every(function(h){return S.sel[h.id]});S.sel={};if(!allOn)hs.forEach(function(h){S.sel[h.id]=true});render();break;
      case 'lunch':S.form.lunch=Number(v)||0;render();break;
      case 'saveDay':saveDay();break;
      case 'cancelEdit':S.editId=null;S.sel={};render();break;
      case 'copyY':es=entries();var y=parse(S.date);y.setDate(y.getDate()-1);var ys=ymd(y),src=es.filter(function(x){return x.date===ys}),n=0;
        src.forEach(function(x){if(es.some(function(k){return k.date===S.date&&String(k.helperId)===String(x.helperId)&&k.clockIn===x.clockIn}))return;es.push({id:uid(),helperId:x.helperId,date:S.date,project:x.project,clockIn:x.clockIn,clockOut:x.clockOut,lunch:x.lunch,notes:''});n++});
        if(n){save(EK,es);legacy();toast(T(n+' entries copied','Copiados '+n+' lançamentos',n+' registros copiados'))}else toast(src.length?T('Already copied.','Já estava copiado.','Ya estaba copiado.'):T('Nothing was logged the day before.','Nada foi lançado no dia anterior.','No se registró nada el día anterior.'),'warn');render();break;
      case 'editE':e=byId(entries(),id);if(!e)break;S.tab='today';S.editId=e.id;S.date=e.date;S.sel={};S.sel[e.helperId]=true;S.form={project:e.project||'',cin:e.clockIn||'',cout:e.clockOut||'',lunch:Number(e.lunch)||0,notes:''};render();try{root().scrollIntoView({block:'start',behavior:'smooth'})}catch(_){}break;
      case 'delE':S.confirm='e:'+id;render();break;
      case 'delE2':saveDel(EK,entries().filter(function(x){return String(x.id)!==String(id)}));S.confirm=null;if(S.editId===id)S.editId=null;legacy();toast(T('Entry deleted','Lançamento excluído','Registro eliminado'));render();break;
      case 'newP':S.person={id:'',name:'',role:'Helper',phone:'',payType:'hourly',rate:'',logBy:el.getAttribute('data-v')==='leader'?'leader':'me'};render();break;
      case 'editP':p=byId(helpers(),id);if(p){S.person={id:p.id,name:p.name||'',role:p.role||'Helper',phone:p.phone||'',payType:p.payType||'hourly',rate:p.rate==null?'':p.rate,logBy:p.logBy==='leader'?'leader':'me'};render()}break;
      case 'cancelP':S.person=null;render();break;
      case 'saveP':p=S.person;if(!String(p.name||'').trim())return toast(T('Enter the name.','Informe o nome.','Indica el nombre.'),'warn');
        hs=helpers();var ex=p.id?byId(hs,p.id):null;
        if(ex){ex.name=String(p.name).trim();ex.role=p.role;ex.phone=p.phone;ex.payType=p.payType;ex.rate=Number(p.rate)||0;ex.logBy=p.logBy==='leader'?'leader':'me'}
        else{var nid=uid();if(S.tab==='today'&&p.logBy!=='leader')S.sel[nid]=true;hs.push({id:nid,name:String(p.name).trim(),role:p.role,phone:p.phone||'',email:'',payType:p.payType,rate:Number(p.rate)||0,schedule:'weekly',status:'active',logBy:p.logBy==='leader'?'leader':'me'})}
        save(HK,hs);S.person=null;legacy();toast(T('Person saved','Pessoa salva','Persona guardada'));render();break;
      case 'togP':hs=helpers();p=byId(hs,id);if(p){p.status=p.status==='inactive'?'active':'inactive';save(HK,hs);delete S.sel[id];legacy();render()}break;
      case 'delP':S.confirm='p:'+id;render();break;
      case 'delP2':save(HK,helpers().filter(function(x){return String(x.id)!==String(id)}));S.confirm=null;delete S.sel[id];legacy();toast(T('Person deleted. Past hours are kept.','Pessoa excluída. As horas já lançadas foram mantidas.','Persona eliminada. Las horas registradas se mantienen.'));render();break;
      case 'wkPrev':S.off--;S.open={};render();break;
      case 'wkNext':if(S.off<0){S.off++;S.open={};render()}break;
      case 'period':S.period=v;S.off=0;S.open={};try{localStorage.setItem('dbproTeamV2Period',v)}catch(_){}render();break;
      case 'openP':S.open[id]=!S.open[id];render();break;
      case 'pdf':pdf();break;
    }
  }
  function onClick(ev){var el=ev.target.closest('[data-a]');if(!el||!root().contains(el))return;
    var inner=ev.target.closest('button[data-a]');if(inner&&inner!==el)el=inner;
    if(el.disabled)return;ev.preventDefault();act(el.getAttribute('data-a'),el)}
  function onInput(ev){var t=ev.target,f=t.getAttribute('data-f'),p=t.getAttribute('data-p');
    if(f){if(f==='date'){if(t.value){S.date=t.value;if(ev.type==='change')render()}}else{S.form[f]=t.value;if(f!=='project'&&ev.type==='change')render();else if(f!=='project')updPreview()}}
    else if(p&&S.person){S.person[p]=t.value}}
  function updPreview(){var r=root();if(!r)return;var f=S.form,hs=active(),ids=hs.filter(function(h){return S.sel[h.id]}),pay=0;ids.forEach(function(h){pay+=payOf({clockIn:f.cin,clockOut:f.cout,lunch:f.lunch},h)});var k=r.querySelectorAll('.card:first-of-type .preview .kpi b');if(k.length===3){k[1].textContent=fh(mins(f.cin,f.cout,f.lunch)/60);k[2].textContent=money(pay)}}

  function mount(){
    var page=document.getElementById('crewtimePage');if(!page)return false;
    css();
    var r=root();
    if(!r){r=document.createElement('section');r.id='dbpTeam';r.setAttribute('translate','no');r.setAttribute('data-no-auto-translate','1');
      r.addEventListener('click',onClick);r.addEventListener('input',onInput);r.addEventListener('change',onInput);
      var back=page.querySelector(':scope>.dbpro-team-back-wrap');
      if(back&&back.nextSibling)page.insertBefore(r,back.nextSibling);else page.insertBefore(r,page.firstChild);
      try{var t=localStorage.getItem(TABK);if(t==='today'||t==='people'||t==='payroll')S.tab=t;var pr=localStorage.getItem('dbproTeamV2Period');if(pr==='week'||pr==='fortnight'||pr==='month')S.period=pr}catch(_){}
    }
    page.classList.add('dbp-team-v2');document.body.classList.add('dbp-team-v2-on');
    render();return true;
  }
  function hookNav(){
    var o=window.ctOpenTab;
    if(typeof o==='function'&&!o.__dbpV2){var w=function(name){var r=o.apply(this,arguments);try{var m={entry:'today',team:'people',reports:'payroll',overview:'payroll'}[String(name)];if(m&&root()){S.tab=m;render()}}catch(_){}return r};w.__dbpV2=true;window.ctOpenTab=w}
    var sp=window.showPage;
    if(typeof sp==='function'&&!sp.__dbpTeamV2){var w2=function(id){var r=sp.apply(this,arguments);if(id==='crewtime'){try{S.date=S.editId?S.date:ymd(new Date());mount()}catch(_){}}return r};w2.__dbpTeamV2=true;for(var k in sp)try{w2[k]=sp[k]}catch(_){}window.showPage=w2}
  }
  function boot(){if(mount())hookNav();var n=0,iv=setInterval(function(){mount();hookNav();if(++n>12)clearInterval(iv)},500)}
  window.dbproTeamV2={render:render,setTab:setTab};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
