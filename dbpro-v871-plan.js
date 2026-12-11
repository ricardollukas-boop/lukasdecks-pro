(function(){
'use strict';
var modal=null;
function st(){return window.__DBPRO_DRAW_STATE||null}
function sc(){var e=document.getElementById('drawScale'),n=Number(e&&e.value);return n>0?n:24}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
function sides(){var s=st();return s&&Array.isArray(s.items)?s.items.filter(function(i){return i&&i.type==='side'&&!i.beam&&!i.joist&&!i.dimension&&i.a&&i.b}):[]}
function allBounds(items){var x1=Infinity,y1=Infinity,x2=-Infinity,y2=-Infinity;items.forEach(function(i){if(i.a&&i.b){[i.a,i.b].forEach(function(p){var x=Number(p.x),y=Number(p.y);if(isFinite(x)&&isFinite(y)){x1=Math.min(x1,x);y1=Math.min(y1,y);x2=Math.max(x2,x);y2=Math.max(y2,y)}})}else if(isFinite(i.x)&&isFinite(i.y)){x1=Math.min(x1,i.x);y1=Math.min(y1,i.y);x2=Math.max(x2,i.x);y2=Math.max(y2,i.y)}});return isFinite(x1)?{x1:x1,y1:y1,x2:x2,y2:y2,w:x2-x1,h:y2-y1}:null}
function len(i){return Math.hypot(i.b.x-i.a.x,i.b.y-i.a.y)/sc()}
function ft(v){/* P84.27.04: nearest 1/16 in */var six=Math.round(Math.max(0,Number(v)||0)*192),f=Math.floor(six/192),r=six-f*192,inch=Math.floor(r/16),q=r%16,fr='';if(q){var d=q%2?1:q%4?2:q%8?4:8;fr=' '+(q/d)+'/'+(16/d)}return f+"'-"+inch+fr+'"'}
function stairData(i){
 var steps=Math.max(1,Math.round(Number(i.steps)||4)),widthFt=Math.max(1,Number(i.width)||4),treadFt=Math.max(.5,Number(i.tread)||10.5/12),runFt=steps*treadFt,scalePx=sc(),width=widthFt*scalePx,run=runFt*scalePx;
 /* P84.27.22: stair with a landing */
 var LD=null;try{LD=window.dbproStairLanding?window.dbproStairLanding(i):null}catch(_){}
 if(LD){runFt=(LD.up-1)*treadFt;run=runFt*scalePx}
 var ux=1,uy=0,nx=0,ny=1,ax=Number(i.x)||0,ay=Number(i.y)||0;
 var a=(Number(i.rotation)||0)*Math.PI/180;ux=Math.cos(a);uy=Math.sin(a);nx=-Math.sin(a);ny=Math.cos(a);ax=(Number(i.x)||0)-nx*run/2;ay=(Number(i.y)||0)-ny*run/2;
 if(i.attachPoint&&isFinite(i.attachPoint.x)&&isFinite(i.attachPoint.y)){ax=Number(i.attachPoint.x);ay=Number(i.attachPoint.y);if(i.attachNormal&&isFinite(i.attachNormal.nx)&&isFinite(i.attachNormal.ny)){var nl=Math.hypot(i.attachNormal.nx,i.attachNormal.ny)||1;nx=i.attachNormal.nx/nl;ny=i.attachNormal.ny/nl;ux=ny;uy=-nx}}
 var p0={x:ax-ux*width/2,y:ay-uy*width/2},p1={x:ax+ux*width/2,y:ay+uy*width/2},p2={x:p1.x+nx*run,y:p1.y+ny*run},p3={x:p0.x+nx*run,y:p0.y+ny*run};
 return {steps:steps,risers:Math.max(2,Math.round(Number(i.risers)||steps+1)),widthFt:widthFt,treadFt:treadFt,runFt:runFt,riseIn:Number(i.rise)||((Number(i.deckHeight)||steps*7.5)/steps),stringers:Math.max(2,Math.round(Number(i.stringers)||Math.ceil(widthFt)+1)),ux:ux,uy:uy,nx:nx,ny:ny,attach:{x:ax,y:ay},corners:[p0,p1,p2,p3],lineSteps:LD?LD.up-1:steps,landing:LD,extra:(function(){
  if(!LD)return [];
  var lx=ny,ly=-nx,h=width/2,ld=LD.len*scalePx,tp=treadFt*scalePx,lowRun=(LD.low-1)*tp,out=[],mid=run+ld/2;
  function Q(d,a){return {x:ax+nx*d+lx*a,y:ay+ny*d+ly*a}}
  out.push({landing:true,poly:[Q(run,-h),Q(run,h),Q(run+ld,h),Q(run+ld,-h)],lines:[],center:Q(mid,0)});
  function side(sg){var L=[];for(var k=1;k<LD.low-1;k++)L.push([Q(mid-h,sg*(h+k*tp)),Q(mid+h,sg*(h+k*tp))]);out.push({poly:[Q(mid-h,sg*h),Q(mid+h,sg*h),Q(mid+h,sg*(h+lowRun)),Q(mid-h,sg*(h+lowRun))],lines:L})}
  if(LD.type==='left'||LD.type==='both')side(1);
  if(LD.type==='right'||LD.type==='both')side(-1);
  if(LD.type==='front'){var L2=[];for(var k=1;k<LD.low-1;k++)L2.push([Q(run+ld+k*tp,-h),Q(run+ld+k*tp,h)]);out.push({poly:[Q(run+ld,-h),Q(run+ld,h),Q(run+ld+lowRun,h),Q(run+ld+lowRun,-h)],lines:L2})}
  return out;
 })()}
}
function line(x1,y1,x2,y2,cls,extra){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="'+cls+'" '+(extra||'')+'/>'}
function sideLength(i){return Math.hypot(i.b.x-i.a.x,i.b.y-i.a.y)}
function horizontal(i){return Math.abs(i.b.x-i.a.x)>=Math.abs(i.b.y-i.a.y)}
function ledgerSide(per,choice){
 if(choice==='none')return null;
 var hs=per.filter(horizontal),vs=per.filter(function(i){return !horizontal(i)}),all=per.slice();
 if(choice==='top')return hs.sort(function(a,b){return Math.min(a.a.y,a.b.y)-Math.min(b.a.y,b.b.y)||sideLength(b)-sideLength(a)})[0]||null;
 if(choice==='bottom')return hs.sort(function(a,b){return Math.max(b.a.y,b.b.y)-Math.max(a.a.y,a.b.y)||sideLength(b)-sideLength(a)})[0]||null;
 if(choice==='left')return vs.sort(function(a,b){return Math.min(a.a.x,a.b.x)-Math.min(b.a.x,b.b.x)||sideLength(b)-sideLength(a)})[0]||null;
 if(choice==='right')return vs.sort(function(a,b){return Math.max(b.a.x,b.b.x)-Math.max(a.a.x,a.b.x)||sideLength(b)-sideLength(a)})[0]||null;
 return all.sort(function(a,b){var ah=horizontal(a)?1:0,bh=horizontal(b)?1:0;return bh-ah||sideLength(b)-sideLength(a)})[0]||null;
}
function lerp(a,b,t){return a+(b-a)*t}
function pointInPolygon(pt,poly){
 var inside=false;if(!poly||poly.length<3)return false;
 for(var i=0,j=poly.length-1;i<poly.length;j=i++){
  var xi=Number(poly[i].x),yi=Number(poly[i].y),xj=Number(poly[j].x),yj=Number(poly[j].y);
  var hit=((yi>pt.y)!==(yj>pt.y))&&(pt.x<(xj-xi)*(pt.y-yi)/((yj-yi)||1e-9)+xi);
  if(hit)inside=!inside;
 }
 return inside;
}
function perimeterPolygon(per){
 var unused=per.slice(),pts=[];if(!unused.length)return pts;
 var first=unused.shift(),start={x:Number(first.a.x),y:Number(first.a.y)},cur={x:Number(first.b.x),y:Number(first.b.y)};pts.push(start,cur);
 var tol=1.5,guard=0;
 function near(a,b){return Math.hypot(Number(a.x)-Number(b.x),Number(a.y)-Number(b.y))<=tol}
 while(unused.length&&guard++<per.length+5){
  var found=-1,next=null;
  for(var i=0;i<unused.length;i++){var e=unused[i];if(near(e.a,cur)){found=i;next={x:Number(e.b.x),y:Number(e.b.y)};break}if(near(e.b,cur)){found=i;next={x:Number(e.a.x),y:Number(e.a.y)};break}}
  if(found<0)break;unused.splice(found,1);if(near(next,start))break;pts.push(next);cur=next;
 }
 return pts.length>=3?pts:[]
}
function safeFileName(){var m=ensure(),v=(m.querySelector('#dbpProject')||{}).value||'deck-framing-plan';return String(v).trim().replace(/[^a-z0-9_-]+/gi,'-').replace(/^-+|-+$/g,'')||'deck-framing-plan'}
function bytes(s){return new TextEncoder().encode(s)}
function concatBytes(parts){var total=parts.reduce(function(n,p){return n+p.length},0),out=new Uint8Array(total),off=0;parts.forEach(function(p){out.set(p,off);off+=p.length});return out}
function jpegPdf(jpeg,w,h){var parts=[],offsets=[0],pos=0;function add(x){parts.push(x);pos+=x.length}function obj(n,head,body,tail){offsets[n]=pos;add(bytes(n+' 0 obj\n'+head));if(body)add(body);add(bytes((tail||'')+'\nendobj\n'))}add(bytes('%PDF-1.4\n%DBPRO\n'));obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 792 612] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');obj(4,'<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n',jpeg,'\nendstream');var pageW=792,pageH=612,imgH=pageW*h/w,y=(pageH-imgH)/2,cmd='q '+pageW.toFixed(2)+' 0 0 '+imgH.toFixed(2)+' 0 '+y.toFixed(2)+' cm /Im0 Do Q';obj(5,'<< /Length '+cmd.length+' >>\nstream\n'+cmd+'\nendstream');var xref=pos;add(bytes('xref\n0 6\n0000000000 65535 f \n'));for(var i=1;i<=5;i++)add(bytes(String(offsets[i]).padStart(10,'0')+' 00000 n \n'));add(bytes('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF'));return new Blob(parts,{type:'application/pdf'})}
function makePdf(){render();var svg=ensure().querySelector('#dbpSheet svg');if(!svg)return Promise.reject(new Error('Sheet unavailable'));var xml=new XMLSerializer().serializeToString(svg),url=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml;charset=utf-8'}));return new Promise(function(resolve,reject){var img=new Image();img.onload=function(){try{var w=2550,h=1650,c=document.createElement('canvas');c.width=w;c.height=h;var ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);URL.revokeObjectURL(url);var data=c.toDataURL('image/jpeg',.94).split(',')[1],raw=atob(data),jpeg=new Uint8Array(raw.length);for(var i=0;i<raw.length;i++)jpeg[i]=raw.charCodeAt(i);resolve(jpegPdf(jpeg,w,h))}catch(e){reject(e)}};img.onerror=function(){URL.revokeObjectURL(url);reject(new Error('Could not generate the PDF'))};img.src=url})}
function downloadPdf(){var b=ensure().querySelector('.dbp-save');b.disabled=true;makePdf().then(function(pdf){var a=document.createElement('a');a.href=URL.createObjectURL(pdf);a.download=safeFileName()+'.pdf';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)}).catch(function(e){alert(e.message||'Could not save the PDF.')}).finally(function(){b.disabled=false})}
function sharePdf(){var b=ensure().querySelector('.dbp-share');b.disabled=true;makePdf().then(async function(pdf){var file=new File([pdf],safeFileName()+'.pdf',{type:'application/pdf'});if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){await navigator.share({title:'Technical Sheet',text:'DB Pro technical deck sheet in PDF',files:[file]})}else{var a=document.createElement('a');a.href=URL.createObjectURL(pdf);a.download=file.name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);alert('Direct sharing is not available in this browser. The PDF has been saved for you to share.') }}).catch(function(e){if(e&&e.name!=='AbortError')alert(e.message||'Could not share the PDF.')}).finally(function(){b.disabled=false})}
function printPlan(){
 var b=ensure().querySelector('.dbp-print');if(b)b.disabled=true;
 try{
  render();
  var svg=ensure().querySelector('#dbpSheet svg');
  if(!svg)throw new Error('Sheet unavailable');
  var copy=svg.cloneNode(true);
  copy.setAttribute('width','100%');copy.setAttribute('height','auto');copy.style.display='block';
  var html='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+safeFileName()+'</title><style>@page{size:landscape;margin:8mm}html,body{margin:0;padding:0;background:#fff}body{display:flex;align-items:flex-start;justify-content:center}svg{width:100%;height:auto;max-width:100%;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact}@media print{html,body{width:100%;height:auto;overflow:visible}}</style></head><body>'+copy.outerHTML+'<script>window.addEventListener("load",function(){requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(function(){window.focus();window.print()},250)})})});<\/script></body></html>';
  var w=window.open('','_blank');
  if(!w)throw new Error('Allow pop-ups to print the sheet set.');
  w.document.open();w.document.write(html);w.document.close();
 }catch(e){alert(e.message||'Could not prepare the print view.')}finally{setTimeout(function(){if(b)b.disabled=false},700)}
}
function ensure(){if(modal&&modal.isConnected)return modal;modal=document.createElement('div');modal.className='dbp-modal';modal.id='dbproPlanModal';modal.innerHTML='<div class="dbp-shell"><div class="dbp-toolbar"><h2>Technical Sheet</h2><div class="dbp-fields"><label class="dbp-field-client">Client<input id="dbpClient" value=""></label><label class="dbp-field-project">Project<input id="dbpProject" value="Deck framing plan"></label><label class="dbp-field-address">Address<input id="dbpAddress" value=""></label><label class="dbp-field-ledger">House / Ledger<select id="dbpLedger"><option value="auto">Auto</option><option value="top">Top</option><option value="bottom">Bottom</option><option value="left">Left</option><option value="right">Right</option><option value="none">No ledger</option></select></label><label class="dbp-check"><input type="checkbox" id="dbpBlocking" checked><span>Show blocking/bridging</span></label></div><div class="dbp-actions"><button type="button" class="dbp-refresh">Refresh</button><button type="button" class="primary dbp-print">🖨️ Print</button><button type="button" class="dbp-save">💾 Save PDF</button><button type="button" class="dbp-share">📤 Share PDF</button><button type="button" class="close dbp-close" aria-label="Close">×</button></div></div><div class="dbp-stage"><div class="dbp-sheet" id="dbpSheet"></div></div></div>';document.body.appendChild(modal);modal.querySelector('.dbp-close').onclick=close;modal.querySelector('.dbp-refresh').onclick=render;modal.querySelector('.dbp-print').onclick=printPlan;modal.querySelector('.dbp-save').onclick=downloadPdf;modal.querySelector('.dbp-share').onclick=sharePdf;modal.addEventListener('click',function(e){if(e.target===modal)close()});['dbpClient','dbpProject','dbpAddress','dbpLedger','dbpBlocking'].forEach(function(id){var el=modal.querySelector('#'+id);if(el){el.addEventListener('input',render);el.addEventListener('change',render)}});return modal}
function open(){ensure().classList.add('open');render()}
function close(){if(modal)modal.classList.remove('open')}
function render(){var m=ensure(),sheet=m.querySelector('#dbpSheet'),s=st();if(!s||!Array.isArray(s.items)){sheet.innerHTML='<div class="dbp-empty">Open the 2D editor to generate the sheet set.</div>';return}var per=sides();if(per.length<3){sheet.innerHTML='<div class="dbp-empty">Close the perimeter and generate the structure before creating the sheet set.</div>';return}
 var jo=s.items.filter(function(i){return i&&i.joist&&i.a&&i.b}),be=s.items.filter(function(i){return i&&i.beam&&i.a&&i.b}),fo=s.items.filter(function(i){return i&&i.type==='footing'&&isFinite(i.x)&&isFinite(i.y)}),stairs=s.items.filter(function(i){return i&&i.type==='stair'}),stairGeoms=stairs.map(stairData),boundItems=per.concat(jo,be,fo);stairGeoms.forEach(function(g){g.corners.forEach(function(p){boundItems.push({x:p.x,y:p.y})});(g.extra||[]).forEach(function(e){e.poly.forEach(function(p){boundItems.push({x:p.x,y:p.y})})})});var b=allBounds(boundItems);if(!b){sheet.innerHTML='<div class="dbp-empty">Não foi possível ler a geometria.</div>';return}
 var W=1700,H=1100,planX=70,planY=140,planW=1140,planH=735,pad=45,fx=(planW-pad*2)/Math.max(1,b.w),fy=(planH-pad*2)/Math.max(1,b.h),k=Math.min(fx,fy),ox=planX+(planW-b.w*k)/2-b.x1*k,oy=planY+(planH-b.h*k)/2-b.y1*k;
 function X(x){return +(ox+x*k).toFixed(2)}function Y(y){return +(oy+y*k).toFixed(2)}
 var deckPoly=perimeterPolygon(per),deckClip=deckPoly.length?'<clipPath id="deckClip"><polygon points="'+deckPoly.map(function(p){return X(p.x)+','+Y(p.y)}).join(' ')+'"/></clipPath>':'';
 var svg=[],defs='<defs><marker id="arr" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M8,4 L0,0 L0,8 Z" fill="#4b5563"/></marker>'+deckClip+'<style>.border{fill:none;stroke:#111827;stroke-width:2}.per{stroke:#1f4e79;stroke-width:5}.jo{stroke:#7b8794;stroke-width:2}.beam{stroke:#111827;stroke-width:7}.foot{fill:none;stroke:#b45309;stroke-width:2;stroke-dasharray:8 6}.post{fill:#b91c1c}.stair{fill:none;stroke:#1f4e79;stroke-width:4}.stairStep{stroke:#64748b;stroke-width:1.7}.up{stroke:#111827;stroke-width:2.5;marker-end:url(#arr)}.dim{stroke:#4b5563;stroke-width:1.6;marker-start:url(#arr);marker-end:url(#arr)}.ext{stroke:#9ca3af;stroke-width:1}.txt{font:24px Arial;fill:#111827}.small{font:18px Arial;fill:#374151}.tiny{font:15px Arial;fill:#374151}.title{font:bold 30px Arial;fill:#111827}.label{font:bold 18px Arial;fill:#111827}.note{font:15px Arial;fill:#111827}.gridline{stroke:#d1d5db;stroke-width:1}.ledger{stroke:#111827;stroke-width:10}.blocking{stroke:#64748b;stroke-width:3}.leader{stroke:#4b5563;stroke-width:1.5}.house{font:bold 26px Arial;fill:#111827}.footX{stroke:#b91c1c;stroke-width:2}</style></defs>';
 svg.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Deck framing technical plan">',defs,'<rect x="18" y="18" width="1664" height="1064" class="border"/>');
 var ledgerChoice=(m.querySelector('#dbpLedger')||{}).value||'auto',ledger=ledgerSide(per,ledgerChoice);
 if(ledger){var la={x:X(ledger.a.x),y:Y(ledger.a.y)},lb={x:X(ledger.b.x),y:Y(ledger.b.y)},lmx=(la.x+lb.x)/2,lmy=(la.y+lb.y)/2,dx=lb.x-la.x,dy=lb.y-la.y,ll=Math.hypot(dx,dy)||1,nx=-dy/ll,ny=dx/ll;
  var smx=(Number(ledger.a.x)+Number(ledger.b.x))/2,smy=(Number(ledger.a.y)+Number(ledger.b.y))/2,testDist=Math.max(8,sc()*.35);
  if(deckPoly.length){var plusInside=pointInPolygon({x:smx+nx*testDist,y:smy+ny*testDist},deckPoly),minusInside=pointInPolygon({x:smx-nx*testDist,y:smy-ny*testDist},deckPoly);if(plusInside&&!minusInside){nx=-nx;ny=-ny}}
  var labelOffset=-26;/* P84.27.36: label inside the deck, so it no longer sits on the dimension line */svg.push(line(la.x,la.y,lb.x,lb.y,'ledger'));svg.push('<rect x="'+(lmx+nx*labelOffset-155)+'" y="'+(lmy+ny*labelOffset-25)+'" width="310" height="34" fill="white"/><text x="'+(lmx+nx*labelOffset)+'" y="'+(lmy+ny*labelOffset)+'" text-anchor="middle" class="house">HOUSE / LEDGER BOARD</text>');}
 if((m.querySelector('#dbpBlocking')||{}).checked&&jo.length>1){var mids=jo.map(function(j){return{x:(j.a.x+j.b.x)/2,y:(j.a.y+j.b.y)/2}}).sort(function(a,b){return a.x-b.x||a.y-b.y});svg.push('<g'+(deckPoly.length?' clip-path="url(#deckClip)"':'')+'>');for(var bi=0;bi<mids.length-1;bi++){var p0=mids[bi],p1=mids[bi+1],dist=Math.hypot(p1.x-p0.x,p1.y-p0.y);if(dist<sc()*2.5)svg.push(line(X(p0.x),Y(p0.y),X(p1.x),Y(p1.y),'blocking'))}svg.push('</g>');}
 svg.push('<g'+(deckPoly.length?' clip-path="url(#deckClip)"':'')+'>');jo.forEach(function(i){svg.push(line(X(i.a.x),Y(i.a.y),X(i.b.x),Y(i.b.y),'jo'))});svg.push('</g>');per.forEach(function(i){svg.push(line(X(i.a.x),Y(i.a.y),X(i.b.x),Y(i.b.y),'per'))});be.forEach(function(i,idx){svg.push(line(X(i.a.x),Y(i.a.y),X(i.b.x),Y(i.b.y),'beam'));var mx=X(i.a.x)+(X(i.b.x)-X(i.a.x))*.3,my=Y(i.a.y)+(Y(i.b.y)-Y(i.a.y))*.3;svg.push('<rect x="'+(mx-24)+'" y="'+(my+30)+'" width="48" height="24" fill="white"/><text x="'+mx+'" y="'+(my+48)+'" text-anchor="middle" class="label">B'+(idx+1)+'</text>')});
 fo.forEach(function(i,idx){var r=Math.max(14,Number(i.dia||16)*.8);svg.push('<circle cx="'+X(i.x)+'" cy="'+Y(i.y)+'" r="'+r+'" class="foot"/><circle cx="'+X(i.x)+'" cy="'+Y(i.y)+'" r="6" class="post"/><text x="'+(X(i.x)+14)+'" y="'+(Y(i.y)+26)+'" class="tiny">P'+(idx+1)+'</text>')});
 stairGeoms.forEach(function(g,idx){
  var pts=g.corners.map(function(p){return X(p.x)+','+Y(p.y)}).join(' ');svg.push('<polygon points="'+pts+'" class="stair"/>');
  (g.extra||[]).forEach(function(e){svg.push('<polygon points="'+e.poly.map(function(p){return X(p.x)+','+Y(p.y)}).join(' ')+'" class="stair"/>');e.lines.forEach(function(q){svg.push(line(X(q[0].x),Y(q[0].y),X(q[1].x),Y(q[1].y),'stairStep'))});if(e.landing)svg.push('<text x="'+X(e.center.x)+'" y="'+(Y(e.center.y)+5)+'" text-anchor="middle" class="tiny">LANDING</text>')});
  for(var n=1;n<(g.lineSteps||g.steps);n++){var t=n/(g.lineSteps||g.steps),a={x:g.corners[0].x+g.nx*(g.runFt*sc()*t),y:g.corners[0].y+g.ny*(g.runFt*sc()*t)},bb={x:g.corners[1].x+g.nx*(g.runFt*sc()*t),y:g.corners[1].y+g.ny*(g.runFt*sc()*t)};svg.push(line(X(a.x),Y(a.y),X(bb.x),Y(bb.y),'stairStep'))}
  var c0={x:(g.corners[0].x+g.corners[1].x)/2,y:(g.corners[0].y+g.corners[1].y)/2},c1={x:(g.corners[2].x+g.corners[3].x)/2,y:(g.corners[2].y+g.corners[3].y)/2},a0={x:c0.x+g.nx*g.runFt*sc()*.22,y:c0.y+g.ny*g.runFt*sc()*.22},a1={x:c0.x+g.nx*g.runFt*sc()*.78,y:c0.y+g.ny*g.runFt*sc()*.78};
  svg.push(line(X(a0.x),Y(a0.y),X(a1.x),Y(a1.y),'up','marker-start="" marker-end="url(#arr)"'));
  var mid={x:(c0.x+c1.x)/2,y:(c0.y+c1.y)/2};svg.push('<rect x="'+(X(mid.x)-36)+'" y="'+(Y(mid.y)-18)+'" width="72" height="25" fill="white"/><text x="'+X(mid.x)+'" y="'+Y(mid.y)+'" text-anchor="middle" class="label">UP · S'+(idx+1)+'</text>');
  var w0=g.corners[2],w1=g.corners[3],off=22;svg.push(line(X(w0.x+g.nx*off/k),Y(w0.y+g.ny*off/k),X(w1.x+g.nx*off/k),Y(w1.y+g.ny*off/k),'dim'));var wm={x:(w0.x+w1.x)/2+g.nx*off/k,y:(w0.y+w1.y)/2+g.ny*off/k};svg.push('<rect x="'+(X(wm.x)-42)+'" y="'+(Y(wm.y)-16)+'" width="84" height="24" fill="white"/><text x="'+X(wm.x)+'" y="'+Y(wm.y)+'" text-anchor="middle" class="tiny">'+ft(g.widthFt)+'</text>')
 });
 /* P84.27.36: deck size and area come from the deck outline only - stairs and footings no longer inflate them */var pb=allBounds(per)||b;var left=X(pb.x1),right=X(pb.x2),top=Y(pb.y1),bottom=Y(pb.y2),dw=pb.w/sc(),dh=pb.h/sc();var deckArea=dw*dh;try{if(deckPoly&&deckPoly.length>=3){var sa=0;for(var ai=0;ai<deckPoly.length;ai++){var pa=deckPoly[ai],pn=deckPoly[(ai+1)%deckPoly.length];sa+=pa.x*pn.y-pn.x*pa.y}sa=Math.abs(sa)/2/(sc()*sc());if(sa>1)deckArea=sa}}catch(e){}
 svg.push(line(left,top-55,right,top-55,'dim'),line(left,top-55,left,top,'ext'),line(right,top-55,right,top,'ext'),'<rect x="'+((left+right)/2-60)+'" y="'+(top-73)+'" width="120" height="28" fill="white"/><text x="'+((left+right)/2)+'" y="'+(top-52)+'" text-anchor="middle" class="label">'+ft(dw)+'</text>');
 svg.push(line(left-55,top,left-55,bottom,'dim'),line(left-55,top,left,top,'ext'),line(left-55,bottom,left,bottom,'ext'),'<rect x="'+(left-94)+'" y="'+((top+bottom)/2-16)+'" width="78" height="28" fill="white"/><text x="'+(left-55)+'" y="'+((top+bottom)/2+5)+'" text-anchor="middle" class="label">'+ft(dh)+'</text>');
 /* P84.27.37: the measurements a builder needs on the plan - every side, each beam's distance from the house, post spacing and beam overhang */
 (function(){
  function tag(x,y,txt,cls){var w=String(txt).length*8.2+12;return '<rect x="'+(x-w/2).toFixed(1)+'" y="'+(y-15).toFixed(1)+'" width="'+w.toFixed(1)+'" height="20" fill="white" fill-opacity=".92"/><text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" text-anchor="middle" class="'+(cls||'tiny')+'">'+esc(txt)+'</text>'}
  var S=sc(),eps=S*.12;
  per.forEach(function(q){
   var ax=Number(q.a.x),ay=Number(q.a.y),bx=Number(q.b.x),by=Number(q.b.y),L=Math.hypot(bx-ax,by-ay);if(L<S*.9)return;
   if(Math.abs(ay-pb.y1)<eps&&Math.abs(by-pb.y1)<eps&&Math.abs(L-pb.w)<eps)return;
   if(Math.abs(ax-pb.x1)<eps&&Math.abs(bx-pb.x1)<eps&&Math.abs(L-pb.h)<eps)return;
   var nx=-(by-ay)/L,ny=(bx-ax)/L,mx=(ax+bx)/2,my=(ay+by)/2;
   if(deckPoly.length&&pointInPolygon({x:mx+nx*S*.3,y:my+ny*S*.3},deckPoly)){nx=-nx;ny=-ny}
   svg.push(tag(X(mx)+nx*38,Y(my)+ny*22+5,ft(L/S),'tiny'));
  });
  be.forEach(function(q){
   var ax=Number(q.a.x),ay=Number(q.a.y),bx=Number(q.b.x),by=Number(q.b.y),L=Math.hypot(bx-ax,by-ay);if(L<1)return;var ux=(bx-ax)/L,uy=(by-ay)/L;
   if(ledger){var lx=Number(ledger.a.x),ly=Number(ledger.a.y),ldx=Number(ledger.b.x)-lx,ldy=Number(ledger.b.y)-ly,ll=Math.hypot(ldx,ldy)||1,px=ax+(bx-ax)*.78,py=ay+(by-ay)*.78,t=((px-lx)*ldx+(py-ly)*ldy)/(ll*ll),fx=lx+ldx*t,fy=ly+ldy*t,d=Math.hypot(px-fx,py-fy);
    if(d>S*.5){svg.push(line(X(fx),Y(fy),X(px),Y(py),'dim'));svg.push(tag((X(fx)+X(px))/2,(Y(fy)+Y(py))/2+5,ft(d/S),'tiny'))}}
   var on=fo.map(function(f){var t=(f.x-ax)*ux+(f.y-ay)*uy,o=Math.abs((f.x-ax)*uy-(f.y-ay)*ux);return {t:t,o:o}}).filter(function(o){return o.o<S*.3&&o.t>-S*.3&&o.t<L+S*.3}).map(function(o){return Math.max(0,Math.min(L,o.t))}).sort(function(c,d){return c-d});
   var cuts=[0].concat(on,[L]);for(var ci=0;ci<cuts.length-1;ci++){var g0=cuts[ci],g1=cuts[ci+1];if(g1-g0<S*.2)continue;var gm=(g0+g1)/2;svg.push(tag(X(ax+ux*gm),Y(ay+uy*gm)-12,ft((g1-g0)/S),'tiny'))}
  });
 })();
 var rightX=1225;svg.push('<text x="90" y="65" class="title">DECK FRAMING PLAN</text>','<text x="90" y="91" class="small">Scale: schematic · dimensions govern</text>');
 svg.push('<rect x="'+rightX+'" y="70" width="410" height="350" class="border"/><text x="'+(rightX+22)+'" y="110" class="title">STRUCTURAL SCHEDULE</text>');var yy=148,j0=jo[0]||{},f0=fo[0]||{},rows=[['Joists',(j0.size||'2x10')+' @ '+(j0.spacingIn||16)+'" O.C.'],['Joist count',String(jo.length)],['Beams',String(be.length)]];be.slice(0,6).forEach(function(bb,bi){rows.push(['B'+(bi+1),(bb.plies||2)+'×'+(bb.size||'2x10')+' '+((bb.beamType||'drop')==='drop'?'DROP':'FLUSH')+' · '+ft(Math.hypot(bb.b.x-bb.a.x,bb.b.y-bb.a.y)/sc())])});rows.push(['Blocking',(m.querySelector('#dbpBlocking')||{}).checked?'Shown':'Hidden'],['Posts',String(fo.length)+' · '+(f0.post||'6x6')],['Footings',String(fo.length)+' · Ø'+(f0.dia||16)+'" × '+(f0.depth||36)+'"'],['Deck size',ft(dw)+' × '+ft(dh)],['Area',deckArea.toFixed(1)+' ft²']);var rowStep=Math.min(30,258/Math.max(1,rows.length-1));rows.forEach(function(r){svg.push('<text x="'+(rightX+22)+'" y="'+yy.toFixed(1)+'" class="small">'+esc(r[0])+'</text><text x="'+(rightX+388)+'" y="'+yy.toFixed(1)+'" text-anchor="end" class="label">'+esc(r[1])+'</text>');yy+=rowStep});
 svg.push('<rect x="'+rightX+'" y="420" width="410" height="220" class="border"/><text x="'+(rightX+22)+'" y="460" class="title">STAIR SCHEDULE</text>');
 if(!stairGeoms.length){svg.push('<text x="'+(rightX+22)+'" y="505" class="small">No stairs in this plan.</text>')}else{var sy=500;stairGeoms.forEach(function(g,i){svg.push('<text x="'+(rightX+22)+'" y="'+sy+'" class="label">S'+(i+1)+'</text><text x="'+(rightX+72)+'" y="'+sy+'" class="small">'+ft(g.widthFt)+' wide · '+(g.landing?(g.landing.up+' + '+g.landing.low+' risers'):g.risers+' risers')+'</text>','<text x="'+(rightX+72)+'" y="'+(sy+28)+'" class="tiny">'+(g.landing?'Landing at '+(typeof formatImperialInches==='function'?formatImperialInches(g.landing.landIn):g.landing.landIn.toFixed(1)+'"')+' · ':'')+'Rise '+(typeof formatImperialInches==='function'?formatImperialInches(Number(g.riseIn)):Number(g.riseIn).toFixed(2)+'"')+' · Tread '+(typeof formatImperialInches==='function'?formatImperialInches(g.treadFt*12):(g.treadFt*12).toFixed(1)+'"')+' · '+g.stringers+' stringers</text>','<text x="'+(rightX+72)+'" y="'+(sy+50)+'" class="tiny">Run '+ft(g.runFt)+(g.landing?' to the landing':'')+'</text>');sy+=84})}
 svg.push('<rect x="'+rightX+'" y="660" width="410" height="190" class="border"/><text x="'+(rightX+22)+'" y="700" class="title">GENERAL NOTES</text>');var notes=['1. Verify all field dimensions before construction.','2. Lumber, spans and connectors require local approval.','3. Footing size/depth depends on soil and frost depth.','4. Stair rise/tread must meet the local building code.'];notes.forEach(function(n,i){svg.push('<text x="'+(rightX+22)+'" y="'+(738+i*30)+'" class="note">'+esc(n)+'</text>')});
 var client=m.querySelector('#dbpClient').value||'—',proj=m.querySelector('#dbpProject').value||'Deck framing plan',addr=m.querySelector('#dbpAddress').value||'—',date=new Date().toLocaleDateString();svg.push('<rect x="90" y="900" width="1545" height="150" class="border"/>','<line x1="1120" y1="900" x2="1120" y2="1050" class="border"/>','<line x1="1400" y1="900" x2="1400" y2="1050" class="border"/>','<text x="115" y="940" class="title">'+esc(proj)+'</text>','<text x="115" y="977" class="small">Client: '+esc(client)+'</text>','<text x="115" y="1012" class="small">Address: '+esc(addr)+'</text>','<text x="1140" y="940" class="small">DRAWING</text>','<text x="1140" y="980" class="title">FRAMING PLAN</text>','<text x="1420" y="940" class="small">SHEET</text>','<text x="1420" y="990" class="title">A-1</text>','<text x="1420" y="1025" class="small">Date: '+esc(date)+'</text>','</svg>');sheet.innerHTML=svg.join('');buildProfessionalSet(sheet)}

function dbpTextSvg(title,sheetNo,body){
 var date=new Date().toLocaleDateString('en-US');
 return '<svg viewBox="0 0 1700 1100" xmlns="http://www.w3.org/2000/svg"><style>.t{font:900 30px Arial;fill:#111827}.h{font:800 18px Arial;fill:#111827}.p{font:14px Arial;fill:#334155}.s{font:12px Arial;fill:#64748b}.b{fill:none;stroke:#0f172a;stroke-width:2}.l{stroke:#cbd5e1;stroke-width:1}</style><rect width="1700" height="1100" fill="#fff"/><text x="70" y="70" class="t">'+esc(title)+'</text>'+body+'<rect x="70" y="930" width="1560" height="120" class="b"/><line x1="1160" y1="930" x2="1160" y2="1050" class="b"/><line x1="1420" y1="930" x2="1420" y2="1050" class="b"/><text x="95" y="975" class="h">DB PRO — PROFESSIONAL SHEET SET</text><text x="95" y="1010" class="s">Verify all field dimensions, local code requirements and manufacturer instructions before construction.</text><text x="1185" y="970" class="s">DRAWING</text><text x="1185" y="1010" class="h">'+esc(title)+'</text><text x="1445" y="970" class="s">SHEET</text><text x="1445" y="1010" class="t">'+esc(sheetNo)+'</text><text x="1540" y="1010" class="s">'+esc(date)+'</text></svg>';
}
function buildProfessionalSet(sheet){
 var base=sheet.querySelector('svg');if(!base||sheet.dataset.professionalSet==='1')return;
 sheet.dataset.professionalSet='1';
 var s=st()||{},items=Array.isArray(s.items)?s.items:[],stairs=items.filter(function(i){return i&&i.type==='stair'}),joists=items.filter(function(i){return i&&i.joist}),beams=items.filter(function(i){return i&&i.beam}),footings=items.filter(function(i){return i&&((i.type==='footing')||i.footing)});
 function page(svg,label){var d=document.createElement('section');d.className='dbp-page';d.dataset.sheet=label;d.innerHTML=svg;return d}
 var p1=page(base.outerHTML,'A-1');
 var deck=base.cloneNode(true);Array.from(deck.querySelectorAll('text')).forEach(function(t){if(t.textContent==='DECK FRAMING PLAN')t.textContent='DECK PLAN';else if(t.textContent==='FRAMING PLAN')t.textContent='DECK PLAN';else if(t.textContent==='A-1')t.textContent='A-2'});var p2=page(deck.outerHTML,'A-2');
 var stairRows=stairs.length?stairs.map(function(i,n){var g=stairData(i);return '<rect x="90" y="'+(150+n*145)+'" width="1520" height="115" rx="8" class="b"/><text x="120" y="'+(190+n*145)+'" class="h">STAIR S'+(n+1)+'</text><text x="120" y="'+(225+n*145)+'" class="p">Width: '+ft(g.widthFt)+'   Risers: '+g.risers+(g.landing?' ('+g.landing.up+' to the landing + '+g.landing.low+' to the ground)':'')+'   Riser height: '+Number(g.riseIn).toFixed(2)+' in   Tread depth: '+(g.treadFt*12).toFixed(1)+' in   Stringers: '+g.stringers+'</text>'}).join(''):'<text x="100" y="190" class="p">No stair objects are currently included in this drawing.</text>';
 var p3=page(dbpTextSvg('STAIR DETAILS','A-3','<text x="90" y="115" class="s">AUTOMATIC GEOMETRY AND CUT INFORMATION</text>'+stairRows+'<text x="100" y="850" class="p">Confirm finished grade, landing geometry, tread overhang and local building-code limits before cutting stringers.</text>'),'A-3');
 var p4body='<text x="90" y="115" class="s">PROJECT STRUCTURAL SUMMARY</text><rect x="90" y="150" width="720" height="560" class="b"/><text x="125" y="200" class="h">STRUCTURAL SCHEDULE</text><text x="125" y="250" class="p">Joists: '+joists.length+'</text><text x="125" y="295" class="p">Beams: '+beams.length+'</text><text x="125" y="340" class="p">Footings / posts: '+footings.length+'</text><text x="125" y="385" class="p">Stair assemblies: '+stairs.length+'</text><text x="125" y="455" class="h">GENERAL NOTES</text><text x="125" y="500" class="p">1. Verify dimensions in the field.</text><text x="125" y="535" class="p">2. Confirm spans, connectors and loads locally.</text><text x="125" y="570" class="p">3. Confirm footing depth for soil and frost conditions.</text><text x="125" y="605" class="p">4. Follow manufacturer installation instructions.</text><rect x="850" y="150" width="760" height="560" class="b"/><text x="885" y="200" class="h">SHEET INDEX</text><text x="885" y="250" class="p">A-1  Framing Plan</text><text x="885" y="295" class="p">A-2  Deck Plan</text><text x="885" y="340" class="p">A-3  Stair Details</text><text x="885" y="385" class="p">A-4  Specifications & Notes</text>';
 var p4=page(dbpTextSvg('SPECIFICATIONS & NOTES','A-4',p4body),'A-4');
 sheet.innerHTML='';sheet.append(p1,p2,p3,p4);sheet.classList.add('dbp-sheet-set');
 var stage=sheet.closest('.dbp-stage');if(stage&&!stage.querySelector('.dbp-page-nav')){var nav=document.createElement('div');nav.className='dbp-page-nav';nav.innerHTML='<button type="button" class="dbp-prev">← Previous</button><strong>4-sheet professional set</strong><span class="dbp-page-count">A-1 / A-4</span><button type="button" class="dbp-next">Next →</button>';stage.insertBefore(nav,sheet);var pages=Array.from(sheet.querySelectorAll('.dbp-page')),idx=0;function go(n){idx=Math.max(0,Math.min(pages.length-1,n));pages[idx].scrollIntoView({behavior:'smooth',block:'start'});nav.querySelector('.dbp-page-count').textContent=pages[idx].dataset.sheet+' / A-4'}nav.querySelector('.dbp-prev').onclick=function(){go(idx-1)};nav.querySelector('.dbp-next').onclick=function(){go(idx+1)};pages.forEach(function(pg,i){new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&e.intersectionRatio>.45){idx=i;nav.querySelector('.dbp-page-count').textContent=pg.dataset.sheet+' / A-4'}})},{root:stage,threshold:[.45]}).observe(pg)})}
}

