## Storyboard

**Experiment 1: Brewster's Angle and Laser Beam**

### 1. Story Outline
This virtual experiment introduces learners to polarization of light by reflection using a collimated laser beam striking a transparent dielectric interface. Students explore how an unpolarized or linearly polarized laser splits into reflected and refracted beams governed by Snell's Law and Fresnel equations.

By rotating the laser incidence angle $\theta_i$ on a virtual goniometer bench, students observe the dramatic vanishing of the p-polarized reflected beam at **Brewster's angle ($\theta_B = \arctan(n_2/n_1)$)** and verify that the reflected and refracted rays form an exact $90^\circ$ angle at $\theta_B$.

### 2. Story

#### 2.1 Set the Visual Stage Description
When the learner enters the Simulation tab, the workbench displays:
- A live interactive optical bench canvas showing a rotatable laser emitter (with selectable red 632.8 nm, green 532 nm, or violet 405 nm beam), a polarization filter indicator, a transparent dielectric block/prism, a surface normal line, incident/reflected/refracted rays with polarization markers, and a reflected-power photodetector.
- Parameter controls for Dielectric Material preset, Refractive Index ($n_2$), Angle of Incidence ($\theta_i$), Input Polarization state, Laser Wavelength, and Laser Power.
- Live numerical result cards ($\theta_B$, $\theta_t$, $R_p$, $R_s$, Reflected Power, Degree of Polarization), 2D/3D interactive Fresnel graphs, and an exportable Observation Table.

#### 2.2 Set User Objectives & Goals
The learner aims to locate Brewster's angle for multiple transparent materials, observe complete extinction of p-polarized reflection, confirm $\theta_B + \theta_t = 90^\circ$, and analyze Fresnel reflectance curves across angles and refractive indices.

#### 2.3 Set the Pathway Activities
1. Review Aim and Theory sections (including dipole radiation mechanism and Brewster's Law).
2. Attempt the 12-question Pretest.
3. Open Simulation, pick Crown Glass ($n_2 = 1.515$) and p-Polarized mode, and sweep $\theta_i$ from $0^\circ$ to $89^\circ$.
4. Identify $\theta_B \approx 56.57^\circ$ where $R_p = 0\%$ and reflected beam disappears.
5. Switch to Unpolarized mode to observe $100\%$ s-polarized reflection at $\theta_B$.
6. Compare 2D Fresnel plots and rotatable 3D reflectance surfaces, log observations, download CSV, and complete the Posttest.

#### 2.4 Set Challenges and Questions
Learners test different media (Water, Fused Silica, Crown Glass, Flint Glass, Diamond) and infer how higher refractive index shifts $\theta_B$ to larger angles, followed by a randomized Posttest from a multi-question bank.

#### 2.5 Allow Pitfalls
If the learner selects pure **s-polarized** light and sweeps $\theta_i$, the reflected beam never vanishes—reinforcing that only the **p-polarized** (parallel) component vanishes at Brewster's angle!

#### 2.6 Conclusion
Upon logging multi-material readings and completing the Posttest with immediate review feedback, the learner masters Brewster's Law, Fresnel reflection asymmetry, and practical laser window polarization.

#### 2.7 Equations / Formulas
- Snell's Law: $n_1 \sin\theta_i = n_2 \sin\theta_t$
- Brewster's Law: $\theta_B = \arctan(n_2 / n_1)$
- Fresnel Reflectances: $R_s = \left|\frac{n_1\cos\theta_i - n_2\cos\theta_t}{n_1\cos\theta_i + n_2\cos\theta_t}\right|^2$, $R_p = \left|\frac{n_2\cos\theta_i - n_1\cos\theta_t}{n_2\cos\theta_i + n_1\cos\theta_t}\right|^2$
- Degree of Polarization: $P_{\text{refl}} = \frac{|R_s - R_p|}{R_s + R_p} \times 100\%$
