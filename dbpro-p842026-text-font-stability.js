(function(){
  'use strict';
  const EMPTY={
    pt:'Nenhuma equipe criada. Toque em “+ Nova equipe” para começar.',
    en:'No crews created. Tap “+ New crew” to get started.',
    es:'No hay equipos creados. Toca “+ Nuevo equipo” para comenzar.',
    fr:'Aucune équipe créée. Touchez « + Nouvelle équipe » pour commencer.',
    it:'Nessuna squadra creata. Tocca “+ Nuova squadra” per iniziare.'
  };
  function lang(){
    const v=String(window.currentLang||localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('deckBuilderLanguageV30')||localStorage.getItem('lang')||document.documentElement.lang||'pt').toLowerCase();
    if(v.startsWith('pt'))return 'pt'; if(v.startsWith('es'))return 'es'; if(v.startsWith('fr'))return 'fr'; if(v.startsWith('it'))return 'it'; return 'en';
  }
  function stabilize(root){
    const scope=root&&root.querySelectorAll?root:document;
    scope.querySelectorAll('#ctInviteList .ct-empty').forEach(el=>{
      const t=(el.textContent||'').trim();
      if(/Nenhum link criado|No links created|Nenhuma equipe criada|No crews yet|Aucune équipe|Nessuna squadra|No hay equipos/i.test(t)){
        const wanted=EMPTY[lang()]||EMPTY.en;
        if(el.textContent!==wanted)el.textContent=wanted;
      }
    });
    ['dashToolsKicker','dashWorkflowKicker','dashRecentKicker'].forEach(id=>{
      const el=document.getElementById(id); if(!el)return;
      el.style.fontFamily='system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif';
      el.style.fontWeight='800'; el.style.fontStyle='normal'; el.style.fontSynthesis='none';
    });
  }
  let queued=false;
  function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;stabilize(document)});}
  function boot(){
    stabilize(document);
    const team=document.getElementById('crewtimePage');
    if(team&&!team.__dbproTextStable){team.__dbproTextStable=true;new MutationObserver(ms=>{for(const m of ms){if(m.type==='childList'){schedule();break}}}).observe(team,{childList:true,subtree:true});}
    document.addEventListener('dbpro-language-changed',schedule,{passive:true});
    window.addEventListener('pageshow',schedule,{passive:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
