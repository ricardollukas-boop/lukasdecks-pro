/* DB Crew — app for crew leaders. Talks to the DB Pro server with the leader link (no account).
   Screens: Day (log the crew day), Sent (history and status), Messages (talk with the owner). */
(function(){
  'use strict';
  var CFG=window.DBCREW_CFG||{};
  var LS={tok:'dbcrewToken',lang:'dbcrewLang',queue:'dbcrewQueueV1',draft:'dbcrewDraftV1:',sched:'dbcrewSchedV1',seen:'dbcrewSeenV1:',name:'dbcrewName'};
  var S={tok:'',data:null,status:'loading',tab:'day',date:'',busy:false,sheet:null,openSub:null,msgText:'',photoCache:{},online:navigator.onLine,lastLoad:0,err:''};
  var app=document.getElementById('app');

  /* ---------- small helpers ---------- */
  function get(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}}
  function set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}
  function del(k){try{localStorage.removeItem(k)}catch(_){}}
  function lang(){var l=get(LS.lang,null);if(l)return l;var n=String(navigator.language||'en').slice(0,2).toLowerCase();return n==='pt'||n==='es'?n:'en'}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function today(){return ymd(new Date())}
  function addDays(s,n){var p=s.split('-').map(Number),d=new Date(p[0],p[1]-1,p[2],12);d.setDate(d.getDate()+n);return ymd(d)}
  function parse(s){var p=String(s||'').slice(0,10).split('-').map(Number);return new Date(p[0]||2000,(p[1]||1)-1,p[2]||1,12)}
  function loc(){return lang()==='pt'?'pt-BR':lang()==='es'?'es-US':'en-US'}
  function fdate(s,o){try{return parse(s).toLocaleDateString(loc(),o||{weekday:'short',month:'short',day:'numeric'})}catch(_){return s}}
  function ftime(iso){try{var d=new Date(iso);return d.toLocaleDateString(loc(),{month:'short',day:'numeric'})+' '+d.toLocaleTimeString(loc(),{hour:'numeric',minute:'2-digit'})}catch(_){return ''}}
  function uid(){try{return crypto.randomUUID()}catch(_){return 'r'+Date.now().toString(36)+Math.random().toString(36).slice(2)}}
  function toMin(t){var a=String(t||'').split(':').map(Number);return a.length<2||isNaN(a[0])?null:a[0]*60+(a[1]||0)}
  function worked(i,o,l){var a=toMin(i),b=toMin(o);if(a==null||b==null)return 0;var m=b-a;if(m<0)m+=1440;return Math.max(0,m-(Number(l)||0))}
  function absTxt(n){return n+' '+(n===1?T('absent','faltou','faltó'):T('absent','faltaram','faltaron'))}
  function fh(m){m=Math.round(m||0);return Math.floor(m/60)+'h'+(m%60?' '+String(m%60).padStart(2,'0')+'m':'')}
  function t12(t){var m=toMin(t);if(m==null)return '—';var h=Math.floor(m/60),mi=m%60,ap=h>=12?'PM':'AM',hh=h%12||12;return hh+':'+String(mi).padStart(2,'0')+' '+ap}
  function toast(msg,kind){[].forEach.call(document.querySelectorAll('.toast'),function(x){x.remove()});var el=document.createElement('div');el.className='toast'+(kind?' '+kind:'');el.textContent=msg;document.body.appendChild(el);setTimeout(function(){el.classList.add('on')},10);setTimeout(function(){el.classList.remove('on');setTimeout(function(){el.remove()},300)},3200)}

  /* ---------- server ---------- */
  function rpc(fn,args){
    if(window.DBCREW_RPC)return window.DBCREW_RPC(fn,args);
    return fetch(CFG.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'apikey':CFG.key,'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(args||{})})
      .then(function(r){return r.text().then(function(t){var d=null;try{d=t?JSON.parse(t):null}catch(_){d=t}if(!r.ok){var e=new Error((d&&d.message)||('HTTP '+r.status));e.status=r.status;e.server=true;throw e}return d})});
  }
  function netErr(e){return !(e&&e.server)}
  function load(quiet){
    if(!S.tok){S.status='nolink';render();return Promise.resolve()}
    if(!quiet&&!S.data){S.status='loading';render()}
    return rpc('dbpro_crew_open_v2',{p_token:S.tok}).then(function(d){
      if(typeof d==='string'){try{d=JSON.parse(d)}catch(_){d=null}}
      if(!d||!d.team){S.status='revoked';S.data=null;render();return}
      S.data=d;S.status='ok';S.lastLoad=Date.now();set('dbcrewCache:'+S.tok,d);if(!get('dbcrewWelcomeV1',0)&&!S.sheet){S.wi=0;S.sheet='welcome'}render();
    }).catch(function(e){
      var c=get('dbcrewCache:'+S.tok,null);
      if(c&&c.team){S.data=c;S.status='ok';S.err=T('Offline — showing the last saved data.','Sem internet — mostrando os últimos dados salvos.','Sin internet — mostrando los últimos datos guardados.')}
      else{S.status='error'}
      render();
    });
  }

  /* ---------- offline queue (each send keeps its own id, so it is never doubled) ---------- */
  function queue(){return get(LS.queue,[])}
  function flush(){
    var q=queue();if(!q.length||!navigator.onLine)return Promise.resolve(0);
    var item=q[0];
    return rpc('dbpro_crew_submit_v2',{p_token:item.tok,p_payload:item.payload}).then(function(){
      set(LS.queue,queue().filter(function(x){return x.payload.client_ref!==item.payload.client_ref}));
      toast(T('Saved send went through','O envio guardado foi enviado','El envío guardado se envió'),'ok');
      return flush().then(function(n){return n+1});
    }).catch(function(e){if(!netErr(e)){set(LS.queue,queue().filter(function(x){return x.payload.client_ref!==item.payload.client_ref}));toast(T('A saved send was refused: ','Um envio guardado foi recusado: ','Un envío guardado fue rechazado: ')+e.message,'warn')}return 0});
  }

  /* ---------- the day form ---------- */
  function sched(){var s=get(LS.sched,null);return s&&s.in?s:{in:'07:00',out:'15:30',lunch:30}}
  function draftKey(){return LS.draft+S.tok+':'+S.date}
  function subFor(date){var l=(S.data&&S.data.submissions)||[];for(var i=0;i<l.length;i++)if(String(l[i].work_date).slice(0,10)===date)return l[i];return null}
  function queuedFor(date){return queue().filter(function(x){return x.tok===S.tok&&x.payload.work_date===date})[0]||null}
  function form(){
    var f=get(draftKey(),null),ms=(S.data&&S.data.members)||[];
    if(!f){
      var s=sched(),prev=subFor(S.date);
      f={project:'',other:'',in:s.in,out:s.out,lunch:s.lunch,notes:'',people:{},photos:[]};
      var jobs=(S.data&&S.data.jobs)||[];if(jobs.length===1)f.project=jobs[0];
      if(prev&&prev.status!=='approved'){f.project=prev.project||'';f.notes=prev.notes||'';
        if(jobs.indexOf(f.project)<0&&f.project){f.other=f.project;f.project='__other'}
        (prev.workers||[]).forEach(function(w){f.people[w.helper_id]={absent:!!w.absent,own:false,in:w.clock_in||s.in,out:w.clock_out||s.out,lunch:w.lunch_minutes==null?s.lunch:w.lunch_minutes}});
        ms.forEach(function(m){if(!f.people[m.helper_id])f.people[m.helper_id]={absent:true}})}
    }
    ms.forEach(function(m){var p=f.people[m.helper_id];if(!p)p=f.people[m.helper_id]={absent:false};if(p.in==null){p.in=f.in;p.out=f.out;p.lunch=f.lunch}
      p.own=p.own||(p.in!==f.in||p.out!==f.out||Number(p.lunch)!==Number(f.lunch))});
    return f;
  }
  function saveForm(f){set(draftKey(),f)}
  function personTime(f,m){var p=f.people[m.helper_id]||{};return p.own?{in:p.in,out:p.out,lunch:Number(p.lunch)||0}:{in:f.in,out:f.out,lunch:Number(f.lunch)||0}}
  function totals(f){var n=0,mins=0,abs=0;((S.data&&S.data.members)||[]).forEach(function(m){var p=f.people[m.helper_id]||{};if(p.absent){abs++;return}var t=personTime(f,m);n++;mins+=worked(t.in,t.out,t.lunch)});return {n:n,mins:mins,abs:abs}}
  function projectOf(f){return f.project==='__other'?String(f.other||'').trim():String(f.project||'').trim()}

  /* time picker: hour / minute / AM-PM selects (the same model as DB Pro) */
  function timeSel(key,val){return '<button class="tbtn" data-a="tpick" data-k="'+esc(key)+'" data-v="'+esc(val)+'">'+t12(val)+'<svg viewBox="0 0 24 24"><path d="m7 10 5 5 5-5"/></svg></button>'}
  function lunchSel(key,val){var o='<div class="lchips">';[0,15,30,45,60].forEach(function(v){o+='<button class="lc'+(Number(val)===v?' on':'')+'" data-a="lunch" data-l="'+esc(key)+'" data-v="'+v+'">'+(v?v+'m':T('None','Sem','Sin'))+'</button>'});return o+'</div>'}
  function setTime(key,val){var f=form();
    if(key==='in'||key==='out'){f[key]=val;((S.data&&S.data.members)||[]).forEach(function(m){var p=f.people[m.helper_id];if(p&&!p.own)p[key]=val})}
    else{var k=key.split(':');var p=f.people[k[1]]||(f.people[k[1]]={});p[k[2]]=val}
    saveForm(f)}
  function setLunch(l,n){var f=form();
    if(l==='all'){f.lunch=n;((S.data&&S.data.members)||[]).forEach(function(m){var p=f.people[m.helper_id];if(p&&!p.own)p.lunch=n})}else{var pid=l.slice(2);(f.people[pid]||(f.people[pid]={})).lunch=n}
    saveForm(f)}
  function tpSheet(){var t=S.tp,h='<div class="sheet-bg" data-a="close"></div><div class="sheet tp"><h2>'+(/out$/.test(t.key)?T('End time','Hora de saída','Hora de salida'):T('Start time','Hora de entrada','Hora de entrada'))+'</h2><div class="tpshow">'+t.h+':'+String(t.m).padStart(2,'0')+' <span>'+t.ap+'</span></div>';
    h+='<div class="seg ap"><button class="'+(t.ap==='AM'?'on':'')+'" data-a="tp" data-p="ap" data-v="AM">AM</button><button class="'+(t.ap==='PM'?'on':'')+'" data-a="tp" data-p="ap" data-v="PM">PM</button></div>';
    h+='<div class="lbl">'+T('Hour','Hora','Hora')+'</div><div class="grid g6">';for(var i=1;i<=12;i++)h+='<button class="'+(t.h===i?'on':'')+'" data-a="tp" data-p="h" data-v="'+i+'">'+i+'</button>';h+='</div>';
    h+='<div class="lbl">'+T('Minutes','Minutos','Minutos')+'</div><div class="grid g6">';for(var j=0;j<60;j+=5)h+='<button class="'+(t.m===j?'on':'')+'" data-a="tp" data-p="m" data-v="'+j+'">'+String(j).padStart(2,'0')+'</button>';h+='</div>';
    return h+'<button class="btn orange" data-a="tpOk">'+T('Done','Pronto','Listo')+'</button></div>'}

  /* ---------- views ---------- */
  function welcome(){var i=S.wi||0,team=(S.data&&S.data.team)||{},sl=[
    ['<svg viewBox="0 0 24 24"><path d="M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z"/></svg>',T('Log the day','Marque o dia','Marca el día'),T('Choose the day and the job, set start, lunch and end once, and mark who was absent.','Escolha o dia e a obra, coloque entrada, almoço e saída uma vez e marque quem faltou.','Elige el día y la obra, pon entrada, almuerzo y salida una vez y marca quién faltó.')],
    ['<svg viewBox="0 0 24 24"><path d="m4 12 16-8-6 16-2-7z"/></svg>',T('Send for approval','Envie para aprovação','Envía para aprobación'),T('Check the summary and send. No internet? It is saved and goes by itself later. While it waits, you can still correct it.','Confira o resumo e envie. Sem internet? Fica guardado e vai sozinho depois. Enquanto aguarda, ainda dá para corrigir.','Revisa el resumen y envía. ¿Sin internet? Se guarda y se envía solo después. Mientras espera, aún puedes corregirlo.')],
    ['<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4Z"/></svg>',T('Talk to the owner','Fale com o dono','Habla con el dueño'),T('Send messages and photos of the job. In Sent you see what was approved or rejected, and why.','Mande recados e fotos da obra. Em Envios você vê o que foi aprovado ou recusado, e o motivo.','Envía mensajes y fotos de la obra. En Envíos ves lo aprobado o rechazado, y el motivo.')]];
    var x=sl[i];return '<div class="sheet-bg"></div><div class="sheet wel">'+(i===0?'<p class="wk">'+T('Welcome','Bem-vindo','Bienvenido')+(team.leader_name?', '+esc(team.leader_name):'')+'</p>':'')+'<div class="wico">'+x[0]+'</div><h2>'+x[1]+'</h2><p>'+x[2]+'</p><div class="dots">'+sl.map(function(_,j){return '<i class="'+(j===i?'on':'')+'"></i>'}).join('')+'</div><button class="btn orange" data-a="wNext">'+(i<sl.length-1?T('Next','Próximo','Siguiente'):T('Start','Começar','Empezar'))+'</button>'+(i<sl.length-1?'<button class="btn soft" data-a="wSkip">'+T('Skip','Pular','Saltar')+'</button>':'')+'</div>'}
  function flag(){var l=lang();return '<button class="flag" data-a="lang" aria-label="'+T('Language','Idioma','Idioma')+'">'+(l==='pt'?'🇧🇷 PT':l==='es'?'🇪🇸 ES':'🇺🇸 EN')+'</button>'}
  function header(){var t=S.data&&S.data.team;
    return '<header class="top"><div class="brand"><img src="../icon-192.png" alt=""><div><b>DB Crew</b><small>'+(t?esc(t.name)+(t.leader_name?' · '+esc(t.leader_name):''):T('For crew leaders','Para líderes de equipe','Para líderes de equipo'))+'</small></div></div><div class="hact">'+(S.data?'<button class="flag q" data-a="help" aria-label="'+T('How it works','Como funciona','Cómo funciona')+'">?</button>':'')+flag()+'</div></header>'}
  function nav(){var unread=unreadCount(),q=queue().filter(function(x){return x.tok===S.tok}).length;
    function b(id,ico,lbl,badge){return '<button class="'+(S.tab===id?'on':'')+'" data-a="tab" data-v="'+id+'"><span class="ico">'+ico+'</span>'+lbl+(badge?'<i class="badge">'+badge+'</i>':'')+'</button>'}
    return '<nav class="tabs">'+b('day','<svg viewBox="0 0 24 24"><path d="M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z"/></svg>',T('Log day','Marcar dia','Marcar día'),0)+b('sent','<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',T('Sent','Envios','Envíos'),q)+b('msgs','<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4Z"/></svg>',T('Messages','Recados','Mensajes'),unread)+'</nav>'}
  function unreadCount(){if(!S.data)return 0;var seen=get(LS.seen+S.tok,'');return (S.data.notes||[]).filter(function(n){return n.from==='owner'&&String(n.created_at)>seen}).length}

  function vNoLink(){return header()+'<main><div class="card hero"><h1>'+T('Open your crew link','Abra o link da sua equipe','Abre el enlace de tu equipo')+'</h1><p>'+T('The owner sends you a link from DB Pro. Open it on this phone, or paste it here.','O dono te manda um link pelo DB Pro. Abra no celular ou cole aqui.','El dueño te envía un enlace desde DB Pro. Ábrelo en este teléfono o pégalo aquí.')+'</p><input id="pasteLink" type="url" inputmode="url" placeholder="https://…crew_invite=…"><button class="btn orange" data-a="paste">'+T('Open link','Abrir link','Abrir enlace')+'</button></div></main>'}
  function vRevoked(){return header()+'<main><div class="card hero"><h1>'+T('This link is off','Este link foi desativado','Este enlace fue desactivado')+'</h1><p>'+T('Ask the owner for a new link in DB Pro.','Peça um link novo ao dono no DB Pro.','Pide un enlace nuevo al dueño en DB Pro.')+'</p><button class="btn soft" data-a="forget">'+T('Use another link','Usar outro link','Usar otro enlace')+'</button></div></main>'}
  function vError(){return header()+'<main><div class="card hero"><h1>'+T('No connection','Sem conexão','Sin conexión')+'</h1><p>'+T('Check the internet and try again.','Verifique a internet e tente de novo.','Revisa internet e inténtalo de nuevo.')+'</p><button class="btn orange" data-a="reload">'+T('Try again','Tentar de novo','Intentar de nuevo')+'</button></div></main>'}

  function vDay(){
    var d=S.data,ms=d.members||[],jobs=d.jobs||[],f=form(),t=totals(f),prev=subFor(S.date),qd=queuedFor(S.date),tdy=today(),h='';
    var locked=prev&&prev.status==='approved';
    h+='<div class="card"><div class="lbl">'+T('Day','Dia','Día')+'</div><div class="dates">';
    [[tdy,T('Today','Hoje','Hoy')],[addDays(tdy,-1),T('Yesterday','Ontem','Ayer')]].forEach(function(x){h+='<button class="chip'+(S.date===x[0]?' on':'')+'" data-a="date" data-v="'+x[0]+'">'+x[1]+'</button>'});
    h+='<label class="chip datepick'+(S.date!==tdy&&S.date!==addDays(tdy,-1)?' on':'')+'"><svg viewBox="0 0 24 24"><path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/></svg><input type="date" id="dpick" max="'+tdy+'" min="'+addDays(tdy,-45)+'" value="'+S.date+'"></label></div>';
    h+='<p class="bigdate">'+esc(fdate(S.date,{weekday:'long',month:'long',day:'numeric'}))+'</p>';
    if(prev)h+=statusBox(prev);
    if(qd)h+='<p class="info warn">'+T('Saved on this phone. It will be sent when the internet is back.','Guardado no celular. Vai ser enviado quando a internet voltar.','Guardado en el teléfono. Se enviará cuando vuelva internet.')+'</p>';
    h+='</div>';
    if(locked)return h+'<div class="card"><p class="info">'+T('This day was approved by the owner. To change it, send a message to the owner.','Este dia já foi aprovado pelo dono. Para mudar, mande um recado para ele.','Este día ya fue aprobado por el dueño. Para cambiarlo, envíale un mensaje.')+'</p><button class="btn soft" data-a="tab" data-v="msgs">'+T('Send a message','Mandar recado','Enviar mensaje')+'</button></div>';
    /* job */
    h+='<div class="card"><div class="lbl">'+T('Job','Obra','Obra')+'</div>';
    if(jobs.length){h+='<div class="jobs">';jobs.forEach(function(j){h+='<button class="chip'+(f.project===j?' on':'')+'" data-a="job" data-v="'+esc(j)+'">'+esc(j)+'</button>'});h+='<button class="chip'+(f.project==='__other'?' on':'')+'" data-a="job" data-v="__other">'+T('Other job','Outra obra','Otra obra')+'</button></div>'}
    if(!jobs.length||f.project==='__other')h+='<input type="text" id="otherJob" maxlength="160" value="'+esc(f.other)+'" placeholder="'+T('Job name or address','Nome ou endereço da obra','Nombre o dirección de la obra')+'">';
    h+='</div>';
    /* default schedule */
    h+='<div class="card"><div class="lbl">'+T('Crew schedule','Horário da equipe','Horario del equipo')+'</div><div class="sched"><div><span>'+T('Start','Entrada','Entrada')+'</span>'+timeSel('in',f.in)+'</div><div><span>'+T('Lunch','Almoço','Almuerzo')+'</span>'+lunchSel('all',f.lunch)+'</div><div><span>'+T('End','Saída','Salida')+'</span>'+timeSel('out',f.out)+'</div></div><p class="hint">'+fh(worked(f.in,f.out,f.lunch))+' '+T('per person','por pessoa','por persona')+'</p></div>';
    /* people */
    h+='<div class="card"><div class="lbl">'+T('People','Pessoas','Personas')+' <small>'+t.n+'/'+ms.length+'</small></div>';
    if(!ms.length)h+='<p class="info">'+T('The owner has not added people to this crew yet.','O dono ainda não colocou pessoas nesta equipe.','El dueño aún no agregó personas a este equipo.')+'</p>';
    ms.forEach(function(m){var p=f.people[m.helper_id]||{},tm=personTime(f,m),id=esc(m.helper_id);
      h+='<div class="person'+(p.absent?' off':'')+'"><div class="prow"><b>'+esc(m.helper_name)+'</b><div class="seg"><button class="'+(!p.absent?'on':'')+'" data-a="pres" data-id="'+id+'" data-v="1">'+T('Worked','Trabalhou','Trabajó')+'</button><button class="'+(p.absent?'on no':'')+'" data-a="pres" data-id="'+id+'" data-v="0">'+T('Absent','Faltou','Faltó')+'</button></div></div>';
      if(!p.absent){h+='<div class="pmeta"><span>'+t12(tm.in)+' – '+t12(tm.out)+(tm.lunch?' · '+tm.lunch+' min':'')+'</span><b>'+fh(worked(tm.in,tm.out,tm.lunch))+'</b></div>';
        if(p.own)h+='<div class="own" data-own="'+id+'"><div><span>'+T('Start','Entrada','Entrada')+'</span>'+timeSel('p:'+m.helper_id+':in',p.in)+'</div><div><span>'+T('Lunch','Almoço','Almuerzo')+'</span>'+lunchSel('p:'+m.helper_id,p.lunch)+'</div><div><span>'+T('End','Saída','Salida')+'</span>'+timeSel('p:'+m.helper_id+':out',p.out)+'</div><button class="link" data-a="own" data-id="'+id+'" data-v="0">'+T('Use the crew schedule','Usar o horário da equipe','Usar el horario del equipo')+'</button></div>';
        else h+='<button class="link" data-a="own" data-id="'+id+'" data-v="1">'+T('Different time for this person','Horário diferente para esta pessoa','Horario diferente para esta persona')+'</button>'}
      h+='</div>'});
    h+='</div>';
    /* photos + notes */
    h+='<div class="card"><div class="lbl">'+T('Photos of the job (optional)','Fotos da obra (opcional)','Fotos de la obra (opcional)')+'</div><div class="photos">';
    (f.photos||[]).forEach(function(src,i){h+='<div class="ph"><img src="'+src+'" alt=""><button data-a="rmph" data-v="'+i+'" aria-label="'+T('Remove','Remover','Quitar')+'">×</button></div>'});
    if((f.photos||[]).length<6)h+='<label class="ph add"><input type="file" accept="image/*" id="addPhoto" multiple><svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/></svg><span>'+T('Add','Adicionar','Agregar')+'</span></label>';
    h+='</div><div class="lbl" style="margin-top:14px">'+T('Note for the owner (optional)','Observação para o dono (opcional)','Nota para el dueño (opcional)')+'</div><textarea id="dayNotes" maxlength="2000" rows="3" placeholder="'+T('Example: rain stopped work at 2 PM','Ex.: a chuva parou o trabalho às 2 da tarde','Ej.: la lluvia paró el trabajo a las 2 PM')+'">'+esc(f.notes)+'</textarea></div>';
    h+='<div class="sendbar"><div><b>'+fh(t.mins)+'</b><small>'+t.n+' '+T('people','pessoas','personas')+(t.abs?' · '+absTxt(t.abs):'')+'</small></div><button class="btn orange" data-a="review"'+(S.busy||!ms.length?' disabled':'')+'>'+(prev&&prev.status==='pending'?T('Send correction','Enviar correção','Enviar corrección'):T('Send for approval','Enviar para aprovação','Enviar para aprobación'))+'</button></div>';
    return h;
  }
  function statusChip(st){return st==='approved'?'<span class="st ok">'+T('Approved','Aprovado','Aprobado')+'</span>':st==='rejected'?'<span class="st no">'+T('Rejected','Recusado','Rechazado')+'</span>':'<span class="st wait">'+T('Waiting for approval','Aguardando aprovação','Esperando aprobación')+'</span>'}
  function statusBox(s){var h='<div class="stbox">'+statusChip(s.status)+'<small>'+T('Sent','Enviado','Enviado')+' '+esc(ftime(s.updated_at||s.created_at))+'</small></div>';
    if(s.review_note)h+='<p class="info'+(s.status==='rejected'?' warn':'')+'"><b>'+T('Owner:','Dono:','Dueño:')+'</b> '+esc(s.review_note)+'</p>';
    if(s.status==='pending')h+='<p class="hint">'+T('If you send again, it replaces this send.','Se enviar de novo, substitui este envio.','Si envías otra vez, reemplaza este envío.')+'</p>';
    if(s.status==='rejected')h+='<p class="hint">'+T('Fix what is needed and send again.','Corrija o que for preciso e envie de novo.','Corrige lo necesario y envía otra vez.')+'</p>';
    return h}

  function vSent(){
    var subs=(S.data.submissions||[]),q=queue().filter(function(x){return x.tok===S.tok}),h='';
    if(q.length){h+='<div class="card"><div class="lbl">'+T('Waiting for internet','Esperando internet','Esperando internet')+'</div>';q.forEach(function(x){h+='<p class="info warn">'+esc(fdate(x.payload.work_date))+' · '+esc(x.payload.project||'')+'</p>'});h+='<button class="btn soft" data-a="flush">'+T('Try to send now','Tentar enviar agora','Intentar enviar ahora')+'</button></div>'}
    var wk=weekSum(subs);
    h+='<div class="card sum"><div><small>'+T('This week','Esta semana','Esta semana')+'</small><b>'+fh(wk.mins)+'</b></div><div><small>'+T('Days sent','Dias enviados','Días enviados')+'</small><b>'+wk.days+'</b></div><div><small>'+T('Approved','Aprovados','Aprobados')+'</small><b>'+wk.ok+'</b></div></div>';
    if(!subs.length)h+='<div class="card"><p class="info">'+T('Nothing sent yet.','Nada enviado ainda.','Nada enviado todavía.')+'</p></div>';
    subs.forEach(function(s){var open=S.openSub===s.id,mins=0,abs=0;(s.workers||[]).forEach(function(w){if(w.absent)abs++;else mins+=worked(w.clock_in,w.clock_out,w.lunch_minutes)});
      h+='<div class="card sub"><button class="subh" data-a="openSub" data-id="'+esc(s.id)+'"><div><b>'+esc(fdate(s.work_date,{weekday:'short',month:'short',day:'numeric'}))+'</b><small>'+esc(s.project||T('No job','Sem obra','Sin obra'))+' · '+fh(mins)+(abs?' · '+absTxt(abs):'')+'</small></div>'+statusChip(s.status)+'</button>';
      if(s.review_note)h+='<p class="info'+(s.status==='rejected'?' warn':'')+'"><b>'+T('Owner:','Dono:','Dueño:')+'</b> '+esc(s.review_note)+'</p>';
      if(open){h+='<div class="wl">';(s.workers||[]).forEach(function(w){h+='<div class="wr'+(w.absent?' off':'')+'"><span>'+esc(w.helper_name)+'</span><span>'+(w.absent?T('Absent','Faltou','Faltó'):t12(w.clock_in)+' – '+t12(w.clock_out)+(w.lunch_minutes?' · '+w.lunch_minutes+'m':''))+'</span><b>'+(w.absent?'':fh(worked(w.clock_in,w.clock_out,w.lunch_minutes)))+'</b></div>'});h+='</div>';
        if(s.notes)h+='<p class="info">'+esc(s.notes)+'</p>';if(s.photos)h+='<p class="hint">'+s.photos+' '+T('photo(s) sent','foto(s) enviada(s)','foto(s) enviada(s)')+'</p>';
        if(s.status!=='approved')h+='<button class="btn soft" data-a="fix" data-v="'+esc(String(s.work_date).slice(0,10))+'">'+(s.status==='rejected'?T('Fix and send again','Corrigir e enviar de novo','Corregir y enviar otra vez'):T('Correct this day','Corrigir este dia','Corregir este día'))+'</button>'}
      h+='</div>'});
    return h;
  }
  function weekSum(subs){var d=new Date();d.setHours(12,0,0,0);var day=d.getDay(),mon=new Date(d);mon.setDate(d.getDate()-(day===0?6:day-1));var a=ymd(mon),r={mins:0,days:0,ok:0};
    subs.forEach(function(s){var w=String(s.work_date).slice(0,10);if(w<a)return;r.days++;if(s.status==='approved')r.ok++;(s.workers||[]).forEach(function(x){if(!x.absent)r.mins+=worked(x.clock_in,x.clock_out,x.lunch_minutes)})});return r}

  function vMsgs(){
    var ns=S.data.notes||[],h='<div class="card chat">';
    if(!ns.length)h+='<p class="info">'+T('Send a message or a photo to the owner. It shows up in DB Pro, on this crew card.','Mande um recado ou uma foto para o dono. Aparece no DB Pro, no cartão desta equipe.','Envía un mensaje o una foto al dueño. Aparece en DB Pro, en la tarjeta de este equipo.')+'</p>';
    ns.forEach(function(n){var mine=n.from==='leader';h+='<div class="bub '+(mine?'me':'them')+'"><small>'+(mine?T('You','Você','Tú'):T('Owner','Dono','Dueño'))+' · '+esc(ftime(n.created_at))+'</small>'+(n.body?'<p>'+esc(n.body)+'</p>':'')+(n.has_photo?(S.photoCache[n.id]?'<img src="'+S.photoCache[n.id]+'" alt="">':'<button class="link" data-a="ph" data-id="'+esc(n.id)+'">'+T('See photo','Ver foto','Ver foto')+'</button>'):'')+'</div>'});
    h+='</div><div class="composer"><label class="cam"><input type="file" accept="image/*" id="msgPhoto"><svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/></svg></label><textarea id="msgText" rows="1" maxlength="1000" placeholder="'+T('Message to the owner','Recado para o dono','Mensaje para el dueño')+'">'+esc(S.msgText)+'</textarea><button class="btn orange" data-a="sendMsg"'+(S.busy?' disabled':'')+'>'+T('Send','Enviar','Enviar')+'</button></div>';
    return h;
  }

  function vSheet(){
    if(!S.sheet)return '';
    if(S.sheet==='lang')return '<div class="sheet-bg" data-a="close"></div><div class="sheet"><h2>'+T('Language','Idioma','Idioma')+'</h2>'+[['en','🇺🇸 English'],['pt','🇧🇷 Português'],['es','🇪🇸 Español']].map(function(x){return '<button class="btn '+(lang()===x[0]?'orange':'soft')+'" data-a="setLang" data-v="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>';
    if(S.sheet==='review'){var f=form(),t=totals(f),ms=S.data.members||[],pj=projectOf(f),h='<div class="sheet-bg" data-a="close"></div><div class="sheet"><h2>'+T('Check before sending','Confira antes de enviar','Revisa antes de enviar')+'</h2><p class="bigdate">'+esc(fdate(S.date,{weekday:'long',month:'long',day:'numeric'}))+'</p><p class="info">'+T('Job','Obra','Obra')+': <b>'+esc(pj||T('not chosen','não escolhida','sin elegir'))+'</b></p><div class="wl">';
      ms.forEach(function(m){var p=f.people[m.helper_id]||{},tm=personTime(f,m);h+='<div class="wr'+(p.absent?' off':'')+'"><span>'+esc(m.helper_name)+'</span><span>'+(p.absent?T('Absent','Faltou','Faltó'):t12(tm.in)+' – '+t12(tm.out)+(tm.lunch?' · '+tm.lunch+'m':''))+'</span><b>'+(p.absent?'':fh(worked(tm.in,tm.out,tm.lunch)))+'</b></div>'});
      h+='</div><p class="total">'+T('Total','Total','Total')+': <b>'+fh(t.mins)+'</b> · '+t.n+' '+T('people','pessoas','personas')+((f.photos||[]).length?' · '+f.photos.length+' '+T('photo(s)','foto(s)','foto(s)'):'')+'</p>';
      if(!pj)h+='<p class="info warn">'+T('Choose the job first.','Escolha a obra primeiro.','Elige la obra primero.')+'</p>';
      if(!t.n)h+='<p class="info warn">'+T('Everyone is marked absent. Send anyway only if nobody worked.','Todos estão marcados como falta. Envie assim só se ninguém trabalhou.','Todos están marcados como ausentes. Envía así solo si nadie trabajó.')+'</p>';
      h+='<button class="btn orange" data-a="send"'+(!pj||S.busy?' disabled':'')+'>'+(S.busy?T('Sending…','Enviando…','Enviando…'):T('Send','Enviar','Enviar'))+'</button><button class="btn soft" data-a="close">'+T('Back','Voltar','Volver')+'</button></div>';return h}
    if(S.sheet==='time'&&S.tp)return tpSheet();
    if(S.sheet==='welcome')return welcome();
    return '';
  }

  function render(){
    var y=window.scrollY,h;if(S.tab==='msgs'&&S.data)markSeen();
    document.documentElement.lang=lang();
    if(S.status==='nolink')h=vNoLink();
    else if(S.status==='revoked')h=vRevoked();
    else if(S.status==='error')h=vError();
    else if(S.status==='loading'||!S.data)h=header()+'<main><div class="card hero"><div class="spin"></div><p>'+T('Opening…','Abrindo…','Abriendo…')+'</p></div></main>';
    else{h=header()+(S.err?'<div class="offline">'+esc(S.err)+'</div>':'')+(!S.online?'<div class="offline">'+T('No internet. You can fill in the day; it is sent when the internet is back.','Sem internet. Pode marcar o dia; ele é enviado quando a internet voltar.','Sin internet. Puedes marcar el día; se envía cuando vuelva internet.')+'</div>':'')+'<main class="'+S.tab+'">'+(S.tab==='sent'?vSent():S.tab==='msgs'?vMsgs():vDay())+'</main>'+nav()}
    app.innerHTML=h+vSheet();
    if(S.keepScroll)window.scrollTo(0,y);S.keepScroll=false;
    if(S.tab==='msgs'&&S.data){if(S.scrollChat){window.scrollTo(0,document.body.scrollHeight);S.scrollChat=false}}
  }
  function markSeen(){var ns=(S.data&&S.data.notes)||[],last='';ns.forEach(function(n){if(n.from==='owner'&&String(n.created_at)>last)last=String(n.created_at)});if(last&&last>get(LS.seen+S.tok,''))set(LS.seen+S.tok,last)}

  /* ---------- photos: shrink before sending ---------- */
  function shrink(file){return new Promise(function(res,rej){var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var max=1280,w=im.width,h=im.height,k=Math.min(1,max/Math.max(w,h));w=Math.round(w*k);h=Math.round(h*k);var c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);var q=.72,out=c.toDataURL('image/jpeg',q);while(out.length>550000&&q>.3){q-=.12;out=c.toDataURL('image/jpeg',q)}res(out)};im.onerror=rej;im.src=fr.result};fr.onerror=rej;fr.readAsDataURL(file)})}

  /* ---------- actions ---------- */
  function send(){
    var f=form(),pj=projectOf(f);if(!pj||S.busy)return;
    var ms=S.data.members||[];
    var payload={work_date:S.date,project:pj,notes:String(f.notes||'').trim(),submitted_by:(S.data.team&&S.data.team.leader_name)||get(LS.name,'leader'),client_ref:uid(),
      workers:ms.map(function(m){var p=f.people[m.helper_id]||{},tm=personTime(f,m);return p.absent?{helper_id:m.helper_id,helper_name:m.helper_name,absent:true}:{helper_id:m.helper_id,helper_name:m.helper_name,clock_in:tm.in,clock_out:tm.out,lunch_minutes:tm.lunch,absent:false}}),
      photos:(f.photos||[]).slice(0,6)};
    set(LS.sched,{in:f.in,out:f.out,lunch:Number(f.lunch)||0});
    S.busy=true;render();
    rpc('dbpro_crew_submit_v2',{p_token:S.tok,p_payload:payload}).then(function(r){
      del(draftKey());S.sheet=null;S.busy=false;
      toast(r&&r.replaced?T('Correction sent','Correção enviada','Corrección enviada'):T('Sent! The owner will review it.','Enviado! O dono vai conferir.','¡Enviado! El dueño lo revisará.'),'ok');
      return load(true);
    }).catch(function(e){
      S.busy=false;
      if(netErr(e)){var q=queue();q.push({tok:S.tok,payload:payload,at:Date.now()});set(LS.queue,q);del(draftKey());S.sheet=null;toast(T('No internet: saved on the phone. It goes when the internet is back.','Sem internet: guardado no celular. Vai quando a internet voltar.','Sin internet: guardado en el teléfono. Se envía cuando vuelva internet.'),'warn')}
      else toast(T('The server refused the send: ','O servidor recusou o envio: ','El servidor rechazó el envío: ')+e.message,'warn');
      render();
    });
  }
  function sendMsg(photo){
    var ta=document.getElementById('msgText'),body=ta?ta.value.trim():S.msgText.trim();if((!body&&!photo)||S.busy)return;
    S.busy=true;S.msgText=body;render();
    rpc('dbpro_crew_note_v2',{p_token:S.tok,p_body:body,p_photo:photo||null}).then(function(){S.msgText='';S.busy=false;S.scrollChat=true;return load(true)})
      .catch(function(e){S.busy=false;toast(netErr(e)?T('No internet. Try again when it is back.','Sem internet. Tente de novo quando voltar.','Sin internet. Inténtalo cuando vuelva.'):e.message,'warn');render()});
  }
  function openToken(raw){var m=String(raw||'').match(/crew_invite=([A-Za-z0-9_-]+)/)||String(raw||'').match(/^([A-Za-z0-9_-]{20,})$/);if(!m)return toast(T('That is not a crew link.','Isso não é um link de equipe.','Eso no es un enlace de equipo.'),'warn');S.tok=m[1];set(LS.tok,S.tok);S.data=null;load()}

  app.addEventListener('click',function(ev){
    var b=ev.target.closest('[data-a]');if(!b)return;var a=b.getAttribute('data-a'),v=b.getAttribute('data-v'),id=b.getAttribute('data-id'),f;
    switch(a){
      case 'lang':S.sheet='lang';render();break;
      case 'setLang':set(LS.lang,v);S.sheet=null;render();break;
      case 'close':S.sheet=null;render();break;
      case 'tab':S.tab=v;S.sheet=null;window.scrollTo(0,0);if(v==='msgs')S.scrollChat=true;render();if(Date.now()-S.lastLoad>20000)load(true);break;
      case 'date':S.date=v;render();break;
      case 'job':f=form();f.project=v;saveForm(f);S.keepScroll=true;render();break;
      case 'pres':f=form();f.people[id]=f.people[id]||{};f.people[id].absent=v==='0';saveForm(f);S.keepScroll=true;render();break;
      case 'own':f=form();var p=f.people[id]||(f.people[id]={});p.own=v==='1';if(p.own){p.in=f.in;p.out=f.out;p.lunch=f.lunch}else{p.in=f.in;p.out=f.out;p.lunch=f.lunch}saveForm(f);S.keepScroll=true;render();break;
      case 'rmph':f=form();f.photos.splice(Number(v),1);saveForm(f);S.keepScroll=true;render();break;
      case 'review':S.sheet='review';render();break;
      case 'send':send();break;
      case 'help':S.wi=0;S.sheet='welcome';render();break;
      case 'wNext':if((S.wi||0)<2){S.wi=(S.wi||0)+1;render()}else{set('dbcrewWelcomeV1',1);S.sheet=null;render()}break;
      case 'wSkip':set('dbcrewWelcomeV1',1);S.sheet=null;render();break;
      case 'tpick':var mm=toMin(v)||0,hh=Math.floor(mm/60);S.tp={key:b.getAttribute('data-k'),h:hh%12||12,m:mm%60-(mm%5),ap:hh>=12?'PM':'AM'};S.sheet='time';S.keepScroll=true;render();break;
      case 'tp':var pp=b.getAttribute('data-p');S.tp[pp]=pp==='ap'?v:Number(v);S.keepScroll=true;render();break;
      case 'tpOk':var H=S.tp.h%12+(S.tp.ap==='PM'?12:0);setTime(S.tp.key,String(H).padStart(2,'0')+':'+String(S.tp.m).padStart(2,'0'));S.sheet=null;S.tp=null;S.keepScroll=true;render();break;
      case 'lunch':setLunch(b.getAttribute('data-l'),Number(v)||0);S.keepScroll=true;render();break;
      case 'openSub':S.openSub=S.openSub===id?null:id;S.keepScroll=true;render();break;
      case 'fix':S.date=v;S.tab='day';window.scrollTo(0,0);render();break;
      case 'flush':flush().then(function(){return load(true)});break;
      case 'sendMsg':sendMsg(null);break;
      case 'ph':rpc('dbpro_crew_photo_v2',{p_token:S.tok,p_id:id}).then(function(d){if(d){S.photoCache[id]=d;S.keepScroll=true;render()}}).catch(function(){toast(T('Could not load the photo.','Não deu para abrir a foto.','No se pudo abrir la foto.'),'warn')});break;
      case 'paste':openToken((document.getElementById('pasteLink')||{}).value);break;
      case 'forget':del(LS.tok);S.tok='';S.status='nolink';render();break;
      case 'reload':load();break;
    }
  });
  app.addEventListener('change',function(ev){
    var el=ev.target,f;
    if(el.id==='dpick'){if(el.value&&el.value<=today()){S.date=el.value;render()}return}
    if(el.id==='addPhoto'){f=form();var files=[].slice.call(el.files||[],0,6-(f.photos||[]).length);Promise.all(files.map(shrink)).then(function(list){f=form();f.photos=(f.photos||[]).concat(list).slice(0,6);saveForm(f);S.keepScroll=true;render()}).catch(function(){toast(T('Could not read the photo.','Não deu para ler a foto.','No se pudo leer la foto.'),'warn')});return}
    if(el.id==='msgPhoto'){var fl=el.files&&el.files[0];if(fl)shrink(fl).then(function(d){sendMsg(d)});return}
  });
  app.addEventListener('input',function(ev){
    var el=ev.target,f;
    if(el.id==='otherJob'){f=form();f.other=el.value;if(!(S.data.jobs||[]).length)f.project='__other';saveForm(f)}
    else if(el.id==='dayNotes'){f=form();f.notes=el.value;saveForm(f)}
    else if(el.id==='msgText')S.msgText=el.value;
  });

  /* ---------- start ---------- */
  window.addEventListener('online',function(){S.online=true;flush().then(function(){return load(true)})});
  window.addEventListener('offline',function(){S.online=false;render()});
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&S.tok&&Date.now()-S.lastLoad>30000){flush().then(function(){load(true)})}});
  setInterval(function(){if(!document.hidden&&S.tok&&S.status==='ok'&&!S.sheet)load(true)},90000);
  var qs=new URLSearchParams(location.search),t=qs.get('crew_invite')||qs.get('t');
  if(t){S.tok=t;set(LS.tok,t);try{history.replaceState(null,'',location.pathname)}catch(_){}}else S.tok=get(LS.tok,'')||'';
  S.date=today();
  if('serviceWorker' in navigator&&!window.DBCREW_RPC)navigator.serviceWorker.register('sw.js').catch(function(){});
  flush().then(function(){load()});
  window.DBCREW={state:S,load:load,flush:flush};
})();
