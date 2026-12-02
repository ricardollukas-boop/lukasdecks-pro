/* DB Pro P84.21.166 — auditoria linguística final: guarda of idioma sem segundo motor of tradução. */
(function(){
'use strict';
if(window.__DBPRO_P842166_I18N_GUARD__)return;window.__DBPRO_P842166_I18N_GUARD__=true;
var allowed={en:1,pt:1,es:1};
function norm(v){v=String(v||'pt').replace('_','-').toLowerCase();if(v.indexOf('pt')===0)return'pt';if(v.indexOf('es')===0)return'es';return'en';}
function enforce(){var v=norm(window.__DBPRO_ACTIVE_LANGUAGE__||(document.getElementById('languageSelect')||{}).value||document.documentElement.lang);if(!allowed[v])v='en';window.__DBPRO_ACTIVE_LANGUAGE__=v;try{['dbproPreferredLanguage','dbproLanguage','deckBuilderLanguageV31','deckBuilderLanguageV30','dbproLang','dbpro_lang','dbpro_language','db_lang','appLanguage','language','lang'].forEach(function(k){localStorage.setItem(k,v)})}catch(e){}document.documentElement.lang=v==='pt'?'pt-BR':v;var s=document.getElementById('languageSelect');if(s&&s.value!==v){try{s.value=v}catch(e){}}}
document.addEventListener('dbpro-language-changed',function(){enforce();},{passive:true});
window.addEventListener('pageshow',enforce,{passive:true});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enforce,{once:true});else enforce();
})();
