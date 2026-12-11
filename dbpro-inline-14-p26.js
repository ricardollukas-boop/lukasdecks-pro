
(function(){
  'use strict';
  const V='v816.0';
  const PX_PER_FT_DEFAULT=24;
  const state={items:[],redo:[],selected:-1,mode:'side',down:false,start:null,drag:null,moved:false,pointer:null,preview:null,ready:false,connect:false,connectFrom:null,activeEndpoint:null,engineering:false};
  window.DBPRO_DRAW_STATUS=function(){
    const sides=state.items.filter(q=>q&&q.type==='side'&&!q.beam&&!q.dimension&&!q.joist);
    const chosen=state.items[state.selected]||null;
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    sides.forEach(q=>[q.a,q.b].forEach(pt=>{if(!pt)return;minX=Math.min(minX,pt.x);minY=Math.min(minY,pt.y);maxX=Math.max(maxX,pt.x);maxY=Math.max(maxY,pt.y)}));
    const sc=Math.max(1,scale());
    const width=isFinite(minX)?(maxX-minX)/sc:0, depth=isFinite(minY)?(maxY-minY)/sc:0;
    /* v864-2D-stability: status reads must never rebuild or traverse a closed
       polygon while the user is drawing.  A number-only snapshot is returned;
       closure and structural calculations are intentionally deferred to an
       explicit future command. This prevents the fourth side from triggering
       hidden polygon consumers elsewhere in the app. */
    let area=0,closed=false,segments=[];
    sides.forEach((q,i)=>{
      const ax=Number(q?.a?.x), ay=Number(q?.a?.y), bx=Number(q?.b?.x), by=Number(q?.b?.y);
      if(![ax,ay,bx,by].every(Number.isFinite))return;
      segments.push({index:i+1,length:Math.hypot(bx-ax,by-ay)/sc,a:{x:ax,y:ay},b:{x:bx,y:by}});
    });
    let selectedLabel='',selectedKind='none';
    if(chosen){selectedKind=itemKind(chosen);if(chosen.type==='side')selectedLabel=fmtInches(feet(chosen.a,chosen.b));else if(chosen.type==='stair'){const sl=stairLanding(chosen);selectedLabel=sl?tr3(sl.up+' + '+sl.low+' steps',sl.up+' + '+sl.low+' degraus',sl.up+' + '+sl.low+' escalones'):tr3((stairSteps(chosen)+1)+' steps',(stairSteps(chosen)+1)+' degraus',(stairSteps(chosen)+1)+' escalones');}else if(chosen.type==='footing')selectedLabel=(chosen.dia||16)+'\" Ø';}
    return {count:state.items.length,selected:state.selected,selectedKind,selectedLabel,width,depth,area,closed,segments,perimeter:segments.reduce((sum,x)=>sum+x.length,0),mode:state.mode};
  };
  window.__DBPRO_DRAW_STATE=state;
  let pendingStairAttach=null, stairPanelRail=false, stairPanelEditing=null;
  function $(id){return document.getElementById(id)}
  function langPt(){try{return (typeof getLang==='function'?getLang():(localStorage.getItem('deckBuilderLanguageV31')||localStorage.getItem('deckBuilderLanguageV30')||'en'))==='pt'}catch(e){return false}}
  function msg(pt,en){return langPt()?pt:en}
  function canvas(){return $('drawCanvas')}
  function logicalWidth(c){c=c||canvas();return Math.max(1,Number(c&&c.dataset&&c.dataset.logicalWidth)||Number(c&&c.width)||760)}
  function logicalHeight(c){c=c||canvas();return Math.max(1,Number(c&&c.dataset&&c.dataset.logicalHeight)||Number(c&&c.height)||560)}
  function syncCanvasToDisplay(){
    const c=canvas(); if(!c)return;
    const r=c.getBoundingClientRect();
    const zoom=Math.max(.01,Number(c.dataset.renderZoom)||1);
    const w=Math.max(320,Math.round((r.width||0)/zoom)), h=Math.max(420,Math.round((r.height||0)/zoom));
    if(!w||!h)return;
    /* The logical drawing size is independent from the HiDPI backing bitmap. */
    if(!c.dataset.logicalWidth)c.dataset.logicalWidth=String(w);
    if(!c.dataset.logicalHeight)c.dataset.logicalHeight=String(h);
  }
  function scale(){const v=Number(($('drawScale')&&$('drawScale').value)||PX_PER_FT_DEFAULT);return v>0?v:PX_PER_FT_DEFAULT}
  /* P84.27.08: this helper was called in five places but never defined, so beams and independent lines failed with a script error */
  function five(p){return p?{x:Number(p.x),y:Number(p.y)}:p}
  function feet(a,b){return Math.hypot(b.x-a.x,b.y-a.y)/scale()}
  function parseLen(v){
    if(typeof window.parseMeasure==='function'){const n=window.parseMeasure(v); if(isFinite(n)&&n>0)return n;}
    let s=String(v??'').trim().toLowerCase().replace(',', '.');
    let ft=0, m=s.match(/(-?\d+(?:\.\d+)?)\s*(?:ft|feet|'|pé|pés)/); if(m)ft+=parseFloat(m[1]);
    let inch=s.match(/(-?\d+(?:\.\d+)?)\s*(?:in|inch|inches|")/); if(inch)ft+=parseFloat(inch[1])/12;
    if(ft>0)return ft;
    let n=parseFloat(s.replace(/[^0-9.\-]/g,'')); return isFinite(n)?n:NaN;
  }
  function snap(a,p){const mode=($('drawSnap')&&$('drawSnap').value)||'1'; let dx=p.x-a.x,dy=p.y-a.y; if(mode==='0') return p; const len=Math.hypot(dx,dy); if(!len)return p; if(mode==='1'){return Math.abs(dx)>=Math.abs(dy)?{x:p.x,y:a.y}:{x:a.x,y:p.y}} const step=Math.PI/12, ang=Math.round(Math.atan2(dy,dx)/step)*step; return {x:a.x+Math.cos(ang)*len,y:a.y+Math.sin(ang)*len}}
  function point(ev,doSnap=true){const c=canvas(); const r=c.getBoundingClientRect(); const e=(ev.touches&&ev.touches[0])||(ev.changedTouches&&ev.changedTouches[0])||ev; const lw=logicalWidth(c),lh=logicalHeight(c); let x=(e.clientX-r.left)*lw/(r.width||1), y=(e.clientY-r.top)*lh/(r.height||1); x=Math.max(0,Math.min(lw,x)); y=Math.max(0,Math.min(lh,y)); if(doSnap && (($('drawSnap')&&$('drawSnap').value)||'1')==='1'){x=Math.round(x/24)*24;y=Math.round(y/24)*24} return {x,y}}
  function distSeg(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy||1;let t=((p.x-a.x)*dx+(p.y-a.y)*dy)/l2;t=Math.max(0,Math.min(1,t));return Math.hypot(p.x-(a.x+t*dx),p.y-(a.y+t*dy))}
  /* P84.27.22: stair with a landing. stairType: straight | left | right | both | front.
     landUp = risers from the deck down to the landing, landLen = landing length in feet. */
  function tr3(en,pt,es){let l='en';try{l=(window.__dbproLangChoice&&window.__dbproLangChoice())||localStorage.getItem('dbproLangChoice')||(langPt()?'pt':'en')}catch(_){}return l==='pt'?pt:l==='es'?es:en}
  /* P84.27.22: inches typed as 129 3/4, 129.75 or 10' 9 3/4" */
  function parseIn(v){
    let t=String(v==null?'':v).trim().replace(',','.').replace(/[″"]|pol\.?|in\.?/gi,'').trim();if(!t)return NaN;
    let ft=0;const fm=t.match(/^(\d+(?:\.\d+)?)\s*['′]\s*(.*)$/);if(fm){ft=parseFloat(fm[1])*12;t=fm[2].trim();if(!t)return ft}
    let m=t.match(/^(\d+(?:\.\d+)?)\s+(\d+)\s*\/\s*(\d+)$/);if(m&&Number(m[3]))return ft+parseFloat(m[1])+Number(m[2])/Number(m[3]);
    m=t.match(/^(\d+)\s*\/\s*(\d+)$/);if(m&&Number(m[2]))return ft+Number(m[1])/Number(m[2]);
    const n=parseFloat(t);return isFinite(n)?ft+n:NaN;
  }
  function fracIn(v){const n=Math.round((Number(v)||0)*16);let w=Math.floor(n/16),r=n-w*16,d=16;while(r&&r%2===0){r/=2;d/=2}return r?((w?w+' ':'')+r+'/'+d):String(w)}
  function inchTxt(v){try{if(typeof formatImperialInches==='function')return formatImperialInches(v)}catch(_){}return (Math.round(v*100)/100)+' in'}
  function stairLanding(it){
    const t=it&&it.stairType; if(!t||t==='straight')return null;
    const R=Math.max(2,Math.round(Number(it.risers)||stairSteps(it)+1)); if(R<4)return null;
    const up=Math.min(R-2,Math.max(2,Math.round(Number(it.landUp)||Math.round(R/2))));
    const w=Math.max(.5,Number(it.width)||4), rise=Number(it.rise)||7.5;
    const len=Math.max(t==='front'?2:w,Number(it.landLen)||Math.max(3,w));
    return {type:t,R:R,up:up,low:R-up,len:len,rise:rise,landIn:(R-up)*rise};
  }
  window.dbproStairLanding=stairLanding;
  function stairGeometry(it){
    const L=stairLanding(it);
    const steps=stairSteps(it), width=Math.max(scale(),(Number(it.width)||4)*scale()), treadPx=Math.max(8,(Number(it.tread)||10.5/12)*scale()), run=L?(L.up-1)*treadPx:Math.max(54,steps*treadPx);
    let ax=it.x,ay=it.y, ux=1,uy=0, nx=0,ny=1;
    const edge=Number.isInteger(it.attachedEdge)?state.items[it.attachedEdge]:null;
    if(edge&&edge.type==='side'&&it.attachPoint){
      const v=unitVec(edge.a,edge.b); ux=v.ux;uy=v.uy;
      /* v339: Preserve the exact normal chosen by the snap engine. The old
         renderer recalculated direction from the overall deck centroid on
         every frame, which reversed stairs attached to a concave notch and
         pushed them back inside the deck. */
      if(it.attachNormal && isFinite(it.attachNormal.nx) && isFinite(it.attachNormal.ny)){
        const nl=Math.hypot(it.attachNormal.nx,it.attachNormal.ny)||1;
        nx=it.attachNormal.nx/nl; ny=it.attachNormal.ny/nl;
      }else{
        /* P84.22.73-v3: When attachNormal is missing (legacy stairs), use
           winding-based detection. Falls back to centroid only if the polygon
           cannot be built. */
        const wn=outwardNormalByWinding(edge);
        if(wn){nx=wn.nx;ny=wn.ny;}else{
          nx=v.nx;ny=v.ny;
          const cent=deckCentroid(), ap2=it.attachPoint;
          if((cent.x-ap2.x)*nx+(cent.y-ap2.y)*ny>0){nx=-nx;ny=-ny}
        }
      }
      ax=it.attachPoint.x;ay=it.attachPoint.y;
      it.x=ax+nx*run/2;it.y=ay+ny*run/2;
      it.rotation=Math.atan2(-nx,ny)*180/Math.PI;
    }else{
      const a=(Number(it.rotation)||0)*Math.PI/180;
      ux=Math.cos(a);uy=Math.sin(a);nx=-Math.sin(a);ny=Math.cos(a);
      ax=it.x-nx*run/2;ay=it.y-ny*run/2;
    }
    const p0={x:ax-ux*width/2,y:ay-uy*width/2},p1={x:ax+ux*width/2,y:ay+uy*width/2};
    const p2={x:p1.x+nx*run,y:p1.y+ny*run},p3={x:p0.x+nx*run,y:p0.y+ny*run};
    const g={steps,width,run,ux,uy,nx,ny,attach:{x:ax,y:ay},center:{x:ax+nx*run/2,y:ay+ny*run/2},corners:[p0,p1,p2,p3]};
    if(L){
      /* lx,ly = left hand of a person walking down the stair */
      const lx=ny,ly=-nx,h=width/2,ld=L.len*scale(),lowRun=(L.low-1)*treadPx;
      const P=(d,a)=>({x:ax+nx*d+lx*a,y:ay+ny*d+ly*a});
      const box=(d0,d1,a0,a1)=>({d0:Math.min(d0,d1),d1:Math.max(d0,d1),a0:Math.min(a0,a1),a1:Math.max(a0,a1),poly:[P(d0,a0),P(d0,a1),P(d1,a1),P(d1,a0)]});
      const parts=[];
      const up=box(0,run,-h,h);up.kind='flight';up.treads=L.up-1;up.from=P(0,0);up.to=P(run,0);up.along='d';parts.push(up);
      const land=box(run,run+ld,-h,h);land.kind='landing';land.center=P(run+ld/2,0);parts.push(land);
      const mid=run+ld/2;
      const side=(sg)=>{const b=box(mid-h,mid+h,sg*h,sg*(h+lowRun));b.kind='flight';b.treads=L.low-1;b.from=P(mid,sg*h);b.to=P(mid,sg*(h+lowRun));b.along='a';b.sg=sg;parts.push(b)};
      /* P84.27.40: left/right as seen from the yard, looking at the deck (before it was as seen walking down, so 'right' went to the left) */if(L.type==='left'||L.type==='both')side(-1);
      if(L.type==='right'||L.type==='both')side(1);
      if(L.type==='front'){const b=box(run+ld,run+ld+lowRun,-h,h);b.kind='flight';b.treads=L.low-1;b.from=P(run+ld,0);b.to=P(run+ld+lowRun,0);b.along='d';parts.push(b)}
      g.landing=L;g.parts=parts;g.lx=lx;g.ly=ly;g.P=P;
      g.far=L.type==='front'?run+ld+lowRun:run+ld;
    }
    return g;
  }
  function pointInStair(p,g,pad=18){if(g.parts){const qx=p.x-g.attach.x,qy=p.y-g.attach.y,d=qx*g.nx+qy*g.ny,a=qx*g.lx+qy*g.ly;return g.parts.some(b=>d>=b.d0-pad&&d<=b.d1+pad&&a>=b.a0-pad&&a<=b.a1+pad)}const dx=p.x-g.center.x,dy=p.y-g.center.y;const across=dx*g.ux+dy*g.uy,out=dx*g.nx+dy*g.ny;return Math.abs(across)<=g.width/2+pad&&Math.abs(out)<=g.run/2+pad}
  function hit(p){for(let i=state.items.length-1;i>=0;i--){const it=state.items[i]; if(it.type==='footing'){const r=Math.max(18,Number(it.dia||16)/12*scale()/2); if(Math.hypot(p.x-it.x,p.y-it.y)<=r+18)return {i,part:'footing'}; continue} if(it.type==='stair'){if(pointInStair(p,stairGeometry(it)))return {i,part:'stair'};continue} if(it.type!=='side')continue; if(Math.hypot(p.x-it.a.x,p.y-it.a.y)<28)return {i,part:'a'}; if(Math.hypot(p.x-it.b.x,p.y-it.b.y)<28)return {i,part:'b'}; if(distSeg(p,it.a,it.b)<20)return {i,part:'line'}} return null}
  function selected(){const it=state.items[state.selected]; return it&&it.type==='side'?it:null}
  function selectedStair(){const it=state.items[state.selected]; return it&&it.type==='stair'?it:null}
  function selectedBeam(){const it=state.items[state.selected]; return it&&it.type==='side'&&it.beam?it:null}
  function stairSteps(it){return Math.max(1,Math.round(Number(it&&it.steps)||4))}
  function otherEnd(it,part){return part==='a'?it.b:it.a}
  function clampPoint(p){const c=canvas(),lw=logicalWidth(c),lh=logicalHeight(c); return {x:Math.max(0,Math.min(lw,p.x)),y:Math.max(0,Math.min(lh,p.y))}}
  function nearestEnd(it,p){return Math.hypot(p.x-it.a.x,p.y-it.a.y)<=Math.hypot(p.x-it.b.x,p.y-it.b.y)?'a':'b'}
  function addConnectedSide(i,part,dir){const it=state.items[i]; if(!it||it.type!=='side')return false; part=(part==='a'||part==='b')?part:'b'; const base=part==='a'?it.a:it.b; const other=otherEnd(it,part); let vx=base.x-other.x, vy=base.y-other.y; let l=Math.hypot(vx,vy)||1; let px=-vy/l, py=vx/l; let d=(dir&&dir<0?-1:1)*5*scale(); let b=clampPoint({x:base.x+px*d,y:base.y+py*d}); /* IMPORTANT: a uses the exact same point object as the existing endpoint. This makes the corner structurally connected, not just visually close. */ const newSide={type:'side',a:base,b:b,fascia:true,rail:false,connectedFrom:{i,part}}; state.redo=[];state.items.push(newSide); state.selected=state.items.length-1; state.activeEndpoint='b'; state.connect=false; state.connectFrom=null; state.preview=null; render(); return true;}
  function setActiveEndpoint(part){if(part==='a'||part==='b')state.activeEndpoint=part;}
  function connectBase(it,part){const base=(part==='a'?it.a:it.b), other=otherEnd(it,part); let vx=base.x-other.x, vy=base.y-other.y; let len=Math.hypot(vx,vy)||1; return {base:{...base}, ux:vx/len, uy:vy/len, px:-vy/len, py:vx/len};}
  function perpPointFrom(it,part,p,defaultLenFt){const g=connectBase(it,part); let d=(p?((p.x-g.base.x)*g.px+(p.y-g.base.y)*g.py):0); if(!p || Math.abs(d)<8) d=(defaultLenFt||5)*scale(); return clampPoint({x:g.base.x+g.px*d,y:g.base.y+g.py*d});}
  function perpDefaultFrom(it,part){return perpPointFrom(it,part,null,5)}
  function status(t){const el=$('drawStatus'); if(el)el.textContent=t}
  function stairPlacementHint(){
    return document.getElementById('dbproStairPlacementGuideFinal');
  }
  function positionStairPlacementHint(){
    /* Position is owned by the single contextual guide component. */
  }
  function showStairPlacementHint(){
    if(window.DBPRO_STAIR_GUIDE&&typeof window.DBPRO_STAIR_GUIDE.show==='function'){
      window.DBPRO_STAIR_GUIDE.show();
    }
  }
  function hideStairPlacementHint(){
    if(window.DBPRO_STAIR_GUIDE&&typeof window.DBPRO_STAIR_GUIDE.hide==='function'){
      window.DBPRO_STAIR_GUIDE.hide();
    }
  }
  function fmtInches(ft){
    /* P84.27.04: dimensions to the nearest 1/16 in (12'-7 3/16"), the way they are read on a tape */
    const neg=ft<0; let six=Math.round(Math.abs(ft)*12*16); let f=Math.floor(six/192); six-=f*192; let inch=Math.floor(six/16), fr=six%16, frac='';
    if(fr){const g=(a,b)=>b?g(b,a%b):a,d=g(fr,16);frac=' '+(fr/d)+'/'+(16/d)}
    return (neg?'-':'')+String(f)+"'-"+String(inch)+frac+'"';
  }
  function unitVec(a,b){const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;return{ux:dx/l,uy:dy/l,nx:-dy/l,ny:dx/l,len:l}}
  function deckCentroid(){const sides=state.items.filter(q=>q&&q.type==='side'&&!q.beam&&!q.dimension&&!q.joist);let x=0,y=0,n=0;sides.forEach(q=>{x+=q.a.x+q.b.x;y+=q.a.y+q.b.y;n+=2});const c=canvas();return n?{x:x/n,y:y/n}:{x:logicalWidth(c)/2,y:logicalHeight(c)/2}}
  /* P84.22.73-v3: Determine the outward normal of a deck edge using the
     polygon's winding order. This is a purely geometric method that cannot
     fail for any properly closed polygon, regardless of shape complexity.
     For a CCW polygon (positive signed area), the outward normal of edge
     A→B is the RIGHT perpendicular (+dy, -dx). For CW (negative), it is
     the LEFT perpendicular (-dy, +dx). No ray-casting, no probes, no
     centroid — just math. */
  function outwardNormalByWinding(edge){
    const poly=deckPolygon();
    if(poly.length<4)return null;
    /* Compute signed area: positive = CCW, negative = CW. */
    let area=0;
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length];
      area+=(a.x*b.y-b.x*a.y);
    }
    /* area > 0 means CCW in standard math coords. But canvas Y is flipped
       (down = positive), so area > 0 actually means CW on screen, and the
       outward normal is the LEFT perpendicular of each edge direction. */
    const ccwScreen=(area<0); /* true if polygon is CCW in screen coords */
    /* Find the polygon edge that matches this deck edge (within tolerance). */
    const tol=Math.max(4,scale()*0.2);
    const ex=edge.b.x-edge.a.x,ey=edge.b.y-edge.a.y;
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length];
      /* Check both orientations: polygon edge a→b may match deck edge in
         either direction. */
      const fwd=(Math.hypot(a.x-edge.a.x,a.y-edge.a.y)<tol && Math.hypot(b.x-edge.b.x,b.y-edge.b.y)<tol);
      const rev=(Math.hypot(a.x-edge.b.x,a.y-edge.b.y)<tol && Math.hypot(b.x-edge.a.x,b.y-edge.a.y)<tol);
      if(!fwd&&!rev)continue;
      /* Use the polygon edge direction (not the deck edge) for consistency. */
      const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;
      /* Outward normal depends on winding:
         CCW screen (area < 0): outward = LEFT normal = (-dy/l, dx/l)
         CW screen (area > 0): outward = RIGHT normal = (dy/l, -dx/l) */
      if(ccwScreen){
        return {nx:-dy/l,ny:dx/l};
      }else{
        return {nx:dy/l,ny:-dx/l};
      }
    }
    return null; /* Edge not found in polygon — fall through to other methods. */
  }
  function fitStairToEdge(edge,p,it){
    const dx=edge.b.x-edge.a.x,dy=edge.b.y-edge.a.y,l2=dx*dx+dy*dy||1,lenPx=Math.sqrt(l2),lenFt=lenPx/scale();
    /* v384: Repositioning a stair must never resize it. Width, number of steps,
       tread and total run remain exactly as configured by the user. The deck
       edge is only an attachment guide. When an edge is shorter than the stair,
       the stair stays centered on that edge and keeps its original width. */
    const widthFt=Math.max(0.25,Number(it&&it.width)||4);
    let t=((p.x-edge.a.x)*dx+(p.y-edge.a.y)*dy)/l2;
    if(widthFt>=lenFt-0.01) t=.5;
    else {
      const half=Math.min(.5,(widthFt*scale()/2)/Math.max(1,lenPx));
      t=Math.max(half,Math.min(1-half,t));
    }
    return{t,ap:{x:edge.a.x+t*dx,y:edge.a.y+t*dy},widthFt};
  }
  /* v334: Build a polygon from the perimeter sides and determine the true
     exterior side of every edge. This fixes concave/U-shaped decks: an inner
     4 ft recess is now treated as a valid stair opening instead of using the
     overall deck centroid, which can point the stair to the wrong side. */
  function deckPolygon(){
    const sides=state.items.filter(q=>q&&q.type==='side'&&!q.beam&&!q.dimension&&!q.joist);
    if(sides.length<3)return [];
    const pts=[]; const used=new Set();
    let current=sides[0], cursor={...current.a}; pts.push({...cursor}); used.add(current);
    cursor={...current.b}; pts.push({...cursor});
    for(let guard=0;guard<sides.length+3;guard++){
      let next=null, rev=false;
      for(const e of sides){if(used.has(e))continue;
        if(Math.hypot(e.a.x-cursor.x,e.a.y-cursor.y)<2){next=e;rev=false;break}
        if(Math.hypot(e.b.x-cursor.x,e.b.y-cursor.y)<2){next=e;rev=true;break}
      }
      if(!next)break; used.add(next); cursor=rev?{...next.a}:{...next.b}; pts.push({...cursor});
      if(Math.hypot(cursor.x-pts[0].x,cursor.y-pts[0].y)<2)break;
    }
    return pts.length>=4?pts:[];
  }
  function pointInDeck(pt){
    const sides=state.items.filter(q=>q&&q.type==='side'&&!q.beam&&!q.dimension&&!q.joist);
    if(sides.length<3)return null;
    let crossings=0;
    for(const e of sides){
      const a=e.a,b=e.b;
      if(!a||!b)continue;
      if((a.y>pt.y)===(b.y>pt.y))continue;
      const x=a.x+(pt.y-a.y)*(b.x-a.x)/((b.y-a.y)||1e-9);
      if(x>pt.x)crossings++;
    }
    return (crossings%2)===1;
  }
  /* v338: Detect the mouth of a concave notch from topology, not from the
     polygon centroid. At a true notch-mouth edge, the two neighboring sides
     leave its endpoints in the same perpendicular direction. That direction
     is the empty opening where the stair must extend. */
  function notchOpeningNormal(edge){
    const sides=state.items.filter(q=>q&&q.type==='side'&&!q.beam&&!q.dimension&&!q.joist&&q!==edge);
    const v=unitVec(edge.a,edge.b), tol=Math.max(5,scale()*.28);
    function neighborAt(pt){
      let best=null;
      for(const q of sides){
        let other=null;
        if(Math.hypot(q.a.x-pt.x,q.a.y-pt.y)<=tol)other=q.b;
        else if(Math.hypot(q.b.x-pt.x,q.b.y-pt.y)<=tol)other=q.a;
        if(!other)continue;
        const dx=other.x-pt.x,dy=other.y-pt.y,l=Math.hypot(dx,dy)||1;
        const along=Math.abs((dx/l)*v.ux+(dy/l)*v.uy);
        const perp=(dx/l)*v.nx+(dy/l)*v.ny;
        /* Prefer a genuinely perpendicular connected side. */
        if(along>.35||Math.abs(perp)<.65)continue;
        const cand={nx:v.nx*Math.sign(perp),ny:v.ny*Math.sign(perp),len:l};
        if(!best||cand.len>best.len)best=cand;
      }
      return best;
    }
    const a=neighborAt(edge.a),b=neighborAt(edge.b);
    if(!a||!b)return null;
    if(a.nx*b.nx+a.ny*b.ny<.85)return null;
    return {nx:(a.nx+b.nx)/2,ny:(a.ny+b.ny)/2,depthPx:Math.min(a.len,b.len)};
  }
  function exteriorNormal(edge,ap,p){
    const v=unitVec(edge.a,edge.b);
    const notch=notchOpeningNormal(edge);
    if(notch)return {nx:notch.nx,ny:notch.ny};
    /* v336: Determine the true outside of the polygon FIRST. This is critical
       for a concave 4 ft opening: the stair must enter the empty notch, not the
       deck surface. Multiple probes make the result stable on mobile and near
       corners. */
    const probes=[Math.max(10,scale()*.35),Math.max(20,scale()*.75),Math.max(34,scale()*1.25)];
    let plusInside=0,minusInside=0,plusOutside=0,minusOutside=0;
    probes.forEach(function(d){
      const pi=pointInDeck({x:ap.x+v.nx*d,y:ap.y+v.ny*d});
      const mi=pointInDeck({x:ap.x-v.nx*d,y:ap.y-v.ny*d});
      if(pi===true)plusInside++; else if(pi===false)plusOutside++;
      if(mi===true)minusInside++; else if(mi===false)minusOutside++;
    });
    if(plusOutside>minusOutside && minusInside>=plusInside)return {nx:v.nx,ny:v.ny};
    if(minusOutside>plusOutside && plusInside>=minusInside)return {nx:-v.nx,ny:-v.ny};
    if(plusInside>minusInside)return {nx:-v.nx,ny:-v.ny};
    if(minusInside>plusInside)return {nx:v.nx,ny:v.ny};
    /* Fallback: follow the side from which the user is dragging. */
    const side=(p.x-ap.x)*v.nx+(p.y-ap.y)*v.ny;
    if(Math.abs(side)>2)return side>=0?{nx:v.nx,ny:v.ny}:{nx:-v.nx,ny:-v.ny};
    /* Last fallback for incomplete/open outlines. */
    const cent=deckCentroid();
    const dPlus=Math.hypot(ap.x+v.nx*20-cent.x,ap.y+v.ny*20-cent.y);
    const dMinus=Math.hypot(ap.x-v.nx*20-cent.x,ap.y-v.ny*20-cent.y);
    return dPlus>dMinus?{nx:v.nx,ny:v.ny}:{nx:-v.nx,ny:-v.ny};
  }
  /* v383: Validate the entire stair footprint before saving the snap.
     A single probe near the edge can be ambiguous at corners and recesses.
     We now compare several points across the full stair rectangle and always
     choose the side with less overlap inside the deck perimeter. */
  function stairInsideScore(edge,ap,nx,ny,widthFt,run){
    const v=unitVec(edge.a,edge.b), half=Math.max(4,widthFt*scale()/2), across=[-.72,0,.72], depths=[.16,.42,.72,.94];
    let inside=0,known=0;
    for(const a of across)for(const d of depths){
      const q={x:ap.x+v.ux*half*a+nx*run*d,y:ap.y+v.uy*half*a+ny*run*d};
      const hit=pointInDeck(q);
      if(hit!==null){known++;if(hit===true)inside++;}
    }
    return {inside,known};
  }
  function validatedExteriorNormal(edge,ap,p,widthFt,run){
    const base=exteriorNormal(edge,ap,p);
    const a=stairInsideScore(edge,ap,base.nx,base.ny,widthFt,run);
    const b=stairInsideScore(edge,ap,-base.nx,-base.ny,widthFt,run);
    if(a.known&&b.known){
      if(b.inside<a.inside)return {nx:-base.nx,ny:-base.ny};
      if(a.inside<b.inside)return base;
    }
    return base;
  }
  function nearestStairAttachment(p,it){
    const sides=state.items.map((q,i)=>({q,i})).filter(o=>o.q&&o.q.type==='side'&&!o.q.beam&&!o.q.dimension&&!o.q.joist);
    if(!sides.length)return null;
    let best=null;
    for(const o of sides){
      const e=o.q,fit=fitStairToEdge(e,p,it),d=Math.hypot(p.x-fit.ap.x,p.y-fit.ap.y);
      /* P41: Compare the structural stair width with the usable deck-edge
         length only. A 4 ft stair is valid in any opening 4 ft or wider; labels,
         arrows and the stair selection box must never affect this test. */
      const edgeFt=feet(e.a,e.b), stairFt=Math.max(.25,Number(it&&it.width)||4);
      const fitToleranceFt=Math.max(0.08,2/12); // 2 in field/snap tolerance
      const canFit=edgeFt+fitToleranceFt>=stairFt;
      const exact=Math.abs(edgeFt-stairFt)<=fitToleranceFt;
      const notch=notchOpeningNormal(e);
      /* Adaptive opening rule: any concave/notch mouth is a valid stair target,
         regardless of whether it is 3 ft, 3 ft 6 in, 4 ft, 5 ft, etc. The stair
         adopts the actual opening width and the notch receives priority over
         nearby outside edges. */
      const adaptiveNotch=!!notch && edgeFt>=1.5 && edgeFt<=10;
      /* v384: notch detection may select the best edge, but it cannot alter the
         stair width. The configured stair dimensions are immutable while moving. */
      const targetWidthFt=fit.widthFt;
      const normal=exteriorNormal(e,fit.ap,p);
      const outward=(p.x-fit.ap.x)*normal.nx+(p.y-fit.ap.y)*normal.ny;
      /* v355: A concave opening is useful, but it must not steal the stair
         from a closer edge. The old 320 px bonus made a 2 ft notch win even
         when the user was dragging directly over a nearby 3 ft edge. Keep only
         a small, very local preference so the edge under the finger wins. */
      const localSnap=Math.max(34,scale()*1.65);
      const notchPriority=(adaptiveNotch&&d<=localSnap)?Math.min(26,localSnap*.38):0;
      /* P41: Prefer the edge under the finger when the stair physically fits.
         The previous long-range exact-width bonus could keep a 4 ft stair locked
         to another 4 ft edge even while it was dragged over a wider valid gap. */
      const fitReach=Math.max(42,scale()*2.25);
      const fitPriority=(canFit&&d<=fitReach)?(adaptiveNotch?95:55):0;
      const exactPriority=(exact&&d<=fitReach)?22:0;
      const tooNarrowPenalty=canFit?0:Math.max(260,scale()*12+(stairFt-edgeFt)*scale()*6);
      const score=d-fitPriority-exactPriority-notchPriority+tooNarrowPenalty-(outward>0?Math.min(12,outward*.10):0);
      if(!best||score<best.score)best={edge:e,edgeIndex:o.i,t:fit.t,ap:fit.ap,widthFt:targetWidthFt,d,score};
    }
    if(!best)return null;
    const steps=stairSteps(it),treadIn=Math.max(1,Number(it.tread||10.5/12)*12),run=Math.max(54,steps*(treadIn/12)*scale());
    const out=validatedExteriorNormal(best.edge,best.ap,p,best.widthFt,run);let nx=out.nx,ny=out.ny;
    /* P84.22.73-v3: prefer winding-based outward normal. */
    const wn=outwardNormalByWinding(best.edge);if(wn){nx=wn.nx;ny=wn.ny;}
    return{edgeIndex:best.edgeIndex,attachPoint:best.ap,width:best.widthFt,x:best.ap.x+nx*run/2,y:best.ap.y+ny*run/2,rotation:Math.atan2(-nx,ny)*180/Math.PI,nx,ny};
  }
  function attachStairAtPoint(it,p){
    const a=nearestStairAttachment(p,it);if(!a)return false;
    it.width=a.width;it.x=a.x;it.y=a.y;it.rotation=a.rotation;
    it.attachedEdge=a.edgeIndex;
    it.attachPoint={x:a.attachPoint.x,y:a.attachPoint.y};
    it.attachNormal={nx:a.nx,ny:a.ny};
    return true
  }
  function tick(ctx,x,y,nx,ny,sz){ctx.beginPath();ctx.moveTo(x-nx*sz,y-ny*sz);ctx.lineTo(x+nx*sz,y+ny*sz);ctx.stroke()}
  function drawDim(ctx,a,b,off,label,sel){const v=unitVec(a,b),ox=v.nx*off,oy=v.ny*off,c=canvas(),W=logicalWidth(c),H=logicalHeight(c),pad=18;let A={x:a.x+ox,y:a.y+oy},B={x:b.x+ox,y:b.y+oy};const horizontal=Math.abs(b.x-a.x)>=Math.abs(b.y-a.y);if(horizontal){const yy=Math.max(pad,Math.min(H-pad,(A.y+B.y)/2));A.y=B.y=yy;A.x=Math.max(pad,Math.min(W-pad,A.x));B.x=Math.max(pad,Math.min(W-pad,B.x));}else{const xx=Math.max(pad,Math.min(W-pad,(A.x+B.x)/2));A.x=B.x=xx;A.y=Math.max(pad,Math.min(H-pad,A.y));B.y=Math.max(pad,Math.min(H-pad,B.y));}ctx.save();ctx.strokeStyle='#1d4ed8';ctx.fillStyle='#1d4ed8';ctx.lineWidth=sel?2.4:1.8;ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(B.x,B.y);ctx.stroke();ctx.beginPath();ctx.moveTo(Math.max(pad,Math.min(W-pad,a.x)),Math.max(pad,Math.min(H-pad,a.y)));ctx.lineTo(A.x,A.y);ctx.moveTo(Math.max(pad,Math.min(W-pad,b.x)),Math.max(pad,Math.min(H-pad,b.y)));ctx.lineTo(B.x,B.y);ctx.stroke();tick(ctx,A.x,A.y,v.nx,v.ny,8);tick(ctx,B.x,B.y,v.nx,v.ny,8);const txt=label||fmtInches(feet(a,b));ctx.font='800 14px Arial, Helvetica, sans-serif';const tw=ctx.measureText(txt).width+12;let mx=(A.x+B.x)/2,my=(A.y+B.y)/2;mx=Math.max(pad+tw/2,Math.min(W-pad-tw/2,mx));my=Math.max(pad+11,Math.min(H-pad-11,my));ctx.fillStyle='#ffffff';ctx.fillRect(mx-tw/2,my-11,tw,20);ctx.fillStyle='#1d4ed8';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,mx,my);ctx.restore();}
  function beamLabel(it){const t=(it.beamType||'flush')==='drop'?'Drop':'Flush';const pl=Math.max(1,Number(it.plies)||3);return (pl>1?pl+'×':'')+(it.size||'2x8')+' '+t}
  function beamNumber(it){const beams=state.items.filter(q=>q&&q.type==='side'&&q.beam);let ix=beams.indexOf(it);if(ix<0&&it&&it.a&&it.b){const my=(it.a.y+it.b.y)/2,mx=(it.a.x+it.b.x)/2;ix=beams.findIndex(q=>q.a&&q.b&&Math.abs((q.a.y+q.b.y)/2-my)<3&&mx>=Math.min(q.a.x,q.b.x)-3&&mx<=Math.max(q.a.x,q.b.x)+3)}const n=Math.max(0,ix)+1;return 'B'+n}
  function beamProjection(beam,p){const v=unitVec(beam.a,beam.b); return ((p.x-beam.a.x)*v.ux+(p.y-beam.a.y)*v.uy)/scale()}
  function rebuildBeamDimensions(beam){
    if(!beam||!beam.a||!beam.b)return;
    const dimOff=-58, totalOff=-88, lenFt=feet(beam.a,beam.b);
    state.items=state.items.filter(q=>!(q && q.type==='dim' && q.auto && q.beamRef===beam));
    const pts=state.items.filter(q=>q&&q.type==='footing'&&q.auto&&q.beamRef===beam)
      .map(q=>({it:q,d:Math.max(0,Math.min(lenFt,beamProjection(beam,q)))}))
      .sort((a,b)=>a.d-b.d);
    if(pts.length){
      let prevPoint=beam.a, prevD=0;
      pts.forEach(p=>{
        state.redo=[];state.items.push({type:'dim',a:{x:prevPoint.x,y:prevPoint.y},b:{x:p.it.x,y:p.it.y},label:fmtInches(Math.max(0,p.d-prevD)),offset:dimOff,auto:true,beamRef:beam});
        prevPoint=p.it; prevD=p.d;
      });
      state.redo=[];state.items.push({type:'dim',a:{x:prevPoint.x,y:prevPoint.y},b:{x:beam.b.x,y:beam.b.y},label:fmtInches(Math.max(0,lenFt-prevD)),offset:dimOff,auto:true,beamRef:beam});
    }
    state.redo=[];state.items.push({type:'dim',a:{x:beam.a.x,y:beam.a.y},b:{x:beam.b.x,y:beam.b.y},label:fmtInches(lenFt),offset:totalOff,auto:true,beamRef:beam});
  }
  function addBeamAutoDetails(it){
    if(!it||it.type!=='side'||!it.beam||it.autoDetailed)return; it.autoDetailed=true; it.size=it.size||'2x8'; it.plies=it.plies||3;
    const v=unitVec(it.a,it.b), lenFt=feet(it.a,it.b), end=2.5, maxGap=6.667; let gaps=Math.max(1,Math.ceil(Math.max(0,lenFt-2*end)/maxGap));
    let postCount=gaps+1, usable=Math.max(0,lenFt-2*end), spacing=postCount>1?usable/(postCount-1):0;
    const below=34;
    for(let k=0;k<postCount;k++){const d=(end+(spacing*k))*scale(); const x=it.a.x+v.ux*d+v.nx*below, y=it.a.y+v.uy*d+v.ny*below; state.redo=[];state.items.push({type:'footing',x,y,dia:16,depth:36,post:'6x6',label:'#'+(state.items.filter(q=>q.type==='footing').length+1),auto:true,beamRef:it});}
    rebuildBeamDimensions(it);
  }
  function render(){const c=canvas(); if(!c)return; const ctx=c.getContext('2d'); /* P84.27.30: clear the whole canvas whatever the zoom, so nothing old stays painted */ ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,c.width,c.height);ctx.restore(); ctx.textBaseline='middle'; ctx.lineCap='square'; ctx.lineJoin='miter';
    ctx.save();ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.strokeStyle='#e5e7eb';ctx.lineWidth=1; const g=24; for(let x=0;x<c.width;x+=g){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,c.height);ctx.stroke()} for(let y=0;y<c.height;y+=g){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(c.width,y);ctx.stroke()} ctx.restore();
    function paintFooting(it,i){const footingSelected=(i===state.selected);const sel=i===state.selected;ctx.save();if(footingSelected){ctx.beginPath();ctx.arc(it.x,it.y,Math.max(22,Number(it.dia||16)/12*scale()/2)+8,0,Math.PI*2);ctx.strokeStyle='rgba(18,137,255,.9)';ctx.lineWidth=4;ctx.setLineDash([7,5]);ctx.stroke();ctx.setLineDash([]);}
      const marker=sel?7:5;ctx.beginPath();ctx.arc(it.x,it.y,marker,0,Math.PI*2);ctx.fillStyle=sel?'#f97316':'#dc2626';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke();
      if(sel){
        /* RC1.2 P29: diameter/depth callouts belong to the selected footing.
           Unselected footings remain clean red reference points. */
        const r=Math.max(18,Number(it.dia||16)/12*scale()/2);
        ctx.setLineDash([4,4]);ctx.lineWidth=1.2;ctx.strokeStyle='#94a3b8';ctx.beginPath();ctx.arc(it.x,it.y,r,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
        /* v281: engineering labels use dedicated staggered rows. This keeps
           footing number, diameter and depth from colliding with each other,
           the beam label or nearby dimensions on narrow mobile screens. */
        let row=0, nx=0, ny=1;
        if(it.beamRef&&it.beamRef.a&&it.beamRef.b){
          const bv=unitVec(it.beamRef.a,it.beamRef.b); nx=bv.nx; ny=bv.ny;
          const peers=state.items.filter(q=>q&&q.type==='footing'&&q.beamRef===it.beamRef)
            .sort((a,b)=>beamProjection(it.beamRef,a)-beamProjection(it.beamRef,b));
          row=Math.max(0,peers.indexOf(it))%2;
        }
        const topX=it.x-nx*(r+13+row*12), topY=it.y-ny*(r+13+row*12);
        const botX=it.x+nx*(r+15+row*14), botY=it.y+ny*(r+15+row*14);
        ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.font='800 9px Arial';ctx.fillStyle='#475569';
        const top=(it.label||'#')+' · Ø'+(it.dia||16)+'"';
        const bot=(Number(it.depth)||36).toFixed(0)+'" '+msg('prof.','deep');
        [ [top,topX,topY], [bot,botX,botY] ].forEach(([txt,x,y])=>{
          const tw=ctx.measureText(txt).width+8;ctx.fillStyle='rgba(255,255,255,.95)';ctx.fillRect(x-tw/2,y-7,tw,14);ctx.fillStyle='#475569';ctx.fillText(txt,x,y);
        });
      }
      if(sel){ctx.beginPath();ctx.arc(it.x,it.y,marker+6,0,Math.PI*2);ctx.strokeStyle='#f97316';ctx.lineWidth=2;ctx.stroke()}ctx.restore()}
    function paintLine(it,i,preview){const sel=i>=0&&i===state.selected; if(it.type==='dim'||it.dimension){
      /* RC1.2 P29: automatic beam dimensions are contextual. They are shown
         only while their own beam is selected and the Measurements tool is on.
         Manual dimensions keep their normal behavior. */
      const selectedItem=state.items[state.selected];
      if(it.auto&&it.beamRef){
        if(window.DBPRO_SHOW_MEASUREMENTS===false||selectedItem!==it.beamRef)return;
      }else if(window.DBPRO_SHOW_MEASUREMENTS===false&&!sel)return;
      /* RC1.2 P35: all automatic dimensions linked to one beam must use
         the SAME side. The side is chosen from the beam itself, not from each
         individual dimension: cast rays from the beam midpoint along both
         normals, find the closest deck boundary, then place every related
         dimension beyond that boundary. This keeps a lower beam's complete
         dimension set below the deck, for example, instead of splitting it. */
      let dimOffset=Number(it.offset||0);
      if(it.auto&&it.beamRef){
        const perimeter=state.items.filter(q=>q&&q.type==='side'&&!q.beam&&!q.dimension&&!q.joist);
        const beam=it.beamRef,bv=unitVec(beam.a,beam.b);
        const bx=(beam.a.x+beam.b.x)/2,by=(beam.a.y+beam.b.y)/2;
        /* RC1.2 P36: reserve fixed, non-overlapping dimension lanes outside
           the closest deck edge. Segment/footing dimensions use the inner lane;
           the full beam length uses the outer lane. */
        const beamLenPx=Math.hypot(beam.b.x-beam.a.x,beam.b.y-beam.a.y);
        const dimLenPx=Math.hypot(it.b.x-it.a.x,it.b.y-it.a.y);
        const isTotalDim=Math.abs(dimLenPx-beamLenPx)<2;
        const lane=isTotalDim?112:72;
        function rayHitDistance(dx,dy){
          let best=Infinity;
          for(const edge of perimeter){
            if(!edge.a||!edge.b)continue;
            const sx=edge.b.x-edge.a.x,sy=edge.b.y-edge.a.y;
            const den=dx*sy-dy*sx;
            if(Math.abs(den)<1e-7)continue;
            const qx=edge.a.x-bx,qy=edge.a.y-by;
            const t=(qx*sy-qy*sx)/den;
            const u=(qx*dy-qy*dx)/den;
            if(t>=-0.5&&u>=-1e-6&&u<=1+1e-6&&t<best)best=Math.max(0,t);
          }
          return best;
        }
        const pos=rayHitDistance(bv.nx,bv.ny),neg=rayHitDistance(-bv.nx,-bv.ny);
        let sign;
        if(isFinite(pos)||isFinite(neg)) sign=(!isFinite(neg)||pos<=neg)?1:-1;
        else{
          const cent=deckCentroid();
          sign=((bx-cent.x)*bv.nx+(by-cent.y)*bv.ny)>=0?1:-1;
        }
        const boundaryDist=sign>0?pos:neg;
        const targetX=bx+bv.nx*sign*((isFinite(boundaryDist)?boundaryDist:0)+lane);
        const targetY=by+bv.ny*sign*((isFinite(boundaryDist)?boundaryDist:0)+lane);
        const iv=unitVec(it.a,it.b),mx=(it.a.x+it.b.x)/2,my=(it.a.y+it.b.y)/2;
        dimOffset=(targetX-mx)*iv.nx+(targetY-my)*iv.ny;
      }
      drawDim(ctx,it.a,it.b,dimOffset,it.label,sel);return} const v=unitVec(it.a,it.b);ctx.save(); if(it.beam){
      /* v278: clean technical centerline. Details stay in the editor or Engineering mode. */
      const beamInk=sel?'#f97316':'#334155';
      ctx.lineCap='round';ctx.strokeStyle=beamInk;ctx.lineWidth=sel?3:1.8;
      ctx.beginPath();ctx.moveTo(it.a.x,it.a.y);ctx.lineTo(it.b.x,it.b.y);ctx.stroke();
      ctx.fillStyle=beamInk;[it.a,it.b].forEach(pt=>{ctx.beginPath();ctx.arc(pt.x,pt.y,sel?4.5:3,0,Math.PI*2);ctx.fill()});
      const txt=beamNumber(it),mx=(it.a.x+it.b.x)/2,my=(it.a.y+it.b.y)/2;
      const ang=Math.atan2(it.b.y-it.a.y,it.b.x-it.a.x);ctx.save();ctx.translate(mx-v.nx*18,my-v.ny*18);ctx.rotate(ang);
      ctx.font='800 11px Arial, Helvetica, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const tw=ctx.measureText(txt).width;
      ctx.fillStyle='rgba(255,255,255,.94)';ctx.fillRect(-tw/2-5,-8,tw+10,16);ctx.fillStyle=beamInk;ctx.fillText(txt,0,0);ctx.restore();
      /* RC1.2 P36: when automatic beam dimensions are visible, do not repeat
         the beam length in orange on top of the structure. The outside total
         dimension already provides that value in its own lane. */
      const hasAutoDims=state.items.some(q=>q&&q.type==='dim'&&q.auto&&q.beamRef===it);
      if(sel&&window.DBPRO_SHOW_MEASUREMENTS!==false&&!hasAutoDims){const mt=fmtInches(feet(it.a,it.b));ctx.save();ctx.translate(mx+v.nx*18,my+v.ny*18);ctx.rotate(ang);ctx.font='800 12px Arial';ctx.textAlign='center';ctx.textBaseline='middle';const mw=ctx.measureText(mt).width;ctx.fillStyle='rgba(255,255,255,.95)';ctx.fillRect(-mw/2-5,-8,mw+10,16);ctx.fillStyle=sel?'#f97316':'#334155';ctx.fillText(mt,0,0);ctx.restore();}
    } else {const chosenColor=(it.lineColor||window.DBPRO_DRAW_LINE_COLOR||'#111827');const chosenWidth=Number(it.lineWidth||window.DBPRO_DRAW_LINE_WIDTH||2.3);ctx.strokeStyle=preview?'#2563eb':(state.mode==='stairEdge'?'#f97316':chosenColor);ctx.lineWidth=state.mode==='stairEdge'?5:(sel?Math.max(chosenWidth+1.5,chosenWidth):chosenWidth);ctx.beginPath();ctx.moveTo(it.a.x,it.a.y);ctx.lineTo(it.b.x,it.b.y);ctx.stroke();/* v815: perimeter labels stay hidden in the finished plan. Only the selected or preview segment shows its own measurement, inside the deck, while overall dimensions remain outside. *//* P84.27.09: with Measurements on, every deck side shows its length, not only the selected one */if(sel||preview||(window.DBPRO_SHOW_MEASUREMENTS!==false&&it.type==='side'&&!it.joist&&!it.beam&&!it.dimension)){const txt=fmtInches(feet(it.a,it.b));ctx.font='bold 13px Arial';const mx=(it.a.x+it.b.x)/2,my=(it.a.y+it.b.y)/2;const cent=deckCentroid();let nx=v.nx,ny=v.ny;const toward=(cent.x-mx)*nx+(cent.y-my)*ny;if(sel){if(toward<0){nx=-nx;ny=-ny}}else if(toward>0){nx=-nx;ny=-ny}const gap=sel?20:25;const tx=mx+nx*gap,ty=my+ny*gap;const tw=ctx.measureText(txt).width;ctx.fillStyle='rgba(255,255,255,.97)';ctx.fillRect(tx-tw/2-5,ty-10,tw+10,19);ctx.fillStyle=preview?'#2563eb':chosenColor;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,tx,ty)} if(sel&&state.mode==='edit'){[it.a,it.b].forEach(pt=>{ctx.beginPath();ctx.arc(pt.x,pt.y,it.beam?5.5:11,0,Math.PI*2);ctx.fillStyle=it.beam?'#f97316':'#2563eb';ctx.fill();ctx.lineWidth=it.beam?2:3;ctx.strokeStyle='#fff';ctx.stroke()})}ctx.restore()} }
    function paintStair(it,i){
      const sel=i===state.selected,g=stairGeometry(it),C=g.corners;
      /* v332: stairs now use the exact same blueprint line standard as the
         deck perimeter. No tinted fill or heavier unselected outline. */
      /* v333: stair geometry uses a clean construction-blue stroke that is
         visibly lighter and thinner than the deck perimeter, matching the
         approved mobile mockup while preserving precise hit targets. */
      const ink=sel?'#0b84e6':'#1677c8';
      const structuralWidth=sel?2.2:1.55;
      ctx.save();
      ctx.strokeStyle=ink;
      ctx.lineWidth=structuralWidth;
      ctx.lineCap='square';
      ctx.lineJoin='miter';
      if(g.parts){
        g.parts.forEach(b=>{
          const q=b.poly;
          if(b.kind==='landing'){ctx.save();ctx.fillStyle='rgba(22,119,200,.07)';ctx.beginPath();ctx.moveTo(q[0].x,q[0].y);for(let j=1;j<4;j++)ctx.lineTo(q[j].x,q[j].y);ctx.closePath();ctx.fill();ctx.restore()}
          ctx.beginPath();ctx.moveTo(q[0].x,q[0].y);for(let j=1;j<4;j++)ctx.lineTo(q[j].x,q[j].y);ctx.closePath();ctx.stroke();
          if(b.kind!=='flight')return;
          /* tread lines */
          for(let k=1;k<b.treads;k++){
            const t=k/b.treads;let s0,s1;
            if(b.along==='d'){const d=b.d0+(b.d1-b.d0)*t;s0=g.P(d,b.a0);s1=g.P(d,b.a1)}
            else{const a=b.sg>0?b.a0+(b.a1-b.a0)*t:b.a1-(b.a1-b.a0)*t;s0=g.P(b.d0,a);s1=g.P(b.d1,a)}
            ctx.beginPath();ctx.moveTo(s0.x,s0.y);ctx.lineTo(s1.x,s1.y);ctx.stroke();
          }
          /* arrow pointing down the flight */
          const vx=b.to.x-b.from.x,vy=b.to.y-b.from.y,vl=Math.hypot(vx,vy)||1,ex=vx/vl,ey=vy/vl;
          if(vl>26){const a0={x:b.from.x+ex*6,y:b.from.y+ey*6},a1={x:b.to.x-ex*6,y:b.to.y-ey*6},hs=6;
            ctx.save();ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(a0.x,a0.y);ctx.lineTo(a1.x,a1.y);ctx.moveTo(a1.x-ex*hs-ey*hs*.6,a1.y-ey*hs+ex*hs*.6);ctx.lineTo(a1.x,a1.y);ctx.lineTo(a1.x-ex*hs+ey*hs*.6,a1.y-ey*hs-ex*hs*.6);ctx.stroke();ctx.restore()}
        });
        const lp=g.parts[1],lt=tr3('Landing','Patamar','Descanso');
        ctx.save();ctx.font='800 10px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
        if(ctx.measureText(lt).width<Math.min(g.width,g.landing.len*scale())-6){ctx.lineWidth=3;ctx.strokeStyle='rgba(255,255,255,.95)';ctx.fillStyle=ink;ctx.strokeText(lt,lp.center.x,lp.center.y);ctx.fillText(lt,lp.center.x,lp.center.y)}
        ctx.restore();
      }else{
      ctx.beginPath();ctx.moveTo(C[0].x,C[0].y);for(let j=1;j<C.length;j++)ctx.lineTo(C[j].x,C[j].y);ctx.closePath();ctx.stroke();
      for(let k=1;k<g.steps;k++){
        const d=g.run*k/g.steps;
        ctx.beginPath();ctx.moveTo(C[0].x+g.nx*d,C[0].y+g.ny*d);ctx.lineTo(C[1].x+g.nx*d,C[1].y+g.ny*d);ctx.stroke();
      }
      }
      /* P84.22.73-v3: stair direction is determined by polygon winding. */
      ctx.restore();
      if(sel){
        const widthIn=Math.round((Number(it.width)||4)*12*100)/100;
        const riseIn=Math.round((Number(it.rise)||7.5)*100)/100;
        const treadIn=Math.round((Number(it.tread)||10.5/12)*12*100)/100;
        const totalRunIn=Math.round(g.steps*treadIn*100)/100;
        const GL=g.landing;
        const label1=GL?tr3(GL.up+' steps to the landing · '+GL.low+' to the ground',GL.up+' degraus até o patamar · '+GL.low+' até o chão',GL.up+' escalones al descanso · '+GL.low+' al suelo'):tr3(g.steps+' steps · '+inchTxt(widthIn)+' wide · '+inchTxt(riseIn)+' rise',g.steps+' degraus · '+inchTxt(widthIn)+' de largura · '+inchTxt(riseIn)+' de altura',g.steps+' escalones · '+inchTxt(widthIn)+' de ancho · '+inchTxt(riseIn)+' de altura');
        const label2=GL?tr3('Landing '+inchTxt(GL.landIn)+' above the ground · each step '+inchTxt(GL.rise),'Patamar a '+inchTxt(GL.landIn)+' do chão · cada degrau '+inchTxt(GL.rise),'Descanso a '+inchTxt(GL.landIn)+' del suelo · cada escalón '+inchTxt(GL.rise)):tr3('Run '+inchTxt(totalRunIn)+' · Tread '+inchTxt(treadIn),'Comprimento '+inchTxt(totalRunIn)+' · Piso '+inchTxt(treadIn),'Largo '+inchTxt(totalRunIn)+' · Huella '+inchTxt(treadIn));
        const lblD=(GL?g.far:g.run)+20;
        const lx=g.attach.x+g.nx*lblD,ly=g.attach.y+g.ny*lblD;
        ctx.save();ctx.font='800 11px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle='rgba(255,255,255,.98)';ctx.fillStyle=ink;
        ctx.strokeText(label1,lx,ly);ctx.fillText(label1,lx,ly);
        ctx.font='750 10px Arial';ctx.strokeText(label2,lx,ly+15);ctx.fillText(label2,lx,ly+15);ctx.restore();
      }
    }
    /* RC1.2 P28: trim every joist against the exact deck perimeter before
       painting. This works for L-, U- and irregular closed decks and prevents
       joists from crossing an open notch or extending beyond any deck edge. */
    function joistInsideSegments(it){
      const sides=state.items.filter(q=>q&&q.type==='side'&&!q.beam&&!q.dimension&&!q.joist);
      if(sides.length<3||!it||!it.a||!it.b)return [{a:it.a,b:it.b}];
      const ax=it.a.x,ay=it.a.y,bx=it.b.x,by=it.b.y,rx=bx-ax,ry=by-ay;
      const cross=(x1,y1,x2,y2)=>x1*y2-y1*x2;
      const ts=[0,1];
      for(const edge of sides){
        if(!edge.a||!edge.b)continue;
        const cx=edge.a.x,cy=edge.a.y,sx=edge.b.x-cx,sy=edge.b.y-cy;
        const den=cross(rx,ry,sx,sy);
        if(Math.abs(den)<1e-8)continue;
        const qx=cx-ax,qy=cy-ay;
        const t=cross(qx,qy,sx,sy)/den,u=cross(qx,qy,rx,ry)/den;
        if(t>-1e-7&&t<1+1e-7&&u>-1e-7&&u<1+1e-7)ts.push(Math.max(0,Math.min(1,t)));
      }
      ts.sort((a,b)=>a-b);
      const uniq=[];
      ts.forEach(t=>{if(!uniq.length||Math.abs(t-uniq[uniq.length-1])>1e-5)uniq.push(t)});
      const pieces=[];
      for(let n=0;n<uniq.length-1;n++){
        const t0=uniq[n],t1=uniq[n+1];
        if(t1-t0<1e-6)continue;
        const tm=(t0+t1)/2,mid={x:ax+rx*tm,y:ay+ry*tm};
        if(pointInDeck(mid)===true)pieces.push({a:{x:ax+rx*t0,y:ay+ry*t0},b:{x:ax+rx*t1,y:ay+ry*t1}});
      }
      return pieces;
    }
    function paintClippedJoist(it,i){
      const pieces=joistInsideSegments(it);
      /* P31: individual joists never print their length. The group annotation
         below explains the span and spacing once, avoiding repeated numbers. */
      pieces.forEach(seg=>paintLine(Object.assign({},it,{a:seg.a,b:seg.b,label:''}),-999999,false));
      /* P32: joists stay visually clean. Selection is indicated by the properties panel, not blue endpoint circles. */
    }
    /* P84.22.73: Clip beams to the deck perimeter for L/U/T shapes.
       Uses the same intersection logic as joistInsideSegments. */
    function paintClippedBeam(it,i){
      const pieces=joistInsideSegments(it);
      if(pieces.length===0)pieces.push({a:it.a,b:it.b});
      pieces.forEach(seg=>paintLine(Object.assign({},it,{a:seg.a,b:seg.b}),i,false));
    }
    function paintJoistGroupLabels(){
      if(window.DBPRO_SHOW_MEASUREMENTS===false)return;
      const joists=state.items.filter(it=>it&&it.type==='side'&&it.joist&&it.a&&it.b);
      if(!joists.length)return;
      const groups=new Map();
      joists.forEach(it=>{
        const pieces=joistInsideSegments(it);
        pieces.forEach(seg=>{
          const px=Math.hypot(seg.b.x-seg.a.x,seg.b.y-seg.a.y);
          if(px<8)return;
          const ft=px/scale();
          const dir=Math.abs(seg.b.x-seg.a.x)>=Math.abs(seg.b.y-seg.a.y)?'h':'v';
          /* Group equal spans to the nearest inch. This naturally separates
             the long and short joist fields of L/U-shaped decks. */
          const inch=Math.max(1,Math.round(ft*12));
          const spacing=Number(it.spacingIn||16);
          const key=dir+'|'+inch+'|'+spacing;
          if(!groups.has(key))groups.set(key,{dir,inch,spacing,segments:[]});
          groups.get(key).segments.push(seg);
        });
      });
      ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 11px Arial, Helvetica, sans-serif';
      groups.forEach(g=>{
        if(!g.segments.length)return;
        const mids=g.segments.map(seg=>({x:(seg.a.x+seg.b.x)/2,y:(seg.a.y+seg.b.y)/2}));
        const x=mids.reduce((a,p)=>a+p.x,0)/mids.length;
        const y=mids.reduce((a,p)=>a+p.y,0)/mids.length;
        const span=fmtInches(g.inch/12);
        const txt=msg('Joists: ','Joists: ')+span+'  ·  '+g.spacing+'" O.C.';
        const tw=ctx.measureText(txt).width;
        const padX=8,h=20;
        ctx.fillStyle='rgba(255,255,255,.96)';ctx.strokeStyle='rgba(37,99,235,.28)';ctx.lineWidth=1;
        ctx.beginPath();
        if(ctx.roundRect)ctx.roundRect(x-tw/2-padX,y-h/2,tw+padX*2,h,7);else ctx.rect(x-tw/2-padX,y-h/2,tw+padX*2,h);
        ctx.fill();ctx.stroke();ctx.fillStyle='#1d4ed8';ctx.fillText(txt,x,y+.5);
      });
      ctx.restore();
    }
    state.items.forEach((it,i)=>{if(it.type==='side'&&it.joist)paintClippedJoist(it,i);else if(it.type==='side'&&it.beam)paintClippedBeam(it,i);else if(it.type==='side'||it.type==='dim'||it.dimension)paintLine(it,i,false);});
    /* P32: joist measurements are shown in the properties panel, never over the plan. */
    paintDeckPrep(ctx);
    state.items.forEach((it,i)=>{if(it.type==='footing')paintFooting(it,i);}); state.items.forEach((it,i)=>{if(it.type==='stair')paintStair(it,i);}); if(state.preview)paintLine(state.preview,-1,true);

    /* v812: automatic overall blueprint dimensions. These are presentation-only
       annotations calculated from the deck perimeter, so they never alter or add
       objects to the user's drawing and therefore remain safe for undo/redo. */
    const perimeter=state.items.filter(it=>it&&it.type==='side'&&!it.beam&&!it.dimension&&!it.joist);
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    perimeter.forEach(it=>[it.a,it.b].forEach(pt=>{if(!pt)return;minX=Math.min(minX,pt.x);minY=Math.min(minY,pt.y);maxX=Math.max(maxX,pt.x);maxY=Math.max(maxY,pt.y)}));
    const overallW=isFinite(minX)?Math.max(0,(maxX-minX)/scale()):0;
    const overallD=isFinite(minY)?Math.max(0,(maxY-minY)/scale()):0;
    if(false&&perimeter.length>1&&window.DBPRO_SHOW_MEASUREMENTS!==false&&overallW>0&&overallD>0){
      ctx.save();
      const cW=logicalWidth(canvas()),cH=logicalHeight(canvas());
      /* v815: reserve a stable outer dimension lane. Prefer top and left when there is room; otherwise use bottom and right. Larger offsets prevent collisions with selected-segment labels. */
      const lane=64;
      const hOff=(minY>lane+18)?-lane:lane;
      const vOff=(minX>lane+18)?lane:-lane;
      const hY=hOff<0?minY:maxY;
      const vX=vOff>0?minX:maxX;
      drawDim(ctx,{x:minX,y:hY},{x:maxX,y:hY},hOff,fmtInches(overallW),false);
      drawDim(ctx,{x:vX,y:minY},{x:vX,y:maxY},vOff,fmtInches(overallD),false);
      ctx.restore();
    }

    let total=0,fas=0,rail=0,stairs=0,stairUnits=0,beams=0,footings=0,dims=0; state.items.forEach(it=>{if(it.type==='stair'){stairUnits++; stairs+=stairSteps(it);return} if(it.type==='footing'){footings++;return} if(it.type==='dim'||it.dimension){dims++;return} if(it.beam)beams++; const l=feet(it.a,it.b); if(!it.beam){total+=l;if(it.fascia!==false)fas+=l;if(it.rail)rail+=l}});
    /* v864-2D-stability: never run polygon ordering/area logic from render().
       Rendering must stay a pure, bounded canvas operation even when endpoints
       meet. The rectangular preview value is safe and already available. */
    const area=(overallW&&overallD)?overallW*overallD:0;
    const sizeText=(overallW&&overallD)?fmtInches(overallW)+' × '+fmtInches(overallD):'—';
    const ids=[['drawTotalLf',total.toFixed(2)+' LF'+(typeof formatFeetInchesFraction==='function'?' · '+formatFeetInchesFraction(total*12):'')],['drawFasciaLf',fas.toFixed(2)+' LF'+(typeof formatFeetInchesFraction==='function'?' · '+formatFeetInchesFraction(fas*12):'')],['drawRailingLf',rail.toFixed(2)+' LF'+(typeof formatFeetInchesFraction==='function'?' · '+formatFeetInchesFraction(rail*12):'')],['drawStairCount',stairs+' steps'],['drawAreaSqft',area.toFixed(1)+' sq ft'],['drawOverallSize',sizeText],['drawStruct',beams+' beams • '+footings+' footings • '+dims+' dims']]; ids.forEach(([id,val])=>{const e=$(id);if(e)e.textContent=val}); updateSmartPanels(); updateBeamQuickPanel(); }

  function itemKind(it){if(!it)return 'none';if(it.type==='stair')return 'stair';if(it.type==='footing')return 'footing';if(it.type==='dim'||it.dimension)return 'dimension';if(it.type==='side'&&it.beam)return 'beam';if(it.type==='side'&&it.joist)return 'joist';if(it.type==='side')return 'side';return 'none'}
  function esc(v){return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
  function itemTitle(it,i){const k=itemKind(it);if(k==='side'){const n=state.items.filter((q,j)=>j<=i&&itemKind(q)==='side').length;return msg('Lado ','Side ')+n}if(k==='beam'){const n=state.items.filter((q,j)=>j<=i&&itemKind(q)==='beam').length;return msg('Viga ','Beam ')+n}if(k==='joist'){const n=state.items.filter((q,j)=>j<=i&&itemKind(q)==='joist').length;return msg('Joist ','Joist ')+n}if(k==='stair'){const n=state.items.filter((q,j)=>j<=i&&itemKind(q)==='stair').length;return msg('Escada ','Stair ')+n}if(k==='footing'){const n=state.items.filter((q,j)=>j<=i&&itemKind(q)==='footing').length;return msg('Sapata ','Footing ')+n}return msg('Medida','Dimension')}
  /* v869: do not place a floating editor over the drawing when a beam is
     selected. Selection and dragging stay unobstructed; beam properties remain
     available through the fixed lower properties panel or a quick double tap. */
  function updateBeamQuickPanel(){
    const stage=canvas()?.closest('.smart-canvas-stage')||canvas()?.parentElement;
    const box=stage&&stage.querySelector('#beamQuickPanel');
    if(box)box.remove();
  }
  function updateSmartPanels(){
    const panel=$('drawEditPanel'), list=$('drawSideList'), summary=$('drawPropertiesSummary'); if(!panel||!list)return;
    const it=state.items[state.selected], k=itemKind(it); if(summary)summary.textContent=msg('Propriedades','Properties');
    if(!it){panel.innerHTML='<div class="smart-empty-state">'+msg('Toque em um elemento do desenho para editar suas propriedades.','Tap an item in the drawing to edit its properties.')+'</div>'}
    else if(k==='joist'){
      const pieces=joistInsideSegments(it); const totalFt=pieces.reduce((sum,seg)=>sum+feet(seg.a,seg.b),0); const spacing=Number(it.spacingIn||16); const qty=state.items.filter(q=>q&&q.type==='side'&&q.joist).length;
      panel.innerHTML=`<div class="ctx-head"><b>${msg('Informações do joist','Joist information')}</b><span class="ctx-badge">${esc(fmtInches(totalFt||feet(it.a,it.b)))}</span></div><div class="ctx-field"><label>${msg('Comprimento','Length')}</label><div class="ctx-row"><input value="${esc(fmtInches(totalFt||feet(it.a,it.b)))}" disabled></div></div><div class="ctx-toggle-grid"><button class="secondary active" type="button" disabled>${spacing}" O.C.</button><button class="secondary" type="button" disabled>${qty} ${msg('joists no desenho','joists in drawing')}</button></div><div class="small">${msg('As medidas ficam neste painel para manter a planta limpa e fácil de ler.','Measurements stay in this panel to keep the plan clean and easy to read.')}</div><div class="ctx-actions"><button class="danger" type="button" onclick="drawDeleteSelected()">${msg('Excluir joist','Delete joist')}</button></div>`;
    }else if(k==='side'){
      const len=feet(it.a,it.b).toFixed(2); panel.innerHTML=`<div class="ctx-head"><b>${msg('Editar lado','Edit side')}</b><span class="ctx-badge">${esc(fmtInches(feet(it.a,it.b)))}</span></div><div class="ctx-field"><label>${msg('Comprimento','Length')}</label><div class="ctx-row"><input id="ctxSideLength" inputmode="decimal" value="${len}"><button class="secondary ctx-icon-btn" type="button" onclick="drawContextNudge(-0.083333)">−</button><button class="secondary ctx-icon-btn" type="button" onclick="drawContextNudge(0.083333)">＋</button></div><div class="small">${msg('Digite em pés ou use os botões para ajustar 1 polegada.','Enter feet or use the buttons to adjust 1 inch.')}</div></div><div class="ctx-toggle-grid"><button class="secondary ${it.fascia!==false?'active':''}" type="button" onclick="drawContextToggle('fascia')">${msg('Fascia','Fascia')}</button><button class="secondary ${it.rail?'active':''}" type="button" onclick="drawContextToggle('rail')">${msg('Guarda-corpo','Railing')}</button></div><div class="ctx-actions"><button class="secondary" type="button" onclick="drawStraightenSelected()">${msg('Endireitar','Straighten')}</button><button class="danger" type="button" onclick="drawDeleteSelected()">${msg('Excluir lado','Delete side')}</button></div>`;
      const inp=$('ctxSideLength');if(inp)inp.onchange=()=>window.drawSetSelectedLength(inp.value);
    }else if(k==='stair'){
      const steps=stairSteps(it),widthIn=Math.round((Number(it.width)||4)*12*100)/100,treadIn=Math.round((Number(it.tread)||10.5/12)*12*100)/100,riseIn=Math.round((Number(it.rise)||7.5)*100)/100,totalRunIn=Math.round(steps*treadIn*100)/100,totalRiseIn=Math.round((Number(it.deckHeight)||((Number(it.risers)||steps+1)*riseIn))*100)/100;
      panel.innerHTML=`<div class="ctx-head"><b>${msg('Informações da escada','Stair information')}</b><span class="ctx-badge">${steps} ${msg('degraus','steps')}</span></div><div class="ctx-toggle-grid"><button class="secondary active" type="button" disabled>${msg('Largura','Width')}: ${widthIn}"</button><button class="secondary active" type="button" disabled>${msg('Altura do espelho','Riser height')}: ${riseIn}"</button><button class="secondary" type="button" disabled>${msg('Pisada','Tread depth')}: ${treadIn}"</button><button class="secondary" type="button" disabled>${msg('Comprimento total','Total run')}: ${totalRunIn}"</button><button class="secondary" type="button" disabled>${msg('Altura total','Total rise')}: ${totalRiseIn}"</button><button class="secondary" type="button" disabled>${msg('Degraus','Steps')}: ${steps}</button></div><div class="ctx-actions"><button class="secondary" type="button" onclick="drawContextOpenEditor()">${msg('Editar escada','Edit Stair')}</button><button class="secondary" type="button" onclick="drawContextMoveStair()">${msg('Mover escada','Move stair')}</button><button class="danger" type="button" onclick="drawDeleteSelected()">${msg('Excluir escada','Delete stair')}</button></div>`;
    }else if(k==='beam'){
      panel.innerHTML=`<div class="ctx-head"><b>${msg('Editar viga','Edit beam')}</b><span class="ctx-badge">${esc(beamLabel(it))}</span></div><div class="ctx-field"><label>${msg('Configuração estrutural','Structural setup')}</label><div class="ctx-row"><input value="${esc(beamLabel(it))}" disabled><button class="secondary" style="grid-column:2/4" type="button" onclick="drawContextOpenEditor()">${msg('Editar','Edit')}</button></div></div><div class="ctx-toggle-grid"><button class="secondary" type="button" onclick="drawContextOpenEditor()">${msg('Tamanho e tipo','Size & type')}</button><button class="secondary" type="button" onclick="drawContextOpenEditor()">${msg('Peças e sapatas','Plies & footings')}</button></div><div class="ctx-actions"><button class="danger" type="button" onclick="drawDeleteSelected()">${msg('Excluir viga','Delete beam')}</button></div>`;
    }else if(k==='footing'){
      panel.innerHTML=`<div class="ctx-head"><b>${msg('Editar sapata','Edit footing')}</b><span class="ctx-badge">${esc((it.dia||16)+'\" Ø')}</span></div><div class="ctx-field"><label>${msg('Diâmetro (pol.)','Diameter (in)')}</label><div class="ctx-row"><input id="ctxFootDia" type="number" min="1" value="${Number(it.dia||16)}"><button class="secondary ctx-icon-btn" type="button" onclick="drawContextFootingAdjust('dia',-1)">−</button><button class="secondary ctx-icon-btn" type="button" onclick="drawContextFootingAdjust('dia',1)">＋</button></div></div><div class="ctx-field"><label>${msg('Profundidade (pol.)','Depth (in)')}</label><div class="ctx-row"><input id="ctxFootDepth" type="number" min="1" value="${Number(it.depth||36)}"><button class="secondary ctx-icon-btn" type="button" onclick="drawContextFootingAdjust('depth',-1)">−</button><button class="secondary ctx-icon-btn" type="button" onclick="drawContextFootingAdjust('depth',1)">＋</button></div></div><div class="ctx-actions"><button class="danger" type="button" onclick="drawDeleteSelected()">${msg('Excluir sapata','Delete footing')}</button></div>`;
      const d=$('ctxFootDia'),dp=$('ctxFootDepth');if(d)d.onchange=()=>{it.dia=Math.max(1,Number(d.value)||16);render()};if(dp)dp.onchange=()=>{it.depth=Math.max(1,Number(dp.value)||36);render()};
    }else{panel.innerHTML=`<div class="ctx-head"><b>${msg('Medida','Dimension')}</b></div><div class="ctx-actions"><button class="danger" type="button" onclick="drawDeleteSelected()">${msg('Excluir medida','Delete dimension')}</button></div>`}
    const visible=state.items.map((q,i)=>({q,i,k:itemKind(q)})).filter(o=>!(o.k==='dimension'&&o.q.auto));
    list.innerHTML=visible.length?visible.map(o=>{const active=o.i===state.selected;let meta='';if(o.k==='side')meta=fmtInches(feet(o.q.a,o.q.b));else if(o.k==='joist')meta=fmtInches(feet(o.q.a,o.q.b))+' · '+Number(o.q.spacingIn||16)+'\" O.C.';else if(o.k==='beam')meta=beamLabel(o.q);else if(o.k==='stair')meta=stairSteps(o.q)+' '+msg('degraus','steps');else if(o.k==='footing')meta=(o.q.dia||16)+'\" Ø · '+(o.q.depth||36)+'\" '+msg('prof.','deep');const icon={side:'📏',joist:'║',beam:'▬',stair:'🪜',footing:'●',dimension:'↔'}[o.k]||'•';return `<div class="smart-item-row ${active?'active':''}" onclick="__drawSelect(${o.i});setTimeout(()=>document.getElementById('drawPropertiesSummary')?.scrollIntoView({behavior:(window.__DBPRO_IOS_SCROLL_FIX?'auto':'smooth'),block:'nearest'}),40)"><span class="item-icon">${icon}</span><div><b>${esc(itemTitle(o.q,o.i))}</b><small>${esc(meta)}</small></div><span class="item-go">›</span></div>`}).join(''):'<div class="smart-empty-state">'+msg('Os elementos desenhados aparecerão aqui.','Drawing items will appear here.')+'</div>';
  }
  window.drawContextNudge=function(d){window.drawNudge(Number(d)||0)};
  window.drawContextToggle=function(flag){const it=state.items[state.selected];if(!it||itemKind(it)!=='side')return;if(flag==='fascia')it.fascia=it.fascia===false;else if(flag==='rail')it.rail=!it.rail;render()};
  window.drawContextOpenEditor=function(){const it=state.items[state.selected],k=itemKind(it);if(k==='stair')stairPanelOpenForEdit(it);else if(k==='beam')beamPanelOpen(it)};
  window.drawContextMoveStair=function(){const it=state.items[state.selected];if(itemKind(it)!=='stair')return;stairPanelHide();status(msg('Arraste a escada para outra posição ou borda.','Drag the stair to another position or edge.'));};
  window.drawContextFootingAdjust=function(prop,d){const it=state.items[state.selected];if(itemKind(it)!=='footing')return;it[prop]=Math.max(1,Number(it[prop]||0)+Number(d||0));render()};
  function begin(ev){const c=canvas(); if(!c)return; const path=ev.composedPath?ev.composedPath():[]; if(!(ev.target===c||path.includes(c)||ev.target.id==='drawTouchLayer'))return; stop(ev); state.down=true; state.moved=false; state.pointer=ev.pointerId??'touch'; const raw=point(ev,false), p=point(ev,true); if(state.movingStair){state.movingStair.x=p.x;state.movingStair.y=p.y;state.movingStair=null;state.down=false;render();status(msg('Escada movida.','Stairs moved.'));return} const h=hit(raw);
    /* v400: Edit mode is isolated from drawing. Tapping empty canvas only clears selection; it never starts a new line. */
    if(state.mode==='edit' && !h){state.selected=-1;state.down=false;state.start=null;state.drag=null;state.preview=null;render();status(msg('Modo Editar ativo. Toque em uma linha para selecioná-la.','Edit mode active. Tap a line to select it.'));return;}
    /* v291: Beam and Dimension tools must always start a new independent drag.
       Previously, touching an existing deck edge/endpoint was interpreted as
       editing or continuing that side, which created a vertical/angled line
       instead of the beam the user dragged. */
    /* v366: In Beam mode, an existing beam has priority over creating a new one.
       This lets the user select, move, resize and open the editor without the
       tool drawing another beam on top. Empty space still starts a new beam. */
    const hitItem=h && state.items[h.i] ? state.items[h.i] : null;
    const hitExistingBeam=!!(hitItem && hitItem.type==='side' && hitItem.beam);
    const hitExistingFooting=!!(hitItem && hitItem.type==='footing');
    const hitExistingStair=!!(hitItem && hitItem.type==='stair');
    /* v367: Existing footings and stairs also take priority over Beam creation.
       A user can keep the Beam tool active, touch a footing, and drag it directly
       without accidentally drawing a new beam over the plan. */
    if(state.mode==='dimension' || (state.mode==='beam' && !hitExistingBeam && !hitExistingFooting && !hitExistingStair)){
      state.selected=-1;
      state.start={...p};
      state.drag=null;
      state.connect=false;
      state.connectFrom=null;
      state.preview={
        type:state.mode==='dimension'?'dim':'side',
        a:{...p},
        b:{...p},
        fascia:false,
        rail:false,
        beam:state.mode==='beam',
        dimension:state.mode==='dimension'
      };
      render();
      return;
    }
    if(state.mode==='stairEdge'){
      state.down=false;
      /* P84.22.73: Find the nearest PERIMETER side (not joist/beam/dimension).
         Uses a generous radius because the infinite canvas can scale items. */
      let stairEdge=null, stairEdgeIdx=-1;
      let bestDist=Infinity;
      for(let si=0;si<state.items.length;si++){
        const q=state.items[si];
        if(!q||q.type!=='side'||q.beam||q.dimension||q.joist)continue;
        const d=distSeg(raw,q.a,q.b);
        if(d<bestDist){bestDist=d;stairEdge=q;stairEdgeIdx=si;}
      }
      if(stairEdge && bestDist<80){
        hideStairPlacementHint();
        const dx=stairEdge.b.x-stairEdge.a.x,dy=stairEdge.b.y-stairEdge.a.y,l2=dx*dx+dy*dy||1;
        let t=((raw.x-stairEdge.a.x)*dx+(raw.y-stairEdge.a.y)*dy)/l2; t=Math.max(0.08,Math.min(0.92,t));
        window.drawCreateStairDialog&&window.drawCreateStairDialog({edgeIndex:stairEdgeIdx,attachPoint:{x:stairEdge.a.x+t*dx,y:stairEdge.a.y+t*dy}});
      }else{
        status(msg('Toque diretamente em uma borda externa do deck para conectar a escada.','Tap directly on an outside deck edge to attach the stairs.'));
      }
      render(); return;
    } if(h && state.items[h.i] && state.items[h.i].type==='footing'){state.selected=h.i;state.moved=false;state.drag={i:h.i,part:'footing',from:p,ox:state.items[h.i].x||0,oy:state.items[h.i].y||0};render();status(msg('Arraste esta sapata diretamente até a posição desejada.','Drag this footing directly to the desired position.'));return;} if(h && state.items[h.i] && state.items[h.i].type==='stair'){const it=state.items[h.i];state.selected=h.i;state.drag={i:h.i,part:'stairAttach',from:raw,ox:it.x,oy:it.y,original:{x:it.x,y:it.y,rotation:it.rotation,attachedEdge:it.attachedEdge,attachPoint:it.attachPoint&&{...it.attachPoint}}};state.start=null;state.preview=null;render();status(msg('Arraste a escada para qualquer borda do deck. Toque rápido para editar.','Drag the stairs to any deck edge. Quick tap to edit.'));return;} if(state.mode==='footing'){state.redo=[];state.items.push({type:'footing',x:p.x,y:p.y,dia:16,depth:36,post:'6x6',label:'#'+(state.items.filter(q=>q.type==='footing').length+1)});state.selected=state.items.length-1;state.down=false;render();status(msg('Footing/Post criado. Toque e arraste para mover.','Footing/Post created. Tap and drag to move.'));return} if(state.mode==='stair'){state.redo=[];state.items.push({type:'stair',x:p.x,y:p.y,width:4,steps:4,tread:(10.5/12),rise:7.5,rotation:0});state.selected=state.items.length-1;state.mode='side';state.down=false;render();status(msg('Escada criada. Agora toque e arraste para mover; toque rápido para girar.','Stairs created. Now tap and drag to move; quick tap to rotate.'));return}    /* v398: the legacy continuation flag must never override Independent mode. */
    if(state.connect && window.DBPRO_CONNECT_LINES!==false && localStorage.getItem('dbpro_connect_lines')!=='0'){
      let i=state.selected, part=null, it=selected();
      if(h && state.items[h.i] && state.items[h.i].type==='side'){i=h.i; it=state.items[i]; part=(h.part==='a'||h.part==='b')?h.part:nearestEnd(it,raw); state.selected=i;}
      else if(it){part=nearestEnd(it,raw);}
      if(it && part){const base=part==='a'?it.a:it.b; state.start={...base}; state.connectFrom={i,part}; state.drag=null; state.preview={type:'side',a:{...base},b:perpDefaultFrom(it,part),fascia:true,rail:false}; render(); return}
    }
    if(h && state.items[h.i] && state.items[h.i].type==='stair'){state.selected=h.i; state.drag={i:h.i,part:'stair',from:raw,ox:state.items[h.i].x,oy:state.items[h.i].y}; render(); return}
    /* v279: A beam tap must open the beam editor reliably. Treat the whole beam,
       including its endpoint markers, as one selectable object. This prevents
       endpoint continuation logic and grid snapping from swallowing the tap. */
    if(h && state.items[h.i] && state.items[h.i].type==='side' && state.items[h.i].beam){
      const it=state.items[h.i];
      const beamPart=(h.part==='a'||h.part==='b')?h.part:'beam';
      state.selected=h.i;
      const oldVec=unitVec(it.a,it.b),oldLen=Math.hypot(it.b.x-it.a.x,it.b.y-it.a.y)||1;
      const beamDependents=state.items.filter(q=>q&&q.type==='footing'&&q.beamRef===it).map(q=>({
        it:q,
        t:Math.max(0,Math.min(1,((q.x-it.a.x)*oldVec.ux+(q.y-it.a.y)*oldVec.uy)/oldLen)),
        perp:(q.x-it.a.x)*oldVec.nx+(q.y-it.a.y)*oldVec.ny
      }));
      state.drag={i:h.i,part:beamPart,from:p,rawFrom:raw,oa:{...it.a},ob:{...it.b},beamDependents};
      state.start=null;state.preview=null;
      status(beamPart==='beam'
        ? msg('Viga selecionada. Arraste para mover. Use Editar abaixo ou dê dois toques para abrir as propriedades.','Beam selected. Drag to move. Use Edit below or double tap to open properties.')
        : msg('Arraste a ponta da viga para alterar o comprimento.','Drag the beam endpoint to change its length.'));
      render();return;
    }
    /* v353: separate Draw and Edit modes.
       In Side mode, dragging an endpoint ALWAYS creates a new connected side.
       The existing side remains unchanged. Existing geometry is only moved or
       resized in Edit mode. */
    if(state.mode==='side' && h && state.items[h.i] && state.items[h.i].type==='side' && !state.items[h.i].beam && !state.items[h.i].dimension){
      const source=state.items[h.i];
      const endpoint=(h.part==='a'||h.part==='b')?h.part:null;
      const connectLines=(window.DBPRO_CONNECT_LINES!==false && localStorage.getItem('dbpro_connect_lines')!=='0');
      /* v361: Independent mode truly starts a separate side anywhere, even when
         the touch begins over an existing side or endpoint. No point object is
         shared, so editing the new side can never pull the old geometry. */
      if(!connectLines){
        state.selected=-1;
        state.start={x:p.x,y:p.y};
        state.connectFrom=null;
        state.drag=null;
        state.preview={type:'side',a:{x:p.x,y:p.y},b:five(p),fascia:true,rail:false};
        status(msg('Linha independente: arraste para desenhar sem conectar às linhas existentes.','Independent line: drag to draw without connecting to existing lines.'));
        render();
        return;
      }
      state.selected=h.i;
      if(endpoint){
        const base=endpoint==='a'?source.a:source.b;
        state.start={x:base.x,y:base.y};
        state.connectFrom={i:h.i,part:endpoint,direct:true};
        state.drag=null;
        state.preview={type:'side',a:{x:base.x,y:base.y},b:{x:base.x,y:base.y},fascia:true,rail:false};
        status(msg('Arraste para criar um novo lado conectado a partir deste ponto.','Drag to create a new connected side from this point.'));
        render();
        return;
      }
      state.down=false;state.start=null;state.drag=null;state.preview=null;
      status(msg('Linha selecionada. Use Editar para mover, redimensionar ou reposicionar.','Line selected. Use Edit to move, resize, or reposition.'));
      render();
      return;
    }
    /* v399: Edit mode is isolated from drawing. Touching empty canvas only
       clears the selection; it must never begin a new side. This keeps line
       creation unchanged when the user turns Edit off and returns to Lado. */
    if(state.mode==='edit' && !h){
      state.selected=-1;
      state.start=null;
      state.drag=null;
      state.preview=null;
      state.connect=false;
      state.connectFrom=null;
      state.down=false;
      status(msg('Modo Editar ativo: toque ou arraste uma linha existente. Toque em Editar novamente para voltar a desenhar.','Edit mode active: tap or drag an existing line. Tap Edit again to return to drawing.'));
      render();
      return;
    }
    if(h){
      state.selected=h.i;
      const it=state.items[h.i];
      const endpoint=(h.part==='a'||h.part==='b')?h.part:null;
      setActiveEndpoint(endpoint||nearestEnd(it,raw));
      if(endpoint){
        /* v353: Edit mode can preserve or detach connected vertices. */
        const anchor=endpoint==='a'?it.a:it.b;
        const linked=[];
        if(window.DBPRO_CONNECT_LINES!==false){
          state.items.forEach((q,qi)=>{
            if(qi===h.i||!q||q.type!=='side'||q.beam||q.dimension)return;
            if(q.a&&Math.hypot(q.a.x-anchor.x,q.a.y-anchor.y)<2.5)linked.push({q,part:'a'});
            if(q.b&&Math.hypot(q.b.x-anchor.x,q.b.y-anchor.y)<2.5)linked.push({q,part:'b'});
          });
        }else{
          if(endpoint==='a') it.a={x:it.a.x,y:it.a.y};
          else it.b={x:it.b.x,y:it.b.y};
        }
        state.drag={i:h.i,part:endpoint,from:p,rawFrom:raw,oa:{...it.a},ob:{...it.b},linked};
        state.start=null;
        state.connectFrom=null;
        state.preview=null;
        status(msg('Arraste a ponta azul para alterar tamanho e posição.','Drag the blue endpoint to change size and position.'));
        render();
        return;
      }
      /* Moving a full line follows connected corners only while the switch is ON. */
      let linkedA=[],linkedB=[];
      if(window.DBPRO_CONNECT_LINES===false){
        it.a={x:it.a.x,y:it.a.y};
        it.b={x:it.b.x,y:it.b.y};
      }else{
        state.items.forEach((q,qi)=>{
          if(qi===h.i||!q||q.type!=='side'||q.beam||q.dimension)return;
          if(q.a&&Math.hypot(q.a.x-it.a.x,q.a.y-it.a.y)<2.5)linkedA.push({q,part:'a'});
          if(q.b&&Math.hypot(q.b.x-it.a.x,q.b.y-it.a.y)<2.5)linkedA.push({q,part:'b'});
          if(q.a&&Math.hypot(q.a.x-it.b.x,q.a.y-it.b.y)<2.5)linkedB.push({q,part:'a'});
          if(q.b&&Math.hypot(q.b.x-it.b.x,q.b.y-it.b.y)<2.5)linkedB.push({q,part:'b'});
        });
      }
      state.drag={i:h.i,part:h.part,from:p,oa:{...it.a},ob:{...it.b},linkedA,linkedB};
      state.start=null; state.preview=null; render(); return
    } state.selected=-1; state.start=p; state.drag=null; state.preview={type:'side',a:{...p},b:five(p),fascia:true,rail:false}; render()}
  function connectEndPoint(p){
    if(state.connectFrom){
      if(state.connectFrom.direct) return snap(state.start,p); // user is pulling from blue endpoint: follow horizontal/vertical/angle mode from that exact point
      const it=state.items[state.connectFrom.i]; if(it)return perpPointFrom(it,state.connectFrom.part,p,5)
    }
    return snap(state.start,p)
  }
  function move(ev){if(!state.down)return; stop(ev); const p=point(ev,true), rawMove=point(ev,false); if(state.start&&Math.hypot(p.x-state.start.x,p.y-state.start.y)>3)state.moved=true; if(state.drag){const it=state.items[state.drag.i]; if(!it)return; if(state.drag.part==='stairAttach'||state.drag.part==='stair'||state.drag.part==='footing'){
      const dx=p.x-state.drag.from.x, dy=p.y-state.drag.from.y;
      if(state.drag.part==='stairAttach'){
        const sdx=rawMove.x-state.drag.from.x, sdy=rawMove.y-state.drag.from.y;
        if(Math.hypot(sdx,sdy)>10)state.moved=true;
        if(state.moved)attachStairAtPoint(it,rawMove);
        render();return;
      }
      if(state.drag.part==='footing' && it.auto && it.beamRef && it.beamRef.a && it.beamRef.b){
        /* v365 — direct individual footing positioning.
           A footing follows the finger immediately, remains aligned with its beam,
           snaps to useful increments and cannot pass beyond either beam endpoint. */
        const beam=it.beamRef, bv=unitVec(beam.a,beam.b);
        const beamLen=Math.hypot(beam.b.x-beam.a.x,beam.b.y-beam.a.y)||1;
        const desiredX=state.drag.ox+dx, desiredY=state.drag.oy+dy;
        let along=(desiredX-beam.a.x)*bv.ux+(desiredY-beam.a.y)*bv.uy;
        const snapPx=Math.max(1,scale()/12*3); /* 3-inch positioning increments */
        along=Math.round(along/snapPx)*snapPx;
        along=Math.max(0,Math.min(beamLen,along));
        /* Keep the original perpendicular distance from the beam. */
        const originalPerp=(state.drag.ox-beam.a.x)*bv.nx+(state.drag.oy-beam.a.y)*bv.ny;
        it.x=beam.a.x+bv.ux*along+bv.nx*originalPerp;
        it.y=beam.a.y+bv.uy*along+bv.ny*originalPerp;
        it.manualPosition=true;
        state.moved=true;
        rebuildBeamDimensions(beam);
      }else{
        it.x=state.drag.ox+dx;it.y=state.drag.oy+dy;
        state.moved=true;
      }
      render();return
    } if(state.drag.part==='a'){
      it.a.x=p.x;it.a.y=p.y;
      (state.drag.linked||[]).forEach(o=>{o.q[o.part].x=p.x;o.q[o.part].y=p.y});
    } else if(state.drag.part==='b'){
      it.b.x=p.x;it.b.y=p.y;
      (state.drag.linked||[]).forEach(o=>{o.q[o.part].x=p.x;o.q[o.part].y=p.y});
    } else {
      const dx=p.x-state.drag.from.x,dy=p.y-state.drag.from.y;
      it.a.x=state.drag.oa.x+dx; it.a.y=state.drag.oa.y+dy;
      it.b.x=state.drag.ob.x+dx; it.b.y=state.drag.ob.y+dy;
      (state.drag.linkedA||[]).forEach(o=>{o.q[o.part].x=it.a.x;o.q[o.part].y=it.a.y});
      (state.drag.linkedB||[]).forEach(o=>{o.q[o.part].x=it.b.x;o.q[o.part].y=it.b.y});
    }
    if(it.beam && state.drag.beamDependents){
      const nv=unitVec(it.a,it.b),nlen=Math.hypot(it.b.x-it.a.x,it.b.y-it.a.y)||1;
      state.drag.beamDependents.forEach(dep=>{
        if(!dep.it)return;
        dep.it.x=it.a.x+nv.ux*(dep.t*nlen)+nv.nx*dep.perp;
        dep.it.y=it.a.y+nv.uy*(dep.t*nlen)+nv.ny*dep.perp;
      });
      state.moved=true;
    }
    render(); return} if(state.start){state.preview={type:'side',a:{...state.start},b:connectEndPoint(p),fascia:true,rail:false};render()}}
  function end(ev){if(!state.down)return; stop(ev); state.down=false; if(state.drag){if(state.drag.part==='stairAttach'){
      const it=state.items[state.drag.i], rawEnd=ev?point(ev,false):state.drag.from;
      const moved=state.moved||Math.hypot(rawEnd.x-state.drag.from.x,rawEnd.y-state.drag.from.y)>10;
      if(moved){attachStairAtPoint(it,rawEnd);status(msg('Escada reposicionada e encaixada na borda.','Stairs repositioned and snapped to the edge.'));}
      else if(it){
        /* A clean tap must always open the fixed editor. Use unsnapped coordinates
           above so grid rounding cannot turn a tap into a false drag. */
        stairPanelOpenForEdit(it);
        status(msg('Edite as medidas da escada no painel abaixo.','Edit the stair measurements in the panel below.'));
        setTimeout(function(){try{document.getElementById('stairConfigPanel')?.scrollIntoView({behavior:(window.__DBPRO_IOS_SCROLL_FIX?'auto':'smooth'),block:'nearest'});}catch(e){}},60);
      }
      state.drag=null;state.start=null;state.preview=null;render();return;
    }if(state.drag.part==='stair'){
      const it=state.items[state.drag.i], p=ev?point(ev,true):state.drag.from;
      const dx=p.x-state.drag.from.x, dy=p.y-state.drag.from.y;
      if(Math.hypot(dx,dy)>4) state.moved=true;
      if(it){it.x=state.drag.ox+dx;it.y=state.drag.oy+dy;}
      state.drag=null;state.start=null;state.preview=null;render();return;
    }const dragIndex=state.drag.i;const dit=state.items[dragIndex];const ep=ev?point(ev,false):(state.drag.rawFrom||state.drag.from);const tapBase=state.drag.rawFrom||state.drag.from;const tapDist=Math.hypot(ep.x-tapBase.x,ep.y-tapBase.y);const quickBeamTap=!!(dit&&dit.beam&&tapDist<12);if(dit&&dit.beam&&state.drag.beamDependents)rebuildBeamDimensions(dit);state.drag=null;state.start=null;state.preview=null;render();if(quickBeamTap){const now=Date.now();const same=state.lastBeamTapIndex===dragIndex&&(now-(state.lastBeamTapAt||0))<380;state.lastBeamTapIndex=dragIndex;state.lastBeamTapAt=now;if(same){state.lastBeamTapIndex=-1;state.lastBeamTapAt=0;beamPanelOpen(dit);status(msg('Edite a viga no painel.','Edit the beam in the panel.'));}else{status(msg('Viga selecionada. Arraste para mover ou use Editar abaixo.','Beam selected. Drag to move or use Edit below.'));}}return} if(!state.start){state.preview=null;render();return} let p=ev?point(ev,true):five(state.start);
    if(state.connectFrom){
      if(state.connectFrom.direct){p=(!state.moved||Math.hypot(p.x-state.start.x,p.y-state.start.y)<8)?five(state.start):connectEndPoint(p)}
      else {p=(!state.moved||Math.hypot(p.x-state.start.x,p.y-state.start.y)<8)?perpDefaultFrom(state.items[state.connectFrom.i],state.connectFrom.part):connectEndPoint(p)}
    } else {if(!state.moved||Math.hypot(p.x-state.start.x,p.y-state.start.y)<8)p=five(state.start); else p=snap(state.start,p)}
    /* v864-2D-stability: store detached number-only endpoints. Never retain a
       shared endpoint object or event-derived reference when the fourth side
       closes the outline. */
    const aPoint={x:Number(state.start.x)||0,y:Number(state.start.y)||0};
    const bPoint={x:Number(p.x)||0,y:Number(p.y)||0};
    const newItem={type:(state.mode==='dimension'?'dim':'side'),a:aPoint,b:bPoint,fascia:state.mode!=='dimension',rail:false,beam:state.mode==='beam',dimension:state.mode==='dimension',size:state.mode==='beam'?'2x8':undefined,plies:state.mode==='beam'?3:undefined,beamType:state.mode==='beam'?'flush':undefined,lineColor:state.mode==='side'?(window.DBPRO_DRAW_LINE_COLOR||'#111827'):undefined,lineWidth:state.mode==='side'?Number(window.DBPRO_DRAW_LINE_WIDTH||2.3):undefined}; state.redo=[];state.items.push(newItem); state.selected=state.items.length-1; if(newItem.beam)addBeamAutoDetails(newItem); state.activeEndpoint='b'; state.start=null;state.preview=null;state.connect=false;state.connectFrom=null;render()}
  /* v864-2D-stability: protect against nested render calls from legacy UI
     wrappers and MutationObserver-driven panels. A nested call is discarded;
     the active render always completes and releases the interface. */
  const __dbproRenderCore=render;
  render=function(){
    if(render.__dbproBusy)return;
    render.__dbproBusy=true;
    try{return __dbproRenderCore.apply(this,arguments)}
    catch(err){try{console.error('[DB Pro 2D render]',err)}catch(_){ } return undefined}
    finally{render.__dbproBusy=false}
  };

  function ensureLayer(){const c=canvas(); if(!c)return null; c.style.touchAction='none'; c.style.pointerEvents='auto'; const wrap=c.closest('.draw-wrap')||c.parentElement; if(wrap){wrap.style.position='relative';wrap.style.touchAction='none';wrap.style.pointerEvents='auto'} let layer=$('drawTouchLayer'); if(!layer&&wrap){layer=document.createElement('div'); layer.id='drawTouchLayer'; layer.style.cssText='position:absolute;inset:0;z-index:50;background:rgba(0,0,0,0);touch-action:none;pointer-events:auto;-webkit-user-select:none;user-select:none;'; wrap.appendChild(layer)} return layer||c}
  window.initDrawing=function(){const t=ensureLayer(); if(!t)return; syncCanvasToDisplay();
    const obsoleteDetailToggle=document.getElementById('drawDetailToggle');if(obsoleteDetailToggle)obsoleteDetailToggle.remove();
 if(!state.ready){state.ready=true; let lastHandled=0; const cancel=function(e){state.down=false;state.start=null;state.drag=null;state.preview=null;render()}; const hasPointer=!!window.PointerEvent; const downEvents=hasPointer?['pointerdown']:['touchstart','mousedown']; const moveEvents=hasPointer?['pointermove']:['touchmove','mousemove']; const upEvents=hasPointer?['pointerup']:['touchend','mouseup']; const cancelEvents=hasPointer?['pointercancel']:['touchcancel']; downEvents.forEach(x=>document.addEventListener(x,function(e){lastHandled=Date.now();begin(e)},{capture:true,passive:false})); moveEvents.forEach(x=>document.addEventListener(x,function(e){lastHandled=Date.now();move(e)},{capture:true,passive:false})); upEvents.forEach(x=>document.addEventListener(x,function(e){lastHandled=Date.now();end(e)},{capture:true,passive:false})); cancelEvents.forEach(x=>document.addEventListener(x,function(e){lastHandled=Date.now();cancel(e)},{capture:true,passive:false})); t.addEventListener('click',function(e){stop(e); if(Date.now()-lastHandled<450)return; if(!state.down){begin(e);end(e)}},{capture:true,passive:false});} render();};
  function beamPanelOpen(it){
    if(!it||!it.beam)return;
    const old=document.getElementById('beamConfigPanel');if(old)old.remove();
    const wrap=document.createElement('div');wrap.id='beamConfigPanel';
    wrap.innerHTML=`<div class="app-dialog-backdrop" style="position:fixed;inset:0;background:rgba(15,23,42,.48);z-index:99998"></div><div class="app-dialog-card" style="position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,470px);max-height:88vh;overflow:auto;background:#fff;color:#17212b;border-radius:24px;padding:22px;z-index:99999;box-shadow:0 24px 70px rgba(0,0,0,.28)"><div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px"><div><div style="font-size:13px;font-weight:900;letter-spacing:.12em;color:#a45c00">${msg('VIGA','BEAM')}</div><div style="font-size:26px;font-weight:950;margin-top:4px">${msg('Editar viga','Edit beam')}</div></div><button id="beamClose" type="button" style="border:0;border-radius:14px;width:48px;height:48px;background:#eef2f6;font-size:24px;font-weight:900">×</button></div><p style="color:#64748b;font-size:15px;line-height:1.45;margin:10px 0 18px">${msg('Ajuste a viga e mantenha o desenho limpo.','Adjust the beam while keeping the drawing clean.')}</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px"><label style="font-weight:900">${msg('Tamanho','Size')}<select id="beamSize" style="width:100%;margin-top:7px;padding:13px;border:1px solid #cbd5e1;border-radius:14px;font-size:17px;font-weight:800"><option value="2x8">2x8</option><option value="2x10">2x10</option><option value="2x12">2x12</option></select></label><label style="font-weight:900">${msg('Quantidade de peças','Number of plies')}<select id="beamPlies" style="width:100%;margin-top:7px;padding:13px;border:1px solid #cbd5e1;border-radius:14px;font-size:17px;font-weight:800"><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></label></div><label style="display:block;font-weight:900;margin-top:14px">${msg('Tipo de viga','Beam type')}<select id="beamType" style="width:100%;margin-top:7px;padding:13px;border:1px solid #cbd5e1;border-radius:14px;font-size:17px;font-weight:800"><option value="flush">Flush Beam</option><option value="drop">Drop Beam</option></select></label><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px"><label style="font-weight:900">${msg('Offset (ft)','Offset (ft)')}<input id="beamOffset" type="number" min="0" step="0.25" value="${Number(it.offsetFt||0)}" style="width:100%;box-sizing:border-box;margin-top:7px;padding:13px;border:1px solid #cbd5e1;border-radius:14px;font-size:17px;font-weight:800"></label><label style="font-weight:900">${msg('Sapatas automáticas','Auto footings')}<select id="beamAuto" style="width:100%;margin-top:7px;padding:13px;border:1px solid #cbd5e1;border-radius:14px;font-size:17px;font-weight:800"><option value="on">${msg('Ligado','On')}</option><option value="off">${msg('Desligado','Off')}</option></select></label></div><div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:14px;margin-top:16px"><span style="display:block;color:#64748b;font-size:13px;font-weight:900;text-transform:uppercase">${msg('Etiqueta no desenho','Drawing label')}</span><b id="beamPreview" style="display:block;font-size:18px;margin-top:4px"></b></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px"><button id="beamDelete" type="button" style="border:0;border-radius:14px;padding:14px;background:#fff0f0;color:#b42318;font-weight:900">${msg('Excluir viga','Delete beam')}</button><button id="beamSave" type="button" style="border:0;border-radius:14px;padding:14px;background:#0f8279;color:#fff;font-weight:900">${msg('Salvar alterações','Save changes')}</button></div></div>`;
    document.body.appendChild(wrap);
    const size=wrap.querySelector('#beamSize'),plies=wrap.querySelector('#beamPlies'),type=wrap.querySelector('#beamType'),offset=wrap.querySelector('#beamOffset'),auto=wrap.querySelector('#beamAuto'),preview=wrap.querySelector('#beamPreview');
    size.value=it.size||'2x8';plies.value=String(it.plies||3);type.value=it.beamType||'flush';auto.value=it.autoFootings===false?'off':'on';
    const upd=()=>{preview.textContent=(Number(plies.value)>1?plies.value+'×':'')+size.value+' '+(type.value==='drop'?'Drop':'Flush')};[size,plies,type].forEach(el=>el.addEventListener('change',upd));upd();
    const close=()=>{try{wrap.remove()}catch(e){}};wrap.querySelector('.app-dialog-backdrop').onclick=close;wrap.querySelector('#beamClose').onclick=close;
    wrap.querySelector('#beamSave').onclick=()=>{it.size=size.value;it.plies=Math.max(1,Math.min(3,Number(plies.value)||3));it.beamType=type.value;it.offsetFt=Math.max(0,Number(offset.value)||0);it.autoFootings=auto.value==='on';if(!it.autoFootings){state.items=state.items.filter(q=>!(q&&q.beamRef===it&&(q.type==='footing'||(q.type==='dim'&&q.auto))));}else if(!state.items.some(q=>q&&q.type==='footing'&&q.beamRef===it)){it.autoDetailed=false;addBeamAutoDetails(it);}rebuildBeamDimensions(it);close();render();status(msg('Viga atualizada.','Beam updated.'));};
    wrap.querySelector('#beamDelete').onclick=()=>{const go=()=>{state.items=state.items.filter(q=>q!==it&&q.beamRef!==it);state.selected=-1;close();render();status(msg('Viga excluída.','Beam deleted.'));};if(typeof appConfirm==='function')appConfirm(msg('Excluir esta viga e as sapatas ligadas a ela?','Delete this beam and its linked footings?'),go);else go();};
  }
  window.drawOpenBeamPanel=function(){const it=selectedBeam();if(!it)return appAlert(msg('Selecione uma viga primeiro.','Select a beam first.'));beamPanelOpen(it)};
  window.drawGetFocusPoint=function(){
    const pts=[];
    state.items.forEach(it=>{
      if(!it)return;
      if((it.type==='side'||it.type==='dim')&&it.a&&it.b){pts.push(it.a,it.b);return;}
      if(it.type==='stair'){
        const steps=stairSteps(it), run=Math.max(54,steps*Math.max(8,(Number(it.tread)||10.5/12)*scale())), width=Math.max(scale(),(Number(it.width)||4)*scale());
        const r=Math.max(run,width)/2;pts.push({x:it.x-r,y:it.y-r},{x:it.x+r,y:it.y+r});try{const sg=stairGeometry(it);if(sg.parts)sg.parts.forEach(b=>b.poly.forEach(q=>pts.push({x:q.x,y:q.y})))}catch(_){}return;
      }
      if(it.type==='footing'){const r=Math.max(18,Number(it.dia||16)/12*scale()/2);pts.push({x:it.x-r,y:it.y-r},{x:it.x+r,y:it.y+r});}
    });
    if(!pts.length)return null;
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    pts.forEach(p=>{if(!p)return;minX=Math.min(minX,Number(p.x)||0);minY=Math.min(minY,Number(p.y)||0);maxX=Math.max(maxX,Number(p.x)||0);maxY=Math.max(maxY,Number(p.y)||0)});
    return {x:(minX+maxX)/2,y:(minY+maxY)/2,minX,minY,maxX,maxY};
  };
  window.__drawSelect=function(i){state.selected=i;render()}; window.getDrawMode=function(){return state.mode}; window.drawRender=render; window.drawClear=function(){state.items=[];state.selected=-1;state.preview=null;state.connect=false;state.connectFrom=null;render()}; window.drawUndo=function(){
    /* v398: Undo exactly one manually drawn line per tap. Ignore automatic
       dimensions, footings, stairs and other generated engineering details. */
    let i=-1;
    for(let n=state.items.length-1;n>=0;n--){
      const q=state.items[n];
      /* P84.27.11: undo the last thing the user placed by hand - side, beam, joist, measure, footing or stairs. Generated details stay. */ if(q&&!q.auto&&!q.autoStructure){i=n;break}
    }
    if(i<0)return;
    const it=state.items.splice(i,1)[0];
    /* P84.27.11: a beam takes its generated footings and measures with it, so nothing is left loose. */
    const kids=[];state.items=state.items.filter(q=>{if(q&&q.beamRef===it){kids.push(q);return false}return true});
    state.redo.push({item:it,index:i,kids:kids});
    state.selected=-1;state.connect=false;state.connectFrom=null;state.activeEndpoint=null;render()
  }; window.drawRedo=function(){
    /* Restore exactly the last line removed by Undo, one line per tap. */
    const rec=state.redo.pop();if(!rec)return;
    const it=rec.item||rec;
    const i=Math.max(0,Math.min(Number.isFinite(rec.index)?rec.index:state.items.length,state.items.length));
    state.items.splice(i,0,it);
    if(rec.kids&&rec.kids.length)rec.kids.forEach(k=>state.items.push(k));
    state.selected=i;state.connect=false;state.connectFrom=null;state.activeEndpoint=(it&&it.type==='side')?'b':null;render()
  }; window.setDrawMode=function(m){
    if(m==='stair'){
      state.mode='stairEdge'; state.selected=-1;
      document.querySelectorAll('[data-draw-tool]').forEach(b=>b.classList.toggle('active',b.dataset.drawTool==='stair'));
      showStairPlacementHint(); setTimeout(showStairPlacementHint,0);
      status(msg('Selecione uma borda do deck. A escada será criada já conectada.','Select a deck edge. The stairs will be created already attached.')); render(); return;
    }
    hideStairPlacementHint();
    state.mode=m||'side';
    document.querySelectorAll('[data-draw-tool]').forEach(b=>b.classList.toggle('active',b.dataset.drawTool===state.mode));
    document.querySelectorAll('.draw-mode button').forEach(b=>b.classList.toggle('active',b.dataset.drawTool===state.mode));
    if(state.mode==='side')status(msg('Modo Lado: arraste uma ponta azul para criar um novo segmento.','Side mode: drag a blue endpoint to create a new segment.'));
    if(state.mode==='edit')status(msg('Modo Editar: toque numa linha, arraste-a para mover ou puxe uma ponta para alterar tamanho e posição.','Edit mode: tap a line, drag it to move, or pull an endpoint to change size and position.'));
    if(state.mode==='beam')status(msg('Modo Beam: arraste para desenhar uma viga estrutural editável.','Beam mode: drag to draw an editable structural beam.'));
    if(state.mode==='footing')status(msg('Modo Footing: toque onde deseja inserir post/footing.','Footing mode: tap where you want to add a post/footing.'));
    if(state.mode==='dimension')status(msg('Modo Dimension: arraste uma linha de cota/medida.','Dimension mode: drag a dimension line.'));
    render()
  };
  window.drawToggleNewSide=function(){const it=selected(); if(!it){state.connect=false; return appAlert(msg('Selecione primeiro a linha onde o novo lado deve começar.','First select the side where the new side should start.'))}
    /* v153: New Side now creates the connected perpendicular side immediately from the selected blue endpoint. No second tap is required, so the new vertical/horizontal side cannot start separated from the previous side. To use the other endpoint, tap that blue point first, then press Novo lado. */
    const part=state.activeEndpoint||'b';
    const ok=addConnectedSide(state.selected,part,1);
    if(!ok)return appAlert(msg('Não foi possível criar o novo lado conectado.','Could not create the connected side.'));
    status(msg('Novo lado conectado exatamente no ponto azul. Use Editar tamanho ou arraste o ponto final.','New side connected exactly at the blue endpoint. Use Edit size or drag the free endpoint.'));
  };
  window.drawAddShape=function(kind){const c=canvas(); if(!c)return; let cx=logicalWidth(c)/2, cy=logicalHeight(c)/2; const sc=scale(); try{const v=c.closest('.dbpro-canvas-viewport'),cr=c.getBoundingClientRect();if(v&&cr.width>0&&cr.height>0){const vr=v.getBoundingClientRect(),t=Math.max(vr.top,0),bt=Math.min(vr.bottom,window.innerHeight),l=Math.max(vr.left,0),rt=Math.min(vr.right,window.innerWidth);if(bt-t>120&&rt-l>120){cx=((l+rt)/2-cr.left)*logicalWidth(c)/cr.width;cy=((t+bt)/2-cr.top)*logicalHeight(c)/cr.height}}}catch(_){} const add=(a,b)=>{state.redo=[];state.items.push({type:'side',a,b,fascia:true,rail:false})}; if(kind==='rectangle'){let w=12*sc,h=8*sc,x=cx-w/2,y=cy-h/2;add({x,y},{x:x+w,y});add({x:x+w,y},{x:x+w,y:y+h});add({x:x+w,y:y+h},{x,y:y+h});add({x,y:y+h},{x,y})} else if(kind==='triangle'){let r=7*sc,p=[{x:cx,y:cy-r},{x:cx+r,y:cy+r*.75},{x:cx-r,y:cy+r*.75}];add(p[0],p[1]);add(p[1],p[2]);add(p[2],p[0])} else if(kind==='circle'){let r=Math.min(6*sc,logicalWidth(c)*.22),n=24,prev=null,first=null; for(let i=0;i<n;i++){let p={x:cx+Math.cos(-Math.PI/2+i*2*Math.PI/n)*r,y:cy+Math.sin(-Math.PI/2+i*2*Math.PI/n)*r}; if(!first)first=p; if(prev)add(prev,p); prev=p} add(prev,first)} state.selected=state.items.length-1; render();};
  window.drawCloseShape=function(){const sides=state.items.filter(x=>x.type==='side'&&!x.joist); if(sides.length<2)return appAlert(msg('Desenhe pelo menos dois lados primeiro.','Draw at least two sides first.')); const last=sides[sides.length-1], first=sides[0]; state.redo=[];state.items.push({type:'side',a:{...last.b},b:{...first.a},fascia:true,rail:false}); state.selected=state.items.length-1; render()};

  window.drawLoadBlueprintSample=function(){
    const c=canvas(); if(!c)return; state.items=[]; state.redo=[]; state.selected=-1; const sc=scale(); const x=110,y=70,w=25*sc,h=20*sc;
    const p1={x,y}, p2={x:x+w,y}, p3={x:x+w,y:y+h}, p4={x,y:y+h};
    state.redo=[];state.items.push({type:'side',a:p1,b:p2,fascia:true,rail:false,label:'LEDGER / HOUSE WALL'});
    state.redo=[];state.items.push({type:'side',a:p2,b:p3,fascia:true,rail:false});
    state.redo=[];state.items.push({type:'side',a:p3,b:p4,fascia:true,rail:false});
    state.redo=[];state.items.push({type:'side',a:p4,b:p1,fascia:true,rail:false});
    const b1={type:'side',a:{x:x+2.5*sc,y:y+10*sc},b:{x:x+22.5*sc,y:y+10*sc},beam:true,fascia:false,rail:false,size:'2x8',plies:3}; state.redo=[];state.items.push(b1); addBeamAutoDetails(b1);
    const b2={type:'side',a:{x:x+2.5*sc,y:y+18*sc},b:{x:x+22.5*sc,y:y+18*sc},beam:true,fascia:false,rail:false,size:'2x8',plies:3}; state.redo=[];state.items.push(b2); addBeamAutoDetails(b2);
    state.redo=[];state.items.push({type:'dim',a:p4,b:p3,label:"25'-0\"",offset:34}); state.redo=[];state.items.push({type:'dim',a:p1,b:p4,label:"20'-0\"",offset:-34}); state.redo=[];state.items.push({type:'dim',a:p2,b:p3,label:"20'-0\"",offset:34});
    state.redo=[];state.items.push({type:'stair',x:x+2.2*sc,y:y+5.4*sc,width:4,steps:4,tread:10.5/12,rise:7.5,rotation:0});
    state.selected=0; render(); status(msg('Plano estrutural criado: outline, beams, footings numerados e cotas automáticas.','Structural plan created: outline, beams, numbered footings and automatic dimensions.'));
  };

  function stairPanelEl(id){return document.getElementById(id)}
  function stairPanelShow(){const p=stairPanelEl('stairConfigPanel');if(p){p.hidden=false;p.scrollIntoView({behavior:(window.__DBPRO_IOS_SCROLL_FIX?'auto':'smooth'),block:'nearest'});}}
  function stairPanelHide(){const p=stairPanelEl('stairConfigPanel');if(p)p.hidden=true;pendingStairAttach=null;stairPanelEditing=null;}
  function stairPanelSetRail(v){stairPanelRail=!!v;document.querySelectorAll('#stairConfigPanel [data-rail]').forEach(b=>b.classList.toggle('active',(b.dataset.rail==='yes')===stairPanelRail));}
  function stairPanelValues(){return {w:parseLen(stairPanelEl('stairPanelWidth')?.value),steps:Math.round(Number(stairPanelEl('stairPanelSteps')?.value||0)),treadIn:parseIn(stairPanelEl('stairPanelTread')?.value),height:parseIn(stairPanelEl('stairPanelHeight')?.value),type:stairPanelEl('stairPanelType')?.value||'straight',landUp:stairPanelLandUp||0,landLen:parseFloat(String(stairPanelEl('stairPanelLandLen')?.value||'').replace(',','.'))||0};}
  function stairAutoControls(){
   const panel=stairPanelEl('stairConfigPanel');if(!panel)return null;
   let box=panel.querySelector('.stair-auto-box');
   if(!box){
    box=document.createElement('div');box.className='stair-auto-box';box.style.cssText='grid-column:1/-1;border:1px solid #cfe0ef;background:#f4f9fd;border-radius:13px;padding:11px 12px;';
    box.innerHTML='<label style="display:flex;align-items:center;gap:9px;margin:0 0 9px;font-weight:850"><input id="stairPanelAuto" type="checkbox" checked style="width:20px;height:20px"> <span data-at="auto">Calculate steps from height</span></label><div style="display:grid;grid-template-columns:1fr 1fr;gap:9px"><label><span data-at="max" style="display:block;font-size:12px;font-weight:800;margin-bottom:5px">Max riser</span><select id="stairPanelMaxRiser" style="height:42px"><option value="7.75">7 3/4 in</option><option value="7.5">7 1/2 in</option><option value="7.25">7 1/4 in</option><option value="7">7 in</option></select></label><div><span data-at="res" style="display:block;font-size:12px;font-weight:800;margin-bottom:5px">Result</span><div id="stairPanelAutoResult" style="min-height:42px;border-radius:10px;background:#fff;border:1px solid #d9e4ec;padding:7px 9px;font-size:12px;font-weight:850;color:#176b61"></div></div></div>';
    const grid=panel.querySelector('.stair-config-grid');if(grid)grid.appendChild(box);
    const auto=box.querySelector('#stairPanelAuto'),max=box.querySelector('#stairPanelMaxRiser');auto.addEventListener('change',stairAutoRecalc);max.addEventListener('change',stairAutoRecalc);
    ['stairPanelHeight','stairPanelSteps'].forEach(id=>{const e=stairPanelEl(id);if(e)e.addEventListener('input',function(){if(id==='stairPanelSteps'&&auto.checked&&document.activeElement===e)auto.checked=false;stairAutoRecalc()})});
   }
   return box;
  }
  let stairPanelLandUp=0;
  function stairPanelRisers(){
   const ab=document.querySelector('#stairConfigPanel .stair-auto-box'),auto=!!(ab&&ab.querySelector('#stairPanelAuto')&&ab.querySelector('#stairPanelAuto').checked),maxR=Math.max(4,Number(ab&&ab.querySelector('#stairPanelMaxRiser')&&ab.querySelector('#stairPanelMaxRiser').value)||7.75);
   const h=parseIn(stairPanelEl('stairPanelHeight')?.value)||0,st=Math.max(1,Math.round(Number(stairPanelEl('stairPanelSteps')?.value)||1));
   const risers=auto?Math.max(2,Math.ceil(h/maxR)):st+1,height=auto?h:risers*maxR;
   return {risers:risers,rise:risers?height/risers:0,height:height};
  }
  function stairLandControls(){
   const panel=stairPanelEl('stairConfigPanel');if(!panel)return null;
   let box=panel.querySelector('.stair-land-box');
   if(!box){
    box=document.createElement('div');box.className='stair-land-box';box.style.cssText='grid-column:1/-1;border:1px solid #F3D9B1;background:#FFF9F0;border-radius:13px;padding:12px;display:grid;gap:10px';
    box.innerHTML='<div data-lt="total" style="font-size:13px;font-weight:800;color:#0F1B2D;line-height:1.35"></div>'
     +'<label style="margin:0"><span data-lt="up" style="display:block;font-size:12px;font-weight:800;margin-bottom:5px"></span><div class="stepper"><input id="stairPanelLandUp" readonly inputmode="none"><button type="button" data-land="-1">−</button><button type="button" data-land="1">＋</button></div></label>'
     +'<label style="margin:0"><span data-lt="low" style="display:block;font-size:12px;font-weight:800;margin-bottom:5px"></span><div class="stepper"><input id="stairPanelLandLow" readonly inputmode="none"><button type="button" data-land="1">−</button><button type="button" data-land="-1">＋</button></div></label>'
     +'<div id="stairPanelLandResult" style="border-radius:10px;background:#fff;border:1px solid #F3D9B1;padding:9px 10px;font-size:13px;font-weight:850;color:#B45F00;line-height:1.35"></div>'
     +'<label style="margin:0"><span data-lt="len" style="display:block;font-size:12px;font-weight:800;margin-bottom:5px"></span><div class="stepper"><input id="stairPanelLandLen" inputmode="decimal"><button type="button" data-landlen="-0.5">−</button><button type="button" data-landlen="0.5">＋</button></div></label>';
    const auto=panel.querySelector('.stair-auto-box'),grid=panel.querySelector('.stair-config-grid');
    if(auto&&auto.parentNode)auto.parentNode.insertBefore(box,auto.nextSibling);else if(grid)grid.appendChild(box);
    box.querySelectorAll('[data-land]').forEach(b=>b.onclick=()=>{stairPanelLandUp=(stairPanelLandUp||0)+Number(b.dataset.land);stairLandRecalc()});
    box.querySelectorAll('[data-landlen]').forEach(b=>b.onclick=()=>{const e=stairPanelEl('stairPanelLandLen'),w=parseLen(stairPanelEl('stairPanelWidth')?.value)||4,cur=parseFloat(String(e.value||'').replace(',','.'))||Math.max(3,w);e.value=Math.max(2,Math.round((cur+Number(b.dataset.landlen))*2)/2);stairLandRecalc()});
    stairPanelEl('stairPanelLandLen').addEventListener('change',stairLandRecalc);
    const ty=stairPanelEl('stairPanelType');if(ty)ty.addEventListener('change',()=>{stairLandRecalc();const bx=panel.querySelector('.stair-land-box');if(bx&&!bx.hidden)try{bx.scrollIntoView({block:'nearest'})}catch(_){}});
    const wd=stairPanelEl('stairPanelWidth');if(wd)wd.addEventListener('input',stairLandRecalc);
   }
   return box;
  }
  function stairPanelTexts(){
   const ty=stairPanelEl('stairPanelType');
   if(ty){
    const want=[['straight',tr3('Straight, no landing','Reta, sem patamar','Recta, sin descanso')],['left',tr3('Landing, turns left','Com patamar, vira à esquerda','Con descanso, gira a la izquierda')],['right',tr3('Landing, turns right','Com patamar, vira à direita','Con descanso, gira a la derecha')],['both',tr3('Landing, to both sides','Com patamar, para os dois lados','Con descanso, a los dos lados')],['front',tr3('Landing, straight ahead','Com patamar, reto para frente','Con descanso, recto al frente')]];
    const cur=ty.value||'straight';ty.innerHTML='';want.forEach(o=>{const e=document.createElement('option');e.value=o[0];e.textContent=o[1];ty.appendChild(e)});ty.value=cur;if(!ty.value)ty.value='straight';
    const lab=ty.closest('label'),sp=lab&&lab.querySelector('span');if(lab)lab.style.gridColumn='1/-1';if(sp)sp.textContent=tr3('Stair shape','Formato da escada','Forma de la escalera');
   }
   const setLab=(id,t)=>{const e=stairPanelEl(id),l=e&&e.closest('label'),sp=l&&l.querySelector('span');if(sp)sp.textContent=t};
   ['stairPanelTread','stairPanelHeight'].forEach(id=>{const e=stairPanelEl(id);if(e&&!e.dataset.frac){e.dataset.frac='1';e.setAttribute('inputmode','text');e.setAttribute('autocomplete','off');e.placeholder=id==='stairPanelHeight'?'129 3/4':'10 1/2';if(/^\d+\.\d+$/.test(e.value))e.value=fracIn(parseFloat(e.value));e.addEventListener('blur',()=>{const n=parseIn(e.value);if(isFinite(n)&&n>0)e.value=fracIn(n)})}});
   setLab('stairPanelSteps',tr3('Treads','Pisadas','Huellas'));
   setLab('stairPanelWidth',tr3('Stair width (ft)','Largura da escada (pés)','Ancho de la escalera (pies)'));
   setLab('stairPanelTread',tr3('Tread depth (in) — e.g. 10 1/2','Profundidade do piso (pol.) — ex.: 10 1/2','Profundidad de la huella (pulg.) — ej.: 10 1/2'));
   setLab('stairPanelHeight',tr3('Deck height from the ground (in) — e.g. 129 3/4','Altura do deck até o chão (pol.) — ex.: 129 3/4','Altura del deck al suelo (pulg.) — ej.: 129 3/4'));
   const ab=document.querySelector('#stairConfigPanel .stair-auto-box');
   if(ab){const q=(k)=>ab.querySelector('[data-at="'+k+'"]');if(q('auto'))q('auto').textContent=tr3('Calculate the steps from the height','Calcular os degraus pela altura','Calcular los escalones por la altura');if(q('max'))q('max').textContent=tr3('Tallest step allowed','Altura máxima do degrau','Altura máxima del escalón');if(q('res'))q('res').textContent=tr3('Result','Resultado','Resultado')}
   const lb=document.querySelector('#stairConfigPanel .stair-land-box');
   if(lb){const q=(k)=>lb.querySelector('[data-lt="'+k+'"]');q('up').textContent=tr3('Steps from the deck to the landing','Degraus do deck até o patamar','Escalones del deck al descanso');q('low').textContent=tr3('Steps from the landing to the ground','Degraus do patamar até o chão','Escalones del descanso al suelo');q('len').textContent=tr3('Landing length (ft)','Comprimento do patamar (pés)','Largo del descanso (pies)')}
  }
  function stairLandRecalc(){
   const box=stairLandControls();if(!box)return;stairPanelTexts();
   const ty=stairPanelEl('stairPanelType'),on=!!(ty&&ty.value&&ty.value!=='straight');
   box.hidden=!on;box.style.display=on?'grid':'none';if(!on)return;
   const r=stairPanelRisers(),R=r.risers,tot=box.querySelector('[data-lt="total"]'),res=stairPanelEl('stairPanelLandResult'),rows=box.querySelectorAll('label');
   if(R<4){tot.textContent=tr3('This stair has only '+R+' steps. A landing needs at least 4.','Esta escada tem só '+R+' degraus. Para ter patamar precisa de pelo menos 4.','Esta escalera tiene solo '+R+' escalones. Para tener descanso necesita al menos 4.');rows.forEach(l=>l.style.display='none');res.style.display='none';return}
   rows.forEach(l=>l.style.display='');res.style.display='';
   if(!stairPanelLandUp)stairPanelLandUp=Math.round(R/2);
   stairPanelLandUp=Math.min(R-2,Math.max(2,Math.round(stairPanelLandUp)));
   const up=stairPanelLandUp,low=R-up,w=parseLen(stairPanelEl('stairPanelWidth')?.value)||4,le=stairPanelEl('stairPanelLandLen');
   let len=parseFloat(String(le.value||'').replace(',','.'))||0;const minLen=ty.value==='front'?2:w;if(!len)len=Math.max(3,w);if(len<minLen)len=minLen;le.value=Math.round(len*100)/100;
   stairPanelEl('stairPanelLandUp').value=up;stairPanelEl('stairPanelLandLow').value=low;
   tot.textContent=tr3('This stair has '+R+' steps of '+inchTxt(r.rise)+'. Choose how to split them.','Esta escada tem '+R+' degraus de '+inchTxt(r.rise)+'. Escolha como dividir.','Esta escalera tiene '+R+' escalones de '+inchTxt(r.rise)+'. Elige cómo dividirlos.');
   res.textContent=tr3('Landing '+inchTxt(low*r.rise)+' above the ground','Patamar a '+inchTxt(low*r.rise)+' do chão','Descanso a '+inchTxt(low*r.rise)+' del suelo');
  }
  function stairAutoRecalc(){
   try{stairAutoRecalcCore()}finally{try{stairLandRecalc()}catch(_){}}
  }
  function stairAutoRecalcCore(){
   const box=stairAutoControls(),auto=box&&box.querySelector('#stairPanelAuto'),max=box&&box.querySelector('#stairPanelMaxRiser'),out=box&&box.querySelector('#stairPanelAutoResult'),heightEl=stairPanelEl('stairPanelHeight'),stepsEl=stairPanelEl('stairPanelSteps');
   if(!auto||!max||!out||!heightEl||!stepsEl)return;
   const selectedRise=Math.max(4,Number(max.value)||7.75);
   let height=parseIn(heightEl.value)||0,steps=Math.max(1,Math.round(Number(stepsEl.value)||1)),risers,rise;
   if(auto.checked){
    risers=Math.max(2,Math.ceil(height/selectedRise));steps=Math.max(1,risers-1);rise=height>0?height/risers:0;
    if(height>0)stepsEl.value=steps;
    stepsEl.disabled=true;heightEl.disabled=false;
    out.textContent=height>0?tr3(risers+' steps of '+inchTxt(rise)+' · '+steps+' treads',risers+' degraus de '+inchTxt(rise)+' · '+steps+' pisadas',risers+' escalones de '+inchTxt(rise)+' · '+steps+' huellas'):tr3('Enter the deck height','Digite a altura do deck','Escribe la altura del deck');
   }else{
    risers=steps+1;rise=selectedRise;height=risers*rise;
    heightEl.value=fracIn(height);
    stepsEl.disabled=false;heightEl.disabled=true;
    out.textContent=tr3(risers+' steps · deck at '+inchTxt(height),risers+' degraus · deck a '+inchTxt(height),risers+' escalones · deck a '+inchTxt(height));
   }
  }
  function stairPanelBind(){const p=stairPanelEl('stairConfigPanel');if(!p||p.dataset.bound)return;p.dataset.bound='1';stairAutoControls();stairPanelEl('stairPanelClose').onclick=stairPanelHide;p.querySelectorAll('[data-stair-adjust]').forEach(b=>b.onclick=()=>{const [key,d]=b.dataset.stairAdjust.split(':'),map={width:'stairPanelWidth',steps:'stairPanelSteps',tread:'stairPanelTread',height:'stairPanelHeight'},e=stairPanelEl(map[key]),inch=(key==='tread'||key==='height'),nv=Math.max(key==='steps'?1:.5,(inch?(parseIn(e.value)||0):Number(e.value||0))+Number(d));e.value=key==='steps'?Math.round(nv):inch?fracIn(nv):Math.round(nv*10)/10;if(key==='steps'){const a=document.getElementById('stairPanelAuto');if(a)a.checked=false}stairAutoRecalc();});p.querySelectorAll('[data-rail]').forEach(b=>b.onclick=()=>stairPanelSetRail(b.dataset.rail==='yes'));stairPanelEl('stairPanelSave').onclick=stairPanelSave;stairPanelEl('stairPanelDelete').onclick=()=>{if(!stairPanelEditing)return;const ix=state.items.indexOf(stairPanelEditing);if(ix>=0)state.items.splice(ix,1);state.selected=-1;stairPanelHide();render();status(msg('Escada excluída.','Stairs deleted.'));};}
  function stairPanelOpenForEdit(it){stairPanelBind();stairPanelEditing=it;pendingStairAttach=null;stairPanelEl('stairPanelTitle').textContent=msg('Editar escada','Edit stairs');stairPanelEl('stairPanelHelp').textContent=msg('Ajuste as medidas ou feche o painel e arraste a escada para qualquer posição no perímetro.','Adjust the measurements or close the panel and drag the stairs anywhere along the perimeter.');stairPanelEl('stairPanelWidth').value=it.width||4;stairPanelEl('stairPanelSteps').value=stairSteps(it);stairPanelEl('stairPanelTread').value=fracIn((it.tread||10.5/12)*12);stairPanelEl('stairPanelHeight').value=fracIn(it.deckHeight||Math.round(stairSteps(it)*(it.rise||7.5)));stairPanelTexts();stairPanelEl('stairPanelType').value=it.stairType||'straight';stairPanelLandUp=Number(it.landUp)||0;stairLandControls();if(stairPanelEl('stairPanelLandLen'))stairPanelEl('stairPanelLandLen').value=it.landLen||'';stairPanelSetRail(!!it.guardrail);stairPanelEl('stairPanelDelete').hidden=false;stairPanelEl('stairPanelSave').textContent=msg('Salvar alterações','Save changes');stairPanelShow();const ab=stairAutoControls(),ac=ab&&ab.querySelector('#stairPanelAuto'),mr=ab&&ab.querySelector('#stairPanelMaxRiser');if(ac)ac.checked=it.autoSteps!==false;if(mr)mr.value=String(it.maxRiser||7.75);stairAutoRecalc();}
  function stairPanelSave(){const err=stairPanelEl('stairPanelError'),v=stairPanelValues(),ab=stairAutoControls(),auto=!!(ab&&ab.querySelector('#stairPanelAuto')&&ab.querySelector('#stairPanelAuto').checked),maxRiser=Math.max(4,Number(ab&&ab.querySelector('#stairPanelMaxRiser')&&ab.querySelector('#stairPanelMaxRiser').value)||7.75);if(err)err.textContent='';if(!isFinite(v.w)||v.w<=0||!isFinite(v.steps)||v.steps<1||!isFinite(v.treadIn)||v.treadIn<=0||!isFinite(v.height)||v.height<=0){if(err)err.textContent=msg('Confira os valores da escada.','Check the stair values.');return;}const risers=auto?Math.max(2,Math.ceil(v.height/maxRiser)):Math.max(2,Math.round(v.steps)+1),steps=Math.max(1,risers-1),deckHeight=auto?v.height:risers*maxRiser,rise=deckHeight/risers;v.steps=steps;v.height=deckHeight;if(stairPanelEditing){Object.assign(stairPanelEditing,{width:v.w,steps:steps,risers:risers,tread:v.treadIn/12,rise:rise,deckHeight:v.height,maxRiser:maxRiser,autoSteps:auto,stairType:v.type,landUp:v.landUp,landLen:v.landLen,guardrail:stairPanelRail});if(stairPanelEditing.attachPoint)attachStairAtPoint(stairPanelEditing,stairPanelEditing.attachPoint);state.selected=state.items.indexOf(stairPanelEditing);stairPanelHide();render();status(msg('Escada atualizada.','Stairs updated.'));return;}const c=canvas(),cx=logicalWidth(c)/2,cy=logicalHeight(c)/2;let stair={type:'stair',x:cx,y:cy,width:v.w,steps:steps,risers:risers,tread:v.treadIn/12,rise:rise,deckHeight:v.height,maxRiser:maxRiser,autoSteps:auto,rotation:0,stairType:v.type,landUp:v.landUp,landLen:v.landLen,guardrail:stairPanelRail};const attach=pendingStairAttach;if(attach&&state.items[attach.edgeIndex]){const edge=state.items[attach.edgeIndex],vec=unitVec(edge.a,edge.b);const rawAp=attach.attachPoint||{x:(edge.a.x+edge.b.x)/2,y:(edge.a.y+edge.b.y)/2},fit=fitStairToEdge(edge,rawAp,stair);let ap=fit.ap;const run=Math.max(54,v.steps*(v.treadIn/12)*scale());
/* P84.22.73-v3: Use winding-based outward normal — a guaranteed-correct
   geometric method. Falls back to validated probe only if the edge cannot
   be matched in the polygon. */
const windN=outwardNormalByWinding(edge);
let nx,ny;
if(windN){nx=windN.nx;ny=windN.ny;}else{const extN=validatedExteriorNormal(edge,ap,rawAp,fit.widthFt,run);nx=extN.nx;ny=extN.ny;}
stair.x=ap.x+nx*run/2;stair.y=ap.y+ny*run/2;stair.rotation=Math.atan2(-nx,ny)*180/Math.PI;stair.attachedEdge=attach.edgeIndex;stair.attachPoint={x:ap.x,y:ap.y};stair.attachNormal={nx:nx,ny:ny};}state.redo=[];state.items.push(stair);state.selected=state.items.length-1;state.mode='side';stairPanelHide();render();status(msg('Escada criada e conectada ao deck. Toque nela para editar.','Stairs created and attached to the deck. Tap them to edit.'));}
  window.drawCreateStairDialog=function(attach){stairPanelBind();pendingStairAttach=attach;stairPanelEditing=null;stairPanelEl('stairPanelTitle').textContent=msg('Configurar escada','Configure stairs');stairPanelEl('stairPanelHelp').textContent=msg('Borda selecionada. Configure a escada e toque em Criar Escada.','Edge selected. Configure the stairs and tap Create Stairs.');stairPanelEl('stairPanelDelete').hidden=true;stairPanelEl('stairPanelSave').textContent=msg('Criar Escada','Create Stairs');stairPanelSetRail(false);stairPanelShow();const ab=stairAutoControls(),ac=ab&&ab.querySelector('#stairPanelAuto');if(ac)ac.checked=true;stairAutoRecalc();};

  window.drawOpenStairEditor=function(){const it=selectedStair(); if(!it)return appAlert(msg('Selecione uma escada primeiro.','Select a stair first.')); if(typeof closeAppDialog==='function')closeAppDialog(); const m=document.createElement('div'); m.id='appCustomDialog'; m.innerHTML=`<div class="app-dialog-backdrop" style="position:fixed;inset:0;background:rgba(15,23,42,.48);z-index:99998"></div><div class="app-dialog-card" style="position:fixed;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);width:min(92vw,460px);max-height:calc(100dvh - 24px - env(safe-area-inset-top));overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background:#fff;color:#17212b;border-radius:22px;padding:22px;box-sizing:border-box;z-index:99999;box-shadow:0 24px 70px rgba(0,0,0,.28)"><div style="font-size:22px;font-weight:900;margin-bottom:8px">${msg('Editar escada','Edit stairs')}</div><div style="font-size:14px;color:#64748b;margin-bottom:14px">${msg('Ajuste a largura, pisada, altura e total de degraus. O total vai para o orçamento automaticamente.','Adjust width, tread, rise and total steps. The total is sent to the estimate automatically.')}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label style="font-weight:900">${msg('Largura (ft)','Width (ft)')}<input id="stairWidthInput" type="text" inputmode="decimal" value="${it.width||4}" style="width:100%;box-sizing:border-box;margin-top:6px;padding:12px;border:1px solid #cbd5e1;border-radius:14px;font-size:18px;font-weight:800"></label><label style="font-weight:900">${msg('Total de degraus','Total steps')}<input id="stairStepsInput" type="number" min="1" step="1" value="${stairSteps(it)}" style="width:100%;box-sizing:border-box;margin-top:6px;padding:12px;border:1px solid #cbd5e1;border-radius:14px;font-size:18px;font-weight:800"></label><label style="font-weight:900">${msg('Pisada (in)','Tread depth (in)')}<input id="stairTreadInput" type="text" inputmode="decimal" value="${Math.round(((it.tread||10.5/12)*12)*100)/100}" style="width:100%;box-sizing:border-box;margin-top:6px;padding:12px;border:1px solid #cbd5e1;border-radius:14px;font-size:18px;font-weight:800"></label><label style="font-weight:900">${msg('Altura do espelho (in)','Riser height (in)')}<input id="stairRiseInput" type="text" inputmode="decimal" value="${it.rise||7.5}" style="width:100%;box-sizing:border-box;margin-top:6px;padding:12px;border:1px solid #cbd5e1;border-radius:14px;font-size:18px;font-weight:800"></label></div><div id="stairEditErr" style="min-height:20px;color:#b91c1c;font-weight:800;margin-top:10px"></div><div style="display:flex;gap:10px;justify-content:flex-end;margin-top:10px"><button id="stairEditCancel" class="secondary" type="button">${msg('Cancelar','Cancel')}</button><button id="stairEditSave" class="primary" type="button">${msg('Salvar','Save')}</button></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px"><button id="stairEditMove" type="button" style="border:0;border-radius:14px;padding:13px;background:#e7f5f2;color:#087f72;font-weight:900">${msg('Mover escada','Move stairs')}</button><button id="stairEditRotate" type="button" style="border:0;border-radius:14px;padding:13px;background:#eef2ff;color:#4338ca;font-weight:900">${msg('Girar 90°','Rotate 90°')}</button><button id="stairEditDelete" type="button" style="border:0;border-radius:14px;padding:13px;background:#fff0f0;color:#b42318;font-weight:900">${msg('Excluir escada','Delete stairs')}</button></div></div>`; document.body.appendChild(m);
    const stairCard=m.querySelector('.app-dialog-card');
    const fitStairDialog=()=>{try{
      const vv=window.visualViewport;
      const h=vv?vv.height:window.innerHeight;
      const top=(vv?vv.offsetTop:0)+12;
      stairCard.style.top=top+'px';
      stairCard.style.maxHeight=Math.max(220,h-24)+'px';
    }catch(e){}};
    fitStairDialog();
    if(window.visualViewport){
      window.visualViewport.addEventListener('resize',fitStairDialog);
      window.visualViewport.addEventListener('scroll',fitStairDialog);
    }
    const cleanupStairViewport=()=>{try{
      if(window.visualViewport){
        window.visualViewport.removeEventListener('resize',fitStairDialog);
        window.visualViewport.removeEventListener('scroll',fitStairDialog);
      }
    }catch(e){}};
 const close=()=>{cleanupStairViewport();try{m.remove()}catch(e){}}; m.querySelector('.app-dialog-backdrop').onclick=close; m.querySelector('#stairEditCancel').onclick=close; const save=()=>{const w=parseLen(m.querySelector('#stairWidthInput').value), steps=Math.round(Number(m.querySelector('#stairStepsInput').value||0)), treadIn=parseFloat(String(m.querySelector('#stairTreadInput').value||'').replace(',','.')), tread=treadIn/12, rise=parseFloat(String(m.querySelector('#stairRiseInput').value||'').replace(',','.')); if(!isFinite(w)||w<=0||!isFinite(steps)||steps<1||!isFinite(tread)||tread<=0||!isFinite(rise)||rise<=0){m.querySelector('#stairEditErr').textContent=msg('Confira os valores da escada.','Check the stair values.');return} it.width=w; it.steps=steps; it.tread=tread; it.rise=rise; close(); render();}; m.querySelector('#stairEditSave').onclick=save;m.querySelector('#stairEditDelete').onclick=()=>{close();const removeStair=()=>{const ix=state.items.indexOf(it);if(ix>=0)state.items.splice(ix,1);state.selected=-1;render();status(msg('Escada excluída.','Stairs deleted.'));}; if(typeof appConfirm==='function')appConfirm(msg('Tem certeza que deseja excluir esta escada? Esta ação não pode ser desfeita.','Are you sure you want to delete these stairs? This action cannot be undone.'),removeStair); else removeStair();};m.querySelector('#stairEditMove').onclick=()=>{state.movingStair=it;close();status(msg('Mover escada: toque no novo local do desenho.','Move stairs: tap the new location on the drawing.'));};m.querySelector('#stairEditRotate').onclick=()=>{it.rotation=((Number(it.rotation)||0)+90)%360;close();render();};};
  window.drawOpenLengthEditor=function(){const it=selected(); if(!it)return appAlert(msg('Selecione uma linha primeiro.','Select a side first.')); if(typeof closeAppDialog==='function')closeAppDialog(); const cur=feet(it.a,it.b).toFixed(2); const m=document.createElement('div'); m.id='appCustomDialog'; m.innerHTML=`<div class="app-dialog-backdrop" style="position:fixed;inset:0;background:rgba(15,23,42,.48);z-index:99998"></div><div class="app-dialog-card" style="position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,420px);background:#fff;color:#17212b;border-radius:22px;padding:22px;z-index:99999;box-shadow:0 24px 70px rgba(0,0,0,.28)"><div style="font-size:22px;font-weight:900;margin-bottom:8px">${msg('Editar tamanho da linha','Edit side length')}</div><div style="font-size:15px;color:#64748b;margin-bottom:14px">${msg('Digite o tamanho correto em pés. Ex.: 6.5 ou 6 ft 3 in.','Enter the correct size in feet. Example: 6.5 or 6 ft 3 in.')}</div><label style="font-weight:900">${msg('Comprimento','Length')}</label><input id="drawEditLenInput" type="text" inputmode="decimal" value="${cur}" style="width:100%;box-sizing:border-box;margin:8px 0 14px;padding:14px;border:1px solid #cbd5e1;border-radius:14px;font-size:22px;font-weight:800"><div id="drawEditLenErr" style="min-height:20px;color:#b91c1c;font-weight:800;margin-bottom:10px"></div><div style="display:flex;gap:10px;justify-content:flex-end"><button id="drawEditCancel" class="secondary" type="button">${msg('Cancelar','Cancel')}</button><button id="drawEditSave" class="primary" type="button">${msg('Salvar','Save')}</button></div></div>`; document.body.appendChild(m); const close=()=>{try{m.remove()}catch(e){}}; m.querySelector('.app-dialog-backdrop').onclick=close; m.querySelector('#drawEditCancel').onclick=close; const save=()=>{const val=m.querySelector('#drawEditLenInput').value; const n=parseLen(val); if(!isFinite(n)||n<=0){m.querySelector('#drawEditLenErr').textContent=msg('Digite um valor válido.','Enter a valid value.');return} window.drawSetSelectedLength(n); close();}; m.querySelector('#drawEditSave').onclick=save; m.querySelector('#drawEditLenInput').onkeydown=e=>{if(e.key==='Enter')save()}; setTimeout(()=>m.querySelector('#drawEditLenInput').focus(),50);};
  window.drawSetSelectedLength=function(v){const it=selected(); if(!it)return; const len=(typeof v==='number')?v:parseLen(v); if(!isFinite(len)||len<=0)return; const cur=Math.hypot(it.b.x-it.a.x,it.b.y-it.a.y)||1, target=len*scale(); it.b.x=it.a.x+(it.b.x-it.a.x)*target/cur; it.b.y=it.a.y+(it.b.y-it.a.y)*target/cur; render()};
  window.drawNudge=function(delta){const it=selected(); if(!it)return appAlert(msg('Selecione um lado primeiro.','Select a side first.')); window.drawSetSelectedLength(Math.max(.1,feet(it.a,it.b)+Number(delta||0)))};
  window.drawDeleteSelected=function(){
    const ix=Number(state.selected);
    if(!(ix>=0) || !state.items[ix])return appAlert(msg('Selecione um item primeiro.','Select an item first.'));
    const it=state.items[ix];
    const doDelete=function(){
      if(it && it.beam){
        state.items=state.items.filter(q=>q!==it && q.beamRef!==it);
      }else{
        const cur=state.items.indexOf(it);
        if(cur>=0)state.items.splice(cur,1);
      }
      state.selected=-1; state.drag=null; state.start=null; state.preview=null; state.connect=false; state.connectFrom=null;
      render();
      status(msg('Item excluído.','Item deleted.'));
    };
    if(typeof appConfirm==='function')appConfirm(msg('Excluir o item selecionado?','Delete selected item?'),doDelete);
    else doDelete();
  };
  window.drawSetLineColor=function(color){
    color=String(color||'#111827'); window.DBPRO_DRAW_LINE_COLOR=color;
    try{localStorage.setItem('dbproDrawLineColor',color)}catch(e){}
    const it=selected();
    if(it && it.type==='side' && !it.beam && !it.dimension) it.lineColor=color;
    render(); status(msg('Cor da linha atualizada.','Line color updated.'));
  };
  window.drawSetLineWidth=function(width){
    width=Math.max(1,Math.min(8,Number(width)||2.3)); window.DBPRO_DRAW_LINE_WIDTH=width;
    try{localStorage.setItem('dbproDrawLineWidth',String(width))}catch(e){}
    const it=selected();
    if(it && it.type==='side' && !it.beam && !it.dimension) it.lineWidth=width;
    render(); status(msg('Espessura da linha atualizada.','Line thickness updated.'));
  };
  /* P84.27.26: a ready-made deck shape with the real measurements (feet). The house side is the top edge.
     kind: rect | L | cut. o = {w,d,nw,nd,side,c} */
  window.drawAddSizedShape=function(kind,o){
    const c=canvas();if(!c)return false;o=o||{};
    const sc=scale(),W=Number(o.w)*sc,D=Number(o.d)*sc;if(!(W>0&&D>0))return false;
    /* zoom out until the deck (with room for a stair below it) fits the visible part of the grid,
       then place it near the top, centred, and scroll the grid sideways to show it */
    const v=c.closest('.dbpro-canvas-viewport'),LW=logicalWidth(c);
    const fac=()=>{const r=c.getBoundingClientRect();return r.width>0?r.width/LW:1};
    const box=()=>{if(!v)return {w:320,h:480};const r=v.getBoundingClientRect();return {w:Math.max(160,Math.min(r.right,window.innerWidth)-Math.max(r.left,0)),h:Math.max(200,Math.min(r.bottom,window.innerHeight)-Math.max(r.top,0))}};
    for(let k=0;k<5;k++){const f0=fac(),bx=box();if(W*f0<=bx.w*.84&&(D+7*sc)*f0<=bx.h*.95)break;if(!window.drawZoomBy(-1))break;if(Math.abs(fac()-f0)<.001)break}
    const fz=fac(),x=Math.round(LW/2-W/2),y=Math.round(Math.max(sc*1.5,44/fz));let P;
    const centre=()=>{try{if(!v)return;const r=c.getBoundingClientRect(),vr=v.getBoundingClientRect();v.scrollLeft=Math.max(0,(LW/2)*(r.width/LW)-vr.width/2)}catch(_){}};
    setTimeout(centre,60);setTimeout(centre,420);
    if(kind==='L'){const nw=Math.min(W-sc,Math.max(sc,Number(o.nw)*sc||W/2)),nd=Math.min(D-sc,Math.max(sc,Number(o.nd)*sc||D/2));
      P=o.side==='left'?[[0,0],[W,0],[W,D],[nw,D],[nw,D-nd],[0,D-nd]]:[[0,0],[W,0],[W,D-nd],[W-nw,D-nd],[W-nw,D],[0,D]]}
    else if(kind==='cut'){const q=Math.min(Math.min(W/2,D)-sc*.5,Math.max(sc*.5,Number(o.c)*sc||2*sc));P=[[0,0],[W,0],[W,D-q],[W-q,D],[q,D],[0,D-q]]}
    else P=[[0,0],[W,0],[W,D],[0,D]];
    state.redo=[];
    for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];state.items.push({type:'side',a:{x:x+a[0],y:y+a[1]},b:{x:x+b[0],y:y+b[1]},fascia:true,rail:false})}
    state.selected=-1;render();return true;
  };
  /* ================= P84.27.30: deck frame by the code =================
     Spans from the 2021 IRC: Table R507.6 (joists and their cantilever) and Table R507.5(1) (beams),
     40 psf live + 10 psf dead load, No. 2 lumber, wet service. Values in inches.
     Assumptions, stated to the user: the house is on the top edge with a ledger; joists run out from the house. */
  const SPAN_J={ /* [12 in, 16 in, 24 in on centre] */
    SP:{'2x6':[119,108,91],'2x8':[157,142,116],'2x10':[194,168,137],'2x12':[216,198,160]},
    DF:{'2x6':[114,100,82],'2x8':[150,133,109],'2x10':[188,163,133],'2x12':[216,189,154]}};
  const CANT_J={ /* max cantilever by joist back span 4,6,8,10,12,14,16,18 ft; 0 = not permitted */
    SP:{'2x6':[12,18,17,0,0,0,0,0],'2x8':[12,18,24,30,27,0,0,0],'2x10':[12,18,24,30,36,40,40,0],'2x12':[12,18,24,30,36,42,48,49]},
    DF:{'2x6':[12,18,16,0,0,0,0,0],'2x8':[12,18,24,27,24,0,0,0],'2x10':[12,18,24,30,36,39,0,0],'2x12':[12,18,24,30,36,42,47,47]}};
  const SPAN_B={ /* max beam span between posts by effective joist span 6,8,10,12,14,16,18 ft */
    SP:{'2-2x8':[105,91,81,74,69,64,60],'2-2x10':[124,108,96,88,81,76,72],'2-2x12':[146,127,113,103,96,89,84],'3-2x8':[131,114,102,93,86,80,76],'3-2x10':[156,134,120,110,102,95,90],'3-2x12':[183,159,142,129,120,112,106]},
    DF:{'2-2x8':[98,85,76,69,62,56,52],'2-2x10':[120,103,93,84,78,72,66],'2-2x12':[139,120,107,98,91,85,80],'3-2x8':[123,106,95,87,80,75,71],'3-2x10':[150,130,116,106,98,92,86],'3-2x12':[174,151,135,123,114,107,101]}};
  const STRUCT_KEY='dbp27StructureV1';
  function structCfg(){const d={species:'SP',joist:'2x10',spacing:16,beam:'2-2x10'};try{const v=JSON.parse(localStorage.getItem(STRUCT_KEY)||'{}');Object.keys(d).forEach(k=>{if(v[k]!=null)d[k]=v[k]})}catch(_){}
    if(!SPAN_J[d.species])d.species='SP';if(!SPAN_J[d.species][d.joist])d.joist='2x10';if([12,16,24].indexOf(Number(d.spacing))<0)d.spacing=16;if(!SPAN_B[d.species][d.beam])d.beam='2-2x10';d.spacing=Number(d.spacing);return d}
  function structSave(c){try{localStorage.setItem(STRUCT_KEY,JSON.stringify(c))}catch(_){}}
  function maxJoistFt(c){return SPAN_J[c.species][c.joist][[12,16,24].indexOf(c.spacing)]/12}
  /* cantilever allowed past the last beam for a given back span (ft): table column at or below the back span, never more than 1/4 of it */
  function maxCantFt(c,back){if(!(back>0))return 0;const t=CANT_J[c.species][c.joist];let v;if(back<4)v=back*12/4;else{const i=Math.min(7,Math.floor((back-4)/2+1e-9));v=t[i];if(!v)return 0;const up=t[Math.min(7,i+1)];if(back>4+i*2+1e-9&&!up)return 0}return Math.min(v,back*12/4)/12}
  /* beam span between posts for an effective joist span (ft): next table column up, so it is never optimistic */
  function maxBeamFt(c,je){const t=SPAN_B[c.species][c.beam];if(je>18+1e-9)return 0;const i=Math.max(0,Math.min(6,Math.ceil((je-6)/2-1e-9)));return t[i]/12}
  function structOutline(){
    let sides=state.items.filter(q=>q&&q.type==='side'&&!q.beam&&!q.dimension&&!q.joist&&!q.auto&&!q.autoStructure&&q.a&&q.b).map(q=>({a:{x:q.a.x,y:q.a.y},b:{x:q.b.x,y:q.b.y}}));
    try{if(typeof window.dbproUnionOutline==='function'){const u=window.dbproUnionOutline(sides);if(u&&u.merged&&u.sides.length>=3)sides=u.sides}}catch(_){}
    return sides;
  }
  /* depth zones: stretches of the width where the deck runs the same distance out from the house */
  function structZones(){
    const sides=structOutline(),sc=scale();if(sides.length<3)return null;
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;sides.forEach(q=>[q.a,q.b].forEach(p=>{x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y)}));
    const square=sides.every(q=>Math.abs(q.a.x-q.b.x)<3||Math.abs(q.a.y-q.b.y)<3);
    let xs=[x0,x1];sides.forEach(q=>{xs.push(q.a.x,q.b.x)});xs.sort((a,b)=>a-b);xs=xs.filter((v,i)=>i===0||v-xs[i-1]>3);
    const zones=[];
    for(let i=0;i<xs.length-1;i++){
      const xm=(xs[i]+xs[i+1])/2,ys=[];
      sides.forEach(q=>{if((q.a.x>xm)!==(q.b.x>xm)){ys.push(q.a.y+(xm-q.a.x)*(q.b.y-q.a.y)/((q.b.x-q.a.x)||1e-9))}});
      ys.sort((a,b)=>a-b);if(ys.length<2)continue;
      const top=ys[0],bot=ys[ys.length-1]; /* outer limits; an inner courtyard is ignored */
      const z={xa:(xs[i]-x0)/sc,xb:(xs[i+1]-x0)/sc,top:(top-y0)/sc,depth:(bot-top)/sc};
      const p=zones[zones.length-1];
      if(p&&Math.abs(p.top-z.top)<.05&&Math.abs(p.depth-z.depth)<.05&&Math.abs(p.xb-z.xa)<.05)p.xb=z.xb;else zones.push(z);
    }
    return {zones:zones,x0:x0,y0:y0,w:(x1-x0)/sc,d:(y1-y0)/sc,square:square,closed:zones.length>0};
  }
  function postLayout(len,S){ /* posts along a beam of length len (ft) with max spacing S (ft); beam may overhang its end post by 1/4 of the span */
    if(!(S>0)||!(len>0))return {n:0,s:0,e:0};
    let e=Math.min(1,len/6),n=Math.max(2,Math.ceil((len-2*e)/S-1e-9)+1),s=(len-2*e)/(n-1);
    if(e>s/4+1e-9){e=len/(4*(n-1)+2);s=(len-2*e)/(n-1)}
    return {n:n,s:s,e:e};
  }
  window.DBPRO_STRUCT={
    cfg:structCfg,save:structSave,
    tables:{joist:SPAN_J,beam:SPAN_B},
    maxJoist:()=>maxJoistFt(structCfg()),
    plan:function(){
      const c=structCfg(),g=structZones();if(!g||!g.zones.length)return null;
      const mj=maxJoistFt(c),out={cfg:c,maxJoist:mj,geo:g,zones:[],ok:true,notes:[]};
      g.zones.forEach(z=>{
        const D=z.depth,attached=z.top<.2,first=attached?0:Math.min(1,D/6); /* a part that does not touch the house gets a beam at its start */
        const reach=D-first;let n=1,J=reach,cant=0;
        /* fewest beams that keep every joist span within the table, using the cantilever the code allows (2 ft at most) */
        for(n=1;n<=12;n++){
          cant=Math.min(2,reach/5);
          for(let k=0;k<6;k++){const J2=(reach-cant)/n,c2=Math.min(2,maxCantFt(c,J2),J2/4);if(c2>=cant-1e-6)break;cant=c2}
          cant=Math.floor(cant*4+1e-9)/4;if(reach<=1.01)cant=0;
          J=(reach-cant)/n;if(J<=mj+1e-6)break;
        }
        const beams=[];if(!attached)beams.push({at:first,start:true});
        for(let i=1;i<=n;i++)beams.push({at:first+J*i});
        beams.forEach((b,i)=>{
          const prev=i===0?(attached?0:null):beams[i-1].at,next=i<beams.length-1?beams[i+1].at:null;
          const left=prev==null?0:b.at-prev,right=next==null?0:next-b.at,last=next==null;
          let je=(left?.66*left:0)+(right?.66*right:0);
          if(last&&cant>0&&left)je=left; /* joists that cantilever past this beam: the full back span counts */
          b.je=je;b.S=maxBeamFt(c,Math.max(je,.01));b.len=z.xb-z.xa;
          b.posts=postLayout(b.len,b.S);b.ok=b.S>0;if(!b.ok)out.ok=false;
        });
        out.zones.push({xa:z.xa,xb:z.xb,top:z.top,depth:D,attached:attached,span:J,cant:cant,beams:beams});
      });
      if(!g.square)out.notes.push('angled');
      return out;
    },
    /* compare the beams that are drawn with the limits */
    check:function(){
      const c=structCfg(),g=structZones();if(!g||!g.zones.length)return null;
      const sc=scale(),mj=maxJoistFt(c),beams=state.items.filter(q=>q&&q.type==='side'&&q.beam&&q.a&&q.b);
      const res={cfg:c,maxJoist:mj,beams:beams.length,issues:[],angled:false,zones:[]};
      const hb=[];beams.forEach(b=>{if(Math.abs(b.a.y-b.b.y)>4){res.angled=true;return}hb.push({y:((b.a.y+b.b.y)/2-g.y0)/sc,xa:(Math.min(b.a.x,b.b.x)-g.x0)/sc,xb:(Math.max(b.a.x,b.b.x)-g.x0)/sc,ref:b})});
      g.zones.forEach(z=>{
        const mid=(z.xa+z.xb)/2,inz=hb.filter(b=>b.xa<=mid+.01&&b.xb>=mid-.01&&b.y>z.top-.2&&b.y<z.top+z.depth+.2).map(b=>b.y-z.top).sort((a,b)=>a-b);
        const attached=z.top<.2,pts=(attached?[0]:[]).concat(inz),zr={xa:z.xa,xb:z.xb,depth:z.depth,spans:[],cant:0};
        if(!inz.length){res.issues.push({k:'nobeam',xa:z.xa,xb:z.xb,depth:z.depth});res.zones.push(zr);return}
        if(!attached&&inz[0]>1.5)res.issues.push({k:'nostart',xa:z.xa,xb:z.xb});
        for(let i=1;i<pts.length;i++){const sp=pts[i]-pts[i-1];zr.spans.push(sp);if(sp>mj+.02)res.issues.push({k:'span',xa:z.xa,xb:z.xb,span:sp,max:mj})}
        const last=pts[pts.length-1],cant=z.depth-last,back=pts.length>1?last-pts[pts.length-2]:0,allow=Math.max(maxCantFt(c,back),0);zr.cant=cant;
        if(cant>allow+.08&&cant>.34)res.issues.push({k:'cant',xa:z.xa,xb:z.xb,cant:cant,allow:allow,back:back});
        res.zones.push(zr);
      });
      /* posts along each drawn beam */
      hb.forEach(b=>{
        const fs=state.items.filter(q=>q&&q.type==='footing'&&Math.abs(((q.y-g.y0)/sc)-b.y)<3.2&&(q.x-g.x0)/sc>=b.xa-.3&&(q.x-g.x0)/sc<=b.xb+.3).map(q=>(q.x-g.x0)/sc).sort((x,y)=>x-y);
        if(fs.length<2){res.issues.push({k:'posts',n:fs.length});return}
        let gap=0;for(let i=1;i<fs.length;i++)gap=Math.max(gap,fs[i]-fs[i-1]);
        /* effective joist span is not known per beam here without the zone, so use the worst zone span under this beam */
        let je=0;res.zones.forEach(z=>{if(z.xa<b.xb&&z.xb>b.xa){const w=Math.max.apply(null,z.spans.concat([0]));je=Math.max(je,z.cant>0?w:w*.66)}});
        const S=maxBeamFt(c,Math.max(je,.01));
        if(S>0&&gap>S+.08)res.issues.push({k:'postgap',gap:gap,max:S});
        if(!(S>0))res.issues.push({k:'beamsize'});
      });
      res.ok=!res.issues.length&&!res.angled&&beams.length>0;
      return res;
    },
    /* put the planned beams and posts in the drawing, replacing the beams that are there */
    apply:function(){
      const pl=window.DBPRO_STRUCT.plan();if(!pl)return false;
      const sc=scale(),g=pl.geo,old=state.items.filter(q=>q&&q.type==='side'&&q.beam);
      state.items=state.items.filter(q=>!(q&&((q.type==='side'&&q.beam)||((q.type==='footing'||q.type==='dim')&&q.auto&&old.indexOf(q.beamRef)>=0)||(q.type==='footing'&&q.code))));
      const parts=pl.cfg.beam.split('-'),plies=Number(parts[0]),size=parts[1];
      pl.zones.forEach(z=>z.beams.forEach(b=>{
        if(!(b.len>=1.5))return;
        const y=g.y0+(z.top+b.at)*sc,xa=g.x0+z.xa*sc,xb=g.x0+z.xb*sc;
        const beam={type:'side',a:{x:xa,y:y},b:{x:xb,y:y},beam:true,fascia:false,rail:false,size:size,plies:plies,beamType:'drop',autoDetailed:true,code:true};
        state.items.push(beam);
        for(let k=0;k<b.posts.n;k++){const x=xa+(b.posts.e+b.posts.s*k)*sc;state.items.push({type:'footing',x:x,y:y,dia:16,depth:36,post:'6x6',label:'#'+(state.items.filter(q=>q.type==='footing').length+1),auto:true,code:true,beamRef:beam})}
      }));
      state.redo=[];state.selected=-1;render();return true;
    }
  };
  /* P84.27.34: framing that the decking pattern needs - picture frame (border) and breaker board (divider).
     Nothing is stored in the drawing: it is worked out from the outline every time, so it always follows the deck.
     Detail used (maker guides): where the border runs along the joists, two extra joists side by side under the seam
     (one under the inner edge of the border, one under the ends of the field boards) and blocks every 16 in back to the rim;
     where the border crosses the joists at an angle, blocking between the joists under the seam; a flat block under each mitre.
     Breaker board: two extra joists 6 in apart with blocks every 16 in between them. */
  /* P84.27.38: inspection numbers taken from the drawing (2021 IRC R507, 40 psf live + 10 psf dead, 1,500 psf soil).
     Ledger fastener spacing: Table R507.9.1.3(1), joist span up to 6, 8, 10, 12, 14, 16, 18 ft.
     Footing size: Table R507.3.1 rows [tributary sq ft, square side, round diameter, thickness], inches. */
  const LEDGER_SP={lag:[30,23,18,15,13,11,10],bolt:[36,36,34,29,24,21,19],bolt1:[36,36,29,24,21,18,16]};
  const FOOT_TB=[[5,7,8,6],[20,10,12,6],[40,14,16,6],[60,17,19,6],[80,20,22,7],[100,22,25,8],[120,24,27,9],[140,26,29,10],[160,28,31,11]];
  function structInspect(){
    const sides=structOutline(),sc=scale(),cfg=structCfg(),out={ok:false,cfg:cfg};
    if(sides.length<3)return out;
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;sides.forEach(q=>[q.a,q.b].forEach(p=>{x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y)}));
    const W=(x1-x0)/sc,D=(y1-y0)/sc,eps=sc*.15;
    function depthAt(x){let m=y0;sides.forEach(q=>{if((q.a.x>x)!==(q.b.x>x)){const y=q.a.y+(x-q.a.x)*(q.b.y-q.a.y)/((q.b.x-q.a.x)||1e-9);if(y>m)m=y}});return m}
    let ledger=0;sides.forEach(q=>{if(Math.abs(q.a.y-y0)<eps&&Math.abs(q.b.y-y0)<eps)ledger+=Math.abs(q.b.x-q.a.x)/sc});
    const beams=state.items.filter(q=>q&&q.type==='side'&&q.beam&&q.a&&q.b).map(q=>({xa:Math.min(q.a.x,q.b.x),xb:Math.max(q.a.x,q.b.x),y:(q.a.y+q.b.y)/2,flat:Math.abs(q.a.y-q.b.y)<=Math.abs(q.a.x-q.b.x)})).filter(b=>b.flat);
    const foots=state.items.filter(q=>q&&q.type==='footing'&&isFinite(q.x)&&isFinite(q.y));
    const jdrawn=state.items.filter(q=>q&&q.type==='side'&&q.joist&&q.a&&q.b),sp=Math.max(8,Number((jdrawn[0]||{}).spacingIn)||Number(cfg.spacing)||16);
    const joists=jdrawn.length?jdrawn.length+2:Math.max(2,Math.round(W*12/sp)+1);
    let ties=0;beams.forEach(b=>{ties+=jdrawn.length?jdrawn.filter(j=>{const x=(j.a.x+j.b.x)/2;return x>b.xa-eps&&x<b.xb+eps&&Math.min(j.a.y,j.b.y)<b.y+eps&&Math.max(j.a.y,j.b.y)>b.y-eps}).length+2:Math.max(2,Math.round((b.xb-b.xa)/sc*12/sp)+1)});
    const first=beams.length?Math.min.apply(null,beams.map(b=>(b.y-y0)/sc)):D;
    /* deck area carried by each post: half way to the next post each side (plus the beam overhang) x half way back to the house or previous beam plus half way to the next beam, or all of the cantilever */
    let maxTrib=0;const tribs=[];
    foots.forEach(f=>{let b=null;beams.forEach(q=>{if(Math.abs(f.y-q.y)<sc*.5&&f.x>q.xa-sc*.5&&f.x<q.xb+sc*.5)b=q});if(!b)return;
      const row=foots.filter(g=>Math.abs(g.y-b.y)<sc*.5&&g.x>b.xa-sc*.5&&g.x<b.xb+sc*.5).map(g=>g.x).sort((m,n)=>m-n),i=row.indexOf(f.x);
      const left=i>0?(f.x-row[i-1])/2:Math.max(0,f.x-b.xa),right=i<row.length-1?(row[i+1]-f.x)/2:Math.max(0,b.xb-f.x);
      let prev=y0,next=null;beams.forEach(q=>{if(q===b||f.x<q.xa-eps||f.x>q.xb+eps)return;if(q.y<b.y-eps&&q.y>prev)prev=q.y;if(q.y>b.y+eps&&(next===null||q.y<next))next=q.y});
      const back=(b.y-prev)/2,front=next!==null?(next-b.y)/2:Math.max(0,depthAt(f.x)-b.y),a=((left+right)/sc)*((back+front)/sc);tribs.push(a);if(a>maxTrib)maxTrib=a});
    let foot=null;if(maxTrib>0){for(let i=0;i<FOOT_TB.length;i++){if(maxTrib<=FOOT_TB[i][0]+1e-6){foot=FOOT_TB[i];break}}}
    const si=first<=6?0:first<=8?1:first<=10?2:first<=12?3:first<=14?4:first<=16?5:first<=18?6:-1;
    function cnt(k){return si<0||ledger<=0?0:Math.max(2,Math.ceil(ledger*12/LEDGER_SP[k][si])+1)}
    const stairs=state.items.filter(q=>q&&q.type==='stair');let deckIn=0;stairs.forEach(s=>{const h=Number(s.deckHeight)||0;if(h>deckIn)deckIn=h});
    return {ok:true,cfg:cfg,w:W,d:D,ledgerFt:ledger,firstSpan:first,spanOver:si<0,
      ledger:si<0?null:{lag:LEDGER_SP.lag[si],bolt:LEDGER_SP.bolt[si],bolt1:LEDGER_SP.bolt1[si],nLag:cnt('lag'),nBolt:cnt('bolt'),nBolt1:cnt('bolt1')},
      joists:joists,joistsDrawn:jdrawn.length>0,hangers:ledger>0?joists:0,ties:ties,beams:beams.length,posts:foots.length,
      maxTrib:maxTrib,footing:foot,tribOver:maxTrib>160,deckIn:deckIn,stairs:stairs.length,lateral:ledger>0?2:0};
  }
  const PREP_KEY='dbp27DeckPrepV1';
  function prepCfg(){const d={pf:0,div:0};try{const v=JSON.parse(localStorage.getItem(PREP_KEY)||'{}');[['pf'],['div']].forEach(k=>{const n=Number(v[k[0]]);if(n===0||n===1||n===2)d[k[0]]=n})}catch(_){}return d}
  function prepSave(v){const c=prepCfg();if(v){['pf','div'].forEach(k=>{const n=Number(v[k]);if(n===0||n===1||n===2)c[k]=n})}try{localStorage.setItem(PREP_KEY,JSON.stringify(c))}catch(_){}try{render()}catch(_){}return c}
  function prepPlan(){
    const c=prepCfg(),sides=structOutline(),sc=scale();
    const out={cfg:c,empty:true,sc:sc,x0:0,y0:0,joists:[],blocks:[],lines:[],corners:[],strips:[],breakers:[],tot:{joists:0,joistFt:0,joistMax:0,blocks:0,lineFt:0,corners:0,pfFt:0,divFt:0,divs:0}};
    if(sides.length<3)return out;
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;sides.forEach(q=>[q.a,q.b].forEach(p=>{x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y)}));
    out.x0=x0;out.y0=y0;out.w=(x1-x0)/sc;out.d=(y1-y0)/sc;
    if(!c.pf&&!c.div)return out;
    out.empty=false;
    const js=state.items.filter(q=>q&&q.type==='side'&&q.joist&&q.a&&q.b);let v=0,h=0;js.forEach(q=>{if(Math.abs(q.a.x-q.b.x)<=Math.abs(q.a.y-q.b.y))v++;else h++});
    const vert=!(h>v);out.vert=vert;
    const IN=sc/12;
    function inside(p){let cr=0;sides.forEach(q=>{if((q.a.y>p.y)!==(q.b.y>p.y)){const ix=q.a.x+(p.y-q.a.y)*(q.b.x-q.a.x)/((q.b.y-q.a.y)||1e-9);if(ix>p.x)cr++}});return cr%2===1}
    function clip(a,b){const rx=b.x-a.x,ry=b.y-a.y,ts=[0,1];sides.forEach(q=>{const sx=q.b.x-q.a.x,sy=q.b.y-q.a.y,den=rx*sy-ry*sx;if(Math.abs(den)<1e-9)return;const dx=q.a.x-a.x,dy=q.a.y-a.y,t=(dx*sy-dy*sx)/den,u=(dx*ry-dy*rx)/den;if(t>-1e-7&&t<1+1e-7&&u>-1e-7&&u<1+1e-7)ts.push(Math.max(0,Math.min(1,t)))});
      ts.sort((m,n)=>m-n);const segs=[];for(let i=0;i<ts.length-1;i++){const t0=ts[i],t1=ts[i+1];if(t1-t0<1e-6)continue;const tm=(t0+t1)/2;if(inside({x:a.x+rx*tm,y:a.y+ry*tm})){const s={a:{x:a.x+rx*t0,y:a.y+ry*t0},b:{x:a.x+rx*t1,y:a.y+ry*t1}};const p=segs[segs.length-1];if(p&&Math.hypot(p.b.x-s.a.x,p.b.y-s.a.y)<.5)p.b=s.b;else segs.push(s)}}return segs}
    function ft(s){return Math.hypot(s.b.x-s.a.x,s.b.y-s.a.y)/sc}
    function addJoist(a,b){clip(a,b).forEach(s=>{const L=ft(s);if(L<.4)return;out.joists.push(s);out.tot.joists++;out.tot.joistFt+=L;out.tot.joistMax=Math.max(out.tot.joistMax,L)})}
    if(c.pf){
      const BW=5.5*IN,seam=(5.5*c.pf+.19*(c.pf-1)-1)*IN;
      sides.forEach(q=>{
        const dx=q.b.x-q.a.x,dy=q.b.y-q.a.y,L=Math.hypot(dx,dy);if(L<2)return;
        if(Math.abs(q.a.y-y0)<2&&Math.abs(q.b.y-y0)<2)return; /* house edge: no border there */
        let nx=-dy/L,ny=dx/L;const mid={x:(q.a.x+q.b.x)/2,y:(q.a.y+q.b.y)/2};if(!inside({x:mid.x+nx*2,y:mid.y+ny*2})){nx=-nx;ny=-ny}
        out.tot.pfFt+=L/sc*c.pf;
        for(let r=0;r<c.pf;r++){const o0=(r*5.69-1)*IN,o1=o0+BW;out.strips.push([{x:q.a.x+nx*o0,y:q.a.y+ny*o0},{x:q.b.x+nx*o0,y:q.b.y+ny*o0},{x:q.b.x+nx*o1,y:q.b.y+ny*o1},{x:q.a.x+nx*o1,y:q.a.y+ny*o1}])}
        const along=vert?Math.abs(dx)<L*.02:Math.abs(dy)<L*.02,across=vert?Math.abs(dy)<L*.02:Math.abs(dx)<L*.02;
        if(across)return; /* the border crosses every joist here: already supported */
        function off(o){return [{x:q.a.x+nx*o,y:q.a.y+ny*o},{x:q.b.x+nx*o,y:q.b.y+ny*o}]}
        if(along){
          [seam-1*IN,seam+1*IN].forEach(o=>{const e=off(o);addJoist(e[0],e[1])});
          const step=16*IN,inner=seam-1.75*IN;if(inner>1.5*IN)for(let s=step/2;s<L;s+=step){const p={x:q.a.x+dx*s/L,y:q.a.y+dy*s/L};const b0={x:p.x+nx*.75*IN,y:p.y+ny*.75*IN},b1={x:p.x+nx*inner,y:p.y+ny*inner};if(inside({x:(b0.x+b1.x)/2,y:(b0.y+b1.y)/2})){out.blocks.push({a:b0,b:b1});out.tot.blocks++}}
        }else{
          const e=off(seam);clip(e[0],e[1]).forEach(s=>{const l=ft(s);if(l<.3)return;out.lines.push(s);out.tot.lineFt+=l});
        }
      });
      /* one flat block under each corner of the border (not on the house edge) */
      const seen=[];sides.forEach(q=>[q.a,q.b].forEach(p=>{if(Math.abs(p.y-y0)<2)return;if(seen.some(s=>Math.hypot(s.x-p.x,s.y-p.y)<2))return;seen.push(p);
        let cx=0,cy=0;[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(d=>{if(inside({x:p.x+d[0]*3*IN,y:p.y+d[1]*3*IN})){cx+=d[0];cy+=d[1]}});const cl=Math.hypot(cx,cy);if(cl<.5)return;
        out.corners.push({a:{x:p.x,y:p.y},b:{x:p.x+cx/cl*9*IN*c.pf,y:p.y+cy/cl*9*IN*c.pf}});out.tot.corners++}));
    }
    if(c.div){
      for(let k=1;k<=c.div;k++){
        const f=k/(c.div+1),A=vert?{x:x0+(x1-x0)*f,y:y0-10}:{x:x0-10,y:y0+(y1-y0)*f},B=vert?{x:A.x,y:y1+10}:{x:x1+10,y:A.y},ox=vert?3*IN:0,oy=vert?0:3*IN;
        addJoist({x:A.x-ox,y:A.y-oy},{x:B.x-ox,y:B.y-oy});addJoist({x:A.x+ox,y:A.y+oy},{x:B.x+ox,y:B.y+oy});
        clip(A,B).forEach(s=>{const l=ft(s);if(l<.4)return;out.breakers.push(s);out.tot.divFt+=l;const n=Math.max(1,Math.floor(l*12/16));
          for(let i=0;i<n;i++){const t=(i+.5)/n,p={x:s.a.x+(s.b.x-s.a.x)*t,y:s.a.y+(s.b.y-s.a.y)*t};out.blocks.push({a:{x:p.x-(vert?2.25*IN:0),y:p.y-(vert?0:2.25*IN)},b:{x:p.x+(vert?2.25*IN:0),y:p.y+(vert?0:2.25*IN)}});out.tot.blocks++}});
        out.tot.divs++;
      }
    }
    return out;
  }
  function paintDeckPrep(ctx){
    let p;try{p=prepPlan()}catch(_){return}
    if(!p||p.empty)return;
    ctx.save();ctx.setLineDash([]);
    ctx.fillStyle='rgba(224,120,0,.13)';
    p.strips.forEach(s=>{ctx.beginPath();ctx.moveTo(s[0].x,s[0].y);for(let i=1;i<4;i++)ctx.lineTo(s[i].x,s[i].y);ctx.closePath();ctx.fill()});
    const bw=2.75*p.sc/12;p.breakers.forEach(s=>{const dx=s.b.x-s.a.x,dy=s.b.y-s.a.y,L=Math.hypot(dx,dy)||1,nx=-dy/L*bw,ny=dx/L*bw;ctx.beginPath();ctx.moveTo(s.a.x+nx,s.a.y+ny);ctx.lineTo(s.b.x+nx,s.b.y+ny);ctx.lineTo(s.b.x-nx,s.b.y-ny);ctx.lineTo(s.a.x-nx,s.a.y-ny);ctx.closePath();ctx.fill()});
    ctx.strokeStyle='#E07800';ctx.lineCap='butt';
    ctx.lineWidth=1.3;p.joists.forEach(s=>{ctx.beginPath();ctx.moveTo(s.a.x,s.a.y);ctx.lineTo(s.b.x,s.b.y);ctx.stroke()});
    ctx.lineWidth=1;p.blocks.concat(p.corners).forEach(s=>{ctx.beginPath();ctx.moveTo(s.a.x,s.a.y);ctx.lineTo(s.b.x,s.b.y);ctx.stroke()});
    ctx.setLineDash([4,3]);ctx.lineWidth=1.3;p.lines.forEach(s=>{ctx.beginPath();ctx.moveTo(s.a.x,s.a.y);ctx.lineTo(s.b.x,s.b.y);ctx.stroke()});
    ctx.restore();
  }
  try{if(window.DBPRO_STRUCT)window.DBPRO_STRUCT.inspect=structInspect}catch(_){}
  /* footings placed by the code get the diameter the footing table asks for, not a fixed 16 in */
  try{if(window.DBPRO_STRUCT&&!window.DBPRO_STRUCT.__footFix){const _ap=window.DBPRO_STRUCT.apply;window.DBPRO_STRUCT.__footFix=1;window.DBPRO_STRUCT.apply=function(){const r=_ap.apply(this,arguments);try{const i=structInspect();if(i.ok&&i.footing){state.items.forEach(q=>{if(q&&q.type==='footing'&&q.code&&Number(q.dia)<i.footing[2])q.dia=i.footing[2]});render()}}catch(_){}return r}}}catch(_){}
  window.DBPRO_DECKPREP={cfg:prepCfg,save:prepSave,plan:prepPlan,
    /* the same plan in feet from the top-left corner of the deck, for the 3D and the lists */
    planFt:function(){const p=prepPlan(),f=q=>({x:(q.x-p.x0)/p.sc,y:(q.y-p.y0)/p.sc}),S=l=>l.map(s=>({a:f(s.a),b:f(s.b)}));
      return {cfg:p.cfg,empty:p.empty,joists:S(p.joists),blocks:S(p.blocks),lines:S(p.lines),corners:S(p.corners),breakers:S(p.breakers),strips:p.strips.map(s=>s.map(f)),tot:p.tot}}};
  window.drawSideCount=function(){return state.items.filter(q=>q.type==='side'&&!q.dimension&&!q.joist&&!q.auto&&!q.autoStructure&&!q.beam).length};
  window.drawZoomBy=function(dir){
    const btn=document.querySelector('#drawingPage .dbpro-canvas-nav [data-act="'+(Number(dir)>0?'plus':'minus')+'"]');
    if(btn){btn.click();return true} return false;
  };
  window.drawStraightenSelected=function(){const it=selected(); if(!it)return; it.b=snap(it.a,it.b); render()};
  window.drawToggleSelectedFlag=function(flag){const it=selected(); if(!it)return appAlert(msg('Selecione um lado primeiro.','Select a side first.')); if(flag==='fascia')it.fascia=it.fascia===false; else it.rail=!it.rail; render()};
  window.applyDrawingToEstimate=function(){const sides=state.items.filter(x=>x.type==='side'&&!x.dimension&&!x.joist), stairs=state.items.filter(x=>x.type==='stair').reduce((s,it)=>s+stairSteps(it),0); if(!sides.length && !stairs)return appAlert(msg('Desenhe pelo menos um lado ou uma escada.','Draw at least one side or stair.')); customSides=sides.map((it,i)=>({name:'Draw Side '+(i+1),len:Number(feet(it.a,it.b).toFixed(2)),fascia:it.fascia!==false,rail:!!it.rail})); if(sides.length&&$('shapeMode'))$('shapeMode').value='custom'; if($('customArea')&&Number($('customArea').value||0)===0)$('customArea').value='0'; if(stairs&&$('steps')){$('steps').value=stairs;$('steps').dispatchEvent(new Event('input',{bubbles:true}))} try{lastAutoFascia=null;lastAutoRailing=null;if(sides.length){syncCustomShape();useAutoFascia();useAutoRailing();} calc&&calc();}catch(e){} openMorePage('estimate'); appAlert(msg('Desenho enviado para o orçamento. Escadas atualizadas em Steps.','Drawing sent to estimate. Stairs updated in Steps.'))};
  const oldOpen=window.openMorePage; if(typeof oldOpen==='function'){window.openMorePage=function(page){const r=oldOpen.apply(this,arguments); if(page==='drawing')setTimeout(window.initDrawing,80); return r}}
  document.addEventListener('DOMContentLoaded',()=>setTimeout(window.initDrawing,100)); window.addEventListener('load',()=>setTimeout(window.initDrawing,300));

  window.drawOpenStairPanel=function(){const it=selectedStair();if(!it)return appAlert(msg('Selecione uma escada primeiro.','Select a stair first.'));stairPanelOpenForEdit(it);};
})();

;(()=>{window.DBPRO_BUILD=window.DBPRO_CONFIG.version;document.querySelectorAll('#appVersionBadge').forEach(b=>b.textContent=window.DBPRO_CONFIG.version)})();

/* DB Pro v398 - Line-by-line Undo/Redo */
