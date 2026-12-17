/* Pair interactions: energies φ(r) in joules for one fixed partner (left) and one movable partner (right) on the x axis.
 * Every row uses the textbook expression in SI units, divided by the relative permittivity εr where the medium screens it.
 * Rows whose molecules rotate freely use the exact Boltzmann orientational average (a free energy, i.e. a potential of mean
 * force). Far apart this gives the familiar r⁻⁴ / r⁻⁶ formulas; close in, where |φ| exceeds kT, it turns into the aligned result.
 * Units of the parameter object p: charges in e, dipole moments u in D, polarisabilities α₀ in Å³ (i.e. ×4πε₀·10⁻³⁰ C²m²J⁻¹),
 * ionisation energies I in eV (hν = I), angles in rad, distances in Å, masses in amu, ε_LJ in K. */
(function(root){
'use strict';
const C={KB:1.380649e-23,E:1.602176634e-19,EPS0:8.8541878128e-12,H:6.62607015e-34,D:3.33564e-30,AMU:1.66053906660e-27,NA:6.02214076e23,ANG:1e-10};
C.KE=1/(4*Math.PI*C.EPS0);
const kT=g=>C.KB*g.T;

/* ln(sinh x / x), stable for all x ≥ 0 */
function lnSinhc(x){x=Math.abs(x);if(x<1e-3)return x*x/6-x**4/180;return x+Math.log1p(-Math.exp(-2*x))-Math.log(2*x);}

/* Keesom: G(K) = ln<exp(K f)> from the generated table (cubic Hermite in ln K of ln G) */
function keesomG(K){
  const T=root.TpKeesomTable;K=Math.abs(K);
  if(K<1e-3)return K*K/3;
  const u=Math.log(K),s=(u-T.u0)/T.step,n=T.lnG.length;
  if(s>=n-1)return 2*K-Math.log(6*K*K)+T.tailA/K;
  const i=Math.floor(s),t=s-i,y=T.lnG,
    y0=y[i],y1=y[i+1],m0=(i>0?(y[i+1]-y[i-1])/2:y[1]-y[0]),m1=(i+2<n?(y[i+2]-y[i])/2:y[n-1]-y[n-2]);
  const h00=2*t**3-3*t*t+1,h10=t**3-2*t*t+t,h01=-2*t**3+3*t*t,h11=t**3-t*t;
  return Math.exp(h00*y0+h10*m0+h01*y1+h11*m1);
}
/* Debye: average of exp(c(1+3t²)/2) over t = cosθ in [0,1] (32-point Gauss–Legendre on [0,1]) */
const GL=(()=>{const n=32,x=[],w=[];for(let i=0;i<n;i++){let z=Math.cos(Math.PI*(i+0.75)/(n+0.5)),pp=0;
  for(let k=0;k<100;k++){let p1=1,p2=0;for(let j=1;j<=n;j++){const p3=p2;p2=p1;p1=((2*j-1)*z*p2-(j-1)*p3)/j;}pp=n*(z*p1-p2)/(z*z-1);const dz=p1/pp;z-=dz;if(Math.abs(dz)<1e-15)break;}
  x.push((z+1)/2);w.push(1/((1-z*z)*pp*pp));}return {x,w};})();
function debyeG(c){
  c=Math.abs(c);if(c<1e-4)return c;
  if(c>40)return 2*c-Math.log(3*c);
  let s=0;for(let i=0;i<GL.x.length;i++){const t=GL.x[i];s+=GL.w[i]*Math.exp(c*(1+3*t*t)/2-2*c);}
  return 2*c+Math.log(s);
}

const uSI=d=>d*C.D, aSI=a=>a*1e-30; // α₀ as a volume (m³): α = 4πε₀ α₀'
const nu=I=>I*C.E/C.H;

/* Catalogue. n = exponent of the far-field distance dependence. extra = beyond the standard textbook set (not marked in the app).
 * anchor/mover: how the two partners are drawn. phi(r[m],p,g) → J. Optional: formula (plain far-field formula) and aligned
 * (orientation locked) for comparison curves. ang: how the averaged rows sample orientations for the animation. */
const ROWS={
  coulomb:{name:'Ion – ion',short:'Ion–ion',sub:'Coulomb',n:1,anchor:'ion1',mover:'ion2',
    phi:(r,p,g)=>C.KE*p.Q1*p.Q2*C.E*C.E/(g.epsr*r)},
  ionDipole:{name:'Ion – dipole, fixed',short:'Ion–dipole',sub:'',n:2,anchor:'ion1',mover:'dipole2',
    phi:(r,p,g)=>-C.KE*p.Q1*C.E*uSI(p.u2)*Math.cos(p.th2)/(g.epsr*r*r)},
  ionDipoleRot:{name:'Ion – dipole, rotating',short:'Ion–dipole, rot.',sub:'',n:4,extra:true,anchor:'ion1',mover:'dipole2',rot:'ionDipole',
    x:(r,p,g)=>C.KE*Math.abs(p.Q1)*C.E*uSI(p.u2)/(g.epsr*kT(g)*r*r),
    phi(r,p,g){return -kT(g)*lnSinhc(this.x(r,p,g));},
    formula(r,p,g){return -kT(g)*this.x(r,p,g)**2/6;},
    aligned(r,p,g){return -kT(g)*this.x(r,p,g);}},
  /* lesson 02 option: a water molecule beyond the ion's first hydration shell. The shell is drawn bound to the ion; the outer
   * dipole feels the ion – dipole energy screened by the water around it (its own εr = epsS = 78, whatever the global εr). */
  ionDipoleShell:{name:'Hydrated ion – dipole',short:'Hydrated ion–dipole',sub:'beyond the first shell',n:2,extra:true,anchor:'ionShell1',mover:'dipole2',
    phi:(r,p,g)=>-C.KE*p.Q1*C.E*uSI(p.u2)*Math.cos(p.th2)/(p.epsS*r*r)},
  dipoleDipole:{name:'Dipole – dipole, fixed',short:'Dipole–dipole',sub:'',n:3,anchor:'dipole1',mover:'dipole2',
    phi:(r,p,g)=>-C.KE*uSI(p.u1)*uSI(p.u2)*(2*Math.cos(p.th1)*Math.cos(p.th2)-Math.sin(p.th1)*Math.sin(p.th2)*Math.cos(p.Phi))/(g.epsr*r**3)},
  keesom:{name:'Dipole – dipole, rotating',short:'Keesom',sub:'Keesom',n:6,anchor:'dipole1',mover:'dipole2',rot:'keesom',
    K:(r,p,g)=>C.KE*uSI(p.u1)*uSI(p.u2)/(g.epsr*kT(g)*r**3),
    phi(r,p,g){return -kT(g)*keesomG(this.K(r,p,g));},
    formula(r,p,g){return -kT(g)*this.K(r,p,g)**2/3;},
    aligned(r,p,g){return -2*kT(g)*this.K(r,p,g);}},
  ionInduced:{name:'Ion – induced dipole',short:'Ion–induced',sub:'',n:4,extra:true,anchor:'ion1',mover:'polar2',
    phi:(r,p,g)=>-C.KE*(p.Q1*C.E)**2*aSI(p.a2)/(2*g.epsr*g.epsr*r**4)},
  dipoleInduced:{name:'Dipole, fixed – induced dipole',short:'Dipole–induced',sub:'',n:6,extra:true,anchor:'dipole1',mover:'polar2',
    phi:(r,p,g)=>-C.KE*uSI(p.u1)**2*aSI(p.a2)*(1+3*Math.cos(p.th1)**2)/(2*g.epsr*g.epsr*r**6)},
  debye:{name:'Dipole, rotating – induced dipole',short:'Debye',sub:'Debye',n:6,anchor:'dipole1',mover:'polar2',rot:'debye',
    c:(r,p,g)=>C.KE*uSI(p.u1)**2*aSI(p.a2)/(g.epsr*g.epsr*kT(g)*r**6),
    phi(r,p,g){return -kT(g)*debyeG(this.c(r,p,g));},
    formula(r,p,g){return -kT(g)*this.c(r,p,g);},
    aligned(r,p,g){return -2*kT(g)*this.c(r,p,g);}},
  london:{name:'Induced – induced dipole',short:'London',sub:'London',n:6,anchor:'polar1',mover:'polar2',
    /* London: −(3/2) hν1ν2/(ν1+ν2) α1α2 / r⁶ (= −(3/4) hν α² / r⁶ for like molecules). The static εr does not screen it. */
    phi:(r,p,g)=>{const n1=nu(p.I1),n2=nu(p.I2);return -1.5*C.H*n1*n2/(n1+n2)*aSI(p.a1)*aSI(p.a2)/r**6;},
    bohr:(r,p,g)=>{const n1=nu(p.I1),n2=nu(p.I2);return -2*C.H*Math.sqrt(n1*n2)*aSI(p.a1)*aSI(p.a2)/r**6;}},
  lj:{name:'Lennard-Jones 12-6',short:'Lennard-Jones',sub:'',n:6,anchor:'atom1',mover:'atom2',ownCore:true,
    phi:(r,p,g)=>{const s6=(p.sig*C.ANG/r)**6;return 4*p.epsK*C.KB*(g.hard?-s6:s6*s6-s6);}},
  hbond:{name:'Hydrogen bond',short:'H-bond',sub:'δ+ H – lone pair',n:2,anchor:'donor1',mover:'acceptor2',
    /* the δ+ hydrogen of the donor is a point charge; the acceptor is a set of point charges on its lone pairs (−) and
     * its hydrogens (+), in its real 3D geometry (TIP5P-style sites). Far away this is a charge – dipole r⁻² law. */
    phi:(r,p,g)=>C.KE*p.qH*C.E*C.E*acceptorSum(p.acc,r/C.ANG,p.th2)/(g.epsr*C.ANG)},
};
/* ---------- hydrogen-bond acceptors: point-charge sites (Å, e) relative to the acceptor atom ----------
 * Drawing plane = xy, the donor hydrogen sits on the −x side. θ = 0: one lone pair points straight at the hydrogen.
 * Lone-pair sites at 0.70 Å (as in the TIP5P water model); site charges give the molecule's dipole moment. */
const D2R=Math.PI/180;
const pol=(aDeg,len,zDeg=0)=>[len*Math.cos(aDeg*D2R)*Math.cos(zDeg*D2R),len*Math.sin(aDeg*D2R)*Math.cos(zDeg*D2R),len*Math.sin(zDeg*D2R)];
const ACCEPTORS={
  water:{atom:'O',name:'water',sites:(()=>{const q=0.241,hb=125.26+180,c=Math.cos(52.26*D2R),sn=Math.sin(52.26*D2R),L=0.9572;
    return [{k:'lp',x:pol(180,0.7),q:-q},{k:'lp',x:pol(70.53,0.7),q:-q},
      {k:'h',x:[L*c*Math.cos(hb*D2R),L*c*Math.sin(hb*D2R),L*sn],q},{k:'h',x:[L*c*Math.cos(hb*D2R),L*c*Math.sin(hb*D2R),-L*sn],q}];})()},
  ammonia:{atom:'N',name:'ammonia',sites:(()=>{const q=0.0945,a=68*D2R,L=1.012,out=[{k:'lp',x:pol(180,0.7),q:-3*q}];
    for(const ph of [0,120,240])out.push({k:'h',x:[L*Math.cos(a),L*Math.sin(a)*Math.cos(ph*D2R),L*Math.sin(a)*Math.sin(ph*D2R)],q});return out;})()},
};
/* Σ q_i / |R_i| (e/Å) seen by the donor hydrogen at the origin when the acceptor atom sits at distance r (Å), turned by θ */
function acceptorSum(acc,r,th){const A=ACCEPTORS[acc]||ACCEPTORS.water,c=Math.cos(th),s=Math.sin(th);let sum=0;
  for(const {x,q} of A.sites){const X=x[0]*c-x[1]*s+r,Y=x[0]*s+x[1]*c;sum+=q/Math.hypot(X,Y,x[2]);}return sum;}
/* donor–acceptor pairings. δ+ is chosen so that the pair at its H···A distance, lone pair facing the hydrogen,
 * has the binding energy of the gas-phase dimer (De, approximate literature values). */
const HB_PAIRS={
  ww:{label:'O–H ··· O (water → water)',don:'O',acc:'water',d:1.95,De:21,tag1:'HO–H',tag2:':OH₂'},
  wn:{label:'O–H ··· N (water → ammonia)',don:'O',acc:'ammonia',d:2.0,De:26,tag1:'HO–H',tag2:':NH₃'},
  nn:{label:'N–H ··· N (ammonia → ammonia)',don:'N',acc:'ammonia',d:2.3,De:13,tag1:'H₂N–H',tag2:':NH₃'},
};
for(const P of Object.values(HB_PAIRS))P.qH=-P.De*1000/C.NA/(C.KE*C.E*C.E*acceptorSum(P.acc,P.d,0)/C.ANG);
const hbPair=k=>{const P=HB_PAIRS[k]||HB_PAIRS.ww;return {pair:k in HB_PAIRS?k:'ww',acc:P.acc,don:P.don,qH:P.qH,d:P.d,tag1:P.tag1,tag2:P.tag2};};
const ORDER=['coulomb','ionDipole','ionDipoleRot','dipoleDipole','keesom','ionInduced','dipoleInduced','debye','london','lj','hbond'];

/* Default parameters of each row (species chosen to give familiar numbers). */
const DEF={Q1:1,Q2:-1,u1:1.85,u2:1.85,a1:1.46,a2:1.46,I1:12.6,I2:12.6,th1:0,th2:0,Phi:0,qH:0.15,epsK:120,sig:3.4,d:2.8,r0:10,m:18,
  tag1:'',tag2:''};
const ROW_DEF={
  coulomb:{Q1:1,Q2:-1,d:2.8,r0:10,m:35.45,tag1:'Na⁺',tag2:'Cl⁻'},
  ionDipole:{Q1:1,d:2.35,r0:10,tag1:'Na⁺',tag2:'H₂O'},
  ionDipoleRot:{Q1:1,d:2.35,r0:10,tag1:'Na⁺',tag2:'H₂O'},
  ionDipoleShell:{Q1:1,d:5.15,dS:2.35,epsS:78,r0:10,tag1:'Na⁺',tag2:'H₂O'},
  dipoleDipole:{d:2.8,r0:10,tag1:'H₂O',tag2:'H₂O'},
  keesom:{d:2.8,r0:10,tag1:'H₂O',tag2:'H₂O'},
  ionInduced:{Q1:1,a2:2.6,d:3.0,r0:10,m:16,tag1:'Na⁺',tag2:'CH₄'},
  dipoleInduced:{a2:2.6,d:3.3,r0:10,m:16,tag1:'H₂O',tag2:'CH₄'},
  debye:{a2:2.6,d:3.3,r0:10,m:16,tag1:'H₂O',tag2:'CH₄'},
  london:{a1:2.6,a2:2.6,I1:12.6,I2:12.6,d:3.8,r0:10,m:16,tag1:'CH₄',tag2:'CH₄'},
  lj:{epsK:120,sig:3.4,d:3.82,r0:10,m:39.95,tag1:'Ar',tag2:'Ar'},
  hbond:{...hbPair('ww'),th2:0,r0:10},
};
const rowDefaults=id=>({...DEF,...ROW_DEF[id]});

/* Repulsion. 'hard': a wall at the contact distance d. 'soft': A/r¹², with A set so the pair rests exactly at r = d
 * when it attracts there (A = d¹³ φ'(d)/12), and at least A = 0.001 kT d¹² so that like charges still cannot overlap. */
function coreA(id,p,g){
  const R=ROWS[id],d=p.d*C.ANG,h=d*1e-5,slope=(R.phi(d+h,p,g)-R.phi(d-h,p,g))/(2*h);
  return Math.max(d**13*slope/12,1e-3*kT(g)*d**12);
}
function total(id,r,p,g,A){
  const R=ROWS[id];let v=R.phi(r,p,g);
  if(!g.hard&&!R.ownCore)v+=(A??coreA(id,p,g))/r**12;
  return v;
}
function force(id,r,p,g,A){const h=r*1e-6;return -(total(id,r+h,p,g,A)-total(id,r-h,p,g,A))/(2*h);}
/* Distance (Å) where the attraction alone equals kT in size, searching inward from 2000 Å; null if it never does. */
function rKT(id,p,g){
  const R=ROWS[id],f=r=>Math.abs(R.phi(r*C.ANG,p,g))-kT(g);
  let hi=2000;if(f(hi)>0)return 2000;let lo=hi;
  while(lo>0.5){lo/=1.25;if(f(lo)>0)break;}
  if(f(lo)<=0)return null;
  for(let i=0;i<60;i++){const m=(lo+hi)/2;if(f(m)>0)lo=m;else hi=m;}
  return (lo+hi)/2;
}
/* Local exponent d ln|φ| / d ln r at r (Å): −1, −2, −3, −4, −6 far from contact. */
function slope(id,rA,p,g){const R=ROWS[id],r=rA*C.ANG,h=1e-4;const a=Math.abs(R.phi(r*(1+h),p,g)),b=Math.abs(R.phi(r*(1-h),p,g));
  if(!a||!b)return NaN;return (Math.log(a)-Math.log(b))/(Math.log(1+h)-Math.log(1-h));}

/* Keesom validity: the coupling K = u₁u₂/(4πε₀εr r³kT) of two dipoles. Keesom's formula assumes K ≪ 1; at r* (K = 1) the
 * dipoles start to lock into line. keesomAlign(K): Boltzmann average ⟨cos θ₁ cos θ₂⟩ (0 random, 1 in line), from a table. */
function rStar(p,g){return Math.cbrt(C.KE*uSI(p.u1)*uSI(p.u2)/(g.epsr*kT(g)))/C.ANG;}
let ALIGN=null;
function keesomAlign(K){K=Math.abs(K);if(K<1e-3)return 2*K/9; // small K: K·⟨2c1²c2²⟩ = 2K/9
  if(!ALIGN){ALIGN=[];const N=40,M=20;for(let i=0;i<=80;i++){const k=1e-3*10**(i*6/80);let n=0,d=0;
      for(let a=0;a<N;a++){const c1=-1+(a+0.5)*2/N,s1=Math.sqrt(1-c1*c1);for(let b=0;b<N;b++){const c2=-1+(b+0.5)*2/N,s2=Math.sqrt(1-c2*c2);
        for(let l=0;l<M;l++){const w=Math.exp(k*(2*c1*c2-s1*s2*Math.cos((l+0.5)*2*Math.PI/M))-2*k);n+=w*c1*c2;d+=w;}}}ALIGN.push(n/d);}}
  const s=Math.log10(K/1e-3)*80/6;if(s>=80)return ALIGN[80];const i=Math.floor(s),t=s-i;return ALIGN[i]*(1-t)+ALIGN[i+1]*t;}

/* Orientation energy w/kT for the animation of rotating rows (Metropolis sampling of the drawn arrows).
 * a = {t1,p1,t2,p2}: polar and azimuthal angles of the two dipoles (polar angle from +x). */
function orientEnergy(id,r,p,g,a){
  const R=ROWS[id],ct1=Math.cos(a.t1),ct2=Math.cos(a.t2),st1=Math.sin(a.t1),st2=Math.sin(a.t2);
  if(R.rot==='ionDipole')return -Math.sign(p.Q1)*R.x(r,p,g)*ct2;
  if(R.rot==='keesom')return -R.K(r,p,g)*(2*ct1*ct2-st1*st2*Math.cos(a.p2-a.p1));
  if(R.rot==='debye')return -R.c(r,p,g)*(1+3*ct1*ct1)/2;
  return 0;
}

root.TpPhysics={C,rStar,keesomAlign,ROWS,ORDER,ACCEPTORS,HB_PAIRS,hbPair,acceptorSum,rowDefaults,coreA,total,force,rKT,slope,orientEnergy,keesomG,debyeG,lnSinhc,nu,kT};
})(typeof globalThis!=='undefined'?globalThis:this);
