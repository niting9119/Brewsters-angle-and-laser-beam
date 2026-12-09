## Pedagogy

<p align="center">
<b> Experiment : Brewster's Angle and Laser Beam <a name="top"></a></b><br>
</p>

<b>Discipline</b> | Physics / Optics & Photonics (IT Virtual Lab)
:--|:--|
<b>Lab</b> | Optics & Laser Physics Laboratory
<b>Experiment</b> | Brewster's Angle and Laser Beam

<h4><a href="#LO">1. Focus Area & Learning Objectives</a></h4>
<h4><a href="#IS">2. Instructional Strategy</a></h4>
<h4><a href="#AQ">3. Task & Assessment Questions</a></h4>
<h4><a href="#SI">4. Simulator Interactions</a></h4>
<hr>

<a name="LO"></a>
#### 1. Focus Area : Reinforce theoretical concepts of Fresnel reflection, polarization by reflection, and Brewster's Law through interactive laser beam visualization.

#### 2. Learning Objectives and Cognitive Level

Sr. No | Learning Objective | Cognitive Level | Action Verb
:--|:--|:--|:-:
1. | Recall Snell's Law, transverse wave polarization, and definitions of s- and p-polarized light. | Remember / Understand | Explain
2. | Locate Brewster's angle experimentally where p-polarized reflection vanishes and reflected/refracted rays become orthogonal. | Apply | Determine
3. | Compute refractive index $n_2$ from measured $\theta_B$ using $\tan\theta_B = n_2 / n_1$ and compare dielectric media. | Analyze | Calculate
4. | Evaluate Fresnel reflectance curves ($R_p$, $R_s$) and degree of polarization across incidence angles and refractive indices. | Evaluate | Interpret

<hr>

<a name="IS"></a>
#### 3. Instructional Strategy
###### Name of Instructional Strategy: Inquiry-Based Guided Discovery Simulation
###### Assessment Method: Pretest, Interactive Simulation Observation Table, and Posttest

<u><b>Description:</b></u>
Students begin with a conceptual Pretest covering wave polarization and Snell's Law, review concise visual Theory blocks, perform guided sweeps on the interactive laser optical bench to discover the extinction of p-polarized reflection at $\theta_B$, analyze 2D and 3D Fresnel reflectance plots, record multi-material readings into CSV, and complete a randomized Posttest.

<hr>

<a name="AQ"></a>
#### 4. Task & Assessment Questions

Sr. No | Learning Objective | Task to be performed by the student in the simulator | Assessment Questions as per LO & Task
:--|:--|:--|:--
1. | Locate $\theta_B$ for p-polarized light | Select Crown Glass ($n_2 = 1.515$), choose p-Polarized input, sweep $\theta_i$ until reflected beam vanishes. | At what angle $\theta_i$ does $R_p$ become $0.00\%$ for Crown Glass?
2. | Verify ray orthogonality | Note $\theta_i$ and $\theta_t$ at Brewster's angle. | What is the sum $\theta_B + \theta_t$?
3. | Relate refractive index to $\theta_B$ | Test Water ($1.333$), Fused Silica ($1.458$), and Diamond ($2.417$). | How does $\theta_B$ change as $n_2$ increases?

<hr>

<a name="SI"></a>
#### 5. Simulator Interactions

Sr. No | What Students will do? | What Simulator will do? | Purpose of the task
:--|:--|:--|:--
1. | Adjust angle of incidence $\theta_i$ slider ($0^\circ$–$89^\circ$) | Rotates the laser arm and updates incident, reflected, and refracted rays with polarization symbols. | Visualize reflection, refraction, and ray orthogonality at $\theta_B$.
2. | Change dielectric material / $n_2$ slider | Recalculates $\theta_B$, $\theta_t$, $R_p$, $R_s$, and shifts the dip in Fresnel reflectance curves. | Understand material dependence of Brewster's angle.
3. | Switch input polarization (p, s, unpolarized, custom angle) | Modulates reflected ray brightness and reflected power readout in real time. | Observe why p-polarized light disappears at $\theta_B$ while s-polarized light persists.
4. | Toggle 2D / 3D Interactive Graph Mode & Export CSV | Switches between 2D multi-curve charts and rotatable 3D surfaces; logs and exports observation table. | Enable deeper quantitative analysis and lab reporting.
