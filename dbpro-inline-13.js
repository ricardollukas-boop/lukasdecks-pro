
(function(){
  function polish(){
    if(!window.TUTORIAL_STEPS) return;
  }
  var old=window.playTutorial;
  if(typeof old==='function'){
    window.playTutorial=function(id){
      var r=old.apply(this,arguments);
      setTimeout(function(){
        var ov=document.getElementById('tutorialPlayerOverlay'); if(!ov)return;
        var cap=ov.querySelector('.tcaption');
        var fix=function(){if(!cap)return;var t=cap.textContent.trim();};
        fix(); new MutationObserver(fix).observe(cap,{childList:true,subtree:true,characterData:true});
      },0); return r;
    };
  }
})();
