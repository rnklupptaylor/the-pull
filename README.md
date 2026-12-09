# The Pull

**Open the app: https://the-pull.ipt-apps.workers.dev**

The Pull is a question-led teaching app about the forces between ions, dipoles and molecules. Two partners meet on a test bench: the left one is fixed, the right one is pulled in (or pushed away), and every interaction energy φ(r) is measured against the thermal energy kT. Seven short lessons each start from one question, a Lab gives all eleven interactions with every parameter, and a Theory page collects the equations and where they stop working.

![The Pull start screen](docs/start-screen.png)

Concept: Prof. Robin N. Klupp Taylor, FAU Erlangen-Nürnberg. Developed with ChatGPT (2025) and Claude (2026). Successor of "Exploring Atomic/Molecular Interactions" v3.1.

## Lessons

01 Charges · 02 Ions meet water · 03 Two dipoles · 04 Without dipoles · 05 Too close · 06 The hydrogen bond · 07 Sort them by distance · Lab · Theory

Each lesson asks for a prediction first, runs the pair, draws φ(r)/kT (linear or log–log) and lists tasks to try. Everything fits one screen. The app is one offline HTML file and needs nothing but a modern browser.

## Physics in brief

- Textbook pair energies in SI units: Coulomb, ion–dipole (fixed and rotating), dipole–dipole (fixed and Keesom), ion–induced dipole, dipole–induced dipole, Debye, London (3/4 hν α₀²), Lennard-Jones 12-6, and the hydrogen bond as a δ+ hydrogen facing a lone-pair dipole (r⁻²).
- Rotating partners use the exact Boltzmann orientational average, so they follow the r⁻⁴/r⁻⁶ formulas far away and turn into aligned dipoles where |φ| > kT.
- A relative permittivity εr screens every electrostatic row (not London dispersion).
- Motion: velocity-Verlet with an adaptive time step and a uniform friction (energy lost to the surroundings), so every run comes to rest. Repulsion: a soft r⁻¹² core that rests exactly at the chosen contact distance, or a hard wall.

## Versions and addresses

| What | Where |
|---|---|
| Live version (branch `main`) | https://the-pull.ipt-apps.workers.dev |
| Version in development (branch `dev`) | https://dev-the-pull.ipt-apps.workers.dev |
| Released versions | [Releases](../../releases), tagged `v4.0`, `v4.1`, … |

## Building and testing

Requires Node.js 18 or later. No packages to install.

```
npm run build    # writes build/The-Pull_v<version>.html and build/deploy/index.html
npm test         # physics checks (Coulomb, Na⁺–water, Keesom limits, London, LJ, H-bond, rest positions, energy conservation)
node tools/make-keesom-table.cjs   # regenerates the Keesom orientational-average table
```

Cloudflare runs `npm run build` and publishes `build/deploy`.

## Sources

J. N. Israelachvili, *Intermolecular and Surface Forces*, 3rd ed. (Academic Press, 2011); F. London, Trans. Faraday Soc. 33, 8 (1937); W. H. Keesom, Phys. Z. 22, 129 (1921); P. Debye, Phys. Z. 21, 178 (1920); J. E. Lennard-Jones, Proc. R. Soc. Lond. A 106, 463 (1924). Molecular data: CRC Handbook of Chemistry and Physics. Fonts: Atkinson Hyperlegible, JetBrains Mono, STIX Two Text (SIL Open Font License 1.1).

## Licence

MIT, see [LICENSE](LICENSE).
