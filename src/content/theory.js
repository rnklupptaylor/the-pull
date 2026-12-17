/* Theory page: the equations behind every row, the notation, the limits of the averaged formulas and the numerics. */
(function(root){
'use strict';
const eq=t=>`<div class="eq">${t}</div>`;
const SECTIONS=[
 {id:'yardstick',title:'Energies measured against kT',lesson:'charges',html:`
  <p>Every row shows the interaction energy φ(r) of two partners at centre-to-centre distance r, divided by the thermal energy kT (4.1 × 10⁻²¹ J = 2.5 kJ/mol at 298 K). Where |φ| ≫ kT the pair stays together; where |φ| ≪ kT thermal motion wins. The distance where |φ| = kT is a useful “reach” of each interaction.</p>
  <p>Notation: Q, q charges; u dipole moment (1 D = 3.336 × 10⁻³⁰ C m); α₀ polarisability, given as a volume α₀/(4πε₀) in Å³ (= 10⁻³⁰ m³); hν ionisation energy; θ angle of a dipole to the line joining the partners; Φ twist angle between two dipoles about that line; εr relative permittivity of the medium; F = −dφ/dr the force (F &lt; 0: attraction).</p>`},
 {id:'coulomb',title:'Ion – ion (Coulomb)',lesson:'charges',html:`
  ${eq('φ(r) = Q₁Q₂ / (4πε₀ εr r)')}
  <p>The slowest decay of all, r⁻¹. Na⁺ and Cl⁻ touching at 2.8 Å: −200 kT in vacuum. A medium screens the field: in water (εr = 78) the same contact energy is only about −2.6 kT. The distance where |φ| = kT for two unit charges is the Bjerrum length, 560 Å in vacuum and 7 Å in water. Bulk screening is an approximation that holds once a few water layers separate the ions; touching ions have no water between them.</p>
  <p>Why salt dissolves: breaking up the crystal lattice costs about 787 kJ/mol for NaCl, and water binding to the separated ions (hydration) gives back about 784 kJ/mol. The small remaining cost, about +4 kJ/mol, is outweighed by the entropy the ions gain in solution. Screening is what lets thermal motion separate a pair once it is hydrated.</p>
  <p>Thermal motion (switch in lesson 01 and the Lab): random kicks that balance the friction at temperature T (Langevin dynamics). Because two partners move in three dimensions, their separation r also feels an entropic push 2kT/r: there is more room further out.</p>`},
 {id:'iondipole',title:'Ion – dipole',lesson:'hydration',html:`
  ${eq('fixed:  φ(r, θ) = −Q u cos θ / (4πε₀ εr r²)')}
  ${eq('freely rotating, far away:  φ(r) = −Q² u² / (6 (4πε₀ εr)² kT r⁴)')}
  <p>Na⁺ with a water molecule (u = 1.85 D) at 2.35 Å: −39 kT. A rotating dipole is attracted only because its favourable orientations are more likely (Boltzmann weighting), so the average depends on T and fades as r⁻⁴. That formula is the first term of the exact average, valid only while |φ| ≪ kT. The app uses the exact orientational average, φ = −kT ln(sinh x / x) with x = Qu / (4πε₀εr kT r²). Far away this is the r⁻⁴ formula; close in it approaches the fixed, aligned value.</p>
  <p>Beyond the first hydration shell: the water molecules bound to the ion orient themselves and screen its field, so a dipole further out feels the ion–dipole energy divided by εr = 78 (lesson 02, optional row). A water molecule just outside the shell of Na⁺ (about 5.2 Å from the ion) is bound by the ion itself by only about 0.1 kT, against 39 kT in the first shell. This does not mean there is no second shell. Water further out is held mainly by hydrogen bonds to the first-shell water (several kT each, lesson 06), which this row leaves out. Bulk screening (εr = 78) is also crude this close: the field-aligned first shell screens less than bulk water. So beyond the first shell the ion's direct pull drops to about kT or below, and any further order comes from the hydrogen-bond network. Only small, highly charged ions such as Mg²⁺ and Al³⁺ impose a distinct second shell; for Na⁺ or K⁺ it is barely ordered.</p>`},
 {id:'dipoles',title:'Dipole – dipole and Keesom',lesson:'dipoles',html:`
  ${eq('fixed:  φ(r, θ₁, θ₂, Φ) = −u₁u₂ (2 cos θ₁ cos θ₂ − sin θ₁ sin θ₂ cos Φ) / (4πε₀ εr r³)')}
  ${eq('Keesom (rotating, far away):  φ(r) = −u₁² u₂² / (3 (4πε₀ εr)² kT r⁶)')}
  <p>In line (θ₁ = θ₂ = 0) two dipoles attract twice as strongly as side by side and anti-parallel; parallel side by side they repel. For freely rotating dipoles the orientations are weighted by exp(−w/kT). Expanding for |w| ≪ kT gives Keesom’s r⁻⁶ law. Close to contact |φ| reaches kT and the expansion fails: the formula would bind tumbling dipoles almost as strongly as aligned ones. The app therefore evaluates the full average φ = −kT ln⟨exp(−w/kT)⟩ (tabulated numerically). It follows Keesom far away and the aligned value, minus an entropy cost, close in. Lesson 03 draws all three curves.</p>
  <p>Validity limit: Keesom's formula needs the coupling u₁u₂ / (4πε₀εr r³kT) ≪ 1. It equals 1 at r* = (u₁u₂ / (4πε₀εr kT))^(1/3), which moves inward as T⁻¹ᐟ³. For water at 298 K, r* ≈ 4.4 Å and the Keesom energy reaches kT at about 3.6 Å, both outside the contact distance of 2.8 Å. At contact the coupling is 3.8, the alignment ⟨cos θ₁ cos θ₂⟩ is about 0.6 (0 for random, 1 fully in line), and the formula overshoots the full average by about 40 %. The local exponent then lies between −6 (free rotation) and −3 (locked); water at room temperature only reaches about −4.8 at contact.</p>`},
 {id:'induction',title:'Induction: ion and dipole with a polarisable partner',lesson:'dispersion',html:`
  ${eq('ion – induced dipole:  φ(r) = −Q² α₀ / (2 (4πε₀ εr)² r⁴)')}
  ${eq('fixed dipole – induced dipole:  φ(r, θ) = −u² α₀ (1 + 3 cos² θ) / (2 (4πε₀ εr)² r⁶)')}
  ${eq('Debye (rotating dipole):  φ(r) = −u² α₀ / ((4πε₀ εr)² r⁶)')}
  <p>The field of the charge or dipole induces a dipole α₀E in the partner. The field of a dipole at angle θ points along (2 cos θ, −sin θ) on the axis, which sets the direction of the drawn induced arrow. Like Keesom, the Debye term uses the exact orientational average in the app. For two identical polar molecules the Debye term counts twice: −2u²α₀ / ((4πε₀)² r⁶). Ion – induced dipole and fixed dipole – induced dipole can be explored in the Lab.</p>`},
 {id:'london',title:'London dispersion',lesson:'dispersion',html:`
  ${eq('φ(r) = −(3/4) hν α₀² / ((4πε₀)² r⁶)   (like molecules)')}
  ${eq('φ(r) = −(3/2) [hν₁ν₂ / (ν₁ + ν₂)] α₀₁ α₀₂ / ((4πε₀)² r⁶)   (unlike molecules)')}
  <p>The electron cloud of a non-polar molecule fluctuates; each momentary dipole polarises the neighbour, and the correlated pair attracts. hν is close to the ionisation energy. A simple estimate with Bohr’s model of the hydrogen atom gives the same form with a prefactor of 2 instead of 3/4, i.e. 8/3 times too strong; the 3/4 is London’s quantum-mechanical result, used here. Dispersion acts between all molecules and dominates the van der Waals attraction except for strongly polar molecules such as water. It does not depend on temperature. The static εr does not screen it: in a medium, dispersion depends on the refractive indices instead, so the app leaves London unchanged when εr changes.</p>
  ${eq('van der Waals:  φ(r) = −C / r⁶,   C = C_Keesom + C_Debye + C_London')}`},
 {id:'repulsion',title:'Repulsion and the Lennard-Jones potential',lesson:'repulsion',html:`
  ${eq('φ(r) = 4ε [(σ/r)¹² − (σ/r)⁶],   minimum at r = 2^(1/6) σ, depth ε')}
  <p>When electron clouds overlap, the Pauli principle produces a very steep repulsion. Two simple models: a hard wall at a contact distance d, or a soft r⁻¹² term. For argon ε/k = 120 K and σ = 3.4 Å: the minimum lies at 3.82 Å and is 0.40 kT deep at 298 K. In all other rows the soft core is A/r¹² with A chosen so that the pair rests exactly at the chosen contact distance d (A = d¹³ φ′(d)/12). With “Hard wall” the partner stops at d.</p>`},
 {id:'hbond',title:'The hydrogen bond',lesson:'hbond',html:`
  ${eq('φ(r, θ) = δ⁺e Σᵢ qᵢ / (4πε₀ εr |rᵢ|)')}
  <p>A hydrogen bound to an electronegative atom (O, N, F) carries a positive partial charge δ⁺ and, being tiny, lets that charge come very close (about 2 Å) to a lone pair of an acceptor atom. The app treats the acceptor as point charges in its real three-dimensional shape: negative charges on its lone pairs (0.70 Å from the atom, as in the TIP5P water model) and positive charges on its own hydrogens, sized to give the molecule’s dipole moment. The sum runs over these sites. Far away this is a charge – dipole interaction fading as r⁻²; close in, the geometry matters and the bond is directional.</p>
  <p>In the water dimer the hydrogen bond lines up with a lone pair of the acceptor: the acceptor plane is tilted by about 57° to the bond, close to the tetrahedral 54.7°. The energy changes only a little when the acceptor turns between its two lone pairs, but a lot when its hydrogens turn towards the donor.</p>
  <p>The effective charge δ⁺ of each pairing is chosen so that the bond has the binding energy of the gas-phase pair (approximate literature values): water → water about 21 kJ/mol, water → ammonia about 26 kJ/mol, ammonia → ammonia about 13 kJ/mol. These are 5–10 kT at room temperature. Real hydrogen bonds also have some covalent character and polarisation, which point charges leave out.</p>`},
 {id:'distance',title:'Sorting by distance dependence',lesson:'sort',html:`
  <table class="th-table"><thead><tr><th>Pair</th><th>φ ∝</th><th>Depends on T?</th></tr></thead><tbody>
  <tr><td>Ion – ion</td><td>r⁻¹</td><td>no</td></tr><tr><td>Ion – dipole, fixed; hydrogen bond</td><td>r⁻²</td><td>no</td></tr>
  <tr><td>Dipole – dipole, fixed</td><td>r⁻³</td><td>no</td></tr><tr><td>Ion – dipole, rotating; ion – induced dipole</td><td>r⁻⁴</td><td>rotating: 1/T</td></tr>
  <tr><td>Keesom, Debye, London (van der Waals)</td><td>r⁻⁶</td><td>Keesom: 1/T</td></tr></tbody></table>
  <p>On log–log axes each line has slope −n. Adding up the r⁻⁶ attraction over all molecules of two bodies gives the Hamaker interaction between particles and surfaces, which falls off much more slowly (for two flat surfaces as D⁻², for two spheres close together as D⁻¹).</p>`},
 {id:'numerics',title:'How the app moves the partners',lesson:'lab',html:`
  <p>Each row is a one-dimensional test bench: the left partner is fixed, the right partner (mass m) moves along the line joining them under the force F = −dφ/dr. The motion is integrated with the velocity-Verlet scheme and an adaptive time step (at most 0.005 Å per step). A uniform friction, v → v·exp(−Δt/τ) with τ = 2 ps, stands for energy lost to the surroundings, so every run ends at rest in the minimum of φ.</p>
  <p>For rotating partners φ is a free energy (potential of mean force) averaged over orientations; moving the partner by it describes the average force, not every collision. The drawn arrows tumble with the correct Boltzmann statistics (Metropolis sampling), so you can see them line up as the partners approach. The London arrows flicker for illustration; the real fluctuations happen about 10¹⁵ times per second. Only pairs are considered; many-body effects in liquids and solids are left out.</p>`},
];
const READING=[
  'J. N. Israelachvili, <i>Intermolecular and Surface Forces</i>, 3rd ed. (Academic Press, 2011), chapters 2–8.',
  'F. London, Trans. Faraday Soc. 33, 8 (1937): the general theory of molecular forces.',
  'W. H. Keesom, Phys. Z. 22, 129 (1921); P. Debye, Phys. Z. 21, 178 (1920).',
  'J. E. Lennard-Jones, Proc. R. Soc. Lond. A 106, 463 (1924).',
  'Molecular data (u, α₀, I): CRC Handbook of Chemistry and Physics.'];
root.TpTheory={SECTIONS,READING};
})(typeof globalThis!=='undefined'?globalThis:this);
