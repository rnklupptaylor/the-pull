/* A lesson (or the Lab): test benches on top, the φ(r) plot below, controls + readouts and the guide at the side.
 * One run loop drives all benches; the simulated time per real second is chosen automatically (or by Slower/Faster). */
(function(root){
'use strict';
const P=root.TpPhysics,B=root.TpBench,D=root.TpDraw,{C}=P;
const PALETTE=['#2a78d6','#d8382c','#1b9e6f','#c0882a','#8b5fbf','#1a8f9a','#b5527a','#5b6b7d','#8a7a1f','#2f4b9e','#9e2f6b'];
const SPEEDS=[1e-14,3e-14,1e-13,3e-13,1e-12,3e-12,1e-11,3e-11,1e-10];
const el=(t,cl,x)=>{const e=document.createElement(t);if(cl)e.className=cl;if(x!=null)e.textContent=x;return e;};
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const sig=x=>x>=100?Math.round(x).toString():x>=10?(+x.toFixed(1)).toString():(+x.toFixed(2)).toString();
/* fixed-width time for the clock box (always 3 digits and a unit, padded), so the box never changes width */
const fixT=s=>{const [v,u]=s<1e-12?[s*1e15,'fs']:s<1e-9?[s*1e12,'ps']:[s*1e9,'ns'];const t=v>=99.95?v.toFixed(0):v>=9.995?v.toFixed(1):v.toFixed(2);return t.padStart(4,' ')+' '+u;};
const fmtT=s=>s<1e-12?sig(s*1e15)+' fs':s<1e-9?sig(s*1e12)+' ps':sig(s*1e9)+' ns';
const fmtE=v=>{const a=Math.abs(v);if(a<1e-6)return '0';return (v<0?'−':'')+(a>=100?a.toFixed(0):a>=10?a.toFixed(1):a>=0.01?a.toFixed(2):a===0?'0':a.toExponential(1).replace('e-','×10⁻').replace(/⁻(\d+)/,(m,d)=>'⁻'+d.replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c])));};
const fmtF=f=>{const a=Math.abs(f)*1e12;if(a<0.005)return '0 pN';const s=a>=100?a.toFixed(0):a>=1?a.toFixed(1):a>=0.01?a.toFixed(2):a.toExponential(1);return (f<0?'−':'')+s+' pN';};

/* Lab: what each row uses, and how its controls look */
const USES={coulomb:['Q1','Q2'],ionDipole:['Q1','u2','th2'],ionDipoleRot:['Q1','u2'],dipoleDipole:['u1','u2','th1','th2','Phi'],keesom:['u1','u2'],
  ionInduced:['Q1','a2'],dipoleInduced:['u1','th1','a2'],debye:['u1','a2'],london:['a1','a2','I1','I2'],lj:['epsK','sig'],hbond:['pair','qH','th2']};
const chargeSeg=[[-2,'−2'],[-1,'−1'],[1,'+1'],[2,'+2']];
const META={Q1:{label:'Charge Q₁ (left)',seg:chargeSeg,unit:'e'},Q2:{label:'Charge Q₂ (right)',seg:chargeSeg,unit:'e'},
  u1:{label:'Dipole moment u₁ (left)',min:0,max:10,step:0.01,unit:'D'},u2:{label:'Dipole moment u₂ (right)',min:0,max:10,step:0.01,unit:'D'},
  a1:{label:'Polarisability α₀ (left)',min:0.2,max:10,step:0.01,unit:'Å³'},a2:{label:'Polarisability α₀ (right)',min:0.2,max:10,step:0.01,unit:'Å³'},
  I1:{label:'Ionisation energy hν (left)',min:5,max:25,step:0.1,unit:'eV'},I2:{label:'Ionisation energy hν (right)',min:5,max:25,step:0.1,unit:'eV'},
  th1:{label:'Angle θ₁ (left)',min:0,max:180,step:1,deg:true,unit:'°'},th2:{label:'Angle θ₂ (right)',min:0,max:180,step:1,deg:true,unit:'°'},
  pair:{label:'Donor ··· acceptor',hbPair:true},Phi:{label:'Twist Φ',min:0,max:180,step:1,deg:true,unit:'°'},qH:{label:'Effective charge on H, δ+',min:0.05,max:0.5,step:0.01,unit:'e'},
  epsK:{label:'Well depth ε/k',min:10,max:500,step:1,unit:'K'},sig:{label:'Size σ',min:2.5,max:4.5,step:0.01,unit:'Å'},
  d:{label:'Contact distance',min:1.5,max:5,step:0.01,unit:'Å'},r0:{label:'Start distance',min:2,max:30,step:0.1,unit:'Å'},
  m:{label:'Mass of the right partner',min:1,max:200,step:0.1,unit:'amu',hint:'Heavier partners move more slowly; the end point does not change.'}};