function install(){var page=document.getElementById('drawingPage');if(!page)return;var head=page.querySelector('.smart-draw-head'),actions=head&&head.querySelector('.dbpro-v826-head-actions');if(!actions)actions=head;if(!actions||document.getElementById('dbproPlanButton'))return;var b=document.createElement('button');b.id='dbproPlanButton';b.type='button';b.textContent='Sheet';b.onclick=function(e){e.preventDefault();e.stopPropagation();open()};actions.appendChild(b)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(install,500)});else setTimeout(install,500);setInterval(install,1300);window.dbproOpenPlan=open;window.dbproRenderPlan=render;window.DBPRO_PLAN_BUILD='P84.22.01 PROFESSIONAL SHEET SET';
/* P84.27.36: the sheet screen and the sheets themselves in one language (app language by default, or the one chosen for the document),
   phone layout that fits the screen, sheet fitted to the width with tap to enlarge. */
function L3(en,pt,es){var l='';try{l=(window.__dbproLangChoice&&window.__dbproLangChoice())||''}catch(e){}if(!l)l=document.documentElement.lang||'en';l=String(l).toLowerCase();return l.indexOf('pt')===0?pt:l.indexOf('es')===0?es:en}
function appLang(){return L3('en','pt','es')}
function docLang(){var v='';try{v=localStorage.getItem('dbp27PlanLang')||''}catch(e){}return v==='en'||v==='pt'||v==='es'?v:appLang()}
var DOC_EXACT={
 'HOUSE / LEDGER BOARD':['CASA / LEDGER','CASA / LEDGER'],'LANDING':['PATAMAR','DESCANSO'],
 'DECK FRAMING PLAN':['PLANTA DA ESTRUTURA DO DECK','PLANO DE ESTRUCTURA DEL DECK'],'DECK PLAN':['PLANTA DO DECK','PLANO DEL DECK'],'STAIR DETAILS ':['',''],'FRAMING PLAN':['ESTRUTURA','ESTRUCTURA'],
 'Scale: schematic · dimensions govern':['Escala: esquemática · valem as medidas escritas','Escala: esquemática · rigen las medidas escritas'],
 'STRUCTURAL SCHEDULE':['TABELA DA ESTRUTURA','TABLA DE ESTRUCTURA'],'Joists':['Vigotas (joists)','Viguetas (joists)'],'Joist count':['Quantidade de vigotas','Cantidad de viguetas'],
 'Beams':['Vigas','Vigas'],'Blocking':['Bloqueio','Bloqueo'],'Shown':['Mostrado','Mostrado'],'Hidden':['Oculto','Oculto'],'Posts':['Postes','Postes'],'Footings':['Sapatas','Zapatas'],
 'Deck size':['Tamanho do deck','Tamaño del deck'],'Area':['Área','Área'],'STAIR SCHEDULE':['TABELA DAS ESCADAS','TABLA DE ESCALERAS'],'GENERAL NOTES':['NOTAS GERAIS','NOTAS GENERALES'],
 '1. Verify all field dimensions before construction.':['1. Confira todas as medidas na obra antes de construir.','1. Verifica todas las medidas en obra antes de construir.'],
 '2. Lumber, spans and connectors require local approval.':['2. Madeira, vãos e ferragens dependem de aprovação local.','2. Madera, luces y herrajes requieren aprobación local.'],
 '3. Footing size/depth depends on soil and frost depth.':['3. Tamanho e fundura da sapata dependem do solo e do gelo.','3. Tamaño y profundidad de la zapata dependen del suelo y la helada.'],
 '4. Stair rise/tread must meet the local building code.':['4. Espelho e piso da escada devem seguir o código local.','4. Contrahuella y huella deben cumplir el código local.'],
 'DRAWING':['DESENHO','DIBUJO'],'SHEET':['FOLHA','HOJA'],'STAIR DETAILS':['DETALHES DA ESCADA','DETALLES DE ESCALERA'],
 'AUTOMATIC GEOMETRY AND CUT INFORMATION':['GEOMETRIA E CORTES CALCULADOS','GEOMETRÍA Y CORTES CALCULADOS'],
 'No stair objects are currently included in this drawing.':['Este desenho ainda não tem escada.','Este dibujo aún no tiene escalera.'],
 'Confirm finished grade, landing geometry, tread overhang and local building-code limits before cutting stringers.':['Confira o nível final do chão, o patamar, o avanço do piso e os limites do código local antes de cortar as longarinas.','Confirma el nivel final del suelo, el descanso, el vuelo de la huella y los límites del código local antes de cortar las zancas.'],
 'SPECIFICATIONS & NOTES':['ESPECIFICAÇÕES E NOTAS','ESPECIFICACIONES Y NOTAS'],'PROJECT STRUCTURAL SUMMARY':['RESUMO DA ESTRUTURA DO PROJETO','RESUMEN DE ESTRUCTURA DEL PROYECTO'],
 '1. Verify dimensions in the field.':['1. Confira as medidas na obra.','1. Verifica las medidas en obra.'],'2. Confirm spans, connectors and loads locally.':['2. Confirme vãos, ferragens e cargas com o código local.','2. Confirma luces, herrajes y cargas con el código local.'],
 '3. Confirm footing depth for soil and frost conditions.':['3. Confirme a fundura da sapata conforme o solo e o gelo.','3. Confirma la profundidad de la zapata según suelo y helada.'],'4. Follow manufacturer installation instructions.':['4. Siga as instruções de instalação do fabricante.','4. Sigue las instrucciones de instalación del fabricante.'],
 'SHEET INDEX':['ÍNDICE DAS FOLHAS','ÍNDICE DE HOJAS'],'A-1  Framing Plan':['A-1  Planta da estrutura','A-1  Plano de estructura'],'A-2  Deck Plan':['A-2  Planta do deck','A-2  Plano del deck'],'A-3  Stair Details':['A-3  Detalhes da escada','A-3  Detalles de escalera'],'A-4  Specifications & Notes':['A-4  Especificações e notas','A-4  Especificaciones y notas'],
 'DB PRO — PROFESSIONAL SHEET SET':['DB PRO — CONJUNTO DE FOLHAS','DB PRO — JUEGO DE HOJAS'],
 'Verify all field dimensions, local code requirements and manufacturer instructions before construction.':['Confira as medidas na obra, as exigências do código local e as instruções dos fabricantes antes de construir.','Verifica las medidas en obra, los requisitos del código local y las instrucciones de los fabricantes antes de construir.'],
 'Deck framing plan':['Planta do deck','Plano del deck']
};
var DOC_PARTS=[
 [/^UP · /,'SOBE · ','SUBE · '],[/^Client: /,'Cliente: ','Cliente: '],[/^Address: /,'Endereço: ','Dirección: '],[/^Date: /,'Data: ','Fecha: '],
 [/ @ (\d+)" O\.C\./,' a cada $1"',' cada $1"'],[/ DROP /,' POR BAIXO ',' POR DEBAJO '],[/ FLUSH /,' EMBUTIDA ',' AL RAS '],[/^Run /,'Comprimento ','Largo '],[/ to the landing$/,' até o patamar',' hasta el descanso'],
 [/ wide · /,' de largura · ',' de ancho · '],[/ risers$/,' espelhos',' contrahuellas'],[/Landing at /,'Patamar a ','Descanso a '],[/Rise /,'Espelho ','Contrahuella '],[/Tread (?!depth)/,'Piso ','Huella '],[/ stringers$/,' longarinas',' zancas'],
 [/^STAIR S/,'ESCADA S','ESCALERA S'],[/Width: /,'Largura: ','Ancho: '],[/Risers: /,'Espelhos: ','Contrahuellas: '],[/ to the landing \+ /,' até o patamar + ',' hasta el descanso + '],[/ to the ground\)/,' até o chão)',' hasta el suelo)'],
 [/Riser height: /,'Altura do espelho: ','Altura de contrahuella: '],[/Tread depth: /,'Fundura do piso: ','Fondo de huella: '],[/Stringers: /,'Longarinas: ','Zancas: '],[/(\d) in(\s|$)/g,'$1″$2','$1″$2'],
 [/^Joists: /,'Vigotas: ','Viguetas: '],[/^Beams: /,'Vigas: ','Vigas: '],[/^Footings \/ posts: /,'Sapatas / postes: ','Zapatas / postes: '],[/^Stair assemblies: /,'Escadas: ','Escaleras: ']
];
function dbpLocalize(){
 var m=modal;if(!m)return;var sheet=m.querySelector('#dbpSheet');if(!sheet)return;
 sheet.setAttribute('translate','no');sheet.classList.add('notranslate');
 var dl=docLang(),ix=dl==='pt'?0:dl==='es'?1:-1;
 Array.prototype.forEach.call(sheet.querySelectorAll('text'),function(t){
  if(t.children&&t.children.length)return;
  var src=t.getAttribute('data-en');if(src==null){src=t.textContent;t.setAttribute('data-en',src)}
  var out=src;
  if(ix>=0){if(DOC_EXACT[src])out=DOC_EXACT[src][ix];else DOC_PARTS.forEach(function(p){out=out.replace(p[0],p[ix+1])})}
  if(t.textContent!==out)t.textContent=out;
  t.removeAttribute('textLength');t.removeAttribute('lengthAdjust');
  try{var x=parseFloat(t.getAttribute('x')),y=parseFloat(t.getAttribute('y')),anc=t.getAttribute('text-anchor')||'start',max=0;
   if(anc==='start'&&isFinite(x)){if(y>900&&x>=1160&&x<1420)max=1410-x;else if(y>900&&x<1160)max=1150-x;else if(x>=1230&&x<1640)max=1622-x}
   if(max>40&&t.getComputedTextLength&&t.getComputedTextLength()>max){t.setAttribute('textLength',max.toFixed(0));t.setAttribute('lengthAdjust','spacingAndGlyphs')}}catch(e){}
 });
 var e=sheet.querySelector('.dbp-empty');if(e)e.textContent=L3('Open the drawing to make the sheets.','Abra o desenho para gerar as folhas.','Abre el dibujo para generar las hojas.');
}
function dbpUi(){
 var m=ensure(),tb=m.querySelector('.dbp-toolbar');if(!tb)return;
 function lab(sel,txt){var l=tb.querySelector(sel);if(!l)return;for(var i=0;i<l.childNodes.length;i++){var n=l.childNodes[i];if(n.nodeType===3&&n.nodeValue.trim()){n.nodeValue=txt;return}}l.insertBefore(document.createTextNode(txt),l.firstChild)}
 tb.setAttribute('translate','no');tb.classList.add('notranslate');
 tb.querySelector('h2').textContent=L3('Plan sheets','Folhas do projeto','Hojas del proyecto');
 lab('.dbp-field-client',L3('Client','Cliente','Cliente'));lab('.dbp-field-project',L3('Project','Projeto','Proyecto'));lab('.dbp-field-address',L3('Address','Endereço','Dirección'));lab('.dbp-field-ledger',L3('House side','Lado da casa','Lado de la casa'));
 var opt={auto:L3('Automatic','Automático','Automático'),top:L3('Top','Em cima','Arriba'),bottom:L3('Bottom','Embaixo','Abajo'),left:L3('Left','Esquerda','Izquierda'),right:L3('Right','Direita','Derecha'),none:L3('No ledger','Sem ledger','Sin ledger')};
 Array.prototype.forEach.call(tb.querySelectorAll('#dbpLedger option'),function(o){if(opt[o.value])o.textContent=opt[o.value]});
 var ck=tb.querySelector('.dbp-check span');if(ck)ck.textContent=L3('Show blocking','Mostrar bloqueio','Mostrar bloqueo');
 var pj=tb.querySelector('#dbpProject');if(pj&&(!pj.value||pj.value==='Deck framing plan'||pj.value==='Planta do deck'||pj.value==='Plano del deck'))pj.value=L3('Deck framing plan','Planta do deck','Plano del deck');
 if(!tb.querySelector('.dbp-field-lang')){var fl=document.createElement('label');fl.className='dbp-field-lang';fl.innerHTML='<select id="dbpLang"><option value="en">English</option><option value="pt">Português</option><option value="es">Español</option></select>';tb.querySelector('.dbp-fields').insertBefore(fl,tb.querySelector('.dbp-check'));
  fl.querySelector('select').addEventListener('change',function(ev){try{localStorage.setItem('dbp27PlanLang',ev.target.value)}catch(e){}render()})}
 lab('.dbp-field-lang',L3('Language of the sheets','Idioma das folhas','Idioma de las hojas'));tb.querySelector('#dbpLang').value=docLang();
 var A=tb.querySelector('.dbp-actions');
 if(!A.querySelector('.dbp-more')){var mb=document.createElement('button');mb.type='button';mb.className='dbp-more';mb.onclick=function(){tb.classList.toggle('fields-open');dbpUi()};A.insertBefore(mb,A.firstChild)}
 A.querySelector('.dbp-more').textContent=(tb.classList.contains('fields-open')?'▴ ':'▾ ')+L3('Client, address and options','Cliente, endereço e opções','Cliente, dirección y opciones');
 A.querySelector('.dbp-refresh').textContent=L3('Refresh','Atualizar','Actualizar');A.querySelector('.dbp-print').textContent=L3('Print','Imprimir','Imprimir');A.querySelector('.dbp-save').textContent=L3('Save PDF','Salvar PDF','Guardar PDF');A.querySelector('.dbp-share').textContent=L3('Send PDF','Enviar PDF','Enviar PDF');
 A.querySelector('.dbp-close').setAttribute('aria-label',L3('Close','Fechar','Cerrar'));
 var nav=m.querySelector('.dbp-page-nav');if(nav){nav.setAttribute('translate','no');nav.classList.add('notranslate');nav.querySelector('.dbp-prev').textContent='← '+L3('Previous','Anterior','Anterior');nav.querySelector('.dbp-next').textContent=L3('Next','Próxima','Siguiente')+' →';var s=nav.querySelector('strong');if(s)s.textContent=L3('4 sheets','4 folhas','4 hojas')}
 var st2=m.querySelector('.dbp-stage');if(st2&&!st2.querySelector('.dbp-zoomhint')){var zh=document.createElement('button');zh.type='button';zh.className='dbp-zoomhint';st2.insertBefore(zh,st2.firstChild);
  zh.onclick=function(){m.classList.toggle('dbp-zoomed');dbpUi()};
  st2.addEventListener('click',function(ev){if(ev.target.closest('.dbp-page')&&window.innerWidth<=900){m.classList.toggle('dbp-zoomed');dbpUi()}})}
 var z=m.querySelector('.dbp-zoomhint');if(z)z.textContent=m.classList.contains('dbp-zoomed')?L3('Fit the sheet to the screen','Ajustar a folha à tela','Ajustar la hoja a la pantalla'):L3('Tap the sheet to enlarge','Toque na folha para aumentar','Toca la hoja para ampliar');
}
var _dbpRender=render;render=function(){/* every render rebuilds the four sheets and their navigation; before, the second render left only A-1 */try{var m0=ensure(),s0=m0.querySelector('#dbpSheet'),n0=m0.querySelector('.dbp-page-nav'),st0=m0.querySelector('.dbp-stage'),keep=st0?st0.scrollTop:0;if(s0)delete s0.dataset.professionalSet;if(n0)n0.remove()}catch(e){}_dbpRender();try{if(st0)st0.scrollTop=keep}catch(e){}try{dbpLocalize();dbpUi()}catch(e){try{console.warn('[plan]',e)}catch(_){}}};
var _dbpBuild=buildProfessionalSet;buildProfessionalSet=function(sheet){_dbpBuild(sheet);try{dbpLocalize();dbpUi()}catch(e){}};
window.dbproRenderPlan=render;
})();
