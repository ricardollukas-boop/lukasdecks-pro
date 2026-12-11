
const $=id=>document.getElementById(id);
function parseMeasure(v){
  let s=String(v??'').trim().replace(/,/g,'.').replace(/[−–—]/g,'-');
  if(!s)return 0;
  const fractions={'¼':'1/4','½':'1/2','¾':'3/4','⅛':'1/8','⅜':'3/8','⅝':'5/8','⅞':'7/8','⅓':'1/3','⅔':'2/3'};
  s=s.replace(/[¼½¾⅛⅜⅝⅞⅓⅔]/g,ch=>' '+fractions[ch]);
  function value(raw){
    const text=String(raw||'').trim(),sign=text.startsWith('-')?-1:1;
    const result=text.replace(/^[-+]/,'').split(/\s+/).reduce((sum,part)=>{
      if(/^\d+\/\d+$/.test(part)){const [a,b]=part.split('/').map(Number);return sum+(b?a/b:0)}
      const n=Number(part);return sum+(Number.isFinite(n)?n:0);
    },0);return sign*result;
  }
  const token='([-+]?(?:\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?))';
  const ft=s.match(new RegExp(token+"\\s*(?:'|feet\\b|foot\\b|ft\\b)",'i'));
  const inch=s.match(new RegExp(token+'\\s*(?:"|inches\\b|inch\\b|in\\b)','i'));
  const total=ft||inch?value(ft?.[1])+value(inch?.[1])/12:value(s);
  return Number.isFinite(total)?Math.max(0,total):0;
}

const n=id=>{let e=$(id);return e?parseMeasure(e.value):0}, money=v=>Number(v||0).toLocaleString("en-US",{style:"currency",currency:"USD"});
const getP=()=>JSON.parse(localStorage.getItem("ld_projects_v12")||localStorage.getItem("ld_projects_v11")||"[]"), setP=x=>localStorage.setItem("ld_projects_v12",JSON.stringify(x));
const getCompanies=()=>JSON.parse(localStorage.getItem("ld_companies_v12")||"[]"), setCompanies=x=>localStorage.setItem("ld_companies_v12",JSON.stringify(x));
const getActiveCompanyId=()=>localStorage.getItem("ld_active_company_v12")||"", setActiveCompanyId=id=>localStorage.setItem("ld_active_company_v12",String(id));
const getHelpers=()=>JSON.parse(localStorage.getItem("ld_helpers_v12")||"[]"), setHelpers=x=>localStorage.setItem("ld_helpers_v12",JSON.stringify(x));
function showPage(p,el){
  const aliases={profit:"deckprofit",deckProfit:"deckprofit",actualProfit:"actualprofit",newestimate:"estimate",sketch:"drawing"};
  p=aliases[p]||p;
  const target=$(p+"Page");
  if(!target){ console.warn("DB Pro: page not found",p); p="dashboard"; }
  const finalPage=$(p+"Page"); if(!finalPage)return;
  document.querySelectorAll(".page").forEach(x=>x.classList.add("hidden"));
  finalPage.classList.remove("hidden");
  document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));
  if(el)el.classList.add("active");
  else{ const tab=[...document.querySelectorAll(".tab")].find(t=>(t.getAttribute("onclick")||"").includes("'"+p+"'")||(t.getAttribute("onclick")||"").includes('"'+p+'"')); if(tab)tab.classList.add("active"); }
  try{ if(typeof renderAll==="function")renderAll(); }catch(e){ console.error("DB Pro render error",e); }
  if(p==="drawing" && window.initDrawing)setTimeout(window.initDrawing,80);
}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function migrate(){const key="ld_privacy_clean_done_v19";if(localStorage.getItem(key)==="1")return;localStorage.removeItem("ld_settings_v11");localStorage.removeItem("lukasdecks_company_profile_v18");localStorage.removeItem("ld_companies_v12");localStorage.removeItem("ld_active_company_v12");localStorage.setItem("ld_company_migration_done_v15","1");localStorage.setItem(key,"1")}
function activeCompany(){let a=getCompanies();return a.find(c=>String(c.id)===getActiveCompanyId())||a[0]||null}
function checkCompanySetup(){}
function saveCompanyFromSetup(){}
function saveCompanyRecord(){let name=companyName.value.trim();if(!name)return appAlert("Enter company name.");let a=getCompanies(),id=companyEditId.value;if(id){let i=a.findIndex(c=>String(c.id)===id);if(i>=0)a[i]={...a[i],name,email:companyEmail.value.trim(),phone:companyPhone.value.trim(),website:companyWebsite.value.trim()}}else{let c={id:Date.now(),name,email:companyEmail.value.trim(),phone:companyPhone.value.trim(),website:companyWebsite.value.trim()};a.push(c);if(!getActiveCompanyId())setActiveCompanyId(c.id)}setCompanies(a);clearCompanyForm();companyMsg.textContent="Company saved.";renderAll();}
function clearCompanyForm(){companyEditId.value=companyName.value=companyEmail.value=companyPhone.value=companyWebsite.value=""}
function editCompany(id){let c=getCompanies().find(x=>x.id===id);if(!c)return;companyEditId.value=c.id;companyName.value=c.name;companyEmail.value=c.email||"";companyPhone.value=c.phone||"";companyWebsite.value=c.website||""}
function selectCompany(id){setActiveCompanyId(id);renderAll()}
function deleteCompany(id){appConfirm("Delete this company?",()=>{localStorage.setItem("ld_company_migration_done_v15","1");let a=getCompanies().filter(c=>c.id!==id);setCompanies(a);if(String(id)===getActiveCompanyId())setActiveCompanyId(a[0]?.id||"");renderAll()})}
function renderCompanies(){let a=getCompanies(),active=getActiveCompanyId();companiesList.innerHTML=a.length?a.map(c=>`<div class="card ${String(c.id)===active?'active-card':''}" style="margin-bottom:10px"><b>${esc(c.name)}</b><br><span class="small">${esc([c.email,c.phone,c.website].filter(Boolean).join(" • "))}</span><div class="btnrow"><button class="primary" onclick="selectCompany(${c.id})">${String(c.id)===active?'Active':'Use Company'}</button><button class="secondary" onclick="editCompany(${c.id})">Edit</button><button class="danger" onclick="deleteCompany(${c.id})">Delete</button></div></div>`).join(""):"<p class='small'>No companies saved.</p>";invoiceCompany.innerHTML=a.map(c=>`<option value="${c.id}" ${String(c.id)===active?'selected':''}>${esc(c.name)}</option>`).join("")||"<option value=''>No company</option>"}
function saveHelperRecord(){let name=helperName.value.trim(),rate=n("helperRate");if(!name)return appAlert("Enter helper name.");let a=getHelpers(),id=helperEditId.value;if(id){let i=a.findIndex(h=>String(h.id)===id);if(i>=0)a[i]={...a[i],name,rate}}else a.push({id:Date.now(),name,rate,active:true});setHelpers(a);clearHelperForm();helperMsg.textContent="Helper saved.";renderAll()}
function clearHelperForm(){helperEditId.value=helperName.value=helperRate.value=""}
function editHelper(id){let h=getHelpers().find(x=>x.id===id);if(!h)return;helperEditId.value=h.id;helperName.value=h.name;helperRate.value=h.rate}
function toggleHelper(id){let a=getHelpers();let h=a.find(x=>x.id===id);if(h)h.active=!h.active;setHelpers(a);renderAll()}
function deleteHelper(id){appConfirm("Delete this helper?",()=>{setHelpers(getHelpers().filter(h=>h.id!==id));renderAll()})}
function renderHelpers(){let a=getHelpers();helpersList.innerHTML=a.length?a.map(h=>`<div class="card ${h.active?'active-card':''}" style="margin-bottom:10px"><b>${esc(h.name)}</b><br><span class="small">${money(h.rate)}/h</span><div class="btnrow"><button class="${h.active?'primary':'secondary'}" onclick="toggleHelper(${h.id})">${h.active?'Active':'Inactive'}</button><button class="secondary" onclick="editHelper(${h.id})">Edit</button><button class="danger" onclick="deleteHelper(${h.id})">Delete</button></div></div>`).join(""):"<p class='small'>No helpers saved.</p>";let active=a.filter(h=>h.active);estimateHelpers.innerHTML=active.length?active.map(h=>`<span class="pill">${esc(h.name)} — ${money(h.rate)}/h</span>`).join(" "):"No helpers selected. Add them in Helpers."}
function activeHelperHourly(){return getHelpers().filter(h=>h.active).reduce((s,h)=>s+Number(h.rate||0),0)}
let customSides=[{name:'Side 1',len:0,fascia:true,rail:true},{name:'Side 2',len:0,fascia:true,rail:true},{name:'Side 3',len:0,fascia:true,rail:false}];
function syncCustomShape(shouldRender=true){
 const mode=$('shapeMode')?.value||'simple';
 if($('customArea')) $('customArea').readOnly=mode!=='custom'; if($('customAreaWrap')) $('customAreaWrap').classList.toggle('hidden',mode!=='custom');
 if($('customSidesBox')) $('customSidesBox').style.display=mode==='custom'?'block':'none';
 if(mode==='custom' && (!customSides||!customSides.length)) customSides=[{name:'Side 1',len:0,fascia:true,rail:true}];
 if(shouldRender) renderCustomSides();
}
function customSideTotals(){
 let fascia=0,rail=0;
 (customSides||[]).forEach(s=>{const len=parseMeasure(s.len); if(s.fascia)fascia+=len; if(s.rail)rail+=len;});
 return {fascia,rail};
}
function updateCustomSideTotals(){const t=customSideTotals(); if($('customFasciaTotal'))$('customFasciaTotal').textContent=t.fascia.toFixed(2); if($('customRailingTotal'))$('customRailingTotal').textContent=t.rail.toFixed(2);}
function renderCustomSides(){
 const box=$('customSidesList'); if(!box)return;
 box.innerHTML=(customSides||[]).map((s,i)=>`<div class="side-row"><input value="${esc(s.name||('Side '+(i+1)))}" oninput="customSides[${i}].name=this.value"><input type="text" inputmode="text" value="${esc(s.len||'')}" placeholder="LF" oninput="customSides[${i}].len=this.value;syncAutoScope();calc()"><label><input type="checkbox" ${s.fascia?'checked':''} onchange="customSides[${i}].fascia=this.checked;syncAutoScope();calc()"> Fascia</label><label><input type="checkbox" ${s.rail?'checked':''} onchange="customSides[${i}].rail=this.checked;syncAutoScope();calc()"> Railing</label><button type="button" class="danger mini-btn" onclick="removeCustomSide(${i})">X</button></div>`).join('');
 updateCustomSideTotals();
}
function addCustomSide(){customSides.push({name:'Side '+(customSides.length+1),len:0,fascia:true,rail:false});renderCustomSides();syncAutoScope();calc();}
function removeCustomSide(i){customSides.splice(i,1);renderCustomSides();syncAutoScope();calc();}
function clearCustomSides(){customSides=[];renderCustomSides();syncAutoScope();calc();}
function estimateArea(){return ($('shapeMode')?.value==='custom')?n('customArea'):(n('width')*n('length'));}
let lastAutoFascia=null,lastAutoRailing=null;
function autoPerimeter3(){let w=n("width"),l=n("length");return l+2*w;}
function autoLfValues(){
 if(($('shapeMode')?.value||'simple')==='custom'){const t=customSideTotals();return {fascia:t.fascia,rail:t.rail};}
 const v=autoPerimeter3();return {fascia:v,rail:v};
}
function useAutoFascia(){let v=autoLfValues().fascia;$('fascia').value=v?Number(v.toFixed(2)):0;lastAutoFascia=$('fascia').value;calc();}
function useAutoRailing(){let v=autoLfValues().rail;$('railing').value=v?Number(v.toFixed(2)):0;lastAutoRailing=$('railing').value;calc();}
function syncAutoScope(){
 syncCustomShape(false); let v=autoLfValues(); updateCustomSideTotals();
 if(lastAutoFascia===null || String($('fascia').value)===String(lastAutoFascia)){ $('fascia').value=v.fascia?Number(v.fascia.toFixed(2)):0; lastAutoFascia=$('fascia').value; }
 if(lastAutoRailing===null || String($('railing').value)===String(lastAutoRailing)){ $('railing').value=v.rail?Number(v.rail.toFixed(2)):0; lastAutoRailing=$('railing').value; }
}
let lastDpAutoFascia=null,lastDpAutoRailing=null;
function dpAutoLf(){let w=dpNum("dpWidth"),l=dpNum("dpLength");return l+2*w;}
function useDpAutoFascia(){let v=dpAutoLf();let el=$("dpFasciaLf");if(el){el.value=v?Number(v.toFixed(2)):0;lastDpAutoFascia=el.value;}calcDeckProfit();}
function useDpAutoRailing(){let v=dpAutoLf();let el=$("dpRailLf");if(el){el.value=v?Number(v.toFixed(2)):0;lastDpAutoRailing=el.value;}calcDeckProfit();}
function syncDpAutoScope(){
 let v=dpAutoLf(), fa=$("dpFasciaLf"), ra=$("dpRailLf");
 if(fa && (lastDpAutoFascia===null || String(fa.value)===String(lastDpAutoFascia))){fa.value=v?Number(v.toFixed(2)):0;lastDpAutoFascia=fa.value;}
 if(ra && (lastDpAutoRailing===null || String(ra.value)===String(lastDpAutoRailing))){ra.value=v?Number(v.toFixed(2)):0;lastDpAutoRailing=ra.value;}
}
function estimateInputValues(){
 const ids=["width","length","customArea","frameRate","deckRate","fascia","fasciaRate","railing","railingRate","steps","stepRate","footings","footingRate","days","hoursDay","shapeMode","fasciaMode","railingMode"];
 const values={}; ids.forEach(id=>{let el=$(id); if(el) values[id]=el.value;});
 values.customSides=JSON.parse(JSON.stringify(customSides||[]));
 values.lastAutoFascia=lastAutoFascia; values.lastAutoRailing=lastAutoRailing;
 return values;
}
function applyEstimateInputValues(values){
 values=values||{};
 if(Array.isArray(values.customSides)) customSides=JSON.parse(JSON.stringify(values.customSides));
 ["shapeMode","fasciaMode","railingMode","width","length","customArea","frameRate","deckRate","fascia","fasciaRate","railing","railingRate","steps","stepRate","footings","footingRate","days","hoursDay"].forEach(id=>{let el=$(id); if(el && values[id]!==undefined && values[id]!==null) el.value=values[id];});
 lastAutoFascia=values.lastAutoFascia??null; lastAutoRailing=values.lastAutoRailing??null;
 syncCustomShape(true); calc();
}
function calc(){syncAutoScope();let area=estimateArea(),frame=area*n("frameRate"),deck=area*n("deckRate"),fas=n("fascia")*n("fasciaRate"),rail=n("railing")*n("railingRate"),st=n("steps")*n("stepRate"),foot=n("footings")*n("footingRate"),total=frame+deck+fas+rail+st+foot,lab=activeHelperHourly()*n("hoursDay")*n("days"),prof=total-lab,ownerHours=n("hoursDay")*n("days"),hr=ownerHours?prof/ownerHours:0,marginPct=total?prof/total*100:0;areaOut.textContent=area.toFixed(2)+" sf";[["fTotal",frame],["deTotal",deck],["faTotal",fas],["rTotal",rail],["sTotal",st],["foTotal",foot],["labor",lab]].forEach(a=>$(a[0]).textContent=money(a[1]));grand.textContent=money(total);profit.textContent=money(prof);hourly.textContent=money(hr)+"/h";margin.textContent=marginPct.toFixed(1)+"%";let statusText="🔴 Low",statusClass="bad";if(total<=0){statusText="—";statusClass=""}else if(hr>=45){statusText="🟢 Good";statusClass="good"}else if(hr>=35){statusText="🟡 Acceptable";statusClass=""}profit.className=prof>=0?"good":"bad";hourly.className=statusClass;hourlyStatus.textContent=statusText;hourlyStatus.className=statusClass;margin.className=marginPct>=30?"good":"bad";return{id:Date.now(),project:(project.value||"Deck Project").trim(),jobAddress:(document.getElementById("jobAddress")?.value||"").trim(),client:(client.value||"Customer").trim(),jobCompany:(document.getElementById("jobCompany")?.value||"").trim(),companyContact:(document.getElementById("companyContact")?.value||"").trim(),contactPhone:(document.getElementById("contactPhone")?.value||"").trim(),status:status.value,area,total,labor:lab,profit:prof,hourly:hr,margin:marginPct,notes:notes.value,date:new Date().toLocaleDateString(),companyId:getActiveCompanyId(),helperIds:getHelpers().filter(h=>h.active).map(h=>h.id),photos:JSON.parse(JSON.stringify(window.currentJobPhotos||[])),inputs:estimateInputValues()}}
syncCustomShape();document.querySelectorAll("#estimatePage input,#estimatePage select,#estimatePage textarea").forEach(x=>x.addEventListener("input",()=>{calc();deckTools()}));
function saveProject(){let a=getP();let obj=calc();let editId=localStorage.getItem("ld_editing_project_v19");let wasEditing=false;if(editId){wasEditing=true;let i=a.findIndex(p=>String(p.id)===editId);if(i>=0){obj.id=a[i].id;obj.createdAt=a[i].createdAt||a[i].date;obj.updatedAt=new Date().toLocaleDateString();obj.baseTotal=a[i].baseTotalManual===true?(Number(a[i].baseTotal)||0):obj.total;obj.baseTotalManual=a[i].baseTotalManual===true;obj.extras=Array.isArray(a[i].extras)?a[i].extras:[];obj.payments=Array.isArray(a[i].payments)?a[i].payments:[];obj.photos=JSON.parse(JSON.stringify(window.currentJobPhotos||a[i].photos||[]));a[i]=obj}else{obj.createdAt=new Date().toISOString();a.unshift(obj)}localStorage.removeItem("ld_editing_project_v19")}else{obj.createdAt=new Date().toISOString();obj.baseTotal=obj.total;obj.baseTotalManual=false;obj.extras=[];obj.payments=[];a.unshift(obj)}setP(a);renderAll();resetForm();if($('status'))$('status').value="Pending";window.scrollTo({top:0,left:0,behavior:"smooth"});saveMsg.textContent=wasEditing?"Project updated successfully. Ready for the next project.":"Project saved successfully. Ready for the next project.";}
function resetForm(){localStorage.removeItem("ld_editing_project_v19");window.currentJobPhotos=[];if(window.renderJobPhotos)window.renderJobPhotos();customSides=[];["project","jobAddress","client","jobCompany","companyContact","contactPhone","notes"].forEach(id=>{let el=$(id);if(el)el.value=""});["width","length","customArea","frameRate","deckRate","fascia","fasciaRate","railing","railingRate","steps","stepRate","footings","footingRate","days","hoursDay"].forEach(id=>{let el=$(id);if(el){el.value="0";el.dispatchEvent(new Event("input",{bubbles:true}))}});if($("status"))$("status").value="Pending";if($("shapeMode"))$("shapeMode").value="simple";if($("fasciaMode"))$("fasciaMode").value="manual";if($("railingMode"))$("railingMode").value="manual";lastAutoFascia=null;lastAutoRailing=null;calc();if($("fascia"))$("fascia").value="0";if($("railing"))$("railing").value="0";calc()}

function appDialogLabels(){const lang=window.__DBPRO_ACTIVE_LANGUAGE__||localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('deckBuilderLanguageV30')||'en';const d={en:{notice:'Notice',confirm:'Confirm',cancel:'Cancel',ok:'OK',yes:'Yes'},pt:{notice:'Aviso',confirm:'Confirmar',cancel:'Cancelar',ok:'OK',yes:'Sim'},es:{notice:'Aviso',confirm:'Confirmar',cancel:'Cancelar',ok:'OK',yes:'Sí'},fr:{notice:'Avis',confirm:'Confirmer',cancel:'Annuler',ok:'OK',yes:'Oui'},it:{notice:'Avviso',confirm:'Conferma',cancel:'Annulla',ok:'OK',yes:'Sì'}};return d[lang]||d.en}
function closeAppDialog(){const m=document.getElementById('appCustomDialog');if(m)m.remove()}
function appDialog(message,opts={}){closeAppDialog();const l=appDialogLabels(),type=opts.type||'alert',title=opts.title||(type==='confirm'?l.confirm:l.notice),okText=opts.okText||(type==='confirm'?l.yes:l.ok),cancelText=opts.cancelText||l.cancel;const m=document.createElement('div');m.id='appCustomDialog';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.innerHTML=`<div class="app-dialog-backdrop" style="position:fixed;inset:0;background:rgba(15,23,42,.48);z-index:99998"></div><div class="app-dialog-card" style="position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(90vw,430px);background:#fff;color:#17212b;border-radius:22px;padding:24px;z-index:99999;box-shadow:0 24px 70px rgba(0,0,0,.28)"><div style="font-size:22px;font-weight:800;margin-bottom:12px">${esc(String(title))}</div><div style="font-size:17px;line-height:1.45;color:#4b5563;margin-bottom:22px;white-space:pre-wrap">${esc(String(message))}</div><div style="display:flex;gap:12px;justify-content:flex-end;flex-wrap:wrap">${type==='confirm'?`<button id="appDialogCancel" style="border:0;border-radius:14px;padding:13px 18px;background:#eef1f4;color:#17212b;font-weight:700;font-size:16px">${esc(cancelText)}</button>`:''}<button id="appDialogOk" style="border:0;border-radius:14px;padding:13px 18px;background:${opts.okColor||'#16803c'};color:#fff;font-weight:800;font-size:16px">${esc(okText)}</button></div></div>`;document.body.appendChild(m);const done=(v)=>{closeAppDialog();if(v&&typeof opts.onOk==='function')opts.onOk();if(!v&&typeof opts.onCancel==='function')opts.onCancel()};const c=m.querySelector('#appDialogCancel');if(c)c.onclick=()=>done(false);m.querySelector('.app-dialog-backdrop').onclick=()=> type==='confirm'?done(false):closeAppDialog();m.querySelector('#appDialogOk').onclick=()=>done(true);m.querySelector('#appDialogOk').focus()}
function appAlert(message,title){appDialog(message,{type:'alert',title})}
function appConfirm(message,onOk,title,okText,cancelText){appDialog(message,{type:'confirm',title,onOk,okText,cancelText})}

