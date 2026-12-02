(function(){
  'use strict';
  var fractionLabels={
    '0':'0','0.0625':'1⁄16','0.125':'⅛','0.1666666667':'⅙','0.1875':'3⁄16','0.25':'¼','0.3125':'5⁄16','0.3333333333':'⅓','0.375':'⅜','0.4375':'7⁄16','0.5':'½','0.5625':'9⁄16','0.625':'⅝','0.6666666667':'⅔','0.6875':'11⁄16','0.75':'¾','0.8125':'13⁄16','0.8333333333':'⅚','0.875':'⅞','0.9375':'15⁄16'
  };
  window.syncBoardFraction=function(base){
    var hidden=document.getElementById(base);
    if(!hidden)return;
    var value=0,label='0';
    if(base==='cbBoard'){
      var wholeEl=document.getElementById('cbBoardWhole');
      var fracEl=document.getElementById('cbBoardFrac');
      var whole=Math.max(0,parseInt(wholeEl&&wholeEl.value||'0',10)||0);
      var frac=Number(fracEl&&fracEl.value||0);
      value=whole+frac;
      label=String(whole)+(frac?' '+(fractionLabels[String(fracEl.value)]||fracEl.options[fracEl.selectedIndex].text):'');
    }else{
      var gapEl=document.getElementById('cbGapFrac');
      value=Number(gapEl&&gapEl.value||0);
      label=value?(fractionLabels[String(gapEl.value)]||gapEl.options[gapEl.selectedIndex].text):'0';
    }
    hidden.value=String(value);
    var display=document.getElementById(base+'Display');
    if(display)display.textContent=label+'″';
    if(typeof window.deckTools==='function')window.deckTools();
  };
  function init(){window.syncBoardFraction('cbBoard');window.syncBoardFraction('cbGap');}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
