// ===================================
// BREWSTER'S ANGLE & LASER BEAM VIRTUAL LAB
// ===================================

const N_AIR = 1.0;

// Sidebar menu
const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");

menuBtn.addEventListener("click", function () {
    sidebar.classList.toggle("active");
});

// ===================================
// INPUT CONTROLS
// ===================================

const materialSelect = document.getElementById("materialSelect");
const refractiveIndex = document.getElementById("refractiveIndex");
const incidentAngle = document.getElementById("incidentAngle");
const polarizationMode = document.getElementById("polarizationMode");
const polarizerAngle = document.getElementById("polarizerAngle");
const polarizerAngleControl = document.getElementById("polarizerAngleControl");
const laserWavelength = document.getElementById("laserWavelength");
const laserPower = document.getElementById("laserPower");

const MATERIAL_NAMES = {
    "1.333": "Water",
    "1.458": "Fused Silica",
    "1.515": "Crown Glass BK7",
    "1.620": "Dense Flint Glass",
    "2.417": "Diamond"
};

const WAVELENGTH_CONFIG = {
    "632.8": { name: "He-Ne Red Laser", color: "#ff3b4e", glow: "rgba(255, 59, 78, 0.55)" },
    "532":   { name: "DPSS Green Laser", color: "#22e56b", glow: "rgba(34, 229, 107, 0.55)" },
    "405":   { name: "Diode Violet Laser", color: "#a474ff", glow: "rgba(164, 116, 255, 0.55)" }
};

function getMaterialLabel(n2) {
    const key = Number(n2).toFixed(3);
    if (MATERIAL_NAMES[key]) {
        return MATERIAL_NAMES[key];
    }
    return "Custom Dielectric";
}

// ===================================
// EXACT FRESNEL & BREWSTER PHYSICS
// ===================================

function computeOptics(thetaIDeg, n2, polMode, phiDeg, powerMw) {
    const n1 = N_AIR;
    const thetaIRad = (thetaIDeg * Math.PI) / 180;
    const sinThetaT = Math.min(0.999999, Math.max(-0.999999, (n1 / n2) * Math.sin(thetaIRad)));
    const thetaTRad = Math.asin(sinThetaT);
    const thetaTDeg = (thetaTRad * 180) / Math.PI;
    const thetaBDeg = (Math.atan(n2 / n1) * 180) / Math.PI;

    const cosI = Math.cos(thetaIRad);
    const cosT = Math.cos(thetaTRad);

    const rsAmp = (n1 * cosI - n2 * cosT) / (n1 * cosI + n2 * cosT);
    const rpAmp = (n2 * cosI - n1 * cosT) / (n2 * cosI + n1 * cosT);

    const rs = rsAmp * rsAmp;
    const rp = rpAmp * rpAmp;

    let rEff;
    if (polMode === "p") {
        rEff = rp;
    } else if (polMode === "s") {
        rEff = rs;
    } else if (polMode === "unpolarized") {
        rEff = 0.5 * (rp + rs);
    } else {
        const phiRad = (phiDeg * Math.PI) / 180;
        rEff = rp * Math.pow(Math.cos(phiRad), 2) + rs * Math.pow(Math.sin(phiRad), 2);
    }

    const reflectedPower = powerMw * rEff;
    const transmittedPower = powerMw * (1 - rEff);
    const dop = (rs + rp) > 1e-12 ? (Math.abs(rs - rp) / (rs + rp)) * 100 : 0;

    return {
        n1,
        n2,
        thetaIDeg,
        thetaTDeg,
        thetaBDeg,
        rs,
        rp,
        rEff,
        reflectedPower,
        transmittedPower,
        dop
    };
}

function getCurrentState() {
    return {
        n2: Number(refractiveIndex.value),
        thetaI: Number(incidentAngle.value),
        polMode: polarizationMode.value,
        phi: Number(polarizerAngle.value),
        wavelength: laserWavelength.value,
        powerMw: Number(laserPower.value)
    };
}

function updateControlLabels() {
    const state = getCurrentState();
    const matLabel = getMaterialLabel(state.n2);

    document.getElementById("materialNote").textContent =
        "Air (n1 = 1.000) \u2192 " + matLabel;
    document.getElementById("refractiveValue").textContent =
        state.n2.toFixed(3);
    document.getElementById("angleValue").textContent =
        state.thetaI.toFixed(1) + "\u00b0";

    const polLabels = {
        p: "Pure parallel electric field (TM)",
        unpolarized: "Equal mixture of p & s waves",
        s: "Pure perpendicular electric field (TE)",
        custom: "Polarizer at " + state.phi + "\u00b0 from p-axis"
    };
    document.getElementById("polarizationNote").textContent = polLabels[state.polMode];
    polarizerAngleControl.hidden = state.polMode !== "custom";
    document.getElementById("polarizerAngleValue").textContent = state.phi + "\u00b0";

    const waveCfg = WAVELENGTH_CONFIG[state.wavelength] || WAVELENGTH_CONFIG["632.8"];
    document.getElementById("wavelengthNote").textContent = waveCfg.name;
    document.getElementById("powerValue").textContent = state.powerMw.toFixed(1) + " mW";
}

function updateLiveReadouts() {
    const state = getCurrentState();
    const optics = computeOptics(
        state.thetaI,
        state.n2,
        state.polMode,
        state.phi,
        state.powerMw
    );

    document.getElementById("brewsterResult").textContent =
        optics.thetaBDeg.toFixed(2) + "\u00b0";
    document.getElementById("refractionResult").textContent =
        optics.thetaTDeg.toFixed(2) + "\u00b0";
    document.getElementById("rpResult").textContent =
        (optics.rp * 100).toFixed(2) + " %";
    document.getElementById("rsResult").textContent =
        (optics.rs * 100).toFixed(2) + " %";
    document.getElementById("reflectedPowerResult").textContent =
        optics.reflectedPower.toFixed(3) + " mW";
    document.getElementById("dopResult").textContent =
        optics.dop.toFixed(1) + " %";

    document.getElementById("polarizationBar").style.width =
        Math.min(100, Math.max(0, optics.dop)).toFixed(1) + "%";

    const angleSum = optics.thetaIDeg + optics.thetaTDeg;
    const deltaB = Math.abs(optics.thetaIDeg - optics.thetaBDeg);
    const isAtBrewster = deltaB <= 0.35;

    const badge = document.getElementById("brewsterStatusBadge");
    const rayChip = document.getElementById("rayAngleReadout");

    if (isAtBrewster) {
        badge.className = "brewster-badge at-brewster";
        badge.textContent =
            "Brewster's Angle Reached! \u03b8B = " + optics.thetaBDeg.toFixed(2) +
            "\u00b0 \u2022 Rp \u2248 0% \u2022 Reflected \u22a5 Refracted";
    } else {
        badge.className = "brewster-badge";
        const hintDir = optics.thetaIDeg < optics.thetaBDeg ? "Increase" : "Decrease";
        badge.textContent =
            "Target \u03b8B = " + optics.thetaBDeg.toFixed(2) + "\u00b0 (" +
            hintDir + " \u03b8i by " + deltaB.toFixed(1) + "\u00b0)";
    }

    rayChip.textContent =
        "\u03b8i + \u03b8t = " + angleSum.toFixed(2) + "\u00b0" +
        (isAtBrewster ? " (90\u00b0 Orthogonal!)" : "");

    let analysis = "";
    if (isAtBrewster && state.polMode === "p") {
        analysis =
            "Complete Brewster Extinction! At \u03b8i = " + optics.thetaBDeg.toFixed(2) +
            "\u00b0, p-polarized reflection vanishes (Rp \u2248 0.00%) and 100% of the " +
            state.powerMw.toFixed(1) + " mW beam transmits into " + getMaterialLabel(state.n2) + ".";
    } else if (isAtBrewster && state.polMode === "unpolarized") {
        analysis =
            "Pure Polarization by Reflection! At \u03b8B = " + optics.thetaBDeg.toFixed(2) +
            "\u00b0, Rp = 0% so the reflected beam (" + optics.reflectedPower.toFixed(3) +
            " mW) is 100% s-polarized.";
    } else if (isAtBrewster && state.polMode === "s") {
        analysis =
            "At \u03b8B = " + optics.thetaBDeg.toFixed(2) +
            "\u00b0, pure s-polarized light still reflects strongly (Rs = " +
            (optics.rs * 100).toFixed(2) + "%) because only the p-component vanishes at Brewster's angle.";
    } else {
        analysis =
            "At \u03b8i = " + optics.thetaIDeg.toFixed(1) + "\u00b0 on " + getMaterialLabel(state.n2) +
            " (n2 = " + state.n2.toFixed(3) + "), Rp = " + (optics.rp * 100).toFixed(2) +
            "% and Rs = " + (optics.rs * 100).toFixed(2) +
            "%. Reflected polarization purity is " + optics.dop.toFixed(1) + "%.";
    }
    document.getElementById("analysisText").textContent = analysis;

    drawOpticalBench(state, optics, isAtBrewster);
}

// Sync material preset <-> refractive index slider
materialSelect.addEventListener("change", function () {
    if (this.value !== "custom") {
        refractiveIndex.value = this.value;
    }
    refreshAllViews();
});

refractiveIndex.addEventListener("input", function () {
    const valStr = Number(this.value).toFixed(3);
    materialSelect.value = MATERIAL_NAMES[valStr] ? valStr : "custom";
    refreshAllViews();
});

incidentAngle.addEventListener("input", function () {
    if (vrBenchCam.autoSweep) {
        toggleAutoSweep(false);
    }
    refreshAllViews();
});
polarizationMode.addEventListener("change", refreshAllViews);
polarizerAngle.addEventListener("input", refreshAllViews);
laserWavelength.addEventListener("change", refreshAllViews);
laserPower.addEventListener("input", refreshAllViews);

function refreshAllViews() {
    updateControlLabels();
    updateLiveReadouts();
    updatePerformanceGraphs();
}

// ===================================
// 3D VR OPTICAL BENCH ENGINE
// ===================================

const vrBenchCam = {
    yaw: -0.58,
    pitch: 0.46,
    zoom: 1.0,
    showWaves: true,
    autoSweep: false,
    sweepDir: 1,
    wavePhase: 0,
    lastFrameTime: 0
};

let latestBenchContext = {
    state: null,
    optics: null,
    isAtBrewster: false
};

function setBenchPreset(preset, btnEl) {
    const presets = {
        vr:     { yaw: -0.58, pitch: 0.46, zoom: 1.0 },
        side:   { yaw: -1.57, pitch: 0.08, zoom: 1.05 },
        top:    { yaw: 0.0,   pitch: 1.48, zoom: 1.06 },
        dipole: { yaw: -0.36, pitch: 0.34, zoom: 1.68 }
    };
    const p = presets[preset] || presets.vr;
    vrBenchCam.yaw = p.yaw;
    vrBenchCam.pitch = p.pitch;
    vrBenchCam.zoom = p.zoom;

    document.querySelectorAll(".vr-btn[data-preset]").forEach(b => {
        b.classList.toggle("active", b === btnEl);
    });
    drawOpticalBenchFrame();
}

function toggleBenchWaves() {
    vrBenchCam.showWaves = !vrBenchCam.showWaves;
    const btn = document.getElementById("toggleWavesBtn");
    if (btn) {
        btn.classList.toggle("active", vrBenchCam.showWaves);
        btn.textContent = vrBenchCam.showWaves ? "E-Field Waves: ON" : "E-Field Waves: OFF";
    }
    drawOpticalBenchFrame();
}

