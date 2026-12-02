/* P84.26.06 — Crew Portal (leader): typed time fields instead of the native clock picker */
(function(){
  'use strict';
  function p2(n){return String(n).padStart(2,'0')}
  function css(){
    if(document.getElementById('dbpTTcss'))return;
    var st=document.createElement('style');st.id='dbpTTcss';
    st.textContent='#dbproCrewPortal .dbp-tt{display:grid;grid-template-columns:1fr auto 1fr 58px;gap:6px;align-items:center}'+
      '#dbproCrewPortal .dbp-tt input{width:100%;min-width:0;min-height:52px;font-size:22px;font-weight:700;text-align:center;padding:4px;border:1px solid #cbd5e1;border-radius:12px;background:#fff;color:#0f172a;box-sizing:border-box}'+
      '#dbproCrewPortal .dbp-tt i{font-style:normal;font-size:22px;font-weight:700;color:#475569}'+
      '#dbproCrewPortal .dbp-tt button{min-height:52px;border-radius:12px;border:1px solid #cbd5e1;background:#f1f5f9;color:#0f172a;font-size:16px;font-weight:700;padding:0}'+
      '#dbproCrewPortal .dbp-tt-wrap{grid-column:1/-1}';
    document.head.appendChild(st);
  }
  function build(inp){
    if(inp.__dbpTT)return;inp.__dbpTT=1;
    var a=String(inp.value||'07:00').split(':').map(Number),H=isNaN(a[0])?7:a[0],M=a[1]||0;
    var w=document.createElement('div');w.className='dbp-tt';w.setAttribute('translate','no');
    w.innerHTML='<input type="number" inputmode="numeric" pattern="[0-9]*" min="0" max="23" aria-label="hour"><i>:</i><input type="number" inputmode="numeric" pattern="[0-9]*" min="0" max="59" aria-label="min"><button type="button"></button>';
    var hI=w.children[0],mI=w.children[2],b=w.children[3];
    function show(){var a=String(inp.value||'').split(':').map(Number);if(a.length<2||isNaN(a[0]))return;hI.value=String(a[0]%12||12);mI.value=p2(a[1]||0);b.textContent=a[0]>=12?'PM':'AM';inp.__dbpLast=inp.value}
    show();inp.__dbpShow=function(){if(inp.value!==inp.__dbpLast&&!w.contains(document.activeElement))show()};
    function push(){
      var h=Math.max(0,Math.min(23,parseInt(hI.value,10)||0)),m=Math.max(0,Math.min(59,parseInt(mI.value,10)||0));
      if(h<=12){if(b.textContent==='PM'&&h<12)h+=12;if(b.textContent==='AM'&&h===12)h=0}
      inp.value=p2(h)+':'+p2(m);inp.__dbpLast=inp.value;
      inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));
    }
    hI.addEventListener('input',push);mI.addEventListener('input',push);
    b.addEventListener('click',function(){b.textContent=b.textContent==='AM'?'PM':'AM';push()});
    inp.style.display='none';inp.setAttribute('tabindex','-1');
    inp.insertAdjacentElement('afterend',w);
    /* give the pair of time fields a full row each so they fit on a phone */
    var cell=inp.parentElement;if(cell&&cell.id!=='dbproCrewPortal')cell.classList.add('dbp-tt-wrap');
  }
  function scan(){var p=document.getElementById('dbproCrewPortal');if(!p||p.classList.contains('hidden'))return;css();p.querySelectorAll('input[type="time"]').forEach(function(i){if(i.__dbpTT){i.__dbpShow&&i.__dbpShow()}else build(i)})}
  function start(){var p=document.getElementById('dbproCrewPortal');if(!p)return;p.addEventListener('click',function(){setTimeout(scan,60)});new MutationObserver(scan).observe(p,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});scan()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