function normalizeProjectStatus(st){
  st=String(st||'Pending').trim();
  const map={'Estimate':'Pending','Approved':'In Progress','Completed':'Completed','Finalized':'Completed','Finalizing':'Finalizing','Finishing':'Finalizing','Completed & Paid':'Paid','Pago':'Paid','Pendente':'Pending','Em Progresso':'In Progress','Em processo':'In Progress','Finalizando':'Finalizing','Finalizado':'Completed'};
  return map[st]||st;
}
function projectStatusKey(p){return normalizeProjectStatus(p.status).toLowerCase().replace(/\s+/g,'-')}
function projectStatusLabel(st){st=normalizeProjectStatus(st);const lang=window.__DBPRO_ACTIVE_LANGUAGE__||localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('deckBuilderLanguageV30')||'en';const labels={
en:{'Pending':'Pending','Scheduled':'Scheduled','In Progress':'In Progress','Finalizing':'Finalizing','Completed':'Completed','Finishing':'Finalizing','Paid':'Paid'},
pt:{'Pending':'Pendente','Scheduled':'Agendado','In Progress':'Em Andamento','Finalizing':'Finalizando','Completed':'Concluído','Finishing':'Finalizando','Paid':'Pago'},
es:{'Pending':'Pendiente','Scheduled':'Programado','In Progress':'En Progreso','Finalizing':'Finalizando','Completed':'Completado','Finishing':'Finalizando','Paid':'Pagado'},
fr:{'Pending':'En attente','Scheduled':'Planifié','In Progress':'En cours','Finalizing':'Finalisation','Completed':'Terminé','Finishing':'Finalisation','Paid':'Payé'},
it:{'Pending':'In attesa','Scheduled':'Programmato','In Progress':'In corso','Finalizing':'Finalizzazione','Completed':'Completato','Finishing':'Finalizzazione','Paid':'Pagato'}
};return (labels[lang]||labels.en)[st]||st}
function projectStatusBadge(p){const st=normalizeProjectStatus(p.status);return `<span class="status-badge status-${projectStatusKey(p)}">${esc(projectStatusLabel(st))}</span>`}
function projectStatusSelect(p){
  const cur=normalizeProjectStatus(p.status);
  const opts=['Pending','Scheduled','In Progress','Finalizing','Completed','Paid'];
  const pid=esc(JSON.stringify(String(p.id)));
  const cls='status-'+projectStatusKey({status:cur});
  return `<div class="project-status-row"><select class="status-select ${cls}" data-project-id="${esc(String(p.id))}" onchange='changeProjectStatus(${pid},this.value)' oninput='changeProjectStatus(${pid},this.value)'>${opts.map(o=>`<option value="${o}" ${o===cur?'selected':''}>${esc(projectStatusLabel(o))}</option>`).join('')}</select></div>`;
}
function changeProjectStatus(id,st){
  let a=getP(),i=a.findIndex(p=>String(p.id)===String(id)); if(i<0)return;
  st=normalizeProjectStatus(st);
  if(!['Pending','Scheduled','In Progress','Finalizing','Completed','Paid'].includes(st)) st='Pending';
  if(st==='Paid'){ renderAll(); markPaid(id); return; }
  a[i].status=st; a[i].updatedAt=new Date().toLocaleDateString();
  delete a[i].paidDate; delete a[i].paidAt;
  setP(a); renderAll();
}
function financeData(p){
  const base=Number(p.baseTotal??p.total??0),extras=Array.isArray(p.extras)?p.extras:[],payments=Array.isArray(p.payments)?p.payments:[];
  const extraTotal=extras.reduce((s,x)=>s+Number(x.amount||0),0),received=payments.reduce((s,x)=>s+Number(x.amount||0),0),contractTotal=base+extraTotal;
  return {base,extras,payments,extraTotal,received,contractTotal,balance:Math.max(0,contractTotal-received),credit:Math.max(0,received-contractTotal)};
}
function financeLabels(){const lang=window.__DBPRO_ACTIVE_LANGUAGE__||localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('deckBuilderLanguageV30')||'en';const d={
en:{finance:'Finance',total:'Total',received:'Received',balance:'Balance',credit:'Credit',title:'Project Finance',base:'Original project value',edit:'Edit',amount:'Amount',receivedAmount:'Amount received',extraAmount:'Extra service amount',receivedPlaceholder:'e.g. $200.00',extraPlaceholder:'e.g. $150.00',receivedHelp:'The balance will update automatically.',extraHelp:'The project total will update automatically.',desc:'Optional note',movement:'New transaction',payment:'Payment received',extra:'Extra service',registerPayment:'Register payment',registerExtra:'Add extra service',history:'History',close:'Close',nohistory:'No financial activity yet.',paymentName:'Payment received',extraName:'Extra service',creditHelp:'Received amount is higher than the project total.'},
pt:{finance:'Financeiro',total:'Total',received:'Recebido',balance:'Saldo',credit:'Crédito',title:'Financeiro do Projeto',base:'Valor original do projeto',edit:'Editar',amount:'Valor',receivedAmount:'Valor recebido',extraAmount:'Valor do serviço extra',receivedPlaceholder:'Ex.: $200.00',extraPlaceholder:'Ex.: $150.00',receivedHelp:'O saldo será atualizado automaticamente.',extraHelp:'O total do projeto será atualizado automaticamente.',desc:'Observação opcional',movement:'Nova movimentação',payment:'Pagamento recebido',extra:'Serviço extra',registerPayment:'Registrar pagamento',registerExtra:'Adicionar serviço extra',history:'Histórico',close:'Fechar',nohistory:'Nenhuma movimentação financeira.',paymentName:'Pagamento recebido',extraName:'Serviço extra',creditHelp:'O valor recebido está acima do total do projeto.'},
es:{finance:'Finanzas',total:'Total',received:'Recibido',balance:'Saldo',credit:'Crédito',title:'Finanzas del Proyecto',base:'Valor original del proyecto',edit:'Editar',amount:'Importe',receivedAmount:'Importe recibido',extraAmount:'Importe del servicio extra',receivedPlaceholder:'Ej.: $200.00',extraPlaceholder:'Ej.: $150.00',receivedHelp:'El saldo se actualizará automáticamente.',extraHelp:'El total del proyecto se actualizará automáticamente.',desc:'Nota opcional',movement:'Nuevo movimiento',payment:'Pago recibido',extra:'Servicio extra',registerPayment:'Registrar pago',registerExtra:'Agregar servicio extra',history:'Historial',close:'Cerrar',nohistory:'Sin movimientos financieros.',paymentName:'Pago recibido',extraName:'Servicio extra',creditHelp:'El valor recibido supera el total del proyecto.'},
fr:{finance:'Finances',total:'Total',received:'Reçu',balance:'Solde',credit:'Crédit',title:'Finances du Projet',base:'Valeur initiale du projet',edit:'Modifier',amount:'Montant',receivedAmount:'Montant reçu',extraAmount:'Montant du service extra',receivedPlaceholder:'Ex. : $200.00',extraPlaceholder:'Ex. : $150.00',receivedHelp:'Le solde sera mis à jour automatiquement.',extraHelp:'Le total du projet sera mis à jour automatiquement.',desc:'Note facultative',movement:'Nouvelle opération',payment:'Paiement reçu',extra:'Service extra',registerPayment:'Enregistrer le paiement',registerExtra:'Ajouter un service extra',history:'Historique',close:'Fermer',nohistory:'Aucune activité financière.',paymentName:'Paiement reçu',extraName:'Service extra',creditHelp:'Le montant reçu est supérieur au total du projet.'},
it:{finance:'Finanze',total:'Totale',received:'Ricevuto',balance:'Saldo',credit:'Credito',title:'Finanze del Progetto',base:'Valore originale del progetto',edit:'Modifica',amount:'Importo',receivedAmount:'Importo ricevuto',extraAmount:'Importo del servizio extra',receivedPlaceholder:'Es.: $200.00',extraPlaceholder:'Es.: $150.00',receivedHelp:'Il saldo verrà aggiornato automaticamente.',extraHelp:'Il totale del progetto verrà aggiornato automaticamente.',desc:'Nota opzionale',movement:'Nuovo movimento',payment:'Pagamento ricevuto',extra:'Servizio extra',registerPayment:'Registra pagamento',registerExtra:'Aggiungi servizio extra',history:'Cronologia',close:'Chiudi',nohistory:'Nessuna attività finanziaria.',paymentName:'Pagamento ricevuto',extraName:'Servizio extra',creditHelp:'L’importo ricevuto supera il totale del progetto.'}
};return d[lang]||d.en}
function renderProjectCard(p,paidMode=false){
  p.status=normalizeProjectStatus(p.status);const key=projectStatusKey(p),f=financeData(p),L=financeLabels();
  const archived=['Completed','Paid'].includes(p.status);
  const dateLine=archived?`<span>•</span><span>${esc(p.paidDate||p.updatedAt||p.date||'—')}</span>`:'';const pid=esc(JSON.stringify(String(p.id)));
  const photoCount=Array.isArray(p.photos)?p.photos.length:0;const actions=`<div class="project-actions ${archived?'archived-actions':''}"><button class="secondary" onclick='editProject(${pid})'>Edit</button><button class="secondary" onclick='openProjectFinance(${pid})'>${esc(L.finance)}</button>${photoCount?`<button class="secondary" onclick='openProjectPhotos(${pid})'>📷 ${photoCount}</button>`:''}${archived?`<button class="secondary" onclick='duplicateProject(${pid})'>Copy</button><button class="secondary restore-project" onclick='restoreProject(${pid})'>Restore</button>`:''}<button class="danger" onclick='delP(${pid})'>Delete</button></div>`;
  return `<div class="project-card status-${key}"><div><div class="project-title">${esc(p.project)}</div><div class="project-meta"><span>${esc(p.client||'No homeowner')}</span>${p.jobAddress?`<span>•</span><span>${esc(p.jobAddress)}</span>`:''}${p.jobCompany?`<span>•</span><span>${esc(p.jobCompany)}</span>`:''}<span>•</span><span>${Number(p.area||0).toFixed(2)} sf</span>${dateLine}</div></div><div class="project-money"><b>${money(f.contractTotal)}</b><div class="project-profit ${p.profit>=0?'good':'bad'}">${money(p.profit)}<br><span class="small">${money(p.hourly)}/h</span></div></div>${projectStatusSelect(p)}<div class="project-finance"><div class="finance-chip total"><span>${esc(L.total)}</span><b>${money(f.contractTotal)}</b></div><div class="finance-chip received"><span>${esc(L.received)}</span><b>${money(f.received)}</b></div><div class="finance-chip balance"><span>${esc(f.credit>0?L.credit:L.balance)}</span><b>${money(f.credit>0?f.credit:f.balance)}</b></div></div>${actions}</div>`
}
function openProjectFinance(id){window.currentFinanceProjectId=id;const p=getP().find(x=>String(x.id)===String(id));if(!p)return;const L=financeLabels(),f=financeData(p);closeAppDialog();const activeLabel=f.credit>0?L.credit:L.balance,activeValue=f.credit>0?f.credit:f.balance,activeClass=f.credit>0?'sum-credit':'sum-balance';const m=document.createElement('div');m.id='appCustomDialog';m.innerHTML=`<div class="app-dialog-backdrop" style="position:fixed;inset:0;background:rgba(15,23,42,.52);z-index:99998"></div><div class="app-dialog-card" style="position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,540px);max-height:88vh;overflow:auto;background:#fff;color:#17212b;border-radius:24px;padding:22px;z-index:99999;box-shadow:0 24px 70px rgba(0,0,0,.28)"><div class="finance-head"><div><div class="finance-head-title">${esc(L.title)}</div><div class="finance-head-sub">${esc(p.project||'Project')}</div></div></div><div class="finance-base-row"><div><span>${esc(L.base)}</span><b>${money(f.base)}</b></div><button class="finance-edit-link" id="finEditBase">${esc(L.edit)}</button></div><div class="finance-base-editor" id="finBaseBox"><label>${esc(L.base)}</label><input id="finBase" type="number" step="0.01" min="0" value="${f.base}"></div><div class="finance-summary"><div class="sum-total"><span>${esc(L.total)}</span><b>${money(f.contractTotal)}</b></div><div class="sum-received"><span>${esc(L.received)}</span><b>${money(f.received)}</b></div><div class="${activeClass}"><span>${esc(activeLabel)}</span><b>${money(activeValue)}</b></div></div>${f.credit>0?`<p class="finance-helper">${esc(L.creditHelp)}</p>`:''}<div class="finance-section-title">${esc(L.movement)}</div><div class="finance-type-toggle"><button id="finTypePayment" class="finance-choice active" type="button" onclick="window.setFinanceMovementMode&&window.setFinanceMovementMode('payment')" ontouchend="event.preventDefault();window.setFinanceMovementMode&&window.setFinanceMovementMode('payment')">${esc(L.payment)}</button><button id="finTypeExtra" class="finance-choice" type="button" onclick="window.setFinanceMovementMode&&window.setFinanceMovementMode('extra')" ontouchend="event.preventDefault();window.setFinanceMovementMode&&window.setFinanceMovementMode('extra')">${esc(L.extra)}</button></div><div class="finance-modal-grid"><div><label id="finAmountLabel">${esc(L.receivedAmount)}</label><input id="finAmount" type="number" step="0.01" min="0" inputmode="decimal" placeholder="${esc(L.receivedPlaceholder)}"><div class="finance-helper" id="finAmountHelp">${esc(L.receivedHelp)}</div></div><div><label>${esc(L.desc)}</label><input id="finDesc" placeholder="${esc(L.desc)}"></div></div><button class="finance-primary-action" id="finSave">${esc(L.registerPayment)}</button><div class="finance-section-title">${esc(L.history)}</div><div class="finance-history">${financeHistoryHtml(f,L)}</div><button class="secondary finance-close" id="finClose">${esc(L.close)}</button></div>`;document.body.appendChild(m);let mode='payment';const setMode=(v)=>{mode=v;window.currentFinanceMovementMode=mode;const isPay=mode==='payment';const pay=m.querySelector('#finTypePayment'),extra=m.querySelector('#finTypeExtra');if(pay&&extra){pay.classList.toggle('active',isPay);extra.classList.toggle('active',!isPay)}const save=m.querySelector('#finSave'),label=m.querySelector('#finAmountLabel'),amount=m.querySelector('#finAmount'),help=m.querySelector('#finAmountHelp');if(save)save.textContent=isPay?L.registerPayment:L.registerExtra;if(label)label.textContent=isPay?L.receivedAmount:L.extraAmount;if(amount)amount.placeholder=isPay?L.receivedPlaceholder:L.extraPlaceholder;if(help)help.textContent=isPay?L.receivedHelp:L.extraHelp};m.querySelector('.app-dialog-backdrop').onclick=closeAppDialog;m.querySelector('#finClose').onclick=closeAppDialog;m.querySelector('#finEditBase').onclick=()=>m.querySelector('#finBaseBox').classList.toggle('open');m.querySelector('#finBase').onchange=()=>updateFinanceBase(id,m.querySelector('#finBase').value);window.setFinanceMovementMode=setMode;const payBtn=m.querySelector('#finTypePayment'),extraBtn=m.querySelector('#finTypeExtra');if(payBtn)payBtn.addEventListener('click',(e)=>{e.preventDefault();setMode('payment')},{passive:false});if(extraBtn)extraBtn.addEventListener('click',(e)=>{e.preventDefault();setMode('extra')},{passive:false});m.querySelector('#finSave').onclick=()=>addFinanceEntry(id,mode,m.querySelector('#finAmount').value,m.querySelector('#finDesc').value);setMode('payment')}
function financeHistoryHtml(f,L){const rows=[...f.extras.map(x=>({...x,type:'extra'})),...f.payments.map(x=>({...x,type:'payment'}))].sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')));return rows.length?rows.map(x=>`<div class="finance-entry"><span><b>${esc(x.desc||(x.type==='extra'?L.extraName:L.paymentName))}</b><br><small>${esc(x.date||'')}</small></span><b class="${x.type==='extra'?'entry-extra':'entry-payment'}">+${money(x.amount)}</b><span class="finance-entry-actions"><button type="button" onclick="editFinanceEntry(window.currentFinanceProjectId,'${x.type}','${x.id}')">Edit</button><button type="button" class="danger" onclick="deleteFinanceEntry(window.currentFinanceProjectId,'${x.type}','${x.id}')">Delete</button></span></div>`).join(''):`<p class="small">${esc(L.nohistory)}</p>`}
function updateFinanceBase(id,value){let a=getP(),p=a.find(x=>String(x.id)===String(id));if(!p)return;p.baseTotal=Math.max(0,Number(value)||0);p.baseTotalManual=true;p.updatedAt=new Date().toISOString();setP(a);renderAll();openProjectFinance(id)}
function editFinanceEntry(id,type,entryId){
  let a=getP(),p=a.find(x=>String(x.id)===String(id));if(!p)return;
  const key=type==='extra'?'extras':'payments',list=Array.isArray(p[key])?p[key]:[],entry=list.find(x=>String(x.id)===String(entryId));if(!entry)return;
  const lang=window.__DBPRO_ACTIVE_LANGUAGE__||localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('deckBuilderLanguageV30')||'en';
  const T={
    en:{title:'Edit transaction',sub:'Update the amount or note below.',amount:'Amount',desc:'Note (optional)',cancel:'Cancel',save:'Save changes',invalid:'Enter a valid amount.'},
    pt:{title:'Editar movimentação',sub:'Atualize o valor ou a observação abaixo.',amount:'Valor',desc:'Observação (opcional)',cancel:'Cancelar',save:'Salvar alterações',invalid:'Digite um valor válido.'},
    es:{title:'Editar movimiento',sub:'Actualiza el importe o la nota.',amount:'Importe',desc:'Nota (opcional)',cancel:'Cancelar',save:'Guardar cambios',invalid:'Ingresa un importe válido.'},
    fr:{title:'Modifier l’opération',sub:'Modifiez le montant ou la note.',amount:'Montant',desc:'Note (facultative)',cancel:'Annuler',save:'Enregistrer',invalid:'Saisissez un montant valide.'},
    it:{title:'Modifica movimento',sub:'Aggiorna l’importo o la nota.',amount:'Importo',desc:'Nota (opzionale)',cancel:'Annulla',save:'Salva modifiche',invalid:'Inserisci un importo valido.'}
  }[lang]||null;
  const L=T||{title:'Edit transaction',sub:'Update the amount or note below.',amount:'Amount',desc:'Note (optional)',cancel:'Cancel',save:'Save changes',invalid:'Enter a valid amount.'};
  const financeDialog=document.getElementById('appCustomDialog');if(financeDialog)financeDialog.style.display='none';
  const m=document.createElement('div');m.id='financeEditDialog';
  m.innerHTML=`<div class="fed-backdrop"></div><div class="fed-card" role="dialog" aria-modal="true" aria-labelledby="fedTitle"><div class="fed-handle"></div><div class="fed-title" id="fedTitle">${esc(L.title)}</div><div class="fed-sub">${esc(L.sub)}</div><label class="fed-label" for="fedAmount">${esc(L.amount)}</label><div class="fed-money"><span>$</span><input id="fedAmount" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(String(entry.amount||''))}"></div><div class="fed-error" id="fedError"></div><label class="fed-label" for="fedDesc">${esc(L.desc)}</label><input class="fed-input" id="fedDesc" value="${esc(String(entry.desc||''))}"><div class="fed-actions"><button type="button" class="fed-cancel">${esc(L.cancel)}</button><button type="button" class="fed-save">${esc(L.save)}</button></div></div>`;
  if(!document.getElementById('financeEditDialogStyles')){const st=document.createElement('style');st.id='financeEditDialogStyles';st.textContent=`#financeEditDialog{position:fixed;inset:0;z-index:100500;font-family:inherit}.fed-backdrop{position:absolute;inset:0;background:rgba(15,23,42,.58);backdrop-filter:blur(2px)}.fed-card{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(90vw,440px);background:#fff;color:#17212b;border-radius:24px;padding:22px;box-shadow:0 28px 80px rgba(0,0,0,.32)}.fed-handle{display:none}.fed-title{font-size:22px;font-weight:800;letter-spacing:-.02em}.fed-sub{margin:6px 0 20px;color:#667085;font-size:14px;line-height:1.4}.fed-label{display:block;margin:14px 0 7px;font-size:13px;font-weight:750;color:#344054}.fed-money{display:flex;align-items:center;border:1.5px solid #d0d5dd;border-radius:14px;background:#fff;padding:0 14px;transition:.2s}.fed-money:focus-within{border-color:#0f766e;box-shadow:0 0 0 4px rgba(15,118,110,.12)}.fed-money span{font-weight:800;color:#667085}.fed-money input{width:100%;border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;padding:14px 8px!important;font-size:18px!important;font-weight:800;color:#101828}.fed-input{width:100%;box-sizing:border-box;border:1.5px solid #d0d5dd!important;border-radius:14px!important;padding:14px!important;font-size:16px!important;outline:0}.fed-input:focus{border-color:#0f766e!important;box-shadow:0 0 0 4px rgba(15,118,110,.12)!important}.fed-error{min-height:18px;margin-top:5px;color:#b42318;font-size:12px;font-weight:700}.fed-actions{display:grid;grid-template-columns:1fr 1.35fr;gap:10px;margin-top:22px}.fed-actions button{min-height:50px;border-radius:14px;font-size:15px;font-weight:800}.fed-cancel{background:#f2f4f7;border:1px solid #e4e7ec;color:#344054}.fed-save{background:#0f766e;border:1px solid #0f766e;color:#fff}@media(max-width:600px){.fed-card{top:auto;bottom:0;transform:translateX(-50%);width:100%;box-sizing:border-box;border-radius:26px 26px 0 0;padding:14px 20px calc(20px + env(safe-area-inset-bottom))}.fed-handle{display:block;width:42px;height:5px;border-radius:9px;background:#d0d5dd;margin:0 auto 16px}.fed-title{font-size:21px}.fed-actions{grid-template-columns:1fr 1.25fr}}`;document.head.appendChild(st)}
  document.body.appendChild(m);
  const amount=m.querySelector('#fedAmount'),desc=m.querySelector('#fedDesc'),err=m.querySelector('#fedError');
  const close=()=>{m.remove();if(financeDialog)financeDialog.style.display=''};
  const save=()=>{const n=Number(amount.value);if(!(n>0)){err.textContent=L.invalid;amount.focus();return}entry.amount=n;entry.desc=String(desc.value||'').trim();entry.updatedAt=new Date().toISOString();p.updatedAt=new Date().toISOString();setP(a);m.remove();renderAll();openProjectFinance(id)};
  m.querySelector('.fed-backdrop').onclick=close;m.querySelector('.fed-cancel').onclick=close;m.querySelector('.fed-save').onclick=save;
  amount.addEventListener('keydown',e=>{if(e.key==='Enter')save();if(e.key==='Escape')close()});desc.addEventListener('keydown',e=>{if(e.key==='Enter')save();if(e.key==='Escape')close()});
  setTimeout(()=>{amount.focus();amount.select()},80);
}
function deleteFinanceEntry(id,type,entryId){appConfirm('Delete this financial entry?',()=>{let a=getP(),p=a.find(x=>String(x.id)===String(id));if(!p)return;const key=type==='extra'?'extras':'payments';p[key]=(Array.isArray(p[key])?p[key]:[]).filter(x=>String(x.id)!==String(entryId));p.updatedAt=new Date().toISOString();setP(a);renderAll();openProjectFinance(id)})}
function addFinanceEntry(id,type,amount,desc){amount=Number(amount);if(!(amount>0)){appAlert((appDialogLabels().notice==='Aviso'?'Digite um valor maior que zero.':'Enter an amount greater than zero.'));return;}let a=getP(),p=a.find(x=>String(x.id)===String(id));if(!p)return;if(p.baseTotal==null)p.baseTotal=Number(p.total||0);const entry={id:Date.now(),amount,desc:String(desc||'').trim(),date:new Date().toLocaleDateString(),at:new Date().toISOString()};if(type==='extra'){p.extras=Array.isArray(p.extras)?p.extras:[];p.extras.push(entry)}else{p.payments=Array.isArray(p.payments)?p.payments:[];p.payments.push(entry)}p.updatedAt=new Date().toISOString();setP(a);renderAll();openProjectFinance(id)}
function renderProjectGroup(title,status,items){
  if(!items.length)return '';
  const key=status.toLowerCase().replace(/\s+/g,'-');
  return `<div class="project-group status-${key}"><div class="project-group-head"><h3>${esc(title)}</h3><span class="project-count">${items.length}</span></div>${items.map(p=>renderProjectCard(p,status==='Paid')).join('')}</div>`;
}
function renderProjects(){
  let all=getP();all.forEach(p=>p.status=normalizeProjectStatus(p.status));
  const activeGroups=[[projectStatusLabel('Pending'),'Pending'],[projectStatusLabel('Scheduled'),'Scheduled'],[projectStatusLabel('In Progress'),'In Progress'],[projectStatusLabel('Finalizing'),'Finalizing']];
  const activeHtml=activeGroups.map(([title,st])=>renderProjectGroup(title,st,all.filter(p=>p.status===st))).join('');
  projectTable.innerHTML=activeHtml?`<div class="project-section">${activeHtml}</div>`:"<p class='small'>No active projects.</p>";
  let box=document.getElementById('paidProjectTable');
  if(box){
    const archivedGroups=[[projectStatusLabel('Completed'),'Completed'],[projectStatusLabel('Paid'),'Paid']];
    const archivedHtml=archivedGroups.map(([title,st])=>renderProjectGroup(title,st,all.filter(p=>p.status===st))).join('');
    box.innerHTML=archivedHtml?`<div class="project-section archived-project-section">${archivedHtml}</div>`:"<p class='small'>No archived projects yet.</p>";
  }
}
function dashLang(){const lang=window.__DBPRO_ACTIVE_LANGUAGE__||window.__DBPRO_ACTIVE_LANGUAGE__||localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('deckBuilderLanguageV30')||'en';const d={en:{active:'Active jobs',status:'Project Status',quick:'Quick Actions',recent:'Recent Projects',none:'No saved projects yet.',customer:'No customer',pending:'Pending',scheduled:'Scheduled',progress:'In Progress',finalizing:'Finalizing',completed:'Completed',paid:'Paid'},pt:{active:'Projetos ativos',status:'Status dos Projetos',quick:'Ações Rápidas',recent:'Projetos Recentes',none:'Nenhum projeto salvo ainda.',customer:'Sem cliente',pending:'Pendente',scheduled:'Agendado',progress:'Em andamento',finalizing:'Finalizando',completed:'Finalizado',paid:'Pago'},es:{active:'Proyectos activos',status:'Estado de Proyectos',quick:'Acciones Rápidas',recent:'Proyectos Recientes',none:'No hay proyectos guardados.',customer:'Sin cliente',pending:'Pendiente',scheduled:'Programado',progress:'En progreso',finalizing:'Finalizando',completed:'Finalizado',paid:'Pagado'},fr:{active:'Projets actifs',status:'Statut des projets',quick:'Actions rapides',recent:'Projets récents',none:'Aucun projet enregistré.',customer:'Aucun client',pending:'En attente',scheduled:'Planifié',progress:'En cours',finalizing:'Finalisation',completed:'Terminé',paid:'Payé'},it:{active:'Lavori attivi',status:'Stato dei progetti',quick:'Azioni rapide',recent:'Progetti recenti',none:'Nessun progetto salvato.',customer:'Nessun cliente',pending:'In attesa',scheduled:'Programmato',progress:'In corso',finalizing:'In finalizzazione',completed:'Completato',paid:'Pagato'}};return d[lang]||d.en}
function renderDashboard(){let a=getP();a.forEach(p=>p.status=normalizeProjectStatus(p.status));let sales=a.reduce((s,p)=>s+Number((financeData(p).contractTotal)||p.total||0),0),received=a.reduce((s,p)=>s+Number((financeData(p).received)||0),0),remaining=a.reduce((s,p)=>s+Math.max(0,Number((financeData(p).balance)||0)),0);const L=dashLang();if($('dashActiveHint'))$('dashActiveHint').textContent=L.active;dProjects.textContent=a.length;dSales.textContent=money(sales);dProfit.textContent=money(remaining||sales-received);dAvg.textContent=money(a.length?sales/a.length:0);const counts={Pending:0,Scheduled:0,'In Progress':0,Finalizing:0,Completed:0,Paid:0};a.forEach(p=>{if(counts[p.status]!=null)counts[p.status]++});const sg=$('dashStatusGrid');if(sg){try{sg.setAttribute('data-no-auto-translate','1')}catch(e){}sg.innerHTML=[['pending',L.pending,counts.Pending],['scheduled',L.scheduled,counts.Scheduled],['in-progress',L.progress,counts['In Progress']],['finalizing',L.finalizing,counts.Finalizing],['completed',L.completed,counts.Completed],['paid',L.paid,counts.Paid]].map(x=>`<div class="status-tile status-${x[0]}"><span><i class="status-dot ${x[0]}"></i>${esc(x[1])}</span><b>${x[2]}</b></div>`).join('')}
recent.innerHTML=a.slice(0,5).map(p=>{const f=financeData(p),pid=esc(String(p.id));return `<div class="dash-project-row" data-project-id="${pid}" role="button" tabindex="0" aria-label="${esc((p.project||'Project')+' — '+projectStatusLabel(p.status))}"><div><strong>${esc(p.project||'Project')}</strong><div class="dash-project-meta"><span>${esc(p.client||L.customer)}</span><span>•</span><span>${Number(p.area||0).toFixed(2)} sf</span><span>•</span><span>${esc(projectStatusLabel(p.status))}</span></div></div><div class="dash-project-money">${money(f.contractTotal||p.total||0)}</div><span class="dash-project-arrow" aria-hidden="true">›</span></div>`}).join('')||`<div class="dash-empty">${esc(L.none)}</div>`;recent.querySelectorAll('.dash-project-row').forEach(row=>{const open=()=>editProject(row.dataset.projectId);row.onclick=open;row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}}})}
function renderInvoiceSelect(){let a=getP(),cur=invoiceProject.value;invoiceProject.innerHTML=a.map(p=>`<option value="${p.id}">${esc(p.project)} — ${esc(p.client)}</option>`).join("")||"<option value=''>No saved project</option>";if(cur&&a.some(p=>String(p.id)===cur))invoiceProject.value=cur;loadInvoiceProject(false)}
function loadInvoiceProject(){let p=getP().find(x=>String(x.id)===invoiceProject.value);if(p){invoiceCustomerName.value=p.client||"";invoiceProjectName.value=p.project||"";if($('amountPaid'))$('amountPaid').value=financeData(p).received||0}renderInvoice()}
function renderInvoice(){applyProfileToDocs();let p=getP().find(x=>String(x.id)===invoiceProject.value),s=activeCompany();let prof=getProfile();invCompany.textContent=prof.company||s?.name||"Your Company";invContact.textContent=[prof.email||s?.email,prof.phone||s?.phone,prof.address,prof.website||s?.website].filter(Boolean).join(" • ");invNum.textContent="Invoice #"+invoiceNumber.value;invDate.textContent=new Date().toLocaleDateString();let customer=invoiceCustomerName.value.trim()||(p&&p.client)||"Customer",projectName=invoiceProjectName.value.trim()||(p&&p.project)||"Project",paid=n("amountPaid"),invoiceTotal=0;invClient.textContent=customer;invProject.textContent=projectName;if(!p){invDescription.textContent="Labor / deck construction";invAmount.textContent=invTotal.textContent="$0.00";invPaid.textContent=money(paid);invBalance.textContent="$0.00";return}const fin=financeData(p);invoiceTotal=fin.contractTotal;paid=fin.received;if($('amountPaid'))$('amountPaid').value=paid||0;invDescription.textContent=p.notes||("Labor / deck construction — "+projectName+" — "+Number(p.area||0).toFixed(2)+" sf");invAmount.textContent=money(invoiceTotal);invTotal.textContent=money(invoiceTotal);invPaid.textContent=money(paid);invBalance.textContent=money(Math.max(0,invoiceTotal-paid))}