function toggleAutoSweep(forceState) {
    vrBenchCam.autoSweep = typeof forceState === "boolean" ? forceState : !vrBenchCam.autoSweep;
    const btn = document.getElementById("toggleSweepBtn");
    if (btn) {
        btn.classList.toggle("sweeping", vrBenchCam.autoSweep);
        btn.textContent = vrBenchCam.autoSweep ? "Pause Sweep" : "Auto-Sweep \u03b8i";
    }
}

function zoomBench(delta) {
    vrBenchCam.zoom = Math.max(0.65, Math.min(2.2, vrBenchCam.zoom + delta));
    drawOpticalBenchFrame();
}

function drawOpticalBench(state, optics, isAtBrewster) {
    latestBenchContext = { state, optics, isAtBrewster };
    drawOpticalBenchFrame();
}

function drawOpticalBenchFrame() {
    const canvas = document.getElementById("opticalBench");
    if (!canvas || !latestBenchContext.state || !latestBenchContext.optics) return;

    const { state, optics, isAtBrewster } = latestBenchContext;
    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // VR Dark Optical Lab Backdrop
    const bgGrad = ctx.createRadialGradient(width * 0.5, height * 0.45, 40, width * 0.5, height * 0.5, width * 0.72);
    bgGrad.addColorStop(0, "#10283f");
    bgGrad.addColorStop(0.55, "#0a1929");
    bgGrad.addColorStop(1, "#050d16");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const cosY = Math.cos(vrBenchCam.yaw);
    const sinY = Math.sin(vrBenchCam.yaw);
    const cosP = Math.cos(vrBenchCam.pitch);
    const sinP = Math.sin(vrBenchCam.pitch);
    const cx = width * 0.5;
    const cy = height * 0.54;
    const fov = 510 * vrBenchCam.zoom;
    const camDist = 4.6;

    function project3D(x, y, z) {
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y2 = y * cosP - z1 * sinP;
        const z2 = y * sinP + z1 * cosP;
        const denom = Math.max(0.45, camDist + z2);
        const scale = fov / denom;
        return {
            sx: cx + x1 * scale,
            sy: cy - y2 * scale,
            depth: z2,
            scale: scale
        };
    }

    function fillPoly3D(pts3D, fillStyle, strokeStyle, lineWidth = 1) {
        const p2 = pts3D.map(p => project3D(p[0], p[1], p[2]));
        ctx.beginPath();
        p2.forEach((p, idx) => {
            if (idx === 0) ctx.moveTo(p.sx, p.sy);
            else ctx.lineTo(p.sx, p.sy);
        });
        ctx.closePath();
        if (fillStyle) {
            ctx.fillStyle = fillStyle;
            ctx.fill();
        }
        if (strokeStyle) {
            ctx.strokeStyle = strokeStyle;
            ctx.lineWidth = lineWidth;
            ctx.stroke();
        }
    }

    function line3D(a, b, color, lineW = 1.5, dashed = false) {
        const pa = project3D(a[0], a[1], a[2]);
        const pb = project3D(b[0], b[1], b[2]);
        ctx.save();
        if (dashed) ctx.setLineDash([5, 5]);
        ctx.strokeStyle = color;
        ctx.lineWidth = lineW;
        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.stroke();
        ctx.restore();
    }

    // 1. 3D OPTICAL BREADBOARD TABLE (Y = -0.82)
    const tableY = -0.82;
    const tx = 2.45;
    const tz = 2.15;
    const tableThickness = 0.14;

    const tableFaces = [
        { pts: [[-tx, tableY, -tz], [tx, tableY, -tz], [tx, tableY, tz], [-tx, tableY, tz]], fill: "#132638", stroke: "#2b5270" },
        { pts: [[-tx, tableY - tableThickness, tz], [tx, tableY - tableThickness, tz], [tx, tableY, tz], [-tx, tableY, tz]], fill: "#0c1a28", stroke: "#254661" },
        { pts: [[tx, tableY - tableThickness, -tz], [tx, tableY - tableThickness, tz], [tx, tableY, tz], [tx, tableY, -tz]], fill: "#0f2030", stroke: "#254661" },
        { pts: [[-tx, tableY - tableThickness, -tz], [-tx, tableY - tableThickness, tz], [-tx, tableY, tz], [-tx, tableY, -tz]], fill: "#0f2030", stroke: "#254661" },
        { pts: [[-tx, tableY - tableThickness, -tz], [tx, tableY - tableThickness, -tz], [tx, tableY, -tz], [-tx, tableY, -tz]], fill: "#0b1724", stroke: "#254661" }
    ];
    tableFaces.forEach(f => {
        const avgD = f.pts.reduce((acc, p) => acc + project3D(p[0], p[1], p[2]).depth, 0) / 4;
        f.depth = avgD;
    });
    tableFaces.sort((a, b) => b.depth - a.depth).forEach(f => fillPoly3D(f.pts, f.fill, f.stroke, 1.2));

    // Breadboard grid lines & M6 mounting holes
    for (let gx = -2.0; gx <= 2.01; gx += 0.5) {
        line3D([gx, tableY + 0.002, -tz], [gx, tableY + 0.002, tz], "rgba(110, 185, 230, 0.12)", 1);
    }
    for (let gz = -1.75; gz <= 1.76; gz += 0.5) {
        line3D([-tx, tableY + 0.002, gz], [tx, tableY + 0.002, gz], "rgba(110, 185, 230, 0.12)", 1);
    }
    for (let hx = -2.0; hx <= 2.01; hx += 0.5) {
        for (let hz = -1.5; hz <= 1.51; hz += 0.5) {
            const hp = project3D(hx, tableY + 0.003, hz);
            ctx.beginPath();
            ctx.arc(hp.sx, hp.sy, Math.max(1.2, 0.018 * hp.scale), 0, Math.PI * 2);
            ctx.fillStyle = "rgba(145, 205, 240, 0.28)";
            ctx.fill();
        }
    }

    // 2. CENTRAL ROTARY GONIOMETER RING (on beam plane Y = -0.42 & table projection)
    const gonioY = -0.44;
    const gonioR = 1.48;
    ctx.save();
    ctx.beginPath();
    for (let d = 0; d <= 360; d += 6) {
        const r = (d * Math.PI) / 180;
        const p = project3D(gonioR * Math.cos(r), gonioY, gonioR * Math.sin(r));
        if (d === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
    }
    ctx.fillStyle = "rgba(22, 62, 92, 0.42)";
    ctx.fill();
    ctx.strokeStyle = "rgba(95, 195, 235, 0.55)";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    for (let d = 0; d < 360; d += 15) {
        const r = (d * Math.PI) / 180;
        const innerR = d % 45 === 0 ? gonioR - 0.14 : gonioR - 0.08;
        line3D(
            [innerR * Math.cos(r), gonioY + 0.002, innerR * Math.sin(r)],
            [gonioR * Math.cos(r), gonioY + 0.002, gonioR * Math.sin(r)],
            d % 45 === 0 ? "rgba(170, 226, 255, 0.72)" : "rgba(140, 200, 235, 0.35)",
            d % 45 === 0 ? 1.6 : 1
        );
    }
    ctx.restore();

    // Support column from breadboard to goniometer
    line3D([0, tableY, 0], [0, gonioY, 0], "#5b86a3", 10);

    // Normal Axis (X-axis at Y = 0)
    line3D([-1.85, 0, 0], [1.65, 0, 0], "rgba(215, 238, 255, 0.58)", 1.5, true);
    const normLbl = project3D(-1.82, 0.11, 0);
    ctx.fillStyle = "rgba(210, 235, 255, 0.8)";
    ctx.font = "600 11.5px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Normal (0\u00b0)", normLbl.sx, normLbl.sy);

    // Optical Coordinates for Incident, Reflected, Refracted Rays (at Y = 0)
    const waveCfg = WAVELENGTH_CONFIG[state.wavelength] || WAVELENGTH_CONFIG["632.8"];
    const thetaIRad = (optics.thetaIDeg * Math.PI) / 180;
    const thetaTRad = (optics.thetaTDeg * Math.PI) / 180;

    // Incident from (-cos, 0, -sin) -> (0,0,0)
    const incVec = [-Math.cos(thetaIRad), 0, -Math.sin(thetaIRad)];
    // Reflected to (-cos, 0, +sin)
    const refVec = [-Math.cos(thetaIRad), 0, Math.sin(thetaIRad)];
    // Refracted into dielectric (+cosT, 0, +sinT)
    const trnVec = [Math.cos(thetaTRad), 0, Math.sin(thetaTRad)];

    const rLaser = 1.62;
    const rDet = 1.65;
    const rTrans = 1.42;

    const laserPos = [incVec[0] * rLaser, 0, incVec[2] * rLaser];
    const detPos = [refVec[0] * rDet, 0, refVec[2] * rDet];
    const trnEnd = [trnVec[0] * rTrans, 0, trnVec[2] * rTrans];

    // Goniometer rail arms on stage
    line3D([0, gonioY, 0], [laserPos[0], gonioY, laserPos[2]], "rgba(255, 110, 125, 0.45)", 3);
    line3D([0, gonioY, 0], [detPos[0], gonioY, detPos[2]], "rgba(255, 180, 65, 0.45)", 3);

    // 3D Dielectric Block Geometry: X in [0, 1.38], Y in [-0.44, 0.44], Z in [-1.05, 1.05]
    const bx0 = 0.0, bx1 = 1.38;
    const by0 = -0.44, by1 = 0.44;
    const bz0 = -1.05, bz1 = 1.05;
    const glassHue = Math.min(0.45, 0.16 + (state.n2 - 1.2) * 0.2);

    const glassFaces = [
        { name: "front", pts: [[bx0, by0, bz0], [bx0, by1, bz0], [bx0, by1, bz1], [bx0, by0, bz1]], alpha: glassHue + 0.14 },
        { name: "back",  pts: [[bx1, by0, bz0], [bx1, by1, bz0], [bx1, by1, bz1], [bx1, by0, bz1]], alpha: glassHue + 0.06 },
        { name: "left",  pts: [[bx0, by0, bz0], [bx1, by0, bz0], [bx1, by1, bz0], [bx0, by1, bz0]], alpha: glassHue + 0.09 },
        { name: "right", pts: [[bx0, by0, bz1], [bx1, by0, bz1], [bx1, by1, bz1], [bx0, by1, bz1]], alpha: glassHue + 0.09 },
        { name: "bot",   pts: [[bx0, by0, bz0], [bx1, by0, bz0], [bx1, by0, bz1], [bx0, by0, bz1]], alpha: glassHue + 0.08 },
        { name: "top",   pts: [[bx0, by1, bz0], [bx1, by1, bz0], [bx1, by1, bz1], [bx0, by1, bz1]], alpha: glassHue + 0.12 }
    ];
    glassFaces.forEach(f => {
        f.depth = f.pts.reduce((acc, p) => acc + project3D(p[0], p[1], p[2]).depth, 0) / 4;
    });
    glassFaces.sort((a, b) => b.depth - a.depth);

    // Draw back 3 faces of translucent dielectric first
    glassFaces.slice(0, 3).forEach(f => {
        fillPoly3D(f.pts, "rgba(56, 178, 228, " + f.alpha.toFixed(2) + ")", "rgba(135, 220, 255, 0.45)", 1.3);
    });

    // Helper: Draw 3D Laser Beam + Animated 3D E-Field Waves (p in X-Z plane, s in Y axis)
    function drawBeam3D(start, end, alpha, coreW, pAmp, sAmp, waveFreq, phaseSpeed) {
        const ps = project3D(start[0], start[1], start[2]);
        const pe = project3D(end[0], end[1], end[2]);

        if (alpha <= 0.02) {
            ctx.save();
            ctx.setLineDash([5, 6]);
            ctx.strokeStyle = "rgba(255, 195, 90, 0.35)";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(ps.sx, ps.sy);
            ctx.lineTo(pe.sx, pe.sy);
            ctx.stroke();
            ctx.restore();
            return;
        }

        // Outer volumetric glow + inner bright core
        ctx.save();
        ctx.globalAlpha = Math.min(1, alpha);
        ctx.shadowColor = waveCfg.glow;
        ctx.shadowBlur = 16 * alpha;
        ctx.strokeStyle = waveCfg.color;
        ctx.lineWidth = coreW + 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ps.sx, ps.sy);
        ctx.lineTo(pe.sx, pe.sy);
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(1.1, coreW * 0.42);
        ctx.globalAlpha = Math.min(0.95, alpha * 0.85);
        ctx.beginPath();
        ctx.moveTo(ps.sx, ps.sy);
        ctx.lineTo(pe.sx, pe.sy);
        ctx.stroke();
        ctx.restore();

        const dx = end[0] - start[0];
        const dy = end[1] - start[1];
        const dz = end[2] - start[2];
        const len = Math.hypot(dx, dy, dz);
        if (len < 0.05) return;

        const ux = dx / len;
        const uz = dz / len;
        // In-plane transverse vector (p-polarization, in X-Z plane perpendicular to beam)
        const px = -uz;
        const pz = ux;

        // Animated photon pulse beads
        const pulseCount = 3;
        for (let k = 0; k < pulseCount; k++) {
            const t = ((vrBenchCam.wavePhase * 0.28 * phaseSpeed + k / pulseCount) % 1 + 1) % 1;
            const bp = project3D(start[0] + dx * t, start[1] + dy * t, start[2] + dz * t);
            ctx.save();
            ctx.globalAlpha = Math.min(1, alpha);
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(bp.sx, bp.sy, Math.max(2, 0.028 * bp.scale), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Animated 3D E-field sinusoidal waves
        if (!vrBenchCam.showWaves) return;

        const steps = 42;
        if (pAmp > 0.006) {
            ctx.save();
            ctx.globalAlpha = Math.min(0.95, alpha);
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.7;
            ctx.beginPath();
            for (let i = 0; i <= steps; i++) {
                const frac = i / steps;
                const env = Math.sin(Math.PI * Math.min(1, Math.max(0, frac)));
                const amp = pAmp * (0.35 + 0.65 * env) * Math.sin(frac * len * waveFreq - vrBenchCam.wavePhase * phaseSpeed);
                const wx = start[0] + dx * frac + px * amp;
                const wy = start[1] + dy * frac;
                const wz = start[2] + dz * frac + pz * amp;
                const pt = project3D(wx, wy, wz);
                if (i === 0) ctx.moveTo(pt.sx, pt.sy);
                else ctx.lineTo(pt.sx, pt.sy);
            }
            ctx.stroke();

            // Transverse E-field tick vectors every few steps
            for (let i = 4; i < steps; i += 6) {
                const frac = i / steps;
                const amp = pAmp * Math.sin(frac * len * waveFreq - vrBenchCam.wavePhase * phaseSpeed);
                const base = project3D(start[0] + dx * frac, start[1] + dy * frac, start[2] + dz * frac);
                const tip = project3D(start[0] + dx * frac + px * amp, start[1] + dy * frac, start[2] + dz * frac + pz * amp);
                ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(base.sx, base.sy);
                ctx.lineTo(tip.sx, tip.sy);
                ctx.stroke();
            }
            ctx.restore();
        }

        if (sAmp > 0.006) {
            ctx.save();
            ctx.globalAlpha = Math.min(0.95, alpha);
            ctx.strokeStyle = "#ffe082";
            ctx.lineWidth = 1.7;
            ctx.beginPath();
            for (let i = 0; i <= steps; i++) {
                const frac = i / steps;
                const env = Math.sin(Math.PI * Math.min(1, Math.max(0, frac)));
                const amp = sAmp * (0.35 + 0.65 * env) * Math.sin(frac * len * waveFreq - vrBenchCam.wavePhase * phaseSpeed + 1.2);
                const wx = start[0] + dx * frac;
                const wy = start[1] + dy * frac + amp;
                const wz = start[2] + dz * frac;
                const pt = project3D(wx, wy, wz);
                if (i === 0) ctx.moveTo(pt.sx, pt.sy);
                else ctx.lineTo(pt.sx, pt.sy);
            }
            ctx.stroke();

            for (let i = 4; i < steps; i += 6) {
                const frac = i / steps;
                const amp = sAmp * Math.sin(frac * len * waveFreq - vrBenchCam.wavePhase * phaseSpeed + 1.2);
                const base = project3D(start[0] + dx * frac, start[1] + dy * frac, start[2] + dz * frac);
                const tip = project3D(start[0] + dx * frac, start[1] + dy * frac + amp, start[2] + dz * frac);
                ctx.strokeStyle = "rgba(255, 224, 130, 0.55)";
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(base.sx, base.sy);
                ctx.lineTo(tip.sx, tip.sy);
                ctx.stroke();
            }
            ctx.restore();
        }
    }

    // Polarization amplitude weights
    let incPWeight = 0;
    let incSWeight = 0;
    if (state.polMode === "p") {
        incPWeight = 1;
    } else if (state.polMode === "s") {
        incSWeight = 1;
    } else if (state.polMode === "unpolarized") {
        incPWeight = 0.78;
        incSWeight = 0.78;
    } else {
        const phiR = (state.phi * Math.PI) / 180;
        incPWeight = Math.cos(phiR);
        incSWeight = Math.sin(phiR);
    }

    const maxWaveAmp = 0.135;
    const baseFreq = 11.5;

    // 3. Draw Refracted Beam INSIDE dielectric (compressed wavelength = baseFreq * n2, slower speed = 1 / n2)
    const transAlpha = Math.max(0.4, 1 - optics.rEff);
    const transP = incPWeight * Math.sqrt(Math.max(0, 1 - optics.rp)) * maxWaveAmp;
    const transS = incSWeight * Math.sqrt(Math.max(0, 1 - optics.rs)) * maxWaveAmp;
    drawBeam3D([0, 0, 0], trnEnd, transAlpha, 3.6, transP, transS, baseFreq * state.n2, 1 / state.n2);

    // Oscillating Electric Dipole inside dielectric (shows why dipole radiates 0 along reflected ray at Brewster angle)
    if (vrBenchCam.showWaves && incPWeight > 0.08) {
        const dipCenter = [trnVec[0] * 0.24, 0, trnVec[2] * 0.24];
        // Dipole axis in X-Z plane perpendicular to refracted ray
        const dipDir = [-trnVec[2], 0, trnVec[0]];
        const dipOsc = 0.14 * Math.sin(vrBenchCam.wavePhase * 1.1);
        const da = [dipCenter[0] - dipDir[0] * dipOsc, 0, dipCenter[2] - dipDir[2] * dipOsc];
        const db = [dipCenter[0] + dipDir[0] * dipOsc, 0, dipCenter[2] + dipDir[2] * dipOsc];
        line3D(da, db, isAtBrewster ? "#4ade80" : "#70e4ff", 2.8);
        const dcProj = project3D(dipCenter[0], 0.14, dipCenter[2]);
        if (vrBenchCam.zoom > 1.25 || isAtBrewster) {
            ctx.fillStyle = isAtBrewster ? "#4ade80" : "#9be7ff";
            ctx.font = "bold 11px 'Segoe UI', Arial, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(isAtBrewster ? "Dipole Axis \u2225 Reflected Ray (Zero Radiation!)" : "p-Dipole Oscillation", dcProj.sx, dcProj.sy);
        }
    }

    // Draw front 3 faces of translucent dielectric block over the refracted ray
    glassFaces.slice(3).forEach(f => {
        fillPoly3D(f.pts, "rgba(72, 192, 240, " + (f.alpha * 0.65).toFixed(2) + ")", "rgba(165, 232, 255, 0.68)", 1.5);
    });

    // Medium labels in 3D space
    const airLabelP = project3D(-1.35, -0.34, -1.25);
    ctx.fillStyle = "#8bc8ea";
    ctx.font = "bold 12px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Air (n1 = 1.000)", airLabelP.sx, airLabelP.sy);

    const medLabelP = project3D(0.72, 0.56, 0);
    ctx.fillStyle = "#a5e8ff";
    ctx.fillText(getMaterialLabel(state.n2) + " (n2 = " + state.n2.toFixed(3) + ")", medLabelP.sx, medLabelP.sy);

    // 4. Draw 3D Angle Arcs & 90-degree Brewster Orthogonality Frame
    function draw3DArc(startAng, endAng, radius, color, labelText) {
        const segs = 18;
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
            const a = startAng + ((endAng - startAng) * i) / segs;
            const pt = project3D(radius * Math.cos(a), 0, radius * Math.sin(a));
            if (i === 0) ctx.moveTo(pt.sx, pt.sy);
            else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();

        const midA = (startAng + endAng) / 2;
        const lp = project3D((radius + 0.17) * Math.cos(midA), 0.04, (radius + 0.17) * Math.sin(midA));
        ctx.fillStyle = color;
        ctx.font = "bold 11.5px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(labelText, lp.sx, lp.sy);
        ctx.restore();
    }

    if (optics.thetaIDeg > 1.5) {
        draw3DArc(Math.PI, Math.PI + thetaIRad, 0.52, "#ff9aa5", "\u03b8i=" + optics.thetaIDeg.toFixed(1) + "\u00b0");
        draw3DArc(Math.PI - thetaIRad, Math.PI, 0.68, "#ffc971", "\u03b8r=" + optics.thetaIDeg.toFixed(1) + "\u00b0");
    }
    if (optics.thetaTDeg > 1.5) {
        draw3DArc(0, thetaTRad, 0.56, "#7ef7b1", "\u03b8t=" + optics.thetaTDeg.toFixed(1) + "\u00b0");
    }

    if (isAtBrewster) {
        const sq = 0.28;
        const p1 = [refVec[0] * sq, 0, refVec[2] * sq];
        const p3 = [trnVec[0] * sq, 0, trnVec[2] * sq];
        const p2 = [(refVec[0] + trnVec[0]) * sq, 0, (refVec[2] + trnVec[2]) * sq];
        line3D(p1, p2, "#4ade80", 2.6);
        line3D(p2, p3, "#4ade80", 2.6);
        const lp90 = project3D(p2[0] * 1.35, 0.09, p2[2] * 1.35);
        ctx.fillStyle = "#4ade80";
        ctx.font = "bold 13px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("90\u00b0", lp90.sx, lp90.sy);
    }

    // 5. Draw Incident & Reflected Beams in Air
    drawBeam3D(laserPos, [0, 0, 0], 1.0, 4.2, incPWeight * maxWaveAmp, incSWeight * maxWaveAmp, baseFreq, 1.0);

    const refVisAlpha = optics.rEff < 0.0015 ? 0 : Math.min(1, 0.22 + Math.sqrt(optics.rEff) * 0.85);
    const refP = incPWeight * Math.sqrt(optics.rp) * maxWaveAmp;
    const refS = incSWeight * Math.sqrt(optics.rs) * maxWaveAmp;
    drawBeam3D([0, 0, 0], detPos, refVisAlpha, 2.0 + Math.sqrt(optics.rEff) * 2.4, refP, refS, baseFreq, 1.0);

    if (optics.rEff < 0.0015) {
        const midRef = project3D(detPos[0] * 0.54, 0.14, detPos[2] * 0.54);
        ctx.fillStyle = "#4ade80";
        ctx.font = "bold 12px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("BREWSTER EXTINCTION (Rp = 0%)", midRef.sx, midRef.sy);
    }

    // 6. Helper to render 3D Oriented Hardware Modules (Laser Cannon & Photodetector)
    function drawOrientedBox3D(centerPos, dirToTarget, halfL, halfW, halfH, bodyColor, accentColor, labelText) {
        const fLen = Math.hypot(dirToTarget[0], dirToTarget[2]) || 1;
        const fx = dirToTarget[0] / fLen;
        const fz = dirToTarget[2] / fLen;
        const rx = -fz;
        const rz = fx;

        // Vertical optical post down to goniometer arm
        line3D([centerPos[0], centerPos[1] - halfH, centerPos[2]], [centerPos[0], gonioY, centerPos[2]], "#6b93b0", 5.5);

        const localVerts = [
            [-halfL, -halfH, -halfW],
            [ halfL, -halfH, -halfW],
            [ halfL,  halfH, -halfW],
            [-halfL,  halfH, -halfW],
            [-halfL, -halfH,  halfW],
            [ halfL, -halfH,  halfW],
            [ halfL,  halfH,  halfW],
            [-halfL,  halfH,  halfW]
        ];
        const worldVerts = localVerts.map(v => [
            centerPos[0] + fx * v[0] + rx * v[2],
            centerPos[1] + v[1],
            centerPos[2] + fz * v[0] + rz * v[2]
        ]);

        const boxFaces = [
            { idx: [0, 1, 2, 3], shade: 0.9 },
            { idx: [4, 5, 6, 7], shade: 0.95 },
            { idx: [0, 1, 5, 4], shade: 0.72 },
            { idx: [3, 2, 6, 7], shade: 1.08 },
            { idx: [0, 3, 7, 4], shade: 0.8 },
            { idx: [1, 2, 6, 5], shade: 1.0, isFront: true }
        ];
        boxFaces.forEach(f => {
            f.pts = f.idx.map(i => worldVerts[i]);
            f.depth = f.pts.reduce((acc, p) => acc + project3D(p[0], p[1], p[2]).depth, 0) / 4;
        });
        boxFaces.sort((a, b) => b.depth - a.depth);
        boxFaces.forEach(f => {
            fillPoly3D(f.pts, f.isFront ? accentColor : bodyColor, "#7ac2ea", 1.3);
        });

        const lblP = project3D(centerPos[0], centerPos[1] + halfH + 0.14, centerPos[2]);
        ctx.fillStyle = "#e6f4ff";
        ctx.font = "bold 11.5px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(labelText, lblP.sx, lblP.sy);
    }

    // Laser Emitter Cannon + Rotating Linear Polarizer Ring in front of nozzle
    const laserCenter = [incVec[0] * (rLaser + 0.16), 0, incVec[2] * (rLaser + 0.16)];
    drawOrientedBox3D(laserCenter, [-incVec[0], 0, -incVec[2]], 0.22, 0.12, 0.11, "#1e374d", waveCfg.color, "LASER");

    const polCenter = [incVec[0] * (rLaser - 0.18), 0, incVec[2] * (rLaser - 0.18)];
    const polRad = 0.14;
    const polPerp = [-incVec[2], 0, incVec[0]];
    ctx.save();
    ctx.beginPath();
    for (let a = 0; a <= 360; a += 18) {
        const rad = (a * Math.PI) / 180;
        const px = polCenter[0] + polPerp[0] * Math.cos(rad) * polRad;
        const py = polCenter[1] + Math.sin(rad) * polRad;
        const pz = polCenter[2] + polPerp[2] * Math.cos(rad) * polRad;
        const pt = project3D(px, py, pz);
        if (a === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
    }
    ctx.strokeStyle = "#7dd3fc";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Polarizer axis line showing polarization state
    const polTheta = state.polMode === "p" ? 0 : state.polMode === "s" ? Math.PI / 2 : state.polMode === "custom" ? (state.phi * Math.PI) / 180 : Math.PI / 4;
    const axisX = Math.cos(polTheta) * polRad * 0.85;
    const axisY = Math.sin(polTheta) * polRad * 0.85;
    line3D(
        [polCenter[0] - polPerp[0] * axisX, -axisY, polCenter[2] - polPerp[2] * axisX],
        [polCenter[0] + polPerp[0] * axisX,  axisY, polCenter[2] + polPerp[2] * axisX],
        state.polMode === "unpolarized" ? "rgba(255,255,255,0.45)" : "#ffe082",
        1.8
    );
    ctx.restore();

    // Photodetector Sensor Head
    const detCenter = [refVec[0] * (rDet + 0.12), 0, refVec[2] * (rDet + 0.12)];
    const detColor = optics.rEff < 0.0015 ? "#4ade80" : "#ffa502";
    drawOrientedBox3D(detCenter, [-refVec[0], 0, -refVec[2]], 0.14, 0.13, 0.12, "#193044", detColor, "DETECTOR");

    // Beam Hit Point Glow
    const hitP = project3D(0, 0, 0);
    ctx.beginPath();
    ctx.arc(hitP.sx, hitP.sy, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = waveCfg.glow;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(hitP.sx, hitP.sy, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    // 7. VR HEAD-UP DISPLAY (HUD) OVERLAY
    ctx.save();
    ctx.fillStyle = "rgba(8, 22, 36, 0.78)";
    ctx.strokeStyle = "rgba(95, 195, 235, 0.35)";
    ctx.lineWidth = 1;
    if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(14, 14, 245, 58, 8);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.roundRect(width - 228, 14, 214, 58, 8);
        ctx.fill();
        ctx.stroke();
    }

    ctx.fillStyle = "#8cd5f7";
    ctx.font = "bold 11.5px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("VR BENCH TELEMETRY", 24, 33);
    ctx.fillStyle = "#e4f2fc";
    ctx.font = "600 11.5px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(
        "\u03bb = " + state.wavelength + " nm  |  n2 = " + state.n2.toFixed(3) + "  |  Zoom: " + vrBenchCam.zoom.toFixed(2) + "x",
        24,
        52
    );

    ctx.fillStyle = optics.rEff < 0.0015 ? "#4ade80" : "#ffd27d";
    ctx.font = "bold 11.5px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("DETECTOR: Pr = " + optics.reflectedPower.toFixed(3) + " mW", width - 24, 33);

    // Mini power meter bar inside HUD
    const barW = 186;
    const barX = width - 214;
    const barY = 44;
    ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
    ctx.fillRect(barX, barY, barW, 10);
    const fillRatio = Math.min(1, optics.reflectedPower / Math.max(0.1, state.powerMw));
    ctx.fillStyle = optics.rEff < 0.0015 ? "#4ade80" : "#ffa502";
    ctx.fillRect(barX, barY, barW * fillRatio, 10);
    ctx.restore();
}

// 3D VR Orbit & Zoom Listeners on Optical Bench
(function attachVRBenchControls() {
    const canvas = document.getElementById("opticalBench");
    if (!canvas) return;

    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    canvas.addEventListener("pointerdown", function (e) {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        document.querySelectorAll(".vr-btn[data-preset]").forEach(b => b.classList.remove("active"));
        if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener("pointermove", function (e) {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        vrBenchCam.yaw += dx * 0.0085;
        vrBenchCam.pitch = Math.max(-0.15, Math.min(1.52, vrBenchCam.pitch + dy * 0.0075));
        drawOpticalBenchFrame();
    });

    function endOrbit() {
        dragging = false;
    }
    canvas.addEventListener("pointerup", endOrbit);
    canvas.addEventListener("pointercancel", endOrbit);

    canvas.addEventListener("wheel", function (e) {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.08 : -0.08;
        zoomBench(delta);
    }, { passive: false });
})();

// Smooth 60 FPS Animation Loop for 3D E-Field Waves & Auto-Sweep
(function startVRBenchAnimation() {
    let graphUpdateCounter = 0;

    function tick(timestamp) {
        const dt = vrBenchCam.lastFrameTime ? Math.min(0.05, (timestamp - vrBenchCam.lastFrameTime) / 1000) : 0.016;
        vrBenchCam.lastFrameTime = timestamp;

        const simSection = document.getElementById("simulation");
        const simActive = simSection && simSection.classList.contains("active");

        if (simActive) {
            if (vrBenchCam.showWaves) {
                vrBenchCam.wavePhase += dt * 5.2;
            }

            if (vrBenchCam.autoSweep) {
                let nextAng = Number(incidentAngle.value) + vrBenchCam.sweepDir * dt * 13.5;
                if (nextAng >= 85) {
                    nextAng = 85;
                    vrBenchCam.sweepDir = -1;
                } else if (nextAng <= 0) {
                    nextAng = 0;
                    vrBenchCam.sweepDir = 1;
                }
                incidentAngle.value = nextAng.toFixed(1);
                updateControlLabels();
                updateLiveReadouts();

                graphUpdateCounter++;
                if (graphUpdateCounter % 3 === 0) {
                    updatePerformanceGraphs();
                }
            } else if (vrBenchCam.showWaves) {
                drawOpticalBenchFrame();
            }
        }

        requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
})();

// ===================================
// RECORD & RESET SIMULATION
// ===================================

let observations = [];

function runSimulation() {
    const state = getCurrentState();
    const optics = computeOptics(
        state.thetaI,
        state.n2,
        state.polMode,
        state.phi,
        state.powerMw
    );

    observations.push({
        medium: getMaterialLabel(state.n2) + " (" + state.n2.toFixed(3) + ")",
        thetaI: optics.thetaIDeg,
        thetaT: optics.thetaTDeg,
        thetaB: optics.thetaBDeg,
        rpPct: optics.rp * 100,
        rsPct: optics.rs * 100,
        prMw: optics.reflectedPower,
        dop: optics.dop
    });

    updateObservationTable();
    document.getElementById("downloadMessage").textContent =
        "Recorded observation #" + observations.length +
        " at \u03b8i = " + optics.thetaIDeg.toFixed(1) + "\u00b0.";
}

function snapToBrewster() {
    const n2 = Number(refractiveIndex.value);
    const thetaB = (Math.atan(n2 / N_AIR) * 180) / Math.PI;
    incidentAngle.value = thetaB.toFixed(1);
    refreshAllViews();
}

function resetSimulation() {
    materialSelect.value = "1.515";
    refractiveIndex.value = 1.515;
    incidentAngle.value = 45;
    polarizationMode.value = "p";
    polarizerAngle.value = 45;
    laserWavelength.value = "632.8";
    laserPower.value = 10;

    document.getElementById("downloadMessage").textContent = "";
    refreshAllViews();
}

function updateObservationTable() {
    const tbody = document.getElementById("observationBody");
    tbody.innerHTML = "";

    observations.forEach((item, index) => {
        const row = document.createElement("tr");
        const cells = [
            index + 1,
            item.medium,
            item.thetaI.toFixed(1),
            item.thetaT.toFixed(2),
            item.thetaB.toFixed(2),
            item.rpPct.toFixed(2),
            item.rsPct.toFixed(2),
            item.prMw.toFixed(3),
            item.dop.toFixed(1)
        ];

        cells.forEach(val => {
            const td = document.createElement("td");
            td.textContent = val;
            row.appendChild(td);
        });

        tbody.appendChild(row);
    });
}

function downloadCSV() {
    if (observations.length === 0) {
        document.getElementById("downloadMessage").textContent =
            "Please click 'Run Simulation & Record' at least once before downloading CSV.";
        return;
    }

    let csv = "S.No.,Medium (n2),Angle of Incidence (deg),Angle of Refraction (deg),Brewster Angle (deg),Rp (%),Rs (%),Reflected Power (mW),Degree of Polarization (%)\n";

    observations.forEach((item, index) => {
        csv += [
            index + 1,
            '"' + item.medium + '"',
            item.thetaI.toFixed(1),
            item.thetaT.toFixed(2),
            item.thetaB.toFixed(2),
            item.rpPct.toFixed(2),
            item.rsPct.toFixed(2),
            item.prMw.toFixed(3),
            item.dop.toFixed(1)
        ].join(",") + "\n";
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Brewsters_Angle_Experimental_Results.csv";
    link.click();
    URL.revokeObjectURL(url);

    document.getElementById("downloadMessage").textContent =
        "Downloaded Brewsters_Angle_Experimental_Results.csv (" + observations.length + " rows).";
}

function clearObservations() {
    observations = [];
    updateObservationTable();
    document.getElementById("downloadMessage").textContent = "Observation table cleared.";
}

// ===================================
// GRAPH VIEW STATE (2D DEFAULT + 3D INTERACTIVE)
// ===================================

let graphMode = "2d";

const graph3DView = {
    reflectanceGraph: { yaw: -0.62, pitch: 0.44 },
    polarizationGraph: { yaw: -0.62, pitch: 0.44 }
};

const graphHoverIndex = {
    reflectanceGraph: -1,
    polarizationGraph: -1
};

const graphRendered2D = {};

function setGraphMode(mode) {
    graphMode = mode === "3d" ? "3d" : "2d";

    const mode2DBtn = document.getElementById("mode2DBtn");
    const mode3DBtn = document.getElementById("mode3DBtn");
    const reset3DBtn = document.getElementById("reset3DBtn");
    const refCanvas = document.getElementById("reflectanceGraph");
    const polCanvas = document.getElementById("polarizationGraph");
    const refHint = document.getElementById("reflectanceGraphHint");
    const polHint = document.getElementById("polarizationGraphHint");

    if (mode2DBtn) mode2DBtn.classList.toggle("active", graphMode === "2d");
    if (mode3DBtn) mode3DBtn.classList.toggle("active", graphMode === "3d");
    if (reset3DBtn) reset3DBtn.hidden = graphMode !== "3d";

    [refCanvas, polCanvas].forEach(c => {
        if (c) c.classList.toggle("is-3d", graphMode === "3d");
    });

    const hintText = graphMode === "3d"
        ? "Drag on the graph to rotate the 3D surface \u00b7 Orange curve highlights your active n2 setting."
        : "Hover over points to inspect exact values.";

    if (refHint) refHint.textContent = hintText;
    if (polHint) polHint.textContent = hintText;

    updatePerformanceGraphs();
}

function reset3DAngle() {
    graph3DView.reflectanceGraph = { yaw: -0.62, pitch: 0.44 };
    graph3DView.polarizationGraph = { yaw: -0.62, pitch: 0.44 };
    updatePerformanceGraphs();
}

function getHeatmapColor(ratio, shade = 1) {
    const t = Math.max(0, Math.min(1, ratio));
    const stops = [
        [24, 108, 168],
        [22, 168, 184],
        [48, 186, 120],
        [245, 178, 42],
        [237, 104, 42]
    ];

    const scaled = t * (stops.length - 1);
    const idx = Math.min(stops.length - 2, Math.floor(scaled));
    const frac = scaled - idx;
    const c1 = stops[idx];
    const c2 = stops[idx + 1];

    const r = Math.round((c1[0] + (c2[0] - c1[0]) * frac) * shade);
    const g = Math.round((c1[1] + (c2[1] - c1[1]) * frac) * shade);
    const b = Math.round((c1[2] + (c2[2] - c1[2]) * frac) * shade);

    return "rgb(" +
        Math.max(0, Math.min(255, r)) + "," +
        Math.max(0, Math.min(255, g)) + "," +
        Math.max(0, Math.min(255, b)) + ")";
}

// ===================================
// 2D MULTI-CURVE GRAPH RENDERER
// ===================================

function draw2DMultiGraph(config) {
    const canvas = document.getElementById(config.canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    const left = 76;
    const right = 30;
    const top = 54;
    const bottom = 70;
    const graphWidth = width - left - right;
    const graphHeight = height - top - bottom;
    const maxY = 100;

    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, "#ffffff");
    bg.addColorStop(1, "#f7fbff");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Subtitle badge
    ctx.fillStyle = "#4d677c";
    ctx.font = "600 12.5px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(config.subtitle, left, 24);

    // Legend top-right
    let lx = width - right;
    ctx.font = "600 12px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "right";
    for (let i = config.series.length - 1; i >= 0; i--) {
        const s = config.series[i];
        const tw = ctx.measureText(s.label).width;
        ctx.fillStyle = "#2d4a5e";
        ctx.fillText(s.label, lx, 24);
        ctx.fillStyle = s.color;
        ctx.fillRect(lx - tw - 16, 15, 10, 10);
        lx -= tw + 28;
    }

    // Horizontal grid lines (0% to 100%)
    for (let i = 0; i <= 5; i++) {
        const val = (maxY / 5) * i;
        const y = top + graphHeight - (val / maxY) * graphHeight;

        ctx.beginPath();
        ctx.strokeStyle = i === 0 ? "#8daec4" : "#e3edf5";
        ctx.lineWidth = i === 0 ? 1.5 : 1;
        ctx.moveTo(left, y);
        ctx.lineTo(width - right, y);
        ctx.stroke();

        ctx.fillStyle = "#526a7d";
        ctx.font = "12px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(val.toFixed(0) + "%", left - 10, y + 4);
    }

    // Axes
    ctx.beginPath();
    ctx.strokeStyle = "#5c7b93";
    ctx.lineWidth = 2;
    ctx.moveTo(left, top);
    ctx.lineTo(left, top + graphHeight);
    ctx.lineTo(width - right, top + graphHeight);
    ctx.stroke();

    const angles = config.angles;
    const toX = ang => left + (ang / 89) * graphWidth;
    const toY = val => top + graphHeight - (Math.max(0, Math.min(maxY, val)) / maxY) * graphHeight;

    // Vertical grid lines every 15 deg
    [0, 15, 30, 45, 60, 75, 89].forEach(ang => {
        const x = toX(ang);
        ctx.save();
        ctx.strokeStyle = "#eaf2f8";
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x, top + graphHeight);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = "#4d6475";
        ctx.font = "12px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(ang + "\u00b0", x, top + graphHeight + 22);
    });

    // Vertical Brewster marker line
    const xb = toX(config.thetaB);
    ctx.save();
    ctx.strokeStyle = "#178447";
    ctx.lineWidth = 1.8;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(xb, top);
    ctx.lineTo(xb, top + graphHeight);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#178447";
    ctx.font = "bold 12px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("\u03b8B = " + config.thetaB.toFixed(1) + "\u00b0", xb, top + 14);

    // Draw each series curve
    config.series.forEach(s => {
        if (s.fill) {
            const areaGrad = ctx.createLinearGradient(0, top, 0, top + graphHeight);
            areaGrad.addColorStop(0, "rgba(22, 139, 184, 0.22)");
            areaGrad.addColorStop(1, "rgba(22, 139, 184, 0.02)");
            ctx.beginPath();
            ctx.moveTo(toX(angles[0]), top + graphHeight);
            angles.forEach((a, i) => ctx.lineTo(toX(a), toY(s.values[i])));
            ctx.lineTo(toX(angles[angles.length - 1]), top + graphHeight);
            ctx.closePath();
            ctx.fillStyle = areaGrad;
            ctx.fill();
        }

        ctx.save();
        ctx.beginPath();
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.width || 3;
        if (s.dashed) ctx.setLineDash([6, 4]);
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        angles.forEach((a, i) => {
            const px = toX(a);
            const py = toY(s.values[i]);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        });
        ctx.stroke();
        ctx.restore();
    });

    // Store hover points for inspection (sample every 5 deg)
    const sampleCoords = [];
    for (let i = 0; i < angles.length; i += 5) {
        const ang = angles[i];
        sampleCoords.push({
            x: toX(ang),
            y: toY(config.series[0].values[i]),
            angle: ang,
            idx: i
        });
    }
    graphRendered2D[config.canvasId] = { coords: sampleCoords, series: config.series };

    // Focus point: hovered sample OR current live thetaI
    const hoverIdx = graphHoverIndex[config.canvasId];
    let focusAngle = config.activeAngle;
    let focusValues = config.series.map(s => s.activeVal);

    if (hoverIdx >= 0 && hoverIdx < sampleCoords.length) {
        const sc = sampleCoords[hoverIdx];
        focusAngle = sc.angle;
        focusValues = config.series.map(s => s.values[sc.idx]);
    }

    const fx = toX(focusAngle);
    ctx.save();
    ctx.strokeStyle = "rgba(237, 118, 42, 0.55)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(fx, top);
    ctx.lineTo(fx, top + graphHeight);
    ctx.stroke();
    ctx.restore();

    config.series.forEach((s, sIdx) => {
        const fy = toY(focusValues[sIdx]);
        ctx.beginPath();
        ctx.arc(fx, fy, 6, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();
    });

    // Tooltip box
    const tipParts = config.series.map((s, idx) => s.short + ": " + focusValues[idx].toFixed(1) + "%");
    const tipText = "\u03b8i = " + focusAngle.toFixed(1) + "\u00b0  |  " + tipParts.join("  |  ");
    ctx.font = "bold 12px 'Segoe UI', Arial, sans-serif";
    const tw = ctx.measureText(tipText).width;
    const boxW = tw + 20;
    const boxH = 26;
    const boxX = Math.max(left, Math.min(width - right - boxW, fx - boxW / 2));
    const boxY = top + 24;

    ctx.fillStyle = "rgba(23, 56, 82, 0.92)";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(boxX, boxY, boxW, boxH, 6);
    else ctx.rect(boxX, boxY, boxW, boxH);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(tipText, boxX + boxW / 2, boxY + 17);

    // Axis titles
    ctx.fillStyle = "#204660";
    ctx.font = "bold 13.5px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Angle of Incidence \u03b8i (degrees)", left + graphWidth / 2, height - 14);

    ctx.save();
    ctx.translate(20, top + graphHeight / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(config.yTitle, 0, 0);
    ctx.restore();
}

// ===================================
// 3D INTERACTIVE SURFACE GRAPH
// ===================================

function draw3DSurfaceGraph(config) {
    const canvas = document.getElementById(config.canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;
    const view = graph3DView[config.canvasId] || { yaw: -0.62, pitch: 0.44 };

    ctx.clearRect(0, 0, width, height);

    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, "#f7fbff");
    bg.addColorStop(1, "#e7f1fa");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const xVals = config.xValues;
    const zVals = config.zValues;
    const rows = zVals.length;
    const cols = xVals.length;
    const maxVal = 100;

    const grid = [];
    for (let r = 0; r < rows; r++) {
        const rowArr = [];
        for (let c = 0; c < cols; c++) {
            rowArr.push(config.getValue(xVals[c], zVals[r]));
        }
        grid.push(rowArr);
    }

    const yaw = view.yaw;
    const pitch = view.pitch;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosX = Math.cos(pitch);
    const sinX = Math.sin(pitch);
    const cx = width * 0.51;
    const cy = height * 0.54;
    const fov = Math.min(width, height) * 1.15;
    const camDist = 4.45;

    function project(nx, ny, nz) {
        const x1 = nx * cosY - nz * sinY;
        const z1 = nx * sinY + nz * cosY;
        const y2 = ny * cosX - z1 * sinX;
        const z2 = ny * sinX + z1 * cosX;
        const scale = fov / (camDist + z2);
        return { sx: cx + x1 * scale, sy: cy - y2 * scale, depth: z2 };
    }

    const yFloor = -0.82;
    const yCeil = 0.88;
    const toNX = idx => -1 + (2 * idx) / Math.max(1, cols - 1);
    const toNZ = idx => -1 + (2 * idx) / Math.max(1, rows - 1);
    const toNY = v => yFloor + ((yCeil - yFloor) * v) / maxVal;

    const corners = [
        { nx: -1, nz: -1 },
        { nx: 1, nz: -1 },
        { nx: 1, nz: 1 },
        { nx: -1, nz: 1 }
    ].map(c => ({ ...c, p: project(c.nx, yFloor, c.nz) }));

    let backCorner = corners[0];
    let leftCorner = corners[0];
    corners.forEach(c => {
        if (c.p.depth > backCorner.p.depth) backCorner = c;
        if (c.p.sx < leftCorner.p.sx) leftCorner = c;
    });

    const backX = backCorner.nx;
    const backZ = backCorner.nz;
    const frontX = -backX;
    const frontZ = -backZ;

    function fillWall(nx1, nz1, nx2, nz2) {
        const b1 = project(nx1, yFloor, nz1);
        const b2 = project(nx2, yFloor, nz2);
        const t2 = project(nx2, yCeil, nz2);
        const t1 = project(nx1, yCeil, nz1);
        ctx.beginPath();
        ctx.moveTo(b1.sx, b1.sy);
        ctx.lineTo(b2.sx, b2.sy);
        ctx.lineTo(t2.sx, t2.sy);
        ctx.lineTo(t1.sx, t1.sy);
        ctx.closePath();
        ctx.fillStyle = "rgba(255, 255, 255, 0.52)";
        ctx.fill();
        ctx.strokeStyle = "#cadbe8";
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    fillWall(backX, backZ, frontX, backZ);
    fillWall(backX, backZ, backX, frontZ);

    const fl00 = project(-1, yFloor, -1);
    const fl10 = project(1, yFloor, -1);
    const fl11 = project(1, yFloor, 1);
    const fl01 = project(-1, yFloor, 1);
    ctx.beginPath();
    ctx.moveTo(fl00.sx, fl00.sy);
    ctx.lineTo(fl10.sx, fl10.sy);
    ctx.lineTo(fl11.sx, fl11.sy);
    ctx.lineTo(fl01.sx, fl01.sy);
    ctx.closePath();
    ctx.fillStyle = "rgba(235, 244, 252, 0.72)";
    ctx.fill();

    for (let tick = 0; tick <= 4; tick++) {
        const gVal = (maxVal * tick) / 4;
        const ny = toNY(gVal);
        const cPt = project(backX, ny, backZ);
        const xPt = project(frontX, ny, backZ);
        const zPt = project(backX, ny, frontZ);

        ctx.beginPath();
        ctx.strokeStyle = tick === 0 ? "#8aa7be" : "#cddde9";
        ctx.lineWidth = tick === 0 ? 1.5 : 1;
        ctx.moveTo(xPt.sx, xPt.sy);
        ctx.lineTo(cPt.sx, cPt.sy);
        ctx.lineTo(zPt.sx, zPt.sy);
        ctx.stroke();
    }

    const projectedPts = [];
    for (let r = 0; r < rows; r++) {
        const rowProj = [];
        for (let c = 0; c < cols; c++) {
            rowProj.push(project(toNX(c), toNY(grid[r][c]), toNZ(r)));
        }
        projectedPts.push(rowProj);
    }

    const quads = [];
    for (let r = 0; r < rows - 1; r++) {
        for (let c = 0; c < cols - 1; c++) {
            const p00 = projectedPts[r][c];
            const p10 = projectedPts[r][c + 1];
            const p11 = projectedPts[r + 1][c + 1];
            const p01 = projectedPts[r + 1][c];

            const avgVal = (grid[r][c] + grid[r][c + 1] + grid[r + 1][c + 1] + grid[r + 1][c]) / 4;
            const avgDepth = (p00.depth + p10.depth + p11.depth + p01.depth) / 4;
            const slopeX = (grid[r][c + 1] - grid[r][c]) / maxVal;
            const slopeZ = (grid[r + 1][c] - grid[r][c]) / maxVal;
            const shade = Math.max(0.78, Math.min(1.12, 0.96 + slopeX * 0.35 - slopeZ * 0.25));

            quads.push({ pts: [p00, p10, p11, p01], depth: avgDepth, ratio: avgVal / maxVal, shade });
        }
    }

    quads.sort((a, b) => b.depth - a.depth);
    quads.forEach(q => {
        ctx.beginPath();
        ctx.moveTo(q.pts[0].sx, q.pts[0].sy);
        ctx.lineTo(q.pts[1].sx, q.pts[1].sy);
        ctx.lineTo(q.pts[2].sx, q.pts[2].sy);
        ctx.lineTo(q.pts[3].sx, q.pts[3].sy);
        ctx.closePath();

        ctx.fillStyle = getHeatmapColor(q.ratio, q.shade);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.44)";
        ctx.lineWidth = 0.85;
        ctx.stroke();
    });

    // Active slice curve for current n2
    const zMin = zVals[0];
    const zMax = zVals[zVals.length - 1];
    const nzActive = -1 + (2 * (config.activeZ - zMin)) / Math.max(0.01, zMax - zMin);

    const activeCurvePts = xVals.map((xv, idx) => {
        const v = config.getValue(xv, config.activeZ);
        return project(toNX(idx), toNY(v) + 0.025, nzActive);
    });

    ctx.save();
    ctx.beginPath();
    activeCurvePts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
    });
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = "#ff5b00";
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.restore();

    // Active operating marker
    const xMin = xVals[0];
    const xMax = xVals[xVals.length - 1];
    const nxActive = -1 + (2 * (config.activeX - xMin)) / Math.max(1, xMax - xMin);
    const activeVal = config.getValue(config.activeX, config.activeZ);
    const marker = project(nxActive, toNY(activeVal) + 0.03, nzActive);

    ctx.beginPath();
    ctx.arc(marker.sx, marker.sy, 10, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 91, 0, 0.25)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(marker.sx, marker.sy, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ff5b00";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    // Vertical Y-axis
    const yAxisBot = project(leftCorner.nx, yFloor, leftCorner.nz);
    const yAxisTop = project(leftCorner.nx, yCeil, leftCorner.nz);
    ctx.beginPath();
    ctx.strokeStyle = "#2b4d66";
    ctx.lineWidth = 2;
    ctx.moveTo(yAxisBot.sx, yAxisBot.sy);
    ctx.lineTo(yAxisTop.sx, yAxisTop.sy);
    ctx.stroke();

    for (let tick = 0; tick <= 4; tick++) {
        const gVal = (maxVal * tick) / 4;
        const tPt = project(leftCorner.nx, toNY(gVal), leftCorner.nz);
        ctx.fillStyle = "#26465d";
        ctx.font = "bold 11px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(gVal.toFixed(0) + "%", tPt.sx - 8, tPt.sy + 4);
    }

    // X-axis labels
    const xStart = project(-1, yFloor, frontZ);
    const xEnd = project(1, yFloor, frontZ);
    ctx.beginPath();
    ctx.strokeStyle = "#2b4d66";
    ctx.lineWidth = 2;
    ctx.moveTo(xStart.sx, xStart.sy);
    ctx.lineTo(xEnd.sx, xEnd.sy);
    ctx.stroke();

    [0, 3, 6, 9, 12, 15, 17].forEach(c => {
        if (c >= cols) return;
        const p = project(toNX(c), yFloor, frontZ);
        ctx.fillStyle = "#355872";
        ctx.font = "600 10.5px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(xVals[c] + "\u00b0", p.sx, p.sy + 16);
    });

    const xMid = project(0, yFloor, frontZ);
    ctx.fillStyle = "#173c57";
    ctx.font = "bold 12px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("Incidence Angle \u03b8i (\u00b0)", xMid.sx, xMid.sy + 34);

    // Z-axis labels
    const zStart = project(frontX, yFloor, -1);
    const zEnd = project(frontX, yFloor, 1);
    ctx.beginPath();
    ctx.strokeStyle = "#2b4d66";
    ctx.lineWidth = 2;
    ctx.moveTo(zStart.sx, zStart.sy);
    ctx.lineTo(zEnd.sx, zEnd.sy);
    ctx.stroke();

    [0, Math.floor(rows / 2), rows - 1].forEach(r => {
        const p = project(frontX, yFloor, toNZ(r));
        ctx.fillStyle = "#355872";
        ctx.font = "600 10.5px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = p.sx >= cx ? "left" : "right";
        ctx.fillText("n=" + zVals[r].toFixed(2), p.sx + (p.sx >= cx ? 8 : -8), p.sy + 12);
    });

    // Title & active badge
    ctx.fillStyle = "#173c57";
    ctx.font = "bold 14px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(config.title3D, 18, 25);

    ctx.fillStyle = "#486a82";
    ctx.font = "600 11.5px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(config.subtitle3D, 18, 43);

    const badgeText = "\u03b8i = " + config.activeX.toFixed(1) + "\u00b0  |  n2 = " + config.activeZ.toFixed(3) + "  |  " + config.metricShort + ": " + activeVal.toFixed(2) + "%";
    ctx.font = "bold 11.5px 'Segoe UI', Arial, sans-serif";
    const bw = ctx.measureText(badgeText).width + 20;
    ctx.fillStyle = "rgba(23, 56, 82, 0.9)";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(width - bw - 16, 12, bw, 26, 6);
    else ctx.rect(width - bw - 16, 12, bw, 26);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "right";
    ctx.fillText(badgeText, width - 26, 29);
}

// ===================================
// UPDATE BOTH GRAPHS
// ===================================

function updatePerformanceGraphs() {
    const state = getCurrentState();
    const currentOptics = computeOptics(
        state.thetaI,
        state.n2,
        state.polMode,
        state.phi,
        state.powerMw
    );

    const angles = [];
    for (let a = 0; a <= 89; a++) {
        angles.push(a);
    }

    const rpVals = [];
    const rsVals = [];
    const reffVals = [];
    const dopVals = [];

    angles.forEach(a => {
        const o = computeOptics(a, state.n2, state.polMode, state.phi, state.powerMw);
        rpVals.push(o.rp * 100);
        rsVals.push(o.rs * 100);
        reffVals.push(o.rEff * 100);
        dopVals.push(o.dop);
    });

    if (graphMode === "3d") {
        const angleSamples = [];
        for (let a = 0; a <= 85; a += 5) angleSamples.push(a);

        const nSamples = [];
        for (let n = 1.20; n <= 2.501; n += 0.13) nSamples.push(Number(n.toFixed(2)));

        draw3DSurfaceGraph({
            canvasId: "reflectanceGraph",
            xValues: angleSamples,
            zValues: nSamples,
            activeX: Math.min(85, state.thetaI),
            activeZ: state.n2,
            metricShort: "Rp",
            title3D: "3D Fresnel p-Reflectance Rp(\u03b8i, n2)",
            subtitle3D: "Drag to rotate \u2022 Notice the zero-reflectance Brewster valley shifting with n2",
            getValue: (ang, nVal) => computeOptics(ang, nVal, "p", 0, 10).rp * 100
        });

        draw3DSurfaceGraph({
            canvasId: "polarizationGraph",
            xValues: angleSamples,
            zValues: nSamples,
            activeX: Math.min(85, state.thetaI),
            activeZ: state.n2,
            metricShort: "DOP",
            title3D: "3D Reflected Degree of Polarization P(\u03b8i, n2)",
            subtitle3D: "Drag to rotate \u2022 Ridge shows 100% linear s-polarization along Brewster's Law",
            getValue: (ang, nVal) => computeOptics(ang, nVal, "unpolarized", 0, 10).dop
        });
        return;
    }

    draw2DMultiGraph({
        canvasId: "reflectanceGraph",
        angles,
        thetaB: currentOptics.thetaBDeg,
        activeAngle: state.thetaI,
        yTitle: "Intensity Reflectance (%)",
        subtitle: "n2 = " + state.n2.toFixed(3) + " (" + getMaterialLabel(state.n2) + ") \u2022 \u03b8B = " + currentOptics.thetaBDeg.toFixed(2) + "\u00b0",
        series: [
            { label: "Rs (s-pol)", short: "Rs", color: "#168bb8", values: rsVals, activeVal: currentOptics.rs * 100 },
            { label: "Rp (p-pol)", short: "Rp", color: "#ed762a", values: rpVals, activeVal: currentOptics.rp * 100 },
            { label: "Reff (Active)", short: "Reff", color: "#178447", values: reffVals, activeVal: currentOptics.rEff * 100, dashed: true, width: 2.5 }
        ]
    });

    draw2DMultiGraph({
        canvasId: "polarizationGraph",
        angles,
        thetaB: currentOptics.thetaBDeg,
        activeAngle: state.thetaI,
        yTitle: "Degree of Polarization (%)",
        subtitle: "Reflected Beam Polarization Purity \u2022 Peaks at 100% when \u03b8i = \u03b8B (" + currentOptics.thetaBDeg.toFixed(2) + "\u00b0)",
        series: [
            { label: "DOP (%)", short: "DOP", color: "#168bb8", values: dopVals, activeVal: currentOptics.dop, fill: true }
        ]
    });
}

// Attach 2D hover & 3D drag interactions
function attachGraphInteractions(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    function getCanvasCoords(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: ((clientX - rect.left) * canvas.width) / rect.width,
            y: ((clientY - rect.top) * canvas.height) / rect.height
        };
    }

    canvas.addEventListener("pointerdown", function (e) {
        if (graphMode !== "3d") return;
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener("pointermove", function (e) {
        if (graphMode === "3d") {
            if (!dragging) return;
            const dx = e.clientX - lastX;
            const dy = e.clientY - lastY;
            lastX = e.clientX;
            lastY = e.clientY;
            const view = graph3DView[canvasId];
            view.yaw += dx * 0.009;
            view.pitch = Math.max(0.12, Math.min(1.25, view.pitch + dy * 0.008));
            updatePerformanceGraphs();
            return;
        }

        const rendered = graphRendered2D[canvasId];
        if (!rendered || !rendered.coords.length) return;

        const pos = getCanvasCoords(e.clientX, e.clientY);
        let bestIdx = -1;
        let bestDist = 28;
        rendered.coords.forEach((pt, idx) => {
            const dist = Math.abs(pt.x - pos.x);
            if (dist < bestDist) {
                bestDist = dist;
                bestIdx = idx;
            }
        });

        if (graphHoverIndex[canvasId] !== bestIdx) {
            graphHoverIndex[canvasId] = bestIdx;
            updatePerformanceGraphs();
        }
    });

    function endDrag() {
        dragging = false;
    }

    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("pointerleave", function () {
        dragging = false;
        if (graphMode === "2d" && graphHoverIndex[canvasId] !== -1) {
            graphHoverIndex[canvasId] = -1;
            updatePerformanceGraphs();
        }
    });
}

attachGraphInteractions("reflectanceGraph");
attachGraphInteractions("polarizationGraph");

// ===================================
// PRETEST & POSTTEST (DYNAMIC QUESTION BANKS)
// ===================================

const QUIZ_QUESTION_COUNT = 12;

const QUIZ_BANKS = {
    pretest: [
        {
            id: "pre-1",
            question: "What does polarization of light refer to?",
            options: [
                "Bending of light around small obstacles",
                "Restricting the transverse electric field vibrations to a specific plane",
                "Splitting white light into seven colors",
                "Increasing the speed of light inside glass"
            ],
            answer: 1
        },
        {
            id: "pre-2",
            question: "Which optical phenomenon proves that light waves are transverse in nature?",
            options: ["Reflection", "Refraction", "Polarization", "Diffraction"],
            answer: 2
        },
        {
            id: "pre-3",
            question: "According to Snell's Law, when light enters medium n2 from medium n1, which equation holds?",
            options: [
                "n1 cos(\u03b8i) = n2 cos(\u03b8t)",
                "n1 sin(\u03b8i) = n2 sin(\u03b8t)",
                "n1 tan(\u03b8i) = n2 tan(\u03b8t)",
                "\u03b8i + \u03b8t = 180\u00b0"
            ],
            answer: 1
        },
        {
            id: "pre-4",
            question: "What does 'p-polarized' (TM) light mean?",
            options: [
                "Electric field oscillates parallel to the plane of incidence",
                "Electric field oscillates perpendicular to the plane of incidence",
                "Magnetic field is zero everywhere",
                "The beam travels only in vacuum"
            ],
            answer: 0
        },
        {
            id: "pre-5",
            question: "What does 's-polarized' (TE) light mean?",
            options: [
                "Electric field oscillates parallel to the plane of incidence",
                "Electric field oscillates perpendicular to the plane of incidence",
                "Light has circular polarization only",
                "Light is completely absorbed by glass"
            ],
            answer: 1
        },
        {
            id: "pre-6",
            question: "What is Brewster's Law for light incident from medium n1 onto dielectric n2?",
            options: [
                "sin(\u03b8B) = n2 / n1",
                "cos(\u03b8B) = n1 / n2",
                "tan(\u03b8B) = n2 / n1",
                "tan(\u03b8B) = n1 / n2"
            ],
            answer: 2
        },
        {
            id: "pre-7",
            question: "Why is a laser beam preferred over an ordinary incandescent lamp in Brewster's angle experiments?",
            options: [
                "It is collimated, monochromatic, and has high directional intensity",
                "It has infinite wavelength",
                "Incandescent light cannot reflect from glass",
                "Lasers never obey Snell's Law"
            ],
            answer: 0
        },
        {
            id: "pre-8",
            question: "At normal incidence (\u03b8i = 0\u00b0), what is the angle of refraction \u03b8t?",
            options: ["90\u00b0", "45\u00b0", "0\u00b0", "56.6\u00b0"],
            answer: 2
        },
        {
            id: "pre-9",
            question: "When a laser travels from air (n = 1.00) into crown glass (n = 1.515), how does the refracted ray bend?",
            options: [
                "Away from the normal",
                "Toward the normal",
                "Parallel to the surface",
                "Back into air along the normal"
            ],
            answer: 1
        },
        {
            id: "pre-10",
            question: "Which law gives the transmitted intensity through an ideal polarizer rotated by angle \u03c6?",
            options: [
                "Brewster's Law: I = I0 tan(\u03c6)",
                "Malus's Law: I = I0 cos\u00b2(\u03c6)",
                "Snell's Law: I = I0 sin(\u03c6)",
                "Ohm's Law: I = I0 / \u03c6"
            ],
            answer: 1
        },
        {
            id: "pre-11",
            question: "What is the standard wavelength of a red Helium-Neon (He-Ne) laser commonly used in optics labs?",
            options: ["405 nm", "532 nm", "632.8 nm", "1550 nm"],
            answer: 2
        },
        {
            id: "pre-12",
            question: "What is the plane of incidence?",
            options: [
                "The plane of the dielectric surface itself",
                "The plane containing the incident ray, reflected ray, and surface normal",
                "A plane perpendicular to the laser beam",
                "The horizontal floor of the laboratory"
            ],
            answer: 1
        },
        {
            id: "pre-13",
            question: "At normal incidence (\u03b8i = 0\u00b0) on a lossless dielectric, how do Rp and Rs compare?",
            options: [
                "Rp is zero while Rs is 100%",
                "Rp and Rs are equal because p and s directions are indistinguishable at 0\u00b0",
                "Rs is zero while Rp is 50%",
                "Both Rp and Rs are 100%"
            ],
            answer: 1
        },
        {
            id: "pre-14",
            question: "How is refractive index n defined for a transparent medium?",
            options: [
                "Speed of light in the medium divided by speed in vacuum",
                "Speed of light in vacuum divided by phase speed in the medium (c / v)",
                "Wavelength multiplied by frequency",
                "Angle of incidence minus angle of reflection"
            ],
            answer: 1
        },
        {
            id: "pre-15",
            question: "For light traveling from air into a dielectric (n2 > n1), can total internal reflection occur?",
            options: [
                "Yes, at Brewster's angle",
                "No, total internal reflection only occurs when light travels from a denser to a rarer medium",
                "Yes, at 0\u00b0 incidence",
                "Only for green lasers"
            ],
            answer: 1
        },
        {
            id: "pre-16",
            question: "Who first formulated the quantitative relationship between polarizing angle and refractive index in 1811?",
            options: [
                "Sir Isaac Newton",
                "Sir David Brewster",
                "Christiaan Huygens",
                "Thomas Young"
            ],
            answer: 1
        }
    ],
    posttest: [
        {
            id: "post-1",
            question: "At Brewster's angle (\u03b8B), what is the angle between the reflected ray and the refracted ray?",
            options: ["0\u00b0", "45\u00b0", "90\u00b0", "180\u00b0"],
            answer: 2
        },
        {
            id: "post-2",
            question: "When an unpolarized laser strikes glass at Brewster's angle, what is the polarization of the reflected beam?",
            options: [
                "Completely p-polarized",
                "Completely s-polarized (perpendicular to the plane of incidence)",
                "Unpolarized",
                "Circularly polarized"
            ],
            answer: 1
        },
        {
            id: "post-3",
            question: "If a pure p-polarized laser beam is incident at exact Brewster's angle, what happens to the reflected beam?",
            options: [
                "It reaches maximum intensity",
                "Its intensity drops to zero (100% transmission)",
                "It turns into an s-polarized beam",
                "It undergoes total internal reflection"
            ],
            answer: 1
        },
        {
            id: "post-4",
            question: "For Crown Glass BK7 (n2 = 1.515) in air (n1 = 1.000), what is Brewster's angle?",
            options: ["33.43\u00b0", "45.00\u00b0", "56.57\u00b0", "67.52\u00b0"],
            answer: 2
        },
        {
            id: "post-5",
            question: "Why does p-polarized reflection vanish at Brewster's angle physically?",
            options: [
                "Dipoles in the dielectric oscillate along the reflected ray direction and cannot radiate along their own axis",
                "The glass becomes opaque at \u03b8B",
                "Magnetic fields cancel the refractive index",
                "Light stops refracting at \u03b8B"
            ],
            answer: 0
        },
        {
            id: "post-6",
            question: "If a dielectric material is changed from Water (n = 1.333) to Diamond (n = 2.417) in air, how does \u03b8B change?",
            options: [
                "It decreases from 53.1\u00b0 to 41.2\u00b0",
                "It increases from 53.12\u00b0 to 67.52\u00b0",
                "It stays constant at 56.57\u00b0",
                "It drops to 0\u00b0"
            ],
            answer: 1
        },
        {
            id: "post-7",
            question: "If \u03b8B = 56.57\u00b0 for Crown Glass in air, what is the angle of refraction \u03b8t at Brewster's angle?",
            options: ["56.57\u00b0", "45.00\u00b0", "33.43\u00b0", "90.00\u00b0"],
            answer: 2
        },
        {
            id: "post-8",
            question: "What is the Degree of Polarization of reflected light from an unpolarized beam at Brewster's angle?",
            options: ["0%", "50%", "75%", "100%"],
            answer: 3
        },
        {
            id: "post-9",
            question: "Why are end windows of a He-Ne gas laser discharge tube tilted at Brewster's angle?",
            options: [
                "To block all laser oscillations",
                "To eliminate reflection loss for p-polarized light and yield a polarized output",
                "To shift 632.8 nm red light to 532 nm green",
                "To reflect 100% of p-polarized light out the side"
            ],
            answer: 1
        },
        {
            id: "post-10",
            question: "An unknown transparent crystal in air exhibits zero p-polarized reflection at \u03b8i = 58.0\u00b0. What is its refractive index?",
            options: ["1.33", "1.46", "1.60", "2.10"],
            answer: 2
        },
        {
            id: "post-11",
            question: "How does s-polarized reflectance Rs behave as the angle of incidence increases from 0\u00b0 to 89\u00b0?",
            options: [
                "It drops to zero at Brewster's angle",
                "It increases monotonically toward 100% at grazing incidence",
                "It remains constant at 4%",
                "It oscillates between 0% and 50%"
            ],
            answer: 1
        },
        {
            id: "post-12",
            question: "Which polarization component dominates sunlight glare reflected off a horizontal wet road near 53\u00b0?",
            options: [
                "Vertical (p-polarized) light",
                "Horizontal (s-polarized) light",
                "Circularly polarized light",
                "Zero reflected light occurs"
            ],
            answer: 1
        },
        {
            id: "post-13",
            question: "For any lossless dielectric (n2 > n1) in air, Brewster's angle \u03b8B always lies in which range?",
            options: [
                "0\u00b0 < \u03b8B < 45\u00b0",
                "45\u00b0 < \u03b8B < 90\u00b0",
                "Exactly 45\u00b0",
                "90\u00b0 < \u03b8B < 180\u00b0"
            ],
            answer: 1
        },
        {
            id: "post-14",
            question: "At \u03b8i = 89\u00b0 (near grazing incidence), what happens to both Rp and Rs?",
            options: [
                "Both approach 0%",
                "Both approach 100% reflection",
                "Rp approaches 100% while Rs approaches 0%",
                "Both equal 50%"
            ],
            answer: 1
        },
        {
            id: "post-15",
            question: "For a pure s-polarized laser incident at Brewster's angle on Crown Glass (n2 = 1.515), does the reflected beam disappear?",
            options: [
                "Yes, both s and p beams vanish at \u03b8B",
                "No, only the p-polarized component vanishes; s-polarized light reflects strongly",
                "Only if the laser is 405 nm",
                "Yes, if power is above 10 mW"
            ],
            answer: 1
        },
        {
            id: "post-16",
            question: "What is the value of sin(\u03b8B) / cos(\u03b8B) at Brewster's angle for an air-to-glass interface?",
            options: ["1 / n2", "n2", "n2\u00b2", "sqrt(n2)"],
            answer: 1
        }
    ]
};

const quizState = {
    pretest: { attempt: 0, previousIds: new Set(), currentQuestions: [] },
    posttest: { attempt: 0, previousIds: new Set(), currentQuestions: [] }
};

function shuffleArray(items) {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function buildQuestionSet(bank, previousIds) {
    const fresh = shuffleArray(bank.filter(q => !previousIds.has(q.id)));
    const repeat = shuffleArray(bank.filter(q => previousIds.has(q.id)));
    const chosen = fresh.concat(repeat).slice(0, QUIZ_QUESTION_COUNT);

    return shuffleArray(chosen).map(item => {
        const indexedOptions = item.options.map((text, idx) => ({
            text,
            isCorrect: idx === item.answer
        }));
        const shuffledOptions = shuffleArray(indexedOptions);
        return {
            id: item.id,
            question: item.question,
            options: shuffledOptions.map(o => o.text),
            correctIndex: shuffledOptions.findIndex(o => o.isCorrect)
        };
    });
}

function renderQuiz(type) {
    const bank = QUIZ_BANKS[type];
    const state = quizState[type];
    const container = document.getElementById(type + "Questions");
    const meta = document.getElementById(type + "Meta");

    if (!bank || !state || !container) return;

    const nextQuestions = buildQuestionSet(bank, state.previousIds);
    state.currentQuestions = nextQuestions;
    state.previousIds = new Set(nextQuestions.map(q => q.id));

    if (meta) {
        const setNumber = state.attempt + 1;
        meta.textContent =
            "Set #" + setNumber + " \u2022 " + nextQuestions.length +
            " Questions (from " + bank.length + "-question " +
            (type === "pretest" ? "Pretest" : "Posttest") + " bank)";
    }

    container.innerHTML = "";
    const letters = ["a", "b", "c", "d"];

    nextQuestions.forEach((q, qIndex) => {
        const card = document.createElement("div");
        card.className = "question";

        const title = document.createElement("p");
        title.textContent = (qIndex + 1) + ". " + q.question;
        card.appendChild(title);

        q.options.forEach((optionText, optIndex) => {
            const label = document.createElement("label");
            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = type + "_q_" + qIndex;
            radio.value = letters[optIndex];

            label.appendChild(radio);
            label.appendChild(document.createTextNode(" " + optionText));
            card.appendChild(label);
        });

        container.appendChild(card);
    });
}

function checkQuiz(type) {
    const state = quizState[type];
    const resultElement = document.getElementById(type + "Result");

    if (!state || !resultElement || state.currentQuestions.length === 0) return;

    const letters = ["a", "b", "c", "d"];
    const questions = state.currentQuestions;
    let score = 0;
    const reviewItems = [];

    questions.forEach((q, qIndex) => {
        const selected = document.querySelector(
            'input[name="' + type + '_q_' + qIndex + '"]:checked'
        );
        const selectedIndex = selected ? letters.indexOf(selected.value) : -1;
        const isCorrect = selectedIndex === q.correctIndex;

        if (isCorrect) score++;

        reviewItems.push({
            number: qIndex + 1,
            question: q.question,
            yourAnswer: selectedIndex >= 0 ? q.options[selectedIndex] : "Not answered",
            correctAnswer: q.options[q.correctIndex],
            isCorrect
        });
    });

    state.attempt += 1;
    const total = questions.length;
    const percent = Math.round((score / total) * 100);
    const passed = percent >= 60;

    resultElement.className = "quiz-summary visible" + (passed ? "" : " needs-work");
    resultElement.innerHTML = "";

    const scoreTitle = document.createElement("div");
    scoreTitle.className = "quiz-score-title";
    scoreTitle.textContent =
        "Attempt #" + state.attempt + " Score: " + score + " / " + total +
        " (" + percent + "%) \u2014 " +
        (score === total ? "Excellent!" : passed ? "Good Job!" : "Keep Practicing!");
    resultElement.appendChild(scoreTitle);

    const refreshNote = document.createElement("p");
    refreshNote.className = "quiz-refresh-note";
    refreshNote.textContent =
        "A new set of " + total + " questions has been loaded below for your next attempt.";
    resultElement.appendChild(refreshNote);

    const details = document.createElement("details");
    details.className = "quiz-review-details";
    const summary = document.createElement("summary");
    summary.textContent = "View Attempt #" + state.attempt + " Answer Review";
    details.appendChild(summary);

    const reviewList = document.createElement("div");
    reviewList.className = "quiz-review-list";

    reviewItems.forEach(item => {
        const row = document.createElement("div");
        row.className = "quiz-review-item " + (item.isCorrect ? "correct" : "wrong");

        const qLine = document.createElement("strong");
        qLine.textContent = item.number + ". " + item.question;
        row.appendChild(qLine);

        const ansLine = document.createElement("div");
        ansLine.textContent = item.isCorrect
            ? "Your Answer: " + item.yourAnswer + " (Correct)"
            : "Your Answer: " + item.yourAnswer + " | Correct Answer: " + item.correctAnswer;
        row.appendChild(ansLine);

        reviewList.appendChild(row);
    });

    details.appendChild(reviewList);
    resultElement.appendChild(details);

    renderQuiz(type);
    resultElement.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

renderQuiz("pretest");
renderQuiz("posttest");

// ===================================
// FEEDBACK FORM
// ===================================

document.getElementById("feedbackForm").addEventListener("submit", function (event) {
    event.preventDefault();
    const name = document.getElementById("studentName").value;
    const feedback = document.getElementById("feedbackText").value;

    if (name.trim() === "" || feedback.trim() === "") return;

    document.getElementById("feedbackResult").textContent =
        "Thank you, " + name + "! Your feedback has been recorded for this session.";
    this.reset();
});

// ===================================
// EXPERIMENT MENU SECTION NAVIGATION
// ===================================

const menuLinks = document.querySelectorAll('.sidebar a[href^="#"]');
const experimentSections = document.querySelectorAll('main.content > section[id]');
const contentArea = document.querySelector(".content");

function showSection(sectionId) {
    const validIds = Array.from(experimentSections, section => section.id);
    const activeId = validIds.includes(sectionId) ? sectionId : "aim";

    experimentSections.forEach(section => {
        section.classList.toggle("active", section.id === activeId);
    });

    menuLinks.forEach(link => {
        const targetId = link.getAttribute("href").slice(1);
        link.classList.toggle("active", targetId === activeId);
    });

    if (activeId === "simulation") {
        refreshAllViews();
    }
}

menuLinks.forEach(link => {
    link.addEventListener("click", function (event) {
        event.preventDefault();
        const targetId = this.getAttribute("href").slice(1);
        showSection(targetId);
        history.replaceState(null, "", "#" + targetId);
        sidebar.classList.remove("active");
        if (contentArea) {
            contentArea.scrollTo({ top: 0, behavior: "smooth" });
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
});

window.addEventListener("hashchange", function () {
    showSection(window.location.hash.slice(1));
});

// Initial render
refreshAllViews();
showSection(window.location.hash.slice(1));
