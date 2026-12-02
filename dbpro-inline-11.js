
(function(){
  var old=window.playTutorial;
  if(typeof old!=='function')return;
  window.playTutorial=function(key){
    old(key);
    setTimeout(function(){
      var ov=document.getElementById('tutorialPlayerOverlay'); if(!ov)return;
      ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true');
      var pulse=ov.querySelector('.tpulse'), scene=ov.querySelector('.tscene');
      if(!pulse||!scene)return;
      function movePulse(){
        var target=scene.querySelector('.tbtn,.tchip.on,.tfield,.tcard'); if(!target)return;
        var sr=scene.getBoundingClientRect(), tr=target.getBoundingClientRect();
        pulse.style.right='auto';
        pulse.style.left=Math.max(8,Math.min(scene.clientWidth-24,tr.left-sr.left+tr.width-14))+'px';
        pulse.style.top=Math.max(48,Math.min(230,tr.top-sr.top+52))+'px';
      }
      movePulse();
      var mo=new MutationObserver(movePulse); mo.observe(scene,{childList:true,subtree:true});
      var close=ov.querySelector('.tclose'); if(close) close.addEventListener('click',function(){mo.disconnect();},{once:true});
    },60);
  };
})();