function editProject(id){let p=getP().find(x=>String(x.id)===String(id));if(!p)return;localStorage.setItem("ld_editing_project_v19",String(id));project.value=p.project||"";if(document.getElementById("jobAddress"))jobAddress.value=p.jobAddress||"";client.value=p.client||"";if(document.getElementById("jobCompany"))jobCompany.value=p.jobCompany||"";if(document.getElementById("companyContact"))companyContact.value=p.companyContact||"";if(document.getElementById("contactPhone"))contactPhone.value=p.contactPhone||"";status.value=normalizeProjectStatus(p.status||"Pending");notes.value=p.notes||"";window.currentJobPhotos=JSON.parse(JSON.stringify(Array.isArray(p.photos)?p.photos:[]));if(window.renderJobPhotos)window.renderJobPhotos();showPage('estimate',document.querySelector('.tab[onclick*="estimate"]')||document.querySelectorAll('.tab')[1]);if(p.inputs){applyEstimateInputValues(p.inputs);saveMsg.textContent="Editing saved project. All saved values are ready to edit.";return}/* Legacy projects (saved before full input snapshots existed): never erase or change the current form. */calc();saveMsg.textContent="Older saved project: name, customer and status loaded. Original field values were not stored by that older version, so current measurements were preserved instead of being erased."}
function duplicateProject(id){let a=getP(),p=a.find(x=>String(x.id)===String(id));if(!p)return;let copy={...p,id:Date.now(),project:(p.project||'Project')+' Copy',status:'Pending',extras:JSON.parse(JSON.stringify(p.extras||[])),payments:[],date:new Date().toLocaleDateString(),createdAt:new Date().toISOString()};a.unshift(copy);setP(a);renderAll()}
function paidConfirmText(){const lang=window.__DBPRO_ACTIVE_LANGUAGE__||localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('deckBuilderLanguageV30')||'en';const msg='Is this project complete and ready to be marked as paid?';const dict={pt:'Este projeto está concluído e pronto para ser marcado como pago?',es:'¿Este proyecto está terminado y listo para marcarse como pagado?',fr:'Ce projet est-il terminé et prêt à être marqué comme payé ?',it:'Questo progetto è completato e pronto per essere contrassegnato come pagato?'};return dict[lang]||msg}
function paidConfirmLabels(){const lang=window.__DBPRO_ACTIVE_LANGUAGE__||localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('deckBuilderLanguageV30')||'en';const d={en:['Confirm completion','Cancel','Yes, completed'],pt:['Confirmar conclusão','Cancelar','Sim, concluído'],es:['Confirmar finalización','Cancelar','Sí, finalizado'],fr:['Confirmer la fin','Annuler','Oui, terminé'],it:['Conferma completamento','Annulla','Sì, completato']};return d[lang]||d.en}
function closePaidConfirm(){closeAppDialog()}
function markPaid(id){let a=getP(),p=a.find(x=>String(x.id)===String(id));if(!p)return;const labels=paidConfirmLabels();appConfirm(paidConfirmText(),()=>{let list=getP(),proj=list.find(x=>String(x.id)===String(id));if(!proj)return;proj.status='Paid';proj.paidDate=new Date().toLocaleDateString();proj.paidAt=new Date().toISOString();setP(list);renderAll()},labels[0],labels[2],labels[1])}
function restoreProject(id){let a=getP(),p=a.find(x=>String(x.id)===String(id));if(!p)return;p.status='Finalizing';p.updatedAt=new Date().toLocaleDateString();delete p.paidDate;delete p.paidAt;setP(a);renderAll()}
function exportBackup(){let data={app:'Deck Builder Pro',version:'v196.2',exportedAt:new Date().toISOString(),projects:getP(),companies:getCompanies(),helpers:getHelpers(),profile:getProfile()};let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));link.download='db-pro-backup-v196.2.json';link.click()}
function importBackup(e){let f=e.target.files&&e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let d=JSON.parse(r.result);if(d.projects)setP(d.projects);if(d.companies)setCompanies(d.companies);if(d.helpers)setHelpers(d.helpers);if(d.profile)localStorage.setItem(PROFILE_KEY,JSON.stringify(d.profile));appAlert('Backup imported successfully.');loadProfile();renderAll()}catch(err){appAlert('Invalid backup file.')}};r.readAsText(f);e.target.value=''}
function delP(id){
  const target=String(id);
  const remove=()=>{
    const before=getP();
    const after=before.filter(p=>String(p.id)!==target);
    setP(after);
    localStorage.removeItem('ld_editing_project_v19');
    renderAll();
    if(before.length===after.length && typeof appAlert==='function')appAlert('Project was not found or was already deleted.');
  };
  if(typeof appConfirm==='function')appConfirm('Delete this project? This cannot be undone.',remove);
  else remove();
}
function clearAll(skipConfirm){
  const erase=()=>{
    setP([]);
    localStorage.removeItem('ld_editing_project_v19');
    renderAll();
  };
  if(skipConfirm===true){erase();return;}
  appConfirm("Delete all projects?",erase);
}
function exportCSV(){let a=getP();if(!a.length)return appAlert("No project.");let rows=[["Project","Job Address","Homeowner","Company","Company Contact","Contact Phone","Status","Area","Total","Labor","Remaining","Hourly","Margin","Date"],...a.map(p=>[p.project,p.jobAddress||"",p.client,p.jobCompany||"",p.companyContact||"",p.contactPhone||"",p.status,p.area,p.total,p.labor,p.profit,p.hourly,p.margin,p.date])],csv=rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(",")).join("\n"),link=document.createElement("a");link.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));link.download="deck_builder_projects.csv";link.click()}
let calcExpr="";function cKey(k){calcExpr+=k;calcDisplay.value=calcExpr||"0"}function cClear(){calcExpr="";calcDisplay.value="0"}function cEquals(){try{if(!/^[0-9+\-*/.() ]+$/.test(calcExpr))throw 0;let v=Function('"use strict";return ('+calcExpr+')')();calcExpr=String(Number.isFinite(v)?v:0);calcDisplay.value=calcExpr}catch(e){calcDisplay.value="Error";calcExpr=""}}
function deckTools(){
 const areaW=n("caWidth"), areaL=n("caLength"); if($('caArea'))caArea.textContent=(areaW*areaL).toFixed(2)+" sf";
 const bw=n("cbWidth"), bl=n("cbLength"), pitch=n("cbBoard")+n("cbGap"), waste=1+(n("cbWaste")||0)/100;
 const rows=pitch?Math.ceil(bw*12/pitch):0, boards=Math.ceil(rows*waste), boardLf=boards*bl;
 if($('cbCount'))cbCount.textContent=boards||0; if($('cbLf'))cbLf.textContent=(boardLf||0).toFixed(2)+" LF";
 const joists=(n("cjSpacing")&&n("cjWidth")>0)?Math.floor((n("cjWidth")*12)/n("cjSpacing"))+1:0; if($('cjCount'))cjCount.textContent=joists||0;
 const fq=n("ccQty"), dia=n("ccDia"), dep=n("ccDepth"); const cf=fq*Math.PI*Math.pow(dia/24,2)*(dep/12); if($('ccBags'))ccBags.textContent=cf?Math.ceil(cf/0.6):0;
 if($('lfTotal'))lfTotal.textContent=(n("lfQty")*n("lfLen")).toFixed(2);
 if($('crCount'))crCount.textContent=n("crSection")?Math.ceil(n("crLF")/n("crSection")):0;
 if($('csCount'))csCount.textContent=n("csRiser")?Math.ceil(n("csRise")/n("csRiser")):0;
 let hc=activeHelperHourly()*n("cpHours")*n("cpDays"); if($('cpHelper'))cpHelper.textContent=money(hc); if($('cpRemain'))cpRemain.textContent=money(n("cpPrice")-n("cpCosts")-hc)
}
function formatImperialInches(value){
 const v=Number(value||0);if(!Number.isFinite(v))return '0″';
 let whole=Math.floor(v+1e-9), sixteenths=Math.round((v-whole)*16);
 if(sixteenths===16){whole++;sixteenths=0}
 if(!sixteenths)return whole+'″';
 const g=(a,b)=>b?g(b,a%b):a,d=g(sixteenths,16);
 return whole+' '+(sixteenths/d)+'/'+(16/d)+'″';
}
function formatFeetInchesFraction(totalInches){
 const v=Math.max(0,Number(totalInches||0));
 if(!Number.isFinite(v))return "0' 0\"";
 let feet=Math.floor(v/12);
 let rem=v-feet*12;
 let whole=Math.floor(rem+1e-9);
 let sixteenths=Math.round((rem-whole)*16);
 if(sixteenths===16){whole++;sixteenths=0}
 if(whole===12){feet++;whole=0}
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 let inches=String(whole);
 if(sixteenths){
   const d=gcd(sixteenths,16);
   inches+=(whole?' ':'')+(sixteenths/d)+'/'+(16/d);
 }
 return feet+"' "+inches+'"';
}
function formatStringerLength(feetValue){
 const ft=Math.max(0,Number(feetValue||0));
 return formatFeetInchesFraction(ft*12)+' | '+ft.toFixed(2)+' ft';
}
function syncStairFraction(baseId){
 const wholeEl=$(baseId+'Whole'),fracEl=$(baseId+'Frac'),hidden=$(baseId),display=$(baseId+'Display');
 const whole=Math.max(0,Number(wholeEl?.value||0)),frac=Number(fracEl?.value||0),value=whole+frac;
 if(hidden)hidden.value=value?String(value):'';
 if(display)display.textContent=formatImperialInches(value)+' · '+value.toFixed(3)+' in';
 stairTools();
}
function stairDeckThicknessChanged(){
 const sel=$('stDeckThickness'),custom=$('stDeckThicknessCustom');
 if(custom)custom.style.display=sel?.value==='custom'?'block':'none';
 stairTools();
}
function stairDeckThickness(){
 const sel=$('stDeckThickness');
 const raw=sel?.value;
 const value=raw==='custom'?n('stDeckThicknessCustom'):Number(raw==null||raw===''?1:raw);
 return Math.max(0,Number.isFinite(value)?value:1);
}
function stairTreadFinishThicknessChanged(){
 const sel=$('stTreadFinishThickness'),custom=$('stTreadFinishThicknessCustom');
 if(custom)custom.style.display=sel?.value==='custom'?'block':'none';
 stairTools();
}
function stairTreadFinishThickness(){
 const sel=$('stTreadFinishThickness');
 const raw=sel?.value;
 const value=raw==='custom'?n('stTreadFinishThicknessCustom'):Number(raw==null||raw===''?1:raw);
 return Math.max(0,Number.isFinite(value)?value:1);
}
function initStairFractionInputs(){
 ['stTotalRise','stTreadDepth'].forEach(id=>{
  const whole=$(id+'Whole'),frac=$(id+'Frac'),hidden=$(id);if(!whole||!frac||!hidden)return;
  const value=Number(hidden.value||0),w=Math.floor(value+1e-9),f=value-w;
  if(!whole.value&&w)whole.value=w;
  let best='0',delta=Infinity;Array.from(frac.options).forEach(o=>{const d=Math.abs(Number(o.value)-f);if(d<delta){delta=d;best=o.value}});frac.value=best;
  const display=$(id+'Display');if(display)display.textContent=formatImperialInches(value)+' · '+value.toFixed(3)+' in';
 });
}
let stairRiserOverride=false;
function stairRiserEdited(){
 stairRiserOverride=true;
 const mode=$('stMode');if(mode)mode.value='manual';
 const help=$('stRiserModeHelp');if(help)help.textContent='Manual override active. Tap Auto to recalculate from the total height.';
 stairTools();
}
function resetAutoRisers(){
 stairRiserOverride=false;
 const mode=$('stMode');if(mode)mode.value='auto';
 const help=$('stRiserModeHelp');if(help)help.textContent='Calculated automatically from the total height. Edit the number to override it.';
 stairTools(true);
}
let stairDrawingReversed=true;
let stairCarpenterMode=false;
function toggleStairDrawing(){
 const wrap=$('stPreviewWrap'),btn=$('stViewDrawing');if(!wrap)return;
 const show=wrap.style.display==='none'||!wrap.style.display;wrap.style.display=show?'block':'none';
 if(btn)btn.textContent=show?'Hide Stair Drawing':'View Stair Drawing';
 if(show)stairTools();
}
function reverseStairDrawing(){stairDrawingReversed=!stairDrawingReversed;const wrap=$('stPreviewWrap');if(wrap)wrap.style.display='block';const btn=$('stViewDrawing');if(btn)btn.textContent='Hide Stair Drawing';stairTools();}
function stairCarpenterModeLabel(){const l=stairUiLang();if(l==='pt'||l==='pt-PT')return stairCarpenterMode?'Modo completo':'Modo carpinteiro';if(l==='es')return stairCarpenterMode?'Modo completo':'Modo carpintero';if(l==='fr')return stairCarpenterMode?'Mode complet':'Mode charpentier';if(l==='it')return stairCarpenterMode?'Modalità completa':'Modalità carpentiere';return stairCarpenterMode?'Full mode':'Carpenter mode';}
function toggleStairCarpenterMode(){stairCarpenterMode=!stairCarpenterMode;const b=$('stCarpenterMode');if(b){b.textContent=stairCarpenterModeLabel();b.classList.toggle('primary',stairCarpenterMode);b.classList.toggle('secondary',!stairCarpenterMode);}const wrap=$('stPreviewWrap');if(wrap)wrap.style.display='block';renderStairPreview(stairTools());}
function stairUiLang(){
 const raw=(window.currentLang||window.__DBPRO_ACTIVE_LANGUAGE__||localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('dbproLanguage')||localStorage.getItem('lang')||'en');
 return ['en','pt','pt-PT','es','fr','it'].includes(raw)?raw:(String(raw).startsWith('pt')?'pt':String(raw).startsWith('es')?'es':'en');
}

function stairUiCopy(){
 const L={
  en:{frameLabel:'Frame-to-ground height (in)',frameHelp:'Measure from the top of the deck frame to the ground. The deck board thickness is added automatically for the stair calculation.',deckLabel:'Deck board thickness (in)',deckHelp:'Choose Entered height to use the exact measurement provided without adding thickness. Other options add the selected board thickness to the calculation.',measuredFrame:'Measured frame height',deckThickness:'Deck board thickness',calcHeight:'Calculation height',verticalRises:'Finished risers',treads:'Number of treads',exactRiser:'Exact riser height',roundedRiser:'Rounded riser height (1/16 in)',bottomCut:'Bottom stringer cut (before deck boards)',bottomHelp:'Only the bottom stringer cut is reduced by the selected tread finish thickness. After the deck boards are installed, every finished riser will have the same height.',totalRun:'Total stair run',pitch:'Stair pitch',diagonal:'Stringer length (along slope)',recommended:'Recommended stringers',material:'Tread material',enter:'Enter the frame-to-ground height. The deck board thickness will be added automatically.',autoTitle:'Automatic Stair Calculation',manual:'Manual override',verify:'Verify local building code, finished-surface heights, landing geometry, and field conditions before cutting.',frame:'frame',deckBoard:'deck board',calculationHeight:'calculation height',finishedRisers:'finished risers',each:'each',bottomStringerCut:'bottom stringer cut',deckSurface:'Deck surface',independentTread:'Independent tread',showCalc:'Show Calculation',viewDrawing:'View Stair Drawing',cutList:'Generate Cut List',shopDrawing:'Generate Shop Drawing',useEstimate:'Use in Estimate'},
  pt:{frameLabel:'Altura do frame até o chão (pol.)',frameHelp:'Meça do topo do frame do deck até o chão. A espessura da tábua do deck é adicionada automaticamente ao cálculo da escada.',deckLabel:'Espessura da tábua do deck (pol.)',deckHelp:'Selecione Altura informada para usar exatamente a medida digitada, sem adicionar espessura. Nas demais opções, a espessura escolhida é somada ao cálculo.',measuredFrame:'Altura medida do frame',deckThickness:'Espessura da tábua do deck',calcHeight:'Altura usada no cálculo',verticalRises:'Espelhos acabados',treads:'Quantidade de pisadas',exactRiser:'Altura exata do espelho',roundedRiser:'Altura arredondada do espelho (1/16 pol.)',bottomCut:'Corte inferior da longarina (antes das tábuas)',bottomHelp:'Somente o último corte da longarina é reduzido pela espessura selecionada do forro da pisada. Depois da instalação, todos os espelhos acabados terão a mesma altura.',totalRun:'Avanço total da escada',pitch:'Inclinação da escada',diagonal:'Comprimento da longarina (inclinado)',recommended:'Longarinas recomendadas',material:'Material das pisadas',enter:'Informe a altura do frame até o chão. A espessura da tábua do deck será adicionada automaticamente.',autoTitle:'Cálculo automático da escada',manual:'Ajuste manual',verify:'Confira o código de construção local, as alturas acabadas, a geometria do patamar e as condições da obra antes de cortar.',frame:'frame',deckBoard:'tábua do deck',calculationHeight:'altura de cálculo',finishedRisers:'espelhos acabados',each:'cada',bottomStringerCut:'corte inferior da longarina',deckSurface:'Superfície do deck',independentTread:'Pisada independente',showCalc:'Mostrar cálculo',viewDrawing:'Ver desenho da escada',cutList:'Gerar lista de cortes',shopDrawing:'Gerar desenho técnico',useEstimate:'Usar no orçamento'},
  'pt-PT':{frameLabel:'Altura do frame ao solo (pol.)',frameHelp:'Meça do topo do frame do deck ao solo. A espessura da tábua do deck é adicionada automaticamente ao cálculo da escada.',deckLabel:'Espessura da tábua do deck (pol.)',deckHelp:'Selecione Altura informada para usar exatamente a medida introduzida, sem adicionar espessura. Nas restantes opções, a espessura escolhida é somada ao cálculo.',measuredFrame:'Altura medida do frame',deckThickness:'Espessura da tábua do deck',calcHeight:'Altura usada no cálculo',verticalRises:'Espelhos acabados',treads:'Número de degraus',exactRiser:'Altura exata do espelho',roundedRiser:'Altura arredondada do espelho (1/16 pol.)',bottomCut:'Corte inferior da longarina (antes das tábuas)',bottomHelp:'Somente o último corte da longarina é reduzido pela espessura selecionada do forro da pisada. Depois da instalação, todos os espelhos acabados terão a mesma altura.',totalRun:'Avanço total da escada',pitch:'Inclinação da escada',diagonal:'Comprimento da longarina (inclinado)',recommended:'Longarinas recomendadas',material:'Material dos degraus',enter:'Introduza a altura do frame ao solo. A espessura da tábua do deck será adicionada automaticamente.',autoTitle:'Cálculo automático da escada',manual:'Ajuste manual',verify:'Confirme o código de construção local, as alturas acabadas, a geometria do patamar e as condições da obra antes de cortar.',frame:'frame',deckBoard:'tábua do deck',calculationHeight:'altura de cálculo',finishedRisers:'espelhos acabados',each:'cada',bottomStringerCut:'corte inferior da longarina',deckSurface:'Superfície do deck',independentTread:'Degrau independente',showCalc:'Mostrar cálculo',viewDrawing:'Ver desenho da escada',cutList:'Gerar lista de cortes',shopDrawing:'Gerar desenho técnico',useEstimate:'Usar no orçamento'},
  es:{frameLabel:'Altura del frame al suelo (in)',frameHelp:'Mida desde la parte superior del frame del deck hasta el suelo. El espesor de la tabla del deck se agrega automáticamente al cálculo de la escalera.',deckLabel:'Espesor de la tabla del deck (in)',deckHelp:'Este espesor se suma a la altura medida del frame y se descuenta del corte inferior de la zanca para que todas las contrahuellas terminadas queden iguales.',measuredFrame:'Altura medida del frame',deckThickness:'Espesor de la tabla del deck',calcHeight:'Altura usada en el cálculo',verticalRises:'Contrahuellas terminadas',treads:'Cantidad de huellas',exactRiser:'Altura exacta de contrahuella',roundedRiser:'Altura redondeada (1/16 in)',bottomCut:'Corte inferior de la zanca (antes de las tablas)',bottomHelp:'La contrahuella inferior se reduce por el espesor de la tabla del deck. Después de instalar las tablas, todas las contrahuellas terminadas tendrán la misma altura.',totalRun:'Recorrido total de la escalera',pitch:'Inclinación de la escalera',diagonal:'Longitud de la zanca (diagonal)',recommended:'Zancas recomendadas',material:'Material de las huellas',enter:'Ingrese la altura del frame al suelo. El espesor de la tabla del deck se agregará automáticamente.',autoTitle:'Cálculo automático de la escalera',manual:'Ajuste manual',verify:'Verifique el código de construcción local, las alturas terminadas, la geometría del descanso y las condiciones de obra antes de cortar.',frame:'frame',deckBoard:'tabla del deck',calculationHeight:'altura de cálculo',finishedRisers:'contrahuellas terminadas',each:'cada una',bottomStringerCut:'corte inferior de la zanca',deckSurface:'Superficie del deck',independentTread:'Huella independiente',showCalc:'Mostrar cálculo',viewDrawing:'Ver dibujo de la escalera',cutList:'Generar lista de cortes',shopDrawing:'Generar plano técnico',useEstimate:'Usar en presupuesto'},
  fr:{frameLabel:'Hauteur du cadre au sol (po)',frameHelp:'Mesurez du haut du cadre de la terrasse jusqu’au sol. L’épaisseur de la lame est ajoutée automatiquement au calcul de l’escalier.',deckLabel:'Épaisseur de la lame de terrasse (po)',deckHelp:'Choisissez Hauteur saisie pour utiliser exactement la mesure entrée, sans ajouter d’épaisseur. Les autres options ajoutent l’épaisseur sélectionnée au calcul.',measuredFrame:'Hauteur mesurée du cadre',deckThickness:'Épaisseur de la lame',calcHeight:'Hauteur utilisée pour le calcul',verticalRises:'Contremarches finies',treads:'Nombre de marches',exactRiser:'Hauteur exacte de contremarche',roundedRiser:'Hauteur arrondie (1/16 po)',bottomCut:'Coupe inférieure du limon (avant les lames)',bottomHelp:'La contremarche inférieure est réduite de l’épaisseur de la lame. Après la pose, toutes les contremarches finies auront la même hauteur.',totalRun:'Reculement total de l’escalier',pitch:'Inclinaison de l’escalier',diagonal:'Longueur du limon (diagonale)',recommended:'Limons recommandés',material:'Matériau des marches',enter:'Saisissez la hauteur du cadre au sol. L’épaisseur de la lame sera ajoutée automatiquement.',autoTitle:'Calcul automatique de l’escalier',manual:'Réglage manuel',verify:'Vérifiez le code local, les hauteurs finies, la géométrie du palier et les conditions du chantier avant de couper.',frame:'cadre',deckBoard:'lame de terrasse',calculationHeight:'hauteur of calcul',finishedRisers:'contremarches finies',each:'chacune',bottomStringerCut:'coupe inférieure du limon',deckSurface:'Surface de la terrasse',independentTread:'Marche indépendante',showCalc:'Afficher le calcul',viewDrawing:'Voir le dessin de l’escalier',cutList:'Générer la liste de coupe',shopDrawing:'Générer le plan technique',useEstimate:'Utiliser dans le devis'},
  it:{frameLabel:'Altezza del telaio da terra (in)',frameHelp:'Misura dalla parte superiore del telaio del deck fino a terra. Lo spessore della tavola viene aggiunto automaticamente al calcolo della scala.',deckLabel:'Spessore della tavola del deck (in)',deckHelp:'Seleziona Altezza inserita per usare esattamente la misura digitata, senza aggiungere spessore. Le altre opzioni sommano al calcolo lo spessore scelto.',measuredFrame:'Altezza misurata del telaio',deckThickness:'Spessore della tavola del deck',calcHeight:'Altezza usata per il calcolo',verticalRises:'Alzate finite',treads:'Numero di pedate',exactRiser:'Altezza esatta dell’alzata',roundedRiser:'Altezza arrotondata (1/16 in)',bottomCut:'Taglio inferiore del cosciale (prima delle tavole)',bottomHelp:'L’alzata inferiore viene ridotta dello spessore della tavola. Dopo l’installazione, tutte le alzate finite avranno la stessa altezza.',totalRun:'Sviluppo totale della scala',pitch:'Inclinazione della scala',diagonal:'Lunghezza del cosciale (diagonale)',recommended:'Cosciali consigliati',material:'Materiale delle pedate',enter:'Inserisci l’altezza del telaio da terra. Lo spessore della tavola verrà aggiunto automaticamente.',autoTitle:'Calcolo automatico della scala',manual:'Regolazione manuale',verify:'Verifica il codice edilizio locale, le altezze finite, la geometria del pianerottolo e le condizioni in cantiere prima del taglio.',frame:'telaio',deckBoard:'tavola del deck',calculationHeight:'altezza di calcolo',finishedRisers:'alzate finite',each:'ciascuna',bottomStringerCut:'taglio inferiore del cosciale',deckSurface:'Superficie del deck',independentTread:'Pedata indipendente',showCalc:'Mostra calcolo',viewDrawing:'Vedi disegno scala',cutList:'Genera lista di taglio',shopDrawing:'Genera disegno tecnico',useEstimate:'Usa nel preventivo'}
 };
 return L[stairUiLang()]||L.en;
}
function localizeStairUi(){
 const C=stairUiCopy(), root=$('stTotalRise')?.closest('.card'); if(!root)return;
 const fieldBox=id=>{let box=$(id)?.parentElement;while(box&&box!==root&&!box.querySelector(':scope > label'))box=box.parentElement;return box};
 const setLabel=(id,text)=>{const box=fieldBox(id);const lab=box?.querySelector(':scope > label');if(lab)lab.textContent=text};
 setLabel('stTotalRiseWhole',C.frameLabel); setLabel('stDeckThickness',C.deckLabel);
 const frameBox=fieldBox('stTotalRiseWhole'); const frameHelp=frameBox?.querySelector(':scope > .small'); if(frameHelp)frameHelp.textContent=C.frameHelp;
 const deckBox=fieldBox('stDeckThickness'); const deckHelp=deckBox?.querySelector(':scope > .small'); if(deckHelp)deckHelp.textContent=C.deckHelp;
 const resultLabels=[['stFrameHeightResult',C.measuredFrame],['stDeckThicknessResult',C.deckThickness],['stCalculatedHeightResult',C.calcHeight],['stRisers',C.verticalRises],['stTreads',C.treads],['stRiserHeight',C.exactRiser],['stTapeRiser',C.roundedRiser],['stBottomRiser',C.bottomCut],['stRun',C.totalRun],['stAngle',C.pitch],['stStringer',C.diagonal],['stStringers',C.recommended],['stTreadMaterial',C.material]];
 resultLabels.forEach(([id,t])=>{const e=$(id);const sp=e?.parentElement?.querySelector('span');if(sp)sp.textContent=t});
 [['stShowCalc',C.showCalc],['stViewDrawing',C.viewDrawing],['stCutList',C.cutList],['stShopDrawing',C.shopDrawing],['stUseEstimate',C.useEstimate]].forEach(([id,t])=>{if($(id))$(id).textContent=t});
 if($('stCarpenterMode'))$('stCarpenterMode').textContent=stairCarpenterModeLabel();
}

