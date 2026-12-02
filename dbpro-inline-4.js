
(function(){
  function arm(el){
    if(!el || el.dataset.v107ZeroUx === '1') return;
    el.dataset.v107ZeroUx = '1';
    el.addEventListener('focus', function(){ if(el.value === '0') el.value = ''; });
    el.addEventListener('blur', function(){ if(String(el.value).trim() === '') el.value = '0'; });
    el.addEventListener('input', function(){
      if(/^0\d/.test(el.value)) el.value = el.value.replace(/^0+(?=\d)/, '');
    });
  }
  function run(){ document.querySelectorAll('input[type="number"]').forEach(arm); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
