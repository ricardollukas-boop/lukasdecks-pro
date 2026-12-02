(function(global){
'use strict';
if(global.__DBPRO_STAIR_RUNTIME_V153__)return;
global.__DBPRO_STAIR_RUNTIME_V153__=true;
var original=typeof global.renderStairPreview==='function'?global.renderStairPreview:null;
var trace=[];
function log(stage,data){trace.push({time:Date.now(),stage:stage,data:data||null});if(trace.length>80)trace.shift()}
function render(raw){
 log('render-request',{valid:raw&&raw.valid,risers:raw&&raw.risers,total:raw&&raw.total});
 var core=global.DBProStairConstructionCore,renderer=global.DBProStairRenderers&&global.DBProStairRenderers.official;
 try{
  if(!core||!renderer)throw new Error('STAIR_ENGINE_NOT_READY');
  var doc=core.build(raw||{}),report=core.invariantReport(doc);
  log('model-built',{valid:doc.valid,errors:doc.errors,report:report});
  if(!doc.valid||!report.ok)throw new Error((doc.errors||[]).concat(report.checks.filter(function(c){return !c.ok}).map(function(c){return c.name})).join(','));
  renderer.render(raw);
  global.DBPRO_STAIR_BLUEPRINT_VERSION='P84.21.153';
  log('official-render-complete',{version:'P84.21.153'});
  return true;
 }catch(err){
  console.error('[DB Pro Stair P84.21.153]',err);log('official-render-failed',{message:String(err&&err.message||err)});
  if(global.DBPRO_STAIR_BLUEPRINT_LEGACY_FALLBACK===true&&original){original(raw);global.DBPRO_STAIR_BLUEPRINT_VERSION='P84.21.153-fallback';return false}
  var host=document.getElementById('stPreview');if(host)host.innerHTML='<div style="padding:24px;color:#991b1b;font-weight:700">Invalid stair data. Review the total height, number of risers, and tread depth.</div>';
  return false;
 }
}
global.DBPRO_STAIR_BLUEPRINT_LEGACY_FALLBACK=false;
global.renderStairPreview=render;
global.DBProStairRuntime={version:'P84.21.153',render:render,getTrace:function(){return trace.slice()},getOriginal:function(){return original}};
log('loader-installed',{originalFound:!!original});
})(window);