function stairText(){
 const L={
  en:{ground:'GROUND',deck:'DECK',totalRise:'Total rise',totalRun:'Total run',stringer:'Stringer',rises:'rises',treads:'treads',width:'Width',recommended:'stringers recommended',blueprint:'Dimensioned stair blueprint',enter:'Enter valid stair measurements first.',title:'Stair Blueprint',inspect:'Pinch or scroll to inspect dimensions.',close:'Close',shop:'Stair Shop Drawing',reference:'Dimensioned field reference — verify all measurements before cutting',client:'Client',date:'Date',geometry:'Geometry',verticalRises:'Vertical rises',riseEach:'Rise each',physicalTreads:'Physical treads',treadDepth:'Tread depth',pitch:'Pitch',stringerLength:'Stringer length',stairWidth:'Stair width',recommendedStringers:'Recommended stringers',cutList:'Cut List',minStock:'minimum stock length',wide:'wide',deep:'deep',equalRises:'equal rises',each:'each',planning:'Planning aid only. Confirm local code, finished surfaces, attachment details, landing, headroom, material specifications and field conditions.',generated:'Generated by DB Pro',print:'Print / Save PDF',allow:'Allow pop-ups to generate the shop drawing.',topLanding:'Top landing',deckSurface:'Deck surface',independent:'Independent tread',layout:'layout',run:'run',treadPositions:'tread positions',treadPieces:'tread pieces at',optionalRisers:'optional riser boards at',overallRise:'Overall rise',overallRun:'Overall run',diagonal:'Diagonal span',verify:'Verify actual decking thickness, landing geometry, stringer stock, attachment details, and local code before cutting.'},
  pt:{ground:'SOLO',deck:'DECK',totalRise:'Altura total',totalRun:'Avanço total',stringer:'Longarina',rises:'espelhos',treads:'pisadas',width:'Largura',recommended:'longarinas recomendadas',blueprint:'Desenho técnico cotado da escada',enter:'Informe medidas válidas da escada primeiro.',title:'Desenho técnico da escada',inspect:'Use dois dedos ou role para verificar as medidas.',close:'Fechar',shop:'Desenho técnico da escada',reference:'Referência cotada para obra — confira todas as medidas antes do corte',client:'Cliente',date:'Data',geometry:'Geometria',verticalRises:'Espelhos verticais',riseEach:'Altura de cada espelho',physicalTreads:'Pisadas físicas',treadDepth:'Profundidade da pisada',pitch:'Inclinação',stringerLength:'Comprimento da longarina',stairWidth:'Largura da escada',recommendedStringers:'Longarinas recomendadas',cutList:'Lista de cortes',minStock:'comprimento mínimo da peça',wide:'de largura',deep:'de profundidade',equalRises:'espelhos iguais',each:'cada',planning:'Ferramenta de planejamento. Confirme o código local, alturas acabadas, fixações, patamar, altura livre, materiais e condições da obra.',generated:'Gerado pelo DB Pro',print:'Imprimir / Salvar PDF',allow:'Permita pop-ups para gerar o desenho técnico.',topLanding:'Patamar superior',deckSurface:'Superfície do deck',independent:'Pisada superior independente',layout:'marcação',run:'pisada',treadPositions:'posições de pisada',treadPieces:'peças de pisada com',optionalRisers:'placas opcionais de espelho com',overallRise:'Altura total',overallRun:'Avanço total',diagonal:'Diagonal',verify:'Confirme a espessura real do decking, a geometria do patamar, a madeira da longarina, as fixações e o código local antes de cortar.'},
  'pt-PT':{ground:'SOLO',deck:'DECK',totalRise:'Altura total',totalRun:'Avanço total',stringer:'Longarina',rises:'espelhos',treads:'degraus',width:'Largura',recommended:'longarinas recomendadas',blueprint:'Desenho técnico cotado da escada',enter:'Introduza primeiro medidas válidas para a escada.',title:'Desenho técnico da escada',inspect:'Use dois dedos ou desloque para verificar as medidas.',close:'Fechar',shop:'Desenho técnico da escada',reference:'Referência cotada para obra — confirme todas as medidas antes do corte',client:'Cliente',date:'Data',geometry:'Geometria',verticalRises:'Espelhos verticais',riseEach:'Altura de cada espelho',physicalTreads:'Degraus físicos',treadDepth:'Profundidade do degrau',pitch:'Inclinação',stringerLength:'Comprimento da longarina',stairWidth:'Largura da escada',recommendedStringers:'Longarinas recomendadas',cutList:'Lista de cortes',minStock:'comprimento mínimo da peça',wide:'de largura',deep:'de profundidade',equalRises:'espelhos iguais',each:'cada',planning:'Ferramenta de planeamento. Confirme o código local, alturas acabadas, fixações, patamar, altura livre, materiais e condições da obra.',generated:'Gerado pelo DB Pro',print:'Imprimir / Guardar PDF',allow:'Permita janelas pop-up para gerar o desenho técnico.',topLanding:'Patamar superior',deckSurface:'Superfície do deck',independent:'Degrau superior independente',layout:'marcação',run:'degrau',treadPositions:'posições de degrau',treadPieces:'peças de degrau com',optionalRisers:'placas opcionais de espelho com',overallRise:'Altura total',overallRun:'Avanço total',diagonal:'Diagonal',verify:'Confirme a espessura real do decking, a geometria do patamar, a madeira da longarina, as fixações e o código local antes de cortar.'},
  es:{ground:'SUELO',deck:'DECK',totalRise:'Altura total',totalRun:'Recorrido total',stringer:'Zanca',rises:'contrahuellas',treads:'huellas',width:'Ancho',recommended:'zancas recomendadas',blueprint:'Plano acotado de la escalera',enter:'Ingrese primero medidas válidas de la escalera.',title:'Plano de la escalera',inspect:'Pellizque o desplácese para revisar las medidas.',close:'Cerrar',shop:'Plano técnico de la escalera',reference:'Referencia acotada para obra — verifique todas las medidas antes de cortar',client:'Cliente',date:'Fecha',geometry:'Geometría',verticalRises:'Contrahuellas verticales',riseEach:'Altura de cada contrahuella',physicalTreads:'Huellas físicas',treadDepth:'Profundidad de huella',pitch:'Inclinación',stringerLength:'Longitud de zanca',stairWidth:'Ancho de escalera',recommendedStringers:'Zancas recomendadas',cutList:'Lista de cortes',minStock:'longitud mínima de pieza',wide:'de ancho',deep:'de profundidad',equalRises:'contrahuellas iguales',each:'cada una',planning:'Herramienta de planificación. Confirme el código local, alturas terminadas, fijaciones, descanso, altura libre, materiales y condiciones de obra.',generated:'Generado por DB Pro',print:'Imprimir / Guardar PDF',allow:'Permita ventanas emergentes para generar el plano.',topLanding:'Descanso superior',deckSurface:'Superficie del deck',independent:'Huella superior independiente',layout:'trazado',run:'huella',treadPositions:'posiciones de huella',treadPieces:'piezas de huella de',optionalRisers:'tablas opcionales de contrahuella de',overallRise:'Altura total',overallRun:'Recorrido total',diagonal:'Diagonal',verify:'Verifique el espesor real del decking, la geometría del descanso, la madera de la zanca, las fijaciones y el código local antes de cortar.'},
  fr:{ground:'SOL',deck:'TERRASSE',totalRise:'Hauteur totale',totalRun:'Reculement total',stringer:'Limon',rises:'contremarches',treads:'marches',width:'Largeur',recommended:'limons recommandés',blueprint:'Plan coté de l’escalier',enter:'Saisissez d’abord des mesures d’escalier valides.',title:'Plan de l’escalier',inspect:'Pincez ou faites défiler pour vérifier les dimensions.',close:'Fermer',shop:'Plan technique de l’escalier',reference:'Référence cotée de chantier — vérifiez toutes les mesures avant la coupe',client:'Client',date:'Date',geometry:'Géométrie',verticalRises:'Contremarches verticales',riseEach:'Hauteur de chaque contremarche',physicalTreads:'Marches physiques',treadDepth:'Profondeur de marche',pitch:'Inclinaison',stringerLength:'Longueur du limon',stairWidth:'Largeur de l’escalier',recommendedStringers:'Limons recommandés',cutList:'Liste de coupe',minStock:'longueur minimale de la pièce',wide:'de large',deep:'de profondeur',equalRises:'contremarches égales',each:'chacune',planning:'Outil de planification. Confirmez le code local, les hauteurs finies, les fixations, le palier, l’échappée, les matériaux et les conditions du chantier.',generated:'Généré par DB Pro',print:'Imprimer / Enregistrer PDF',allow:'Autorisez les fenêtres contextuelles pour générer le plan.',topLanding:'Palier supérieur',deckSurface:'Surface de la terrasse',independent:'Marche supérieure indépendante',layout:'traçage',run:'giron',treadPositions:'positions de marche',treadPieces:'pièces de marche de',optionalRisers:'planches de contremarche facultatives de',overallRise:'Hauteur totale',overallRun:'Reculement total',diagonal:'Diagonale',verify:'Vérifiez l’épaisseur réelle du platelage, la géométrie du palier, le bois du limon, les fixations et le code local avant la coupe.'},
  it:{ground:'TERRENO',deck:'DECK',totalRise:'Altezza totale',totalRun:'Sviluppo totale',stringer:'Cosciale',rises:'alzate',treads:'pedate',width:'Larghezza',recommended:'cosciali consigliati',blueprint:'Disegno quotato della scala',enter:'Inserisci prima misure valide della scala.',title:'Disegno della scala',inspect:'Pizzica o scorri per controllare le misure.',close:'Chiudi',shop:'Disegno tecnico della scala',reference:'Riferimento quotato da cantiere — verifica tutte le misure prima del taglio',client:'Cliente',date:'Data',geometry:'Geometria',verticalRises:'Alzate verticali',riseEach:'Altezza di ogni alzata',physicalTreads:'Pedate fisiche',treadDepth:'Profondità pedata',pitch:'Inclinazione',stringerLength:'Lunghezza cosciale',stairWidth:'Larghezza scala',recommendedStringers:'Cosciali consigliati',cutList:'Lista tagli',minStock:'lunghezza minima del pezzo',wide:'di larghezza',deep:'di profondità',equalRises:'alzate uguali',each:'ciascuna',planning:'Strumento di pianificazione. Verifica normativa locale, quote finite, fissaggi, pianerottolo, altezza libera, materiali e condizioni di cantiere.',generated:'Generato da DB Pro',print:'Stampa / Salva PDF',allow:'Consenti i popup per generare il disegno tecnico.',topLanding:'Pianerottolo superiore',deckSurface:'Superficie del deck',independent:'Pedata superiore indipendente',layout:'tracciatura',run:'pedata',treadPositions:'posizioni pedata',treadPieces:'pezzi pedata da',optionalRisers:'tavole alzata opzionali da',overallRise:'Altezza totale',overallRun:'Sviluppo totale',diagonal:'Diagonale',verify:'Verifica lo spessore reale del decking, la geometria del pianerottolo, il legname del cosciale, i fissaggi e la normativa locale prima del taglio.'}
 };
 return L[stairUiLang()]||L.en;
}
function renderStairPreview(r){
 const host=$('stPreview');if(!host||!r||!r.valid)return;
 const T=stairText(), lang=stairUiLang(), W=1500, H=1040;
 const risers=Math.max(2,Number(r.risers||0)), treads=Math.max(1,Number(r.treads||risers-1));
 const rise=Number(r.rise||7.5), tread=Number(r.tread||10), total=Number(r.total||rise*risers), run=Number(r.run||tread*treads);
 const deckT=Math.max(.5,Number(r.deckThickness||1)), nosing=Math.max(.25,Number(r.nosing||.75));
 const stringerActualWidth=11.25; // largura real of uma 2x12
 const usableW=1000, usableH=680, scale=Math.min(usableW/Math.max(run,1),usableH/Math.max(total+stringerActualWidth,1),60);
 const dx=tread*scale, dy=rise*scale, treadTh=Math.max(9,deckT*scale), riserTh=Math.max(5,.5*scale), over=nosing*scale;
 const deckJoinX=285, deckSurfaceY=150, firstTreadY=deckSurfaceY+dy; // deck fixa a origem; primeira pisada = 1 espelho abaixo
 const groundY=firstTreadY+(risers-1)*dy;
 const stairEndX=deckJoinX+treads*dx;
 const deckLeft=24, deckBoardH=Math.max(12,treadTh), deckFrameTop=deckSurfaceY-deckBoardH;
 const deckFrameDepth=Math.max(92,dy+30); // estrutura do deck independente da quantidade de degraus
 const deckFrameBottom=deckSurfaceY+deckFrameDepth;
 const concreteY=groundY+8;
 const pitch=Math.atan2(total,Math.max(run,1));
 const slope=Math.tan(pitch);
 const lowerStartX=deckJoinX;
 const lowerStartY=deckFrameBottom; // referência: linha inferior nasce no fundo do rim joist
 const lowerEndX=Math.min(stairEndX-dx*.18,Math.max(deckJoinX+dx*.55,deckJoinX+(groundY-lowerStartY)/Math.max(slope,.001)));
 const fmt=v=>formatImperialInches(v), f=n=>Number(n).toFixed(1).replace(/\.0$/,'');
 const escText=v=>esc(String(v));
 const labels=(function(){
  if(lang==='pt'||lang==='pt-PT')return {board:'1" Tábuas do deck',fascia:'Fascia de 1/2"',over:'3/4" Overhang',two:'(2) tábuas de 5 1/2"',gap:'com vão de 1/4"'};
  if(lang==='es')return {board:'Tablas del deck de 1"',fascia:'Fascia de 1/2"',over:'Voladizo de 3/4"',two:'(2) tablas de 5 1/2"',gap:'con separación de 1/4"'};
  if(lang==='fr')return {board:'Lames de terrasse 1"',fascia:'Fascia de 1/2"',over:'Débord de 3/4"',two:'(2) lames de 5 1/2"',gap:'avec jeu de 1/4"'};
  if(lang==='it')return {board:'Tavole deck da 1"',fascia:'Fascia da 1/2"',over:'Sporgenza 3/4"',two:'(2) tavole da 5 1/2"',gap:'con fuga da 1/4"'};
  return {board:'1" Thick Deck Boards',fascia:'1/2" Fascia',over:'3/4" Overhang',two:'(2) 5 1/2" Boards',gap:'with 1/4" gap'};
 })();
 const txt=(x,y,t,size=18,weight=500,anchor='start',fill='#111',extra='')=>`<text x="${f(x)}" y="${f(y)}" font-family="Arial,Helvetica,sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}" ${extra}>${escText(t)}</text>`;
 const line=(x1,y1,x2,y2,sw=2,dash='')=>`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#151515" stroke-width="${sw}" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
 const dim=(x1,y1,x2,y2,label,lx,ly,vertical=false)=>`${line(x1,y1,x2,y2,2)}<path d="M ${f(x1)} ${f(y1)} l ${vertical?'-7 13 14 0 z':'13 -7 0 14 z'}" fill="#111"/><path d="M ${f(x2)} ${f(y2)} l ${vertical?'-7 -13 14 0 z':'-13 -7 0 14 z'}" fill="#111"/>${txt(lx,ly,label,19,500,'middle','#111',vertical?`transform="rotate(-90 ${f(lx)} ${f(ly)})"`:'')}`;
 const leader=(sx,sy,mx,my,ex,ey,label,tx,ty,anchor='start')=>`${line(sx,sy,mx,my,2)}${line(mx,my,ex,ey,2)}<path d="M ${f(ex)} ${f(ey)} l -11 -5 3 12 z" fill="#111"/>${txt(tx,ty,label,19,500,anchor)}`;
 let svg=`<defs>
  <linearGradient id="pineBase" x1="0" y1="0" x2="1" y2=".15"><stop offset="0" stop-color="#efd8ad"/><stop offset=".45" stop-color="#e3c28b"/><stop offset="1" stop-color="#d5ae70"/></linearGradient>
  <linearGradient id="boardBase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b5b28"/><stop offset=".42" stop-color="#7c4219"/><stop offset="1" stop-color="#5b2d0f"/></linearGradient>
  <pattern id="pine" width="210" height="88" patternUnits="userSpaceOnUse"><rect width="210" height="88" fill="url(#pineBase)"/><path d="M-10 18 C35 0 72 36 120 16 S172 20 220 6 M-8 49 C40 25 84 64 132 39 S180 43 220 26 M12 78 C54 58 96 88 158 63" fill="none" stroke="#b9874c" stroke-width="1.15" opacity=".28"/></pattern>
  <pattern id="board" width="150" height="34" patternUnits="userSpaceOnUse"><rect width="150" height="34" fill="url(#boardBase)"/><path d="M0 9 C30 0 58 18 90 8 S128 10 150 4 M0 25 C33 14 61 31 105 20 S134 22 150 17" fill="none" stroke="#c17a3c" stroke-width="1.1" opacity=".48"/></pattern>
  <pattern id="concrete" width="58" height="38" patternUnits="userSpaceOnUse"><rect width="58" height="38" fill="#c8c7c3"/><circle cx="8" cy="11" r="2" fill="#8d8d89"/><circle cx="31" cy="25" r="2.5" fill="#a4a39f"/><circle cx="48" cy="8" r="1.5" fill="#858581"/></pattern>
  <filter id="softShadow" x="-20%" y="-20%" width="150%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000" flood-opacity=".14"/></filter>
 </defs>`;
 svg+=txt(24,38,T.title,28,900)+txt(24,72,`${risers} ${T.rises} ${fmt(rise)} ${T.each}  •  ${treads} ${T.treads}  •  ${Number(r.angle||r.pitch||0).toFixed(1)}°`,18,500);
 // Deck superior: bloco estrutural fixo; a escada nasce no rim joist, como na referência.
 svg+=`<g filter="url(#softShadow)">`;
 svg+=`<rect x="${deckLeft}" y="${f(deckFrameTop)}" width="${f(deckJoinX-deckLeft+22)}" height="${f(deckBoardH)}" fill="url(#board)" stroke="#4a2914" stroke-width="2.4"/>`;
 svg+=`<rect x="${deckLeft}" y="${f(deckSurfaceY)}" width="${f(deckJoinX-deckLeft)}" height="${f(deckFrameDepth)}" fill="url(#pine)" stroke="#654720" stroke-width="2"/>`;
 svg+=`<line x1="${deckLeft}" y1="${f(deckSurfaceY+deckFrameDepth/2)}" x2="${f(deckJoinX)}" y2="${f(deckSurfaceY+deckFrameDepth/2)}" stroke="#6e4d25" stroke-width="2"/>`;
 svg+=`<rect x="${f(deckJoinX-28)}" y="${f(deckSurfaceY)}" width="28" height="${f(deckFrameDepth)}" fill="url(#pine)" stroke="#654720" stroke-width="2"/>`;
 svg+=`<rect x="${f(deckJoinX-10)}" y="${f(deckSurfaceY)}" width="10" height="${f(firstTreadY-deckSurfaceY)}" fill="#f0ece5" stroke="#595149" stroke-width="1.5"/>`;
 svg+=`</g>`;
 // Longarina: topo recortado e borda inferior paralela à inclinação, mantendo 11 1/4" reais.
 let p=[];p.push([deckJoinX,firstTreadY]);
 for(let i=0;i<treads;i++){const x=deckJoinX+i*dx,y=firstTreadY+i*dy;p.push([x,y]);p.push([x+dx,y]);p.push([x+dx,y+dy]);}
 p.push([stairEndX,groundY]);p.push([lowerEndX,groundY]);p.push([lowerStartX,lowerStartY]);
 svg+=`<polygon points="${p.map(q=>q.map(f).join(',')).join(' ')}" fill="url(#pine)" stroke="#654720" stroke-width="3" stroke-linejoin="miter" filter="url(#softShadow)"/>`;
 // Linha of conferência da largura da 2x12 (oculta visualmente, usada para manter geometria uniforme).
 svg+=`<line x1="${f(lowerStartX)}" y1="${f(lowerStartY)}" x2="${f(lowerEndX)}" y2="${f(groundY)}" stroke="#4f351b" stroke-width="3"/>`;
 // Pisadas e espelhos.
 for(let i=0;i<treads;i++){
  const x=deckJoinX+i*dx,y=firstTreadY+i*dy;
  svg+=`<rect x="${f(x-riserTh)}" y="${f(y)}" width="${f(riserTh)}" height="${f(dy)}" fill="#f0ece5" stroke="#595149" stroke-width="1.5"/>`;
  svg+=`<rect x="${f(x-over)}" y="${f(y-treadTh)}" width="${f(dx+over+2)}" height="${f(treadTh)}" rx="1" fill="url(#board)" stroke="#472714" stroke-width="2" filter="url(#softShadow)"/>`;
 }
 svg+=`<rect x="${f(stairEndX-riserTh)}" y="${f(groundY-dy)}" width="${f(riserTh)}" height="${f(dy)}" fill="#f0ece5" stroke="#595149" stroke-width="1.5"/>`;
 svg+=`<rect x="${f(lowerEndX-45)}" y="${f(concreteY)}" width="${f(Math.max(320,stairEndX-lowerEndX+210))}" height="50" fill="url(#concrete)" stroke="#888783" stroke-width="2" filter="url(#softShadow)"/>`;
 // Cotas gerais.
 const rightX=Math.min(W-72,stairEndX+150), topDimY=deckFrameTop-8;
 svg+=line(deckJoinX,topDimY,rightX,topDimY,1.8)+dim(rightX,topDimY+2,rightX,concreteY-2,fmt(total),rightX+22,(topDimY+concreteY)/2,true);
 svg+=line(deckJoinX,groundY+8,deckJoinX,groundY+74,1.6)+line(stairEndX,groundY+8,stairEndX,groundY+74,1.6)+dim(deckJoinX,groundY+62,stairEndX,groundY+62,fmt(run),(deckJoinX+stairEndX)/2,groundY+55,false);
 const mi=Math.min(treads-1,Math.max(1,Math.floor(treads*.62))), mx=deckJoinX+mi*dx,my=firstTreadY+mi*dy;
 svg+=line(mx-12,my-dy,mx-48,my-dy,1.5)+line(mx-12,my,mx-48,my,1.5)+dim(mx-38,my-dy+2,mx-38,my-2,fmt(rise),mx-69,my-dy/2+6,true);
 svg+=line(mx,my+28,mx,my+55,1.5)+line(mx+dx,my+28,mx+dx,my+55,1.5)+dim(mx+3,my+45,mx+dx-3,my+45,fmt(tread),mx+dx/2,my+38,false);
 svg+=line(stairEndX+10,groundY-dy,stairEndX+56,groundY-dy,1.5)+line(stairEndX+10,groundY,stairEndX+56,groundY,1.5)+dim(stairEndX+46,groundY-dy+3,stairEndX+46,groundY-3,fmt(r.bottomRiser||rise-deckT),stairEndX+76,groundY-dy/2+6,true);
 // Chamadas técnicas.
 svg+=leader(deckJoinX+120,deckSurfaceY-40,deckJoinX+85,deckSurfaceY-40,deckJoinX+44,firstTreadY-treadTh+2,labels.board,deckJoinX+130,deckSurfaceY-34);
 svg+=leader(deckJoinX+155,firstTreadY-20,deckJoinX+115,firstTreadY-20,deckJoinX+4,firstTreadY+26,labels.fascia,deckJoinX+165,firstTreadY-14);
 const oi=Math.min(treads-1,1), ox=deckJoinX+(oi+1)*dx+over,oy=firstTreadY+oi*dy-treadTh;
 svg+=leader(ox+92,oy+58,ox+48,oy+58,ox,oy+3,labels.over,ox+102,oy+63);
 const bi=Math.min(treads-1,Math.max(2,Math.floor(treads*.68))),bx=deckJoinX+bi*dx,by=firstTreadY+bi*dy-treadTh;
 svg+=leader(bx+155,by-54,bx+115,by-54,bx+dx*.55,by+2,labels.two,bx+165,by-48)+txt(bx+165,by-24,labels.gap,19,500);
 // Identificação explícita da peça estrutural.
 const stringerLabel=(lang==='pt'||lang==='pt-PT')?'Longarina 2x12 — largura uniforme 11 1/4"':(lang==='es'?'Zanca 2x12 — ancho uniforme 11 1/4"':'2x12 stringer — uniform 11 1/4" width');
 svg+=leader(deckJoinX+245,lowerStartY+120,deckJoinX+195,lowerStartY+120,deckJoinX+120,lowerStartY+58,stringerLabel,deckJoinX+255,lowerStartY+126);
 svg+=txt(24,H-25,`${stairUiCopy().measuredFrame}: ${fmt(r.frameHeight)}  •  ${stairUiCopy().deckThickness}: ${fmt(deckT)}  •  ${T.stairWidth}: ${fmt(r.width)}  •  ${r.stringers} ${T.recommendedStringers.toLowerCase()}`,14,600);
 host.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;width:100%;height:auto;background:#fff" role="img" aria-label="${esc(T.blueprint)}">${svg}</svg>`;
 host.style.overflow='hidden';
}

