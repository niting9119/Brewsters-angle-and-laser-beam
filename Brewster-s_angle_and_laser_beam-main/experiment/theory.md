### Theory

#### 1. Polarization by Reflection
When an unpolarized or partially polarized laser beam strikes the smooth boundary between two transparent dielectric media of refractive indices $n_1$ (incident medium, e.g., air $n_1 = 1.000$) and $n_2$ (dielectric medium, e.g., crown glass $n_2 = 1.515$), part of the light is reflected and part is refracted (transmitted) according to **Snell's Law**:

$$n_1 \sin\theta_i = n_2 \sin\theta_t$$

The electric field vector of the incident light can be resolved into two orthogonal linear polarization components:
- **s-polarized (TE) component:** Electric field oscillating **perpendicular** to the plane of incidence.
- **p-polarized (TM) component:** Electric field oscillating **parallel** to the plane of incidence.

#### 2. Brewster's Angle ($\theta_B$) & Brewster's Law
In 1811, Sir David Brewster discovered that at one specific angle of incidence—known as **Brewster's angle ($\theta_B$)** or the **polarizing angle**—the reflected ray and the refracted ray are perpendicular to each other:

$$\theta_B + \theta_t = 90^\circ \implies \theta_t = 90^\circ - \theta_B$$

Substituting this into Snell's Law gives **Brewster's Law**:

$$n_1 \sin\theta_B = n_2 \sin(90^\circ - \theta_B) = n_2 \cos\theta_B$$

$$\tan\theta_B = \frac{n_2}{n_1} \implies \theta_B = \arctan\!\left(\frac{n_2}{n_1}\right)$$

For air ($n_1 \approx 1.000$) and crown glass ($n_2 = 1.515$), $\theta_B = \arctan(1.515) \approx 56.57^\circ$.

#### 3. Physical Mechanism (Oscillating Dipoles)
When the laser enters the dielectric medium, its electric field drives the bound electrons in the material into oscillation along the direction of the transmitted electric field. Each oscillating electron acts as an electric dipole radiator. An electric dipole **does not radiate energy along its own axis of oscillation**.

At $\theta_i = \theta_B$, the direction of the reflected ray is perpendicular to the refracted ray, which means the reflected direction aligns directly along the oscillation axis of the p-polarized dipoles! Consequently, **no p-polarized light is radiated into the reflected beam** ($R_p = 0$), and the reflected beam consists solely of **s-polarized light** ($100\%$ linearly polarized).

#### 4. Fresnel Reflectance Equations
For non-magnetic dielectric media ($\mu_1 = \mu_2 = \mu_0$), the intensity reflectances for s- and p-polarizations are given by the Fresnel equations:

$$R_s = \left| \frac{n_1 \cos\theta_i - n_2 \cos\theta_t}{n_1 \cos\theta_i + n_2 \cos\theta_t} \right|^2$$

$$R_p = \left| \frac{n_2 \cos\theta_i - n_1 \cos\theta_t}{n_2 \cos\theta_i + n_1 \cos\theta_t} \right|^2$$

For an incident laser beam whose linear polarization makes an angle $\phi$ with the plane of incidence ($\phi = 0^\circ$ for pure p-polarized, $\phi = 90^\circ$ for pure s-polarized), the effective reflectance and reflected power are:

$$R_{\text{eff}} = R_p \cos^2\phi + R_s \sin^2\phi, \qquad P_r = P_0 \cdot R_{\text{eff}}$$

For unpolarized incident light, $R_{\text{unpol}} = \frac{1}{2}(R_s + R_p)$, and the **degree of polarization** of the reflected beam is:

$$P_{\text{refl}} = \frac{|R_s - R_p|}{R_s + R_p} \times 100\%$$

At $\theta_i = \theta_B$, $R_p = 0$ and $P_{\text{refl}} = 100\%$.

#### 5. Applications of Brewster's Angle
- **Gas Laser Brewster Windows:** He-Ne and Ar-ion laser discharge tubes use optical windows tilted at $\theta_B$ so p-polarized light passes with virtually zero reflection loss, producing a strongly polarized laser output beam.
- **Glare-Reducing Polarized Sunglasses:** Sunlight reflecting off horizontal surfaces (water, roads) near Brewster's angle is predominantly horizontally (s-) polarized; vertically oriented polarizers block this glare.
- **Refractive Index Measurement:** Measuring $\theta_B$ accurately determines the refractive index of opaque or transparent dielectric slabs without transmission measurements.
