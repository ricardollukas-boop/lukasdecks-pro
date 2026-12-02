
(function improveNumericEntry(){
  const ids=['frameRate','deckRate','fasciaRate','railingRate','steps','stepRate','footings','footingRate','days','hoursDay','amountPaid'];
  function arm(el){
    if(!el||el.dataset.zeroUx==='1')return; el.dataset.zeroUx='1';
    el.addEventListener('focus',()=>{if(el.value==='0')el.value='';});
    el.addEventListener('blur',()=>{if(el.value.trim()==='')el.value='0';});
    el.addEventListener('input',()=>{if(/^0\d/.test(el.value))el.value=el.value.replace(/^0+(?=\d)/,'');});
  }
  function run(){ids.forEach(id=>arm(document.getElementById(id))); document.querySelectorAll('input[type="number"]').forEach(arm);}
  document.addEventListener('DOMContentLoaded',run); run();
})();
