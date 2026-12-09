/* φ(r)/kT plot for the rows of a lesson. Linear mode: total energy including the repulsive core.
 * Log–log mode: |φ|/kT of the attraction alone, so each law r⁻ⁿ is a straight line of slope −n (dashed where φ > 0).
 * Marks: the −kT line (|φ| = kT in log mode) and each partner's current position. */
(function(root){
'use strict';
const P=root.TpPhysics;
function css(v){return getComputedStyle(document.documentElement).getPropertyValue(v).trim();}
function niceStep(span,n){const raw=span/n,p=10**Math.floor(Math.log10(raw)),m=raw/p;return (m<1.5?1:m<3.5?2:m<7.5?5:10)*p;}
function draw(cv,M){
  const dpr=window.devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
  const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
  const ink=css('--ink'),ink2=css('--ink-2'),grid=css('--grid'),axis=css('--axis'),muted=css('--muted');
  const L=54,R=14,Tp=12,B=34,pw=W-L-R,ph=H-Tp-B;if(pw<40||ph<40)return;
  const g=M.g,kT=P.kT(g),log=M.mode==='log';
  const dMin=Math.min(...M.rows.map(b=>b.p.d)),rMin=log?Math.max(1,dMin*0.8):Math.max(0,dMin*0.75),rMax=M.rMax;
  // sample curves
  const N=360,curves=M.rows.map(b=>{const pts=[],A=b.A;for(let i=0;i<=N;i++){
      const r=log?rMin*(rMax/rMin)**(i/N):rMin+(rMax-rMin)*i/N;
      const hardCut=(g.hard||P.ROWS[b.id].ownCore&&g.hard)&&r<b.p.d;
      let v;if(log)v=P.ROWS[b.id].phi(r*1e-10,b.p,g)/kT;else v=hardCut?NaN:P.total(b.id,r*1e-10,b.p,g,A)/kT;
      pts.push([r,v]);}return pts;});
  let y0,y1;
  if(log){y0=1e-4;y1=1e3;
    const mx=Math.max(...curves.flatMap(c=>c.map(p=>Math.abs(p[1])).filter(Number.isFinite)));if(mx<10)y1=100;if(mx>1e3)y1=1e4;}
  else{let mn=-2;for(const c of curves)for(const [,v] of c)if(Number.isFinite(v))mn=Math.min(mn,v);
    mn=Math.max(mn,-400);y0=mn*1.12;y1=Math.max(1.5,-y0*0.45);}
  const X=r=>L+pw*(log?Math.log(r/rMin)/Math.log(rMax/rMin):(r-rMin)/(rMax-rMin));
  const Y=v=>log?Tp+ph*(1-Math.log(Math.max(v,y0*1e-3)/y0)/Math.log(y1/y0)):Tp+ph*(y1-v)/(y1-y0);
  ctx.font='12px "JetBrains Mono",monospace';ctx.lineWidth=1;
  // grid + ticks
  ctx.strokeStyle=grid;ctx.fillStyle=muted;ctx.textAlign='center';ctx.textBaseline='top';
  if(log){for(let e=0;e<=2;e++)for(const m of [1,2,5]){const r=m*10**e;if(r<rMin||r>rMax)continue;const x=X(r);
      ctx.beginPath();ctx.moveTo(x,Tp);ctx.lineTo(x,Tp+ph);ctx.stroke();ctx.fillText(String(r),x,Tp+ph+5);}}
  else{const st=niceStep(rMax-rMin,8);for(let r=Math.ceil(rMin/st)*st;r<=rMax+1e-9;r+=st){const x=X(r);ctx.beginPath();ctx.moveTo(x,Tp);ctx.lineTo(x,Tp+ph);ctx.stroke();ctx.fillText(+r.toFixed(2)+'',x,Tp+ph+5);}}
  ctx.textAlign='right';ctx.textBaseline='middle';
  if(log){for(let e=Math.round(Math.log10(y0));e<=Math.round(Math.log10(y1));e++){const y=Y(10**e);ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(L+pw,y);ctx.stroke();ctx.fillText(e===0?'1':e===1?'10':e===2?'100':'10'+sup(e),L-6,y);}}
  else{const st=niceStep(y1-y0,6);for(let v=Math.ceil(y0/st)*st;v<=y1+1e-9;v+=st){const y=Y(v);ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(L+pw,y);ctx.stroke();ctx.fillText(fmt(v),L-6,y);}
    ctx.strokeStyle=axis;ctx.beginPath();ctx.moveTo(L,Y(0));ctx.lineTo(L+pw,Y(0));ctx.stroke();}
  // kT line
  const yk=log?Y(1):Y(-1);ctx.save();ctx.setLineDash([5,4]);ctx.strokeStyle=ink2;ctx.beginPath();ctx.moveTo(L,yk);ctx.lineTo(L+pw,yk);ctx.stroke();ctx.restore();
  ctx.fillStyle=ink2;ctx.textAlign='right';ctx.textBaseline='bottom';ctx.font='700 12px "Atkinson Hyperlegible",sans-serif';ctx.fillText(log?'|φ| = kT':'φ = −kT',L+pw-4,yk-2);
  // axis labels
  ctx.fillStyle=ink2;ctx.textAlign='right';ctx.textBaseline='alphabetic';ctx.fillText('r (Å)',L+pw,H-3);
  ctx.save();ctx.translate(13,Tp+ph/2);ctx.rotate(-Math.PI/2);ctx.textAlign='center';ctx.fillText(log?'|φ| / kT':'φ / kT',0,0);ctx.restore();
  // curves
  ctx.save();ctx.beginPath();ctx.rect(L,Tp,pw,ph);ctx.clip();
  M.rows.forEach((b,i)=>{
    const col=b.color;
    if(M.extras&&P.ROWS[b.id].formula){
      for(const [fn,dash] of [['formula',[7,5]],['aligned',[2,4]]]){ctx.save();ctx.setLineDash(dash);ctx.strokeStyle=col;ctx.lineWidth=1.6;ctx.beginPath();let on=false;
        for(let k=0;k<=N;k++){const r=log?rMin*(rMax/rMin)**(k/N):rMin+(rMax-rMin)*k/N;if(!log&&r<b.p.d)continue;let v=P.ROWS[b.id][fn](r*1e-10,b.p,g)/kT;if(log)v=Math.abs(v);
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
  M.rows.forEach(b=>{const r=Math.max(rMin,Math.min(rMax,b.r));let v=log?Math.abs(P.ROWS[b.id].phi(r*1e-10,b.p,g))/kT:P.total(b.id,r*1e-10,b.p,g,b.A)/kT;
    if(!log&&(g.hard)&&r<b.p.d)return;const x=X(r),y=Y(v);if(!Number.isFinite(y))return;
    ctx.beginPath();ctx.arc(x,Math.max(Tp,Math.min(Tp+ph,y)),5.5,0,2*Math.PI);ctx.fillStyle=b.color;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=css('--surface');ctx.stroke();});
  ctx.restore();
  ctx.strokeStyle=axis;ctx.lineWidth=1;ctx.strokeRect(L+0.5,Tp+0.5,pw,ph);
}
const sup=e=>String(e).replace('-','⁻').replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const fmt=v=>Math.abs(v)>=100?v.toFixed(0):Math.abs(v)>=10?(+v.toFixed(1))+'':(+v.toFixed(2))+'';
root.TpPlot={draw};
})(typeof globalThis!=='undefined'?globalThis:this);
