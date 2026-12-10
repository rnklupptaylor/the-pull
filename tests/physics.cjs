'use strict';
// Physics checks against hand-calculated and textbook values. Run: npm test
const path = require('path');
for (const f of ['keesom-table', 'interactions', 'bench']) require(path.join(__dirname, '..', 'src/physics', f + '.js'));
const P = globalThis.TpPhysics, B = globalThis.TpBench, C = P.C;
let fails = 0;
const near = (name, got, want, tol) => { const ok = Math.abs(got - want) <= tol; if (!ok) fails++; console.log((ok ? 'ok   ' : 'FAIL ') + name + ': ' + (+got.toPrecision(5)) + ' (want ' + want + ' ± ' + tol + ')'); };
const g = { T: 298, epsr: 1, hard: false, tau: 2e-12 }, kT = P.kT(g);
const at = (id, rA, over = {}, gg = g) => P.ROWS[id].phi(rA * 1e-10, { ...P.rowDefaults(id), ...over }, gg) / P.kT(gg);
near('Coulomb Na+Cl- at 20 Å (kT)', at('coulomb', 20), -28.0, 0.1);
near('Coulomb at contact 2.8 Å (kT)', at('coulomb', 2.8), -200, 1);
near('Coulomb in water at 2.8 Å (kT)', at('coulomb', 2.8, {}, { ...g, epsr: 78 }), -2.57, 0.02);
near('Bjerrum length in vacuum (Å)', P.rKT('coulomb', P.rowDefaults('coulomb'), g), 560, 3);
near('Bjerrum length in water (Å)', P.rKT('coulomb', P.rowDefaults('coulomb'), { ...g, epsr: 78 }), 7.18, 0.05);
near('Na+–water fixed at 2.35 Å (kT)', at('ionDipole', 2.35), -39, 0.5);
near('Ion–dipole rotating far away = Q²u²/6kT r⁴', at('ionDipoleRot', 30) / (P.ROWS.ionDipoleRot.formula(30e-10, P.rowDefaults('ionDipoleRot'), g) / kT), 1, 0.01);
near('Keesom far away = formula', at('keesom', 15) / (P.ROWS.keesom.formula(15e-10, P.rowDefaults('keesom'), g) / kT), 1, 0.01);
near('Keesom table: G(1e-2)/(K²/3)', P.keesomG(0.01) / (1e-4 / 3), 1, 0.002);
near('Keesom table: large K → 2K − ln 6K²', P.keesomG(150) - (300 - Math.log(6 * 150 * 150)), 0, 0.05);
near('Keesom at 2.5 Å: below aligned value (kT)', at('keesom', 2.5) - P.ROWS.keesom.aligned(2.5e-10, P.rowDefaults('keesom'), g) / kT, 4.96, 0.1);
near('Debye far away = −u²α/(4πε0)²r⁶', at('debye', 8) / (P.ROWS.debye.formula(8e-10, P.rowDefaults('debye'), g) / kT), 1, 0.01);
const pl = { a1: 1.46, a2: 1.46, I1: 12.6, I2: 12.6 };
near('London C for water (1e-79 J m⁶)', -P.ROWS.london.phi(1e-9, { ...P.rowDefaults('london'), ...pl }, g) * 1e-54 * 1e79, 32.3, 0.5);
near('London Bohr estimate / London = 8/3', P.ROWS.london.bohr(4e-10, P.rowDefaults('london'), g) / P.ROWS.london.phi(4e-10, P.rowDefaults('london'), g), 8 / 3, 1e-9);
near('London ignores εr', at('london', 4, {}, { ...g, epsr: 78 }) / at('london', 4), 1, 1e-12);
near('LJ argon minimum depth at 2^(1/6)σ (kT)', at('lj', 3.4 * 2 ** (1 / 6)), -120 / 298, 1e-3);
near('H-bond water→water at 1.95 Å (kJ/mol)', at('hbond', 1.95) * kT * C.NA / 1000, -21, 0.05);
{const P=TpPhysics,g={T:298,epsr:1};for(const [k,De] of [['wn',26],['nn',13]]){const p=P.rowDefaults('hbond');Object.assign(p,P.hbPair(k));
  near('H-bond '+k+' at contact (kJ/mol)',P.ROWS.hbond.phi(p.d*1e-10,p,g)*C.NA/1000,-De,0.05);}
 const p=P.rowDefaults('hbond');p.th2=Math.PI;near('H-bond water θ = 180° repels (sign)',Math.sign(P.ROWS.hbond.phi(1.95e-10,p,g)),1,0);
 // dipole moments of the acceptor site models (D)
 for(const [a,mu] of [['water',2.29],['ammonia',1.47]]){const m=P.ACCEPTORS[a].sites.reduce((v,s)=>v.map((x,i)=>x+s.q*s.x[i]),[0,0,0]);near('dipole of '+a+' sites (D)',Math.hypot(...m)*4.80320,mu,0.02);}}
for (const [id, n] of [['coulomb', -1], ['ionDipole', -2], ['dipoleDipole', -3], ['ionInduced', -4], ['keesom', -6], ['london', -6], ['hbond', -2]])
  near('slope ' + id + ' at ' + (id==='hbond'?100:30) + ' Å', P.slope(id, id==='hbond'?100:30, P.rowDefaults(id), g), n, 0.02);
// every row comes to rest at its contact distance (soft core) and at the wall (hard)
for (const hard of [false, true]) for (const id of P.ORDER) {
  const gg = { ...g, hard }, b = B.make(id); B.settle(b, gg);
  const want = id === 'lj' && !hard ? 3.4 * 2 ** (1 / 6) : b.p.d;
  near(`${id} ${hard ? 'hard' : 'soft'} rests at (Å)`, b.r, +want.toFixed(3), 0.02);
  if (b.status !== 'rest') { fails++; console.log('FAIL ' + id + ' status ' + b.status); }
}
// velocity-Verlet without friction conserves energy
{ const gg = { ...g, tau: 1 }, b = B.make('dipoleInduced'); B.refresh(b, gg);
  const E = () => P.total(b.id, b.r * 1e-10, b.p, gg, b.A) + 0.5 * b.p.m * C.AMU * b.v * b.v, E0 = E();
  for (let i = 0; i < 200; i++) B.advance(b, 1e-13, gg);
  near('energy drift without friction (kT)', (E() - E0) / kT, 0, 0.01); }
console.log(fails ? fails + ' check(s) failed' : 'all checks passed');
process.exit(fails ? 1 : 0);