function expandStairDrawing(){
 const r=stairTools(),T=stairText();if(!r.valid)return appAlert(T.enter);
 const overlay=document.createElement('div');overlay.id='stairBlueprintOverlay';overlay.style.cssText='position:fixed;inset:0;z-index:100000;background:#f8fafc;display:flex;flex-direction:column;padding:12px;box-sizing:border-box';
 overlay.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:4px 4px 12px"><div><b style="font-size:18px">${T.title}</b><div style="font-size:12px;color:#64748b">${T.inspect}</div></div><button type="button" class="secondary" id="closeStairBlueprint">${T.close}</button></div><div id="stairBlueprintExpanded" style="flex:1;overflow:auto;background:white;border:1px solid #dbe3ea;border-radius:16px;padding:8px"></div>`;
 document.body.appendChild(overlay);document.body.style.overflow='hidden';const target=overlay.querySelector('#stairBlueprintExpanded');renderStairPreview(r);target.innerHTML=$('stPreview')?.innerHTML||'';const svg=target.querySelector('svg');if(svg){svg.style.width='min(1100px,100%)';svg.style.maxWidth='1100px';svg.style.height='auto';svg.style.margin='0 auto';}overlay.querySelector('#closeStairBlueprint').onclick=()=>{overlay.remove();document.body.style.overflow='';};
}

function generateStairShopDrawing(){
 const r=stairTools(),T=stairText();if(!r.valid)return appAlert(T.enter);
 renderStairPreview(r);const svg=($('stPreview')?.querySelector('svg')?.outerHTML)||'';
 const projectName=String(window.currentProject?.name||window.currentProject?.projectName||T.shop),clientName=String(window.currentProject?.client||window.currentProject?.customer||''),today=new Date().toLocaleDateString(stairUiLang());
 const cuts=[`${r.stringers} ${T.stringer.toLowerCase()} — ${T.minStock} ${formatImperialInches(r.stringer*12)}`,`${r.treads} ${T.treads} — ${formatImperialInches(r.width)} ${T.wide} × ${formatImperialInches(r.tread)} ${T.deep}`,`${r.risers} finished ${T.rises} — ${formatImperialInches(r.rise)} ${T.each}`,`Bottom stringer cut — ${formatImperialInches(r.bottomRiser)} (${formatImperialInches(r.rise)} rise − ${formatImperialInches(r.deckThickness)} deck board)`,`${T.totalRun} — ${formatImperialInches(r.run)}`];
 const win=window.open('','_blank');if(!win)return appAlert(T.allow);const safe=v=>String(v||'').replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 win.document.write(`<!doctype html><html lang="${safe(stairUiLang())}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safe(projectName)} - ${safe(T.shop)}</title><style>@page{size:letter landscape;margin:.35in}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#111827;margin:0;background:#fff}.sheet{width:100%;min-height:7.7in;border:1.5px solid #1f2937;padding:18px;display:grid;grid-template-rows:auto 1fr auto;gap:14px}.head{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #111827;padding-bottom:10px}.brand{font-size:26px;font-weight:900}.sub{font-size:13px;color:#475569;margin-top:4px}.meta{font-size:12px;line-height:1.65;text-align:right}.main{display:grid;grid-template-columns:minmax(0,2.1fr) minmax(260px,.9fr);gap:16px;min-height:0}.drawing{border:1px solid #cbd5e1;border-radius:10px;padding:8px;display:flex;align-items:center;justify-content:center;overflow:hidden}.drawing svg{width:100%!important;max-width:100%!important;height:auto!important;max-height:5.1in}.panel{border:1px solid #cbd5e1;border-radius:10px;padding:14px}.panel h2{font-size:16px;margin:0 0 9px}.row{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid #e2e8f0;padding:7px 0;font-size:13px}.row b{text-align:right}.cuts{margin:8px 0 0;padding-left:20px;font-size:13px;line-height:1.55}.foot{display:flex;justify-content:space-between;gap:20px;border-top:1px solid #94a3b8;padding-top:9px;font-size:10px;color:#475569}.actions{position:fixed;right:16px;top:16px;z-index:2}button{background:#d97706;color:#fff;border:0;border-radius:8px;padding:10px 16px;font-weight:800;cursor:pointer}@media(max-width:820px){body{padding-top:58px}.sheet{border:0;min-height:auto;padding:12px}.main{grid-template-columns:1fr}.drawing svg{max-height:none}.actions{position:fixed}}@media print{.actions{display:none}.sheet{border:1px solid #111827}}</style></head><body><div class="actions"><button onclick="window.print()">${safe(T.print)}</button></div><div class="sheet"><div class="head"><div><div class="brand">DB Pro · ${safe(T.shop)}</div><div class="sub">${safe(T.reference)}</div></div><div class="meta"><b>${safe(projectName)}</b><br>${clientName?`${safe(T.client)}: ${safe(clientName)}<br>`:''}${safe(T.date)}: ${safe(today)}<br>Scale: NTS · Units: in/ft<br>Revision: 1 · DB Pro v976</div></div><div class="main"><div class="drawing">${svg}</div><aside class="panel"><h2>${safe(T.geometry)}</h2><div class="row"><span>${safe(stairUiCopy().measuredFrame)}</span><b>${formatImperialInches(r.frameHeight)}</b></div><div class="row"><span>${safe(stairUiCopy().deckThickness)}</span><b>${formatImperialInches(r.deckThickness)}</b></div><div class="row"><span>${safe(T.totalRise)} used</span><b>${formatImperialInches(r.total)}</b></div><div class="row"><span>${safe(stairUiCopy().bottomCut)}</span><b>${formatImperialInches(r.bottomRiser)}</b></div><div class="row"><span>${safe(T.verticalRises)}</span><b>${r.risers}</b></div><div class="row"><span>${safe(T.riseEach)}</span><b>${formatImperialInches(r.rise)} (${r.rise.toFixed(4)} in)</b></div><div class="row"><span>${safe(T.physicalTreads)}</span><b>${r.treads}</b></div><div class="row"><span>${safe(T.treadDepth)}</span><b>${formatImperialInches(r.tread)}</b></div><div class="row"><span>${safe(T.totalRun)}</span><b>${formatImperialInches(r.run)}</b></div><div class="row"><span>${safe(T.pitch)}</span><b>${r.angle.toFixed(1)}°</b></div><div class="row"><span>${safe(T.stringerLength)}</span><b>${formatImperialInches(r.stringer*12)}</b></div><div class="row"><span>${safe(T.stairWidth)}</span><b>${formatImperialInches(r.width)}</b></div><div class="row"><span>${safe(T.recommendedStringers)}</span><b>${r.stringers}</b></div><h2 style="margin-top:15px">${safe(T.cutList)}</h2><ul class="cuts">${cuts.map(x=>`<li>${safe(x)}</li>`).join('')}</ul></aside></div><div class="foot"><span>${safe(T.planning)}</span><span>${safe(T.generated)}</span></div></div></body></html>`);win.document.close();setTimeout(()=>win.focus(),150);
}

function stairRiserPhrase(count, riseText){
 const lang=stairUiLang();
 if(lang==='pt'||lang==='pt-PT')return count+' espelhos de '+riseText+' cada';
 if(lang==='es')return count+' contrahuellas de '+riseText+' cada una';
 if(lang==='fr')return count+' contremarches of '+riseText+' chacune';
 if(lang==='it')return count+' alzate da '+riseText+' ciascuna';
 return count+' risers, '+riseText+' each';
}
function updateStairHeightReferenceUi(deckThickness){
 const entered=deckThickness===0,lang=stairUiLang();
 const copy={
  pt:entered?{label:'Altura total acabada até o chão (pol.)',help:'Informe a altura final medida sobre a superfície acabada do deck. O DB Pro usará exatamente esta medida, sem adicionar espessura.',measured:'Altura total informada',thickness:'Espessura adicional',warning:'Referência ativa: altura total acabada. Nenhuma espessura será adicionada.'}:{label:'Altura do frame até o chão — sem decking (pol.)',help:'Meça do topo do frame até o chão, sem incluir a tábua do deck. A espessura selecionada será adicionada ao cálculo.',measured:'Altura medida do frame — sem decking',thickness:'Espessura adicionada da tábua',warning:'Referência ativa: altura do frame sem decking. A espessura selecionada será adicionada.'},
  'pt-PT':entered?{label:'Altura total acabada ao solo (pol.)',help:'Introduza a altura final medida sobre a superfície acabada do deck. O DB Pro utilizará exatamente esta medida, sem adicionar espessura.',measured:'Altura total introduzida',thickness:'Espessura adicional',warning:'Referência ativa: altura total acabada. Não será adicionada espessura.'}:{label:'Altura do frame ao solo — sem decking (pol.)',help:'Meça do topo do frame ao solo, sem incluir a tábua do deck. A espessura selecionada será adicionada ao cálculo.',measured:'Altura medida do frame — sem decking',thickness:'Espessura adicionada da tábua',warning:'Referência ativa: altura do frame sem decking. A espessura selecionada será adicionada.'},
  es:entered?{label:'Altura total terminada al suelo (in)',help:'Ingrese la altura final medida sobre la superficie terminada del deck. DB Pro usará exactamente esta medida, sin agregar espesor.',measured:'Altura total ingresada',thickness:'Espesor adicional',warning:'Referencia activa: altura total terminada. No se agregará espesor.'}:{label:'Altura del frame al suelo — sin decking (in)',help:'Mida desde la parte superior del frame al suelo, sin incluir la tabla del deck. El espesor seleccionado se agregará al cálculo.',measured:'Altura medida del frame — sin decking',thickness:'Espesor agregado de la tabla',warning:'Referencia activa: altura del frame sin decking. Se agregará el espesor seleccionado.'},
  fr:entered?{label:'Hauteur totale finie au sol (po)',help:'Saisissez la hauteur finale mesurée depuis la surface finie de la terrasse. DB Pro utilisera exactement cette mesure, sans ajouter d’épaisseur.',measured:'Hauteur totale saisie',thickness:'Épaisseur supplémentaire',warning:'Référence active : hauteur totale finie. Aucune épaisseur ne sera ajoutée.'}:{label:'Hauteur du cadre au sol — sans lame (po)',help:'Mesurez du haut du cadre au sol, sans inclure la lame de terrasse. L’épaisseur sélectionnée sera ajoutée au calcul.',measured:'Hauteur mesurée du cadre — sans lame',thickness:'Épaisseur de lame ajoutée',warning:'Référence active : hauteur du cadre sans lame. L’épaisseur sélectionnée sera ajoutée.'},
  it:entered?{label:'Altezza totale finita da terra (in)',help:'Inserisci l’altezza finale misurata dalla superficie finita del deck. DB Pro userà esattamente questa misura, senza aggiungere spessore.',measured:'Altezza totale inserita',thickness:'Spessore aggiuntivo',warning:'Riferimento attivo: altezza totale finita. Non verrà aggiunto alcuno spessore.'}:{label:'Altezza del telaio da terra — senza decking (in)',help:'Misura dalla parte superiore del telaio a terra, senza includere la tavola del deck. Lo spessore selezionato verrà aggiunto al calcolo.',measured:'Altezza misurata del telaio — senza decking',thickness:'Spessore tavola aggiunto',warning:'Riferimento attivo: altezza del telaio senza decking. Verrà aggiunto lo spessore selezionato.'},
  en:entered?{label:'Frame-to-ground height — without decking (in)',help:'Measure from the top of the frame to the ground, without the deck board. The thickness chosen below is added to the calculation.',measured:'Entered total height',thickness:'Additional thickness',warning:'Active reference: finished total height. No thickness will be added.'}:{label:'Frame-to-ground height — without decking (in)',help:'Measure from the top of the frame to the ground without the deck board. The selected thickness will be added to the calculation.',measured:'Measured frame height — without decking',thickness:'Deck-board thickness added',warning:'Active reference: frame height without decking. The selected thickness will be added.'}
 };
 const c=copy[lang]||copy.en;
 const set=(id,text)=>{const el=$(id);if(el)el.textContent=text};
 set('stHeightInputLabel',c.label);set('stHeightInputHelp',c.help);set('stFrameHeightResultLabel',c.measured);set('stDeckThicknessResultLabel',c.thickness);
 let note=$('stHeightReferenceNote');
 const formula=$('stHeightFormula');
 if(!note&&formula){note=document.createElement('div');note.id='stHeightReferenceNote';note.className='small';note.style.cssText='margin:0 2px 10px;padding:9px 11px;border-radius:10px;background:#f8fafc;color:#475569;font-weight:750;border:1px solid #e2e8f0';formula.parentNode.insertBefore(note,formula);}
 if(note)note.textContent=c.warning;
}
function stairTools(forceAuto=false){
 const frameHeight=n('stTotalRise'), deckThickness=stairDeckThickness(), treadFinishThickness=stairTreadFinishThickness(), total=frameHeight>0?frameHeight+deckThickness:0, tread=n('stTreadDepth')||10, maxR=7.75;
 updateStairHeightReferenceUi(deckThickness);
 const topLanding=$('stTopLanding')?.value||'deck';
 ['stTotalRise','stTreadDepth'].forEach(id=>{const val=n(id),display=$(id+'Display');if(display)display.textContent=formatImperialInches(val)+' · '+val.toFixed(3)+' in';});
 let risers=0;
 const mode=$('stMode')?.value||'auto';
 const autoMode=forceAuto||mode!=='manual'||!stairRiserOverride;
 if(total>0){
  if(autoMode){
   risers=Math.max(1,Math.ceil((total-1e-9)/maxR));
   const input=$('stManualRisers');if(input)input.value=risers;
   const modeEl=$('stMode');if(modeEl)modeEl.value='auto';
  }else risers=Math.max(1,Math.round(n('stManualRisers')||1));
 }
 const rise=risers?total/risers:0;
 const bottomRiser=Math.max(0,rise-treadFinishThickness);
 const treads=risers>0?(topLanding==='deck'?Math.max(0,risers-1):risers):0;
 const run=treads*tread;
 const stringer=Math.sqrt(total*total+run*run)/12;
 const angle=tread>0&&rise>0?Math.atan(rise/tread)*180/Math.PI:0;
 const width=n('stWidth')||0;
 const stringers=width>0?Math.max(2,Math.ceil(width/12)+1):0;
 const treadMaterial=treads*width/12;
 const nosing=Math.max(0,n('stNosing')||0), floorThickness=Math.max(0,n('stFloorThickness')||0), headroom=Math.max(0,n('stHeadroom')||0);
 const treadOverage=nosing;
 // Approximate horizontal opening required to preserve the entered headroom beneath an upper floor.
 // This is intentionally presented as a planning value, not a code approval.
 const stairwellOpening=(headroom>0&&rise>0&&tread>0)?Math.max(0,((headroom+floorThickness)/rise-1)*tread):0;
 const headroomStatus=headroom>0?(headroom>=80?'Entered clearance: '+formatImperialInches(headroom):'Review: '+formatImperialInches(headroom)+' entered'):'Not evaluated';
 if($('stFrameHeightResult'))$('stFrameHeightResult').textContent=formatImperialInches(frameHeight)+' · '+frameHeight.toFixed(3)+' in';
 if($('stDeckThicknessResult'))$('stDeckThicknessResult').textContent=formatImperialInches(deckThickness)+' · '+deckThickness.toFixed(3)+' in';
 if($('stCalculatedHeightResult'))$('stCalculatedHeightResult').textContent=formatImperialInches(total)+' · '+total.toFixed(3)+' in';
 const C=stairUiCopy();
 if($('stHeightFormula'))$('stHeightFormula').textContent=deckThickness===0?(formatImperialInches(frameHeight)+' '+C.calculationHeight+' ('+((stairUiLang()==='pt'||stairUiLang()==='pt-PT')?'altura informada':stairUiLang()==='es'?'altura ingresada':stairUiLang()==='fr'?'hauteur saisie':stairUiLang()==='it'?'altezza inserita':'entered height')+')'):(formatImperialInches(frameHeight)+' '+C.frame+' + '+formatImperialInches(deckThickness)+' '+C.deckBoard+' = '+formatImperialInches(total)+' '+C.calculationHeight);
 if($('stBottomRiser'))$('stBottomRiser').textContent=formatImperialInches(bottomRiser)+' · '+bottomRiser.toFixed(3)+' in';
 if($('stBottomRiserHelp'))$('stBottomRiserHelp').textContent=C.bottomHelp+' '+formatImperialInches(rise)+' − '+formatImperialInches(treadFinishThickness)+' = '+formatImperialInches(bottomRiser)+'.';
 if($('stRisers'))$('stRisers').textContent=risers||0;
 if($('stRiserHeight'))$('stRiserHeight').textContent=formatImperialInches(rise||0)+' · '+(rise||0).toFixed(3)+' in';
 if($('stTapeRiser'))$('stTapeRiser').textContent=formatImperialInches(rise);
 if($('stTreads'))$('stTreads').textContent=treads||0;
 if($('stLandingResult'))$('stLandingResult').textContent=topLanding==='deck'?C.deckSurface:C.independentTread;
 if($('stRun'))$('stRun').textContent=formatImperialInches(run||0)+' · '+(run||0).toFixed(2)+' in';
 if($('stStringer'))$('stStringer').innerHTML='<span class="dbpro-stringer-main">'+formatFeetInchesFraction((stringer||0)*12)+'</span><small class="dbpro-stringer-decimal">'+(stringer||0).toFixed(2)+' ft</small>';
 if($('stAngle'))$('stAngle').textContent=(angle||0).toFixed(1)+'°';
 if($('stStringers'))$('stStringers').textContent=stringers||0;
 if($('stTreadMaterial'))$('stTreadMaterial').textContent=(treadMaterial||0).toFixed(2)+' LF · '+formatFeetInchesFraction((treadMaterial||0)*12);
 const setText=(id,value)=>{const el=$(id);if(el)el.textContent=value};
 setText('stAdvRise',formatImperialInches(total)+' · '+total.toFixed(3)+' in');
 setText('stAdvRun',formatImperialInches(run)+' · '+run.toFixed(3)+' in');
 setText('stAdvCounts',(risers||0)+' / '+(treads||0));
 setText('stAdvRiser',formatImperialInches(rise)+' · '+rise.toFixed(3)+' in');
 setText('stAdvTread',formatImperialInches(tread)+' · '+tread.toFixed(3)+' in');
 setText('stAdvPitch',(angle||0).toFixed(2)+'°');
 setText('stAdvStringer',formatImperialInches(stringer*12)+' · '+(stringer*12).toFixed(3)+' in');
 setText('stAdvOverage',formatImperialInches(treadOverage));
 setText('stAdvStringers',String(stringers||0));
 setText('stAdvMaterial',(treadMaterial||0).toFixed(2)+' LF · '+formatFeetInchesFraction((treadMaterial||0)*12));
 setText('stAdvOpening',stairwellOpening>0?formatImperialInches(stairwellOpening)+' · '+stairwellOpening.toFixed(3)+' in':'Add headroom data');
 setText('stAdvHeadroom',headroomStatus);
 const selectedStatus=$('stSelectedStatus'),codeStatus=$('stCodeStatus'), useBtn=$('stUseEstimate'), cutBtn=$('stCutList'), viewBtn=$('stViewDrawing'), reverseBtn=$('stReverse'), expandBtn=$('stExpandDrawing'), carpenterBtn=$('stCarpenterMode'), calcBtn=$('stShowCalc');
 let valid=frameHeight>0&&total>0&&tread>0&&rise>0&&bottomRiser>0;
 if(selectedStatus){
  if(!frameHeight){selectedStatus.textContent=C.enter;selectedStatus.style.background='';selectedStatus.style.color='';}
  else if(autoMode){const entered=deckThickness===0,refLabel=entered?((stairUiLang()==='pt'||stairUiLang()==='pt-PT')?'Altura total informada':stairUiLang()==='es'?'Altura total ingresada':stairUiLang()==='fr'?'Hauteur totale saisie':stairUiLang()==='it'?'Altezza totale inserita':'Entered total height'):C.measuredFrame;selectedStatus.innerHTML='<b>'+C.autoTitle+'</b><br>'+refLabel+': <b>'+formatImperialInches(frameHeight)+'</b><br>'+C.deckThickness+': <b>'+formatImperialInches(deckThickness)+'</b><br>'+C.calcHeight+': <b>'+formatImperialInches(total)+'</b><br>'+C.finishedRisers+': <b>'+stairRiserPhrase(risers,formatImperialInches(rise))+'</b><br>'+C.bottomCut+': <b>'+formatImperialInches(bottomRiser)+'</b>';selectedStatus.style.background='#ecfdf3';selectedStatus.style.color='#166534';}
  else{selectedStatus.textContent=C.manual+': '+stairRiserPhrase(risers,formatImperialInches(rise))+' ('+rise.toFixed(4)+' in).' ;selectedStatus.style.background='#eff6ff';selectedStatus.style.color='#1d4ed8';}
 }
 if(codeStatus){codeStatus.textContent=C.verify;codeStatus.style.background='#fff7ed';codeStatus.style.color='#9a3412';}
 if(useBtn)useBtn.disabled=!valid;if(cutBtn)cutBtn.disabled=!valid;if(viewBtn)viewBtn.disabled=!valid;if(reverseBtn)reverseBtn.disabled=!valid;if(expandBtn)expandBtn.disabled=!valid;if(carpenterBtn)carpenterBtn.disabled=!valid;if(calcBtn)calcBtn.disabled=!valid;
 const r={frameHeight,deckThickness,treadThickness:treadFinishThickness,total,bottomRiser,tread,targetR:maxR,maxR,riserRule:'automatic',mode:autoMode?'auto':'manual',topLanding,risers,rise,treads,run,stringer,angle,width,stringers,treadMaterial,nosing,floorThickness,headroom,stairwellOpening,valid};
 renderStairPreview(r);return r;
}
function showStairCalculation(){
 const r=stairTools();if(!r.valid)return appAlert('Enter valid stair measurements first.');
 const landing=r.topLanding==='deck'?'Deck surface used as top landing':'Independent top tread included';
 const lines=['STAIR CALCULATION','',
  'Frame height measured: '+formatImperialInches(r.frameHeight)+' ('+r.frameHeight.toFixed(3)+' in)',
  'Deck-board thickness added: '+formatImperialInches(r.deckThickness)+' ('+r.deckThickness.toFixed(3)+' in)',
  'Calculation height: '+r.frameHeight.toFixed(3)+' + '+r.deckThickness.toFixed(3)+' = '+r.total.toFixed(3)+' in',
  'Riser mode: '+(r.mode==='auto'?'Automatic':'Manual override'),
  'Automatic design limit: '+formatImperialInches(r.maxR),
  r.total.toFixed(3)+' ÷ '+r.risers+' = '+r.rise.toFixed(3)+' in per rise',
  'Nearest 1/16 in: '+formatImperialInches(r.rise),
  'Bottom stringer cut: '+r.rise.toFixed(3)+' − '+r.deckThickness.toFixed(3)+' = '+r.bottomRiser.toFixed(3)+' in ('+formatImperialInches(r.bottomRiser)+')','',
  'Vertical rises: '+r.risers,
  'Physical treads: '+r.treads,
  'Top landing: '+landing,
  'Total run: '+r.treads+' × '+r.tread.toFixed(3)+' = '+r.run.toFixed(3)+' in',
  'Pitch: atan('+r.rise.toFixed(3)+' ÷ '+r.tread.toFixed(3)+') = '+r.angle.toFixed(1)+'°',
  'Overall diagonal: √('+r.total.toFixed(3)+'² + '+r.run.toFixed(3)+'²) = '+(r.stringer*12).toFixed(2)+' in ('+r.stringer.toFixed(2)+' ft)'];
 appAlert(lines.join('\n'));
}
function generateStairCutList(){
 const r=stairTools(),T=stairText();if(!r.valid)return appAlert(T.enter);
 const lines=[T.cutList.toUpperCase(),'',T.topLanding+': '+(r.topLanding==='deck'?T.deckSurface:T.independent),r.stringers+' '+T.stringer.toLowerCase()+' — '+T.layout+' '+formatImperialInches(r.rise)+' × '+formatImperialInches(r.tread)+'; bottom cut '+formatImperialInches(r.bottomRiser)+' (deck board '+formatImperialInches(r.deckThickness)+')',r.treads+' '+T.treadPositions,r.treads+' '+T.treadPieces+' '+formatImperialInches(r.width),Math.max(0,r.risers-1)+' '+T.optionalRisers+' '+formatImperialInches(r.width),'Frame height: '+formatImperialInches(r.frameHeight), 'Deck board added: '+formatImperialInches(r.deckThickness), T.overallRise+': '+formatImperialInches(r.total),T.overallRun+': '+formatImperialInches(r.run),T.diagonal+': '+formatStringerLength(r.stringer),T.pitch+': '+r.angle.toFixed(1)+'°','',T.verify];
 appAlert(lines.join('\n'));
}
function useStairCalcInEstimate(){
 const r=stairTools();if(!r.valid)return appAlert('Enter valid stair measurements first.');
 if($('steps')){$('steps').value=r.treads;$('steps').dispatchEvent(new Event('input',{bubbles:true}));}
 appendEstimateNote('Stairs: frame height '+formatImperialInches(r.frameHeight)+' + deck board '+formatImperialInches(r.deckThickness)+' = calculation height '+formatImperialInches(r.total)+'. Bottom stringer cut '+formatImperialInches(r.bottomRiser)+'. '+r.risers+' vertical rises at '+formatImperialInches(r.rise)+' ('+r.rise.toFixed(3)+' in), '+r.treads+' treads at '+formatImperialInches(r.tread)+', top landing '+(r.topLanding==='deck'?'deck surface':'independent tread')+', width '+formatImperialInches(r.width)+', total run '+formatImperialInches(r.run)+', diagonal '+r.stringer.toFixed(2)+' ft, pitch '+r.angle.toFixed(1)+'°, recommended '+r.stringers+' stringers. Verify local code and field conditions.');
 calc();openMorePage('estimate');appAlert('Stair design sent to estimate.');
}
function appendEstimateNote(line){const notes=$('notes');if(!notes)return;const current=(notes.value||'').trim();notes.value=current?current+'\n'+line:line}
function useAreaInEstimate(){const w=n('caWidth'),l=n('caLength');if(!w||!l)return appAlert('Enter deck width and length first.');$('width').value=w.toFixed(2);$('length').value=l.toFixed(2);calc();openMorePage('estimate');appAlert('Deck area sent to estimate.')}
function useBoardCalcInEstimate(){deckTools();const w=n('cbWidth'),l=n('cbLength'),count=Number(($('cbCount')||{}).textContent||0),lf=($('cbLf')||{}).textContent||'0 LF';if(!w||!l||!count)return appAlert('Enter deck board measurements first.');$('width').value=w.toFixed(2);$('length').value=l.toFixed(2);appendEstimateNote('Deck boards: '+count+' boards estimated, '+lf+' total board LF.');calc();openMorePage('estimate');appAlert('Board result copied to estimate.')}
function useJoistCalcInEstimate(){deckTools();const c=Number(($('cjCount')||{}).textContent||0),sp=n('cjSpacing');if(!c)return appAlert('Enter joist measurements first.');appendEstimateNote('Joists: '+c+' joists estimated at '+sp+' in O.C.');openMorePage('estimate');appAlert('Joist result copied to estimate.')}
function useConcreteCalcInEstimate(){deckTools();const q=n('ccQty'),bags=Number(($('ccBags')||{}).textContent||0);if(!q)return appAlert('Enter footing quantity first.');$('footings').value=q;appendEstimateNote('Concrete footings: '+q+' footings, approximately '+bags+' bags of 80 lb concrete.');calc();openMorePage('estimate');appAlert('Concrete result copied to estimate.')}

