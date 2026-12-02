/* DB Pro v925 — Jornadas abertas com seletor interno padrão do líder */
(function(){
 'use strict';
 const HK='dbproCrewHelpersV1', EK='dbproCrewEntriesV1';
 const $=id=>document.getElementById(id);
 const load=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(_){return[]}};
 const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const lang=()=>String(localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('dbproLanguage')||document.documentElement.lang||'en').toLowerCase();
 const pt=()=>lang().startsWith('pt');
 const t=(a,b)=>pt()?a:b;
 const pad=n=>String(n).padStart(2,'0');
 const nowTime=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
 const addMinutes=(time,mins)=>{const total=(toMinutes(time)+Number(mins||0))%(24*60);return pad(Math.floor(total/60))+':'+pad(total%60)};
 const today=()=>new Date().toISOString().slice(0,10);
 const toMinutes=s=>{if(!s)return 0;const [h,m]=String(s).split(':').map(Number);return (h||0)*60+(m||0)};
 const clockLabel=s=>s||'—';
 const helperName=id=>load(HK).find(h=>String(h.id)===String(id))?.name||t('Funcionário','Employee');
 let editor=null;
 function breakMinutes(e, at=new Date()){
   let total=(Array.isArray(e.liveBreaks)?e.liveBreaks:[]).reduce((sum,b)=>sum+Math.max(0,toMinutes(b.end)-toMinutes(b.start)),0);
   if(e.liveState==='break'&&e.liveBreakStart){const n=at.getHours()*60+at.getMinutes();total+=Math.max(0,n-toMinutes(e.liveBreakStart));}
   return total;
 }
 function elapsedMinutes(e){
   const d=new Date();const n=e.clockOut?toMinutes(e.clockOut):d.getHours()*60+d.getMinutes();
   return Math.max(0,n-toMinutes(e.clockIn)-breakMinutes(e,d));
 }
 function durationLabel(mins){mins=Math.max(0,Math.floor(mins));return Math.floor(mins/60)+'h '+pad(mins%60)+'m'}
 function openEntries(){return load(EK).filter(e=>e.date===today()&&e.clockIn&&!e.clockOut&&e.liveState!=='closed')}
 function selectedIds(){return [...document.querySelectorAll('#ctTeamPicker input:checked:not(:disabled)')].map(i=>String(i.value))}
 function projectValue(){const p=$('ctProject');if(!p)return'';if(p.value==='__new__')return $('ctProjectNew')?.value.trim()||'';return String(p.value||'').trim()}
 function insertCard(){
   const pane=$('ctEntryPane');const host=pane?.querySelector('.ct-card');if(!host)return null;
   let card=$('ctLiveShiftCard');if(!card){card=document.createElement('section');card.id='ctLiveShiftCard';host.insertBefore(card,host.firstChild)}return card;
 }
 function editorMarkup(e){
   if(!editor||String(editor.id)!==String(e.id))return'';
   const type=editor.action;
   const isBreak=type==='break', isResume=type==='resume', isFinish=type==='finish';
   const title=isBreak?t('Informar início do almoço','Enter lunch start'):isResume?t('Informar retorno do almoço','Enter lunch return'):t('Informar horário de saída','Enter clock-out time');
   const label=isBreak?t('Início do almoço','Lunch start'):isResume?t('Retorno do almoço','Lunch return'):t('Saída','Clock out');
   const quick=isResume&&e.liveBreakStart?`<div class="ct-lunch-quick"><div class="ct-lunch-quick-title">${t('Duração do almoço','Lunch duration')}</div><div class="ct-lunch-options"><button type="button" data-lunch-duration="30"><b>30</b><span>${t('minutos','minutes')}</span></button><button type="button" data-lunch-duration="60"><b>1</b><span>${t('hora','hour')}</span></button><button type="button" data-lunch-custom><b>✎</b><span>${t('Personalizado','Custom')}</span></button></div><p class="ct-lunch-preview" data-lunch-preview>${t('Início do almoço','Lunch start')}: <strong>${esc(e.liveBreakStart)}</strong></p></div>`:'';
   return `<div class="ct-live-editor" data-editor-for="${esc(e.id)}"><div class="ct-live-editor-title">${title}</div>${quick}<label class="ct-live-time-label">${label}<input type="text" readonly inputmode="none" class="ct-live-time db-time-input" data-live-time data-dbpro-timepicker data-time-title="${esc(title)}" autocomplete="off" aria-label="${label}" placeholder="${t('Selecionar horário','Select time')}"></label><div class="ct-live-editor-actions"><button type="button" data-editor-cancel>${t('Cancelar','Cancel')}</button><button type="button" class="save" data-editor-save="${type}">${t('Salvar horário','Save time')}</button></div></div>`;
 }
 function render(){
   const card=insertCard();if(!card)return;
   const open=openEntries();
   const rows=open.map(e=>{
     const onBreak=e.liveState==='break';
     const breakLabel=onBreak?t('Em almoço','On break'):t('Trabalhando','Working');
     const nextBreak=onBreak
       ? `<button class="ct-live-action primary" data-action="resume">${t('Adicionar retorno','Add return time')}</button>`
       : `<button class="ct-live-action primary" data-action="break">${t('Adicionar almoço','Add lunch time')}</button>`;
     return `<article class="ct-live-row" data-entry="${esc(e.id)}"><div class="ct-live-top"><div><div class="ct-live-name">${esc(helperName(e.helperId))}</div><div class="ct-live-job">${esc(e.project||'—')}</div></div><span class="ct-live-status ${onBreak?'break':'working'}">${breakLabel}</span></div><div class="ct-live-metrics"><div class="ct-live-metric"><small>${t('Entrada','Clock in')}</small><b>${esc(clockLabel(e.clockIn))}</b></div><div class="ct-live-metric"><small>${t('Tempo atual','Elapsed')}</small><b data-live-elapsed>${durationLabel(elapsedMinutes(e))}</b></div><div class="ct-live-metric"><small>${t('Pausa','Break')}</small><b>${durationLabel(breakMinutes(e))}</b></div></div><div class="ct-live-actions">${nextBreak}<button class="ct-live-action finish" data-action="finish">${t('Adicionar saída','Add clock-out time')}</button></div>${editorMarkup(e)}</article>`;
   }).join('');
   card.innerHTML=`<div class="ct-live-head"><div><h3>${t('Jornadas em andamento','Open shifts')}</h3><p class="ct-live-sub">${t('A entrada fica aberta. Informe manualmente almoço, retorno e saída quando acontecerem.','The shift stays open. Enter lunch, return and clock-out times manually.')}</p></div>${open.length?`<span class="ct-live-count">${open.length} ${t(open.length===1?'aberta':'abertas',open.length===1?'open':'open')}</span>`:''}</div>${open.length?`<div class="ct-live-list">${rows}</div>`:`<div class="ct-live-empty">${t('Nenhuma jornada aberta hoje. Selecione as pessoas e a obra abaixo para registrar a entrada.','No open shifts today. Select employees and a job below to clock in.')}</div><button type="button" class="ct-live-start" id="ctLiveStart">${t('Registrar entrada agora','Clock in now')}</button>`}<p class="ct-live-note">${t('Escolha 30 minutos, 1 hora ou informe um horário personalizado. Nenhuma saída é salva automaticamente.','Choose 30 minutes, 1 hour, or enter a custom time. Clock-out is never saved automatically.')}</p>`;
 }
 function start(){
   const ids=selectedIds(),project=projectValue(),date=$('ctDate')?.value||today();
   if(!ids.length)return alert(t('Selecione pelo menos um funcionário.','Select at least one employee.'));
   if(!project)return alert(t('Selecione uma obra antes de registrar a entrada.','Select a job before clocking in.'));
   const existing=new Set(openEntries().map(e=>String(e.helperId)));const fresh=ids.filter(id=>!existing.has(id));
   if(!fresh.length)return alert(t('As pessoas selecionadas já possuem jornada aberta hoje.','The selected employees already have an open shift today.'));
   const entries=load(EK),groupId=(crypto.randomUUID?.()||'live'+Date.now()),clockIn=nowTime(),stamp=new Date().toISOString();
   fresh.forEach((helperId,i)=>entries.push({id:crypto.randomUUID?.()||String(Date.now()+i),groupId,helperId,date,project,clockIn,clockOut:'',lunch:0,notes:t('Jornada em andamento','Open shift'),isException:false,liveState:'working',liveBreaks:[],liveStartedAt:stamp,updatedAt:stamp}));
   save(EK,entries);window.ctRender?.();render();
 }
 function validateTime(e,action,time){
   const value=toMinutes(time), entry=toMinutes(e.clockIn);
   if(!time)return t('Informe um horário.','Enter a time.');
   if(value<entry)return t('O horário não pode ser anterior à entrada.','The time cannot be before clock-in.');
   const breaks=Array.isArray(e.liveBreaks)?e.liveBreaks:[];
   const last=breaks[breaks.length-1];
   if(action==='break'&&last?.end&&value<toMinutes(last.end))return t('O almoço não pode começar antes do retorno anterior.','Lunch cannot start before the previous return.');
   if(action==='resume'&&e.liveBreakStart&&value<toMinutes(e.liveBreakStart))return t('O retorno não pode ser anterior ao início do almoço.','Return cannot be before lunch start.');
   if(action==='finish'){
     if(e.liveState==='break')return t('Informe primeiro o horário de retorno do almoço.','Enter the lunch return time first.');
     if(last?.end&&value<toMinutes(last.end))return t('A saída não pode ser anterior ao retorno do almoço.','Clock-out cannot be before lunch return.');
   }
   return'';
 }
 function saveManual(id,action,time){
   const entries=load(EK),idx=entries.findIndex(e=>String(e.id)===String(id));if(idx<0)return;
   const e={...entries[idx]},error=validateTime(e,action,time);if(error)return alert(error);
   if(action==='break'&&e.liveState!=='break'){e.liveState='break';e.liveBreakStart=time;}
   if(action==='resume'&&e.liveState==='break'){
     e.liveBreaks=Array.isArray(e.liveBreaks)?e.liveBreaks:[];
     e.liveBreaks.push({start:e.liveBreakStart,end:time});e.liveBreakStart='';e.liveState='working';
     e.lunch=e.liveBreaks.reduce((s,b)=>s+Math.max(0,toMinutes(b.end)-toMinutes(b.start)),0);
   }
   if(action==='finish'){
     e.lunch=(Array.isArray(e.liveBreaks)?e.liveBreaks:[]).reduce((s,b)=>s+Math.max(0,toMinutes(b.end)-toMinutes(b.start)),0);
     e.clockOut=time;e.liveState='closed';e.liveClosedAt=new Date().toISOString();e.notes='';
   }
   e.updatedAt=new Date().toISOString();entries[idx]=e;save(EK,entries);editor=null;window.ctRender?.();render();
 }
 function click(ev){
   if(ev.target.closest('#ctLiveStart')){ev.preventDefault();start();return}
   if(ev.target.closest('[data-editor-cancel]')){editor=null;render();return}
   const durationBtn=ev.target.closest('[data-lunch-duration]');
   if(durationBtn){
     const row=durationBtn.closest('[data-entry]'),input=row?.querySelector('[data-live-time]'),preview=row?.querySelector('[data-lunch-preview]');
     const e=openEntries().find(x=>String(x.id)===String(row?.dataset.entry));
     if(e?.liveBreakStart&&input){
       const mins=Number(durationBtn.dataset.lunchDuration),result=addMinutes(e.liveBreakStart,mins);input.value=result;
       row.querySelectorAll('[data-lunch-duration]').forEach(b=>b.classList.toggle('selected',b===durationBtn));
       if(preview)preview.innerHTML=`${t('Retorno calculado','Calculated return')}: <strong>${esc(result)}</strong> · ${mins===60?t('1 hora','1 hour'):t('30 minutos','30 minutes')}`;
     }
     return;
   }
   const customBtn=ev.target.closest('[data-lunch-custom]');
   if(customBtn){const row=customBtn.closest('[data-entry]'),input=row?.querySelector('[data-live-time]');row?.querySelectorAll('[data-lunch-duration]').forEach(b=>b.classList.remove('selected'));input?.focus();return}
   const saveBtn=ev.target.closest('[data-editor-save]');
   if(saveBtn){const row=saveBtn.closest('[data-entry]');const input=row?.querySelector('[data-live-time]');if(row)saveManual(row.dataset.entry,saveBtn.dataset.editorSave,input?.value||'');return}
   const btn=ev.target.closest('#ctLiveShiftCard [data-action]');if(!btn)return;
   const row=btn.closest('[data-entry]');if(!row)return;
   editor={id:row.dataset.entry,action:btn.dataset.action};render();
   setTimeout(()=>document.querySelector(`[data-editor-for="${CSS.escape(String(row.dataset.entry))}"] [data-live-time]`)?.focus(),0);
 }
 function boot(){
   render();document.addEventListener('click',click);
   setInterval(()=>{document.querySelectorAll('#ctLiveShiftCard [data-entry]').forEach(row=>{const e=openEntries().find(x=>String(x.id)===String(row.dataset.entry));const out=row.querySelector('[data-live-elapsed]');if(e&&out)out.textContent=durationLabel(elapsedMinutes(e))})},30000);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
 document.addEventListener('dbpro-language-changed',render);
 const oldOpen=window.ctOpenTab;if(typeof oldOpen==='function')window.ctOpenTab=function(name){const r=oldOpen.apply(this,arguments);if(name==='entry')setTimeout(render,0);return r};
})();
