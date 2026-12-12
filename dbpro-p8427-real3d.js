/* DB Pro P84.27.44 — realistic 3D view for showing the finished job to a customer.
   Real-time WebGL (three.js, bundled in /vendor) built from the same deck as the drawing:
   deck boards with grain and gaps, picture frame and divider, fascia, frame, posts and footings, stairs and landings,
   railing by type and color, the customer's house (siding, colors, doors, windows, stories), lawn, sun and shadows.
   Opens from the 3D screen ("Realista") and can save or share a picture. */
(function(){
  'use strict';
  if(window.__DBP27_REAL3D__)return;window.__DBP27_REAL3D__=true;
  function lang(){var l='';try{l=(window.__dbproLangChoice&&window.__dbproLangChoice())||''}catch(e){}if(!l)l=document.documentElement.lang||'en';l=String(l).toLowerCase();return l.indexOf('pt')===0?'pt':l.indexOf('es')===0?'es':'en'}
  function T(en,pt,es){var l=lang();return l==='pt'?pt:l==='es'?es:en}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

  /* ---------- house options ---------- */
  var SIDING=[['lap',['Lap siding','Siding horizontal','Siding horizontal']],['dutch',['Dutch lap','Siding dutch lap','Siding dutch lap']],['batten',['Board & batten','Tábua e mata-junta','Tabla y tapajunta']],['shake',['Shingle / shake','Telha de madeira (shake)','Teja de madera (shake)']],['brick',['Brick','Tijolo','Ladrillo']],['stone',['Stone','Pedra','Piedra']],['stucco',['Stucco','Reboco','Estuco']]];
  var COLORS=[['#F4F2EC','White'],['#E9E2D0','Cream'],['#D8CBB0','Beige'],['#B9B4A6','Greige'],['#9AA3A8','Light gray'],['#6E777C','Gray'],['#3F4A54','Navy gray'],['#5B6B5A','Sage'],['#7A8F9E','Blue'],['#8A4B3A','Red'],['#B26B47','Brick'],['#2B2B2B','Charcoal']];
  var TRIM=[['#FFFFFF','White'],['#EDE8DD','Cream'],['#1E2124','Black'],['#4A3C2E','Bronze'],['#6A7078','Gray']];
  var DOORS=[['sliding',['Sliding glass door','Porta de correr de vidro','Puerta corrediza de vidrio']],['french',['French doors','Porta francesa (2 folhas)','Puerta francesa (2 hojas)']],['single',['Single door','Porta simples','Puerta simple']],['none',['No door','Sem porta','Sin puerta']]];
  function hcfg(data){var h=Object.assign({style:'lap',color:'#F4F2EC',trim:'#FFFFFF',door:'sliding',windows:2,stories:2,roof:true,doorAt:50},data.house||{});
    if(!h.style){h.style=({brick:'brick',stucco:'stucco',stone:'stone'})[h.finish]||'lap'}
    if(h.doorType&&!h.door)h.door=h.doorType;return h}

  /* ---------- procedural textures ---------- */
  var TEX={};
  function canvasTex(THREE,key,w,h,draw,rep){
    if(TEX[key])return TEX[key];var c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d');draw(g,w,h);
    var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(rep)t.repeat.set(rep[0],rep[1]);TEX[key]=t;return t;
  }
  function rnd(seed){var s=seed||1;return function(){s=(s*16807)%2147483647;return (s-1)/2147483646}}
  function shade(hex,f){var v=parseInt(String(hex).replace('#',''),16),r=(v>>16)&255,g=(v>>8)&255,b=v&255;function c(x){return Math.max(0,Math.min(255,Math.round(x*f)))}return 'rgb('+c(r)+','+c(g)+','+c(b)+')'}
  function woodTex(THREE,color,key){
    return canvasTex(THREE,'wood'+key,512,64,function(g,w,h){
      var R=rnd(7+key.length);g.fillStyle=color;g.fillRect(0,0,w,h);
      for(var i=0;i<40;i++){var y=R()*h,a=.05+R()*.12;g.strokeStyle=R()>.5?'rgba(0,0,0,'+a+')':'rgba(255,255,255,'+a*.6+')';g.lineWidth=.6+R()*1.6;g.beginPath();g.moveTo(0,y);
        for(var x=0;x<=w;x+=32)g.lineTo(x,y+Math.sin(x/90+i)*2.2+(R()-.5)*1.2);g.stroke()}
      for(var k=0;k<3;k++){var kx=R()*w,ky=R()*h;var gr=g.createRadialGradient(kx,ky,1,kx,ky,9+R()*8);gr.addColorStop(0,'rgba(60,30,10,.35)');gr.addColorStop(1,'rgba(60,30,10,0)');g.fillStyle=gr;g.fillRect(kx-20,ky-20,40,40)}
    });
  }
  function grassTex(THREE){
    return canvasTex(THREE,'grass',256,256,function(g,w,h){var R=rnd(3);g.fillStyle='#5f8f3e';g.fillRect(0,0,w,h);
      for(var i=0;i<7000;i++){var x=R()*w,y=R()*h,l=2+R()*5,c=R();g.strokeStyle=c<.33?'rgba(46,92,28,.55)':c<.66?'rgba(120,165,70,.5)':'rgba(84,128,48,.6)';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.5)*2,y-l);g.stroke()}
    },[110,110]);
  }
  function concreteTex(THREE){return canvasTex(THREE,'conc',256,256,function(g,w,h){var R=rnd(9);g.fillStyle='#b9b6ae';g.fillRect(0,0,w,h);for(var i=0;i<5000;i++){g.fillStyle='rgba('+(R()>.5?255:60)+','+(R()>.5?255:60)+','+(R()>.5?255:60)+','+(R()*.08)+')';g.fillRect(R()*w,R()*h,2,2)}})}
  function sidingTex(THREE,style,color){
    var key='sid'+style+color;
    return canvasTex(THREE,key,512,512,function(g,w,h){var R=rnd(11);g.fillStyle=color;g.fillRect(0,0,w,h);
      if(style==='lap'||style==='dutch'){var n=16;for(var i=0;i<n;i++){var y=i*h/n;var gr=g.createLinearGradient(0,y,0,y+h/n);gr.addColorStop(0,shade(color,.80));gr.addColorStop(style==='dutch'?.35:.12,shade(color,1.02));gr.addColorStop(1,shade(color,.95));g.fillStyle=gr;g.fillRect(0,y,w,h/n)}}
      else if(style==='batten'){for(var x=0;x<w;x+=w/8){g.fillStyle=shade(color,.86);g.fillRect(x,0,6,h);g.fillStyle=shade(color,1.05);g.fillRect(x+6,0,3,h)}}
      else if(style==='shake'){var rows=10;for(var r=0;r<rows;r++){var y0=r*h/rows,x0=-R()*30;while(x0<w){var ww=18+R()*26;g.fillStyle=shade(color,.88+R()*.18);g.fillRect(x0,y0,ww-2,h/rows);g.fillStyle=shade(color,.7);g.fillRect(x0,y0+h/rows-3,ww,3);x0+=ww}}}
      else if(style==='brick'){var bh=h/16,bw=w/6;for(var r2=0;r2<16;r2++){var off=r2%2?bw/2:0;for(var c=-1;c<7;c++){g.fillStyle=shade(color,.8+R()*.3);g.fillRect(c*bw+off+2,r2*bh+2,bw-4,bh-4)}}g.globalCompositeOperation='destination-over';g.fillStyle='#d8d2c6';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'}
      else if(style==='stone'){g.fillStyle='#cfc8bb';g.fillRect(0,0,w,h);for(var i2=0;i2<140;i2++){var sx=R()*w,sy=R()*h,sw=28+R()*60,sh=18+R()*34;g.fillStyle=shade(color,.75+R()*.4);g.beginPath();g.ellipse(sx,sy,sw/2,sh/2,R()*.4,0,7);g.fill()}}
      else{for(var i3=0;i3<9000;i3++){g.fillStyle='rgba('+(R()>.5?255:0)+','+(R()>.5?255:0)+','+(R()>.5?255:0)+','+(R()*.05)+')';g.fillRect(R()*w,R()*h,2,2)}}
    });
  }

  /* ---------- geometry helpers ---------- */
  function clipLine(per,ax,ay,bx,by){
    var rx=bx-ax,ry=by-ay,ts=[0,1];
    per.forEach(function(q){var sx=q.b.x-q.a.x,sy=q.b.y-q.a.y,den=rx*sy-ry*sx;if(Math.abs(den)<1e-9)return;var dx=q.a.x-ax,dy=q.a.y-ay,t=(dx*sy-dy*sx)/den,u=(dx*ry-dy*rx)/den;if(t>-1e-7&&t<1+1e-7&&u>-1e-7&&u<1+1e-7)ts.push(Math.max(0,Math.min(1,t)))});
    ts.sort(function(a,b){return a-b});var out=[];
    for(var i=0;i<ts.length-1;i++){var t0=ts[i],t1=ts[i+1];if(t1-t0<1e-5)continue;var tm=(t0+t1)/2;if(inside(per,ax+rx*tm,ay+ry*tm))out.push([ax+rx*t0,ay+ry*t0,ax+rx*t1,ay+ry*t1])}
    return out;
  }
  function inside(per,x,y){var c=0;per.forEach(function(q){if((q.a.y>y)!==(q.b.y>y)){var ix=q.a.x+(y-q.a.y)*(q.b.x-q.a.x)/((q.b.y-q.a.y)||1e-9);if(ix>x)c++}});return c%2===1}

  var THREE=null,OC=null,BGU=null,loading=null;
  function load(){
    if(THREE)return Promise.resolve();if(loading)return loading;
    var base=new URL('vendor/',document.baseURI).href;
    loading=import(base+'three.module.min.js').then(function(m){THREE=m;return Promise.all([import(base+'OrbitControls.js'),import(base+'BufferGeometryUtils.js')])}).then(function(r){OC=r[0].OrbitControls;BGU=r[1]});
    return loading;
  }

  /* ---------- the scene ---------- */
  var ui=null,ren=null,scene=null,cam=null,ctl=null,raf=0,data=null,H=null,root=null;
  function mat(color,opt){return new THREE.MeshStandardMaterial(Object.assign({color:color,roughness:.8,metalness:0},opt||{}))}
  function boxAt(group,x0,y0,x1,y1,z0,z1,m,rot){
    /* a box from plan points (x0,y0)-(x1,y1) with a thickness given separately */
    var g=new THREE.BoxGeometry(1,1,1),mesh=new THREE.Mesh(g,m);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;
  }
  function beam(group,ax,ay,bx,by,z0,z1,thick,m){
    var L=Math.hypot(bx-ax,by-ay);if(L<.01)return null;var g=new THREE.BoxGeometry(L,z1-z0,thick),mesh=new THREE.Mesh(g,m);
    mesh.position.set((ax+bx)/2,(z0+z1)/2,(ay+by)/2);mesh.rotation.y=-Math.atan2(by-ay,bx-ax);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;
  }
  function post(group,x,y,z0,z1,w,m){var g=new THREE.BoxGeometry(w,z1-z0,w),mesh=new THREE.Mesh(g,m);mesh.position.set(x,(z0+z1)/2,y);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh}

  function build(){
    if(root){scene.remove(root);root.traverse(function(o){if(o.geometry)o.geometry.dispose()})}
    root=new THREE.Group();scene.add(root);
    data=window.dbproDeckSceneData?window.dbproDeckSceneData():null;if(!data||!data.m||data.m.per.length<3)return false;
    H=hcfg(data);
    var m=data.m,per=m.per,W=m.w,D=m.h,dz=Math.max(.5,data.deckIn/12),dc=data.deckColors[data.deckKey]||data.deckColors.cedar,rc=data.railColors[data.railKey]||data.railColors.white,rail=data.rail||{};
    var boardM=[0,1,2,3].map(function(i){var t=woodTex(THREE,dc.top,data.deckKey+i);t.offset.set(i*.23,0);return mat(shade(dc.top,[1,.95,1.04,.9][i]).replace('rgb','rgb'),{map:t,roughness:.72})});
    boardM.forEach(function(mm,i){mm.color.set(['#ffffff','#f2ece6','#fff6ee','#e8e0d8'][i])});
    var sideM=mat(dc.side,{map:woodTex(THREE,dc.side,data.deckKey+'s'),roughness:.75});
    var frameM=mat('#a07d56',{map:woodTex(THREE,'#a8825a','pt'),roughness:.9});
    var railPostM=mat(rc.post,{roughness:.55}),railM=mat(rc.rail,{roughness:.5}),balM=mat(rc.bal,{roughness:.5});
    var thick=1/12,bw=5.5/12,gap=.19/12,topZ=dz,underZ=dz-thick;

    /* deck boards (across the joists: joists run away from the house, boards run along x) */
    var prep=data.prep&&!data.prep.empty?data.prep:null,inset=prep&&prep.strips&&prep.strips.length?0:0;
    var yy=bw/2+.02,row=0,R=rnd(5);
    while(yy<D){
      clipLine(per,-1,yy,W+1,yy).forEach(function(s){
        var x0=s[0],x1=s[2];if(x1-x0<.15)return;
        /* butt joints on long runs, staggered */
        var maxL=16,cuts=[x0];if(x1-x0>maxL){var off=(row%3)*4;for(var cx=x0+maxL-off;cx<x1-1;cx+=maxL)cuts.push(cx)}cuts.push(x1);
        for(var k=0;k<cuts.length-1;k++){var b=beam(root,cuts[k]+.005,yy,cuts[k+1]-.005,yy,underZ,topZ,bw,boardM[Math.floor(R()*4)]);}
      });
      yy+=bw+gap;row++;
    }
    if(prep){prep.strips.forEach(function(s){var a=s[0],b=s[1],c=s[3];var mx=(a.x+b.x)/2,my=(a.y+b.y)/2,wv=Math.hypot(c.x-a.x,c.y-a.y);var ax=a.x+(c.x-a.x)/2,ay=a.y+(c.y-a.y)/2,bx=b.x+(c.x-a.x)/2,by=b.y+(c.y-a.y)/2;beam(root,ax,ay,bx,by,topZ,topZ+.012,wv,boardM[1])});
      (prep.breakers||[]).forEach(function(q){beam(root,q.a.x,q.a.y,q.b.x,q.b.y,topZ,topZ+.012,bw,boardM[3])})}

    /* fascia and frame */
    var jd=Math.max(7.25,Number(String((m.jo[0]||{}).size||'2x10').split('x')[1]||10)*.925)/12;
    per.forEach(function(q){var dx=q.b.x-q.a.x,dy=q.b.y-q.a.y,L=Math.hypot(dx,dy);if(L<.05)return;var nx=-dy/L,ny=dx/L,mx=(q.a.x+q.b.x)/2,my=(q.a.y+q.b.y)/2;if(inside(per,mx+nx*.2,my+ny*.2)){nx=-nx;ny=-ny}
      if(Math.abs(q.a.y)<.05&&Math.abs(q.b.y)<.05&&H.door!=='x'){beam(root,q.a.x,q.a.y+.06,q.b.x,q.b.y+.06,underZ-jd,underZ,.125,frameM);return}
      beam(root,q.a.x+nx*.04,q.a.y+ny*.04,q.b.x+nx*.04,q.b.y+ny*.04,underZ-jd,underZ,.125,frameM);
      beam(root,q.a.x+nx*.11,q.a.y+ny*.11,q.b.x+nx*.11,q.b.y+ny*.11,underZ-jd-.06,topZ-.01,.06,sideM)});
    var jlist=m.jo.length?m.jo:(function(){var o=[];for(var x=16/12;x<W;x+=16/12)clipLine(per,x,-1,x,D+1).forEach(function(s){o.push({a:{x:s[0],y:s[1]},b:{x:s[2],y:s[3]}})});return o})();
    jlist.forEach(function(q){beam(root,q.a.x,q.a.y,q.b.x,q.b.y,underZ-jd,underZ,.125,frameM)});
    var bd=(9.25/12);
    (m.be||[]).forEach(function(q){beam(root,q.a.x,q.a.y,q.b.x,q.b.y,underZ-jd-bd,underZ-jd,.25,frameM)});
    var concM=mat('#bdb9b0',{map:concreteTex(THREE),roughness:.95});
    (m.fo||[]).forEach(function(f){var pz=underZ-jd-((m.be||[]).length?bd:0);post(root,f.x,f.y,0,pz,5.5/12,frameM);
      var cy=new THREE.Mesh(new THREE.CylinderGeometry((f.dia||16)/24,(f.dia||16)/24,.25,24),concM);cy.position.set(f.x,.08,f.y);cy.receiveShadow=true;cy.castShadow=true;root.add(cy)});

    /* stairs (with landings) */
    var stairList=expand(m.stairs||[],topZ,0),openings=[];
    stairList.forEach(function(s){
      if(s.landingBox){var ex=s.b.x-s.a.x,ey=s.b.y-s.a.y,el=Math.hypot(ex,ey)||1,hw=s.width/2;
        beam(root,s.a.x,s.a.y,s.b.x,s.b.y,s.z-thick,s.z,s.width,boardM[2]);beam(root,s.a.x,s.a.y,s.b.x,s.b.y,s.z-thick-jd,s.z-thick,s.width-.2,frameM);
        [[0,1],[0,-1],[1,1],[1,-1]].forEach(function(c){var d=c[0]?el-.25:.25;post(root,s.a.x+ex/el*d+s.lx*c[1]*(hw-.25),s.a.y+ey/el*d+s.ly*c[1]*(hw-.25),0,s.z-thick-jd,3.5/12,frameM)});
        if(rail.enabled!==false){var gh=3;function lp(d,sd){return {x:s.a.x+ex/el*d+s.lx*sd*hw,y:s.a.y+ey/el*d+s.ly*sd*hw}}
          if(s.t!=='front')guard(lp(el,1),lp(el,-1),s.z,s.z,gh);
          [1,-1].forEach(function(sd){var open=(sd===1&&(s.t==='right'||s.t==='both'))||(sd===-1&&(s.t==='left'||s.t==='both'));if(!open){guard(lp(0,sd),lp(el,sd),s.z,s.z,gh);return}var lo=el/2-s.width/2-.15,hi=el/2+s.width/2+.15;if(lo>.5)guard(lp(0,sd),lp(lo,sd),s.z,s.z,gh);if(el-hi>.5)guard(lp(hi,sd),lp(el,sd),s.z,s.z,gh)})}
        return}
      var nx=0,ny=1;if(s.attachNormal){var nl=Math.hypot(s.attachNormal.nx,s.attachNormal.ny)||1;nx=s.attachNormal.nx/nl;ny=s.attachNormal.ny/nl}
      var ax=s.attachPoint?s.attachPoint.x:s.x,ay=s.attachPoint?s.attachPoint.y:s.y,ux=ny,uy=-nx,hw=s.width/2,zt=s.topZ!=null?s.topZ:topZ,zb=s.botZ!=null?s.botZ:0,R2=Math.max(1,s.risers||(s.steps+1)),rise=(zt-zb)/R2,tr=s.tread||10.5/12,n=Math.max(1,R2-1);
      if(!s.sub)openings.push({x:ax,y:ay,w:s.width});
      for(var i=1;i<=n;i++){var d0=(i-1)*tr,d1=i*tr,z=zt-i*rise;
        var cx0=ax+nx*d0,cy0=ay+ny*d0,cx1=ax+nx*d1,cy1=ay+ny*d1;
        [[-.25,.25]].forEach(function(){});
        var mid0={x:(cx0+cx1)/2,y:(cy0+cy1)/2};
        beam(root,mid0.x-ux*hw,mid0.y-uy*hw,mid0.x+ux*hw,mid0.y+uy*hw,z-thick,z,tr+.06,boardM[i%4]);
        beam(root,cx0-ux*hw+nx*.02,cy0-uy*hw+ny*.02,cx0+ux*hw+nx*.02,cy0+uy*hw+ny*.02,z,z+rise-thick,.06,sideM);
      }
      var run=n*tr;[-1,1].forEach(function(sd){var px=ax+ux*sd*(hw-.06),py=ay+uy*sd*(hw-.06);var L=Math.hypot(run,zt-zb),g=new THREE.BoxGeometry(L,11.25/12,.125),me=new THREE.Mesh(g,sideM);me.castShadow=true;
        me.position.set(px+nx*run/2,(zt+zb)/2-.35,py+ny*run/2);var yaw=-Math.atan2(ny,nx);me.rotation.set(0,yaw,0);me.rotateZ(-Math.atan2(zt-zb,run));root.add(me)});
      if(rail.enabled!==false)[-1,1].forEach(function(sd){var a={x:ax+ux*sd*(hw+.05),y:ay+uy*sd*(hw+.05)},b={x:a.x+nx*run,y:a.y+ny*run};guard(a,b,zt,zb+rise,3,true)});
    });

    /* deck railing */
    if(rail.enabled!==false){
      per.forEach(function(q){if(Math.abs(q.a.y)<.15&&Math.abs(q.b.y)<.15)return;
        var dx=q.b.x-q.a.x,dy=q.b.y-q.a.y,L=Math.hypot(dx,dy);if(L<.3)return;var gaps=[];
        openings.forEach(function(o){var t=((o.x-q.a.x)*dx+(o.y-q.a.y)*dy)/(L*L);var px=q.a.x+dx*t,py=q.a.y+dy*t;if(t<-.02||t>1.02||Math.hypot(o.x-px,o.y-py)>.4)return;var h=(o.w/2+.15)/L;gaps.push([Math.max(0,t-h),Math.min(1,t+h)])});
        gaps.sort(function(a,b){return a[0]-b[0]});var cur=0;function P(t){return {x:q.a.x+dx*t,y:q.a.y+dy*t}}
        gaps.forEach(function(g){if(g[0]-cur>.02)guard(P(cur),P(g[0]),topZ,topZ,rail.height||3);cur=Math.max(cur,g[1])});if(1-cur>.02)guard(P(cur),P(1),topZ,topZ,rail.height||3)});
    }
    function guard(a,b,za,zb,h,stair){
      var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy);if(L<.2)return;var type=rail.type||'vinyl',pw=({aluminum:2.5,cable:2.5,rod:2.5,glass:2.5})[type]?2.5/12:4.5/12;
      var cnt=Math.max(1,Math.ceil(L/Math.max(3,rail.postSpacing||6)-1e-6));
      function at(t,dz){return {x:a.x+dx*t,y:a.y+dy*t,z:za+(zb-za)*t+(dz||0)}}
      for(var i=0;i<=cnt;i++){var p=at(i/cnt);post(root,p.x,p.y,p.z,p.z+h+(pw>.3?.2:0),pw,railPostM);if(pw>.3){var cap=new THREE.Mesh(new THREE.BoxGeometry(pw+.08,.06,pw+.08),railM);cap.position.set(p.x,p.z+h+.23,p.y);cap.castShadow=true;root.add(cap)}}
      function railBar(dz,thk,mm){var s0=at(0,dz),s1=at(1,dz),len=Math.hypot(L,s1.z-s0.z),g=new THREE.BoxGeometry(len,thk,thk*1.4),me=new THREE.Mesh(g,mm);me.position.set((s0.x+s1.x)/2,(s0.z+s1.z)/2,(s0.y+s1.y)/2);me.rotation.set(0,-Math.atan2(dy,dx),0);me.rotateZ(Math.atan2(s1.z-s0.z,L));me.castShadow=true;root.add(me)}
      railBar(h,.29,railM);
      if(type==='glass'){var gm=new THREE.MeshStandardMaterial({color:'#cfe6ef',transparent:true,opacity:.3,roughness:.05,depthWrite:false});for(var j=0;j<cnt;j++){var p0=at(j/cnt+.02),p1=at((j+1)/cnt-.02);var gl=Math.hypot(p1.x-p0.x,p1.y-p0.y),pg=new THREE.Mesh(new THREE.BoxGeometry(gl,h-.45,.04),gm);pg.position.set((p0.x+p1.x)/2,(p0.z+p1.z)/2+.25+(h-.45)/2,(p0.y+p1.y)/2);pg.rotation.y=-Math.atan2(dy,dx);pg.rotateZ(Math.atan2(p1.z-p0.z,gl));root.add(pg)}return}
      if(type==='cable'||type==='rod'){var st=(type==='cable'?3:4)/12,nl=Math.max(1,Math.ceil(h/st)-1),cm=type==='cable'?mat('#9aa3aa',{metalness:.8,roughness:.3}):balM;for(var k=1;k<=nl;k++)railBar(h*k/(nl+1),type==='cable'?.015:.04,cm);return}
      railBar(.3,.13,railM);
      var bal=type==='aluminum'?.75/12:type==='wood'?1.5/12:1.3/12,ctr=bal+3.75/12,nb=Math.max(1,Math.ceil(L/ctr));
      var geo=new THREE.BoxGeometry(bal,h-.4,bal),inst=new THREE.InstancedMesh(geo,balM,nb),M4=new THREE.Matrix4();
      for(var b2=1;b2<nb;b2++){var p=at(b2/nb);M4.makeTranslation(p.x,p.z+.3+(h-.4)/2,p.y);inst.setMatrixAt(b2,M4)}M4.makeTranslation(0,-100,0);inst.setMatrixAt(0,M4);inst.castShadow=true;root.add(inst);
    }

    /* house */
    buildHouse(W,D,dz);
    mergeAll();
    if(ren){ren.shadowMap.needsUpdate=true}
    return true;
  }
  /* P84.27.45: one draw call per material instead of one per board - the scene went from ~1,500 pieces to ~25 */
  function mergeAll(){
    if(!BGU)return;root.updateMatrixWorld(true);
    var buckets={},remove=[];
    root.traverse(function(o){if(!o.isMesh||o.isInstancedMesh||!o.geometry||!o.material||Array.isArray(o.material))return;var k=o.material.uuid;(buckets[k]=buckets[k]||{m:o.material,g:[],cast:false}).g.push(o.geometry.clone().applyMatrix4(o.matrixWorld));if(o.castShadow)buckets[k].cast=true;remove.push(o)});
    remove.forEach(function(o){o.parent&&o.parent.remove(o);o.geometry.dispose()});
    Object.keys(buckets).forEach(function(k){var b=buckets[k];var list=b.g.map(function(g){return g.index?g:g});var merged=null;try{merged=BGU.mergeGeometries(list,false)}catch(e){merged=null}
      if(!merged){list.forEach(function(g){var me=new THREE.Mesh(g,b.m);me.castShadow=b.cast;me.receiveShadow=true;root.add(me)});return}
      list.forEach(function(g){g.dispose()});var me=new THREE.Mesh(merged,b.m);me.castShadow=b.cast&&!b.m.transparent;me.receiveShadow=true;root.add(me)});
  }
  function expand(list,topZ,botZ){
    var out=[];(list||[]).forEach(function(s){
      var t=s.stairType,R=Math.max(2,Math.round(Number(s.risers)||s.steps+1));if(!t||t==='straight'||R<4){out.push(s);return}
      var up=Math.min(R-2,Math.max(2,Math.round(Number(s.landUp)||Math.round(R/2)))),low=R-up,W=s.width,Tr=s.tread,len=Math.max(t==='front'?2:W,Number(s.landLen)||Math.max(3,W)),run1=(up-1)*Tr,nx=0,ny=1,ax,ay;
      if(s.attachPoint&&s.attachNormal){var nl=Math.hypot(s.attachNormal.nx,s.attachNormal.ny)||1;nx=s.attachNormal.nx/nl;ny=s.attachNormal.ny/nl;ax=s.attachPoint.x;ay=s.attachPoint.y}else{ax=s.x;ay=s.y}
      var lx=ny,ly=-nx,h=W/2,landZ=botZ+(topZ-botZ)*low/R,mid=run1+len/2;
      function fl(px,py,dx,dy,steps,ris,zt,zb){return {x:px,y:py,width:W,steps:steps,risers:ris,tread:Tr,attachPoint:{x:px,y:py},attachNormal:{nx:dx,ny:dy},topZ:zt,botZ:zb,sub:true}}
      out.push(Object.assign(fl(ax,ay,nx,ny,up-1,up,topZ,landZ),{sub:false}));
      out.push({landingBox:true,a:{x:ax+nx*run1,y:ay+ny*run1},b:{x:ax+nx*(run1+len),y:ay+ny*(run1+len)},width:W,z:landZ,lx:lx,ly:ly,t:t});
      if(t==='right'||t==='both')out.push(fl(ax+nx*mid+lx*h,ay+ny*mid+ly*h,lx,ly,low-1,low,landZ,botZ));
      if(t==='left'||t==='both')out.push(fl(ax+nx*mid-lx*h,ay+ny*mid-ly*h,-lx,-ly,low-1,low,landZ,botZ));
      if(t==='front')out.push(fl(ax+nx*(run1+len),ay+ny*(run1+len),nx,ny,low-1,low,landZ,botZ));
    });return out;
  }
  function buildHouse(W,D,dz){
    if(H.enabled===false)return;
    var g=new THREE.Group();root.add(g);
    var floor=9,stories=Math.max(1,Math.min(3,H.stories||2)),wallH=dz+stories*floor+.8,left=-16,right=W+16,len=right-left,z0=-.35;
    var sid=sidingTex(THREE,H.style,H.color),rep=H.style==='brick'?[len/4,wallH/2.6]:H.style==='stone'?[len/6,wallH/4]:H.style==='batten'?[len/6,1]:H.style==='shake'?[len/5,wallH/3.2]:H.style==='stucco'?[len/8,wallH/8]:[len/8,wallH/5.3];
    sid=sid.clone();sid.needsUpdate=true;sid.repeat.set(rep[0],rep[1]);
    var wall=new THREE.Mesh(new THREE.BoxGeometry(len,wallH,.6),mat('#ffffff',{map:sid,roughness:.85}));wall.position.set((left+right)/2,wallH/2,z0-.3);wall.receiveShadow=true;wall.castShadow=true;g.add(wall);
    var fnd=new THREE.Mesh(new THREE.BoxGeometry(len+.02,Math.max(.6,dz-.6),.64),mat('#a9a59c',{map:concreteTex(THREE),roughness:.95}));fnd.position.set((left+right)/2,Math.max(.6,dz-.6)/2,z0-.3);fnd.receiveShadow=true;g.add(fnd);
    var trimM=mat(H.trim,{roughness:.5});
    [left,right].forEach(function(x){var c=new THREE.Mesh(new THREE.BoxGeometry(.4,wallH,.7),trimM);c.position.set(x,wallH/2,z0-.3);g.add(c)});
    for(var s=1;s<stories;s++){var b=new THREE.Mesh(new THREE.BoxGeometry(len,.35,.7),trimM);b.position.set((left+right)/2,dz+s*floor+.4,z0-.28);g.add(b)}
    if(H.roof!==false){var rf=new THREE.Mesh(new THREE.BoxGeometry(len+2,.5,3),mat('#3b3f44',{roughness:.9}));rf.position.set((left+right)/2,wallH+.25,z0+.6);rf.castShadow=true;g.add(rf);
      var gut=new THREE.Mesh(new THREE.BoxGeometry(len+2,.35,.3),trimM);gut.position.set((left+right)/2,wallH+.1,z0+2.1);g.add(gut);
      var sof=new THREE.Mesh(new THREE.BoxGeometry(len+2,.05,2.4),mat('#f2f2f0'));sof.position.set((left+right)/2,wallH-.02,z0+.9);g.add(sof)}
    var glass=new THREE.MeshStandardMaterial({color:'#9fbfd0',roughness:.1,metalness:.35});
    function windowAt(cx,cy,w,h){var fr=new THREE.Mesh(new THREE.BoxGeometry(w+.5,h+.5,.2),trimM);fr.position.set(cx,cy,z0+.02);g.add(fr);var gl=new THREE.Mesh(new THREE.BoxGeometry(w,h,.05),glass);gl.position.set(cx,cy,z0+.13);g.add(gl);var mu=new THREE.Mesh(new THREE.BoxGeometry(.12,h,.06),trimM);mu.position.set(cx,cy,z0+.17);g.add(mu);var mh=new THREE.Mesh(new THREE.BoxGeometry(w,.12,.06),trimM);mh.position.set(cx,cy,z0+.17);g.add(mh);var sill=new THREE.Mesh(new THREE.BoxGeometry(w+.8,.15,.4),trimM);sill.position.set(cx,cy-h/2-.3,z0+.2);g.add(sill)}
    var dCx=left+len*(Math.max(10,Math.min(90,H.doorAt||50))/100),doorW=H.door==='single'?3:H.door==='french'?5:6,doorH=6.8;
    if(H.door!=='none'){var dfr=new THREE.Mesh(new THREE.BoxGeometry(doorW+.6,doorH+.4,.22),trimM);dfr.position.set(dCx,dz+doorH/2+.05,z0+.02);g.add(dfr);
      if(H.door==='single'){var dd=new THREE.Mesh(new THREE.BoxGeometry(doorW-.1,doorH-.1,.12),mat(H.trim==='#FFFFFF'?'#e9e9e6':H.trim,{roughness:.6}));dd.position.set(dCx,dz+doorH/2,z0+.14);g.add(dd);var kn=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),mat('#b08d57',{metalness:.8,roughness:.3}));kn.position.set(dCx+doorW/2-.5,dz+3.2,z0+.25);g.add(kn);var dw=new THREE.Mesh(new THREE.BoxGeometry(1.2,2.4,.05),glass);dw.position.set(dCx,dz+5,z0+.21);g.add(dw)}
      else{var half=doorW/2;[-1,1].forEach(function(sd){var gl=new THREE.Mesh(new THREE.BoxGeometry(half-.3,doorH-.4,.05),glass);gl.position.set(dCx+sd*half/2,dz+doorH/2,z0+.14);g.add(gl);var st=new THREE.Mesh(new THREE.BoxGeometry(.18,doorH,.1),trimM);st.position.set(dCx+sd*(half-.08),dz+doorH/2,z0+.18);g.add(st);if(H.door==='french'){var mm=new THREE.Mesh(new THREE.BoxGeometry(half-.3,.1,.08),trimM);[1.6,3.3,5].forEach(function(y){var c=mm.clone();c.position.set(dCx+sd*half/2,dz+y,z0+.18);g.add(c)})}});var mid=new THREE.Mesh(new THREE.BoxGeometry(.2,doorH,.12),trimM);mid.position.set(dCx,dz+doorH/2,z0+.18);g.add(mid);
        var hd=new THREE.Mesh(new THREE.BoxGeometry(.08,1,.12),mat('#c9ccd0',{metalness:.7,roughness:.3}));hd.position.set(dCx-.35,dz+3.3,z0+.25);g.add(hd)}}
    var nwin=Math.max(0,Math.min(6,H.windows==null?2:H.windows)),slots=[];
    for(var k=0;k<nwin;k++){var side=k%2?1:-1,step=Math.floor(k/2)+1,x=dCx+side*(doorW/2+1.5+step*4.2-2);if(x>left+2&&x<right-2)slots.push(x)}
    slots.forEach(function(x){windowAt(x,dz+4.6,3,4.2)});
    for(var s2=1;s2<stories;s2++){[-1,0,1].forEach(function(o){var x=dCx+o*7;if(x>left+2&&x<right-2)windowAt(x,dz+s2*floor+4.6,3,4.2)})}
  }

  function setupRenderer(canvasHost){
    var lowEnd=(navigator.hardwareConcurrency||4)<=4||(navigator.deviceMemory||4)<=3;ren=new THREE.WebGLRenderer({antialias:!lowEnd,preserveDrawingBuffer:true,powerPreference:'high-performance'});ren.setPixelRatio(Math.min(lowEnd?1.25:1.6,window.devicePixelRatio||1));
    ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;ren.shadowMap.autoUpdate=false;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;ren.outputColorSpace=THREE.SRGBColorSpace;
    canvasHost.appendChild(ren.domElement);
    scene=new THREE.Scene();
    var sky=document.createElement('canvas');sky.width=4;sky.height=256;var sg=sky.getContext('2d'),gr=sg.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#7fb2e5');gr.addColorStop(.6,'#cfe3f3');gr.addColorStop(1,'#eef3f6');sg.fillStyle=gr;sg.fillRect(0,0,4,256);var st=new THREE.CanvasTexture(sky);st.colorSpace=THREE.SRGBColorSpace;scene.background=st;
    scene.fog=new THREE.Fog('#dfe9f1',120,260);
    var pm=new THREE.PMREMGenerator(ren),envScene=new THREE.Scene();envScene.background=new THREE.Color('#c9dced');scene.environment=pm.fromScene(envScene,.04).texture;
    scene.add(new THREE.HemisphereLight('#dceeff','#6b7a4a',.75));
    var sun=new THREE.DirectionalLight('#fff3df',2.4);sun.position.set(-30,45,40);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;var sc=sun.shadow.camera;sc.left=-40;sc.right=40;sc.top=40;sc.bottom=-40;sc.near=1;sc.far=150;scene.add(sun);scene.add(sun.target);scene.userData.sun=sun;
    var gtex=grassTex(THREE),ground=new THREE.Mesh(new THREE.PlaneGeometry(400,400),mat('#ffffff',{map:gtex,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
    cam=new THREE.PerspectiveCamera(42,1,.1,600);
    ctl=new OC(cam,ren.domElement);ctl.enableDamping=true;ctl.dampingFactor=.08;ctl.maxPolarAngle=Math.PI*.495;ctl.minDistance=6;ctl.maxDistance=140;ctl.screenSpacePanning=true;
    ctl.addEventListener('change',kick);
  }
  var lastKick=0;function kick(){lastKick=performance.now();if(!raf)raf=requestAnimationFrame(loop)}
  function loop(t){raf=0;if(!ui)return;ctl.update();ren.render(scene,cam);if(performance.now()-lastKick<700)raf=requestAnimationFrame(loop)}
  function resize(){if(!ui||!ren)return;var host=ui.querySelector('.r3-view'),w=host.clientWidth,h=host.clientHeight;ren.setSize(w,h,false);ren.domElement.style.width=w+'px';ren.domElement.style.height=h+'px';cam.aspect=w/h;cam.updateProjectionMatrix();kick()}
  function frame(view){
    var m=data.m,ext=(m.stairs&&m.stairs.length)?Math.min(14,data.deckIn/7.5*0.9+2):0,cx=m.w/2,cz=(m.h+ext)/2,dz=data.deckIn/12,rad=.5*Math.hypot(m.w+6,m.h+ext+4)+2,R=rad/Math.sin(cam.fov*Math.PI/360)*(cam.aspect<1?Math.min(1.5,1/Math.max(.6,cam.aspect)):1)*.62;
    ctl.target.set(cx-1,dz*.2,cz+2.5);var sun=scene.userData.sun;sun.target.position.set(cx,0,cz);sun.position.set(cx-30,45,cz+40);sun.target.updateMatrixWorld();var span=Math.max(m.w,m.h+ext)/2+12,sc2=sun.shadow.camera;sc2.left=-span;sc2.right=span;sc2.top=span;sc2.bottom=-span;sc2.updateProjectionMatrix();ren.shadowMap.needsUpdate=true;
    var v=view||'corner';
    if(v==='front')cam.position.set(cx,dz+R*.22,cz+R);else if(v==='top')cam.position.set(cx,R*1.35,cz+.01);else if(v==='side')cam.position.set(cx+R,dz+R*.22,cz);else cam.position.set(cx+R*.6,dz+R*.3,cz+R*.74);
    ctl.update();kick();
  }

  /* ---------- screen ---------- */
  function css(){if(document.getElementById('r3css'))return;var s=document.createElement('style');s.id='r3css';s.textContent=
   '#dbp27Real{position:fixed;inset:0;z-index:2147483200;background:#0F1B2D;display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif;color:#0F1B2D}'
  +'#dbp27Real .r3-top{display:flex;align-items:center;gap:8px;padding:10px 12px;padding-top:calc(10px + env(safe-area-inset-top,0px));background:#fff}'
  +'#dbp27Real .r3-top b{flex:1;font:800 18px/1.2 Inter,system-ui,sans-serif}#dbp27Real button{min-height:44px;border-radius:12px;border:1px solid #CBD5E1;background:#fff;color:#16243A;font:700 14px/1.1 Inter,system-ui,sans-serif;padding:0 12px}'
  +'#dbp27Real button.p{background:#E07800;border-color:#E07800;color:#fff}#dbp27Real .r3-view{position:relative;flex:1;min-height:0;touch-action:none}#dbp27Real .r3-view canvas{display:block}'
  +'#dbp27Real .r3-msg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font:600 15px Inter,system-ui,sans-serif;text-align:center;padding:20px}'
  +'#dbp27Real .r3-bar{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));background:#fff}#dbp27Real .r3-bar.two{grid-template-columns:repeat(4,1fr);padding-top:0}'
  +'#dbp27Real .r3-note{margin:0 0 10px;font-size:14px;color:#475569}#dbp27Real .r3-hrow{display:flex;gap:8px;margin-top:10px}#dbp27Real .r3-hrow input{flex:1;min-width:0;font-size:16px;padding:12px;border:1px solid #CBD5E1;border-radius:12px}#dbp27Real .r3-hrow button{padding:0 18px;border-radius:12px;font-weight:700}#dbp27Real .r3-herr{color:#B91C1C;font-size:13px;margin:6px 0 0;min-height:1px}'
   +'#dbp27Real .r3-sheet{position:absolute;left:0;right:0;bottom:0;max-height:70%;overflow:auto;background:#fff;border-radius:18px 18px 0 0;padding:14px 14px 18px;box-shadow:0 -10px 30px rgba(0,0,0,.25)}'
  +'#dbp27Real .r3-sheet h3{margin:12px 0 6px;font:800 13px/1.2 Inter,system-ui,sans-serif;color:#475569;text-transform:uppercase;letter-spacing:.4px}#dbp27Real .r3-sheet h3:first-child{margin-top:0}'
  +'#dbp27Real .r3-chips{display:flex;flex-wrap:wrap;gap:6px}#dbp27Real .r3-chips button.on{border-color:#E07800;background:#FFF4E5;color:#B45F00}'
  +'#dbp27Real .r3-sw{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}#dbp27Real .r3-sw button{min-height:44px;padding:0;border:2px solid #E2E8F0}#dbp27Real .r3-sw button.on{border:3px solid #E07800}'
  +'#dbp27Real .r3-range{width:100%;height:36px;accent-color:#E07800}#dbp27Real .r3-done{width:100%;margin-top:14px}';
  document.head.appendChild(s)}
  function open(){
    css();if(ui)ui.remove();
    ui=document.createElement('div');ui.id='dbp27Real';
    ui.innerHTML='<div class="r3-top"><b>'+esc(T('Realistic view','Vista realista','Vista realista'))+'</b><button type="button" data-r="photo" class="p">'+esc(T('Save picture','Salvar foto','Guardar foto'))+'</button><button type="button" data-r="close" aria-label="'+esc(T('Close','Fechar','Cerrar'))+'">✕</button></div>'
     +'<div class="r3-view"><div class="r3-msg">'+esc(T('Preparing the 3D…','Preparando o 3D…','Preparando el 3D…'))+'</div></div>'
     +'<div class="r3-bar"><button type="button" data-v="corner">'+esc(T('Corner','Canto','Esquina'))+'</button><button type="button" data-v="front">'+esc(T('Front','Frente','Frente'))+'</button><button type="button" data-v="side">'+esc(T('Side','Lado','Lado'))+'</button><button type="button" data-v="top">'+esc(T('Top','Cima','Arriba'))+'</button></div>'
     +'<div class="r3-bar two"><button type="button" data-r="height">'+esc(T('Height','Altura','Altura'))+'</button><button type="button" data-r="house">'+esc(T('House','Casa','Casa'))+'</button><button type="button" data-r="colors">'+esc(T('Colors','Cores','Colores'))+'</button><button type="button" data-r="rail">'+esc(T('Railing','Guarda-corpo','Baranda'))+'</button></div>';
    document.body.appendChild(ui);document.documentElement.style.overflow='hidden';
    ui.addEventListener('click',onClick);window.addEventListener('resize',resize);
    load().then(function(){
      var host=ui.querySelector('.r3-view');if(!ren)setupRenderer(host);else host.appendChild(ren.domElement);
      var msg=host.querySelector('.r3-msg');return new Promise(function(res){setTimeout(res,30)}).then(function(){var ok=build();
      if(!ok){msg.textContent=T('Draw the deck first.','Desenhe o deck primeiro.','Dibuja el deck primero.');return}
      msg.remove();resize();frame('corner');});
    }).catch(function(e){var msg=ui&&ui.querySelector('.r3-msg');if(msg)msg.textContent=T('This device could not open the realistic view.','Este aparelho não conseguiu abrir a vista realista.','Este dispositivo no pudo abrir la vista realista.');try{console.warn('[real3d]',e)}catch(_){}});
  }
  function close(){if(!ui)return;ui.remove();ui=null;document.documentElement.style.overflow='';window.removeEventListener('resize',resize);if(raf){cancelAnimationFrame(raf);raf=0}}
  function rebuild(){build();kick()}
  /* deck height without a stair: kept on the first perimeter side of the drawing */
  function sides(){try{var S=window.__DBPRO_DRAW_STATE;return S&&Array.isArray(S.items)?S.items.filter(function(i){return i&&i.type==='side'&&!i.joist}):[]}catch(e){return []}}
  window.dbproDeckHeightIn=function(){var l=sides(),i;for(i=0;i<l.length;i++){var v=Number(l[i].deckHeightIn);if(v>0)return v}return 36};
  window.dbproSetDeckHeightIn=function(v){v=Number(v);if(!(v>=4&&v<=240))return false;var l=sides();if(!l.length)return false;l.forEach(function(x){delete x.deckHeightIn});l[0].deckHeightIn=Math.round(v*16)/16;try{window.drawRender&&window.drawRender()}catch(e){}try{window.dispatchEvent(new Event('dbpro:drawchange'))}catch(e){}return true};
  function parseH(t){t=String(t||'').trim();if(!t)return 0;var v=0;try{v=Number(window.parseMeasure(t))}catch(e){v=parseFloat(t)}if(!isFinite(v))return 0;return /'|ft|pé|pie/i.test(t)?v*12:v}
  function fmtH(v){try{return window.formatFeetInchesFraction(v)}catch(e){return v+'"'}}
  function sheet(kind){
    var old=ui.querySelector('.r3-sheet');if(old){var same=old.getAttribute('data-k')===kind;old.remove();if(same)return}
    var s=document.createElement('div');s.className='r3-sheet';s.setAttribute('data-k',kind);var h='';
    function chips(attr,list,cur,lab){return '<div class="r3-chips">'+list.map(function(o){return '<button type="button" data-'+attr+'="'+o[0]+'" class="'+(String(o[0])===String(cur)?'on':'')+'">'+esc(lab?lab(o):o[1])+'</button>'}).join('')+'</div>'}
    function sw(attr,list,cur){return '<div class="r3-sw">'+list.map(function(o){return '<button type="button" data-'+attr+'="'+o[0]+'" title="'+esc(o[1])+'" aria-label="'+esc(o[1])+'" style="background:'+o[0]+'" class="'+(o[0].toLowerCase()===String(cur).toLowerCase()?'on':'')+'"></button>'}).join('')+'</div>'}
    var Ln=lang()==='pt'?1:lang()==='es'?2:0;
    if(kind==='height'){
      var m0=data.m,hasSt=m0&&m0.stairs&&m0.stairs.length;
      h+='<h3>'+esc(T('Deck height','Altura do deck','Altura del deck'))+'</h3><p class="r3-note">'+esc(T('From the ground to the top of the boards.','Do chão até o topo das tábuas.','Del suelo a la parte de arriba de las tablas.'))+'</p>';
      if(hasSt)h+='<p class="r3-note"><b>'+esc(fmtH(data.deckIn))+'</b> — '+esc(T('set by the stair. To change it, change the stair height in the drawing.','definida pela escada. Para mudar, mude a altura da escada no desenho.','definida por la escalera. Para cambiarla, cambia la altura de la escalera en el dibujo.'))+'</p>';
      else{h+='<div class="r3-chips">'+[12,24,36,48,72,96].map(function(v){return '<button type="button" data-hq="'+v+'" class="'+(Math.abs(data.deckIn-v)<.01?'on':'')+'">'+esc(fmtH(v))+'</button>'}).join('')+'</div>'
        +'<div class="r3-hrow"><input id="r3H" type="text" inputmode="text" autocomplete="off" value="'+esc(fmtH(data.deckIn))+'" aria-label="'+esc(T('Deck height','Altura do deck','Altura del deck'))+'"><button type="button" data-r="hset" class="p">'+esc(T('Apply','Aplicar','Aplicar'))+'</button></div><p class="r3-herr" role="alert"></p>'}
    }else
    if(kind==='house'){
      h+='<h3>'+esc(T('Siding','Revestimento','Revestimiento'))+'</h3>'+chips('hs',SIDING,H.style,function(o){return o[1][Ln]});
      h+='<h3>'+esc(T('House color','Cor da casa','Color de la casa'))+'</h3>'+sw('hc',COLORS,H.color);
      h+='<h3>'+esc(T('Trim color','Cor do acabamento','Color del acabado'))+'</h3>'+sw('ht',TRIM,H.trim);
      h+='<h3>'+esc(T('Door to the deck','Porta para o deck','Puerta al deck'))+'</h3>'+chips('hd',DOORS,H.door,function(o){return o[1][Ln]});
      h+='<h3>'+esc(T('Door position','Posição da porta','Posición de la puerta'))+'</h3><input class="r3-range" type="range" min="10" max="90" step="1" value="'+(H.doorAt||50)+'" data-hp>';
      h+='<h3>'+esc(T('Windows on the deck floor','Janelas no andar do deck','Ventanas en el piso del deck'))+'</h3>'+chips('hw',[[0,'0'],[1,'1'],[2,'2'],[3,'3'],[4,'4']],H.windows==null?2:H.windows);
      h+='<h3>'+esc(T('Stories','Andares','Pisos'))+'</h3>'+chips('hf',[[1,'1'],[2,'2'],[3,'3']],H.stories||2);
      h+='<h3>'+esc(T('Roof edge','Beiral do telhado','Alero del techo'))+'</h3>'+chips('hr',[['1',T('Show','Mostrar','Mostrar')],['0',T('Hide','Esconder','Ocultar')]],H.roof===false?'0':'1');
      h+='<h3>'+esc(T('House','Casa','Casa'))+'</h3>'+chips('he',[['1',T('Show','Mostrar','Mostrar')],['0',T('Hide','Esconder','Ocultar')]],H.enabled===false?'0':'1');
    }else if(kind==='colors'){
      h+='<h3>'+esc(T('Deck boards','Tábuas do piso','Tablas del piso'))+'</h3>'+sw('dc',Object.keys(data.deckColors).map(function(k){return [data.deckColors[k].top,data.deckColors[k].name,k]}),(data.deckColors[data.deckKey]||{}).top||'');
      h+='<h3>'+esc(T('Railing','Guarda-corpo','Baranda'))+'</h3>'+sw('rc',Object.keys(data.railColors).map(function(k){return [data.railColors[k].post,data.railColors[k].name,k]}),(data.railColors[data.railKey]||{}).post||'');
    }else{
      var types=[['wood',T('Wood','Madeira','Madera')],['composite','Composite'],['vinyl','Vinyl'],['aluminum',T('Aluminum','Alumínio','Aluminio')],['cable',T('Cable','Cabo de aço','Cable')],['rod',T('Rods','Barras','Barras')],['glass',T('Glass','Vidro','Vidrio')]];
      h+='<h3>'+esc(T('Railing type','Tipo de guarda-corpo','Tipo de baranda'))+'</h3>'+chips('rt',types,data.rail.type||'vinyl');
      h+='<h3>'+esc(T('Railing','Guarda-corpo','Baranda'))+'</h3>'+chips('re',[['1',T('Show','Mostrar','Mostrar')],['0',T('Hide','Esconder','Ocultar')]],data.rail.enabled===false?'0':'1');
    }
    h+='<button type="button" class="r3-done p" data-r="done">'+esc(T('Done','Pronto','Listo'))+'</button>';
    s.innerHTML=h;ui.querySelector('.r3-view').appendChild(s);
    s.addEventListener('input',function(ev){if(ev.target.matches('[data-hp]')){H.doorAt=Number(ev.target.value);saveHouse();rebuild()}});
  }
  function saveHouse(){Object.assign(data.house,H);data.house.finish=H.style==='brick'?'brick':H.style==='stucco'?'stucco':H.style==='stone'?'stone':'vinyl';data.house.doorType=H.door==='none'?'sliding':H.door;data.house.doors=H.door==='none'?0:1;data.house.enabled=H.enabled!==false;data.saveHouse()}
  function photo(){
    try{ctl.update();ren.render(scene,cam);ren.domElement.toBlob(function(b){if(!b)return;var name='deck-'+new Date().toISOString().slice(0,10)+'.png',file=null;try{file=new File([b],name,{type:'image/png'})}catch(e){}
      if(file&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:T('Deck design','Projeto do deck','Proyecto del deck')}).catch(function(){})}
      else{var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)}},'image/png')}catch(e){}
  }
  function onClick(ev){
    var b=ev.target.closest('button');if(!b||!ui)return;var d=b.dataset;
    if(d.r==='close'){close();return}if(d.r==='photo'){photo();return}
    if(d.r==='house'||d.r==='colors'||d.r==='rail'||d.r==='height'){if(data)sheet(d.r);return}
    if(d.r==='hset'||d.hq){var inp=ui.querySelector('#r3H'),v=d.hq?Number(d.hq):parseH(inp&&inp.value),er=ui.querySelector('.r3-herr');
      if(!(v>=4&&v<=240)||!window.dbproSetDeckHeightIn(v)){if(er)er.textContent=T('Type a height between 4 in and 20 ft, like 3\' 2 1/2".','Digite uma altura entre 4 pol e 20 pés, como 3\' 2 1/2".','Escribe una altura entre 4 pulg y 20 pies, como 3\' 2 1/2".');return}
      var sh=ui.querySelector('.r3-sheet');if(sh)sh.remove();rebuild();frame('corner');return}
    if(d.r==='done'){var s=ui.querySelector('.r3-sheet');if(s)s.remove();return}
    if(d.v){frame(d.v);return}
    var changed=true;
    if(d.hs){H.style=d.hs;var light=['#F4F2EC','#E9E2D0','#FFFFFF'].indexOf(String(H.color).toUpperCase())>=0;if(light&&d.hs==='brick')H.color='#B26B47';else if(light&&d.hs==='stone')H.color='#B9B4A6';else if(!light&&['lap','dutch','batten','shake','stucco'].indexOf(d.hs)>=0&&['#B26B47','#8A4B3A'].indexOf(H.color)>=0)H.color='#F4F2EC'}else if(d.hc)H.color=d.hc;else if(d.ht)H.trim=d.ht;else if(d.hd)H.door=d.hd;else if(d.hw!=null)H.windows=Number(d.hw);else if(d.hf)H.stories=Number(d.hf);else if(d.hr)H.roof=d.hr==='1';else if(d.he)H.enabled=d.he==='1';
    else if(d.dc){var k=Object.keys(data.deckColors).filter(function(k){return data.deckColors[k].top===d.dc})[0];if(k)data.setDeck(k);changed=false}
    else if(d.rc){var k2=Object.keys(data.railColors).filter(function(k){return data.railColors[k].post===d.rc})[0];if(k2)data.setRail(k2);changed=false}
    else if(d.rt){data.rail.type=d.rt;try{localStorage.setItem('dbproRail3D',JSON.stringify(data.rail))}catch(e){}changed=false}
    else if(d.re){data.rail.enabled=d.re==='1';try{localStorage.setItem('dbproRail3D',JSON.stringify(data.rail))}catch(e){}changed=false}
    else return;
    if(changed)saveHouse();
    var kind=ui.querySelector('.r3-sheet');var k3=kind&&kind.getAttribute('data-k');rebuild();if(k3){kind.remove();sheet(k3)}
  }

  /* entry button in the 3D screen */
  function addEntry(){
    var m=document.getElementById('dbproSafe3D');if(!m||m.querySelector('[data-r3open]'))return;
    var close=[].filter.call(m.querySelectorAll('button'),function(b){return /^(Fechar|Close|Cerrar)$/.test(b.textContent.trim())})[0];if(!close)return;
    var b=document.createElement('button');b.type='button';b.setAttribute('data-r3open','1');b.textContent=T('Realistic','Realista','Realista');
    b.setAttribute('style','margin-right:8px;min-height:44px;padding:0 14px;border-radius:12px;border:0;background:#E07800;color:#fff;font:800 14px/1 Inter,system-ui,sans-serif');
    b.addEventListener('click',open);close.parentNode.insertBefore(b,close);
  }
  new MutationObserver(function(){addEntry()}).observe(document.body,{childList:true,subtree:true});
  window.DBPRO_REAL3D={open:open,close:close,stats:function(){if(!ren)return null;var t0=performance.now();for(var i=0;i<5;i++)ren.render(scene,cam);return {calls:ren.info.render.calls,tris:ren.info.render.triangles,geo:ren.info.memory.geometries,ms:Math.round((performance.now()-t0)/5)}}};
})();
