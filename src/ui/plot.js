/* φ(r)/kT or F(r) plot for the rows of a lesson.
 * Linear mode: total energy (or force) including the repulsive core; the r axis starts at 0 and, when the stage passes
 * xmap, uses exactly the scale of the test benches above, so a partner sits straight above its point on the curve.
 * Log–log mode: |φ|/kT (or |F|) of the attraction alone, so a law r⁻ⁿ is a straight line of slope −n (−(n+1) for F);
 * dashed where the attraction changes sign. Marks: the −kT line (energy only) and each partner's current position. */
(function(root){
'use strict';
const P=root.TpPhysics;
function css(v){return getComputedStyle(document.documentElement).getPropertyValue(v).trim();}
function niceStep(span,n){const raw=span/n,p=10**Math.floor(Math.log10(raw)),m=raw/p;return (m<1.5?1:m<3.5?2:m<7.5?5:10)*p;}
const PN=1e12;
/* value of one curve at r (Å): energy in kT or force in pN; fn(rSI) is an energy function in J */
function val(fn,rA,force,kT){if(!force)return fn(rA*1e-10)/kT;const r=rA*1e-10,h=r*1e-5;return -(fn(r+h)-fn(r-h))/(2*h)*PN;}
/* Equations of the contributing terms, shown next to their dashed curves when M.terms is on.
 * Each is a fraction: l (left side), s (sign), num (numerator), den + hl (denominator; hl = the r-dependence, highlighted).
 * phi: the energy term. Rotating rows show the textbook term (Keesom, Debye, rotating ion – dipole); the motion itself uses the
 * exact orientational average (solid curve), which this term approaches far away. F: the force F = −dφ/dr (F > 0 repulsion). */
const E=(l,s,num,den,hl)=>({l,s,num,den,hl});
const EQ={
  coulomb:{phi:E('φ =','','Q₁Q₂','4πε₀εr ','r'),F:E('F =','','Q₁Q₂','4πε₀εr ','r²')},
  ionDipole:{phi:E('φ =','−','Qu cos θ','4πε₀εr ','r²'),F:E('F =','−','2Qu cos θ','4πε₀εr ','r³')},
  ionDipoleShell:{phi:E('φ =','−','Qu cos θ','4πε₀ · 78 ','r²'),F:E('F =','−','2Qu cos θ','4πε₀ · 78 ','r³')},
  ionDipoleRot:{phi:E('φ =','−','Q²u²','6(4πε₀εr)²kT ','r⁴'),F:E('F =','−','2Q²u²','3(4πε₀εr)²kT ','r⁵')},
  dipoleDipole:{phi:E('φ =','−','u₁u₂ f(θ₁,θ₂,Φ)','4πε₀εr ','r³'),F:E('F =','−','3u₁u₂ f(θ₁,θ₂,Φ)','4πε₀εr ','r⁴')},
  keesom:{phi:E('φ =','−','u₁²u₂²','3(4πε₀εr)²kT ','r⁶'),F:E('F =','−','2u₁²u₂²','(4πε₀εr)²kT ','r⁷')},
  ionInduced:{phi:E('φ =','−','Q²α₀','2(4πε₀εr)² ','r⁴'),F:E('F =','−','2Q²α₀','(4πε₀εr)² ','r⁵')},
  dipoleInduced:{phi:E('φ =','−','u²α₀(1 + 3 cos²θ)','2(4πε₀εr)² ','r⁶'),F:E('F =','−','3u²α₀(1 + 3 cos²θ)','(4πε₀εr)² ','r⁷')},
  debye:{phi:E('φ =','−','u²α₀','(4πε₀εr)² ','r⁶'),F:E('F =','−','6u²α₀','(4πε₀εr)² ','r⁷')},
  london:{phi:E('φ =','−','3hν α₀²','4(4πε₀)² ','r⁶'),F:E('F =','−','9hν α₀²','2(4πε₀)² ','r⁷')},
  lj:{phi:E('φ =','−','4εσ⁶','','r⁶'),F:E('F =','−','24εσ⁶','','r⁷')},
  hbond:{phi:E('φ =','','δ⁺ Σᵢ qᵢ','4πε₀εr ','|rᵢ|'),F:E('F = −d/dr','','δ⁺ Σᵢ qᵢ','4πε₀εr ','|rᵢ|')}};
const EQ_REP={lj:{phi:E('φ =','','4εσ¹²','','r¹²'),F:E('F =','','48εσ¹²','','r¹³')},core:{phi:E('φ =','','A','','r¹²'),F:E('F =','','12A','','r¹³')}};
/* attractive term and repulsive term of a row, as energy functions of r (m) in J; rep is null for a hard wall */
function parts(b,g){const R=P.ROWS[b.id],p=b.p;
  if(b.id==='lj'){const e=4*p.epsK*P.C.KB,s=r=>(p.sig*1e-10/r)**6;return {att:r=>-e*s(r),rep:g.hard?null:r=>e*s(r)**2,eq:EQ.lj,eqRep:EQ_REP.lj};}
  const A=b.A??P.coreA(b.id,p,g);return {att:R.formula?r=>R.formula(r,p,g):r=>R.phi(r,p,g),rep:g.hard?null:r=>A/r**12,eq:EQ[b.id],eqRep:EQ_REP.core};}
const F_TXT='600 12px "Atkinson Hyperlegible",sans-serif',F_HL='800 14px "Atkinson Hyperlegible",sans-serif';
function tw(ctx,t,font){ctx.font=font;return ctx.measureText(t).width;}
/* size of an equation box: stacked fraction (wide plots) or one line num / den (phones) */
function eqSize(ctx,e,stacked){const lw=tw(ctx,e.l+' '+e.s,F_TXT)+3,nw=tw(ctx,e.num,F_TXT),dw=tw(ctx,e.den,F_TXT)+tw(ctx,e.hl,F_HL);
  return stacked?{w:lw+Math.max(nw,dw)+12,h:38}:{w:lw+nw+tw(ctx,' / ',F_TXT)+dw+10,h:20};}
function eqDraw(ctx,e,x,y,w,h,stacked,col,ink){ // x,y: top left of the box
  const pr=(t,xx,yy,font,c)=>{ctx.font=font;ctx.fillStyle=c;ctx.textAlign='left';ctx.textBaseline='middle';root.TpDraw.textSub(ctx,t,xx,yy);ctx.font=font;return xx+ctx.measureText(t).width;};
  const hlAt=(xx,yy)=>{const x2=pr(e.hl,xx,yy,F_HL,col);ctx.fillStyle=col;ctx.fillRect(xx,yy+8,x2-xx,1.5);return x2;};
  let xx=x+5;const ym=y+h/2;xx=pr(e.l+' '+e.s,xx,ym,F_TXT,ink)+3;
  if(!stacked){xx=pr(e.num,xx,ym,F_TXT,ink);xx=pr(' / ',xx,ym,F_TXT,ink);xx=pr(e.den,xx,ym,F_TXT,ink);hlAt(xx,ym);return;}
  const nw=tw(ctx,e.num,F_TXT),dw=tw(ctx,e.den,F_TXT)+tw(ctx,e.hl,F_HL),fw=Math.max(nw,dw)+4;
  pr(e.num,xx+(fw-nw)/2,ym-9,F_TXT,ink);ctx.fillStyle=ink;ctx.fillRect(xx,ym-0.5,fw,1.2);
  const xd=pr(e.den,xx+(fw-dw)/2,ym+10,F_TXT,ink);hlAt(xd,ym+10);}
/* occupancy grid of the drawn curves (cells of G px), used to keep labels off the curves */
const G=4;
function occupancy(polys,box){const occ=new Map();let id=0;const mark=(x,y)=>{const k=Math.floor(x/G)+','+Math.floor(y/G);let e=occ.get(k);if(!e)occ.set(k,e=new Set());e.add(id);};
  for(const pl of polys){id=polys.indexOf(pl);for(let j=0;j<pl.length;j++){const [x1,y1]=pl[j];if(j===0){mark(x1,y1);continue;}const [x0,y0]=pl[j-1];
    if((y0<box.Tp-40&&y1<box.Tp-40)||(y0>box.Tp+box.ph+40&&y1>box.Tp+box.ph+40))continue;
    const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/(G/2));for(let t=1;t<=n;t++)mark(x0+(x1-x0)*t/n,y0+(y1-y0)*t/n);}}
  return occ;}
/* does any other curve than `own` pass within r px of (x,y)? */
function crowded(occ,x,y,own,r){for(let gx=Math.floor((x-r)/G);gx<=Math.floor((x+r)/G);gx++)for(let gy=Math.floor((y-r)/G);gy<=Math.floor((y+r)/G);gy++){const e=occ.get(gx+','+gy);if(e)for(const i of e)if(i!==own)return true;}return false;}
function free(occ,x,y,w,h,m){for(let gx=Math.floor((x-m)/G);gx<=Math.floor((x+w+m)/G);gx++)for(let gy=Math.floor((y-m)/G);gy<=Math.floor((y+h+m)/G);gy++)if(occ.has(gx+','+gy))return false;return true;}
/* for each label: anchor points along its curve, box offsets in the order lower right, upper right, lower left, upper left */
const OFFS=[[14,14],[30,24],[14,44],[50,14],[46,46],[80,30],[30,80],[90,90],[130,50],[50,130],[150,150]];
function placeLabels(ctx,list,polys,box){
  const occ=occupancy(polys,box),boxes=[],out=[];
  list.forEach((lb,k)=>{const {w,h}=eqSize(ctx,lb.e,box.stacked),own=polys.indexOf(lb.pts);
    const target=lb.which==='rep'?0.25:0.45+0.08*lb.i,anchors=lb.pts.filter((p,j)=>j%5===0&&p[0]>box.L+4&&p[0]<box.L+box.pw-4&&p[1]>box.Tp+4&&p[1]<box.Tp+box.ph-4)
      .map(([x,y])=>({x,y,pref:Math.abs((x-box.L)/box.pw-target)+(lb.which==='rep'?Math.abs((y-box.Tp)/box.ph-0.3):0)+(crowded(occ,x,y,own,9)?3:0)}));
    const cands=[];
    for(const a of anchors)for(const [dx,dy] of OFFS)for(const [sx,sy,pen] of (lb.pos?[[1,-1,0],[-1,-1,0.4]]:[[1,1,0],[1,-1,0.6],[-1,1,0.9],[-1,-1,1.2]])){
      const bx=sx>0?a.x+dx:a.x-dx-w,by=sy>0?a.y+dy:a.y-dy-h;cands.push({bx,by,ax:a.x,ay:a.y,score:pen+a.pref*1.5+Math.hypot(dx,dy)/120});}
    cands.sort((p,q)=>p.score-q.score);
    for(const c of cands){if(c.bx<box.L+2||c.bx+w>box.L+box.pw-2||c.by<box.Tp+2||c.by+h>box.Tp+box.ph-2)continue;
      if(boxes.some(o=>c.bx<o.x+o.w+4&&c.bx+w+4>o.x&&c.by<o.y+o.h+4&&c.by+h+4>o.y))continue;
      if(!free(occ,c.bx,c.by,w,h,3))continue;
      boxes.push({x:c.bx,y:c.by,w,h});out.push({k,bx:c.bx,by:c.by,w,h,ax:c.ax,ay:c.ay});return;}
    // no spot clear of all curves (crowded plots): still show the equation, off the other labels
    for(const c of cands){if(c.bx<box.L+2||c.bx+w>box.L+box.pw-2||c.by<box.Tp+2||c.by+h>box.Tp+box.ph-2)continue;
      if(boxes.some(o=>c.bx<o.x+o.w+4&&c.bx+w+4>o.x&&c.by<o.y+o.h+4&&c.by+h+4>o.y))continue;
      boxes.push({x:c.bx,y:c.by,w,h});out.push({k,bx:c.bx,by:c.by,w,h,ax:c.ax,ay:c.ay});return;}});
  return out;}
/* a light, hand-drawn looking arrow from the nearest point of the label box to the curve */
function drawArrow(ctx,bx,by,w,h,ax,ay,col){
  const sx=Math.max(bx,Math.min(bx+w,ax)),sy=Math.max(by,Math.min(by+h,ay)),dx=ax-sx,dy=ay-sy,d=Math.hypot(dx,dy);if(d<6)return;
  const ux=dx/d,uy=dy/d,ex=ax-ux*3,ey=ay-uy*3,cx=(sx+ex)/2-uy*d*0.18,cy=(sy+ey)/2+ux*d*0.18;
  ctx.save();ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=1.3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo(cx,cy,ex,ey);ctx.stroke();
  const tx=ex-cx,ty=ey-cy,tl=Math.hypot(tx,ty)||1,vx=tx/tl,vy=ty/tl;ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(ex-vx*7-vy*3.5,ey-vy*7+vx*3.5);ctx.lineTo(ex-vx*7+vy*3.5,ey-vy*7-vx*3.5);ctx.closePath();ctx.fill();ctx.restore();}
/* stroke a Path2D at full strength outside r* (x ≥ xs) and faded inside it */
function splitStroke(ctx,path,xs,alpha,top,h){ctx.save();const a=new Path2D();a.rect(xs,top-60,1e5,h+120);ctx.clip(a);ctx.globalAlpha=alpha;ctx.stroke(path);ctx.restore();
  ctx.save();const b=new Path2D();b.rect(-1e5,top-60,xs+1e5,h+120);ctx.clip(b);ctx.globalAlpha=alpha*0.25;ctx.stroke(path);ctx.restore();}
function draw(cv,M){
  const dpr=window.devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
  const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
  const ink2=css('--ink-2'),grid=css('--grid'),axis=css('--axis'),muted=css('--muted');
  const g=M.g,kT=P.kT(g),log=M.mode==='log',force=M.quantity==='force',rMax=M.rMax;
  const inJ=!force&&M.unit==='J',U=inJ?kT:1,kd=inJ?1:kT; // energies in kT (default) or in joules
  const dMin=Math.min(...M.rows.map(b=>b.p.d));
  const aligned=!log&&M.xmap&&M.xmap.x0>=40;
  const L=aligned?M.xmap.x0:inJ?72:54,Tp=12,B=34;
  const rMin=log?Math.max(1,dMin*0.8):aligned?0:Math.max(0,dMin*0.75);
  const pw=aligned?rMax*M.xmap.s:W-L-14,ph=H-Tp-B;if(pw<40||ph<40)return;
  const rStart=log?rMin:Math.max(rMin,dMin*0.55);
  const rAt=i=>log?rMin*(rMax/rMin)**(i/N):rStart+(rMax-rStart)*i/N;
  // sample curves
  const N=420,curves=M.rows.map(b=>{const pts=[],A=b.A,R=P.ROWS[b.id];
    const tot=r=>P.total(b.id,r,b.p,g,A),att=r=>R.phi(r,b.p,g);
    for(let i=0;i<=N;i++){const r=rAt(i);const hardCut=g.hard&&r<b.p.d;
      const v=log?val(att,r,force,kd):hardCut?NaN:val(tot,r,force,kd);pts.push([r,v]);}return pts;});
  let y0,y1;
  const absMax=Math.max(...curves.flatMap(c=>c.map(p=>Math.abs(p[1])).filter(Number.isFinite)),1e-30);
  if(log){if(force){y1=10**Math.ceil(Math.log10(absMax));y0=y1*1e-7;}
    else{y0=1e-4*U;y1=1e3*U;if(absMax<10*U)y1=100*U;if(absMax>1e3*U)y1=1e4*U;if(inJ){y0=10**Math.floor(Math.log10(y0));y1=10**Math.ceil(Math.log10(y1));}}}
  else{// range from the curves at and beyond contact (inside contact only the steep wall); repulsive curves set the top
    let mn=force?0:-2*U,mx=0;for(const c of curves)for(const [r,v] of c)if(Number.isFinite(v)&&r>=dMin*0.97){mn=Math.min(mn,v);}
    M.rows.forEach((b,i)=>{for(const [r,v] of curves[i])if(Number.isFinite(v)&&r>=b.p.d)mx=Math.max(mx,v);});
    if(force){if(mn>=0)mn=-1e-3;mx=Math.min(mx,-mn*20+1);}else{mn=Math.max(mn,-1500*U);mx=Math.min(mx,1500*U);}
    y0=mn*1.12;y1=Math.max(force?-y0*0.3:1.5*U,-y0*0.45,mx*1.12);if(mx*1.12>-y0*4)y0=Math.min(y0,-mx*0.25);}
  const X=r=>L+pw*(log?Math.log(r/rMin)/Math.log(rMax/rMin):(r-rMin)/(rMax-rMin));
  const Y=v=>log?Tp+ph*(1-Math.log(Math.max(v,y0*1e-3)/y0)/Math.log(y1/y0)):Tp+ph*(y1-v)/(y1-y0);
  let narrowJ=false,expJ=0; // narrow screens: one shared power of ten in the axis title
  ctx.font='12px "JetBrains Mono",monospace';ctx.lineWidth=1;
  // grid + ticks
  ctx.strokeStyle=grid;ctx.fillStyle=muted;ctx.textAlign='center';ctx.textBaseline='top';
  if(log){for(let e=0;e<=2;e++)for(const m of [1,2,5]){const r=m*10**e;if(r<rMin||r>rMax)continue;const x=X(r);
      ctx.beginPath();ctx.moveTo(x,Tp);ctx.lineTo(x,Tp+ph);ctx.stroke();ctx.fillText(String(r),x,Tp+ph+5);}}
  else{const st=aligned?(rMax>40?10:rMax>16?5:rMax>8?2:1):niceStep(rMax-rMin,8);for(let r=Math.ceil(rMin/st)*st;r<=rMax+1e-9;r+=st){const x=X(r);ctx.beginPath();ctx.moveTo(x,Tp);ctx.lineTo(x,Tp+ph);ctx.stroke();ctx.fillText(+r.toFixed(2)+'',x,Tp+ph+5);}}
  ctx.textAlign='right';ctx.textBaseline='middle';
  if(log){const e0=Math.round(Math.log10(y0)),e1=Math.round(Math.log10(y1)),every=e1-e0>6?2:1;
    for(let e=e0;e<=e1;e++){const y=Y(10**e);ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(L+pw,y);ctx.stroke();if((e-e0)%every===0)if(inJ)ctx.font='600 12px "Atkinson Hyperlegible",sans-serif';ctx.fillText(inJ?'10'+sup(e):e===0?'1':e===1?'10':e===2?'100':'10'+sup(e),L-6,y);}}
  else{const st=niceStep(y1-y0,6);narrowJ=inJ&&L<70;expJ=Math.floor(Math.log10(st)+1e-9);for(let v=Math.ceil(y0/st)*st;v<=y1+1e-9*st;v+=st){const y=Y(v);ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(L+pw,y);ctx.stroke();if(inJ)ctx.font='600 12px "Atkinson Hyperlegible",sans-serif';ctx.fillText(inJ?(narrowJ?sci(v,st).replace(/ × 10.*/,''):sci(v,st)):fmt(v),L-6,y);}
    ctx.strokeStyle=axis;ctx.beginPath();ctx.moveTo(L,Y(0));ctx.lineTo(L+pw,Y(0));ctx.stroke();}
  // kT line (energy only)
  if(!force){const yk=log?Y(U):Y(-U);ctx.save();ctx.setLineDash([5,4]);ctx.strokeStyle=ink2;ctx.beginPath();ctx.moveTo(L,yk);ctx.lineTo(L+pw,yk);ctx.stroke();ctx.restore();
    ctx.fillStyle=ink2;ctx.textAlign='right';ctx.textBaseline='bottom';ctx.font='700 12px "Atkinson Hyperlegible",sans-serif';ctx.fillText(log?'|φ| = kT':'φ = −kT',L+pw-4,yk-2);}
  else if(!log){ctx.fillStyle=ink2;ctx.textAlign='right';ctx.textBaseline='top';ctx.font='700 12px "Atkinson Hyperlegible",sans-serif';ctx.fillText('F > 0: repulsion · F < 0: attraction',L+pw-6,Tp+5);}
  // axis labels
  ctx.font='700 12px "Atkinson Hyperlegible",sans-serif';ctx.fillStyle=ink2;ctx.textAlign='right';ctx.textBaseline='alphabetic';ctx.fillText('r (Å)',L+pw,H-3);
  ctx.save();ctx.translate(13,Tp+ph/2);ctx.rotate(-Math.PI/2);ctx.textAlign='center';ctx.fillText(force?(log?'|F| (pN)':'F (pN)'):(log?(inJ?'|φ| (J)':'|φ| / kT'):(inJ?(narrowJ?'φ (10'+sup(expJ)+' J)':'φ (J)'):'φ / kT')),0,0);ctx.restore();
  // curves
  ctx.save();ctx.beginPath();ctx.rect(L,Tp,pw,ph);ctx.clip();
  // with a medium (εr > 1): mark the distances where no water layer fits between the partners, so bulk εr is only a rough model there
  const scr=M.rows.filter(b=>!['london','lj'].includes(b.id));
  if(g.epsr>1.5&&scr.length&&!log){const dS=Math.min(...scr.map(b=>b.p.d)),r1=dS+2.8,x0=X(Math.max(rMin,0)),x1=X(r1);
    ctx.fillStyle=css('--grid');ctx.globalAlpha=0.55;ctx.fillRect(x0,Tp,x1-x0,ph);ctx.globalAlpha=1;
    ctx.fillStyle=muted;ctx.font='700 11px "Atkinson Hyperlegible",sans-serif';ctx.textAlign='left';ctx.textBaseline='top';
    const t1='no room for water',t2='between: εr rough';const w=Math.max(ctx.measureText(t1).width,ctx.measureText(t2).width)+8;if(x1-x0>40){const bx=x1-w>x0?x1-w-2:x0+2;ctx.fillStyle=css('--surface');ctx.fillRect(bx,Tp+3,w,28);ctx.fillStyle=muted;ctx.fillText(t1,bx+4,Tp+5);root.TpDraw.textSub(ctx,t2,bx+4,Tp+18);}}
  // lesson 03: where Keesom's formula fails. Shade r < r* (coupling u₁u₂/4πε₀εr r³kT > 1) and name the regimes of the rotating pair
  const kRow=M.check?M.rows.find(b=>b.id==='keesom'):null;let xStar=null;const regimeBand=[];
  if(kRow&&!force){const rs=P.rStar(kRow.p,g);
    if(rs>rMin){xStar=Math.min(L+pw,X(rs));const x0=X(Math.max(rMin,log?rMin:0));
      ctx.save();ctx.fillStyle=kRow.color;ctx.globalAlpha=0.06;ctx.fillRect(x0,Tp,xStar-x0,ph);ctx.globalAlpha=0.6;ctx.strokeStyle=kRow.color;ctx.setLineDash([2,3]);
      ctx.beginPath();ctx.moveTo(xStar,Tp);ctx.lineTo(xStar,Tp+ph);ctx.stroke();ctx.restore();
      ctx.fillStyle=kRow.color;ctx.font='800 12px "Atkinson Hyperlegible",sans-serif';ctx.textBaseline='top';
      const t1='dipoles lock',t2='r* = '+rs.toFixed(1)+' Å';const w1=ctx.measureText(t1).width;
      ctx.textAlign=xStar-x0>w1+10?'right':'left';const tx=ctx.textAlign==='right'?xStar-5:xStar+5;ctx.fillText(t1,tx,Tp+5);
      ctx.font='600 11px "Atkinson Hyperlegible",sans-serif';ctx.fillText(t2,tx,Tp+20);
      regimeBand.push({x:Math.min(tx,tx-(ctx.textAlign==='right'?w1:0)),y:Tp+3,w:w1+4,h:30});}
    // regimes from the local exponent of the exact average: free rotation (slope < −5.5), crossover, locked (slope > −3.5)
    const sl=r=>P.slope('keesom',r,kRow.p,g),dK=kRow.p.d,cross=(target)=>{let a=dK,b=rMax;if((sl(a)-target)*(sl(b)-target)>0)return null;for(let i=0;i<50;i++){const m=(a+b)/2;if((sl(a)-target)*(sl(m)-target)<=0)b=m;else a=m;}return (a+b)/2;};
    const rf=sl(dK)<-5.5?dK:cross(-5.5)??dK,rl=sl(dK)>-3.5?(cross(-3.5)??rMax):null;
    const zones=[];if(rl!=null)zones.push(['locked (r⁻³)',dK,rl]);zones.push(['crossover',rl??dK,rf]);zones.push(['free rotation (r⁻⁶)',rf,rMax]);
    ctx.font='700 11.5px "Atkinson Hyperlegible",sans-serif';ctx.textBaseline='bottom';ctx.textAlign='center';const yb=Tp+ph-4;
    for(const [t,a,b] of zones){if(!(b>a))continue;const xa=Math.max(L,X(Math.max(a,rMin))),xb=Math.min(L+pw,X(Math.min(b,rMax)));if(xb-xa<8)continue;
      ctx.save();ctx.strokeStyle=kRow.color;ctx.globalAlpha=0.7;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(xa+2,yb-15);ctx.lineTo(xa+2,yb-19);ctx.lineTo(xb-2,yb-19);ctx.lineTo(xb-2,yb-15);ctx.stroke();ctx.restore();
      const w=ctx.measureText(t).width;if(w<xb-xa+30){const cx=Math.max(L+w/2+2,Math.min(L+pw-w/2-2,(xa+xb)/2));ctx.fillStyle=css('--surface');ctx.globalAlpha=0.9;ctx.fillRect(cx-w/2-3,yb-14,w+6,14);ctx.globalAlpha=1;ctx.fillStyle=kRow.color;ctx.fillText(t,cx,yb);}}
    regimeBand.push({x:L,y:yb-22,w:pw,h:22});}
  const labels=[],polys=[];if(!force){const yk=log?Y(U):Y(-U);polys.push([[L,yk],[L+pw,yk]]);}
  M.rows.forEach((b,i)=>{
    const col=b.color,R=P.ROWS[b.id];
    if(M.extras&&R.formula){ // with Terms on, the textbook formula is the term itself (drawn below), so only the aligned limit here
      for(const [fn,dash] of (M.terms?[['aligned',[2,4]]]:[['formula',[7,5]],['aligned',[2,4]]]).filter(([f])=>!M.extraShow||M.extraShow[f]!==false)){ctx.save();ctx.setLineDash(dash);ctx.strokeStyle=col;ctx.lineWidth=1.6;ctx.beginPath();let on=false;
        const f=r=>R[fn](r,b.p,g),pl=[];polys.push(pl);
        for(let k=0;k<=N;k++){const r=rAt(k);if(!log&&r<b.p.d)continue;let v=val(f,r,force,kd);if(log)v=Math.abs(v);
          const x=X(r),y=Y(v);if(!Number.isFinite(y))continue;pl.push([x,y]);on?ctx.lineTo(x,y):ctx.moveTo(x,y);on=true;}
        if(fn==='formula'&&xStar!=null&&b===kRow){const pa=new Path2D();pl.forEach(([x,y],j)=>j?pa.lineTo(x,y):pa.moveTo(x,y));ctx.beginPath();splitStroke(ctx,pa,xStar,1,Tp,ph);}
        else ctx.stroke();ctx.restore();}
    }
    if(M.terms){const pt=parts(b,g);
      for(const [fn,which] of [[pt.att,'att'],[pt.rep,'rep']]){if(!fn)continue;
        const pts=[];for(let k=0;k<=N;k++){const r=rAt(k);if(!log&&g.hard&&r<b.p.d)continue;let v=val(fn,r,force,kd);if(log)v=Math.abs(v);const x=X(r),y=Y(v);if(Number.isFinite(y))pts.push([x,y,r]);}
        polys.push(pts);
        if(!(log&&which==='att')){ctx.save();ctx.setLineDash(which==='att'?[10,5]:[4,4]);ctx.strokeStyle=col;ctx.globalAlpha=0.85;ctx.lineWidth=1.7;ctx.beginPath();
          const pa=new Path2D();pts.forEach(([x,y],j)=>{const yy=Math.max(Tp-50,Math.min(Tp+ph+50,y));j?pa.lineTo(x,yy):pa.moveTo(x,yy);});
          if(which==='att'&&xStar!=null&&b===kRow)splitStroke(ctx,pa,xStar,0.85,Tp,ph);else ctx.stroke(pa);ctx.restore();}
        const set=which==='att'?pt.eq:pt.eqRep,e=set&&(force?set.F:set.phi);
        const pos=which==='rep'||fn(b.r*1e-10)>0||fn(rMax*1e-10)>0; // a positive (repulsive) term: its label goes above the curve
        if(e)labels.push({pts,e,col,which,i,pos});}}
    ctx.strokeStyle=col;ctx.lineWidth=2.4;let prevPos=null;ctx.beginPath();let on=false;let mp=[];polys.push(mp);
    for(const [r,v] of curves[i]){if(!Number.isFinite(v)){on=false;mp=[];polys.push(mp);continue;}
      const pos=v>0,y=log?Y(Math.abs(v)):Y(v),x=X(r);mp.push([x,y]);
      if(log&&prevPos!==null&&pos!==prevPos){ctx.stroke();ctx.setLineDash(pos?[6,4]:[]);ctx.beginPath();on=false;}
      if(log&&prevPos===null)ctx.setLineDash(pos?[6,4]:[]);
      prevPos=pos;on?ctx.lineTo(x,y):ctx.moveTo(x,y);on=true;}
    ctx.stroke();ctx.setLineDash([]);
  });
  // equation labels: placed where no curve passes (preferably to the lower right of their curve), with a small arrow to it.
  // The placement is cached and only recomputed when the curves change.
  for(const q of regimeBand)for(let y=q.y;y<=q.y+q.h;y+=G)polys.push([[q.x,y],[q.x+q.w,y]]);
  if(labels.length){const ink=css('--ink'),stacked=pw>=420,seen=new Set();
    const list=labels.filter(lb=>{const key=lb.e.num+lb.e.hl;if(lb.which==='rep'&&seen.has(key))return false;seen.add(key);return true;}); // one label for the same repulsive term
    const sig=[W,H,L,pw,ph,log,force,inJ,stacked,y0,y1,xStar,...list.map(lb=>lb.e.num+lb.pts.length+(lb.pts[lb.pts.length>>1]||[]).join(','))].join('|');
    if(cv._lbl?.sig!==sig)cv._lbl={sig,placed:placeLabels(ctx,list,polys,{L,Tp,pw,ph,stacked})};
    for(const q of cv._lbl.placed){const lb=list[q.k];if(!lb)continue;const {bx,by,w,h,ax,ay}=q;
      drawArrow(ctx,bx,by,w,h,ax,ay,lb.col);
      ctx.save();ctx.globalAlpha=0.92;ctx.fillStyle=css('--surface');ctx.fillRect(bx,by,w,h);ctx.restore();
      ctx.strokeStyle=lb.col;ctx.lineWidth=1;ctx.setLineDash(lb.which==='att'?[4,3]:[2,2]);ctx.strokeRect(bx+0.5,by+0.5,w-1,h-1);ctx.setLineDash([]);
      eqDraw(ctx,lb.e,bx,by,w,h,stacked,lb.col,ink);}}
  // current points
  M.rows.forEach(b=>{const r=Math.max(rMin,Math.min(rMax,b.r)),R=P.ROWS[b.id];
    if(!log&&g.hard&&r<b.p.d)return;
    let v=log?Math.abs(val(x=>R.phi(x,b.p,g),r,force,kd)):val(x=>P.total(b.id,x,b.p,g,b.A),r,force,kd);
    const x=X(r),y=Y(v);if(!Number.isFinite(y))return;
    ctx.beginPath();ctx.arc(x,Math.max(Tp,Math.min(Tp+ph,y)),5.5,0,2*Math.PI);ctx.fillStyle=b.color;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=css('--surface');ctx.stroke();});
  ctx.restore();
  ctx.strokeStyle=axis;ctx.lineWidth=1;ctx.strokeRect(L+0.5,Tp+0.5,pw,ph);
}
/* tick label m × 10ⁿ, n from the tick step so all ticks share one exponent */
const sci=(v,st)=>{if(Math.abs(v)<st*1e-6)return '0';const n=Math.floor(Math.log10(Math.abs(st))+1e-9),m=v/10**n;return (+m.toFixed(Math.abs(m)<10&&Math.abs(m-Math.round(m))>1e-6?1:0)+'').replace('-','−')+' × 10'+sup(n);};
const sup=e=>String(e).replace('-','⁻').replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const fmt=v=>{const a=Math.abs(v);return a===0?'0':a>=100?v.toFixed(0):a>=10?(+v.toFixed(1))+'':a>=0.01?(+v.toFixed(2))+'':v.toExponential(0);};
root.TpPlot={draw};
})(typeof globalThis!=='undefined'?globalThis:this);
