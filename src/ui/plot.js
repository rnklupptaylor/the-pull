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
  M.rows.forEach((b,i)=>{
    const col=b.color,R=P.ROWS[b.id];
    if(M.extras&&R.formula){
      for(const [fn,dash] of [['formula',[7,5]],['aligned',[2,4]]]){ctx.save();ctx.setLineDash(dash);ctx.strokeStyle=col;ctx.lineWidth=1.6;ctx.beginPath();let on=false;
        const f=r=>R[fn](r,b.p,g);
        for(let k=0;k<=N;k++){const r=rAt(k);if(!log&&r<b.p.d)continue;let v=val(f,r,force,kd);if(log)v=Math.abs(v);
          const x=X(r),y=Y(v);if(!Number.isFinite(y))continue;on?ctx.lineTo(x,y):ctx.moveTo(x,y);on=true;}
        ctx.stroke();ctx.restore();}
    }
    ctx.strokeStyle=col;ctx.lineWidth=2.4;let prevPos=null;ctx.beginPath();let on=false;
    for(const [r,v] of curves[i]){if(!Number.isFinite(v)){on=false;continue;}
      const pos=v>0,y=log?Y(Math.abs(v)):Y(v),x=X(r);
      if(log&&prevPos!==null&&pos!==prevPos){ctx.stroke();ctx.setLineDash(pos?[6,4]:[]);ctx.beginPath();on=false;}
      if(log&&prevPos===null)ctx.setLineDash(pos?[6,4]:[]);
      prevPos=pos;on?ctx.lineTo(x,y):ctx.moveTo(x,y);on=true;}
    ctx.stroke();ctx.setLineDash([]);
  });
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
