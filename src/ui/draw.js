/* Drawing of the partners (ions, dipoles, non-polar molecules, atoms, H-bond donor and acceptor) on a 2D canvas.
 * Arrow convention: a dipole arrow points from the negative to the positive end. Angles: from +x, anticlockwise. */
(function(root){
'use strict';
const COL={plus:'#d8382c',minus:'#2a78d6',dipole:'#1b9e6f',polar:'#9b988f',atom:'#7b8fa8',oxygen:'#c4473a',hyd:'#f2f1ec',lone:'#8b5fbf',induced:'#e0a526'};
function ball(ctx,x,y,R,fill,dark){
  const g=ctx.createRadialGradient(x-R*0.35,y-R*0.4,R*0.1,x,y,R);
  g.addColorStop(0,shade(fill,0.45));g.addColorStop(0.7,fill);g.addColorStop(1,shade(fill,-0.25));
  ctx.beginPath();ctx.arc(x,y,R,0,2*Math.PI);ctx.fillStyle=g;ctx.fill();
  ctx.lineWidth=1;ctx.strokeStyle=dark?'#00000055':'#0000002a';ctx.stroke();
}
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;
  const t=f>0?255:0,a=Math.abs(f);r=Math.round(r+(t-r)*a);g=Math.round(g+(t-g)*a);b=Math.round(b+(t-b)*a);return `rgb(${r},${g},${b})`;}
/* arrow centred on (x,y) along screen angle ang (rad, anticlockwise), half-length L */
function arrow(ctx,x,y,ang,L,color,w){
  if(L<1.5)return;
  const dx=Math.cos(ang)*L,dy=-Math.sin(ang)*L,hx=x+dx,hy=y+dy,head=Math.min(L*0.7,Math.max(5,w*2.6));
  ctx.save();ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=w;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x-dx,y-dy);ctx.lineTo(hx-Math.cos(ang)*head*0.6,hy+Math.sin(ang)*head*0.6);ctx.stroke();
  const a1=ang+Math.PI-0.45,a2=ang+Math.PI+0.45;
  ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx+Math.cos(a1)*head,hy-Math.sin(a1)*head);ctx.lineTo(hx+Math.cos(a2)*head,hy-Math.sin(a2)*head);ctx.closePath();ctx.fill();
  ctx.restore();
}
function label(ctx,x,y,text,size,color){ctx.save();ctx.font=`700 ${size}px "Atkinson Hyperlegible",system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(text,x,y);ctx.restore();}
const chargeText=q=>(Math.abs(q)===1?'':Math.abs(q))+(q>0?'+':q<0?'−':'0');
/* kind: ion | dipole | polar | atom | donor | acceptor. o: {q, ang (screen angle of the dipole), len (0–1 arrow scale), induced:{ang,len}, flicker} */
function species(ctx,kind,x,y,R,o={}){
  const dark=o.dark;
  if(kind==='ion'){ball(ctx,x,y,R,o.q>0?COL.plus:o.q<0?COL.minus:COL.polar,dark);label(ctx,x,y+1,chargeText(o.q),Math.max(10,R*0.8),'#fff');}
  else if(kind==='dipole'){ball(ctx,x,y,R,COL.dipole,dark);arrow(ctx,x,y,o.ang||0,R*0.72*(o.len??1),'#fff',Math.max(2,R*0.13));}
  else if(kind==='polar'||kind==='atom'){ball(ctx,x,y,R,kind==='atom'?COL.atom:COL.polar,dark);
    if(o.induced)arrow(ctx,x,y,o.induced.ang,R*0.75*o.induced.len,COL.induced,Math.max(2,R*0.12));}
  else if(kind==='donor'){ // H at (x,y), oxygen to the left
    const Ro=R*1.25;ball(ctx,x-R*0.55-Ro*0.75,y,Ro,COL.oxygen,dark);ball(ctx,x,y,R*0.55,COL.hyd,dark);
    label(ctx,x,y+R*0.55+9,'δ+',Math.max(10,R*0.45),dark?'#fff':'#333');label(ctx,x-R*0.55-Ro*0.75,y+1,'O',Math.max(10,R*0.7),'#fff');}
  else if(kind==='acceptor'){const a=(o.ang||0)+Math.PI;
    for(const s of [-0.5,0.5]){const ax=x+Math.cos(a+s)*R*0.95,ay=y-Math.sin(a+s)*R*0.95;
      ctx.save();ctx.translate(ax,ay);ctx.rotate(-(a+s));ctx.beginPath();ctx.ellipse(0,0,R*0.38,R*0.22,0,0,2*Math.PI);ctx.fillStyle=COL.lone+'cc';ctx.fill();ctx.restore();}
    ball(ctx,x,y,R,COL.oxygen,dark);arrow(ctx,x,y,o.ang||0,R*0.65,'#fff',Math.max(2,R*0.12));}
  if(o.flicker)arrow(ctx,x,y,o.flicker,R*0.75,COL.induced,Math.max(2,R*0.12));
}
/* induced dipole direction (screen angle) at the right partner for a dipole at the left with in-plane angle a: field ∝ (2cos a, sin a·(−1)) */
const inducedAngle=a=>Math.atan2(-Math.sin(a),2*Math.cos(a));
/* canvas text with εr drawn as ε with a subscript r (left-aligned at x) */
function textSub(c,t,x,y){const parts=t.split(/(εr)(?![a-zA-Z])/),f=c.font,m=f.match(/([\d.]+)px/),px=m?+m[1]:12,small=f.replace(/[\d.]+px/,(px*0.68).toFixed(1)+'px'),al=c.textAlign;c.textAlign='left';
  for(const s of parts){if(s==='εr'){c.fillText('ε',x,y);x+=c.measureText('ε').width;c.font=small;c.fillText('r',x,y+px*0.28);x+=c.measureText('r').width+px*0.05;c.font=f;}
    else if(s){c.fillText(s,x,y);x+=c.measureText(s).width;}}
  c.textAlign=al;return x;}
root.TpDraw={COL,ball,arrow,species,label,inducedAngle,shade,textSub};
})(typeof globalThis!=='undefined'?globalThis:this);
