/* DB Pro P84.27.48 — the deck drawing is kept on the phone.
   The drawing lived only in memory: closing the app, a phone that reloads the page in the background
   or a refresh lost everything drawn. Now it is saved by itself a moment after each change and comes
   back when the app opens again. "Clear entire drawing" also clears the saved copy. */
(function(){
'use strict';
var KEY='dbp27DrawDraftV1',last='',restored=false;
function st(){return window.__DBPRO_DRAW_STATE||null}
function scaleNow(){var e=document.getElementById('drawScale');return Number(e&&e.value)||24}
/* items can point to other items (a beam's footings, its dimensions); keep those links as positions */
function pack(items){
  return JSON.stringify(items.map(function(it){var o={};Object.keys(it||{}).forEach(function(k){var v=it[k];
    if(v&&typeof v==='object'&&!Array.isArray(v)){var i=items.indexOf(v);if(i>=0){o[k]={__ri:i};return}}
    if(typeof v==='function')return;o[k]=v});return o}));
}
function unpack(txt){
  var arr=JSON.parse(txt);if(!Array.isArray(arr))return null;
  arr.forEach(function(it){Object.keys(it).forEach(function(k){var v=it[k];if(v&&typeof v==='object'&&typeof v.__ri==='number')it[k]=arr[v.__ri]||null})});
  return arr;
}
function save(){
  var s=st();if(!s||!Array.isArray(s.items))return;
  if(!restored)return; /* never overwrite the saved drawing before it was given back */
  var txt;try{txt=pack(s.items)}catch(e){return}
  if(txt===last)return;last=txt;
  try{if(!s.items.length)localStorage.removeItem(KEY);else localStorage.setItem(KEY,JSON.stringify({v:1,scale:scaleNow(),at:Date.now(),items:txt}))}catch(e){}
}
function restore(){
  var s=st();if(!s){return false}
  restored=true;
  if(s.items&&s.items.length){try{last=pack(s.items)}catch(e){}return true}
  var raw=null;try{raw=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
  if(!raw||!raw.items)return true;
  var items=null;try{items=unpack(raw.items)}catch(e){}
  if(!items||!items.length)return true;
  var sc=scaleNow(),k=raw.scale&&sc?sc/raw.scale:1;
  if(k&&Math.abs(k-1)>0.001)items.forEach(function(it){['a','b'].forEach(function(p){if(it[p]&&typeof it[p].x==='number'){it[p].x*=k;it[p].y*=k}});if(typeof it.x==='number'&&typeof it.y==='number'&&it.type!=='side'){it.x*=k;it.y*=k}});
  s.items=items;s.redo=[];s.selected=-1;s.preview=null;s.start=null;
  try{last=pack(s.items)}catch(e){}
  try{window.drawRender&&window.drawRender()}catch(e){}
  return true;
}
var n=0;(function wait(){if(restore())return;if(++n<60)setTimeout(wait,250)})();
setInterval(save,1500);
document.addEventListener('visibilitychange',function(){if(document.hidden)save()});
window.addEventListener('pagehide',save);
window.DBPRO_DRAW_DRAFT={save:save,restore:restore,clear:function(){try{localStorage.removeItem(KEY)}catch(e){}last=''}};
})();