const THERMAL={k:'g.thermal',label:'Thermal motion',seg:[[false,'Off'],[true,'On']],hint:'Random kicks from the surroundings at temperature T. The partner then never rests; it jiggles, and escapes if the pull is only a few kT.'};
const IONS={1:['Na⁺',22.99,1.0],2:['Mg²⁺',24.31,0.72],'-1':['Cl⁻',35.45,1.8],'-2':['O²⁻',16.00,1.4]};
const ionR=q=>(IONS[q]||IONS[1])[2];
function mount(ctx){
  const L=ctx.lesson,isLab=L.id==='lab',lab={sel:0,chosen:['coulomb','keesom','london']};
  const g={T:298,epsr:1,hard:false,tau:2e-12,thermal:false};
  let benches=[],running=false,finished=false,speedMode='manual',speedIdx=4,curSpeed=1e-12,raf=0,lastTs=0,flick=0,flickT=0,plotMode=L.plot?.log?'log':'lin',plotQty='phi',plotUnit='kT',plotTerms=!isLab,guess=null;const extraShow={formula:true,aligned:true};
  const G0={...g};
  const shown=()=>{const v=benches.filter(b=>!b.hidden);return v.length?v:benches;};
  function build(){
    const specs=isLab?lab.chosen.map(id=>({id})):L.rows;
    benches=specs.map((s,i)=>{const b=B.make(s.id,s.over||{});b.color=isLab?PALETTE[P.ORDER.indexOf(s.id)]:PALETTE[i];b.hidden=!!s.hidden;b.suffix=s.suffix||'';
            return b;});
    benches.forEach(b=>B.refresh(b,g));
  }
  build();
  /* ---------- stage ---------- */
  const st=ctx.stage;st.className='panel stage lx';st.textContent='';
  const bar=el('div','lx-bar'),go=el('button','pv-btn pv-primary lx-go','Start'),again=el('button','pv-btn lx-again','Restart'),skip=el('button','pv-btn lx-skip','To equilibrium');
  const time=el('div','lx-time'),slow=el('button','lx-slow','◀ Slower'),auto=el('button','lx-auto','Auto'),fast=el('button','lx-fast','Faster ▶');time.append(slow,auto,fast);
  const clock=el('div','lx-clock');
  [go,again,skip,slow,auto,fast].forEach(x=>x.type='button');
  bar.append(go,again,skip,time,clock);
  const benchCv=el('canvas','lx-benches');benchCv.setAttribute('aria-label','Test benches: the left partner is fixed, the right partner moves. Drag it to set the start distance.');
  const plotWrap=el('div','lx-plotwrap'),plotHead=el('div','lx-plothead'),plotCv=el('canvas','lx-plot');
  const ptitle=el('span','lx-plottitle');const pseg=el('div','seg'),qseg=el('div','seg lx-qtabs');qseg.setAttribute('role','tablist');
  for(const [q,t] of [['phi','Potential'],['force','Force']]){const bt=el('button','',t);bt.type='button';bt.dataset.q=q;bt.setAttribute('role','tab');bt.onclick=()=>{plotQty=q;syncPlotSeg();drawAll();};qseg.append(bt);}
  const useg=el('div','seg lx-units');useg.title='Units of the energy axis';
  for(const [u,t] of [['kT','kT'],['J','J']]){const bt=el('button','',t);bt.type='button';bt.dataset.u=u;bt.onclick=()=>{plotUnit=u;syncPlotSeg();drawAll();};useg.append(bt);}
  for(const [m,t] of [['lin','Linear'],['log','Log–log']]){const bt=el('button','',t);bt.type='button';bt.dataset.m=m;bt.onclick=()=>{plotMode=m;syncPlotSeg();drawAll();};pseg.append(bt);}
  const termsBt=el('button','lx-terms','Terms');termsBt.type='button';termsBt.title='Show or hide the attractive and repulsive terms (dashed) and their equations';
  termsBt.onclick=()=>{plotTerms=!plotTerms;syncPlotSeg();drawAll();};
  const legend=el('div','lx-legend');
  legend.addEventListener('click',e=>{const bt=e.target.closest('.lx-leg');if(!bt)return;if(bt.dataset.x){extraShow[bt.dataset.x]=!extraShow[bt.dataset.x];syncPlotSeg();drawAll();return;}const b=benches[+bt.dataset.i];
    if(!b.hidden&&shown().length<=1)return; // keep at least one row
    b.hidden=!b.hidden;sizeRows();syncPlotSeg();setters.forEach(f=>f());drawAll();});const tseg=el('div','seg lx-tseg');tseg.append(termsBt);plotHead.append(qseg,ptitle,legend,tseg,useg,pseg);plotWrap.append(plotHead,plotCv);
  st.append(bar,benchCv,plotWrap);
  function syncPlotSeg(){pseg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===plotMode)));
    qseg.querySelectorAll('button').forEach(b=>{const on=b.dataset.q===plotQty;b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-selected',String(on));});
    useg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.u===plotUnit)));
    termsBt.setAttribute('aria-pressed',String(plotTerms));
    const F=plotQty==='force';useg.hidden=F;
    const uT=plotUnit==='J'?' (J)':' / kT';ptitle.innerHTML=plotMode==='log'?(F?'Attractive force |F| against r, logarithmic axes':'Attraction |φ|'+uT+' against r, logarithmic axes'):(F?'Force F(r) on the right partner':'Interaction potential φ(r)'+uT);
    legend.innerHTML=benches.map((b,i)=>benches.length>1?`<button type="button" class="lx-leg" data-i="${i}" aria-pressed="${!b.hidden}" title="Show or hide this row"><i style="background:${b.color}"></i>${P.ROWS[b.id].short}${b.suffix?' ('+b.suffix+')':''}</button>`:`<span><i style="background:${b.color}"></i>${P.ROWS[b.id].short}</span>`).join('')+(L.plot?.extras&&shown().some(b=>b.id==='keesom')?(plotTerms?'':`<button type="button" class="lx-leg lx-dash" data-x="formula" aria-pressed="${extraShow.formula}" title="Keesom’s r⁻⁶ formula for freely rotating dipoles. Click to show or hide.">– – Keesom formula</button>`)+`<button type="button" class="lx-leg lx-dot" data-x="aligned" aria-pressed="${extraShow.aligned}" title="Both dipoles held in line: φ = −2u₁u₂ / (4πε₀εr r³), the limit the rotating pair approaches when it locks. Click to show or hide.">··· locked in line (r⁻³)</button>`:'');}
  function sizeRows(){const n=Math.max(1,shown().length);st.style.setProperty('--bench-min',n*(n>6?34:n>4?46:62)+'px');st.style.setProperty('--bench-min-n',n*(n>4?36:52)+'px');st.style.setProperty('--bench-fr',(n<=2?n*0.55:Math.min(n*0.45,1.9))+'fr');}
  sizeRows();
  /* ---------- controls ---------- */
  const ctl=ctx.controls;ctl.textContent='';
  const ro=el('div','lx-readouts');
  const setters=[];
  function targets(c){return c.rows?c.rows.map(i=>benches[i]).filter(Boolean):benches;}
  function getV(c){const [k]=c.k.split('+');if(k.startsWith('g.'))return g[k.slice(2)];const b=targets(c)[0];return b?b.p[k]:0;}
  function setV(c,v){
    if(c.k.startsWith('g.'))g[c.k.slice(2)]=v;
    else for(const k of c.k.split('+'))for(const b of targets(c)){const old=b.p[k];b.p[k]=v;if(k==='Q1'||k==='Q2')nameIon(b,k,old);else retag(b);}
    changed();
  }
  /* a charge change also changes which ion it is: name, size and (for the moving ion) mass. The contact distance changes
   * by the difference of the ionic radii (Shannon, rounded so Na⁺ + Cl⁻ = 2.8 Å; Mg²⁺–O²⁻ 2.1 Å as in MgO) */
  function nameIon(b,k,old){const ion=IONS[b.p[k]];if(!ion)return;if(k==='Q1')b.p.tag1=ion[0];else{b.p.tag2=ion[0];b.p.m=ion[1];}
    const ro=IONS[old];if(ro){b.p.d=+(b.p.d-ro[2]+ion[2]).toFixed(2);if(b.p.dS!=null)b.p.dS=+(b.p.dS-ro[2]+ion[2]).toFixed(2);}}
  /* the drawn name follows the values: a known molecule (or argon) only while its values match, otherwise a neutral name */
  function retag(b){const R=P.ROWS[b.id],M=Object.values(root.TpLessons.MOLECULES),eq=(x,y)=>Math.abs(x-y)<1e-6,fm=m=>m.name.split(' ').pop();
    const side=(kind,n)=>{const p=b.p;if(kind==='dipole'){const m=M.find(m=>m.u>0&&eq(m.u,p['u'+n]));return m?fm(m):'dipole';}
      if(kind==='polar'){const m=M.find(m=>eq(m.a,p['a'+n])&&(b.id!=='london'||eq(m.I,p['I'+n])));return m?fm(m):'molecule';}return null;};
    if(b.id==='lj'){const ar=eq(b.p.epsK,120)&&eq(b.p.sig,3.4);b.p.tag1=b.p.tag2=ar?'Ar':'atom';return;}
    const k1=R.anchor.replace(/1$/,''),k2=R.mover.replace(/2$/,'');const t1=side(k1,1),t2=side(k2,2);if(t1)b.p.tag1=t1;if(t2)b.p.tag2=t2;}
  function control(c){
    if(c.molecule)return moleculeControl(c);
    if(c.hbPair)return pairControl(c);
    if(c.showRow!=null){const row=el('div','pv-control'),head=el('div','pv-control-head');head.append(el('span','pv-control-name',c.label));row.append(head);
      const seg=el('div','seg');for(const [v,t] of [[false,'Off'],[true,'On']]){const bt=el('button','',t);bt.type='button';bt.onclick=()=>{const b=benches[c.showRow];if(!b)return;b.hidden=!v;
          if(v&&!b.t&&benches.some(q=>q.t>0)){B.reset(b);B.refresh(b,g);}if(!benches.some(q=>q.t>0))defaultSpeed();sizeRows();syncPlotSeg();setters.forEach(f=>f());drawAll();};seg.append(bt);}
      const sync=()=>seg.querySelectorAll('button').forEach((bt,i)=>bt.setAttribute('aria-pressed',String((i===1)===!benches[c.showRow]?.hidden)));
      row.append(seg);if(c.hint)row.append(el('span','pv-hint',c.hint));sync();setters.push(sync);return row;}
    if(c.seg){const row=el('div','pv-control'),head=el('div','pv-control-head');head.append(el('span','pv-control-name',c.label));row.append(head);
      const seg=el('div','seg');for(const [v,t] of c.seg){const bt=el('button','',t);bt.type='button';bt.onclick=()=>{setV(c,v);sync();};seg.append(bt);}
      const sync=()=>seg.querySelectorAll('button').forEach((bt,i)=>bt.setAttribute('aria-pressed',String(c.seg[i][0]===getV(c))));
      row.append(seg);if(c.hint)row.append(el('span','pv-hint',c.hint));sync();setters.push(sync);return row;}
    const s=root.TpSlider.make({...c,entry:c.deg?{scale:180/Math.PI,unit:'°',digits:0}:c.entry,min:c.deg?c.min*Math.PI/180:c.min,max:c.deg?c.max*Math.PI/180:c.max,step:c.deg?c.step*Math.PI/180:c.step},getV(c),{onInput:v=>setV(c,v)});
    if(c.presets){const pr=el('div','lx-presets');for(const [t,v] of c.presets){const bt=el('button','',t);bt.type='button';bt.onclick=()=>{setV(c,v);s.set(v);};pr.append(bt);}s.row.querySelector('.pv-control-head').after(pr);}
    setters.push(()=>s.set(getV(c)));
    if(c.onlyHard)setters.push(()=>{s.row.hidden=!g.hard;});
    if(c.onlyRow!=null)setters.push(()=>{s.row.hidden=!!benches[c.onlyRow]?.hidden;});
    return s.row;
  }
  function pairControl(c){
    const row=el('div','pv-control'),head=el('div','pv-control-head');head.append(el('label','pv-control-name',c.label));
    const sel=el('select','lx-select');for(const [k,v] of Object.entries(P.HB_PAIRS)){const o=el('option','',v.label);o.value=k;sel.append(o);}
    const bs=()=>targets(c).filter(b=>b.id==='hbond');
    sel.onchange=()=>{for(const b of bs())Object.assign(b.p,P.hbPair(sel.value));changed();setters.forEach(f=>f());};
    row.append(head,sel);if(c.hint)row.append(el('span','pv-hint',c.hint));
    setters.push(()=>{const b=bs()[0];if(b)sel.value=b.p.pair;});return row;
  }
  function moleculeControl(c){
    const row=el('div','pv-control'),head=el('div','pv-control-head');head.append(el('label','pv-control-name',c.label));
    const sel=el('select','lx-select');const M=root.TpLessons.MOLECULES;
    for(const [k,m] of Object.entries(M)){const o=el('option','',m.name);o.value=k;sel.append(o);}
    sel.value='methane';sel.onchange=()=>{applyMolecule(M[sel.value]);};
    row.append(head,sel);if(c.hint)row.append(el('span','pv-hint',c.hint));
    setters.push(()=>{});return row;
  }
  function applyMolecule(m){
    for(const b of benches){
      if(b.id==='london')Object.assign(b.p,{a1:m.a,a2:m.a,I1:m.I,I2:m.I,d:m.d,m:m.m,tag1:short(m),tag2:short(m)});
      if(b.id==='debye')Object.assign(b.p,{a2:m.a,d:Math.max(3.0,(2.8+m.d)/2),m:m.m,tag2:short(m)});
    }
    vdwMol=m;changed();setters.forEach(f=>f());
  }
  const short=m=>m.name.split(' ').pop();
  /* "two hydrogen chloride molecules", "two argon atoms": the name without its formula; German from the dictionary */
  const pairTitle=m=>{const k=Object.keys(root.TpLessons.MOLECULES).find(x=>root.TpLessons.MOLECULES[x]===m);
    return root.TpI18n?.de?'van-der-Waals-Summe für zwei '+({water:'Wassermoleküle',ammonia:'Ammoniakmoleküle',hcl:'Chlorwasserstoffmoleküle',co:'Kohlenmonoxidmoleküle',methane:'Methanmoleküle',argon:'Argonatome'}[k]||'Moleküle')
      :'van der Waals sum for two '+({water:'water molecules',ammonia:'ammonia molecules',hcl:'hydrogen chloride molecules',co:'carbon monoxide molecules',methane:'methane molecules',argon:'argon atoms'}[k]||'molecules');};
  let vdwMol=root.TpLessons.MOLECULES.methane;
  if(L.id==='dispersion'){applyMolecule(vdwMol);}
  function resetButton(text,title,fn){const bt=el('button','pv-btn lx-reset',text);bt.type='button';bt.title=title;bt.onclick=fn;return bt;}
  /* back to the values the lesson opened with (rows, global settings, molecule); the Lab keeps its choice of rows */
  function resetDefaults(){stop();Object.assign(g,G0);vdwMol=root.TpLessons.MOLECULES.methane;build();if(L.id==='dispersion')applyMolecule(vdwMol);sizeRows();buildControls();syncPlotSeg();defaultSpeed();resetRun();}
  function resetRow(i){const b=benches[i];if(!b)return;const s=isLab?{id:b.id}:L.rows[i];const nb=B.make(s.id,s.over||{});b.p=nb.p;B.reset(b);B.refresh(b,g);finished=false;running=false;syncButtons();setters.forEach(f=>f());drawAll();}
  function buildControls(){
    ctl.textContent='';setters.length=0;
    ctl.append(resetButton('↺ Reset to defaults','Return every setting on this page to its starting value',resetDefaults));
    if(!isLab){for(const c of L.controls)ctl.append(control(c));}
    else buildLabControls();
    ctl.append(ro);setters.forEach(f=>f());
  }
  /* ---------- Lab controls ---------- */
  function group(title,open=true){const d=el('details','pv-group');d.open=open;d.append(el('summary','',title));return d;}
  function buildLabControls(){
    const gRows=group('Rows');const chips=el('div','lx-chips');
    for(const id of P.ORDER){const R=P.ROWS[id],bt=el('button','lx-chip');bt.type='button';bt.innerHTML=`<i style="background:${PALETTE[P.ORDER.indexOf(id)]}"></i>${R.name}${R.sub?' <small>'+R.sub+'</small>':''}`;
      bt.setAttribute('aria-pressed',String(lab.chosen.includes(id)));
      bt.onclick=()=>{const i=lab.chosen.indexOf(id);if(i>=0){if(lab.chosen.length>1)lab.chosen.splice(i,1);}else lab.chosen.push(id);
        lab.chosen.sort((a,b)=>P.ORDER.indexOf(a)-P.ORDER.indexOf(b));lab.sel=Math.min(lab.sel,lab.chosen.length-1);rebuild();};
      chips.append(bt);}
    const all=el('div','lx-presets');
    for(const [t,ids] of [['Three',['coulomb','keesom','london']],['All',P.ORDER.slice()]]){const bt=el('button','',t);bt.type='button';bt.onclick=()=>{lab.chosen=ids.slice();lab.sel=0;rebuild();};all.append(bt);}
    gRows.append(chips,all);
    const gAll=group('Everywhere');
    for(const c of [{k:'g.T',label:'Temperature T',min:50,max:400,step:1,unit:'K'},
      {k:'g.epsr',label:'Relative permittivity εr',min:1,max:100,log:true,step:0.1,presets:[['Vacuum',1],['Water',78]],hint:'Screens every row except London dispersion.'},
      {k:'g.hard',label:'Repulsion',seg:[[false,'Soft (r⁻¹²)'],[true,'Hard wall']]},
      THERMAL,
      {k:'g.tau',label:'Friction time τ',min:2e-13,max:5e-11,log:true,unit:'ps',entry:{scale:1e12,unit:'ps',digits:1},hint:'Energy lost to the surroundings: velocity decays as exp(−t/τ).'}])
      gAll.append(control(c));
    const b=benches[lab.sel],gSel=group('Selected row');
    const pick=el('div','seg lx-rowpick');benches.forEach((x,i)=>{const bt=el('button','',String(i+1));bt.type='button';bt.style.setProperty('--c',x.color);bt.title=P.ROWS[x.id].name;bt.setAttribute('aria-pressed',String(i===lab.sel));bt.onclick=()=>{lab.sel=i;buildControls();drawAll();};pick.append(bt);});
    const nm=el('div','lx-selname');nm.innerHTML=`<i style="background:${b.color}"></i>${P.ROWS[b.id].name}${P.ROWS[b.id].sub?' ('+P.ROWS[b.id].sub+')':''}`;
    gSel.append(pick,nm);
    const uses=USES[b.id],hasMol=uses.some(k=>/^[uaI][12]$/.test(k));
    if(hasMol){const row=el('div','pv-control');const head=el('div','pv-control-head');head.append(el('span','pv-control-name','Molecule'));const sel=el('select','lx-select');
      const o0=el('option','','Choose to fill in…');o0.value='';sel.append(o0);
      for(const [k,m] of Object.entries(root.TpLessons.MOLECULES)){const o=el('option','',m.name);o.value=k;sel.append(o);}
      sel.onchange=()=>{const m=root.TpLessons.MOLECULES[sel.value];if(!m)return;for(const k of uses){if(/^u[12]$/.test(k))b.p[k]=m.u;if(/^a[12]$/.test(k))b.p[k]=m.a;if(/^I[12]$/.test(k))b.p[k]=m.I;}
        if(uses.some(k=>k==='u1'||k==='a1'||k==='I1'))b.p.tag1=short(m);if(uses.some(k=>k==='u2'||k==='a2'||k==='I2'))b.p.tag2=short(m);changed();setters.forEach(f=>f());};
      row.append(head,sel);gSel.append(row);}
    for(const k of [...uses,'d','r0','m']){const meta=META[k];if(k==='d'&&b.id==='lj'){gSel.append(control({k,rows:[lab.sel],...meta,label:'Contact distance (hard wall)',onlyHard:true}));continue;}
      gSel.append(control({k,rows:[lab.sel],...meta}));}
    gSel.append(resetButton('↺ Reset this row','Return this row\'s settings to their starting values',()=>resetRow(lab.sel)));
    ctl.append(gRows,gAll,gSel);
  }
  function rebuild(){stop();build();sizeRows();buildControls();syncPlotSeg();resetRun();}
  /* ---------- guide ---------- */
  function buildGuide(){
    const gd=ctx.guide;gd.textContent='';
    if(L.predict){const box=el('div','lx-predict');box.append(el('div','lx-kicker','Predict first'),el('p','lx-q',L.predict.q));
      const opts=el('div','lx-opts');L.predict.options.forEach((t,i)=>{const bt=el('button','',t);bt.type='button';bt.onclick=()=>{guess=i;showGuess();};opts.append(bt);});
      const fb=el('div','lx-feedback');const reveal=el('button','lx-link','Show the answer');reveal.type='button';reveal.onclick=()=>{box.dataset.revealed='1';showGuess();};
      box.append(opts,fb,reveal);gd.append(box);
      function showGuess(){opts.querySelectorAll('button').forEach((bt,i)=>{bt.setAttribute('aria-pressed',String(i===guess));
          bt.classList.toggle('right',!!box.dataset.revealed&&i===L.predict.answer);bt.classList.toggle('wrong',!!box.dataset.revealed&&i===guess&&i!==L.predict.answer);});
        if(box.dataset.revealed){fb.innerHTML='';fb.append(el('p','',(guess===L.predict.answer?'Right. ':guess!=null?'Not quite. ':'')+L.predict.explain));reveal.hidden=true;}
        else fb.textContent=guess!=null?'Now press Start and watch.':'';}
      ctx.reveal=()=>{if(guess!=null){box.dataset.revealed='1';showGuess();}};
    }
    if(isLab){gd.append(el('h3','','What you can do'));
      const ul=el('ul');for(const t of ['Choose rows at the top of the controls; start with three, add more later.','Click a row number to change that row: charges, dipoles, angles, contact distance, start distance.','Before Start, drag the right partner to choose another start. Once running, drag it to feel how hard it is to pull away; let go and it falls back.','Switch the plot to log–log to compare how fast the interactions fade.'])ul.append(el('li','',t));gd.append(ul);}
    else{gd.append(el('h3','','What you see'),el('p','',L.see));
      const ol=el('ol');for(const t of L.tasks)ol.append(el('li','',t));gd.append(el('h3','','Try this'),ol);}
    const lg=el('div','lx-key');lg.innerHTML='<b>Key</b> Left partner fixed, right partner free. Before Start, drag it to choose another start. Once running, drag it to pull against the interaction (the dotted line is your spring: 100 pN per Å of stretch) and let go to release it. Restart puts it back at 10 Å. Click a name above the plot to hide or show that row. Arrows point from − to +. Pale yellow arrows: induced dipoles. F &lt; 0: attraction. Energies in kT, the thermal energy (2.5 kJ/mol at 298 K).';
    gd.append(lg);
  }
  /* ---------- readouts ---------- */
  function readouts(){
    const kT=P.kT(g),sl=!!L.slopes;let h=`<table><thead><tr><th></th><th>r (Å)</th><th>φ (kT)</th><th>${sl?'slope':'F'}</th><th title="distance where |φ| = kT">|φ| = kT at</th></tr></thead><tbody>`;
    for(const b of shown()){const r=b.r*1e-10,phi=P.total(b.id,r,b.p,g,b.A)/kT,F=P.force(b.id,r,b.p,g,b.A),rk=P.rKT(b.id,b.p,g);
      const third=sl?P.slope(b.id,b.r,b.p,g).toFixed(2):(g.hard&&b.r<=b.p.d+1e-6&&F<0)?'contact':fmtF(F);
      h+=`<tr><td><i style="background:${b.color}"></i>${P.ROWS[b.id].short}${b.suffix?' ('+b.suffix+')':''}</td><td>${b.r.toFixed(2)}</td><td>${fmtE(phi)}</td><td>${third}</td><td>${rk==null?'never':rk>=1999?'> 2000 Å':rk.toFixed(rk>=100?0:1)+' Å'}</td></tr>`;}
    h+='</tbody></table>';
    if(!sl)h+='<p class="lx-note">F &lt; 0: attraction. 1 kT = '+(kT*C.NA/1000).toFixed(2)+' kJ/mol at '+Math.round(g.T)+' K.</p>';
    if(L.vdw){const m=vdwMol,lb=benches.find(x=>x.id==='london'),K=C.KE*(m.u*C.D)**2,a=lb.p.a1*1e-30,CK=K*K/(3*kT),CD=2*K*a,CL=0.75*lb.p.I1*C.E*a*a,S=CK+CD+CL;
      h+=`<div class="lx-vdw"><b>${pairTitle(m)}</b> C = C<sub>Keesom</sub> + C<sub>Debye</sub> + C<sub>London</sub> (φ = −C/r⁶, 10⁻⁷⁹ J m⁶)`;
      for(const [n,v,c] of [['Keesom',CK,'#1b9e6f'],['Debye',CD,'#c0882a'],['London',CL,'#2a78d6']])h+=`<div class="lx-bar1"><span>${n}</span><span class="lx-track"><span style="width:${(100*v/Math.max(S,1e-99)).toFixed(1)}%;background:${c}"></span></span><span>${(v*1e79).toFixed(v*1e79>=10?0:1)}</span></div>`;
      h+=`<div class="lx-bar1 tot"><span>Sum</span><span></span><span>${(S*1e79).toFixed(0)}</span></div></div>`;}
    if(L.plot?.check){const kb=shown().find(x=>x.id==='keesom');if(kb){const r=kb.r*1e-10,K=P.ROWS.keesom.K(r,kb.p,g),al=P.keesomAlign(K),s=P.slope('keesom',kb.r,kb.p,g),ok=K<1;
      const reg=s<-5.5?'free rotation':s>-3.5?'locked':'crossover';
      h+=`<div class="lx-check"><b>Keesom check (rotating pair)</b>`+
        `<div class="lx-crow"><span>Coupling u₁u₂ / (4πε₀${g.epsr!==1?'εr ':''}r³kT)</span><span class="lx-cval ${ok?'ok':'bad'}">${K>=100?K.toFixed(0):K.toFixed(K>=10?1:2)}</span></div>`+
        `<div class="lx-cnote ${ok?'ok':'bad'}">${ok?'free rotation, Keesom OK':'locked, Keesom fails'}</div>`+
        `<div class="lx-crow"><span>Alignment ⟨cos θ₁ cos θ₂⟩</span><span class="lx-cval">${al.toFixed(2)}</span></div>`+
        `<div class="lx-cbar"><span style="width:${(100*Math.max(0,Math.min(1,al))).toFixed(1)}%;background:${kb.color}"></span></div><div class="lx-cscale"><span>0 random</span><span>1 in line</span></div>`+
        `<div class="lx-crow"><span>Local slope d ln|φ| / d ln r</span><span class="lx-cval">${s.toFixed(2).replace('-','−')}</span></div>`+
        `<div class="lx-cnote">${reg}</div>`+
        `<div class="lx-crow"><span>Validity limit r* (coupling = 1)</span><span class="lx-cval">${P.rStar(kb.p,g).toFixed(2)} Å</span></div></div>`;}}
    ro.innerHTML=h;
  }
  /* ---------- drawing the benches ---------- */
  let geo=null;
  function drawBenches(){
    const dpr=window.devicePixelRatio||1,W=benchCv.clientWidth,H=benchCv.clientHeight;if(!W||!H)return;
    if(benchCv.width!==Math.round(W*dpr)||benchCv.height!==Math.round(H*dpr)){benchCv.width=Math.round(W*dpr);benchCv.height=Math.round(H*dpr);}
    const c=benchCv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
    const vis=shown(),n=vis.length,lane=H/n,rMax=viewMax(),left=W<640?56:84,right=Math.min(60,W*0.06),s=(W-left-right)/rMax;
    geo={lane,left,s};
    const ink=css('--ink'),ink2=css('--ink-2'),line=css('--line'),muted=css('--muted'),dark=document.documentElement.dataset.theme==='dark'||(!document.documentElement.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches);
    vis.forEach((b,i)=>{
      const y0=i*lane,top=W<640?36:24,yr0=y0+lane-(lane>70?16:8),yc=(y0+top+yr0)/2+2,R=P.ROWS[b.id];
      if(i>0){c.strokeStyle=line;c.setLineDash([4,4]);c.beginPath();c.moveTo(0,y0);c.lineTo(W,y0);c.stroke();c.setLineDash([]);}
      if(isLab&&benches.indexOf(b)===lab.sel){c.fillStyle=b.color+'12';c.fillRect(0,y0,W,lane);}
      // header
      c.font='700 13px "Atkinson Hyperlegible",system-ui';c.textBaseline='top';c.textAlign='left';
      c.fillStyle=b.color;c.fillRect(10,y0+8,4,14);c.fillStyle=ink;
      const title=R.name+(R.sub?' · '+R.sub:'')+(b.suffix?' · '+b.suffix:'');c.fillText(title,20,y0+7);let tx=20+c.measureText(title).width+8;
      c.font='600 12px "JetBrains Mono",monospace';c.fillStyle=ink2;const nTxt='r⁻'+String(R.n).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);c.fillText(nTxt,tx,y0+8);tx+=c.measureText(nTxt).width+8;
      const kT=P.kT(g),phi=P.total(b.id,b.r*1e-10,b.p,g,b.A)/kT;
      c.textAlign='right';c.font='600 12.5px "JetBrains Mono",monospace';c.fillStyle=ink;
      const narrow=W<640;if(narrow)c.font='600 11px "JetBrains Mono",monospace';
      c.fillText(`r = ${b.r.toFixed(2)} Å  φ = ${fmtE(phi)} kT`+(narrow?'':(b.status==='rest'?'   at rest':b.status==='apart'?'   apart':'')),W-10,narrow?y0+25:y0+8);
      // ruler
      const yr=yr0;c.strokeStyle=line;c.lineWidth=1;c.beginPath();c.moveTo(left,yr);c.lineTo(left+rMax*s,yr);c.stroke();
      const step=rMax>40?10:rMax>16?5:rMax>8?2:1;c.fillStyle=muted;c.textAlign='center';c.font='11px "JetBrains Mono",monospace';c.textBaseline='top';
      for(let r=0;r<=rMax+1e-9;r+=step){const x=left+r*s;c.beginPath();c.moveTo(x,yr-3);c.lineTo(x,yr+3);c.stroke();if(lane>70)c.fillText(r+(r===0?'':' Å'),x,yr+3);}
      // partners
      const maxR=Math.max(6,Math.min((yr0-y0-top)/2-(lane>92?8:2),44)),f=b.id==='coulomb'?0.36:b.id==='ionDipole'||b.id==='ionDipoleRot'?0.43:b.id==='hbond'?0.3:0.5;
      let ra=b.p.d*f*s,rb=b.p.d*(1-f)*s;
      if(R.anchor==='ionShell1'){const a1=ionR(b.p.Q1);ra=a1*s;rb=(b.p.dS-a1)*s;}
      if(R.anchor==='ion1'){const a1=Math.min(ionR(b.p.Q1),b.p.d*0.6);ra=a1*s;rb=(R.mover==='ion2'?Math.min(ionR(b.p.Q2),b.p.d-a1):b.p.d-a1)*s;}const k=Math.min(1,maxR/Math.max(ra,rb));ra*=k;rb*=k;
      const xa=left,xb=left+b.r*s;
      if(b.pull!=null){const xp=left+b.pull*s,Fp=B.pullForce(b,b.r*1e-10);c.save();c.strokeStyle=css('--ink-2');c.lineWidth=2;c.setLineDash([3,3]);
        c.beginPath();c.moveTo(xb,yc);c.lineTo(xp,yc);c.stroke();c.setLineDash([]);c.beginPath();c.arc(xp,yc,5,0,2*Math.PI);c.fillStyle=css('--ink-2');c.fill();
        c.font='600 12px "JetBrains Mono",monospace';c.textAlign='center';c.textBaseline='bottom';c.fillText('your pull '+fmtF(Fp).replace('−',''),(xb+xp)/2,yc-rb-4>y0+top?yc-rb-4:yc-8);c.restore();}
      if(R.anchor==='ionShell1'){ // first hydration shell: one shell water drawn between the ion and the outer water
        const xs=xa+b.p.dS*s;D.species(c,'dipole',xs,yc,rb,{dark,ang:b.p.Q1>0?0:Math.PI});
        if(lane>92){c.font='600 12px "Atkinson Hyperlegible",system-ui';c.fillStyle=ink2;c.textAlign='center';c.textBaseline='bottom';c.fillText('1st shell',xs,yc-rb-3);}}
      drawPair(c,b,xa,yc,ra,xb,rb,dark);
      if(b.p.tag1||b.p.tag2){c.font='600 12px "Atkinson Hyperlegible",system-ui';c.fillStyle=ink2;c.textAlign='center';c.textBaseline='top';
        c.textBaseline='bottom';if(lane>92){c.fillText(b.p.tag1,xa,yc-ra-3);c.fillText(b.p.tag2,xb,yc-rb-3);}}
      b._x=xb;b._y=yc;b._R=Math.max(rb,12);
    });
  }
  function drawPair(c,b,xa,y,ra,xb,rb,dark){
    const p=b.p,R=P.ROWS[b.id],kT=P.kT(g),str=Math.min(1,0.3+0.7*Math.tanh(Math.abs(R.phi(b.r*1e-10,p,g))/kT*2));
    const proj=(t,ph)=>({ang:Math.atan2(Math.sin(t)*Math.cos(ph),Math.cos(t)),len:Math.hypot(Math.cos(t),Math.sin(t)*Math.cos(ph))});
    const a=b.ang;const o1={dark},o2={dark};let k1,k2;
    switch(R.anchor){case 'ion1':case 'ionShell1':k1='ion';o1.q=p.Q1;break;case 'dipole1':k1='dipole';
        if(R.rot){const q=proj(a.t1,a.p1);o1.ang=q.ang;o1.len=q.len;}else o1.ang=p.th1;break;
      case 'polar1':k1='polar';o1.flicker=flick;break;case 'atom1':k1='atom';break;case 'donor1':k1='donor';o1.atom=p.don;break;}
    switch(R.mover){case 'ion2':k2='ion';o2.q=p.Q2;break;case 'dipole2':k2='dipole';
        if(R.rot){const q=proj(a.t2,a.p2);o2.ang=q.ang;o2.len=q.len;}else{o2.ang=p.th2;if(b.id==='dipoleDipole'){const q=proj(p.th2,p.Phi);o2.ang=q.ang;o2.len=q.len;}}break;
      case 'polar2':k2='polar';{let ia=0;if(b.id==='ionInduced')ia=p.Q1>0?0:Math.PI;else if(b.id==='london')ia=D.inducedAngle(flick);else ia=D.inducedAngle(R.rot?o1.ang:p.th1);o2.induced={ang:ia,len:str};}break;
      case 'atom2':k2='atom';break;case 'acceptor2':k2='acceptor';o2.ang=p.th2;o2.acceptor=P.ACCEPTORS[p.acc];break;}
    if(k1==='polar'&&b.id==='london')o1.flicker=flick;
    D.species(c,k1,xa,y,ra,o1);D.species(c,k2,xb,y,rb,o2);
  }
  function viewMax(){const m=Math.max(...shown().map(b=>Math.max(b.p.r0,b.r)));return m<=8?8:m<=10?10:m<=12?12:m<=16?16:m<=20?20:m<=30?30:Math.ceil(m/10)*10;}
  function drawPlot(){let xmap=null;if(geo){const a=benchCv.getBoundingClientRect(),p=plotCv.getBoundingClientRect();xmap={x0:a.left+geo.left-p.left,s:geo.s*a.width/Math.max(1,benchCv.clientWidth)};}
    root.TpPlot.draw(plotCv,{rows:shown(),g,mode:plotMode,quantity:plotQty,unit:plotUnit,terms:plotTerms,rMax:viewMax(),extras:!!L.plot?.extras,extraShow,check:!!L.plot?.check,xmap});}
  function drawAll(){drawBenches();drawPlot();readouts();clockText();}
  function clockText(){const t=Math.max(...benches.map(b=>b.t));
    clock.textContent=`⏱ 1 s = ${fixT(curSpeed)}${speedMode==='auto'?' · auto':'       '}   simulated ${fixT(t||0)}`;
    auto.setAttribute('aria-pressed',String(speedMode==='auto'));}
  /* ---------- run loop ---------- */
  /* amplitude (Å) of the oscillation about the contact distance d: energy above the well bottom over the curvature there */
  function oscAmp(b){const d=b.p.d*1e-10,h=1e-13,f=r=>P.total(b.id,r,b.p,g,b.A),k=(f(d+h)-2*f(d)+f(d-h))/(h*h);
    const E=0.5*b.p.m*C.AMU*b.v*b.v+Math.max(0,f(b.r*1e-10)-f(d));return k>0?Math.sqrt(2*E/k)/1e-10:(Math.abs(b.r-b.p.d)+Math.abs(b.v)*1e-12/1e-10);}
  function frame(ts){
    raf=requestAnimationFrame(frame);
    const dtReal=lastTs?Math.min(0.05,(ts-lastTs)/1000):0;lastTs=ts;
    if(ts-flickT>140){flick=Math.random()*2*Math.PI;flickT=ts;}
    for(const b of benches)B.tumble(b,g);
    if(running){
      curSpeed=speedMode==='auto'?Math.min(1e-10,Math.max(1e-14,Math.min(...shown().map(b=>B.autoSpeed(b,g))))):SPEEDS[speedIdx];
      if(!Number.isFinite(curSpeed))curSpeed=1e-12;
      for(const b of benches){B.advance(b,curSpeed*dtReal,g);
        // near the bottom of the well the oscillation dies away smoothly (friction); only once its amplitude is below
        // one pixel, i.e. no longer visible, is the rest of the settling done at once
        if(!g.thermal&&b.pull==null&&b.status==='running'&&geo&&Math.abs(b.r-b.p.d)<0.3&&oscAmp(b)*geo.s<1)B.settle(b,g);}
      if(!finished&&shown().every(b=>b.status==='rest'||b.status==='apart')){finished=true;ctx.reveal?.();} // keeps running: the user can still pull
    }
    drawAll();
  }
  function syncButtons(){go.textContent=running?'Pause':benches.some(b=>b.t>0)?'Resume':'Start';go.dataset.state=running?'pause':'play';go.disabled=false;st.dataset.running=running?'1':'';}
  function start(){running=true;syncButtons();}
  function stop(){running=false;syncButtons();}
  function resetRun(){benches.forEach(b=>{B.reset(b);B.refresh(b,g);});finished=false;running=false;syncButtons();drawAll();}
  function changed(){benches.forEach(b=>{B.refresh(b,g);if(b.status==='rest'||b.status==='apart')b.status='ready';});
    if(finished){finished=false;syncButtons();}setters.forEach(f=>f());}
  go.onclick=()=>running?stop():start();
  again.onclick=()=>{resetRun();start();};
  skip.onclick=()=>{drag=null;benches.forEach(b=>{b.pull=null;B.settle(b,g);});finished=true;running=true;syncButtons();ctx.reveal?.();drawAll();};
  slow.onclick=()=>{if(speedMode==='auto')speedIdx=nearest(curSpeed);speedMode='manual';speedIdx=Math.max(0,speedIdx-1);curSpeed=SPEEDS[speedIdx];clockText();};
  fast.onclick=()=>{if(speedMode==='auto')speedIdx=nearest(curSpeed);speedMode='manual';speedIdx=Math.min(SPEEDS.length-1,speedIdx+1);curSpeed=SPEEDS[speedIdx];clockText();};
  auto.onclick=()=>{speedMode='auto';clockText();};
  /* Fixed default speed (Auto is off unless chosen): simulate each row once until the partner first gets within 0.2 Å
   * of contact (or comes to rest / flies apart) and pick the step that makes the typical (geometric-mean) approach last about 5 real seconds. */
  function defaultSpeed(){
    const ts=shown().map(b0=>{const b={...b0,p:{...b0.p},ang:{...b0.ang}};B.reset(b);B.refresh(b,g);let n=0;
      while(b.status!=='rest'&&b.status!=='apart'&&b.r>b.p.d+0.2&&b.t<2e-8&&n<4000){B.advance(b,2e-13,g,50000);n++;}return b.t;}).filter(t=>t>0).sort((a,b)=>a-b);
    const t=ts.length?Math.exp(ts.reduce((x,y)=>x+Math.log(y),0)/ts.length):8e-12;speedIdx=nearest(t/5);curSpeed=SPEEDS[speedIdx];speedMode='manual';}
  const nearest=v=>SPEEDS.reduce((bi,s,i)=>Math.abs(Math.log(s/v))<Math.abs(Math.log(SPEEDS[bi]/v))?i:bi,0);
  /* dragging the right partner (or clicking a row in the Lab to select it) */
  let drag=null;
  benchCv.addEventListener('pointerdown',e=>{if(!geo)return;const r=benchCv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,b=shown()[Math.floor(y/geo.lane)],i=benches.indexOf(b);if(!b)return;
    if(isLab&&i!==lab.sel){lab.sel=i;buildControls();}
    if(Math.abs(x-b._x)<b._R+10){
      // before the first run: place the partner for the next start; once a run has begun: pull it by hand with a spring
      const started=benches.some(q=>q.t>0);drag={b,i,started,vmax:viewMax()};
      if(started){b.pull=b.r;running=true;finished=false;syncButtons();}else{running=false;syncButtons();}
      benchCv.setPointerCapture(e.pointerId);}});
  benchCv.addEventListener('pointermove',e=>{if(!drag)return;const r=benchCv.getBoundingClientRect(),x=e.clientX-r.left,b=drag.b;
    if(drag.started){b.pull=Math.max(0.5,Math.min(drag.vmax,(x-geo.left)/geo.s));return;}
    const rA=Math.max(b.p.d,Math.min(viewMax(),(x-geo.left)/geo.s));b.r=+rA.toFixed(2);b.v=0;b.t=0;b.status='ready';finished=false;syncButtons();setters.forEach(f=>f());});
  const endDrag=()=>{if(drag){drag.b.pull=null;finished=false;}drag=null;};
  benchCv.addEventListener('pointerup',endDrag);
  benchCv.addEventListener('pointercancel',endDrag);
  buildControls();buildGuide();syncPlotSeg();syncButtons();defaultSpeed();
  raf=requestAnimationFrame(frame);
  ctx.unmount=()=>{cancelAnimationFrame(raf);};
  root.TpCurrent={get benches(){return benches;},g,start,stop,skip:()=>skip.onclick(),setPlot:m=>{plotMode=m;syncPlotSeg();}};
  return ctx;
}
root.TpLesson={mount,PALETTE,THERMAL};
})(typeof globalThis!=='undefined'?globalThis:this);
