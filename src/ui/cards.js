/* Start-menu pictures, drawn on canvas: each lesson's pair above a sketch of its φ(r) curve. */
(function(root){
'use strict';
const D=root.TpDraw;
const SCENES={
  charges:{a:['ion',{q:1}],b:['ion',{q:-1}],n:1,col:'#c4473a'},
  hydration:{a:['ion',{q:1}],b:['dipole',{ang:0}],n:2,col:'#2a78d6'},
  dipoles:{a:['dipole',{ang:0}],b:['dipole',{ang:0.5,len:0.9}],n:3,col:'#1b9e6f'},
  dispersion:{a:['polar',{flicker:2.4}],b:['polar',{induced:{ang:D.inducedAngle(2.4),len:1}}],n:6,col:'#c0882a'},
  repulsion:{a:['atom',{}],b:['atom',{}],n:12,col:'#8b5fbf',lj:true},
  hbond:{a:['donor',{atom:'O'}],b:['acceptor',{ang:0,acceptor:root.TpPhysics.ACCEPTORS.water}],n:2,col:'#1a8f9a'},
};
function render(cv,id){
  const W=cv.width=640,H=cv.height=360,c=cv.getContext('2d');
  c.fillStyle='#141413';c.fillRect(0,0,W,H);
  if(id==='sort'){ // log–log fan of straight lines
    c.strokeStyle='#3a3a36';c.lineWidth=1;for(let i=0;i<6;i++){c.beginPath();c.moveTo(60,40+i*55);c.lineTo(600,40+i*55);c.stroke();}
    const cols=['#d8382c','#2a78d6','#1b9e6f','#c0882a'],ns=[1,2,3,6];
    ns.forEach((n,i)=>{c.strokeStyle=cols[i];c.lineWidth=5;c.beginPath();c.moveTo(80,50+i*14);c.lineTo(600,Math.min(330,50+i*14+n*42));c.stroke();
      c.fillStyle=cols[i];c.font='700 26px "JetBrains Mono",monospace';c.fillText('r⁻'+'¹²³⁶'[i],500-i*0,Math.min(318,40+i*14+n*42)-6);});
    return;}
  if(id==='lab'){
    for(let i=0;i<4;i++){const y=55+i*80;c.strokeStyle='#3a3a36';c.setLineDash([6,6]);c.beginPath();c.moveTo(20,y+38);c.lineTo(620,y+38);c.stroke();c.setLineDash([]);
      const kinds=[['ion',{q:1}],['dipole',{ang:0}],['polar',{flicker:1}],['atom',{}]],k=kinds[i];
      D.species(c,k[0],70,y,24,{...k[1],dark:true});D.species(c,i?'dipole':'ion',140+i*70,y,24,{q:-1,ang:Math.PI*i/3,dark:true});}
    c.strokeStyle='#7d8fa5';c.lineWidth=4;c.beginPath();for(let x=0;x<=200;x++){const r=1+x/40;const v=4*(r**-12-r**-6);c.lineTo(440+x*0.8,200-v*120);}c.stroke();
    return;}
  if(id==='theory'){c.fillStyle='#e8e7e1';c.font='italic 34px "STIX Two Text",Georgia,serif';
    ['φ = Q₁Q₂ / 4πε₀εr r','φ = −u₁²u₂² / 3(4πε₀)²kT r⁶','φ = −¾ hν α₀² / (4πε₀)² r⁶'].forEach((t,i)=>root.TpDraw.textSub(c,t,40,110+i*80));return;}
  const s=SCENES[id];if(!s)return;
  // curve
  c.strokeStyle='#4a4a45';c.lineWidth=1.5;c.beginPath();c.moveTo(40,230);c.lineTo(610,230);c.stroke();
  c.strokeStyle=s.col;c.lineWidth=5;c.beginPath();
  for(let x=0;x<=540;x+=3){const r=1+x/90;const v=s.lj?4*((1/r)**12-(1/r)**6)*1.6:-((1/r)**s.n)+0.45*(1/r)**12;c.lineTo(70+x,230-Math.max(-1.6,Math.min(1.6,v))*-1*-80);}
  c.stroke();
  c.setLineDash([8,6]);c.strokeStyle='#9b988f';c.lineWidth=2;c.beginPath();c.moveTo(40,262);c.lineTo(610,262);c.stroke();c.setLineDash([]);
  c.fillStyle='#9b988f';c.font='700 20px "Atkinson Hyperlegible",sans-serif';c.fillText('−kT',560,290);
  D.species(c,s.a[0],170,105,46,{...s.a[1],dark:true});D.species(c,s.b[0],300,105,46,{...s.b[1],dark:true});
  c.fillStyle='#c3c2b7';c.font='700 30px "JetBrains Mono",monospace';c.fillText(s.lj?'r⁻¹² − r⁻⁶':'r⁻'+String(s.n).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]),420,118);
}
root.TpCards={render};
})(typeof globalThis!=='undefined'?globalThis:this);
