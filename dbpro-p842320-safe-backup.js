/* P84.23.20 — versioned business-data backup. Never export or restore auth state. */
(function(){
'use strict';
var arrays=['ld_projects_v12','ld_companies_v12','ld_helpers_v12','dbproCrewHelpersV1','dbproCrewEntriesV1','dbproCrewTeamsV1','dbproCrewImportedV1','dbproCrewImportedCloudV1','deckActualProfitV22'];
var objects=['deck_builder_company_profile_v19','deckProfitRatesV20','dbproMaterialSettingsV816','dbproMaterialSettingsV818','dbpro.structure.settings.v876','dbproSmartDesignerV2292'];
var strings=['ld_active_company_v12','dbproMaterialNotesV1'];
var keys=arrays.concat(objects,strings);
function own(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function object(v){return !!v&&typeof v==='object'&&!Array.isArray(v)}
function message(text){if(typeof window.appAlert==='function')window.appAlert(text);else alert(text)}
function safeMedia(value){return !value || (typeof value==='string'&&!/[<>"'\s]/.test(value)&&(/^(https:\/\/)/i.test(value)||/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(value)))}
function checkTree(value){
 if(Array.isArray(value)){value.forEach(checkTree);return;}
 if(!object(value))return;
 Object.keys(value).forEach(function(k){
  if(k==='__proto__'||k==='prototype'||k==='constructor')throw new Error('Unsafe backup field.');
  if(/^(access_token|refresh_token|password|token)$/i.test(k))throw new Error('Backup contains account credentials.');
  if(k==='id'&&value[k]!=null&&!/^[A-Za-z0-9_.:-]+$/.test(String(value[k])))throw new Error('Invalid record ID.');
  if((k==='logo'||k==='data')&&typeof value[k]==='string'&&!safeMedia(value[k]))throw new Error('Invalid image in backup.');
  checkTree(value[k]);
 });
}
function stripTokens(value){
 if(Array.isArray(value))return value.map(stripTokens);
 if(!object(value))return value;
 var out={};Object.keys(value).forEach(function(k){if(!/^(access_token|refresh_token|password|token)$/i.test(k))out[k]=stripTokens(value[k])});return out;
}
function build(){
 var data={app:'Deck Builder Pro',schemaVersion:1,version:'P84.23.20',exportedAt:new Date().toISOString(),records:{}};
 keys.forEach(function(key){var raw=localStorage.getItem(key);if(raw!==null)data.records[key]=strings.includes(key)?raw:stripTokens(JSON.parse(raw))});
 if(!own(data.records,'ld_projects_v12')){var legacy=localStorage.getItem('ld_projects_v11');if(legacy)data.records.ld_projects_v12=JSON.parse(legacy)}
 validate(data);return data;
}
function validate(data){
 if(!object(data)||!['Deck Builder Pro','DB Pro'].includes(data.app))throw new Error('This is not a DB Pro backup.');
 var records;
 if(own(data,'schemaVersion')){
  if(data.schemaVersion!==1||!object(data.records))throw new Error('Unsupported backup format.');
  records=data.records;
 }else{
  records={};var legacy={projects:'ld_projects_v12',companies:'ld_companies_v12',helpers:'ld_helpers_v12',profile:'deck_builder_company_profile_v19'};
  Object.keys(legacy).forEach(function(k){if(own(data,k))records[legacy[k]]=data[k]});
 }
 if(!Object.keys(records).length)throw new Error('The backup has no business data.');
 var writes={};Object.keys(records).forEach(function(key){
  if(!keys.includes(key))throw new Error('Unsupported backup section: '+key);
  var value=records[key];
  if(arrays.includes(key)&&!Array.isArray(value))throw new Error('Invalid list: '+key);
  if(objects.includes(key)&&!object(value))throw new Error('Invalid settings: '+key);
  if(strings.includes(key)&&typeof value!=='string')throw new Error('Invalid text: '+key);
  if(arrays.includes(key)&&!key.includes('Imported')&&value.some(function(row){return !object(row)}))throw new Error('Invalid record: '+key);
  checkTree(value);
  writes[key]=strings.includes(key)?value:JSON.stringify(value);
 });
 return writes;
}
function restore(data){
 var writes=validate(data),before={},changed=[];
 Object.keys(writes).forEach(function(k){before[k]=localStorage.getItem(k)});
 var prior=window.__DBPRO_ALLOW_EXPLICIT_ENTRY_DELETE__;
 window.__DBPRO_ALLOW_EXPLICIT_ENTRY_DELETE__=true;
 try{
  Object.keys(writes).forEach(function(k){changed.push(k);localStorage.setItem(k,writes[k]);if(localStorage.getItem(k)!==writes[k])throw new Error('The app could not restore '+k)});
 }catch(err){
  var rollbackFailed=false;
  changed.reverse().forEach(function(k){try{if(before[k]===null)localStorage.removeItem(k);else localStorage.setItem(k,before[k]);if(localStorage.getItem(k)!==before[k])rollbackFailed=true}catch(_){rollbackFailed=true}});
  if(rollbackFailed)throw new Error('Restore failed and some data could not be recovered. Keep your backup file and contact support.');
  throw new Error('Restore failed. Existing data was preserved. Check available device storage.');
 }finally{window.__DBPRO_ALLOW_EXPLICIT_ENTRY_DELETE__=prior;}
 return Object.keys(writes).length;
}
window.exportBackup=function(){
 try{
  var data=build(),a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.href=url;a.download='DB-Pro-Backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},1000);
 }catch(e){message('Could not create the backup: '+e.message)}
};
window.importBackup=function(event){
 var input=event.target,file=input.files&&input.files[0];if(!file)return;
 if(file.size>25*1024*1024){message('This backup is too large to restore here (maximum 25 MB).');input.value='';return;}
 var reader=new FileReader();
 reader.onerror=function(){message('Could not read the backup file.')};
 reader.onload=function(){try{
  var data=JSON.parse(reader.result),writes=validate(data);
  var apply=function(){try{restore(data);message('Backup restored. Reload the app to refresh all screens.');['loadProfile','renderAll','ctRender'].forEach(function(n){try{if(typeof window[n]==='function')window[n]()}catch(_){}})}catch(e){message(e.message)}};
  var text='Replace the '+Object.keys(writes).length+' business-data sections included in this backup? Save a current backup first. Login and subscription settings will be kept.';
  if(typeof window.appConfirm==='function')window.appConfirm(text,apply);else if(confirm(text))apply();
 }catch(e){message('Backup not imported: '+e.message)}};
 reader.readAsText(file);input.value='';
};
window.DBPRO_BACKUP={build:build,validate:validate,restore:restore};
// Back up crew records even when there are no saved estimates.
function enableBackup(){document.querySelectorAll('button[onclick="exportBackup()"]:disabled').forEach(function(b){b.disabled=false;b.removeAttribute('aria-disabled')})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enableBackup,{once:true});else enableBackup();
new MutationObserver(enableBackup).observe(document.documentElement,{childList:true,subtree:true});
})();
