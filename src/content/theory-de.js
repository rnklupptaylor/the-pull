/* Theorie-Seite (deutsche Fassung von src/content/theory.js; gleiche Abschnitte, gleiche Reihenfolge). */
(function(root){
'use strict';
const eq=t=>`<div class="eq">${t}</div>`;
const SECTIONS=[
 {id:'yardstick',title:'Energien gemessen an kT',lesson:'charges',html:`
  <p>Jede Zeile zeigt die Wechselwirkungsenergie φ(r) zweier Partner im Mittelpunktsabstand r, geteilt durch die thermische Energie kT (4,1 × 10⁻²¹ J = 2,5 kJ/mol bei 298 K). Wo |φ| ≫ kT, bleibt das Paar zusammen; wo |φ| ≪ kT, gewinnt die Wärmebewegung. Der Abstand, bei dem |φ| = kT, ist ein nützliches Maß für die „Reichweite“ jeder Wechselwirkung.</p>
  <p>Bezeichnungen: Q, q Ladungen; u Dipolmoment (1 D = 3,336 × 10⁻³⁰ C m); α₀ Polarisierbarkeit, angegeben als Volumen α₀/(4πε₀) in Å³ (= 10⁻³⁰ m³); hν Ionisierungsenergie; θ Winkel eines Dipols zur Verbindungslinie der Partner; Φ Verdrehung zweier Dipole um diese Linie; εr relative Permittivität des Mediums; F = −dφ/dr die Kraft (F &lt; 0: Anziehung).</p>`},
 {id:'coulomb',title:'Ion – Ion (Coulomb)',lesson:'charges',html:`
  ${eq('φ(r) = Q₁Q₂ / (4πε₀ εr r)')}
  <p>Der langsamste Abfall von allen, r⁻¹. Na⁺ und Cl⁻ in Berührung bei 2,8 Å: −200 kT im Vakuum. Ein Medium schirmt das Feld ab: In Wasser (εr = 78) beträgt dieselbe Kontaktenergie nur etwa −2,6 kT. Der Abstand, bei dem |φ| = kT für zwei Einheitsladungen, ist die Bjerrum-Länge, 560 Å im Vakuum und 7 Å in Wasser. Die Abschirmung durch das Volumenmedium ist eine Näherung, die gilt, sobald einige Wasserschichten die Ionen trennen; zwischen sich berührenden Ionen ist kein Wasser.</p>
  <p>Warum sich Salz löst: Das Aufbrechen des Kristallgitters kostet für NaCl etwa 787 kJ/mol, und die Bindung von Wasser an die getrennten Ionen (Hydratation) gibt etwa 784 kJ/mol zurück. Die kleinen verbleibenden Kosten, etwa +4 kJ/mol, werden von der Entropie aufgewogen, die die Ionen in Lösung gewinnen. Die Abschirmung sorgt dafür, dass die Wärmebewegung ein hydratisiertes Paar trennen kann.</p>
  <p>Wärmebewegung (Schalter in Lektion 01 und im Labor): zufällige Stöße, die bei der Temperatur T die Reibung ausgleichen (Langevin-Dynamik). Weil sich zwei Partner in drei Dimensionen bewegen, spürt ihr Abstand r zusätzlich einen entropischen Schub 2kT/r: Weiter außen ist mehr Platz.</p>`},
 {id:'iondipole',title:'Ion – Dipol',lesson:'hydration',html:`
  ${eq('fest:  φ(r, θ) = −Q u cos θ / (4πε₀ εr r²)')}
  ${eq('frei rotierend, großer Abstand:  φ(r) = −Q² u² / (6 (4πε₀ εr)² kT r⁴)')}
  <p>Na⁺ mit einem Wassermolekül (u = 1,85 D) bei 2,35 Å: −39 kT. Ein rotierender Dipol wird nur angezogen, weil seine günstigen Orientierungen wahrscheinlicher sind (Boltzmann-Gewichtung); daher hängt der Mittelwert von T ab und fällt mit r⁻⁴. Diese Formel ist der erste Term des exakten Mittelwerts und gilt nur, solange |φ| ≪ kT. Die App verwendet das exakte Orientierungsmittel φ = −kT ln(sinh x / x) mit x = Qu / (4πε₀εr kT r²). In großem Abstand ist das die r⁻⁴-Formel; aus der Nähe nähert es sich dem festen, ausgerichteten Wert.</p>
  <p>Hinter der ersten Hydrathülle: Die an das Ion gebundenen Wassermoleküle richten sich aus und schirmen sein Feld ab, sodass ein Dipol weiter außen die Ion-Dipol-Energie geteilt durch εr = 78 spürt (Lektion 02, zuschaltbare Zeile). Ein Wassermolekül direkt außerhalb der Hülle von Na⁺ (etwa 5,2 Å vom Ion) ist nur mit etwa 0,1 kT gebunden, gegenüber 39 kT in der ersten Hülle. Kleine, hoch geladene Ionen (Li⁺, Mg²⁺, Al³⁺) halten die stärksten Hydrathüllen.</p>`},
 {id:'dipoles',title:'Dipol – Dipol und Keesom',lesson:'dipoles',html:`
  ${eq('fest:  φ(r, θ₁, θ₂, Φ) = −u₁u₂ (2 cos θ₁ cos θ₂ − sin θ₁ sin θ₂ cos Φ) / (4πε₀ εr r³)')}
  ${eq('Keesom (rotierend, großer Abstand):  φ(r) = −u₁² u₂² / (3 (4πε₀ εr)² kT r⁶)')}
  <p>In einer Linie (θ₁ = θ₂ = 0) ziehen sich zwei Dipole doppelt so stark an wie nebeneinander und antiparallel; parallel nebeneinander stoßen sie sich ab. Für frei rotierende Dipole werden die Orientierungen mit exp(−w/kT) gewichtet. Die Entwicklung für |w| ≪ kT ergibt Keesoms r⁻⁶-Gesetz. Nahe am Kontakt erreicht |φ| den Wert kT, und die Entwicklung versagt: Die Formel würde taumelnde Dipole fast so stark binden wie ausgerichtete. Die App berechnet deshalb das vollständige Mittel φ = −kT ln⟨exp(−w/kT)⟩ (numerisch tabelliert). Es folgt in großem Abstand Keesom und aus der Nähe dem ausgerichteten Wert, abzüglich eines Entropiebeitrags. Lektion 03 zeichnet alle drei Kurven.</p>`},
 {id:'induction',title:'Induktion: Ion und Dipol mit einem polarisierbaren Partner',lesson:'dispersion',html:`
  ${eq('Ion – induzierter Dipol:  φ(r) = −Q² α₀ / (2 (4πε₀ εr)² r⁴)')}
  ${eq('fester Dipol – induzierter Dipol:  φ(r, θ) = −u² α₀ (1 + 3 cos² θ) / (2 (4πε₀ εr)² r⁶)')}
  ${eq('Debye (rotierender Dipol):  φ(r) = −u² α₀ / ((4πε₀ εr)² r⁶)')}
  <p>Das Feld der Ladung oder des Dipols induziert im Partner einen Dipol α₀E. Das Feld eines Dipols unter dem Winkel θ zeigt auf der Achse in Richtung (2 cos θ, −sin θ); das legt die Richtung des gezeichneten induzierten Pfeils fest. Wie bei Keesom verwendet die App für den Debye-Term das exakte Orientierungsmittel. Für zwei gleiche polare Moleküle zählt der Debye-Term doppelt: −2u²α₀ / ((4πε₀)² r⁶). Ion – induzierter Dipol und fester Dipol – induzierter Dipol lassen sich im Labor erkunden.</p>`},
 {id:'london',title:'London-Dispersion',lesson:'dispersion',html:`
  ${eq('φ(r) = −(3/4) hν α₀² / ((4πε₀)² r⁶)   (gleiche Moleküle)')}
  ${eq('φ(r) = −(3/2) [hν₁ν₂ / (ν₁ + ν₂)] α₀₁ α₀₂ / ((4πε₀)² r⁶)   (verschiedene Moleküle)')}
  <p>Die Elektronenwolke eines unpolaren Moleküls fluktuiert; jeder momentane Dipol polarisiert den Nachbarn, und das korrelierte Paar zieht sich an. hν liegt nahe an der Ionisierungsenergie. Eine einfache Abschätzung mit dem Bohrschen Modell des Wasserstoffatoms ergibt dieselbe Form mit dem Vorfaktor 2 statt 3/4, also 8/3-mal zu stark; 3/4 ist Londons quantenmechanisches Ergebnis, das hier verwendet wird. Dispersion wirkt zwischen allen Molekülen und überwiegt in der van-der-Waals-Anziehung, außer bei stark polaren Molekülen wie Wasser. Sie hängt nicht von der Temperatur ab. Die statische Permittivität εr schirmt sie nicht ab: In einem Medium hängt die Dispersion stattdessen von den Brechungsindizes ab, deshalb lässt die App London unverändert, wenn sich εr ändert.</p>
  ${eq('van der Waals:  φ(r) = −C / r⁶,   C = C_Keesom + C_Debye + C_London')}`},
 {id:'repulsion',title:'Abstoßung und das Lennard-Jones-Potential',lesson:'repulsion',html:`
  ${eq('φ(r) = 4ε [(σ/r)¹² − (σ/r)⁶],   Minimum bei r = 2^(1/6) σ, Tiefe ε')}
  <p>Wenn sich Elektronenwolken überlappen, erzeugt das Pauli-Prinzip eine sehr steile Abstoßung. Zwei einfache Modelle: eine harte Wand beim Kontaktabstand d oder ein weicher r⁻¹²-Term. Für Argon ist ε/k = 120 K und σ = 3,4 Å: Das Minimum liegt bei 3,82 Å und ist bei 298 K 0,40 kT tief. In allen anderen Zeilen ist der weiche Kern A/r¹², wobei A so gewählt ist, dass das Paar genau beim gewählten Kontaktabstand d zur Ruhe kommt (A = d¹³ φ′(d)/12). Mit „Harte Wand“ hält der Partner bei d an.</p>`},
 {id:'hbond',title:'Die Wasserstoffbrücke',lesson:'hbond',html:`
  ${eq('φ(r, θ) = δ⁺e Σᵢ qᵢ / (4πε₀ εr |rᵢ|)')}
  <p>Ein Wasserstoff, der an ein elektronegatives Atom (O, N, F) gebunden ist, trägt eine positive Partialladung δ⁺ und lässt diese Ladung, weil er so klein ist, sehr nahe (etwa 2 Å) an ein freies Elektronenpaar eines Akzeptoratoms heran. Die App behandelt den Akzeptor als Punktladungen in seiner echten dreidimensionalen Form: negative Ladungen auf seinen freien Elektronenpaaren (0,70 Å vom Atom, wie im TIP5P-Wassermodell) und positive Ladungen auf seinen eigenen Wasserstoffen, so bemessen, dass sie das Dipolmoment des Moleküls ergeben. Die Summe läuft über diese Plätze. In großem Abstand ist das eine Ladung-Dipol-Wechselwirkung, die mit r⁻² abfällt; aus der Nähe zählt die Geometrie, und die Bindung ist gerichtet.</p>
  <p>Im Wasserdimer liegt die Wasserstoffbrücke in einer Linie mit einem freien Elektronenpaar des Akzeptors: Die Ebene des Akzeptors ist um etwa 57° gegen die Bindung geneigt, nahe am Tetraederwert 54,7°. Die Energie ändert sich nur wenig, wenn sich der Akzeptor zwischen seinen beiden freien Elektronenpaaren dreht, aber stark, wenn sich seine Wasserstoffe dem Donor zuwenden.</p>
  <p>Die effektive Ladung δ⁺ jeder Paarung ist so gewählt, dass die Brücke die Bindungsenergie des Paares in der Gasphase hat (ungefähre Literaturwerte): Wasser → Wasser etwa 21 kJ/mol, Wasser → Ammoniak etwa 26 kJ/mol, Ammoniak → Ammoniak etwa 13 kJ/mol. Das sind bei Raumtemperatur 5–10 kT. Echte Wasserstoffbrücken haben außerdem einen gewissen kovalenten Anteil und Polarisationsbeiträge, die Punktladungen nicht erfassen.</p>`},
 {id:'distance',title:'Sortieren nach der Abstandsabhängigkeit',lesson:'sort',html:`
  <table class="th-table"><thead><tr><th>Paar</th><th>φ ∝</th><th>Hängt von T ab?</th></tr></thead><tbody>
  <tr><td>Ion – Ion</td><td>r⁻¹</td><td>nein</td></tr><tr><td>Ion – Dipol, fest; Wasserstoffbrücke</td><td>r⁻²</td><td>nein</td></tr>
  <tr><td>Dipol – Dipol, fest</td><td>r⁻³</td><td>nein</td></tr><tr><td>Ion – Dipol, rotierend; Ion – induzierter Dipol</td><td>r⁻⁴</td><td>rotierend: 1/T</td></tr>
  <tr><td>Keesom, Debye, London (van der Waals)</td><td>r⁻⁶</td><td>Keesom: 1/T</td></tr></tbody></table>
  <p>In doppelt logarithmischer Auftragung hat jede Gerade die Steigung −n. Summiert man die r⁻⁶-Anziehung über alle Moleküle zweier Körper, erhält man die Hamaker-Wechselwirkung zwischen Teilchen und Oberflächen, die viel langsamer abfällt (für zwei ebene Oberflächen mit D⁻², für zwei nahe Kugeln mit D⁻¹).</p>`},
 {id:'numerics',title:'Wie die App die Partner bewegt',lesson:'lab',html:`
  <p>Jede Zeile ist ein eindimensionaler Prüfstand: Der linke Partner ist fest, der rechte Partner (Masse m) bewegt sich entlang der Verbindungslinie unter der Kraft F = −dφ/dr. Die Bewegung wird mit dem Velocity-Verlet-Verfahren und einem angepassten Zeitschritt (höchstens 0,005 Å pro Schritt) integriert. Eine gleichmäßige Reibung, v → v·exp(−Δt/τ) mit τ = 2 ps, steht für den Energieverlust an die Umgebung, sodass jeder Lauf in Ruhe im Minimum von φ endet.</p>
  <p>Für rotierende Partner ist φ eine über die Orientierungen gemittelte freie Energie (Potential der mittleren Kraft); die Bewegung damit beschreibt die mittlere Kraft, nicht jeden einzelnen Stoß. Die gezeichneten Pfeile taumeln mit der richtigen Boltzmann-Statistik (Metropolis-Verfahren), sodass man sieht, wie sie sich bei Annäherung ausrichten. Die London-Pfeile flackern zur Veranschaulichung; die echten Fluktuationen geschehen etwa 10¹⁵-mal pro Sekunde. Betrachtet werden nur Paare; Vielteilcheneffekte in Flüssigkeiten und Festkörpern bleiben unberücksichtigt.</p>`},
];
const READING=[
  'J. N. Israelachvili, <i>Intermolecular and Surface Forces</i>, 3. Aufl. (Academic Press, 2011), Kapitel 2–8.',
  'F. London, Trans. Faraday Soc. 33, 8 (1937): die allgemeine Theorie der Molekularkräfte.',
  'W. H. Keesom, Phys. Z. 22, 129 (1921); P. Debye, Phys. Z. 21, 178 (1920).',
  'J. E. Lennard-Jones, Proc. R. Soc. Lond. A 106, 463 (1924).',
  'Moleküldaten (u, α₀, I): CRC Handbook of Chemistry and Physics.'];
root.TpTheoryDE={SECTIONS,READING};
})(typeof globalThis!=='undefined'?globalThis:this);
