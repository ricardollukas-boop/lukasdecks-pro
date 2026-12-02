
(function(){
  const oldOpen=window.openMorePage;
  window.openMorePage=function(page){
    try{
      const aliases={profit:'deckprofit',deckProfit:'deckprofit',actualProfit:'actualprofit',sketch:'drawing'};
      page=aliases[page]||page;
      const menu=document.getElementById('moreMenu'); if(menu)menu.classList.add('hidden');
      if(typeof window.showPage==='function') window.showPage(page,null);
      if(page==='drawing' && window.initDrawing) setTimeout(window.initDrawing,80);
    }catch(e){console.error('DB Pro open page error',e); if(oldOpen)try{return oldOpen.apply(this,arguments)}catch(_){}}
  };
  window.addEventListener('error',function(e){console.error('DB Pro captured error:',e&&e.message,e&&e.error);});
})();
