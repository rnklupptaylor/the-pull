/* One-dimensional test bench: a fixed partner at r = 0 and a movable partner at distance r on the x axis.
 * Motion: velocity-Verlet with a uniform friction (time constant tau) that stands for energy lost to the surroundings,
 * so every run comes to rest. Adaptive time step: the partner moves at most 0.005 Å per step.
 * Hard contact: an inelastic wall at r = d. */
(function(root){
'use strict';
const P=root.TpPhysics,{C}=P;
const MOVE=0.005e-10,DT_MIN=1e-17,DT_MAX=2e-14;

function make(id,over={}){
  const p={...P.rowDefaults(id),...over};
  return {id,p,r:p.r0,v:0,t:0,status:'ready',A:null,ang:{t1:0,p1:0,t2:0,p2:0},touched:false};
}
function refresh(b,g){b.A=P.coreA(b.id,b.p,g);}
/* With thermal motion on, the separation r of two partners free to move in 3D also feels the entropic push 2kT/r
 * (there is more room at larger r: the radial part of Brownian motion in 3D). */
/* Pulling by hand: while the user drags a partner, a spring of stiffness K_PULL (1 N/m = 100 pN per Å) joins it to the
 * pointer at b.pull (Å). The partner lags behind the pointer by F/K, so a strong pull is hard to overcome. */
const K_PULL=1;
function pullForce(b,r){return b.pull==null?0:K_PULL*(b.pull*C.ANG-r);}
function accel(b,r,g){let F=P.force(b.id,r,b.p,g,b.A)+pullForce(b,r);if(g.thermal)F+=2*P.kT(g)/r;return F/(b.p.m*C.AMU);}
/* standard normal random number (Box–Muller) */
function gauss(){let u=0;while(u===0)u=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*Math.random());}
function wallR(b,g){return g.hard||b.p.hardOnly?b.p.d*C.ANG:0;}

/* Advance one bench by simulated time T (s). Returns number of steps taken. */
function advance(b,T,g,maxSteps=20000){
  if(b.pull!=null)b.status='running';
  if(b.status==='rest'||b.status==='apart')return 0;
  if(b.A==null)refresh(b,g);
  b.status='running';
  let r=b.r*C.ANG,v=b.v,a=accel(b,r,g),left=T,steps=0;const wall=wallR(b,g),tau=g.tau,m=b.p.m*C.AMU,kTm=P.kT(g)/m;
  while(left>0&&steps<maxSteps){
    let dt=DT_MAX;
    if(Math.abs(v)>0)dt=Math.min(dt,MOVE/Math.abs(v));
    if(Math.abs(a)>0)dt=Math.min(dt,Math.sqrt(2*MOVE/Math.abs(a)));
    dt=Math.max(DT_MIN,Math.min(dt,left));
    v+=0.5*dt*a;               // half kick
    r+=dt*v;                   // drift
    {const e=Math.exp(-dt/tau);v*=e;  // friction (exact for this sub-step)
     if(g.thermal)v+=Math.sqrt(kTm*(1-e*e))*gauss();}  // thermal kicks that balance the friction (Langevin, same T and τ)
    if(wall&&r<wall){r=wall;if(v<0){v=0;b.touched=true;}}
    a=accel(b,r,g);
    v+=0.5*dt*a;               // half kick
    if(wall&&r<=wall&&v<0)v=0;
    left-=dt;steps++;b.t+=dt;
  }
  b.r=r/C.ANG;b.v=v;
  // at rest: kinetic energy and the work a force would do over 0.01 Å both far below kT
  const kTv=P.kT(g),F=a*m-pullForce(b,r),pushIn=wall&&b.r<=b.p.d+1e-9&&F<0;
  if(b.pull==null&&!g.thermal&&0.5*m*v*v<1e-4*kTv&&(Math.abs(F)*1e-10<1e-5*kTv||pushIn))b.status='rest';
  if(b.pull==null&&b.r>(g.thermal&&b.p.apartR?b.p.apartR:80)&&v>0)b.status='apart';
  return steps;
}
/* Integrate until the bench rests (or a time limit), for "Skip to the end". */
function settle(b,g,limit=g.thermal?3e-10:2e-8){let n=0;while(b.status!=='rest'&&b.status!=='apart'&&b.t<limit&&n<4000){advance(b,2e-13,g,50000);n++;}return b;}
function reset(b){b.pull=null;b.r=b.p.r0;b.v=0;b.t=0;b.status='ready';b.touched=false;}
/* simulated seconds per real second that make the fastest motion about `target` Å per second on screen */
function autoSpeed(b,g,target=8){
  if(b.status==='rest'||b.status==='apart')return Infinity;
  if(b.A==null)refresh(b,g);
  const m=b.p.m*C.AMU,F=Math.abs(P.force(b.id,b.r*C.ANG,b.p,g,b.A));
  const vc=Math.max(Math.abs(b.v),Math.sqrt(F*1e-10/m),Math.min(F*g.tau/m,1e9),1e-3);
  return target*1e-10/vc;
}
/* Boltzmann-weighted tumbling of the drawn arrows (Metropolis, a few moves per frame). */
function tumble(b,g,moves=6){
  const R=P.ROWS[b.id];if(!R.rot)return;
  const r=b.r*C.ANG,a=b.ang;let e=P.orientEnergy(b.id,r,b.p,g,a);
  for(let i=0;i<moves;i++){
    const k=R.rot==='ionDipole'?2:R.rot==='debye'?1:(Math.random()<0.5?1:2),tk='t'+k,pk='p'+k,old=[a[tk],a[pk]];
    // random rotation step on the sphere (accept with the sinθ measure)
    a[tk]+= (Math.random()-0.5)*0.5;a[pk]+=(Math.random()-0.5)*0.8;
    if(a[tk]<0){a[tk]=-a[tk];a[pk]+=Math.PI;}if(a[tk]>Math.PI){a[tk]=2*Math.PI-a[tk];a[pk]+=Math.PI;}
    const e2=P.orientEnergy(b.id,r,b.p,g,a),jac=Math.abs(Math.sin(a[tk]))/Math.max(1e-9,Math.abs(Math.sin(old[0])));
    if(Math.random()<Math.min(1,jac*Math.exp(-(e2-e))))e=e2;else{a[tk]=old[0];a[pk]=old[1];}
  }
}
root.TpBench={K_PULL,pullForce,make,refresh,advance,settle,reset,autoSpeed,tumble};
})(typeof globalThis!=='undefined'?globalThis:this);
