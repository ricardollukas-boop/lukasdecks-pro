
window.openLegalMenu = function(){
  var el=document.getElementById('legalMenuOverlay');
  if(el){ el.style.display='block'; document.body.style.overflow='hidden'; el.scrollTop=0; }
};
window.closeLegalMenu = function(){
  var el=document.getElementById('legalMenuOverlay');
  if(el){ el.style.display='none'; document.body.style.overflow=''; }
};