let drawMode='side',drawStart=null,drawItems=[],drawPreview=null,drawSelected=-1,drawDrag=null,drawEditExisting=true,drawNewSideOnce=false;
function drawNewSideMode(){
  drawEditExisting=false;
  drawNewSideOnce=true;
  drawDrag=null;
  drawStart=null;
  drawPreview=null;
  drawSetStatus(getLang()==='pt'?'Modo novo lado ativado. Toque/arraste a partir de um ponto azul para criar o próximo lado.':'New side mode is on. Tap/drag from a blue point to create the next side.');
  drawRender();
}
function drawToggleNewSide(){drawNewSideMode()}
function drawToggleEditExisting(){
  if(drawSelected<0){appAlert(getLang()==='pt'?'Selecione um lado primeiro.':'Select a side first.');return}
  drawEditExisting=!drawEditExisting;
  drawNewSideOnce=!drawEditExisting;
  drawRender();
}
function drawScalePx(){return Number($('drawScale')?.value||24)}
function setDrawMode(m){drawMode=m;document.querySelectorAll('.draw-mode button').forEach(b=>b.classList.toggle('active',b.textContent.toLowerCase().startsWith(m==='side'?'side':'stair')));drawRender()}
function drawPoint(ev,noSnap=false){const c=$('drawCanvas');if(!c)return {x:0,y:0};const r=c.getBoundingClientRect();let x=(ev.clientX-r.left)*c.width/r.width,y=(ev.clientY-r.top)*c.height/r.height;const mode=$('drawSnap')?.value||'1';if(!noSnap&&mode==='1'){const g=24;x=Math.round(x/g)*g;y=Math.round(y/g)*g}return {x,y}}
function drawSnapAxis(a,b){const mode=$('drawSnap')?.value||'1';if(mode==='0')return b;if(mode==='1'){const dx=Math.abs(b.x-a.x),dy=Math.abs(b.y-a.y);return dx>=dy?{x:b.x,y:a.y}:{x:a.x,y:b.y}}const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);if(!len)return b;const step=Math.PI/12;const ang=Math.atan2(dy,dx);const snap=Math.round(ang/step)*step;return{x:a.x+Math.cos(snap)*len,y:a.y+Math.sin(snap)*len}}
function drawSelectedItem(){return drawItems[drawSelected]&&drawItems[drawSelected].type==='side'?drawItems[drawSelected]:null}
function drawSetStatus(txt){const e=$('drawStatus');if(e)e.textContent=txt}
function drawLen(a,b){return Math.hypot(b.x-a.x,b.y-a.y)/drawScalePx()}
function drawDistPointSeg(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy;if(!l2)return Math.hypot(p.x-a.x,p.y-a.y);let t=((p.x-a.x)*dx+(p.y-a.y)*dy)/l2;t=Math.max(0,Math.min(1,t));return Math.hypot(p.x-(a.x+t*dx),p.y-(a.y+t*dy))}
function drawHit(p){for(let i=drawItems.length-1;i>=0;i--){const it=drawItems[i];if(it.type!=='side')continue;if(Math.hypot(p.x-it.a.x,p.y-it.a.y)<26)return {i,part:'a'};if(Math.hypot(p.x-it.b.x,p.y-it.b.y)<26)return {i,part:'b'};if(drawDistPointSeg(p,it.a,it.b)<18)return {i,part:'line'}}return null}
function drawRender(){const isPt=getLang()==='pt';const newBtn=document.getElementById('drawNewSideBtn');if(newBtn){newBtn.textContent=isPt?'Novo lado':'New Side';newBtn.style.outline=drawNewSideOnce?'3px solid #0f766e':'';}const editBtn=document.getElementById('drawEditSideBtn');if(editBtn){editBtn.textContent=drawEditExisting?(isPt?'Editar lado: LIGADO':'Edit side: ON'):(isPt?'Novo lado: LIGADO':'New side: ON');editBtn.style.outline=drawEditExisting?'3px solid #2b7fff':'';}setTimeout(()=>{},0);const c=$('drawCanvas');if(!c)return;const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.font='bold 15px Arial';ctx.textBaseline='middle';const paint=(it,i,preview=false)=>{if(it.type==='stair'){const sel=i===state.selected,steps=stairSteps(it),baseW=Math.max(78,(Number(it.width)||4)*scale()),baseH=Math.max(38,Math.min(72,steps*10));const rot=((Number(it.rotation)||0)%180+180)%180;const long=Math.max(baseW,baseH),short=Math.min(baseW,baseH);ctx.save();ctx.translate(it.x,it.y);ctx.rotate((Number(it.rotation)||0)*Math.PI/180);ctx.lineWidth=sel?4:3;ctx.strokeStyle=sel?'#0f766e':'#111827';ctx.fillStyle='rgba(15,130,121,.035)';ctx.fillRect(-long/2,-short/2,long,short);ctx.strokeRect(-long/2,-short/2,long,short);for(let k=1;k<steps;k++){const xx=-long/2+k*long/steps;ctx.beginPath();ctx.moveTo(xx,-short/2);ctx.lineTo(xx,short/2);ctx.stroke()}ctx.beginPath();ctx.moveTo(-long*.28,0);ctx.lineTo(long*.28,0);ctx.moveTo(long*.20,-short*.20);ctx.lineTo(long*.31,0);ctx.lineTo(long*.20,short*.20);ctx.stroke();ctx.restore();ctx.save();ctx.font='800 12px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle='rgba(255,255,255,.96)';ctx.fillStyle=sel?'#0f766e':'#111827';const txt=steps+' steps';ctx.strokeText(txt,it.x,it.y+short/2+14);ctx.fillText(txt,it.x,it.y+short/2+14);ctx.restore();return}const sel=i===drawSelected;ctx.beginPath();ctx.moveTo(it.a.x,it.a.y);ctx.lineTo(it.b.x,it.b.y);ctx.lineWidth=sel?6:3;ctx.strokeStyle=preview?'#2563eb':sel?'#0f766e':'#111827';ctx.stroke();const mx=(it.a.x+it.b.x)/2,my=(it.a.y+it.b.y)/2,len=drawLen(it.a,it.b),txt=formatFeetInchesFraction(len*12);if(window.DBPRO_SHOW_MEASUREMENTS!==false||sel||preview){ctx.fillStyle='#fff';const w=ctx.measureText(txt).width+14;ctx.fillRect(mx-w/2,my-22,w,22);ctx.fillStyle=preview?'#2563eb':sel?'#0f766e':'#111827';ctx.fillText(txt,mx-w/2+7,my-11)}if(sel){[it.a,it.b].forEach(pt=>{ctx.beginPath();ctx.arc(pt.x,pt.y,13,0,Math.PI*2);ctx.fillStyle='#2563eb';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke()})}};drawItems.forEach((it,i)=>paint(it,i));if(drawPreview)paint(drawPreview,-2,true);drawSummary()}
function drawUpdatePanel(){const it=drawSelectedItem(),inp=$('drawSelectedLength');if(inp){if(it){const v=drawLen(it.a,it.b).toFixed(2);if(document.activeElement!==inp)inp.value=v;inp.disabled=false}else{inp.value='';inp.disabled=true}}if(it){drawSetStatus((getLang()==='pt'?'Selecionado: ':'Selected: ')+formatFeetInchesFraction(drawLen(it.a,it.b)*12)+'. '+(getLang()==='pt'?'Arraste a linha ou os pontos azuis para editar. Use Novo lado para criar outro lado conectado.':'Drag the line or blue points to edit it. Use New Side to create another connected side.'))}else drawSetStatus(drawItems.length?(getLang()==='pt'?'Toque em um lado para editar ou desenhe outro lado.':'Tap a side to edit it, or draw another side.'):(getLang()==='pt'?'Desenhe o primeiro lado.':'Draw the first side.'))}
function drawSummary(){drawUpdatePanel();let total=0,fas=0,rail=0,stairs=0;drawItems.forEach(it=>{if(it.type==='stair'){stairs++;return}const len=drawLen(it.a,it.b);total+=len;if(it.fascia!==false)fas+=len;if(it.rail)rail+=len});if($('drawTotalLf'))$('drawTotalLf').textContent=total.toFixed(2)+' LF · '+formatFeetInchesFraction(total*12);if($('drawFasciaLf'))$('drawFasciaLf').textContent=fas.toFixed(2)+' LF · '+formatFeetInchesFraction(fas*12);if($('drawRailingLf'))$('drawRailingLf').textContent=rail.toFixed(2)+' LF · '+formatFeetInchesFraction(rail*12);if($('drawStairCount'))$('drawStairCount').textContent=stairs;const sides=drawItems.filter(x=>x.type==='side'),list=$('drawSideList');if(list)list.innerHTML=sides.map((it,i)=>{const len=drawLen(it.a,it.b),realIndex=drawItems.indexOf(it),sel=realIndex===drawSelected;return `<div class="side-row ${sel?'draw-side-selected':''}" style="grid-template-columns:1fr auto auto" onclick="drawSelected=${realIndex};drawEditExisting=true;drawNewSideOnce=false;drawRender()"><b>${getLang()==='pt'?'Lado':'Side'} ${i+1}: ${formatFeetInchesFraction(len*12)}</b><label><input type="checkbox" ${it.fascia!==false?'checked':''} onclick="event.stopPropagation()" onchange="drawItems[${realIndex}].fascia=this.checked;drawRender()"> Fascia</label><label><input type="checkbox" ${it.rail?'checked':''} onclick="event.stopPropagation()" onchange="drawItems[${realIndex}].rail=this.checked;drawRender()"> ${getLang()==='pt'?'Guarda-corpo':'Railing'}</label></div>`}).join('')+'<div class="draw-tip">'+(getLang()==='pt'?'Dica: toque em uma linha para editar. Para continuar o desenho, use Novo lado e arraste de um ponto azul.':'Tip: tap a line to edit it. To continue the drawing, use New Side and drag from a blue endpoint.')+'</div>'}
function drawUndo(){drawItems.pop();drawSelected=-1;drawRender()}
function drawClear(){drawItems=[];drawSelected=-1;drawRender()}
function drawSetSelectedLength(v){const it=drawSelectedItem(),len=Number(v);if(!it||!Number.isFinite(len)||len<=0)return;const old=drawLen(it.a,it.b)||1,scale=len/old;it.b={x:it.a.x+(it.b.x-it.a.x)*scale,y:it.a.y+(it.b.y-it.a.y)*scale};drawRender()}
function drawNudge(delta){const it=drawSelectedItem();if(!it)return appAlert('Select a side first.');drawSetSelectedLength(Math.max(.25,drawLen(it.a,it.b)+delta))}
function drawStraighten(){const it=drawSelectedItem();if(!it)return appAlert('Select a side first.');const dx=Math.abs(it.b.x-it.a.x),dy=Math.abs(it.b.y-it.a.y);if(dx>=dy)it.b.y=it.a.y;else it.b.x=it.a.x;drawRender()}
function drawToggleRail(){const it=drawSelectedItem();if(!it)return appAlert('Select a side first.');it.rail=!it.rail;drawRender()}
function drawToggleFascia(){const it=drawSelectedItem();if(!it)return appAlert('Select a side first.');it.fascia=it.fascia===false;drawRender()}
function drawDeleteSelected(){if(!drawSelectedItem())return appAlert('Select a side first.');drawItems.splice(drawSelected,1);drawSelected=-1;drawRender()}
function drawCloseShape(){const sides=drawItems.filter(x=>x.type==='side');if(sides.length<2)return appAlert('Draw at least two sides first.');const last=sides[sides.length-1],first=sides[0];drawItems.push({type:'side',a:{...last.b},b:{...first.a},fascia:true,rail:false});drawSelected=drawItems.length-1;drawRender()}
function drawAddShape(kind){
  const c=$('drawCanvas'); if(!c)return;
  const cx=c.width/2, cy=c.height/2, scale=drawScalePx();
  const addSide=(a,b)=>drawItems.push({type:'side',a,b,fascia:true,rail:false,shapeGroup:kind});
  if(kind==='rectangle'){
    const w=Math.min(12*scale,c.width*.55), h=Math.min(8*scale,c.height*.42);
    const p=[{x:cx-w/2,y:cy-h/2},{x:cx+w/2,y:cy-h/2},{x:cx+w/2,y:cy+h/2},{x:cx-w/2,y:cy+h/2}];
    for(let i=0;i<4;i++)addSide({...p[i]},{...p[(i+1)%4]});
  }else if(kind==='triangle'){
    const w=Math.min(12*scale,c.width*.55), h=Math.min(9*scale,c.height*.45);
    const p=[{x:cx,y:cy-h/2},{x:cx+w/2,y:cy+h/2},{x:cx-w/2,y:cy+h/2}];
    for(let i=0;i<3;i++)addSide({...p[i]},{...p[(i+1)%3]});
  }else if(kind==='circle'){
    const r=Math.min(6*scale,c.width*.23,c.height*.30), n=24;
    const p=Array.from({length:n},(_,i)=>({x:cx+Math.cos(-Math.PI/2+i*2*Math.PI/n)*r,y:cy+Math.sin(-Math.PI/2+i*2*Math.PI/n)*r}));
    for(let i=0;i<n;i++)addSide({...p[i]},{...p[(i+1)%n]});
  }else return;
  drawSelected=drawItems.length-1; drawRender();
  drawSetStatus((kind.charAt(0).toUpperCase()+kind.slice(1))+' added. Tap a side to edit its length.');
}

function applyDrawingToEstimate(){const sides=drawItems.filter(x=>x.type==='side');if(!sides.length)return appAlert('Draw at least one side.');customSides=sides.map((it,i)=>({name:'Draw Side '+(i+1),len:Number(drawLen(it.a,it.b).toFixed(2)),fascia:it.fascia!==false,rail:!!it.rail}));$('shapeMode').value='custom';if($('customArea')&&Number($('customArea').value||0)===0)$('customArea').value='0';lastAutoFascia=null;lastAutoRailing=null;openMorePage('estimate');syncCustomShape();useAutoFascia();useAutoRailing();appAlert('Drawing sides sent to estimate. Add area if this is an L-shape.')}
function initDrawing(){
  const c=$('drawCanvas');
  if(!c)return;
  c.style.touchAction='none';
  c.style.pointerEvents='auto';
  const wrap=c.closest('.draw-wrap') || c.parentElement;
  if(wrap){wrap.style.position='relative';wrap.style.touchAction='none';wrap.style.pointerEvents='auto';}

  // v145: real mobile drawing bridge. A transparent layer sits over the canvas and
  // captures Android/iPhone touch reliably, independent of old duplicated handlers.
  let layer=document.getElementById('drawTouchLayer');
  if(!layer && wrap){
    layer=document.createElement('div');
    layer.id='drawTouchLayer';
    layer.setAttribute('aria-label','Drawing touch layer');
    layer.style.cssText='position:absolute;inset:0;z-index:20;background:transparent;touch-action:none;-webkit-user-select:none;user-select:none;cursor:crosshair;';
    wrap.appendChild(layer);
  }
  const target=layer||c;
  if(target.dataset.ready==='v145'){ drawRender(); return; }
  target.dataset.ready='v145';

  let down=false, moved=false, start=null, drag=null, pointer=null;
  function source(ev){return (ev.touches&&ev.touches[0])||(ev.changedTouches&&ev.changedTouches[0])||ev}
  function halt(ev){try{ev.preventDefault()}catch(e){} try{ev.stopPropagation()}catch(e){}}
  function pos(ev, snap=true){
    const e=source(ev), r=c.getBoundingClientRect();
    let x=(e.clientX-r.left)*c.width/(r.width||1), y=(e.clientY-r.top)*c.height/(r.height||1);
    x=Math.max(0,Math.min(c.width,x)); y=Math.max(0,Math.min(c.height,y));
    if(snap && (($('drawSnap')?.value||'1')==='1')){const g=24;x=Math.round(x/g)*g;y=Math.round(y/g)*g;}
    return {x,y};
  }
  function fiveFootFrom(a){
    const len=5*drawScalePx();
    return drawSnapAxis(a,{x:Math.min(c.width-16,a.x+len),y:a.y});
  }
  function startDraw(ev){
    if(ev.pointerId!=null && pointer!=null && ev.pointerId!==pointer)return;
    halt(ev); down=true; moved=false; pointer=ev.pointerId??'touch';
    if(ev.pointerId!=null)try{target.setPointerCapture(ev.pointerId)}catch(e){}
    const raw=pos(ev,false), p=pos(ev,true);
    if(drawMode==='stair'){
      drawItems.push({type:'stair',x:p.x,y:p.y});
      drawSelected=drawItems.length-1; down=false; start=null; drag=null; drawRender(); return;
    }
    const hit=drawHit(raw);
    if(hit){
      drawSelected=hit.i;
      const it=drawItems[hit.i];
      const connectLines=(window.DBPRO_CONNECT_LINES!==false && localStorage.getItem('dbpro_connect_lines')!=='0');
      /* In independent mode, dragging from an existing endpoint creates a NEW side
         and leaves the original side unchanged. This is the expected workflow for
         branching a second line without moving the first one. */
      if(!connectLines && (hit.part==='a'||hit.part==='b')){
        const anchor=hit.part==='a'?it.a:it.b;
        start={x:anchor.x,y:anchor.y};
        drag=null;
        drawPreview={type:'side',a:{...start},b:fiveFootFrom(start),fascia:true,rail:false};
        drawSetStatus(getLang()==='pt'?'Linhas OFF: arraste para criar um novo lado independente.':'Lines OFF: drag to create a new independent side.');
        drawRender(); return;
      }
      if(hit.part==='a'||hit.part==='b'){
        drag={i:hit.i,part:hit.part,from:p,oa:{...it.a},ob:{...it.b}};
      }else{
        drag={i:hit.i,part:'line',from:p,oa:{...it.a},ob:{...it.b}};
      }
      start=null; drawPreview=null; drawRender(); return;
    }
    drawSelected=-1; start=p; drag=null;
    drawPreview={type:'side',a:{...p},b:fiveFootFrom(p),fascia:true,rail:false};
    drawSetStatus(getLang()==='pt'?'Arraste no quadro para desenhar.':'Drag on the grid to draw.');
    drawRender();
  }
  function moveDraw(ev){
    if(!down)return;
    if(ev.pointerId!=null && pointer!=null && ev.pointerId!==pointer)return;
    halt(ev); const p=pos(ev,true);
    if(start && Math.hypot(p.x-start.x,p.y-start.y)>3)moved=true;
    if(drag){
      const it=drawItems[drag.i]; if(!it)return;
      if(drag.part==='a') it.a=p;
      else if(drag.part==='b') it.b=p;
      else { const dx=p.x-drag.from.x, dy=p.y-drag.from.y; it.a={x:drag.oa.x+dx,y:drag.oa.y+dy}; it.b={x:drag.ob.x+dx,y:drag.ob.y+dy}; }
      drawRender(); return;
    }
    if(start){ drawPreview={type:'side',a:{...start},b:drawSnapAxis(start,p),fascia:true,rail:false}; drawRender(); }
  }
  function endDraw(ev){
    if(!down)return;
    if(ev && ev.pointerId!=null && pointer!=null && ev.pointerId!==pointer)return;
    if(ev)halt(ev); down=false; pointer=null;
    if(drag){drag=null; drawPreview=null; start=null; drawRender(); return;}
    if(!start){drawPreview=null; drawRender(); return;}
    let p=ev?pos(ev,true):fiveFootFrom(start);
    if(!moved || Math.hypot(p.x-start.x,p.y-start.y)<8) p=fiveFootFrom(start);
    else p=drawSnapAxis(start,p);
    drawItems.push({type:'side',a:{...start},b:{...p},fascia:true,rail:false});
    drawSelected=drawItems.length-1;
    start=null; drawPreview=null; moved=false; drawRender();
  }
  function cancelDraw(ev){if(ev)halt(ev);down=false;pointer=null;start=null;drag=null;drawPreview=null;drawRender();}

  let lastHandledDraw=0;
  const hasPointerDraw=!!window.PointerEvent;
  const downEventsDraw=hasPointerDraw?['pointerdown']:['touchstart','mousedown'];
  const moveEventsDraw=hasPointerDraw?['pointermove']:['touchmove','mousemove'];
  const upEventsDraw=hasPointerDraw?['pointerup']:['touchend','mouseup'];
  const cancelEventsDraw=hasPointerDraw?['pointercancel']:['touchcancel'];
  downEventsDraw.forEach(t=>target.addEventListener(t,function(ev){lastHandledDraw=Date.now();startDraw(ev)},{passive:false,capture:true}));
  moveEventsDraw.forEach(t=>window.addEventListener(t,function(ev){lastHandledDraw=Date.now();moveDraw(ev)},{passive:false,capture:true}));
  upEventsDraw.forEach(t=>window.addEventListener(t,function(ev){lastHandledDraw=Date.now();endDraw(ev)},{passive:false,capture:true}));
  cancelEventsDraw.forEach(t=>window.addEventListener(t,function(ev){lastHandledDraw=Date.now();cancelDraw(ev)},{passive:false,capture:true}));
  target.addEventListener('click',function(ev){halt(ev); if(Date.now()-lastHandledDraw<450)return; if(!down && !drag && !start){startDraw(ev); endDraw(ev)}},{passive:false,capture:true});

  setDrawMode('side');
  drawRender();
}

function renderAll(){
  const steps=[
    ['companies',()=>renderCompanies()],
    ['helpers',()=>renderHelpers()],
    ['dashboard',()=>renderDashboard()],
    ['projects',()=>renderProjects()],
    ['invoiceSelect',()=>renderInvoiceSelect()],
    ['calc',()=>calc()],
    ['invoice',()=>renderInvoice()],
    ['companySetup',()=>checkCompanySetup()],
    ['deckTools',()=>deckTools()],
    ['drawing',()=>initDrawing()]
  ];
  steps.forEach(([name,fn])=>{try{fn()}catch(e){console.error('Deck Builder Pro render step failed:',name,e)}});
}
migrate();/* v452: service worker lifecycle is managed centrally; do not delete caches or unregister on every load. */

const PROFILE_KEY='deck_builder_company_profile_v19';
function getProfile(){try{return JSON.parse(localStorage.getItem(PROFILE_KEY)||'{}')}catch(e){return {}}}
function loadProfile(){
 const x=getProfile();
 const map={profileCompany:'company',profileEmail:'email',profilePhone:'phone',profileAddress:'address',profileWebsite:'website',profileTerms:'terms'};
 Object.keys(map).forEach(id=>{const el=document.getElementById(id); if(el) el.value=x[map[id]]||''});
 const im=document.getElementById('profileLogoPreview'); if(im&&x.logo){im.src=x.logo;im.classList.remove('hidden')}
 applyProfileToDocs();
}
function previewProfileLogo(e){
 const f=e.target.files&&e.target.files[0]; if(!f)return;
 if(f.size>1500000){appAlert('Please choose a logo smaller than 1.5 MB.');e.target.value='';return}
 const r=new FileReader();r.onload=()=>{const im=document.getElementById('profileLogoPreview');im.src=r.result;im.classList.remove('hidden');im.dataset.pending=r.result};r.readAsDataURL(f)
}
function saveProfile(){
 const old=getProfile(), im=document.getElementById('profileLogoPreview');
 const x={company:profileCompany.value.trim(),email:profileEmail.value.trim(),phone:profilePhone.value.trim(),address:profileAddress.value.trim(),website:profileWebsite.value.trim(),terms:profileTerms.value.trim(),logo:(im&&im.dataset.pending)||old.logo||''};
 localStorage.setItem(PROFILE_KEY,JSON.stringify(x));profileMsg.textContent='Company profile saved.';applyProfileToDocs();setTimeout(()=>profileMsg.textContent='',2500)
}
function removeProfileLogo(){const x=getProfile();x.logo='';localStorage.setItem(PROFILE_KEY,JSON.stringify(x));const im=document.getElementById('profileLogoPreview');im.src='';im.dataset.pending='';im.classList.add('hidden');applyProfileToDocs()}
function applyProfileToDocs(){
 const x=getProfile(), logo=document.getElementById('invLogo');
 if(logo){if(x.logo){logo.src=x.logo;logo.classList.remove('hidden')}else logo.classList.add('hidden')}
}

function currentEstimateHtml(){
 const x=getProfile(), c=calc();
 const rows=[['Project Name',c.project],['Job Address',c.jobAddress],['Homeowner / Customer',c.client],['Company / General Contractor',c.jobCompany],['Company Contact',c.companyContact],['Contact Phone',c.contactPhone],['Status',c.status],['Area',Number(c.area||0).toFixed(2)+' sf'],['Estimated Total',money(c.total)],['Helper Cost',money(c.labor)],['Remaining',money(c.profit)],['Owner Hourly',money(c.hourly)+'/h']];
 return `<div><h2>${esc(x.company||'Deck Builder Pro')}</h2><p>${esc([x.email,x.phone,x.address,x.website].filter(Boolean).join(' • '))}</p><h1>ESTIMATE</h1><table style="width:100%;border-collapse:collapse;margin-top:16px">${rows.filter(r=>r[1]).map(r=>`<tr><td style="border-bottom:1px solid #ddd;padding:8px;font-weight:bold;width:42%">${esc(r[0])}</td><td style="border-bottom:1px solid #ddd;padding:8px">${esc(r[1])}</td></tr>`).join('')}</table>${c.notes?`<h3>Service Description</h3><p>${esc(c.notes)}</p>`:''}</div>`;
}
function currentEstimateText(){
 const name=(document.getElementById('project')?.value||'Project').trim();
 const customer=(document.getElementById('client')?.value||'').trim();
 const address=(document.getElementById('jobAddress')?.value||'').trim();
 const company=(document.getElementById('jobCompany')?.value||'').trim();
 const contact=(document.getElementById('companyContact')?.value||'').trim();
 const phone=(document.getElementById('contactPhone')?.value||'').trim();
 const total=document.getElementById('grand')?.textContent||'$0';
 const notes=(document.getElementById('notes')?.value||'').trim();
 const x=getProfile();
 return `${x.company||'Your Company'}\nESTIMATE\nProject: ${name}\nJob Address: ${address||'—'}\nHomeowner: ${customer||'—'}\nCompany / GC: ${company||'—'}\nCompany Contact: ${contact||'—'}\nContact Phone: ${phone||'—'}\nEstimated Total: ${total}\n${notes?`Description: ${notes}\n`:''}${x.phone?`Phone: ${x.phone}\n`:''}${x.email?`Email: ${x.email}\n`:''}${x.website?`${x.website}\n`:''}`;
}
function printEstimate(){
  var bodyEl = document.getElementById('estimateOutput') || document.getElementById('estimatePreview') || document.querySelector('.estimate-output');
  var body = bodyEl ? bodyEl.innerHTML : currentEstimateHtml();
  var logo = '';
  try {
    var logoEl = document.querySelector('img.logo, #companyLogo, .company-logo img');
    if(logoEl && logoEl.src) logo = '<img src="'+logoEl.src+'" style="max-height:80px;margin-bottom:16px">';
  } catch(e){}
  var doc = '<!doctype html><html><head><title>Estimate</title><meta name="viewport" content="width=device-width"><style>body{font-family:Arial,sans-serif;padding:36px;color:#17202a}.doc{max-width:760px;margin:auto;border:1px solid #ddd;padding:32px}h1{letter-spacing:2px}hr{border:0;border-top:2px solid #222}</style></head><body><div class="doc">'+logo+'<h1>ESTIMATE</h1><hr><div>'+body+'</div></div><scr'+'ipt>setTimeout(function(){window.print()},300)</scr'+'ipt></body></html>';
  var w = window.open('', '_blank');
  if(!w){
    appAlert('Popup blocked. Please allow popups to print the estimate.');
    return;
  }
  w.document.open();
  w.document.write(doc);
  w.document.close();
}




/* v133 Deck Profit live summary sync */
(function(){
  function syncDeckProfitPrice(){
    var p=document.getElementById('dpPrice');
    var a=document.getElementById('dpLivePrice');
    var b=document.getElementById('dpSidePrice');
    if(!p) return;
    if(a) a.textContent=p.textContent;
    if(b) b.textContent=p.textContent;
  }
  var old=window.calcDeckProfit;
  window.calcDeckProfit=function(){
    var r=old?old.apply(this,arguments):undefined;
    syncDeckProfitPrice();
    return r;
  };
  document.addEventListener('DOMContentLoaded', syncDeckProfitPrice);
})();
/* v123 surgical boot fix: run initial rendering only after all hoisted and non-hoisted app constants/functions are initialized. */
function bootDeckBuilderPro(){
  if(window.__deckBuilderProBooted) return;
  window.__deckBuilderProBooted = true;
  try{
    renderAll();
    if(typeof loadProfile === 'function') loadProfile();
    if(typeof applyTranslations === 'function') applyTranslations();
    if(typeof updateTutorialLanguage === 'function') updateTutorialLanguage();
  }catch(err){
    console.error('Deck Builder Pro boot failed:', err);
    try{ console.warn('Deck Builder Pro recovered after a boot warning.'); }catch(e){}
  }
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootDeckBuilderPro); else bootDeckBuilderPro();


setTimeout(function(){try{initStairFractionInputs();stairTools();}catch(e){}},0);

/* DB Pro v246 — complete stair localization, safe DOM-only patch */
(function(){
  const KEY='deckBuilderLanguageV31';
  const D={
    en:{title:'Professional Stair Designer',desc:'Design the stair geometry, review field measurements, and generate a practical cut list. Measurements accept decimals or fractions such as 17 3/8.',frame:'Frame-to-ground height (in)',frameHelp:'Measure from the top of the deck frame to the ground. The deck board thickness is added automatically for the stair calculation.',deck:'Deck board thickness (in)',deckHelp:'Choose Entered height to use the exact measurement provided without adding thickness. Other options add the selected board thickness to the calculation.',treadFinish:'Tread finish thickness (in)',treadFinishHelp:'This thickness is subtracted only from the bottom stringer cut. It does not change the finished riser height.',width:'Stair width (in)',tread:'Tread depth (in)',risers:'Calculated risers',auto:'Auto',autoHelp:'Calculated automatically from the total height. Edit the number to override it.',manualHelp:'Manual override active. Tap Auto to recalculate from the total height.',landing:'Top landing',deckLanding:'Deck surface is the top landing',indLanding:'Independent top tread',noFraction:'No fraction',alreadyIncluded:'Entered height',standard:'1 in (standard)',custom:'Custom',customPh:'Enter custom thickness',measured:'Measured frame height',thickness:'Deck board thickness',calcHeight:'Calculation height',finished:'Finished risers',treads:'Number of treads',landingResult:'Top landing',exact:'Exact riser height',rounded:'Rounded riser height (1/16 in)',bottom:'Bottom stringer cut (before deck boards)',bottomHelp:'Only the bottom stringer cut is reduced by the selected tread finish thickness. After the deck boards are installed, every finished riser will have the same height.',run:'Total stair run',pitch:'Stair pitch',diagonal:'Stringer length (along slope)',strings:'Recommended stringers',material:'Tread material',advanced:'Advanced Details',advancedSub:'Geometry · Construction · Safety',geometry:'Geometry',construction:'Construction',safety:'Safety & Clearance',totalRise:'Total rise',totalRun:'Total run',counts:'Risers / treads',riserHeight:'Riser height',treadDepth:'Tread depth',stringerLength:'Stringer length',nosing:'Tread overhang / nosing (in, optional)',floor:'Floor thickness (in, optional)',headroom:'Minimum headroom (in, optional)',overage:'Tread overage / underage',estMaterial:'Estimated tread material',opening:'Stairwell opening',headroomCheck:'Headroom check',planning:'Advanced values are planning aids. Verify finished-surface heights, landings, attachments, headroom and local code before construction.',show:'Show Calculation',view:'View Stair Drawing',hide:'Hide Stair Drawing',reverse:'Reverse Stair',expand:'Expand Drawing',cuts:'Generate Cut List',shop:'Generate Shop Drawing',estimate:'Use in Estimate'},
    pt:{title:'Calculadora Profissional de Escadas',desc:'Projete a geometria da escada, confira as medidas da obra e gere uma lista prática de cortes. As medidas aceitam decimais ou frações, como 17 3/8.',frame:'Altura do frame até o chão (pol.)',frameHelp:'Meça do topo do frame do deck até o chão. A espessura da tábua do deck é adicionada automaticamente ao cálculo da escada.',deck:'Espessura da tábua do deck (pol.)',deckHelp:'Selecione Altura informada para usar exatamente a medida digitada, sem adicionar espessura. Nas demais opções, a espessura escolhida é somada ao cálculo.',treadFinish:'Espessura do forro da pisada (pol.)',treadFinishHelp:'Esta espessura é descontada somente do último corte da longarina. Ela não altera a altura acabada dos espelhos.',width:'Largura da escada (pol.)',tread:'Profundidade da pisada (pol.)',risers:'Número de espelhos',auto:'Automático',autoHelp:'Calculado automaticamente pela altura total. Edite o número para substituir o cálculo.',manualHelp:'Ajuste manual ativo. Toque em Automático para recalcular pela altura total.',landing:'Patamar superior',deckLanding:'A superfície do deck é o patamar superior',indLanding:'Pisada superior independente',noFraction:'Sem fração',alreadyIncluded:'Altura informada',standard:'1 pol. (padrão)',custom:'Personalizada',customPh:'Digite a espessura personalizada',measured:'Altura medida do frame',thickness:'Espessura da tábua do deck',calcHeight:'Altura usada no cálculo',finished:'Espelhos acabados',treads:'Quantidade de pisadas',landingResult:'Patamar superior',exact:'Altura exata do espelho',rounded:'Altura arredondada do espelho (1/16 pol.)',bottom:'Corte inferior da longarina (antes das tábuas)',bottomHelp:'Somente o último corte da longarina é reduzido pela espessura selecionada do forro da pisada. Depois da instalação, todos os espelhos acabados terão a mesma altura.',run:'Avanço total da escada',pitch:'Inclinação da escada',diagonal:'Comprimento da longarina (inclinado)',strings:'Longarinas recomendadas',material:'Material das pisadas',advanced:'Detalhes avançados',advancedSub:'Geometria · Construção · Segurança',geometry:'Geometria',construction:'Construção',safety:'Segurança e altura livre',totalRise:'Altura total',totalRun:'Avanço total',counts:'Espelhos / pisadas',riserHeight:'Altura do espelho',treadDepth:'Profundidade da pisada',stringerLength:'Comprimento da longarina',nosing:'Balanço / nariz da pisada (pol., opcional)',floor:'Espessura do piso (pol., opcional)',headroom:'Altura livre mínima (pol., opcional)',overage:'Excesso / falta da pisada',estMaterial:'Material estimado das pisadas',opening:'Abertura da escada',headroomCheck:'Verificação da altura livre',planning:'Os valores avançados servem para planejamento. Confira as alturas acabadas, patamares, fixações, altura livre e o código local antes da construção.',show:'Mostrar cálculo',view:'Ver desenho da escada',hide:'Ocultar desenho da escada',reverse:'Inverter escada',expand:'Ampliar desenho',cuts:'Gerar lista de cortes',shop:'Gerar desenho técnico',estimate:'Usar no orçamento'},
    'pt-PT':{title:'Calculadora Profissional de Escadas',desc:'Projete a geometria da escada, confirme as medidas da obra e gere uma lista prática de cortes. As medidas aceitam decimais ou frações, como 17 3/8.',frame:'Altura do frame ao solo (pol.)',frameHelp:'Meça do topo do frame do deck ao solo. A espessura da tábua do deck é adicionada automaticamente ao cálculo da escada.',deck:'Espessura da tábua do deck (pol.)',deckHelp:'Selecione Altura informada para usar exatamente a medida introduzida, sem adicionar espessura. Nas restantes opções, a espessura escolhida é somada ao cálculo.',treadFinish:'Espessura do acabamento do degrau (pol.)',treadFinishHelp:'Esta espessura é descontada apenas do último corte da longarina. Não altera a altura acabada dos espelhos.',width:'Largura da escada (pol.)',tread:'Profundidade do degrau (pol.)',risers:'Número de espelhos',auto:'Automático',autoHelp:'Calculado automaticamente pela altura total. Edite o número para substituir o cálculo.',manualHelp:'Ajuste manual ativo. Toque em Automático para recalcular pela altura total.',landing:'Patamar superior',deckLanding:'A superfície do deck é o patamar superior',indLanding:'Degrau superior independente',noFraction:'Sem fração',alreadyIncluded:'Altura informada',standard:'1 pol. (padrão)',custom:'Personalizada',customPh:'Introduza a espessura personalizada',measured:'Altura medida do frame',thickness:'Espessura da tábua do deck',calcHeight:'Altura usada no cálculo',finished:'Espelhos acabados',treads:'Número de degraus',landingResult:'Patamar superior',exact:'Altura exata do espelho',rounded:'Altura arredondada do espelho (1/16 pol.)',bottom:'Corte inferior da longarina (antes das tábuas)',bottomHelp:'Somente o último corte da longarina é reduzido pela espessura selecionada do forro da pisada. Depois da instalação, todos os espelhos acabados terão a mesma altura.',run:'Avanço total da escada',pitch:'Inclinação da escada',diagonal:'Comprimento da longarina (inclinado)',strings:'Longarinas recomendadas',material:'Material dos degraus',advanced:'Detalhes avançados',advancedSub:'Geometria · Construção · Segurança',geometry:'Geometria',construction:'Construção',safety:'Segurança e altura livre',totalRise:'Altura total',totalRun:'Avanço total',counts:'Espelhos / degraus',riserHeight:'Altura do espelho',treadDepth:'Profundidade do degrau',stringerLength:'Comprimento da longarina',nosing:'Balanço / nariz do degrau (pol., opcional)',floor:'Espessura do piso (pol., opcional)',headroom:'Altura livre mínima (pol., opcional)',overage:'Excesso / falta do degrau',estMaterial:'Material estimado dos degraus',opening:'Abertura da escada',headroomCheck:'Verificação da altura livre',planning:'Os valores avançados servem para planeamento. Confirme as alturas acabadas, patamares, fixações, altura livre e o código local antes da construção.',show:'Mostrar cálculo',view:'Ver desenho da escada',hide:'Ocultar desenho da escada',reverse:'Inverter escada',expand:'Ampliar desenho',cuts:'Gerar lista de cortes',shop:'Gerar desenho técnico',estimate:'Usar no orçamento'},
    es:{title:'Diseñador Profesional de Escaleras',desc:'Diseñe la geometría de la escalera, revise las medidas de obra y genere una lista práctica de cortes. Las medidas aceptan decimales o fracciones, como 17 3/8.',frame:'Altura del bastidor al suelo (in)',frameHelp:'Mida desde la parte superior del bastidor del deck hasta el suelo. El espesor de la tabla se agrega automáticamente al cálculo de la escalera.',deck:'Espesor de la tabla del deck (in)',deckHelp:'Seleccione Altura ingresada para usar exactamente la medida escrita, sin añadir espesor. Las demás opciones suman el espesor elegido al cálculo.',treadFinish:'Espesor del acabado de la huella (in)',treadFinishHelp:'Este espesor se descuenta solamente del último corte de la zanca. No cambia la altura terminada de las contrahuellas.',width:'Ancho de la escalera (in)',tread:'Profundidad de huella (in)',risers:'Número de contrahuellas',auto:'Automático',autoHelp:'Calculado automáticamente según la altura total. Edite el número para reemplazar el cálculo.',manualHelp:'Ajuste manual activo. Pulse Automático para recalcular según la altura total.',landing:'Descanso superior',deckLanding:'La superficie del deck es el descanso superior',indLanding:'Huella superior independiente',noFraction:'Sin fracción',alreadyIncluded:'Altura ingresada',standard:'1 in (estándar)',custom:'Personalizado',customPh:'Ingrese un espesor personalizado',measured:'Altura medida del bastidor',thickness:'Espesor de la tabla del deck',calcHeight:'Altura usada para el cálculo',finished:'Contrahuellas terminadas',treads:'Número de huellas',landingResult:'Descanso superior',exact:'Altura exacta de contrahuella',rounded:'Altura redondeada (1/16 in)',bottom:'Corte inferior de la zanca (antes de las tablas)',bottomHelp:'La contrahuella inferior se reduce según el espesor de la tabla. Después de instalar las tablas, todas las contrahuellas terminadas tendrán la misma altura.',run:'Recorrido total de la escalera',pitch:'Inclinación de la escalera',diagonal:'Longitud de la zanca (diagonal)',strings:'Zancas recomendadas',material:'Material de las huellas',advanced:'Detalles avanzados',advancedSub:'Geometría · Construcción · Seguridad',geometry:'Geometría',construction:'Construcción',safety:'Seguridad y altura libre',totalRise:'Altura total',totalRun:'Recorrido total',counts:'Contrahuellas / huellas',riserHeight:'Altura de contrahuella',treadDepth:'Profundidad de huella',stringerLength:'Longitud de la zanca',nosing:'Voladizo / nariz de huella (in, opcional)',floor:'Espesor del piso (in, opcional)',headroom:'Altura libre mínima (in, opcional)',overage:'Exceso / falta de huella',estMaterial:'Material estimado de huellas',opening:'Abertura de la escalera',headroomCheck:'Verificación de altura libre',planning:'Los valores avanzados son ayudas de planificación. Verifique alturas terminadas, descansos, fijaciones, altura libre y código local antes de construir.',show:'Mostrar cálculo',view:'Ver dibujo de la escalera',hide:'Ocultar dibujo de la escalera',reverse:'Invertir escalera',expand:'Ampliar dibujo',cuts:'Generar lista de cortes',shop:'Generar plano técnico',estimate:'Usar en presupuesto'},
    fr:{title:'Concepteur Professionnel d’Escaliers',desc:'Concevez la géométrie de l’escalier, vérifiez les mesures du chantier et générez une liste de coupe pratique. Les mesures acceptent les décimales ou les fractions, comme 17 3/8.',frame:'Hauteur du cadre au sol (po)',frameHelp:'Mesurez du haut du cadre de la terrasse jusqu’au sol. L’épaisseur de la lame est ajoutée automatiquement au calcul de l’escalier.',deck:'Épaisseur de la lame de terrasse (po)',deckHelp:'Choisissez Hauteur saisie pour utiliser exactement la mesure entrée, sans ajouter d’épaisseur. Les autres options ajoutent l’épaisseur sélectionnée au calcul.',width:'Largeur de l’escalier (po)',tread:'Profondeur de marche (po)',risers:'Nombre de contremarches',auto:'Auto',autoHelp:'Calculé automatiquement à partir de la hauteur totale. Modifiez le nombre pour remplacer le calcul.',manualHelp:'Réglage manuel actif. Touchez Auto pour recalculer à partir de la hauteur totale.',landing:'Palier supérieur',deckLanding:'La surface de la terrasse est le palier supérieur',indLanding:'Marche supérieure indépendante',noFraction:'Sans fraction',alreadyIncluded:'Hauteur saisie',standard:'1 po (standard)',custom:'Personnalisée',customPh:'Saisissez une épaisseur personnalisée',measured:'Hauteur mesurée du cadre',thickness:'Épaisseur de la lame',calcHeight:'Hauteur utilisée pour le calcul',finished:'Contremarches finies',treads:'Nombre de marches',landingResult:'Palier supérieur',exact:'Hauteur exacte de contremarche',rounded:'Hauteur arrondie (1/16 po)',bottom:'Coupe inférieure du limon (avant les lames)',bottomHelp:'La contremarche inférieure est réduite de l’épaisseur de la lame. Après la pose, toutes les contremarches finies auront la même hauteur.',run:'Reculement total de l’escalier',pitch:'Inclinaison de l’escalier',diagonal:'Longueur du limon (diagonale)',strings:'Limons recommandés',material:'Matériau des marches',advanced:'Détails avancés',advancedSub:'Géométrie · Construction · Sécurité',geometry:'Géométrie',construction:'Construction',safety:'Sécurité et échappée',totalRise:'Hauteur totale',totalRun:'Reculement total',counts:'Contremarches / marches',riserHeight:'Hauteur de contremarche',treadDepth:'Profondeur de marche',stringerLength:'Longueur du limon',nosing:'Débord / nez de marche (po, facultatif)',floor:'Épaisseur du plancher (po, facultatif)',headroom:'Échappée minimale (po, facultatif)',overage:'Excédent / manque de marche',estMaterial:'Matériau estimé des marches',opening:'Ouverture de l’escalier',headroomCheck:'Vérification de l’échappée',planning:'Les valeurs avancées servent à la planification. Vérifiez les hauteurs finies, les paliers, les fixations, l’échappée et le code local avant la construction.',show:'Afficher le calcul',view:'Voir le dessin de l’escalier',hide:'Masquer le dessin de l’escalier',reverse:'Inverser l’escalier',expand:'Agrandir le dessin',cuts:'Générer la liste de coupe',shop:'Générer le plan technique',estimate:'Utiliser dans le devis'},
    it:{title:'Progettista Professionale di Scale',desc:'Progetta la geometria della scala, controlla le misure di cantiere e genera una lista pratica dei tagli. Le misure accettano decimali o frazioni, come 17 3/8.',frame:'Altezza del telaio da terra (in)',frameHelp:'Misura dalla parte superiore del telaio del deck fino a terra. Lo spessore della tavola viene aggiunto automaticamente al calcolo della scala.',deck:'Spessore della tavola del deck (in)',deckHelp:'Seleziona Altezza inserita per usare esattamente la misura digitata, senza aggiungere spessore. Le altre opzioni sommano al calcolo lo spessore scelto.',width:'Larghezza della scala (in)',tread:'Profondità della pedata (in)',risers:'Numero di alzate',auto:'Automatico',autoHelp:'Calcolato automaticamente dall’altezza totale. Modifica il numero per sostituire il calcolo.',manualHelp:'Regolazione manuale attiva. Tocca Automatico per ricalcolare dall’altezza totale.',landing:'Pianerottolo superiore',deckLanding:'La superficie del deck è il pianerottolo superiore',indLanding:'Pedata superiore indipendente',noFraction:'Nessuna frazione',alreadyIncluded:'Altezza inserita',standard:'1 in (standard)',custom:'Personalizzato',customPh:'Inserisci uno spessore personalizzato',measured:'Altezza misurata del telaio',thickness:'Spessore della tavola del deck',calcHeight:'Altezza usata per il calcolo',finished:'Alzate finite',treads:'Numero di pedate',landingResult:'Pianerottolo superiore',exact:'Altezza esatta dell’alzata',rounded:'Altezza arrotondata (1/16 in)',bottom:'Taglio inferiore del cosciale (prima delle tavole)',bottomHelp:'L’alzata inferiore viene ridotta dello spessore della tavola. Dopo l’installazione, tutte le alzate finite avranno la stessa altezza.',run:'Sviluppo totale della scala',pitch:'Inclinazione della scala',diagonal:'Lunghezza del cosciale (diagonale)',strings:'Cosciali consigliati',material:'Materiale delle pedate',advanced:'Dettagli avanzati',advancedSub:'Geometria · Costruzione · Sicurezza',geometry:'Geometria',construction:'Costruzione',safety:'Sicurezza e altezza libera',totalRise:'Altezza totale',totalRun:'Sviluppo totale',counts:'Alzate / pedate',riserHeight:'Altezza dell’alzata',treadDepth:'Profondità della pedata',stringerLength:'Lunghezza del cosciale',nosing:'Sporgenza / naso pedata (in, opzionale)',floor:'Spessore pavimento (in, opzionale)',headroom:'Altezza libera minima (in, opzionale)',overage:'Eccedenza / mancanza pedata',estMaterial:'Materiale stimato delle pedate',opening:'Apertura della scala',headroomCheck:'Verifica altezza libera',planning:'I valori avanzati sono strumenti di pianificazione. Verifica quote finite, pianerottoli, fissaggi, altezza libera e normativa locale prima della costruzione.',show:'Mostra calcolo',view:'Vedi disegno scala',hide:'Nascondi disegno scala',reverse:'Inverti scala',expand:'Ingrandisci disegno',cuts:'Genera lista tagli',shop:'Genera disegno tecnico',estimate:'Usa nel preventivo'}
  };
  function norm(v){v=String(v||'en');if(v==='pt-PT')return v;v=v.toLowerCase();if(v.startsWith('pt'))return'pt';if(v.startsWith('es'))return'es';if(v.startsWith('fr'))return'fr';if(v.startsWith('it'))return'it';return'en'}
  function lang(){const sel=document.getElementById('languageSelect');return norm(localStorage.getItem(KEY)||localStorage.getItem('dbproLanguage')||sel?.value||'en')}
  function label(id,text){let e=document.getElementById(id);if(!e)return;let box=e.parentElement;while(box&&box!==document.body&&!box.querySelector(':scope > label'))box=box.parentElement;const l=box?.querySelector(':scope > label');if(l)l.textContent=text}
  function result(id,text){const e=document.getElementById(id);const s=e?.parentElement?.querySelector(':scope > span');if(s)s.textContent=text}
  function opt(sel,value,text){const o=document.querySelector(`#${sel} option[value="${value}"]`);if(o)o.textContent=text}
  function apply(){const root=document.getElementById('stTotalRise')?.closest('.card');if(!root)return;const c=D[lang()]||D.en;
    const h2=[...root.querySelectorAll('h2')].find(x=>x.nextElementSibling?.classList?.contains('small')&&x.nextElementSibling.textContent.includes('17 3/8'))||[...root.querySelectorAll('h2')].find(x=>/Stair|Escad|Escaler|Scale/.test(x.textContent));if(h2){h2.textContent=c.title;const d=h2.nextElementSibling;if(d?.classList.contains('small'))d.textContent=c.desc}
    const page=root.closest('.page');const pageH=page?.querySelector(':scope > h1');if(pageH&&/Stair|Escad|Escaler|Scale/.test(pageH.textContent))pageH.textContent=c.title;
    label('stTotalRiseWhole',c.frame);label('stDeckThickness',c.deck);label('stTreadFinishThickness',c.treadFinish||'Tread finish thickness (in)');label('stWidth',c.width);label('stTreadDepthWhole',c.tread);label('stManualRisers',c.risers);label('stTopLanding',c.landing);label('stNosing',c.nosing);label('stFloorThickness',c.floor);label('stHeadroom',c.headroom);
    const fb=document.getElementById('stTotalRiseWhole')?.parentElement?.parentElement;const fh=fb?.querySelector(':scope > .small');if(fh)fh.textContent=c.frameHelp;const db=document.getElementById('stDeckThickness')?.parentElement;const dh=db?.querySelector(':scope > .small');if(dh)dh.textContent=c.deckHelp;const tf=document.getElementById('stTreadFinishThickness')?.parentElement;const th=tf?.querySelector(':scope > .small');if(th)th.textContent=c.treadFinishHelp||'';
    opt('stTotalRiseFrac','0',c.noFraction);opt('stTreadDepthFrac','0',c.noFraction);opt('stDeckThickness','0',c.alreadyIncluded||'Already included');opt('stDeckThickness','1',c.standard);opt('stDeckThickness','custom',c.custom);opt('stTopLanding','deck',c.deckLanding);opt('stTopLanding','independent',c.indLanding);const cp=document.getElementById('stDeckThicknessCustom');if(cp)cp.placeholder=c.customPh;
    const auto=document.getElementById('stAutoRisers');if(auto)auto.textContent=c.auto;const mh=document.getElementById('stRiserModeHelp');if(mh)mh.textContent=(document.getElementById('stMode')?.value==='manual'?c.manualHelp:c.autoHelp);
    [[ 'stFrameHeightResult',c.measured],['stDeckThicknessResult',c.thickness],['stCalculatedHeightResult',c.calcHeight],['stRisers',c.finished],['stTreads',c.treads],['stLandingResult',c.landingResult],['stRiserHeight',c.exact],['stTapeRiser',c.rounded],['stBottomRiser',c.bottom],['stRun',c.run],['stAngle',c.pitch],['stStringer',c.diagonal],['stStringers',c.strings],['stTreadMaterial',c.material],['stAdvRise',c.totalRise],['stAdvRun',c.totalRun],['stAdvCounts',c.counts],['stAdvRiser',c.riserHeight],['stAdvTread',c.treadDepth],['stAdvPitch',c.pitch],['stAdvStringer',c.stringerLength],['stAdvOverage',c.overage],['stAdvStringers',c.strings],['stAdvMaterial',c.estMaterial],['stAdvOpening',c.opening],['stAdvHeadroom',c.headroomCheck]].forEach(x=>result(...x));
    const det=document.getElementById('stAdvanced');const sum=det?.querySelector('summary');if(sum){sum.childNodes[0].nodeValue=c.advanced+' ';const sp=sum.querySelector('span');if(sp)sp.textContent=c.advancedSub}const hs=det?.querySelectorAll('h3');if(hs?.[0])hs[0].textContent=c.geometry;if(hs?.[1])hs[1].textContent=c.construction;if(hs?.[2])hs[2].textContent=c.safety;const p=det?.querySelector('.small:last-child');if(p)p.textContent=c.planning;
    const btns={stShowCalc:c.show,stReverse:c.reverse,stExpandDrawing:c.expand,stCutList:c.cuts,stShopDrawing:c.shop,stUseEstimate:c.estimate};Object.entries(btns).forEach(([id,t])=>{const e=document.getElementById(id);if(e)e.textContent=t});const vb=document.getElementById('stViewDrawing');if(vb)vb.textContent=document.getElementById('stPreviewWrap')?.style.display==='block'?c.hide:c.view;const cb=document.getElementById('stCarpenterMode');if(cb&&typeof stairCarpenterModeLabel==='function')cb.textContent=stairCarpenterModeLabel();
    try{window.currentLang=lang();if(typeof stairTools==='function')stairTools()}catch(e){}
  }
  window.localizeStairUi=apply;
  const old=window.setAppLanguage;window.__dbproLegacySetAppLanguage=function(v){localStorage.setItem(KEY,v);localStorage.setItem('dbproLanguage',v);if(old)old.apply(this,arguments);setTimeout(apply,0);setTimeout(apply,150)};
  document.addEventListener('change',e=>{if(e.target?.id==='languageSelect')setTimeout(apply,0)});
  /* v464: removed global click retranslation and 500 ms polling.
     They rewrote labels after every tap and caused visible layout jumps. */
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(apply,100));else setTimeout(apply,100);
})();

/* DB Pro v974 — Resumo e Conferência Inteligente da Escada */
(function(){
  const COPY={
    pt:{summary:'Resumo da escada',risers:'Espelhos',riser:'Altura do espelho',treads:'Pisadas',depth:'Profundidade',pitch:'Inclinação',stringer:'Longarina',geometry:'Geometria',stringerGroup:'Longarina',materials:'Materiais',check:'Conferir projeto',checkTitle:'Conferência de obra',ok:'Projeto consistente para conferência em campo',review:'Itens que precisam de revisão',uniform:'Altura dos espelhos uniforme',treadOk:'Profundidade da pisada adequada',pitchOk:'Inclinação em faixa confortável',bottomOk:'Corte inferior calculado corretamente',stringersOk:'Quantidade de longarinas calculada',riserHigh:'Espelho acima of 7 3/4 pol.',treadShort:'Pisada abaixo of 10 pol.',pitchHigh:'Inclinação acima de 40°',pitchLow:'Inclinação abaixo de 25°',bottomBad:'Revise o corte inferior da longarina',missing:'Informe medidas válidas para executar a conferência',notice:'Verificação de planejamento. Confirme o código local e as condições reais da obra.'},
    en:{summary:'Stair summary',risers:'Risers',riser:'Riser height',treads:'Treads',depth:'Tread depth',pitch:'Pitch',stringer:'Stringer',geometry:'Geometry',stringerGroup:'Stringer',materials:'Materials',check:'Check project',checkTitle:'Field check',ok:'Project is internally consistent for field review',review:'Items requiring review',uniform:'Riser heights are uniform',treadOk:'Tread depth is adequate',pitchOk:'Pitch is in a comfortable range',bottomOk:'Bottom cut is calculated correctly',stringersOk:'Stringer quantity calculated',riserHigh:'Riser exceeds 7 3/4 in',treadShort:'Tread is under 10 in',pitchHigh:'Pitch exceeds 40°',pitchLow:'Pitch is below 25°',bottomBad:'Review the bottom stringer cut',missing:'Enter valid measurements to run the check',notice:'Planning check only. Verify local code and actual field conditions.'},
    es:{summary:'Resumen de la escalera',risers:'Contrahuellas',riser:'Altura de contrahuella',treads:'Huellas',depth:'Profundidad',pitch:'Inclinación',stringer:'Zanca',geometry:'Geometría',stringerGroup:'Zanca',materials:'Materiales',check:'Comprobar proyecto',checkTitle:'Comprobación de obra',ok:'Proyecto coherente para revisión en obra',review:'Elementos que requieren revisión',uniform:'Altura uniforme de contrahuellas',treadOk:'Profundidad de huella adecuada',pitchOk:'Inclinación en rango cómodo',bottomOk:'Corte inferior calculado correctamente',stringersOk:'Cantidad de zancas calculada',riserHigh:'Contrahuella superior a 7 3/4 in',treadShort:'Huella inferior a 10 in',pitchHigh:'Inclinación superior a 40°',pitchLow:'Inclinación inferior a 25°',bottomBad:'Revise el corte inferior de la zanca',missing:'Ingrese medidas válidas para comprobar',notice:'Comprobación de planificación. Verifique el código local y la obra real.'},
    fr:{summary:'Résumé de l’escalier',risers:'Contremarches',riser:'Hauteur de contremarche',treads:'Marches',depth:'Profondeur',pitch:'Inclinaison',stringer:'Limon',geometry:'Géométrie',stringerGroup:'Limon',materials:'Matériaux',check:'Vérifier le projet',checkTitle:'Vérification chantier',ok:'Projet cohérent pour la vérification sur site',review:'Éléments à vérifier',uniform:'Hauteurs of contremarche uniformes',treadOk:'Profondeur de marche adéquate',pitchOk:'Inclinaison confortable',bottomOk:'Coupe inférieure correctement calculée',stringersOk:'Nombre de limons calculé',riserHigh:'Contremarche supérieure à 7 3/4 po',treadShort:'Marche inférieure à 10 po',pitchHigh:'Inclinaison supérieure à 40°',pitchLow:'Inclinaison inférieure à 25°',bottomBad:'Vérifiez la coupe inférieure du limon',missing:'Saisissez des mesures valides',notice:'Vérification de planification. Confirmez le code local et les conditions réelles.'},
    it:{summary:'Riepilogo scala',risers:'Alzate',riser:'Altezza alzata',treads:'Pedate',depth:'Profondità',pitch:'Inclinazione',stringer:'Cosciale',geometry:'Geometria',stringerGroup:'Cosciale',materials:'Materiali',check:'Controlla progetto',checkTitle:'Controllo in cantiere',ok:'Progetto coerente per la verifica in cantiere',review:'Elementi da rivedere',uniform:'Altezze delle alzate uniformi',treadOk:'Profondità pedata adeguata',pitchOk:'Inclinazione confortevole',bottomOk:'Taglio inferiore calcolato correttamente',stringersOk:'Numero di cosciali calcolato',riserHigh:'Alzata superiore a 7 3/4 in',treadShort:'Pedata inferiore a 10 in',pitchHigh:'Inclinazione superiore a 40°',pitchLow:'Inclinazione inferiore a 25°',bottomBad:'Rivedere il taglio inferiore del cosciale',missing:'Inserisci misure valide',notice:'Controllo di pianificazione. Verifica normativa locale e condizioni reali.'}
  };
  function lang(){const l=typeof stairUiLang==='function'?stairUiLang():'en';return l==='pt-PT'?'pt':l}
  function c(){return COPY[lang()]||COPY.en}
  function make(){
    if(document.getElementById('stSmartSummary'))return;
    const anchor=document.getElementById('stFrameHeightResult')?.parentElement;if(!anchor)return;
    const box=document.createElement('section');box.id='stSmartSummary';box.className='st-smart-summary';
    box.innerHTML='<div class="st-smart-title" id="stSmartTitle"></div><div class="st-smart-grid">'+
      '<div><span id="stSmartRisersL"></span><b id="stSmartRisers">—</b></div><div><span id="stSmartRiserL"></span><b id="stSmartRiser">—</b></div><div><span id="stSmartTreadsL"></span><b id="stSmartTreads">—</b></div><div><span id="stSmartDepthL"></span><b id="stSmartDepth">—</b></div><div><span id="stSmartPitchL"></span><b id="stSmartPitch">—</b></div><div><span id="stSmartStringerL"></span><b id="stSmartStringer">—</b></div></div></section>';
    anchor.parentNode.insertBefore(box,anchor);
    const adv=document.getElementById('stAdvanced');
    const check=document.createElement('section');check.id='stSmartCheck';check.className='st-smart-check';
    check.innerHTML='<button type="button" id="stSmartCheckBtn" class="primary"></button><div id="stSmartCheckResult" class="st-smart-check-result" hidden></div>';
    adv?.parentNode.insertBefore(check,adv);
    [['stRisers','stGroupGeometry'],['stStringers','stGroupStringer'],['stTreadMaterial','stGroupMaterials']].forEach(([id,gid])=>{
      const row=document.getElementById(id)?.parentElement;if(!row||document.getElementById(gid))return;
      const h=document.createElement('div');h.id=gid;h.className='st-group-heading';row.parentNode.insertBefore(h,row);
    });
    document.getElementById('stSmartCheckBtn')?.addEventListener('click',()=>renderCheck(true));
  }
  function values(){
    const frame=Number(document.getElementById('stTotalRise')?.value||0),deck=typeof stairDeckThickness==='function'?stairDeckThickness():0,total=frame+deck;
    const risers=Math.max(0,Number(document.getElementById('stManualRisers')?.value||0));
    const tread=Number(document.getElementById('stTreadDepth')?.value||0),rise=risers?total/risers:0,treads=risers?(document.getElementById('stTopLanding')?.value==='independent'?risers:Math.max(0,risers-1)):0;
    const run=treads*tread,angle=tread&&rise?Math.atan(rise/tread)*180/Math.PI:0,stringer=Math.sqrt(total*total+run*run)/12,bottom=rise-deck,width=Number(document.getElementById('stWidth')?.value||0),strings=width?Math.max(2,Math.ceil(width/16)+1):0;
    return {frame,deck,total,risers,tread,rise,treads,run,angle,stringer,bottom,strings,valid:frame>0&&risers>0&&tread>0&&bottom>0};
  }
  function text(id,v){const e=document.getElementById(id);if(e)e.textContent=v}
  function update(){
    make();const C=c(),r=values();
    text('stSmartTitle',C.summary);text('stSmartRisersL',C.risers);text('stSmartRiserL',C.riser);text('stSmartTreadsL',C.treads);text('stSmartDepthL',C.depth);text('stSmartPitchL',C.pitch);text('stSmartStringerL',C.stringer);
    text('stSmartRisers',r.valid?r.risers:'—');text('stSmartRiser',r.valid?formatImperialInches(r.rise):'—');text('stSmartTreads',r.valid?r.treads:'—');text('stSmartDepth',r.valid?formatImperialInches(r.tread):'—');text('stSmartPitch',r.valid?r.angle.toFixed(1)+'°':'—');const ss=document.getElementById('stSmartStringer');if(ss){ss.innerHTML=r.valid?'<span class="st-stringer-primary">'+formatFeetInchesFraction(r.stringer*12)+'</span><small class="st-stringer-secondary">≈ '+r.stringer.toFixed(2)+' ft</small>':'—';}
    text('stSmartCheckBtn','✓ '+C.check);text('stGroupGeometry',C.geometry);text('stGroupStringer',C.stringerGroup);text('stGroupMaterials',C.materials);
    const open=!document.getElementById('stSmartCheckResult')?.hidden;if(open)renderCheck(false);
  }
  function renderCheck(open){
    make();const C=c(),r=values(),host=document.getElementById('stSmartCheckResult');if(!host)return;
    if(open)host.hidden=false;
    if(!r.valid){host.className='st-smart-check-result warn';host.innerHTML='<b>'+C.checkTitle+'</b><p>⚠ '+C.missing+'</p><small>'+C.notice+'</small>';return}
    const ok=[],warn=[];ok.push(C.uniform);
    r.rise<=7.75?ok.push(C.riser):warn.push(C.riserHigh);
    r.tread>=10?ok.push(C.treadOk):warn.push(C.treadShort);
    if(r.angle>40)warn.push(C.pitchHigh);else if(r.angle<25)warn.push(C.pitchLow);else ok.push(C.pitchOk);
    r.bottom>0?ok.push(C.bottomOk):warn.push(C.bottomBad);if(r.strings>0)ok.push(C.stringersOk);
    host.className='st-smart-check-result '+(warn.length?'warn':'ok');
    host.innerHTML='<b>'+C.checkTitle+'</b><div class="st-check-head">'+(warn.length?'⚠ '+C.review:'✓ '+C.ok)+'</div>'+ok.map(x=>'<p>✓ '+x+'</p>').join('')+warn.map(x=>'<p>⚠ '+x+'</p>').join('')+'<small>'+C.notice+'</small>';
  }
  const css=document.createElement('style');css.textContent=`
    .st-smart-summary{margin:14px 0 16px;padding:16px;border:1px solid #bfdbfe;border-radius:18px;background:linear-gradient(180deg,#eff6ff,#f8fbff)}
    .st-smart-title{font-size:17px;font-weight:900;color:#1e3a8a;margin-bottom:12px;text-transform:uppercase;letter-spacing:.02em}
    .st-smart-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.st-smart-grid>div{padding:11px 12px;border-radius:13px;background:#fff;border:1px solid #dbeafe;min-width:0}.st-smart-grid span{display:block;font-size:12px;color:#64748b;font-weight:700;margin-bottom:4px}.st-smart-grid b{display:block;font-size:18px;color:#172033;overflow-wrap:anywhere}.st-smart-grid #stSmartStringer{line-height:1.05}.st-stringer-primary{display:block!important;font-size:18px!important;font-weight:900!important;color:#172033!important;white-space:nowrap}.st-stringer-secondary{display:block;margin-top:5px;font-size:11px;font-weight:800;color:#64748b;white-space:nowrap}
    .st-group-heading{margin:17px 0 6px;padding:7px 2px 5px;color:#1d4ed8;font-size:14px;font-weight:900;text-transform:uppercase;letter-spacing:.04em;border-bottom:2px solid #dbeafe}
    .st-smart-check{margin:14px 0}.st-smart-check button{width:100%;min-height:48px}.st-smart-check-result{margin-top:10px;padding:15px;border-radius:15px;border:1px solid}.st-smart-check-result.ok{background:#ecfdf3;border-color:#86efac;color:#166534}.st-smart-check-result.warn{background:#fff7ed;border-color:#fdba74;color:#9a3412}.st-smart-check-result b{font-size:17px}.st-smart-check-result .st-check-head{font-weight:800;margin:8px 0}.st-smart-check-result p{margin:7px 0;font-weight:650}.st-smart-check-result small{display:block;margin-top:10px;line-height:1.35;opacity:.9}
    @media(min-width:720px){.st-smart-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
  `;document.head.appendChild(css);
  const old=window.stairTools;if(typeof old==='function'){window.stairTools=function(){const r=old.apply(this,arguments);try{update()}catch(e){}return r}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(update,150));else setTimeout(update,150);
  document.addEventListener('change',e=>{if(e.target?.id==='languageSelect')setTimeout(update,80)});
})();
