/* DB Pro P84.22.59 — Verified PWA Update Repair */
(function(){
'use strict';
const BUILD=(window.DBPRO_CONFIG&&window.DBPRO_CONFIG.build)||'P84.23.20', VERSION='1.0.0';
const $=id=>document.getElementById(id);
const HISTORY_KEY='dbproDiagnosticsHistoryV1';
function connectionType(){const c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;return c?(c.effectiveType||c.type||'Unknown'):'Unavailable'}
function downlink(){const c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;return c&&Number.isFinite(c.downlink)?`${c.downlink} Mbps`:'Unavailable'}
function lastSync(){try{const keys=Object.keys(localStorage).filter(k=>/sync|updated|modified|saved/i.test(k));let best=0;for(const k of keys){const v=localStorage.getItem(k)||'';const ts=Date.parse(v);if(Number.isFinite(ts)&&ts>best)best=ts}return best?new Date(best).toLocaleString():'Not available'}catch(_){return'Not available'}}
function saveHistory(score,status,failed){try{const h=JSON.parse(localStorage.getItem(HISTORY_KEY)||'[]');h.unshift({date:new Date().toISOString(),score,status,failed,build:BUILD});localStorage.setItem(HISTORY_KEY,JSON.stringify(h.slice(0,10)))}catch(_){}}
function historyRows(){try{const h=JSON.parse(localStorage.getItem(HISTORY_KEY)||'[]');if(!h.length)return'<div class="dbpro-history-empty">No diagnostic history yet.</div>';return h.slice(0,5).map(x=>`<div class="dbpro-history-row"><span>${esc(new Date(x.date).toLocaleString())}</span><strong class="${x.score>=90?'pass':x.score>=70?'warn':'fail'}">${esc(x.score)} / 100</strong></div>`).join('')}catch(_){return'<div class="dbpro-history-empty">History unavailable.</div>'}}
function scoreFrom(results){if(!results.length)return 0;const passed=results.filter(r=>r.ok).length;return Math.max(0,Math.min(100,Math.round((passed/results.length)*100)))}
function scoreLabel(score){return score>=90?'Excellent':score>=70?'Needs attention':'Critical'}
function updateHealthScore(score){const n=$('dbproHealthScoreNumber'),l=$('dbproHealthScoreLabel'),b=$('dbproHealthScoreBar');if(n)n.textContent=score;if(l)l.textContent=scoreLabel(score);if(b)b.style.width=score+'%';const box=$('dbproHealthScore');if(box){box.className='dbpro-health-score '+(score>=90?'pass':score>=70?'warn':'fail')}}
function refreshHistory(){const e=$('dbproHistoryRows');if(e)e.innerHTML=historyRows()}
function downloadDiagnostics(){const blob=new Blob([text()],{type:'text/plain;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`DB-Pro-Diagnostics-${BUILD}.txt`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);msg('Diagnostic report exported.')}
async function shareDiagnostics(){const data={title:'DB Pro Diagnostics',text:text()};try{if(navigator.share){await navigator.share(data);msg('Diagnostic report shared.')}else{await copy();msg('Sharing is unavailable. Diagnostics were copied instead.')}}catch(e){if(e&&e.name!=='AbortError')msg('Could not share the diagnostic report.')}}

function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function displayMode(){if(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)return'Standalone (PWA)';if(navigator.standalone)return'Standalone (iOS PWA)';return'Browser tab'}
function browser(){const ua=navigator.userAgent||'';if(/CriOS/i.test(ua))return'Chrome on iOS';if(/FxiOS/i.test(ua))return'Firefox on iOS';if(/EdgiOS/i.test(ua))return'Edge on iOS';if(/Safari/i.test(ua)&&!/Chrome|Chromium|Android/i.test(ua))return'Safari';if(/Chrome|CriOS/i.test(ua))return'Chrome';return navigator.appName||'Unknown'}
function platform(){const ua=navigator.userAgent||'';if(/iPhone/i.test(ua))return'iPhone';if(/iPad/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))return'iPad';if(/Android/i.test(ua))return'Android';return navigator.platform||'Unknown'}
function os(){const ua=navigator.userAgent||'';let m=ua.match(/OS (\d+)[._](\d+)(?:[._](\d+))?/i);if(m&&/iPhone|iPad/i.test(ua))return`iOS ${m[1]}.${m[2]}${m[3]?'.'+m[3]:''}`;m=ua.match(/Android\s([\d.]+)/i);if(m)return'Android '+m[1];return'Unknown'}
function orientation(){return screen.orientation?.type||((innerWidth>innerHeight)?'Landscape':'Portrait')}
function timezone(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'Unknown'}catch(_){return'Unknown'}}
function browserEngine(){return /iPhone|iPad|iPod/i.test(navigator.userAgent||'')?'WebKit (iOS)':(/Chrome|Chromium/i.test(navigator.userAgent||'')?'Blink':'WebKit')}
function installMode(){const d=displayMode();return d.startsWith('Standalone')?'Installed app (PWA)':'Running in browser'}
function cssSafeAreaSupport(){try{return !!(window.CSS&&CSS.supports&&CSS.supports('padding-top: env(safe-area-inset-top)'))}catch(_){return false}}
function viewportMeta(){const v=document.querySelector('meta[name="viewport"]')?.content||'';return /viewport-fit\s*=\s*cover/i.test(v)?'viewport-fit=cover':'Standard viewport'}
function supportCode(){const seed=[BUILD,platform(),os(),screen.width,screen.height,navigator.language||'',timezone(),navigator.userAgent||''].join('|');let h=2166136261;for(let i=0;i<seed.length;i++){h^=seed.charCodeAt(i);h=Math.imul(h,16777619)}return 'DBP-'+(h>>>0).toString(16).toUpperCase().padStart(8,'0').slice(0,4)+'-'+Date.now().toString(36).toUpperCase().slice(-4)}
function indexedDbAvailable(){return new Promise(resolve=>{if(!('indexedDB'in window))return resolve(false);let done=false;try{const r=indexedDB.open('__dbpro_diag__',1);const finish=v=>{if(done)return;done=true;try{r.result?.close();indexedDB.deleteDatabase('__dbpro_diag__')}catch(_){ }resolve(v)};r.onupgradeneeded=()=>{};r.onsuccess=()=>finish(true);r.onerror=()=>finish(false);r.onblocked=()=>finish(false);setTimeout(()=>finish(false),1800)}catch(_){resolve(false)}})}
function manifestPresent(){return !!document.querySelector('link[rel="manifest"]')}
function storageAvailable(){try{const k='__dbpro_diag__';localStorage.setItem(k,'1');localStorage.removeItem(k);return true}catch(_){return false}}
function authPresent(){try{return Object.keys(localStorage).some(k=>/supabase|auth|session/i.test(k))}catch(_){return false}}
function diag(){return{
'App Version':VERSION,'Build':BUILD,'Environment':location.hostname.includes('netlify.app')?'Production / Netlify':'Web','Platform':platform(),'Operating System':os(),'Browser':browser(),'Browser Engine':browserEngine(),'Display Mode':displayMode(),'Install Mode':installMode(),'Language':navigator.language||'Unknown','Viewport':`${innerWidth} × ${innerHeight}`,'Screen':`${screen.width} × ${screen.height}`,'Pixel Ratio':devicePixelRatio||1,'Orientation':orientation(),'Timezone':timezone(),'Touch Support':navigator.maxTouchPoints>0?'Yes':'No','Online':navigator.onLine?'Yes':'No','Safe Area CSS':cssSafeAreaSupport()?'Supported':'Not supported','Viewport Mode':viewportMeta(),'Service Worker':('serviceWorker'in navigator)?'Supported':'Not supported','Manifest':manifestPresent()?'Detected':'Not detected','Local Storage':storageAvailable()?'Available':'Blocked','Authentication Session':authPresent()?'Detected':'Not detected','Network Type':connectionType(),'Downlink':downlink(),'Last Sync':lastSync(),'Support Code':supportCode(),'Generated':new Date().toLocaleString()
}}
function text(){const d=diag();return ['DB Pro Diagnostics',...Object.entries(d).map(([k,v])=>`${k}: ${v}`),`URL: ${location.href}`].join('\n')}
function rows(obj){return Object.entries(obj).map(([k,v])=>`<div class="dbpro-diag-row"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('')}
function statusLine(label,state,detail){return `<div class="dbpro-health-row"><span>${esc(label)}</span><strong class="${state}">${state==='pass'?'✓':state==='fail'?'!':'…'} ${esc(detail)}</strong></div>`}
function ensure(){if($('dbproAboutOverlay'))return;const o=document.createElement('div');o.id='dbproAboutOverlay';o.innerHTML=`<section id="dbproAboutPanel" role="dialog" aria-modal="true" aria-labelledby="dbproAboutTitle"><header class="dbpro-about-head"><div><h2 id="dbproAboutTitle">About DB Pro</h2><p>Version, device and support diagnostics.</p></div><button type="button" class="dbpro-about-close" aria-label="Close">×</button></header><div class="dbpro-about-body"><div class="dbpro-about-card dbpro-health-card"><div class="dbpro-card-title"><h3>System Health</h3><button type="button" id="dbproRunDiagnostic">Run Diagnostics</button></div><div id="dbproHealthScore" class="dbpro-health-score neutral"><div><strong id="dbproHealthScoreNumber">--</strong><span>/ 100</span></div><b id="dbproHealthScoreLabel">Not checked</b><div class="dbpro-health-score-track"><i id="dbproHealthScoreBar"></i></div></div><div id="dbproHealthSummary" class="dbpro-health-summary neutral">Ready to check this device.</div><div id="dbproHealthMeta" class="dbpro-health-meta">Last checked: Never</div><div id="dbproHealthRows"></div></div><div class="dbpro-about-card"><h3>Application</h3><div id="dbproAboutApp"></div><div class="dbpro-build-grid"><div><span>Current Build</span><strong id="dbproCurrentBuild">P84.22.59</strong></div><div><span>Latest Build</span><strong id="dbproLatestBuild">Not checked</strong></div></div><div class="dbpro-cache-box"><span>Cache Status</span><strong id="dbproCacheStatus">Not checked</strong></div></div><div class="dbpro-about-card"><h3>Device & connection</h3><div id="dbproAboutDevice"></div></div><div class="dbpro-about-card"><div class="dbpro-card-title"><h3>UI Compatibility</h3><button type="button" id="dbproRunUiTest">Run UI Test</button></div><div id="dbproUiSummary" class="dbpro-health-summary neutral">Ready to verify this layout.</div><div id="dbproUiScore" class="dbpro-ui-score">Compatibility score: Not checked</div><div id="dbproUiRows"></div></div><div class="dbpro-about-card"><h3>Support tools</h3><div class="dbpro-support-primary"><button type="button" class="primary" id="dbproCheckUpdate">Check for Updates</button><button type="button" class="primary" id="dbproRunDiagnosticSecondary">Run Diagnostics</button><button type="button" class="primary" id="dbproSendDiag">Send Diagnostic Report</button></div><div class="dbpro-about-actions"><button type="button" id="dbproCopyDiag">Copy Diagnostics</button><button type="button" id="dbproExportDiag">Export Report (.txt)</button><button type="button" id="dbproSupportCode">Copy Support Code</button><button type="button" class="danger" id="dbproClearCache">Refresh App Cache</button><button type="button" id="dbproReloadApp">Reload App</button><button type="button" id="dbproShareDiag">Share Report</button></div><button type="button" class="dbpro-auto-repair" id="dbproAutoRepair">Automatic Repair</button><div id="dbproDiagMessage" aria-live="polite"></div><div class="dbpro-history-card"><h3>Diagnostic History</h3><div id="dbproHistoryRows"></div></div><p class="dbpro-about-note">Refresh App Cache removes downloaded web files and the service worker, but does not intentionally erase projects, account information or saved app preferences.</p></div></div></section>`;document.body.appendChild(o);
 const d=document.createElement('div');d.id='dbproAppDialog';d.innerHTML=`<section class="dbpro-app-dialog-card" role="dialog" aria-modal="true" aria-labelledby="dbproAppDialogTitle"><div class="dbpro-app-dialog-icon" id="dbproAppDialogIcon">↻</div><div class="dbpro-app-dialog-copy"><h3 id="dbproAppDialogTitle">Refresh Application Cache</h3><p id="dbproAppDialogText">Download the latest application files and refresh the local cache.</p><div class="dbpro-app-dialog-safe" id="dbproAppDialogSafe">Your projects, account, settings and preferences will be preserved.</div><div class="dbpro-app-dialog-progress" id="dbproAppDialogProgress"><div><span id="dbproAppDialogProgressLabel">Preparing…</span><strong id="dbproAppDialogPercent">0%</strong></div><div class="dbpro-app-dialog-track"><i id="dbproAppDialogBar"></i></div></div></div><div class="dbpro-app-dialog-actions"><button type="button" id="dbproAppDialogCancel">Cancel</button><button type="button" class="primary" id="dbproAppDialogConfirm">Refresh Now</button></div></section>`;document.body.appendChild(d);
 o.querySelector('.dbpro-about-close').onclick=close;o.addEventListener('click',e=>{if(e.target===o)close()});
 $('dbproCopyDiag').onclick=copy;$('dbproSupportCode').onclick=generateCode;$('dbproExportDiag').onclick=downloadDiagnostics;$('dbproShareDiag').onclick=shareDiagnostics;$('dbproCheckUpdate').onclick=check;$('dbproClearCache').onclick=clearCache;$('dbproReloadApp').onclick=()=>location.reload();$('dbproSendDiag').onclick=send;$('dbproRunDiagnostic').onclick=runFullDiagnostic;$('dbproRunDiagnosticSecondary').onclick=runFullDiagnostic;$('dbproRunUiTest').onclick=runUiTest;$('dbproAutoRepair').onclick=automaticRepair;
}
function render(){const d=diag();$('dbproAboutApp').innerHTML=rows({'Version':d['App Version'],'Build':d.Build,'Environment':d.Environment,'Display Mode':d['Display Mode'],'Install Mode':d['Install Mode'],'Support Code':d['Support Code'],'Last Sync':d['Last Sync']});$('dbproAboutDevice').innerHTML=rows({'Device':d.Platform,'Operating System':d['Operating System'],'Browser':d.Browser,'Browser Engine':d['Browser Engine'],'Language':d.Language,'Viewport':d.Viewport,'Screen':d.Screen,'Pixel Ratio':d['Pixel Ratio'],'Orientation':d.Orientation,'Timezone':d.Timezone,'Touch Support':d['Touch Support'],'Safe Area CSS':d['Safe Area CSS'],'Viewport Mode':d['Viewport Mode'],'Network Type':d['Network Type'],'Downlink':d.Downlink,'Connection':d.Online})}
function msg(s){const e=$('dbproDiagMessage');if(e)e.textContent=s}
function open(){ensure();render();refreshHistory();$('moreMenu')?.classList.add('hidden');$('dbproAboutOverlay').classList.add('open');document.body.style.overflow='hidden'}
function close(){$('dbproAboutOverlay')?.classList.remove('open');document.body.style.overflow=''}
async function copy(){try{await navigator.clipboard.writeText(text());msg('Diagnostics copied.')}catch(e){const ta=document.createElement('textarea');ta.value=text();document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();msg('Diagnostics copied.')}}
function generateCode(){const code=supportCode();msg(`Support code: ${code}`);try{navigator.clipboard?.writeText(code)}catch(_){}}
async function runUiTest(){const btn=$('dbproRunUiTest'),sum=$('dbproUiSummary'),rowsEl=$('dbproUiRows');btn.disabled=true;btn.textContent='Checking…';const tests=[];const add=(label,ok,detail)=>{tests.push({label,ok,detail});rowsEl.innerHTML=tests.map(r=>statusLine(r.label,r.ok?'pass':'fail',r.detail)).join('')};
 add('Safe area',cssSafeAreaSupport(),cssSafeAreaSupport()?'CSS env supported':'CSS env unavailable');
 add('Viewport',innerWidth>0&&innerHeight>0,`${innerWidth} × ${innerHeight}`);
 add('Responsive width',innerWidth>=320&&innerWidth<=1400,innerWidth>=320?'Within supported range':'Viewport too narrow');
 add('Touch',navigator.maxTouchPoints>0,navigator.maxTouchPoints>0?`${navigator.maxTouchPoints} touch point(s)`:'No touch detected');
 add('Orientation',true,orientation());
 add('Scroll',document.documentElement.scrollHeight>=innerHeight,document.documentElement.scrollHeight>=innerHeight?'Available':'Not required');
 add('Font scaling',getComputedStyle(document.documentElement).fontSize!=='',getComputedStyle(document.documentElement).fontSize||'Detected');
 add('Viewport fit',viewportMeta()==='viewport-fit=cover',viewportMeta());
 const failed=tests.filter(t=>!t.ok).length;const uiScore=scoreFrom(tests);const uiScoreEl=$('dbproUiScore');if(uiScoreEl)uiScoreEl.textContent=`Compatibility score: ${uiScore} / 100 — ${failed?'Issues found':'Compatible'}`;sum.className=`dbpro-health-summary ${failed?'warn':'pass'}`;sum.textContent=failed?`${failed} compatibility item${failed>1?'s':''} need attention.`:'UI compatibility checks passed.';btn.disabled=false;btn.textContent='Run Again'}
async function fetchLatest(){
 try{
  const vr=await fetch(`./version.json?update_check=${Date.now()}`,{cache:'no-store',headers:{'Cache-Control':'no-cache'}});
  if(vr.ok){const v=await vr.json();if(v&&/^P84\.\d+\.\d+$/.test(v.build||''))return v.build}
 }catch(_){ }
 const r=await fetch(`./index.html?update_check=${Date.now()}`,{cache:'no-store',headers:{'Cache-Control':'no-cache'}});
 if(!r.ok)throw new Error('HTTP '+r.status);
 const html=await r.text();const m=html.match(/P84\.\d+\.\d+/g)||[];return m[m.length-1]||BUILD
}
async function check(){msg('Checking for the latest web files…');const box=$('dbproCacheStatus');try{const latest=await fetchLatest();const current=latest===BUILD;box.textContent=current?`Up to date`:`Update available`;const latestBox=$('dbproLatestBuild');if(latestBox)latestBox.textContent=latest;box.className=current?'ok':'warn';msg(current?`You are using the current build (${BUILD}).`:`A different build is available (${latest}). Refresh App Cache to update.`)}catch(e){box.textContent='Could not verify';box.className='warn';msg('Could not check for updates. Confirm the internet connection and try again.')}}
async function runFullDiagnostic(){const btn=$('dbproRunDiagnostic'),secondary=$('dbproRunDiagnosticSecondary'),sum=$('dbproHealthSummary'),rowsEl=$('dbproHealthRows');btn.disabled=true;btn.textContent='Checking…';if(secondary){secondary.disabled=true;secondary.textContent='Checking…'};sum.className='dbpro-health-summary neutral';sum.textContent='Running checks…';const results=[];
 const add=(label,ok,detail)=>{results.push({label,ok,detail});rowsEl.innerHTML=results.map(r=>statusLine(r.label,r.ok?'pass':'fail',r.detail)).join('')};
 add('Internet',navigator.onLine,navigator.onLine?'Online':'Offline');
 add('Local storage',storageAvailable(),storageAvailable()?'Available':'Blocked');
 add('Service worker','serviceWorker'in navigator,('serviceWorker'in navigator)?'Supported':'Not supported');
 add('Manifest',manifestPresent(),manifestPresent()?'Detected':'Not detected');
 add('Safe area',cssSafeAreaSupport(),cssSafeAreaSupport()?'Supported':'Not supported');
 add('Viewport mode',viewportMeta()==='viewport-fit=cover',viewportMeta());
 const idbOk=await indexedDbAvailable();add('IndexedDB',idbOk,idbOk?'Available':'Blocked or unavailable');
 add('Authentication',true,authPresent()?'Session detected':'No active session');
 try{const latest=await fetchLatest();add('Updates',latest===BUILD,latest===BUILD?'Up to date':`Available: ${latest}`);$('dbproCacheStatus').textContent=latest===BUILD?`Current — ${BUILD}`:`Update available — ${latest}`;$('dbproCacheStatus').className=latest===BUILD?'ok':'warn'}catch(_){add('Updates',false,'Could not verify')}
 try{const t=performance.now();const r=await fetch(`./icon.svg?diag=${Date.now()}`,{cache:'no-store'});add('Web files',r.ok, r.ok?`${Math.round(performance.now()-t)} ms`:`HTTP ${r.status}`)}catch(_){add('Web files',false,'Request failed')}
 const failedItems=results.filter(r=>!r.ok);const failed=failedItems.length;const score=scoreFrom(results);updateHealthScore(score);saveHistory(score,scoreLabel(score),failed);refreshHistory();sum.className=`dbpro-health-summary ${failed?'warn':'pass'}`;sum.textContent=failed?`${failedItems[0].label}: ${failedItems[0].detail}`:'DB Pro is operating normally.';const meta=$('dbproHealthMeta');if(meta)meta.textContent=`Last checked: ${new Date().toLocaleString()}`;btn.disabled=false;btn.textContent='Run Again';const secondaryAfter=$('dbproRunDiagnosticSecondary');if(secondaryAfter){secondaryAfter.disabled=false;secondaryAfter.textContent='Run Again'}msg(failed?'Diagnostic completed. Review the highlighted items.':'Full diagnostic completed successfully.')}
function openAppDialog(){return new Promise(resolve=>{const d=$('dbproAppDialog'),cancel=$('dbproAppDialogCancel'),confirmBtn=$('dbproAppDialogConfirm'),progress=$('dbproAppDialogProgress'),bar=$('dbproAppDialogBar'),pct=$('dbproAppDialogPercent'),label=$('dbproAppDialogProgressLabel');progress.classList.remove('show');bar.style.width='0%';pct.textContent='0%';label.textContent='Preparing…';cancel.disabled=false;confirmBtn.disabled=false;cancel.style.display='';confirmBtn.textContent='Refresh Now';d.classList.add('open');document.body.classList.add('dbpro-dialog-open');const done=v=>{cancel.onclick=null;confirmBtn.onclick=null;if(!v){d.classList.remove('open');document.body.classList.remove('dbpro-dialog-open')}resolve(v)};cancel.onclick=()=>done(false);confirmBtn.onclick=()=>done(true)})}
function setDialogProgress(value,label){const p=$('dbproAppDialogProgress'),b=$('dbproAppDialogBar'),n=$('dbproAppDialogPercent'),l=$('dbproAppDialogProgressLabel');p.classList.add('show');b.style.width=value+'%';n.textContent=value+'%';l.textContent=label}
async function waitForControllerChange(timeout=5000){
 return new Promise(resolve=>{let done=false;const finish=v=>{if(done)return;done=true;navigator.serviceWorker?.removeEventListener('controllerchange',onchange);clearTimeout(timer);resolve(v)};const onchange=()=>finish(true);navigator.serviceWorker?.addEventListener('controllerchange',onchange,{once:true});const timer=setTimeout(()=>finish(false),timeout)})
}
async function activateLatestServiceWorker(){
 if(!('serviceWorker'in navigator))return false;
 const reg=await navigator.serviceWorker.register(`./sw.js?build=${encodeURIComponent(BUILD)}&t=${Date.now()}`,{updateViaCache:'none'});
 await reg.update().catch(()=>{});
 const candidate=reg.waiting||reg.installing;
 if(candidate){candidate.postMessage({type:'SKIP_WAITING'});await waitForControllerChange(4500)}
 return true
}
async function clearCache(){
 const ok=await openAppDialog();if(!ok)return;
 const d=$('dbproAppDialog'),cancel=$('dbproAppDialogCancel'),confirmBtn=$('dbproAppDialogConfirm');cancel.style.display='none';confirmBtn.disabled=true;confirmBtn.textContent='Updating…';msg('Installing the latest DB Pro build…');
 try{
  setDialogProgress(12,'Checking the published build…');
  const expected=await fetchLatest();
  await new Promise(r=>setTimeout(r,120));
  setDialogProgress(32,'Removing outdated cached files…');
  if('caches'in window){const keys=await caches.keys();await Promise.all(keys.filter(k=>/^dbpro-/i.test(k)).map(k=>caches.delete(k)))}
  setDialogProgress(55,'Updating the service worker…');
  if('serviceWorker'in navigator){
   const regs=await navigator.serviceWorker.getRegistrations();
   for(const reg of regs){try{reg.waiting?.postMessage({type:'SKIP_WAITING'});await reg.update()}catch(_){}}
   await activateLatestServiceWorker();
  }
  setDialogProgress(76,'Downloading the newest application shell…');
  const nextUrl=`${location.pathname}?dbpro_build=${encodeURIComponent(expected)}&updated=${Date.now()}`;
  const response=await fetch(nextUrl,{cache:'reload',headers:{'Cache-Control':'no-cache'}});
  if(!response.ok)throw new Error('Could not download latest app shell');
  const html=await response.text();
  if(!html.includes(expected))throw new Error(`Published shell did not contain ${expected}`);
  sessionStorage.setItem('dbpro_expected_build_after_update',expected);
  setDialogProgress(100,`Build ${expected} ready. Reloading…`);
  confirmBtn.textContent='Reloading…';
  setTimeout(()=>location.replace(nextUrl),350)
 }catch(e){
  d.classList.remove('open');document.body.classList.remove('dbpro-dialog-open');
  msg(`Update could not be completed: ${e&&e.message?e.message:'unknown error'}.`);
  confirmBtn.disabled=false;confirmBtn.textContent='Try Again';cancel.style.display='';
 }
}

async function automaticRepair(){
 const b=$('dbproAutoRepair');if(b){b.disabled=true;b.textContent='Checking…'}
 msg('Automatic Repair is checking the application…');
 try{
  let latest=BUILD;try{latest=await fetchLatest()}catch(_){ }
  if(latest===BUILD){msg('No update was found. Refreshing local app files to ensure a clean installation…')}else{msg(`Update ${latest} found. Preparing automatic repair…`)}
  const title=$('dbproAppDialogTitle'),textEl=$('dbproAppDialogText'),safe=$('dbproAppDialogSafe'),confirmBtn=$('dbproAppDialogConfirm');
  if(title)title.textContent='Automatic Repair';if(textEl)textEl.textContent='Check updates, remove outdated cached files, refresh the service worker, and reload DB Pro.';if(safe)safe.textContent='Projects, account information, settings, and preferences will be preserved.';if(confirmBtn)confirmBtn.textContent='Repair Now';
  await clearCache();
 }catch(e){msg('Automatic Repair could not be completed. Try Refresh App Cache.');if(b){b.disabled=false;b.textContent='Automatic Repair'}}
}

function send(){const subject=encodeURIComponent(`DB Pro Diagnostic Report — ${BUILD}`),body=encodeURIComponent(text());location.href=`mailto:contact@lukasdecks.com?subject=${subject}&body=${body}`}
window.dbproOpenAboutDiagnostics=open;
function start(){ensure();window.DBPRO_BUILD=`DB Pro ${VERSION} ${BUILD}`;const b=$('appVersionBadge');if(b)b.textContent=VERSION;try{const expected=sessionStorage.getItem('dbpro_expected_build_after_update');if(expected){sessionStorage.removeItem('dbpro_expected_build_after_update');setTimeout(()=>{if(expected===BUILD)msg(`Update completed successfully. Current build: ${BUILD}.`);else msg(`Update did not activate. Expected ${expected}, but ${BUILD} is still running.`)},500)}}catch(_){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
