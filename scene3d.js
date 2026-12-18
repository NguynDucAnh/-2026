/* ==========================================================================
   Gửi Cá Dàng của ck — 19/12
   Blender Cycles Studio-Lit Three.js WebGL PBR 3D Engine (window.Valentime3D)
   - Handcrafted 3-Softbox Warm Studio Cyclorama HDRI via PMREMGenerator
   - Sculpted plush Cycles-grade 3D Heart + Procedural PBR maps + SSS Fresnel Glow
   - Fluted 24K Brushed-Gold Baroque Oval Halo + Filigree Crown + Ruby + Pearls
   - True Critically Damped 120Hz Spring-Damper Physics + 360° Drag-to-Spin Inertia
   - Zero-stutter Shader Precompilation + 550ms Smooth PBR Material Morphing
   - Upgraded pulseHeart(): Elastic Double-Beat + Expanding 3D Golden Shockwave Ring + Swirling Micro-Hearts
   - Wind-Reactive Cupped 3D Translucent Velvet Rose Petals + Pointer Vortex
   ========================================================================== */

import * as THREE from './vendor/three.module.min.js';

const PRESET_ALIASES = {
    pearl: 'pearl',
    velvet: 'velvet',
    crimson: 'velvet',
    gold: 'gold',
    rose: 'rose',
    quartz: 'rose',
    coral: 'coral',
    jade: 'jade'
};

const MATERIAL_PRESETS = {
    pearl: {
        color: 0xfdf3ea,
        metalness: 0.08,
        roughness: 0.13,
        clearcoat: 1.0,
        clearcoatRoughness: 0.055,
        iridescence: 0.78,
        iridescenceIOR: 1.35,
        sheen: 0.58,
        sheenColor: 0xffe4cf,
        sheenRoughness: 0.34,
        transmission: 0.0,
        thickness: 0.45,
        ior: 1.5,
        attenuationColor: 0xfff0e4,
        emissive: 0x2a1a12,
        emissiveIntensity: 0.05,
        envMapIntensity: 1.35,
        sssColor: 0xffd2be,
        sssIntensity: 0.36,
        coreColor: 0xfff6ee,
        coreOpacity: 0.0,
        veinColor: 0xe9c26d,
        rimColor: 0xffd5de,
        bounceColor: 0xda0000
    },
    velvet: {
        color: 0xb20415,
        metalness: 0.02,
        roughness: 0.6,
        clearcoat: 0.2,
        clearcoatRoughness: 0.44,
        iridescence: 0.06,
        iridescenceIOR: 1.3,
        sheen: 1.0,
        sheenColor: 0xff5a6d,
        sheenRoughness: 0.42,
        transmission: 0.0,
        thickness: 0.35,
        ior: 1.44,
        attenuationColor: 0xc80818,
        emissive: 0x420008,
        emissiveIntensity: 0.18,
        envMapIntensity: 0.82,
        sssColor: 0xff3b52,
        sssIntensity: 0.48,
        coreColor: 0xd40618,
        coreOpacity: 0.0,
        veinColor: 0xf6d37e,
        rimColor: 0xff8a9c,
        bounceColor: 0xff1e34
    },
    gold: {
        color: 0xf2c66d,
        metalness: 0.95,
        roughness: 0.16,
        clearcoat: 0.68,
        clearcoatRoughness: 0.09,
        iridescence: 0.16,
        iridescenceIOR: 1.42,
        sheen: 0.14,
        sheenColor: 0xfff3cc,
        sheenRoughness: 0.26,
        transmission: 0.0,
        thickness: 0.25,
        ior: 1.52,
        attenuationColor: 0xf7d589,
        emissive: 0x3b2304,
        emissiveIntensity: 0.08,
        envMapIntensity: 1.55,
        sssColor: 0xffe09c,
        sssIntensity: 0.24,
        coreColor: 0xffdf99,
        coreOpacity: 0.0,
        veinColor: 0xfff6dc,
        rimColor: 0xffe8bc,
        bounceColor: 0xd88820
    },
    rose: {
        color: 0xf8a8d6,
        metalness: 0.02,
        roughness: 0.11,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        iridescence: 0.58,
        iridescenceIOR: 1.46,
        sheen: 0.36,
        sheenColor: 0xffe2f4,
        sheenRoughness: 0.26,
        transmission: 0.45,
        thickness: 1.25,
        ior: 1.54,
        attenuationColor: 0xffbfe4,
        emissive: 0xd968a8,
        emissiveIntensity: 0.2,
        envMapIntensity: 1.45,
        sssColor: 0xff9cd8,
        sssIntensity: 0.56,
        coreColor: 0xffc8ea,
        coreOpacity: 0.72,
        veinColor: 0xfff2fa,
        rimColor: 0xffc6ee,
        bounceColor: 0xf062b0
    },
    coral: {
        color: 0xff9b7a,
        metalness: 0.04,
        roughness: 0.2,
        clearcoat: 0.88,
        clearcoatRoughness: 0.12,
        iridescence: 0.38,
        iridescenceIOR: 1.33,
        sheen: 0.48,
        sheenColor: 0xffd7c4,
        sheenRoughness: 0.32,
        transmission: 0.0,
        thickness: 0.45,
        ior: 1.48,
        attenuationColor: 0xffb399,
        emissive: 0x5c1c0f,
        emissiveIntensity: 0.14,
        envMapIntensity: 1.22,
        sssColor: 0xff8462,
        sssIntensity: 0.48,
        coreColor: 0xffb99e,
        coreOpacity: 0.0,
        veinColor: 0xffebca,
        rimColor: 0xffceb8,
        bounceColor: 0xf0583c
    },
    jade: {
        color: 0x8de8c6,
        metalness: 0.03,
        roughness: 0.15,
        clearcoat: 1.0,
        clearcoatRoughness: 0.07,
        iridescence: 0.48,
        iridescenceIOR: 1.43,
        sheen: 0.34,
        sheenColor: 0xdcfff2,
        sheenRoughness: 0.28,
        transmission: 0.36,
        thickness: 1.15,
        ior: 1.62,
        attenuationColor: 0x76e0b8,
        emissive: 0x38a67e,
        emissiveIntensity: 0.2,
        envMapIntensity: 1.4,
        sssColor: 0x7effcf,
        sssIntensity: 0.52,
        coreColor: 0xbaffe6,
        coreOpacity: 0.68,
        veinColor: 0xf7e7b8,
        rimColor: 0xc2ffe8,
        bounceColor: 0x2ec492
    }
};

const THEME_ALIASES = {
    valentime: 'valentime',
    pearl: 'valentime',
    light: 'valentime',
    candlelight: 'candlelight',
    candle: 'candlelight',
    midnight: 'candlelight',
    dark: 'candlelight',
    blush: 'blush',
    rose: 'blush',
    pink: 'blush'
};

const STUDIO_THEMES = {
    valentime: {
        dome: { floor: 0x523e38, horizon: 0x7c6862, zenith: 0x302726 },
        softboxes: [
            { hex: 0xfff6e8, intensity: 3.6, pos: [-2.4, 12.2, 7.6], scale: [11.5, 6.2] },
            { hex: 0xffffff, intensity: 5.8, pos: [-4.2, 8.6, 10.6], scale: [3.2, 2.4] },
            { hex: 0xffd8df, intensity: 2.4, pos: [-13.2, 2.4, 5.0], scale: [7.2, 9.6] },
            { hex: 0xe6eeff, intensity: 2.2, pos: [13.2, 3.2, 5.2], scale: [7.2, 9.2] },
            { hex: 0xffe0a3, intensity: 4.8, pos: [-6.5, 5.8, -11.5], scale: [2.6, 11.0] },
            { hex: 0xffe8cc, intensity: 3.0, pos: [7.8, -1.8, -10.5], scale: [4.0, 8.5] },
            { hex: 0xf0d2c8, intensity: 1.25, pos: [0.0, -11.5, 2.5], scale: [13.0, 11.0] }
        ],
        heart: {
            exposure: 1.15,
            envIntensity: 1.12,
            keyColor: 0xfff5e8,
            keyIntensity: 2.3,
            rimColor: 0xffd5de,
            rimIntensity: 4.6,
            fillColor: 0xf6cf96,
            fillIntensity: 3.0,
            bounceIntensity: 1.45,
            auraColor: 0xffffff,
            auraOpacity: 0.48
        },
        ambient: {
            exposure: 1.14,
            envIntensity: 0.88,
            keyColor: 0xfff5e8,
            keyIntensity: 2.25,
            rimColor: 0xffbcc8,
            rimIntensity: 1.45,
            ambientColor: 0xfff2ee,
            ambientIntensity: 0.58,
            petalColor: 0xffffff,
            petalSheenColor: 0xff8a9c,
            petalEmissive: 0x3a0008,
            petalEmissiveIntensity: 0.14,
            moteColor: 0xf6d388,
            moteEmissive: 0x623e0e,
            moteEmissiveIntensity: 0.32
        }
    },
    candlelight: {
        dome: { floor: 0x160c0e, horizon: 0x26161a, zenith: 0x0b070a },
        softboxes: [
            { hex: 0xffdfb2, intensity: 4.8, pos: [-2.2, 12.0, 7.2], scale: [10.5, 5.8] },
            { hex: 0xfff2d4, intensity: 7.4, pos: [-4.2, 8.4, 10.4], scale: [2.8, 2.2] },
            { hex: 0xff7b94, intensity: 3.2, pos: [-13.0, 2.2, 4.8], scale: [6.8, 9.2] },
            { hex: 0xffcfa0, intensity: 2.6, pos: [13.0, 3.0, 5.0], scale: [6.6, 8.8] },
            { hex: 0xffc864, intensity: 6.6, pos: [-6.4, 5.6, -11.4], scale: [2.5, 11.4] },
            { hex: 0xff84a2, intensity: 3.9, pos: [7.6, -1.6, -10.4], scale: [3.8, 8.6] },
            { hex: 0x7c3428, intensity: 1.45, pos: [0.0, -11.4, 2.4], scale: [12.0, 10.5] }
        ],
        heart: {
            exposure: 1.24,
            envIntensity: 1.28,
            keyColor: 0xffe4be,
            keyIntensity: 2.6,
            rimColor: 0xff8fa8,
            rimIntensity: 5.9,
            fillColor: 0xffc670,
            fillIntensity: 3.7,
            bounceIntensity: 2.1,
            auraColor: 0x8a4c3c,
            auraOpacity: 0.24
        },
        ambient: {
            exposure: 1.24,
            envIntensity: 1.06,
            keyColor: 0xffe0b2,
            keyIntensity: 2.5,
            rimColor: 0xff8fa2,
            rimIntensity: 1.95,
            ambientColor: 0x3a2026,
            ambientIntensity: 0.48,
            petalColor: 0xb81a32,
            petalSheenColor: 0xff92a8,
            petalEmissive: 0x580616,
            petalEmissiveIntensity: 0.36,
            moteColor: 0xffdc8e,
            moteEmissive: 0xd9922c,
            moteEmissiveIntensity: 0.9
        }
    },
    blush: {
        dome: { floor: 0x5c3e4a, horizon: 0x8e6b79, zenith: 0x3c2731 },
        softboxes: [
            { hex: 0xfff2f6, intensity: 3.8, pos: [-2.4, 12.2, 7.6], scale: [11.5, 6.2] },
            { hex: 0xffffff, intensity: 5.8, pos: [-4.2, 8.6, 10.6], scale: [3.2, 2.4] },
            { hex: 0xffb8d4, intensity: 3.0, pos: [-13.2, 2.4, 5.0], scale: [7.6, 9.8] },
            { hex: 0xf0e4ff, intensity: 2.4, pos: [13.2, 3.2, 5.2], scale: [7.2, 9.2] },
            { hex: 0xffd0be, intensity: 5.2, pos: [-6.5, 5.8, -11.5], scale: [2.8, 11.2] },
            { hex: 0xffdbe8, intensity: 3.2, pos: [7.8, -1.8, -10.5], scale: [4.2, 8.8] },
            { hex: 0xf5d4e0, intensity: 1.35, pos: [0.0, -11.5, 2.5], scale: [13.0, 11.0] }
        ],
        heart: {
            exposure: 1.16,
            envIntensity: 1.16,
            keyColor: 0xfff0f5,
            keyIntensity: 2.35,
            rimColor: 0xffb2d4,
            rimIntensity: 5.0,
            fillColor: 0xffd2c4,
            fillIntensity: 3.15,
            bounceIntensity: 1.65,
            auraColor: 0xffeef4,
            auraOpacity: 0.46
        },
        ambient: {
            exposure: 1.16,
            envIntensity: 0.94,
            keyColor: 0xfff0f6,
            keyIntensity: 2.3,
            rimColor: 0xffb2d0,
            rimIntensity: 1.65,
            ambientColor: 0xfff0f5,
            ambientIntensity: 0.62,
            petalColor: 0xffbfd6,
            petalSheenColor: 0xffd2e4,
            petalEmissive: 0x60122e,
            petalEmissiveIntensity: 0.22,
            moteColor: 0xffc6b8,
            moteEmissive: 0x9c4842,
            moteEmissiveIntensity: 0.44
        }
    }
};

function resolveThemeKey(key) {
    if (typeof key !== 'string') return 'valentime';
    const normalized = key.trim().toLowerCase();
    return THEME_ALIASES[normalized] || 'valentime';
}

function resolvePresetKey(key) {
    if (typeof key !== 'string') return 'pearl';
    const normalized = key.trim().toLowerCase();
    return PRESET_ALIASES[normalized] || 'pearl';
}

function resolveElement(target) {
    if (!target) return null;
    if (typeof target === 'string') return document.querySelector(target);
    if (target instanceof HTMLElement) return target;
    return null;
}

function detectWebGLSupport() {
    try {
        const canvas = document.createElement('canvas');
        const gl =
            canvas.getContext('webgl2', { alpha: true, antialias: true }) ||
            canvas.getContext('webgl', { alpha: true, antialias: true }) ||
            canvas.getContext('experimental-webgl');
        return Boolean(gl);
    } catch (_) {
        return false;
    }
}

function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function easeOutCubic(t) {
    const inv = 1 - clamp(t, 0, 1);
    return 1 - inv * inv * inv;
}

/* ==========================================================================
   CRITICALLY DAMPED SPRING-DAMPER (Frame-Rate Independent 60Hz / 120Hz+)
   Implicit analytical integration — unconditionally stable for any dt
   ========================================================================== */
function createSpring(initial = 0) {
    return { x: initial, v: 0 };
}

function stepSpring(spring, target, omega, dt) {
    const f = 1.0 + 2.0 * dt * omega;
    const oo = omega * omega;
    const hoo = dt * oo;
    const hhoo = dt * hoo;
    const detInv = 1.0 / (f + hhoo);
    const detX = f * spring.x + dt * spring.v + hhoo * target;
    const detV = spring.v + hoo * (target - spring.x);
    spring.x = detX * detInv;
    spring.v = detV * detInv;
    return spring.x;
}

function wrapAngleNearZero(angle) {
    const twoPi = Math.PI * 2;
    let a = ((angle + Math.PI) % twoPi + twoPi) % twoPi - Math.PI;
    return a;
}

/* ==========================================================================
   CUSTOM BLENDER CYCLES 3-SOFTBOX STUDIO CYCLORAMA HDRI (PMREMGenerator)
   Warm champagne overhead softbox, rosy blush left bounce, cool pearl right
   fill, crisp golden rim strip, and warm alabaster cyclorama gradient dome
   ========================================================================== */
function createBlenderStudioEnvironment(renderer, blurSigma = 0.03, themeKey = 'valentime') {
    const themeSpec = STUDIO_THEMES[resolveThemeKey(themeKey)] || STUDIO_THEMES.valentime;
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();

    // 1. Studio cyclorama dome with authentic Blender Cycles negative-fill contrast
    // (deep warm studio flags between bright softboxes create dramatic metallic & ceramic shading!)
    const domeGeo = new THREE.SphereGeometry(28, 32, 24);
    const pos = domeGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cFloor = new THREE.Color(themeSpec.dome.floor);
    const cHorizon = new THREE.Color(themeSpec.dome.horizon);
    const cZenith = new THREE.Color(themeSpec.dome.zenith);
    const tmpCol = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
        const ny = clamp(pos.getY(i) / 28, -1, 1);
        if (ny < 0) {
            tmpCol.copy(cHorizon).lerp(cFloor, Math.pow(-ny, 0.65));
        } else {
            tmpCol.copy(cHorizon).lerp(cZenith, Math.pow(ny, 0.72));
        }
        colors[i * 3] = tmpCol.r;
        colors[i * 3 + 1] = tmpCol.g;
        colors[i * 3 + 2] = tmpCol.b;
    }
    domeGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const domeMat = new THREE.MeshBasicMaterial({
        vertexColors: true,
        side: THREE.BackSide
    });
    envScene.add(new THREE.Mesh(domeGeo, domeMat));

    // Helper for softbox studio light panels with realistic feathered diffuser edge
    const softboxCanvas = document.createElement('canvas');
    softboxCanvas.width = 128;
    softboxCanvas.height = 128;
    const sCtx = softboxCanvas.getContext('2d');
    if (sCtx) {
        const g = sCtx.createRadialGradient(64, 64, 14, 64, 64, 64);
        g.addColorStop(0.0, 'rgba(255,255,255,1.0)');
        g.addColorStop(0.62, 'rgba(255,255,255,0.92)');
        g.addColorStop(0.86, 'rgba(255,255,255,0.32)');
        g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
        sCtx.fillStyle = g;
        sCtx.fillRect(0, 0, 128, 128);
    }
    const softboxAlpha = new THREE.CanvasTexture(softboxCanvas);
    const panelGeo = new THREE.PlaneGeometry(1, 1);

    const addSoftbox = (hex, intensity, position, scale) => {
        const mat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(hex).multiplyScalar(intensity),
            alphaMap: softboxAlpha,
            transparent: true,
            side: THREE.DoubleSide
        });
        const mesh = new THREE.Mesh(panelGeo, mat);
        mesh.position.set(position[0], position[1], position[2]);
        mesh.scale.set(scale[0], scale[1], 1);
        mesh.lookAt(0, 0, 0);
        envScene.add(mesh);
    };

    for (const box of themeSpec.softboxes) {
        addSoftbox(box.hex, box.intensity, box.pos, box.scale);
    }

    const envRT = pmrem.fromScene(envScene, blurSigma);

    // Clean disposal of temporary studio geometry/materials
    envScene.traverse((obj) => {
        if (obj.isMesh) {
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) obj.material.dispose();
        }
    });
    softboxAlpha.dispose();
    pmrem.dispose();

    return envRT;
}

/* ==========================================================================
   PROCEDURAL PBR CANVAS TEXTURES (Cached once at startup)
   1. Heart porcelain/pearl micro-grain bump + satin roughness map
   2. Anisotropic brushed-gold bump + roughness map
   3. Translucent crimson velvet rose petal botanical vein texture
   ========================================================================== */
function createHeartPBRMaps() {
    const size = 256;
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bCtx = bumpCanvas.getContext('2d');

    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = size;
    roughCanvas.height = size;
    const rCtx = roughCanvas.getContext('2d');

    if (!bCtx || !rCtx) return { bumpMap: null, roughnessMap: null };

    const bImg = bCtx.createImageData(size, size);
    const rImg = rCtx.createImageData(size, size);
    const bData = bImg.data;
    const rData = rImg.data;

    for (let y = 0; y < size; y++) {
        const ny = (y / size) * Math.PI * 2;
        for (let x = 0; x < size; x++) {
            const nx = (x / size) * Math.PI * 2;
            const silk =
                Math.sin(nx * 5 + Math.cos(ny * 4)) * 0.34 +
                Math.cos(ny * 6 - Math.sin(nx * 5)) * 0.32 +
                Math.sin((nx + ny) * 10) * 0.16;
            const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
            const grain = (hash - Math.floor(hash) - 0.5) * 0.22;

            const idx = (y * size + x) * 4;
            const bVal = clamp(Math.round(128 + (silk + grain) * 38), 0, 255);
            bData[idx] = bVal;
            bData[idx + 1] = bVal;
            bData[idx + 2] = bVal;
            bData[idx + 3] = 255;

            // Keep roughness modulation subtle (234..255) so preset scalar roughness stays exact
            const rVal = clamp(Math.round(244 + (silk * 0.5 + grain) * 16), 226, 255);
            rData[idx] = rVal;
            rData[idx + 1] = rVal;
            rData[idx + 2] = rVal;
            rData[idx + 3] = 255;
        }
    }
    bCtx.putImageData(bImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(3, 3);

    const roughnessMap = new THREE.CanvasTexture(roughCanvas);
    roughnessMap.wrapS = THREE.RepeatWrapping;
    roughnessMap.wrapT = THREE.RepeatWrapping;
    roughnessMap.repeat.set(3, 3);

    return { bumpMap, roughnessMap };
}

function createBrushedGoldMaps() {
    const w = 512;
    const h = 128;
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = w;
    bumpCanvas.height = h;
    const bCtx = bumpCanvas.getContext('2d');

    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = w;
    roughCanvas.height = h;
    const rCtx = roughCanvas.getContext('2d');

    if (!bCtx || !rCtx) return { bumpMap: null, roughnessMap: null };

    // Anisotropic circumferential metal brushing streaks
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, w, h);
    rCtx.fillStyle = '#ebebeb';
    rCtx.fillRect(0, 0, w, h);

    for (let i = 0; i < 420; i++) {
        const y = (i * 0.6180339887 % 1) * h;
        const hash = Math.sin(i * 91.7 + 13.3) * 43758.5453;
        const frac = hash - Math.floor(hash);
        const shade = Math.round(108 + frac * 44);
        const rShade = Math.round(220 + frac * 35);
        const alpha = 0.14 + frac * 0.22;

        bCtx.fillStyle = `rgba(${shade},${shade},${shade},${alpha})`;
        bCtx.fillRect(0, y, w, 1 + (i % 2));

        rCtx.fillStyle = `rgba(${rShade},${rShade},${rShade},${alpha * 0.85})`;
        rCtx.fillRect(0, y, w, 1);
    }

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(6, 2);

    const roughnessMap = new THREE.CanvasTexture(roughCanvas);
    roughnessMap.wrapS = THREE.RepeatWrapping;
    roughnessMap.wrapT = THREE.RepeatWrapping;
    roughnessMap.repeat.set(6, 2);

    return { bumpMap, roughnessMap };
}

function createPetalTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Deep ruby stem base -> velvety couture crimson -> luminous translucent rose tip
    const grad = ctx.createLinearGradient(0, size, 0, 0);
    grad.addColorStop(0.0, '#5a000b');
    grad.addColorStop(0.24, '#9c0314');
    grad.addColorStop(0.62, '#d40a1e');
    grad.addColorStop(0.88, '#f03e56');
    grad.addColorStop(1.0, '#ff7d90');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle botanical veins fanning gracefully from base to rim
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = -5; i <= 5; i++) {
        const spread = i / 5;
        ctx.beginPath();
        ctx.moveTo(size * 0.5 + spread * 14, size * 0.98);
        ctx.bezierCurveTo(
            size * 0.5 + spread * 46,
            size * 0.68,
            size * 0.5 + spread * 88,
            size * 0.36,
            size * 0.5 + spread * 112,
            size * 0.04
        );
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(92, 0, 14, 0.16)' : 'rgba(255, 168, 182, 0.14)';
        ctx.lineWidth = i === 0 ? 2.2 : 1.4;
        ctx.stroke();
    }
    ctx.restore();

    // Soft radial translucent highlight near petal edges
    const rimGrad = ctx.createRadialGradient(size * 0.5, size * 0.52, size * 0.15, size * 0.5, size * 0.45, size * 0.58);
    rimGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.0)');
    rimGrad.addColorStop(0.75, 'rgba(255, 190, 200, 0.08)');
    rimGrad.addColorStop(1.0, 'rgba(255, 218, 224, 0.24)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(0, 0, size, size);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
}

/* ==========================================================================
   FAKE SUBSURFACE SCATTERING (SSS) & WARM FRESNEL RADIANCE SHADER HOOK
   Injected cleanly right before ACESFilmic tonemapping in linear space
   ========================================================================== */
function injectSSSShader(material, initialColor, initialIntensity) {
    const uniforms = {
        uSSSColor: { value: new THREE.Color(initialColor) },
        uSSSIntensity: { value: initialIntensity },
        uPulseGlow: { value: 0.0 }
    };

    material.userData.sssUniforms = uniforms;
    material.customProgramCacheKey = () => 'valentime-cycles-sss-v2';

    material.onBeforeCompile = (shader) => {
        shader.uniforms.uSSSColor = uniforms.uSSSColor;
        shader.uniforms.uSSSIntensity = uniforms.uSSSIntensity;
        shader.uniforms.uPulseGlow = uniforms.uPulseGlow;

        shader.fragmentShader = shader.fragmentShader
            .replace(
                '#include <common>',
                `#include <common>
                uniform vec3 uSSSColor;
                uniform float uSSSIntensity;
                uniform float uPulseGlow;`
            )
            .replace(
                '#include <tonemapping_fragment>',
                `{
                    vec3 sssN = normalize( normal );
                    vec3 sssV = normalize( vViewPosition );
                    float sssFresnel = pow( 1.0 - clamp( abs( dot( sssN, sssV ) ), 0.0, 1.0 ), 2.45 );
                    float sssWrap = clamp( dot( sssN, normalize( vec3( 0.42, 0.58, 0.70 ) ) ) * 0.5 + 0.5, 0.0, 1.0 );
                    float sssBack = clamp( dot( -sssN, normalize( vec3( -0.5, 0.4, -0.75 ) ) ) * 0.5 + 0.5, 0.0, 1.0 );
                    vec3 sssGlow = uSSSColor * ( sssFresnel * ( 0.48 + 0.34 * sssWrap + 0.28 * sssBack ) * uSSSIntensity + uPulseGlow * ( 0.26 + 0.74 * sssFresnel ) );
                    gl_FragColor.rgb += sssGlow;
                }
                #include <tonemapping_fragment>`
            );
    };

    return uniforms;
}

/* ==========================================================================
   SCULPTED CYCLES-GRADE LUXURY JEWELRY 3D HEART GEOMETRY
   Plumper, fuller shoulders & soft rounded bottom tip (zero pinched tip!)
   with strictly outward analytical normals & zero seam
   ========================================================================== */
function evaluateHeartPoint(u, v, out) {
    const su = Math.sin(u);
    const cu = Math.cos(u);

    // Fuller luxury jewelry heart silhouette — softer, rounder bottom tip & lush lobes
    const rawX = 14.85 * su * su * su + 1.9 * su;
    const rawY =
        13.05 * cu -
        3.95 * Math.cos(2 * u) -
        1.12 * Math.cos(3 * u) -
        0.32 * Math.cos(4 * u);

    const hx = rawX / 16.0;
    const hy = (rawY + 1.95) / 16.0;
    const cy = -0.05;

    const cv = Math.cos(v); // 0 at front/back poles, 1 at outer rim
    const sv = Math.sin(v); // -1 back center, +1 front center
    const s2 = cv * cv;
    const s4 = s2 * s2;

    const x = hx * cv;
    const y = cy + (hy - cy) * cv;

    // Lush Blender Subsurf cushion volume — fuller upper lobes, graceful soft taper at tip
    const upperFullness = 0.5 + 0.5 * cu;
    const tipSoftTaper = Math.pow(0.5 - 0.5 * cu, 2.0);
    const baseDepth = 0.62;
    const localDepth = baseDepth * (1.0 + s4 * (0.11 * upperFullness - 0.12 * tipSoftTaper));

    // Pillowed cushion profile: C^infinity smooth everywhere, sculptural from all 360° angles
    const z = localDepth * sv * (1.0 + 0.25 * s2);

    out.set(x, y, z);
    return out;
}

function createSculptedHeartGeometry(uSegs = 136, vSegs = 60) {
    const geom = new THREE.BufferGeometry();
    const cols = uSegs + 1;
    const rows = vSegs + 1;
    const vertexCount = cols * rows;

    const positions = new Float32Array(vertexCount * 3);
    const normals = new Float32Array(vertexCount * 3);
    const uvs = new Float32Array(vertexCount * 2);

    const p = new THREE.Vector3();
    const pu = new THREE.Vector3();
    const pv = new THREE.Vector3();
    const pNeg = new THREE.Vector3();
    const n = new THREE.Vector3();

    const epsU = 0.0022;
    const epsV = 0.0022;

    let ptr3 = 0;
    let ptr2 = 0;

    for (let iv = 0; iv <= vSegs; iv++) {
        const vf = iv / vSegs;
        const v = -Math.PI * 0.5 + vf * Math.PI;
        const isBackPole = iv === 0;
        const isFrontPole = iv === vSegs;

        for (let iu = 0; iu <= uSegs; iu++) {
            const uf = iu / uSegs;
            const u = uf * Math.PI * 2;

            evaluateHeartPoint(u, v, p);
            positions[ptr3] = p.x;
            positions[ptr3 + 1] = p.y;
            positions[ptr3 + 2] = p.z;

            if (isBackPole) {
                n.set(0, 0, -1);
            } else if (isFrontPole) {
                n.set(0, 0, 1);
            } else {
                evaluateHeartPoint(u + epsU, v, pu);
                evaluateHeartPoint(u - epsU, v, pNeg);
                pu.sub(pNeg);

                const vPlus = Math.min(Math.PI * 0.5 - 1e-4, v + epsV);
                const vMinus = Math.max(-Math.PI * 0.5 + 1e-4, v - epsV);
                evaluateHeartPoint(u, vPlus, pv);
                evaluateHeartPoint(u, vMinus, pNeg);
                pv.sub(pNeg);

                // Strictly outward normal: pv x pu
                n.crossVectors(pv, pu);
                if (n.lengthSq() < 1e-12) {
                    n.set(p.x, p.y, p.z).normalize();
                } else {
                    n.normalize();
                }
            }

            normals[ptr3] = n.x;
            normals[ptr3 + 1] = n.y;
            normals[ptr3 + 2] = n.z;

            uvs[ptr2] = p.x * 0.46 + 0.5;
            uvs[ptr2 + 1] = p.y * 0.48 + 0.5;

            ptr3 += 3;
            ptr2 += 2;
        }
    }

    const indices = [];
    for (let iv = 0; iv < vSegs; iv++) {
        for (let iu = 0; iu < uSegs; iu++) {
            const a = iv * cols + iu;
            const b = a + 1;
            const c = (iv + 1) * cols + iu;
            const d = c + 1;

            if (iv > 0) indices.push(a, c, b);
            if (iv < vSegs - 1) indices.push(b, c, d);
        }
    }

    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeBoundingSphere();
    return geom;
}

/* ==========================================================================
   DELICATE 3D BRUSHED-GOLD KINTSUGI VEINS HUGGING FRONT & BACK OF HEART
   ========================================================================== */
function createKintsugiVeinsGroup(goldMat, rubyMat) {
    const group = new THREE.Group();

    const buildSurfaceRibbon = (uvPath, radius, zOffset) => {
        const pts = [];
        const tmp = new THREE.Vector3();
        for (let i = 0; i < uvPath.length; i++) {
            const [u, v] = uvPath[i];
            evaluateHeartPoint(u, v, tmp);
            const signZ = tmp.z >= 0 ? 1 : -1;
            pts.push(new THREE.Vector3(tmp.x * 1.005, tmp.y * 1.005, tmp.z + signZ * zOffset));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const geo = new THREE.TubeGeometry(curve, 52, radius, 10, false);
        return new THREE.Mesh(geo, goldMat);
    };

    // Graceful asymmetric Kintsugi vein sweeping across convex front dome
    const frontMainPath = [
        [Math.PI * 1.56, 0.34],
        [Math.PI * 1.60, 0.68],
        [Math.PI * 1.54, 1.04],
        [Math.PI * 1.46, 1.36],
        [Math.PI * 0.56, 1.42],
        [Math.PI * 0.52, 1.06],
        [Math.PI * 0.48, 0.66],
        [Math.PI * 0.44, 0.34]
    ];

    const frontBranchPath = [
        [Math.PI * 0.56, 1.42],
        [Math.PI * 0.86, 1.18],
        [Math.PI * 0.95, 0.84],
        [Math.PI * 1.02, 0.50]
    ];

    // Matching sculptural back Kintsugi vein for 360° drag inspection!
    const backPath = [
        [Math.PI * 0.44, -0.36],
        [Math.PI * 0.52, -0.84],
        [Math.PI * 1.50, -1.32],
        [Math.PI * 1.60, -0.78],
        [Math.PI * 1.56, -0.36]
    ];

    group.add(buildSurfaceRibbon(frontMainPath, 0.0085, 0.0065));
    group.add(buildSurfaceRibbon(frontBranchPath, 0.0065, 0.006));
    group.add(buildSurfaceRibbon(backPath, 0.008, 0.0065));

    // Refined bezel-set faceted ruby clasp at Kintsugi junction
    const claspPos = evaluateHeartPoint(Math.PI * 0.56, 1.42, new THREE.Vector3());
    const claspRing = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.0095, 14, 28), goldMat);
    claspRing.position.set(claspPos.x, claspPos.y, claspPos.z + 0.011);
    group.add(claspRing);

    const claspGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 1), rubyMat);
    claspGem.scale.set(1.0, 1.0, 0.68);
    claspGem.position.set(claspPos.x, claspPos.y, claspPos.z + 0.016);
    group.add(claspGem);

    return group;
}

/* ==========================================================================
   MULTI-BEVEL FLUTED 3D BAROQUE GOLDEN OVAL HALO + FILIGREE CROWN + FROSTED RING
   ========================================================================== */
function createFlutedOvalRingGeometry(rx, ry, baseRadius, radialBoost, fluteAmp = 0.08, uSegs = 136, vSegs = 24) {
    const geom = new THREE.BufferGeometry();
    const cols = vSegs + 1;
    const rows = uSegs + 1;
    const positions = new Float32Array(rows * cols * 3);
    const normals = new Float32Array(rows * cols * 3);
    const uvs = new Float32Array(rows * cols * 2);
    const indices = [];

    const center = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const normal2D = new THREE.Vector3();
    const binormal = new THREE.Vector3(0, 0, 1);

    let ptr3 = 0;
    let ptr2 = 0;
    for (let i = 0; i <= uSegs; i++) {
        const uf = i / uSegs;
        const t = uf * Math.PI * 2;
        const ct = Math.cos(t);
        const st = Math.sin(t);

        center.set(rx * ct, ry * st, 0);
        tangent.set(-rx * st, ry * ct, 0).normalize();
        normal2D.set(tangent.y, -tangent.x, 0).normalize();

        const crownSwell = Math.pow(Math.abs(st), 4) * radialBoost;
        const sideSwell = Math.pow(Math.abs(ct), 6) * (radialBoost * 0.45);
        const organicWave = Math.sin(t * 16) * (baseRadius * 0.055);
        const rBase = baseRadius + crownSwell + sideSwell + organicWave;

        for (let j = 0; j <= vSegs; j++) {
            const vf = j / vSegs;
            const phi = vf * Math.PI * 2;
            const cPhi = Math.cos(phi);
            const sPhi = Math.sin(phi);

            // Multi-bevel triple-reeded Baroque cross-section fluting!
            const fluting = 1.0 + Math.cos(phi * 3.0) * fluteAmp;
            const rLocal = rBase * fluting;

            positions[ptr3] = center.x + normal2D.x * (cPhi * rLocal);
            positions[ptr3 + 1] = center.y + normal2D.y * (cPhi * rLocal);
            positions[ptr3 + 2] = center.z + sPhi * (rLocal * 1.24);

            const nx = normal2D.x * cPhi + binormal.x * sPhi;
            const ny = normal2D.y * cPhi + binormal.y * sPhi;
            const nz = normal2D.z * cPhi + binormal.z * sPhi;
            const len = Math.hypot(nx, ny, nz) || 1;
            normals[ptr3] = nx / len;
            normals[ptr3 + 1] = ny / len;
            normals[ptr3 + 2] = nz / len;

            uvs[ptr2] = uf * 4.0;
            uvs[ptr2 + 1] = vf;

            ptr3 += 3;
            ptr2 += 2;
        }
    }

    for (let i = 0; i < uSegs; i++) {
        for (let j = 0; j < vSegs; j++) {
            const a = i * cols + j;
            const b = (i + 1) * cols + j;
            const c = (i + 1) * cols + (j + 1);
            const d = i * cols + (j + 1);
            indices.push(a, b, d);
            indices.push(b, c, d);
        }
    }

    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
}

function createBaroqueHaloGroup(goldMat, champagneMat, pearlMat, rubyMat, frostedRingMat) {
    const group = new THREE.Group();
    const rx = 1.40;
    const ry = 1.78;

    // 1. Primary multi-bevel fluted 24K brushed-gold Baroque oval frame
    const outerRing = new THREE.Mesh(
        createFlutedOvalRingGeometry(rx, ry, 0.046, 0.028, 0.1, 136, 24),
        goldMat
    );
    group.add(outerRing);

    // 2. Iridescent frosted-glass inner mirror bezel ring
    const frostedRing = new THREE.Mesh(
        createFlutedOvalRingGeometry(rx - 0.085, ry - 0.09, 0.026, 0.006, 0.0, 112, 16),
        frostedRingMat
    );
    frostedRing.position.z = -0.03;
    group.add(frostedRing);

    // 3. Delicate inner champagne-gold filigree ring
    const innerRing = new THREE.Mesh(
        createFlutedOvalRingGeometry(rx - 0.15, ry - 0.16, 0.015, 0.004, 0.04, 112, 12),
        champagneMat
    );
    innerRing.position.z = -0.065;
    group.add(innerRing);

    // 4. Soft studio contact-shadow / translucent peach-pearl radial aura plane behind heart
    const auraCanvas = document.createElement('canvas');
    auraCanvas.width = 256;
    auraCanvas.height = 256;
    const aCtx = auraCanvas.getContext('2d');
    if (aCtx) {
        // Upper opal studio mist
        const g1 = aCtx.createRadialGradient(128, 108, 12, 128, 126, 122);
        g1.addColorStop(0.0, 'rgba(255, 252, 248, 0.78)');
        g1.addColorStop(0.45, 'rgba(236, 241, 252, 0.44)');
        g1.addColorStop(0.78, 'rgba(242, 222, 228, 0.24)');
        g1.addColorStop(1.0, 'rgba(243, 236, 233, 0.0)');
        aCtx.fillStyle = g1;
        aCtx.fillRect(0, 0, 256, 256);

        // Subtle warm studio shadow halo nestled just behind lower heart contour
        const g2 = aCtx.createRadialGradient(128, 152, 6, 128, 152, 68);
        g2.addColorStop(0.0, 'rgba(138, 86, 78, 0.18)');
        g2.addColorStop(0.55, 'rgba(182, 126, 116, 0.08)');
        g2.addColorStop(1.0, 'rgba(182, 126, 116, 0.0)');
        aCtx.fillStyle = g2;
        aCtx.fillRect(0, 0, 256, 256);
    }
    const auraTex = new THREE.CanvasTexture(auraCanvas);
    const auraGeo = new THREE.CircleGeometry(1.0, 64);
    auraGeo.scale(rx - 0.16, ry - 0.17, 1);
    const auraMat = new THREE.MeshBasicMaterial({
        map: auraTex,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
        side: THREE.DoubleSide
    });
    const auraMesh = new THREE.Mesh(auraGeo, auraMat);
    auraMesh.position.z = -0.66;
    group.add(auraMesh);
    group.userData.auraMat = auraMat;

    // 5. Ornate Sculpted Baroque Crown Scrollwork at Top Finial
    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, ry + 0.05, 0.02);

    const petalGeo = new THREE.SphereGeometry(0.095, 22, 16);
    const centerCrest = new THREE.Mesh(petalGeo, goldMat);
    centerCrest.scale.set(0.68, 1.52, 0.48);
    centerCrest.position.set(0, 0.135, 0);
    crownGroup.add(centerCrest);

    const scrollSpecs = [
        { x: -0.155, y: 0.055, z: -0.01, sx: 0.56, sy: 1.15, sz: 0.42, rz: 0.64, mat: goldMat },
        { x: 0.155, y: 0.055, z: -0.01, sx: 0.56, sy: 1.15, sz: 0.42, rz: -0.64, mat: goldMat },
        { x: -0.30, y: -0.035, z: -0.02, sx: 0.38, sy: 0.84, sz: 0.34, rz: 1.06, mat: champagneMat },
        { x: 0.30, y: -0.035, z: -0.02, sx: 0.38, sy: 0.84, sz: 0.34, rz: -1.06, mat: champagneMat }
    ];
    for (const s of scrollSpecs) {
        const m = new THREE.Mesh(petalGeo, s.mat);
        m.scale.set(s.sx, s.sy, s.sz);
        m.position.set(s.x, s.y, s.z);
        m.rotation.z = s.rz;
        crownGroup.add(m);
    }

    // Filigree curved gold scroll tendrils flanking the crown
    const buildCrownTendril = (dir) => {
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(dir * 0.12, -0.04, 0.025),
            new THREE.Vector3(dir * 0.28, 0.08, 0.03),
            new THREE.Vector3(dir * 0.42, -0.02, 0.015),
            new THREE.Vector3(dir * 0.36, -0.10, 0.005)
        ]);
        return new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.015, 8, false), goldMat);
    };
    crownGroup.add(buildCrownTendril(-1));
    crownGroup.add(buildCrownTendril(1));

    // Faceted crown ruby cabochon + gold bezel + summit pearl
    const topBezel = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.013, 12, 28), goldMat);
    topBezel.scale.set(1.0, 1.15, 1.0);
    topBezel.position.set(0, 0.052, 0.048);
    crownGroup.add(topBezel);

    const topRuby = new THREE.Mesh(new THREE.OctahedronGeometry(0.056, 2), rubyMat);
    topRuby.scale.set(1.0, 1.18, 0.72);
    topRuby.position.set(0, 0.052, 0.058);
    crownGroup.add(topRuby);

    const topPearl = new THREE.Mesh(new THREE.SphereGeometry(0.038, 18, 14), pearlMat);
    topPearl.position.set(0, 0.28, 0.01);
    crownGroup.add(topPearl);

    group.add(crownGroup);

    // 6. Bottom Baroque Finial & Cardinal/Diagonal Studs
    const bottomDrop = new THREE.Mesh(petalGeo, goldMat);
    bottomDrop.scale.set(0.54, 1.04, 0.46);
    bottomDrop.position.set(0, -ry - 0.085, 0.01);
    group.add(bottomDrop);

    const bottomRuby = new THREE.Mesh(new THREE.OctahedronGeometry(0.044, 2), rubyMat);
    bottomRuby.position.set(0, -ry - 0.03, 0.054);
    group.add(bottomRuby);

    const studAngles = [
        0, Math.PI,
        Math.PI * 0.23, Math.PI * 0.77,
        Math.PI * 1.23, Math.PI * 1.77
    ];
    const studGeo = new THREE.SphereGeometry(0.036, 18, 14);
    for (let i = 0; i < studAngles.length; i++) {
        const a = studAngles[i];
        const isCardinal = i < 2;
        const stud = new THREE.Mesh(studGeo, isCardinal ? goldMat : pearlMat);
        const s = isCardinal ? 1.28 : 0.82;
        stud.scale.set(s, s, s * 0.85);
        stud.position.set(rx * Math.cos(a), ry * Math.sin(a), 0.048);
        group.add(stud);
    }

    return group;
}

/* ==========================================================================
   CUPPED BOTANICAL 3D VELVET ROSE PETAL GEOMETRY (For Ambient InstancedMesh)
   ========================================================================== */
function createCurvedRosePetalGeometry() {
    const uSegs = 12;
    const vSegs = 14;
    const geom = new THREE.BufferGeometry();
    const cols = uSegs + 1;
    const rows = vSegs + 1;

    const positions = new Float32Array(rows * cols * 3);
    const uvs = new Float32Array(rows * cols * 2);
    const indices = [];

    let ptr3 = 0;
    let ptr2 = 0;

    for (let iv = 0; iv <= vSegs; iv++) {
        const v = iv / vSegs;
        const baseWidth = Math.sin(Math.pow(v, 0.65) * Math.PI * 0.95);

        for (let iu = 0; iu <= uSegs; iu++) {
            const u = (iu / uSegs) * 2 - 1;
            const absU = Math.abs(u);

            const topNotch = v > 0.72 ? (1.0 - absU * absU) * (v - 0.72) * 0.24 : 0;

            const x = u * baseWidth * 0.175;
            const y = (v - 0.46) * 0.36 - topNotch * 0.24;

            // Organic deep botanical cup + graceful backward curled lip + micro edge ruffle
            const cup = (1.0 - u * u) * Math.sin(v * Math.PI) * 0.056;
            const lipCurl = Math.pow(v, 2.8) * -0.068;
            const edgeRuffle = Math.sin(u * Math.PI * 1.5) * Math.pow(v, 2.0) * 0.014;
            const twist = u * v * 0.018;
            const z = cup + lipCurl + edgeRuffle + twist;

            positions[ptr3] = x;
            positions[ptr3 + 1] = y;
            positions[ptr3 + 2] = z;

            uvs[ptr2] = iu / uSegs;
            uvs[ptr2 + 1] = v;

            ptr3 += 3;
            ptr2 += 2;
        }
    }

    for (let iv = 0; iv < vSegs; iv++) {
        for (let iu = 0; iu < uSegs; iu++) {
            const a = iv * cols + iu;
            const b = a + 1;
            const c = (iv + 1) * cols + iu;
            const d = c + 1;
            indices.push(a, b, c);
            indices.push(b, d, c);
        }
    }

    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
}

/* ==========================================================================
   HEART STAGE CONTROLLER (Hero & Keepsake Blender Cycles 3D Studio Viewports)
   ========================================================================== */
class HeartStage {
    constructor(canvas, options) {
        this.canvas = canvas;
        this.kind = options.kind;
        this.reducedMotion = options.reducedMotion;
        this.shared = options.shared;
        this.isVisible = true;
        this.disposed = false;

        // Critically damped 120Hz springs for buttery motion
        this.pointerSpringX = createSpring(0);
        this.pointerSpringY = createSpring(0);
        this.pointerTargetX = 0;
        this.pointerTargetY = 0;

        this.scrollSpring = createSpring(0);
        this.audioSpring = createSpring(0);

        // 360° interactive drag-to-spin state with inertial glide & gentle home settle
        this.isDragging = false;
        this.dragPointerId = null;
        this.lastDragX = 0;
        this.lastDragY = 0;
        this.lastDragTime = 0;
        this.dragYaw = 0;
        this.dragPitch = 0;
        this.spinVelY = 0;
        this.spinVelX = 0;
        this.idleSinceDrag = 99;
        this.yawSpring = createSpring(0);
        this.pitchSpring = createSpring(0);

        // Pulse & Shockwave state
        this.pulseTime = -1;
        this.pulseEnergy = 0;
        this.shockwaveAge = -1;
        this.heartScaleSpring = createSpring(1.0);

        // Smooth 550ms ease-out PBR material transition state
        this.morphDuration = 0.55;
        this.morphElapsed = this.morphDuration;

        // Live 3-Theme Studio Lighting state + lazy PMREM environment cache
        const initialThemeKey = resolveThemeKey(options.initialTheme || 'valentime');
        const initialThemeCfg = (STUDIO_THEMES[initialThemeKey] || STUDIO_THEMES.valentime).heart;
        this.currentThemeKey = initialThemeKey;
        this.themeMorphDuration = 0.52;
        this.themeMorphElapsed = this.themeMorphDuration;
        this.fromTheme = this._cloneThemeState(initialThemeCfg);
        this.currentTheme = this._cloneThemeState(initialThemeCfg);
        this.targetTheme = this._cloneThemeState(initialThemeCfg);
        this.envCache = new Map();
        this._tmpRimColor = new THREE.Color();

        // Renderer — Blender Cycles ACES Filmic studio pipeline
        this.renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            preserveDrawingBuffer: false
        });
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = initialThemeCfg.exposure;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

        this.scene = new THREE.Scene();

        // Bake & cache initial theme's Blender Cycles 3-Softbox Studio Cyclorama HDRI
        const initEnvRT = this._getOrCreateEnv(initialThemeKey);
        this.scene.environment = initEnvRT.texture;
        this.scene.environmentIntensity = initialThemeCfg.envIntensity;

        // Camera
        this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 45);
        this.camera.position.set(0, 0.02, 7.2);

        // Studio Lighting Rig (Warm Champagne Key + Blush Rim + Gold Fill + Crimson Bounce)
        this.keyLight = new THREE.DirectionalLight(initialThemeCfg.keyColor, initialThemeCfg.keyIntensity);
        this.keyLight.position.set(3.4, 4.8, 5.4);
        this.scene.add(this.keyLight);

        this.rimLight = new THREE.PointLight(initialThemeCfg.rimColor, initialThemeCfg.rimIntensity, 16, 1.55);
        this.rimLight.position.set(-3.4, 2.5, -3.5);
        this.scene.add(this.rimLight);

        this.fillLight = new THREE.PointLight(initialThemeCfg.fillColor, initialThemeCfg.fillIntensity, 14, 1.55);
        this.fillLight.position.set(3.1, -2.1, 2.9);
        this.scene.add(this.fillLight);

        this.bounceLight = new THREE.PointLight(0xda0000, initialThemeCfg.bounceIntensity, 10, 1.75);
        this.bounceLight.position.set(0, -2.9, 1.9);
        this.scene.add(this.bounceLight);

        this.pulseLight = new THREE.PointLight(0xffe09c, 0.0, 11, 1.5);
        this.pulseLight.position.set(0, 0.15, 2.6);
        this.scene.add(this.pulseLight);

        this.rootGroup = new THREE.Group();
        this.scene.add(this.rootGroup);

        // Anisotropic Brushed-Gold & Luxury Jewelry Materials
        this.goldMat = new THREE.MeshPhysicalMaterial({
            color: 0xeac06c,
            metalness: 0.95,
            roughness: 0.17,
            clearcoat: 0.7,
            clearcoatRoughness: 0.09,
            bumpMap: this.shared.goldMaps.bumpMap,
            bumpScale: 0.0045,
            roughnessMap: this.shared.goldMaps.roughnessMap,
            envMapIntensity: 1.5
        });

        this.champagneMat = new THREE.MeshPhysicalMaterial({
            color: 0xf5dfae,
            metalness: 0.9,
            roughness: 0.22,
            clearcoat: 0.55,
            bumpMap: this.shared.goldMaps.bumpMap,
            bumpScale: 0.0035,
            envMapIntensity: 1.35
        });

        this.frostedRingMat = new THREE.MeshPhysicalMaterial({
            color: 0xfcf6f2,
            metalness: 0.04,
            roughness: 0.26,
            clearcoat: 1.0,
            clearcoatRoughness: 0.08,
            iridescence: 0.65,
            iridescenceIOR: 1.36,
            transparent: true,
            opacity: 0.62,
            envMapIntensity: 1.3
        });

        this.pearlAccentMat = new THREE.MeshPhysicalMaterial({
            color: 0xfdf5ee,
            metalness: 0.06,
            roughness: 0.11,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05,
            iridescence: 0.82,
            iridescenceIOR: 1.35,
            envMapIntensity: 1.4
        });

        this.rubyMat = new THREE.MeshPhysicalMaterial({
            color: 0xd9000d,
            metalness: 0.06,
            roughness: 0.06,
            clearcoat: 1.0,
            clearcoatRoughness: 0.03,
            emissive: 0x5c000a,
            emissiveIntensity: 0.36,
            envMapIntensity: 1.5
        });

        // 1. Upgraded Multi-Bevel Fluted Baroque Golden Oval Halo
        this.haloGroup = createBaroqueHaloGroup(
            this.goldMat,
            this.champagneMat,
            this.pearlAccentMat,
            this.rubyMat,
            this.frostedRingMat
        );
        this.auraMat = this.haloGroup.userData.auraMat || null;
        if (this.auraMat) {
            this.auraMat.color.setHex(initialThemeCfg.auraColor);
            this.auraMat.opacity = initialThemeCfg.auraOpacity;
        }
        this.rootGroup.add(this.haloGroup);

        // 2. Sculpted Cycles-Grade 3D Heart + Procedural PBR Maps + SSS Fresnel Shader
        const initialKey = resolvePresetKey(options.initialMaterial || 'pearl');
        const initialPreset = MATERIAL_PRESETS[initialKey] || MATERIAL_PRESETS.pearl;
        this.targetPresetKey = initialKey;
        this.fromPreset = this._clonePresetState(initialPreset);
        this.currentPreset = this._clonePresetState(initialPreset);
        this.targetPreset = this._clonePresetState(initialPreset);

        this.heartMat = new THREE.MeshPhysicalMaterial({
            color: initialPreset.color,
            metalness: initialPreset.metalness,
            roughness: initialPreset.roughness,
            clearcoat: initialPreset.clearcoat,
            clearcoatRoughness: initialPreset.clearcoatRoughness,
            iridescence: initialPreset.iridescence,
            iridescenceIOR: initialPreset.iridescenceIOR,
            sheen: initialPreset.sheen,
            sheenColor: new THREE.Color(initialPreset.sheenColor),
            sheenRoughness: initialPreset.sheenRoughness,
            transmission: initialPreset.transmission,
            thickness: initialPreset.thickness,
            ior: initialPreset.ior,
            attenuationColor: new THREE.Color(initialPreset.attenuationColor),
            attenuationDistance: 1.65,
            emissive: new THREE.Color(initialPreset.emissive),
            emissiveIntensity: initialPreset.emissiveIntensity,
            envMapIntensity: initialPreset.envMapIntensity,
            bumpMap: this.shared.heartMaps.bumpMap,
            bumpScale: 0.0045,
            roughnessMap: this.shared.heartMaps.roughnessMap
        });

        // Inject Blender Cycles-style SSS Fresnel edge radiance shader hook
        this.sssUniforms = injectSSSShader(
            this.heartMat,
            initialPreset.sssColor,
            initialPreset.sssIntensity
        );

        this.veinMat = new THREE.MeshPhysicalMaterial({
            color: initialPreset.veinColor,
            metalness: 0.96,
            roughness: 0.13,
            clearcoat: 0.88,
            bumpMap: this.shared.goldMaps.bumpMap,
            bumpScale: 0.003,
            envMapIntensity: 1.55
        });

        this.heartCoreMat = new THREE.MeshBasicMaterial({
            color: initialPreset.coreColor,
            transparent: true,
            opacity: initialPreset.coreOpacity,
            depthWrite: false
        });

        this.heartPivot = new THREE.Group();
        this.heartPivot.position.set(0, 0.02, 0.16);
        this.heartPivot.scale.setScalar(0.95);
        this.rootGroup.add(this.heartPivot);

        this.heartMesh = new THREE.Mesh(this.shared.heartGeometry, this.heartMat);
        this.heartPivot.add(this.heartMesh);

        this.heartCoreMesh = new THREE.Mesh(this.shared.heartGeometry, this.heartCoreMat);
        this.heartCoreMesh.scale.setScalar(0.68);
        this.heartCoreMesh.visible = true; // Keep visible during shader precompile
        this.heartPivot.add(this.heartCoreMesh);

        this.kintsugiGroup = createKintsugiVeinsGroup(this.veinMat, this.rubyMat);
        this.heartPivot.add(this.kintsugiGroup);

        // 3. Expanding 3D Golden Halo Shockwave Ring (sleek filigree halo — stays cleanly inside portal)
        this.shockwaveGroup = new THREE.Group();
        this.shockwaveGroup.position.set(0, 0.02, 0.24);
        this.rootGroup.add(this.shockwaveGroup);

        this.shockwavePrimaryMat = new THREE.MeshPhysicalMaterial({
            color: 0xefc062,
            metalness: 0.94,
            roughness: 0.14,
            clearcoat: 1.0,
            emissive: 0xd9962e,
            emissiveIntensity: 0.82,
            transparent: true,
            opacity: 0.0,
            depthWrite: false
        });
        this.shockwavePrimary = new THREE.Mesh(
            new THREE.TorusGeometry(1.0, 0.015, 16, 80),
            this.shockwavePrimaryMat
        );
        this.shockwaveGroup.add(this.shockwavePrimary);

        this.shockwaveAuraMat = new THREE.MeshPhysicalMaterial({
            color: 0xffe2a8,
            metalness: 0.7,
            roughness: 0.2,
            emissive: 0xf4c26b,
            emissiveIntensity: 0.65,
            transparent: true,
            opacity: 0.0,
            depthWrite: false
        });
        this.shockwaveAura = new THREE.Mesh(
            new THREE.TorusGeometry(0.84, 0.0075, 12, 72),
            this.shockwaveAuraMat
        );
        this.shockwaveGroup.add(this.shockwaveAura);
        this.shockwaveGroup.visible = true; // visible during compile

        // 4. Orbiting 3D Luminous Pearls with Subtle Depth Shimmer
        this.orbitGroup = new THREE.Group();
        this.rootGroup.add(this.orbitGroup);
        this.orbiters = [];
        const orbiterCount = 12;
        for (let i = 0; i < orbiterCount; i++) {
            const isGold = i % 3 === 0;
            const radius = isGold ? 0.03 + (i % 2) * 0.014 : 0.042 + (i % 3) * 0.013;
            const mesh = new THREE.Mesh(
                this.shared.pearlSphereGeometry,
                isGold ? this.goldMat : this.pearlAccentMat
            );
            mesh.scale.setScalar(radius);
            this.orbitGroup.add(mesh);

            this.orbiters.push({
                mesh,
                baseRadius: radius,
                angle: (i / orbiterCount) * Math.PI * 2,
                speed: (0.2 + (i % 4) * 0.055) * (i % 2 === 0 ? 1 : -0.84),
                rx: 1.08 + (i % 3) * 0.18,
                ry: 1.26 + ((i + 1) % 3) * 0.2,
                rz: 0.44 + (i % 4) * 0.14,
                tiltX: -0.42 + (i % 5) * 0.21,
                bobPhase: i * 1.18
            });
        }

        // 5. Swirling 3D Micro-Hearts & Golden Stardust Burst Pool
        this.burstGroup = new THREE.Group();
        this.scene.add(this.burstGroup);
        this.sparkles = [];
        const sparkleCount = 32;
        for (let i = 0; i < sparkleCount; i++) {
            const isHeartSpark = i % 3 === 0;
            const mat =
                i % 4 === 0 ? this.rubyMat : i % 2 === 0 ? this.goldMat : this.pearlAccentMat;
            const mesh = new THREE.Mesh(
                isHeartSpark ? this.shared.miniHeartGeometry : this.shared.sparkleGeometry,
                mat
            );
            mesh.visible = i < 3; // Leave 3 visible during precompile to warm all burst shaders
            this.burstGroup.add(mesh);
            this.sparkles.push({
                mesh,
                active: false,
                age: 0,
                life: 1.2,
                baseScale: isHeartSpark ? 0.088 : 0.052,
                vx: 0,
                vy: 0,
                vz: 0,
                swirl: (i % 2 === 0 ? 1 : -1) * (1.2 + (i % 4) * 0.4),
                rx: 0,
                ry: 0,
                rz: 0
            });
        }

        this._bindPointerEvents();
        this.resize();

        // Zero-stutter GPU shader precompilation at init!
        this.renderer.compile(this.scene, this.camera);

        // Restore rest visibility after shader warmup
        this.heartCoreMesh.visible = initialPreset.coreOpacity > 0.01;
        this.shockwaveGroup.visible = false;
        for (let i = 0; i < this.sparkles.length; i++) {
            this.sparkles[i].mesh.visible = false;
        }
    }

    _clonePresetState(p) {
        return {
            color: new THREE.Color(p.color),
            metalness: p.metalness,
            roughness: p.roughness,
            clearcoat: p.clearcoat,
            clearcoatRoughness: p.clearcoatRoughness,
            iridescence: p.iridescence,
            iridescenceIOR: p.iridescenceIOR,
            sheen: p.sheen,
            sheenColor: new THREE.Color(p.sheenColor),
            sheenRoughness: p.sheenRoughness,
            transmission: p.transmission,
            thickness: p.thickness,
            ior: p.ior,
            attenuationColor: new THREE.Color(p.attenuationColor),
            emissive: new THREE.Color(p.emissive),
            emissiveIntensity: p.emissiveIntensity,
            envMapIntensity: p.envMapIntensity,
            sssColor: new THREE.Color(p.sssColor),
            sssIntensity: p.sssIntensity,
            coreColor: new THREE.Color(p.coreColor),
            coreOpacity: p.coreOpacity,
            veinColor: new THREE.Color(p.veinColor),
            rimColor: new THREE.Color(p.rimColor),
            bounceColor: new THREE.Color(p.bounceColor)
        };
    }

    _cloneThemeState(t) {
        return {
            exposure: t.exposure,
            envIntensity: t.envIntensity,
            keyColor: new THREE.Color(t.keyColor),
            keyIntensity: t.keyIntensity,
            rimColor: new THREE.Color(t.rimColor),
            rimIntensity: t.rimIntensity,
            fillColor: new THREE.Color(t.fillColor),
            fillIntensity: t.fillIntensity,
            bounceIntensity: t.bounceIntensity,
            auraColor: new THREE.Color(t.auraColor),
            auraOpacity: t.auraOpacity
        };
    }

    _getOrCreateEnv(themeKey) {
        const key = resolveThemeKey(themeKey);
        if (this.envCache.has(key)) return this.envCache.get(key);
        const rt = createBlenderStudioEnvironment(this.renderer, 0.03, key);
        this.envCache.set(key, rt);
        return rt;
    }

    setTheme(themeKey) {
        const canonical = resolveThemeKey(themeKey);
        const themeCfg = (STUDIO_THEMES[canonical] || STUDIO_THEMES.valentime).heart;
        this.currentThemeKey = canonical;
        this.fromTheme = this._cloneThemeState(this.currentTheme);
        this.targetTheme = this._cloneThemeState(themeCfg);
        this.themeMorphElapsed = 0;

        const envRT = this._getOrCreateEnv(canonical);
        this.scene.environment = envRT.texture;
    }

    setMaterial(presetKey) {
        const canonical = resolvePresetKey(presetKey);
        const preset = MATERIAL_PRESETS[canonical] || MATERIAL_PRESETS.pearl;
        this.targetPresetKey = canonical;
        this.fromPreset = this._clonePresetState(this.currentPreset);
        this.targetPreset = this._clonePresetState(preset);
        this.morphElapsed = 0;
    }

    setExternalPointer(nx, ny) {
        if (!this.isDragging) {
            this.pointerTargetX = clamp(nx, -1, 1);
            this.pointerTargetY = clamp(ny, -1, 1);
        }
    }

    pulse() {
        this.pulseTime = 0;
        this.pulseEnergy = 1.0;
        this.shockwaveAge = 0;
        this.shockwaveGroup.visible = true;
        this.shockwaveGroup.scale.setScalar(0.58);
        this.shockwaveGroup.rotation.set(0.18, -0.14, 0);

        // Give the heart an exciting elastic spring velocity impulse!
        this.heartScaleSpring.v += 3.2;

        // Launch 32 swirling 3D micro-hearts & golden stardust particles
        for (let i = 0; i < this.sparkles.length; i++) {
            const sp = this.sparkles[i];
            const theta = (i / this.sparkles.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
            const phi = (Math.random() - 0.32) * Math.PI * 0.72;
            const speed = 1.7 + Math.random() * 2.15;

            sp.active = true;
            sp.age = 0;
            sp.life = 1.05 + Math.random() * 0.55;
            sp.vx = Math.cos(theta) * Math.cos(phi) * speed;
            sp.vy = Math.sin(phi) * speed + 0.92;
            sp.vz = (Math.sin(theta) * 0.65 + 0.48) * speed * 0.65;
            sp.rx = (Math.random() - 0.5) * 7.5;
            sp.ry = (Math.random() - 0.5) * 7.5;
            sp.rz = (Math.random() - 0.5) * 6.0;

            sp.mesh.position.set(
                (Math.random() - 0.5) * 0.24,
                (Math.random() - 0.5) * 0.24,
                0.28 + (Math.random() - 0.5) * 0.16
            );
            sp.mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
            sp.mesh.scale.setScalar(sp.baseScale);
            sp.mesh.visible = true;
        }
    }

    _bindPointerEvents() {
        const host = this.canvas.parentElement || this.canvas;
        this._host = host;

        this._onPointerDown = (e) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            this.isDragging = true;
            this.dragPointerId = e.pointerId;
            this.lastDragX = e.clientX;
            this.lastDragY = e.clientY;
            this.lastDragTime = performance.now();
            this.spinVelY = 0;
            this.spinVelX = 0;
            this.idleSinceDrag = 0;
            // Sync drag position from current visual spring so pickup never jumps
            this.dragYaw = this.yawSpring.x;
            this.dragPitch = this.pitchSpring.x;
        };

        this._onPointerMove = (e) => {
            const rect = host.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
                const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
                this.pointerTargetX = clamp(nx, -1, 1);
                this.pointerTargetY = clamp(ny, -1, 1);
            }

            if (this.isDragging && (this.dragPointerId === null || e.pointerId === this.dragPointerId)) {
                const now = performance.now();
                const dtDrag = Math.max(0.004, Math.min(0.05, (now - this.lastDragTime) / 1000));
                const dx = e.clientX - this.lastDragX;
                const dy = e.clientY - this.lastDragY;
                this.lastDragX = e.clientX;
                this.lastDragY = e.clientY;
                this.lastDragTime = now;

                const sensitivity = Math.PI * 2 / Math.max(rect.width || 280, 220);
                const dYaw = dx * sensitivity * 1.15;
                const dPitch = dy * sensitivity * 0.58;

                // Full unrestricted 360°+ horizontal spin!
                this.dragYaw += dYaw;
                this.dragPitch = clamp(this.dragPitch + dPitch, -0.78, 0.78);

                // Track angular velocity for silky inertial throw on release
                const instVelY = clamp(dYaw / dtDrag, -14, 14);
                const instVelX = clamp(dPitch / dtDrag, -6, 6);
                this.spinVelY = lerp(this.spinVelY, instVelY, 0.45);
                this.spinVelX = lerp(this.spinVelX, instVelX, 0.45);
                this.idleSinceDrag = 0;
            }
        };

        this._onPointerUp = (e) => {
            if (!this.isDragging) return;
            if (this.dragPointerId !== null && e.pointerId !== this.dragPointerId) return;
            this.isDragging = false;
            this.dragPointerId = null;
            this.idleSinceDrag = 0;
        };

        this._onPointerLeave = () => {
            if (!this.isDragging) {
                this.pointerTargetX = 0;
                this.pointerTargetY = 0;
            }
        };

        host.addEventListener('pointerdown', this._onPointerDown, { passive: true });
        host.addEventListener('pointerleave', this._onPointerLeave, { passive: true });
        window.addEventListener('pointermove', this._onPointerMove, { passive: true });
        window.addEventListener('pointerup', this._onPointerUp, { passive: true });
        window.addEventListener('pointercancel', this._onPointerUp, { passive: true });
    }

    resize() {
        if (this.disposed) return;
        const rect = this.canvas.getBoundingClientRect();
        const w = Math.max(1, Math.round(rect.width || this.canvas.clientWidth || 280));
        const h = Math.max(1, Math.round(rect.height || this.canvas.clientHeight || 350));

        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setSize(w, h, false);

        const aspect = w / h;
        this.camera.aspect = aspect;
        const baseZ = aspect < 0.78 ? (6.9 / Math.max(aspect, 0.56)) * 0.78 : 7.15;
        this.camera.position.z = clamp(baseZ, 6.85, 8.7);
        this.camera.updateProjectionMatrix();
    }

    update(dt, elapsed, audioPlaying, scrollProgress) {
        if (this.disposed || !this.isVisible) return;

        // 1. Smooth 550ms ease-out PBR Material + SSS transition
        if (this.morphElapsed < this.morphDuration) {
            this.morphElapsed = Math.min(this.morphDuration, this.morphElapsed + dt);
            const t = easeOutCubic(this.morphElapsed / this.morphDuration);
            const from = this.fromPreset;
            const tgt = this.targetPreset;
            const cur = this.currentPreset;

            cur.color.copy(from.color).lerp(tgt.color, t);
            cur.sheenColor.copy(from.sheenColor).lerp(tgt.sheenColor, t);
            cur.attenuationColor.copy(from.attenuationColor).lerp(tgt.attenuationColor, t);
            cur.emissive.copy(from.emissive).lerp(tgt.emissive, t);
            cur.sssColor.copy(from.sssColor).lerp(tgt.sssColor, t);
            cur.coreColor.copy(from.coreColor).lerp(tgt.coreColor, t);
            cur.veinColor.copy(from.veinColor).lerp(tgt.veinColor, t);
            cur.rimColor.copy(from.rimColor).lerp(tgt.rimColor, t);
            cur.bounceColor.copy(from.bounceColor).lerp(tgt.bounceColor, t);

            cur.metalness = lerp(from.metalness, tgt.metalness, t);
            cur.roughness = lerp(from.roughness, tgt.roughness, t);
            cur.clearcoat = lerp(from.clearcoat, tgt.clearcoat, t);
            cur.clearcoatRoughness = lerp(from.clearcoatRoughness, tgt.clearcoatRoughness, t);
            cur.iridescence = lerp(from.iridescence, tgt.iridescence, t);
            cur.iridescenceIOR = lerp(from.iridescenceIOR, tgt.iridescenceIOR, t);
            cur.sheen = lerp(from.sheen, tgt.sheen, t);
            cur.sheenRoughness = lerp(from.sheenRoughness, tgt.sheenRoughness, t);
            cur.transmission = lerp(from.transmission, tgt.transmission, t);
            cur.thickness = lerp(from.thickness, tgt.thickness, t);
            cur.ior = lerp(from.ior, tgt.ior, t);
            cur.emissiveIntensity = lerp(from.emissiveIntensity, tgt.emissiveIntensity, t);
            cur.envMapIntensity = lerp(from.envMapIntensity, tgt.envMapIntensity, t);
            cur.sssIntensity = lerp(from.sssIntensity, tgt.sssIntensity, t);
            cur.coreOpacity = lerp(from.coreOpacity, tgt.coreOpacity, t);
        }

        // 1b. Smooth 520ms ease-out Studio Theme lighting & exposure transition
        if (this.themeMorphElapsed < this.themeMorphDuration) {
            this.themeMorphElapsed = Math.min(this.themeMorphDuration, this.themeMorphElapsed + dt);
            const tt = easeOutCubic(this.themeMorphElapsed / this.themeMorphDuration);
            const fT = this.fromTheme;
            const gT = this.targetTheme;
            const cT = this.currentTheme;

            cT.exposure = lerp(fT.exposure, gT.exposure, tt);
            cT.envIntensity = lerp(fT.envIntensity, gT.envIntensity, tt);
            cT.keyColor.copy(fT.keyColor).lerp(gT.keyColor, tt);
            cT.keyIntensity = lerp(fT.keyIntensity, gT.keyIntensity, tt);
            cT.rimColor.copy(fT.rimColor).lerp(gT.rimColor, tt);
            cT.rimIntensity = lerp(fT.rimIntensity, gT.rimIntensity, tt);
            cT.fillColor.copy(fT.fillColor).lerp(gT.fillColor, tt);
            cT.fillIntensity = lerp(fT.fillIntensity, gT.fillIntensity, tt);
            cT.bounceIntensity = lerp(fT.bounceIntensity, gT.bounceIntensity, tt);
            cT.auraColor.copy(fT.auraColor).lerp(gT.auraColor, tt);
            cT.auraOpacity = lerp(fT.auraOpacity, gT.auraOpacity, tt);
        }

        const cur = this.currentPreset;
        const thm = this.currentTheme;

        // 2. Critically damped audio breath & double-beat elastic pulse
        const audioLevel = stepSpring(this.audioSpring, audioPlaying ? 1.0 : 0.0, 5.0, dt);
        const audioBreath = audioLevel * (0.5 + 0.5 * Math.sin(elapsed * 3.1));

        let beatAmp = 0;
        if (this.pulseTime >= 0) {
            this.pulseTime += dt;
            const t = this.pulseTime;
            if (t < 0.92) {
                const beat1 = Math.exp(-t * 6.2) * Math.sin(t * 20.5);
                const beat2 =
                    t > 0.165
                        ? Math.exp(-(t - 0.165) * 7.2) * Math.sin((t - 0.165) * 18.0) * 0.58
                        : 0;
                beatAmp = (beat1 + beat2) * 0.17;
                this.pulseEnergy = Math.max(0, Math.pow(1.0 - t / 0.92, 1.35));
            } else {
                this.pulseTime = -1;
                this.pulseEnergy = 0;
            }
        }
        const elasticScale = stepSpring(this.heartScaleSpring, 1.0 + beatAmp, 16.0, dt);

        // Apply morphed PBR + SSS uniforms
        this.heartMat.color.copy(cur.color);
        this.heartMat.metalness = cur.metalness;
        this.heartMat.roughness = cur.roughness;
        this.heartMat.clearcoat = cur.clearcoat;
        this.heartMat.clearcoatRoughness = cur.clearcoatRoughness;
        this.heartMat.iridescence = cur.iridescence;
        this.heartMat.iridescenceIOR = cur.iridescenceIOR;
        this.heartMat.sheen = cur.sheen;
        this.heartMat.sheenColor.copy(cur.sheenColor);
        this.heartMat.sheenRoughness = cur.sheenRoughness;
        this.heartMat.transmission = cur.transmission;
        this.heartMat.thickness = cur.thickness;
        this.heartMat.ior = cur.ior;
        this.heartMat.attenuationColor.copy(cur.attenuationColor);
        this.heartMat.emissive.copy(cur.emissive);
        this.heartMat.emissiveIntensity =
            cur.emissiveIntensity + audioBreath * 0.08 + this.pulseEnergy * 0.34;
        this.heartMat.envMapIntensity = cur.envMapIntensity + this.pulseEnergy * 0.42;

        if (this.sssUniforms) {
            this.sssUniforms.uSSSColor.value.copy(cur.sssColor);
            this.sssUniforms.uSSSIntensity.value = cur.sssIntensity + audioBreath * 0.12;
            this.sssUniforms.uPulseGlow.value = this.pulseEnergy * 0.65;
        }

        this.veinMat.color.copy(cur.veinColor);
        this.heartCoreMat.color.copy(cur.coreColor);
        this.heartCoreMat.opacity = cur.coreOpacity;
        this.heartCoreMesh.visible = cur.coreOpacity > 0.015;

        this.renderer.toneMappingExposure = thm.exposure;
        this.scene.environmentIntensity = thm.envIntensity;
        this.keyLight.color.copy(thm.keyColor);
        this.keyLight.intensity = thm.keyIntensity + this.pulseEnergy * 1.45;
        this.fillLight.color.copy(thm.fillColor);
        this.fillLight.intensity = thm.fillIntensity;

        this._tmpRimColor.copy(cur.rimColor).lerp(thm.rimColor, 0.48);
        this.rimLight.color.copy(this._tmpRimColor);
        this.rimLight.intensity = thm.rimIntensity;

        this.bounceLight.color.copy(cur.bounceColor);
        this.bounceLight.intensity = thm.bounceIntensity;
        this.pulseLight.intensity = this.pulseEnergy * 7.8 + audioBreath * 0.85;

        if (this.auraMat) {
            this.auraMat.color.copy(thm.auraColor);
            this.auraMat.opacity = thm.auraOpacity;
        }

        // 3. Expanding 3D Golden Halo Shockwave Ring update (bounded inside oval portal — zero edge clip!)
        if (this.shockwaveAge >= 0) {
            this.shockwaveAge += dt;
            const dur = 0.92;
            if (this.shockwaveAge >= dur) {
                this.shockwaveAge = -1;
                this.shockwaveGroup.visible = false;
            } else {
                const p = this.shockwaveAge / dur;
                const eased = easeOutCubic(p);
                const scale = lerp(0.58, 1.38, eased);
                this.shockwaveGroup.scale.setScalar(scale);
                this.shockwaveGroup.rotation.z = p * 0.55;
                this.shockwaveGroup.rotation.x = 0.22 * (1 - p);
                this.shockwaveAura.scale.setScalar(lerp(0.88, 1.08, eased));

                const fade = p < 0.14 ? p / 0.14 : Math.pow(1.0 - (p - 0.14) / 0.86, 1.85);
                this.shockwavePrimaryMat.opacity = fade * 0.9;
                this.shockwaveAuraMat.opacity = fade * 0.62;
            }
        }

        // 4. Critically damped pointer/scroll/360°-drag inertial physics
        const px = stepSpring(this.pointerSpringX, this.pointerTargetX, 7.5, dt);
        const py = stepSpring(this.pointerSpringY, this.pointerTargetY, 7.5, dt);
        const smoothScroll = stepSpring(this.scrollSpring, scrollProgress, 6.5, dt);

        if (!this.isDragging) {
            this.idleSinceDrag += dt;
            // Inertial spin glide after release
            if (Math.abs(this.spinVelY) > 0.005 || Math.abs(this.spinVelX) > 0.005) {
                this.dragYaw += this.spinVelY * dt;
                this.dragPitch = clamp(this.dragPitch + this.spinVelX * dt, -0.78, 0.78);
                const decay = Math.exp(-dt * 2.8);
                this.spinVelY *= decay;
                this.spinVelX *= decay;
            }

            // After 1.15s idle glide, wrap smoothly modulo 2π and glide home to hero angle
            if (this.idleSinceDrag > 1.15 && Math.abs(this.spinVelY) < 0.45) {
                const wrappedYaw = wrapAngleNearZero(this.dragYaw);
                if (Math.abs(wrappedYaw - this.dragYaw) > 0.001) {
                    const delta = wrappedYaw - this.dragYaw;
                    this.dragYaw = wrappedYaw;
                    this.yawSpring.x += delta;
                }
                this.dragYaw = lerp(this.dragYaw, 0, 1 - Math.exp(-dt * 2.8));
                this.dragPitch = lerp(this.dragPitch, 0, 1 - Math.exp(-dt * 3.0));
            }
        }

        const dragOmega = this.isDragging ? 22.0 : 8.5;
        const smoothDragYaw = stepSpring(this.yawSpring, this.dragYaw, dragOmega, dt);
        const smoothDragPitch = stepSpring(this.pitchSpring, this.dragPitch, dragOmega, dt);

        const motionMult = this.reducedMotion ? 0.14 : 1.0;
        const idleYaw = Math.sin(elapsed * 0.58) * 0.22 * motionMult;
        const idlePitch = Math.cos(elapsed * 0.45) * 0.068 * motionMult;
        const idleFloatY = Math.sin(elapsed * 1.15) * 0.062 * motionMult;
        const scrollYaw = this.kind === 'hero' ? smoothScroll * 0.52 : 0;

        // Baroque portal responds gently while heart itself spins full 360°!
        this.rootGroup.rotation.y = px * 0.2 + Math.sin(smoothDragYaw) * 0.14 + scrollYaw * 0.32;
        this.rootGroup.rotation.x = py * 0.13 + smoothDragPitch * 0.25;
        this.rootGroup.position.y = idleFloatY;

        this.haloGroup.rotation.y =
            Math.sin(elapsed * 0.4 + 0.8) * 0.1 * motionMult - px * 0.075;
        this.haloGroup.rotation.x = Math.cos(elapsed * 0.34) * 0.048 * motionMult;

        const audioScale = 1.0 + audioBreath * 0.022;
        const sX = 0.95 * (1.0 + (elasticScale - 1.0) * 1.08) * audioScale;
        const sY = 0.95 * (1.0 + (elasticScale - 1.0) * 0.94) * audioScale;
        const sZ = 0.95 * (1.0 + (elasticScale - 1.0) * 1.16) * audioScale;

        this.heartPivot.rotation.y = idleYaw + px * 0.32 + smoothDragYaw + scrollYaw * 0.38;
        this.heartPivot.rotation.x = idlePitch + py * 0.2 + smoothDragPitch;
        this.heartPivot.rotation.z = Math.sin(elapsed * 0.52) * 0.03 * motionMult;
        this.heartPivot.scale.set(sX, sY, sZ);

        // 5. Orbiting 3D Pearls with Depth Shimmer
        for (let i = 0; i < this.orbiters.length; i++) {
            const o = this.orbiters[i];
            const ang = o.angle + elapsed * o.speed * motionMult;
            const ox = Math.cos(ang) * o.rx;
            const oyBase = Math.sin(ang) * o.ry;
            const ozBase = Math.sin(ang + o.bobPhase) * o.rz;

            const ct = Math.cos(o.tiltX);
            const st = Math.sin(o.tiltX);
            const finalY = oyBase * ct - ozBase * st;
            const finalZ = oyBase * st + ozBase * ct;
            o.mesh.position.set(ox, finalY, finalZ);

            // Subtle luminous shimmer as pearls pass forward through studio key light
            const depthShimmer = 1.0 + clamp(finalZ, -0.5, 0.7) * 0.16 + Math.sin(elapsed * 2.5 + o.bobPhase) * 0.07;
            o.mesh.scale.setScalar(o.baseRadius * depthShimmer);
        }

        // 6. Swirling 3D Micro-Hearts & Golden Stardust Burst update
        for (let i = 0; i < this.sparkles.length; i++) {
            const sp = this.sparkles[i];
            if (!sp.active) continue;
            sp.age += dt;
            if (sp.age >= sp.life) {
                sp.active = false;
                sp.mesh.visible = false;
                continue;
            }
            const progress = sp.age / sp.life;
            const drag = Math.exp(-dt * 2.0);
            sp.vx *= drag;
            sp.vy = sp.vy * drag - 1.45 * dt;
            sp.vz *= drag;

            // Gentle helical swirl around vertical axis
            const cosS = Math.cos(sp.swirl * dt);
            const sinS = Math.sin(sp.swirl * dt);
            const nvx = sp.vx * cosS - sp.vz * sinS;
            const nvz = sp.vx * sinS + sp.vz * cosS;
            sp.vx = nvx;
            sp.vz = nvz;

            sp.mesh.position.x += sp.vx * dt;
            sp.mesh.position.y += sp.vy * dt;
            sp.mesh.position.z += sp.vz * dt;

            sp.mesh.rotation.x += sp.rx * dt;
            sp.mesh.rotation.y += sp.ry * dt;
            sp.mesh.rotation.z += sp.rz * dt;

            const env =
                progress < 0.14
                    ? progress / 0.14
                    : Math.pow(1.0 - (progress - 0.14) / 0.86, 1.5);
            sp.mesh.scale.setScalar(Math.max(0.001, sp.baseScale * env * 1.18));
        }

        // Gentle living studio softbox drift
        this.keyLight.position.x = 3.4 + Math.sin(elapsed * 0.42) * 0.65 * motionMult;
        this.rimLight.position.y = 2.5 + Math.cos(elapsed * 0.48) * 0.48 * motionMult;

        this.renderer.render(this.scene, this.camera);
    }

    dispose() {
        if (this.disposed) return;
        this.disposed = true;
        if (this._host) {
            this._host.removeEventListener('pointerdown', this._onPointerDown);
            this._host.removeEventListener('pointerleave', this._onPointerLeave);
        }
        window.removeEventListener('pointermove', this._onPointerMove);
        window.removeEventListener('pointerup', this._onPointerUp);
        window.removeEventListener('pointercancel', this._onPointerUp);

        this.scene.traverse((obj) => {
            if (obj.isMesh && obj.material) {
                if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
                else obj.material.dispose();
            }
        });
        if (this.envCache) {
            this.envCache.forEach((rt) => rt.dispose());
            this.envCache.clear();
        }
        this.renderer.dispose();
    }
}

/* ==========================================================================
   WIND-REACTIVE CUPPED 3D VELVET ROSE PETALS & GOLDEN STARDUST (#bg-canvas)
   Botanical translucent crimson vein map + aerodynamic flutter + pointer vortex
   ========================================================================== */
class AmbientPetalsStage {
    constructor(canvas, options) {
        this.canvas = canvas;
        this.reducedMotion = options.reducedMotion;
        this.shared = options.shared;
        this.disposed = false;

        this.scrollSpring = createSpring(0);
        this.pointerSpringX = createSpring(0);
        this.pointerSpringY = createSpring(0);
        this.pointerTargetX = 0;
        this.pointerTargetY = 0;
        this.pointerWorldX = 999;
        this.pointerWorldY = 999;
        this.pointerActive = 0;

        const initialThemeKey = resolveThemeKey(options.initialTheme || 'valentime');
        const initialAmb = (STUDIO_THEMES[initialThemeKey] || STUDIO_THEMES.valentime).ambient;
        this.currentThemeKey = initialThemeKey;
        this.themeMorphDuration = 0.52;
        this.themeMorphElapsed = this.themeMorphDuration;
        this.fromTheme = this._cloneAmbientTheme(initialAmb);
        this.currentTheme = this._cloneAmbientTheme(initialAmb);
        this.targetTheme = this._cloneAmbientTheme(initialAmb);
        this.envCache = new Map();

        this.renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = initialAmb.exposure;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

        this.scene = new THREE.Scene();

        const initEnvRT = this._getOrCreateEnv(initialThemeKey);
        this.scene.environment = initEnvRT.texture;
        this.scene.environmentIntensity = initialAmb.envIntensity;

        this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 45);
        this.camera.position.set(0, 0, 9.2);

        this.keyLight = new THREE.DirectionalLight(initialAmb.keyColor, initialAmb.keyIntensity);
        this.keyLight.position.set(4, 6, 7);
        this.scene.add(this.keyLight);

        this.rimLight = new THREE.DirectionalLight(initialAmb.rimColor, initialAmb.rimIntensity);
        this.rimLight.position.set(-5, -2, 3);
        this.scene.add(this.rimLight);

        this.ambientLight = new THREE.AmbientLight(initialAmb.ambientColor, initialAmb.ambientIntensity);
        this.scene.add(this.ambientLight);

        const isMobile = window.innerWidth < 768;
        this.petalCount = isMobile ? 22 : 36;
        this.moteCount = isMobile ? 16 : 26;

        // 1. Botanical Translucent Crimson 3D Velvet Rose Petals
        this.petalMat = new THREE.MeshPhysicalMaterial({
            color: initialAmb.petalColor,
            map: this.shared.petalTex,
            roughness: 0.52,
            metalness: 0.02,
            sheen: 0.95,
            sheenColor: new THREE.Color(initialAmb.petalSheenColor),
            sheenRoughness: 0.42,
            clearcoat: 0.22,
            clearcoatRoughness: 0.36,
            emissive: new THREE.Color(initialAmb.petalEmissive),
            emissiveIntensity: initialAmb.petalEmissiveIntensity,
            side: THREE.DoubleSide
        });

        this.petalMesh = new THREE.InstancedMesh(
            this.shared.petalGeometry,
            this.petalMat,
            this.petalCount
        );
        this.petalMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

        // Subtle botanical shade tints multiplying the crimson vein gradient texture
        const tints = [
            new THREE.Color(0xffffff),
            new THREE.Color(0xf6dfe2),
            new THREE.Color(0xffd0d8),
            new THREE.Color(0xebd2d6),
            new THREE.Color(0xffe6eb)
        ];

        this.petals = [];
        for (let i = 0; i < this.petalCount; i++) {
            this.petalMesh.setColorAt(i, tints[i % tints.length]);
            this.petals.push({
                x: (Math.random() - 0.5) * 14.0,
                y: (Math.random() - 0.5) * 9.8,
                z: (Math.random() - 0.5) * 5.2 - 0.6,
                vx: 0,
                vy: 0,
                scale: 0.76 + Math.random() * 0.86,
                fallSpeed: 0.22 + Math.random() * 0.3,
                swayAmp: 0.48 + Math.random() * 0.72,
                swayFreq: 0.48 + Math.random() * 0.55,
                phase: Math.random() * Math.PI * 2,
                rx: Math.random() * Math.PI * 2,
                ry: Math.random() * Math.PI * 2,
                rz: Math.random() * Math.PI * 2,
                vrx: (Math.random() - 0.5) * 0.85,
                vry: (Math.random() - 0.5) * 1.05,
                vrz: (Math.random() - 0.5) * 0.65
            });
        }
        if (this.petalMesh.instanceColor) this.petalMesh.instanceColor.needsUpdate = true;
        this.scene.add(this.petalMesh);

        // 2. Floating 3D Champagne-Gold / Rose-Gold Pearl Dust Motes
        this.moteMat = new THREE.MeshPhysicalMaterial({
            color: initialAmb.moteColor,
            metalness: 0.9,
            roughness: 0.15,
            clearcoat: 0.82,
            emissive: initialAmb.moteEmissive,
            emissiveIntensity: initialAmb.moteEmissiveIntensity
        });

        this.moteMesh = new THREE.InstancedMesh(
            this.shared.sparkleGeometry,
            this.moteMat,
            this.moteCount
        );
        this.moteMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

        this.motes = [];
        for (let i = 0; i < this.moteCount; i++) {
            this.motes.push({
                x: (Math.random() - 0.5) * 13.5,
                y: (Math.random() - 0.5) * 9.2,
                z: (Math.random() - 0.5) * 4.5 - 0.8,
                riseSpeed: 0.08 + Math.random() * 0.14,
                phase: Math.random() * Math.PI * 2,
                scale: 0.022 + Math.random() * 0.028
            });
        }
        this.scene.add(this.moteMesh);

        this._dummy = new THREE.Object3D();

        this._onPointerMove = (e) => {
            if (window.innerWidth > 0 && window.innerHeight > 0) {
                const nx = (e.clientX / window.innerWidth) * 2 - 1;
                const ny = -((e.clientY / window.innerHeight) * 2 - 1);
                this.setExternalPointer(nx, -ny);
            }
        };
        window.addEventListener('pointermove', this._onPointerMove, { passive: true });

        this.resize();
        this.renderer.compile(this.scene, this.camera);
    }

    _cloneAmbientTheme(a) {
        return {
            exposure: a.exposure,
            envIntensity: a.envIntensity,
            keyColor: new THREE.Color(a.keyColor),
            keyIntensity: a.keyIntensity,
            rimColor: new THREE.Color(a.rimColor),
            rimIntensity: a.rimIntensity,
            ambientColor: new THREE.Color(a.ambientColor),
            ambientIntensity: a.ambientIntensity,
            petalColor: new THREE.Color(a.petalColor),
            petalSheenColor: new THREE.Color(a.petalSheenColor),
            petalEmissive: new THREE.Color(a.petalEmissive),
            petalEmissiveIntensity: a.petalEmissiveIntensity,
            moteColor: new THREE.Color(a.moteColor),
            moteEmissive: new THREE.Color(a.moteEmissive),
            moteEmissiveIntensity: a.moteEmissiveIntensity
        };
    }

    _getOrCreateEnv(themeKey) {
        const key = resolveThemeKey(themeKey);
        if (this.envCache.has(key)) return this.envCache.get(key);
        const rt = createBlenderStudioEnvironment(this.renderer, 0.05, key);
        this.envCache.set(key, rt);
        return rt;
    }

    setTheme(themeKey) {
        const canonical = resolveThemeKey(themeKey);
        const ambCfg = (STUDIO_THEMES[canonical] || STUDIO_THEMES.valentime).ambient;
        this.currentThemeKey = canonical;
        this.fromTheme = this._cloneAmbientTheme(this.currentTheme);
        this.targetTheme = this._cloneAmbientTheme(ambCfg);
        this.themeMorphElapsed = 0;

        const envRT = this._getOrCreateEnv(canonical);
        this.scene.environment = envRT.texture;
    }

    setExternalPointer(nx, ny) {
        this.pointerTargetX = clamp(nx, -1, 1);
        this.pointerTargetY = clamp(-ny, -1, 1); // convert screen-down ny -> world-up Y
        this.pointerActive = 1.0;
    }

    resize() {
        if (this.disposed) return;
        const w = Math.max(1, window.innerWidth || 1280);
        const h = Math.max(1, window.innerHeight || 800);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setSize(w, h, false);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();

        const vFov = (this.camera.fov * Math.PI) / 180;
        this.halfViewY = Math.tan(vFov * 0.5) * this.camera.position.z;
        this.halfViewX = this.halfViewY * this.camera.aspect;
        this.boundY = this.halfViewY + 1.45;
        this.boundX = this.halfViewX + 1.45;
    }

    update(dt, elapsed, audioPlaying, scrollProgress) {
        if (this.disposed) return;

        // Smooth 520ms Studio Theme transition for ambient lights, petals, and gold motes
        if (this.themeMorphElapsed < this.themeMorphDuration) {
            this.themeMorphElapsed = Math.min(this.themeMorphDuration, this.themeMorphElapsed + dt);
            const tt = easeOutCubic(this.themeMorphElapsed / this.themeMorphDuration);
            const fT = this.fromTheme;
            const gT = this.targetTheme;
            const cT = this.currentTheme;

            cT.exposure = lerp(fT.exposure, gT.exposure, tt);
            cT.envIntensity = lerp(fT.envIntensity, gT.envIntensity, tt);
            cT.keyColor.copy(fT.keyColor).lerp(gT.keyColor, tt);
            cT.keyIntensity = lerp(fT.keyIntensity, gT.keyIntensity, tt);
            cT.rimColor.copy(fT.rimColor).lerp(gT.rimColor, tt);
            cT.rimIntensity = lerp(fT.rimIntensity, gT.rimIntensity, tt);
            cT.ambientColor.copy(fT.ambientColor).lerp(gT.ambientColor, tt);
            cT.ambientIntensity = lerp(fT.ambientIntensity, gT.ambientIntensity, tt);
            cT.petalColor.copy(fT.petalColor).lerp(gT.petalColor, tt);
            cT.petalSheenColor.copy(fT.petalSheenColor).lerp(gT.petalSheenColor, tt);
            cT.petalEmissive.copy(fT.petalEmissive).lerp(gT.petalEmissive, tt);
            cT.petalEmissiveIntensity = lerp(fT.petalEmissiveIntensity, gT.petalEmissiveIntensity, tt);
            cT.moteColor.copy(fT.moteColor).lerp(gT.moteColor, tt);
            cT.moteEmissive.copy(fT.moteEmissive).lerp(gT.moteEmissive, tt);
            cT.moteEmissiveIntensity = lerp(fT.moteEmissiveIntensity, gT.moteEmissiveIntensity, tt);

            this.renderer.toneMappingExposure = cT.exposure;
            this.scene.environmentIntensity = cT.envIntensity;
            this.keyLight.color.copy(cT.keyColor);
            this.keyLight.intensity = cT.keyIntensity;
            this.rimLight.color.copy(cT.rimColor);
            this.rimLight.intensity = cT.rimIntensity;
            this.ambientLight.color.copy(cT.ambientColor);
            this.ambientLight.intensity = cT.ambientIntensity;
            this.petalMat.color.copy(cT.petalColor);
            this.petalMat.sheenColor.copy(cT.petalSheenColor);
            this.petalMat.emissive.copy(cT.petalEmissive);
            this.petalMat.emissiveIntensity = cT.petalEmissiveIntensity;
            this.moteMat.color.copy(cT.moteColor);
            this.moteMat.emissive.copy(cT.moteEmissive);
            this.moteMat.emissiveIntensity = cT.moteEmissiveIntensity;
        }

        const smoothScroll = stepSpring(this.scrollSpring, scrollProgress, 5.5, dt);
        const px = stepSpring(this.pointerSpringX, this.pointerTargetX, 6.0, dt);
        const py = stepSpring(this.pointerSpringY, this.pointerTargetY, 6.0, dt);
        this.pointerActive = Math.max(0, this.pointerActive - dt * 0.35);

        const worldCursorX = px * this.halfViewX;
        const worldCursorY = py * this.halfViewY;

        const speedMult = this.reducedMotion ? 0.12 : audioPlaying ? 1.18 : 1.0;
        const parallaxY = (smoothScroll - 0.5) * 1.6;
        const breezeX = px * 0.42;

        const dummy = this._dummy;
        const windRadius = 2.65;
        const windRadiusSq = windRadius * windRadius;

        for (let i = 0; i < this.petalCount; i++) {
            const p = this.petals[i];

            // Coupled aerodynamic flutter: lateral glide oscillation drives realistic bank angle
            const swayVel = Math.cos(elapsed * p.swayFreq + p.phase) * p.swayAmp;
            const flutterLift = Math.abs(swayVel) * 0.08;

            p.y -= Math.max(0.06, p.fallSpeed - flutterLift) * dt * speedMult;
            p.x += (swayVel * 0.28 + breezeX * 0.16) * dt * speedMult;

            // Gentle pointer/touch wind repulsion & swirl vortex!
            const drawY = p.y + parallaxY * (0.48 + (p.z + 3) * 0.12);
            if (this.pointerActive > 0.02 && !this.reducedMotion) {
                const dx = p.x - worldCursorX;
                const dy = drawY - worldCursorY;
                const distSq = dx * dx + dy * dy;
                if (distSq < windRadiusSq && distSq > 0.0004) {
                    const dist = Math.sqrt(distSq);
                    const falloff = (1.0 - dist / windRadius) * this.pointerActive;
                    const invD = 1.0 / dist;
                    // Radial push + gentle tangential vortex swirl
                    const push = falloff * 3.8 * dt;
                    p.vx += (dx * invD - dy * invD * 0.38) * push;
                    p.vy += (dy * invD + dx * invD * 0.38) * push;
                    p.rz += falloff * 2.2 * dt;
                }
            }

            // Viscous air damping on wind velocity
            const airDamp = Math.exp(-dt * 2.4);
            p.vx *= airDamp;
            p.vy *= airDamp;
            p.x += p.vx * dt;
            p.y += p.vy * dt;

            p.rx += p.vrx * dt * speedMult;
            p.ry += (p.vry + swayVel * 0.35) * dt * speedMult;
            p.rz += p.vrz * dt * speedMult;

            if (p.y < -this.boundY) {
                p.y = this.boundY + Math.random() * 1.1;
                p.x = (Math.random() - 0.5) * this.boundX * 2;
                p.vx = 0;
                p.vy = 0;
            }
            if (p.x > this.boundX) p.x = -this.boundX;
            if (p.x < -this.boundX) p.x = this.boundX;

            dummy.position.set(
                p.x + Math.sin(elapsed * p.swayFreq * 0.75 + p.phase) * 0.16,
                p.y + parallaxY * (0.48 + (p.z + 3) * 0.12),
                p.z
            );
            // Coupled bank tilt into the sway direction
            dummy.rotation.set(p.rx, p.ry, p.rz + swayVel * 0.25);
            dummy.scale.setScalar(p.scale);
            dummy.updateMatrix();
            this.petalMesh.setMatrixAt(i, dummy.matrix);
        }
        this.petalMesh.instanceMatrix.needsUpdate = true;

        for (let i = 0; i < this.moteCount; i++) {
            const m = this.motes[i];
            m.y += m.riseSpeed * dt * speedMult;
            if (m.y > this.boundY) {
                m.y = -this.boundY;
                m.x = (Math.random() - 0.5) * this.boundX * 2;
            }
            const twinkle = 0.65 + 0.35 * Math.sin(elapsed * 2.4 + m.phase);
            dummy.position.set(
                m.x + Math.sin(elapsed * 0.58 + m.phase) * 0.22,
                m.y + parallaxY * 0.68,
                m.z
            );
            dummy.rotation.set(elapsed * 0.6 + m.phase, elapsed * 0.8, 0);
            dummy.scale.setScalar(m.scale * twinkle);
            dummy.updateMatrix();
            this.moteMesh.setMatrixAt(i, dummy.matrix);
        }
        this.moteMesh.instanceMatrix.needsUpdate = true;

        this.camera.position.x = px * 0.24;
        this.camera.position.y = -parallaxY * 0.3 + py * 0.12;
        this.camera.lookAt(0, -parallaxY * 0.12, 0);

        this.renderer.render(this.scene, this.camera);
    }

    dispose() {
        if (this.disposed) return;
        this.disposed = true;
        window.removeEventListener('pointermove', this._onPointerMove);
        this.petalMat.dispose();
        this.moteMat.dispose();
        if (this.envCache) {
            this.envCache.forEach((rt) => rt.dispose());
            this.envCache.clear();
        }
        this.renderer.dispose();
    }
}

/* ==========================================================================
   MAIN ORCHESTRATOR — window.Valentime3D
   ========================================================================== */
const Valentime3D = (() => {
    const isSupported = detectWebGLSupport();

    let initialized = false;
    let rafId = null;
    let lastTimestamp = 0;
    let elapsed = 0;
    let currentMaterial = 'pearl';
    let currentTheme = 'valentime';
    let audioPlaying = false;
    let scrollProgress = 0;

    let bgStage = null;
    let heroStage = null;
    let keepsakeStage = null;
    let sharedResources = null;
    let intersectionObserver = null;
    let resizeObserver = null;
    let resizeTimer = null;

    const reducedMotionQuery = window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : { matches: false };

    function isReducedMotion() {
        return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
    }

    function buildSharedResources() {
        if (sharedResources) return sharedResources;
        sharedResources = {
            heartGeometry: createSculptedHeartGeometry(136, 60),
            miniHeartGeometry: createSculptedHeartGeometry(32, 16),
            pearlSphereGeometry: new THREE.SphereGeometry(1, 24, 18),
            sparkleGeometry: new THREE.OctahedronGeometry(1, 0),
            petalGeometry: createCurvedRosePetalGeometry(),
            heartMaps: createHeartPBRMaps(),
            goldMaps: createBrushedGoldMaps(),
            petalTex: createPetalTexture()
        };
        return sharedResources;
    }

    function disposeSharedResources() {
        if (!sharedResources) return;
        sharedResources.heartGeometry.dispose();
        sharedResources.miniHeartGeometry.dispose();
        sharedResources.pearlSphereGeometry.dispose();
        sharedResources.sparkleGeometry.dispose();
        sharedResources.petalGeometry.dispose();
        if (sharedResources.heartMaps.bumpMap) sharedResources.heartMaps.bumpMap.dispose();
        if (sharedResources.heartMaps.roughnessMap) sharedResources.heartMaps.roughnessMap.dispose();
        if (sharedResources.goldMaps.bumpMap) sharedResources.goldMaps.bumpMap.dispose();
        if (sharedResources.goldMaps.roughnessMap) sharedResources.goldMaps.roughnessMap.dispose();
        if (sharedResources.petalTex) sharedResources.petalTex.dispose();
        sharedResources = null;
    }

    function tick(timestamp) {
        if (!initialized) return;
        if (document.hidden) {
            rafId = null;
            return;
        }

        if (!lastTimestamp) lastTimestamp = timestamp;
        const dt = Math.min(0.05, Math.max(0.001, (timestamp - lastTimestamp) / 1000));
        lastTimestamp = timestamp;
        elapsed += dt;

        if (bgStage) bgStage.update(dt, elapsed, audioPlaying, scrollProgress);
        if (heroStage) heroStage.update(dt, elapsed, audioPlaying, scrollProgress);
        if (keepsakeStage) keepsakeStage.update(dt, elapsed, audioPlaying, scrollProgress);

        rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
        if (!initialized || rafId !== null || document.hidden) return;
        lastTimestamp = 0;
        rafId = requestAnimationFrame(tick);
    }

    function stopLoop() {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function handleVisibilityChange() {
        if (document.hidden) {
            stopLoop();
        } else {
            startLoop();
        }
    }

    function handleResize() {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            resize();
        }, 60);
    }

    function resize() {
        if (!initialized) return;
        if (bgStage) bgStage.resize();
        if (heroStage) heroStage.resize();
        if (keepsakeStage) keepsakeStage.resize();
    }

    function init(config = {}) {
        if (!isSupported) return false;
        if (initialized) destroy();

        const bgCanvas = resolveElement(config.bgCanvas);
        const heroCanvas = resolveElement(config.heroCanvas);
        const keepsakeCanvas = resolveElement(config.keepsakeCanvas);

        if (!bgCanvas && !heroCanvas && !keepsakeCanvas) {
            return false;
        }

        currentMaterial = resolvePresetKey(config.initialMaterial || 'pearl');
        const domTheme =
            typeof document !== 'undefined' && document.documentElement
                ? document.documentElement.getAttribute('data-theme')
                : null;
        currentTheme = resolveThemeKey(config.initialTheme || domTheme || 'valentime');
        const reduced = isReducedMotion();
        const shared = buildSharedResources();

        try {
            if (bgCanvas) {
                bgStage = new AmbientPetalsStage(bgCanvas, {
                    initialTheme: currentTheme,
                    reducedMotion: reduced,
                    shared
                });
            }
            if (heroCanvas) {
                heroStage = new HeartStage(heroCanvas, {
                    kind: 'hero',
                    initialMaterial: currentMaterial,
                    initialTheme: currentTheme,
                    reducedMotion: reduced,
                    shared
                });
            }
            if (keepsakeCanvas) {
                keepsakeStage = new HeartStage(keepsakeCanvas, {
                    kind: 'keepsake',
                    initialMaterial: currentMaterial,
                    initialTheme: currentTheme,
                    reducedMotion: reduced,
                    shared
                });
            }
        } catch (err) {
            destroy();
            return false;
        }

        if ('IntersectionObserver' in window) {
            const stageByEl = new Map();
            if (heroStage && heroCanvas) stageByEl.set(heroCanvas, heroStage);
            if (keepsakeStage && keepsakeCanvas) stageByEl.set(keepsakeCanvas, keepsakeStage);

            if (stageByEl.size > 0) {
                intersectionObserver = new IntersectionObserver(
                    (entries) => {
                        for (const entry of entries) {
                            const st = stageByEl.get(entry.target);
                            if (st) st.isVisible = entry.isIntersecting;
                        }
                    },
                    { rootMargin: '160px 0px 160px 0px', threshold: 0.01 }
                );
                stageByEl.forEach((_, el) => intersectionObserver.observe(el));
            }
        }

        if ('ResizeObserver' in window) {
            resizeObserver = new ResizeObserver(() => resize());
            if (heroCanvas && heroCanvas.parentElement) resizeObserver.observe(heroCanvas.parentElement);
            if (keepsakeCanvas && keepsakeCanvas.parentElement) {
                resizeObserver.observe(keepsakeCanvas.parentElement);
            }
        }

        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('resize', handleResize, { passive: true });

        initialized = true;
        // Render one crisp initial frame immediately so first paint is never blank
        if (bgStage) bgStage.update(0.016, 0.016, audioPlaying, scrollProgress);
        if (heroStage) heroStage.update(0.016, 0.016, audioPlaying, scrollProgress);
        if (keepsakeStage) keepsakeStage.update(0.016, 0.016, audioPlaying, scrollProgress);

        startLoop();
        return true;
    }

    function setMaterial(presetKey) {
        const canonical = resolvePresetKey(presetKey);
        currentMaterial = canonical;
        if (heroStage) heroStage.setMaterial(canonical);
        if (keepsakeStage) keepsakeStage.setMaterial(canonical);
        return canonical;
    }

    function getMaterial() {
        return currentMaterial;
    }

    function setTheme(themeKey) {
        const canonical = resolveThemeKey(themeKey);
        currentTheme = canonical;
        if (bgStage) bgStage.setTheme(canonical);
        if (heroStage) heroStage.setTheme(canonical);
        if (keepsakeStage) keepsakeStage.setTheme(canonical);
        return canonical;
    }

    function getTheme() {
        return currentTheme;
    }

    function pulseHeart(target = 'both') {
        if (!initialized) return;
        if ((target === 'hero' || target === 'both') && heroStage) {
            heroStage.pulse();
        }
        if ((target === 'keepsake' || target === 'both') && keepsakeStage) {
            keepsakeStage.pulse();
        }
    }

    function setScrollProgress(progress) {
        if (!Number.isFinite(progress)) return;
        scrollProgress = clamp(progress, 0, 1);
    }

    function setAudioPlaying(playing) {
        audioPlaying = Boolean(playing);
    }

    function setPointer(nx, ny) {
        if (!Number.isFinite(nx) || !Number.isFinite(ny)) return;
        if (bgStage) bgStage.setExternalPointer(nx, ny);
        if (heroStage) heroStage.setExternalPointer(nx, ny);
        if (keepsakeStage) keepsakeStage.setExternalPointer(nx, ny);
    }

    function destroy() {
        stopLoop();
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        window.removeEventListener('resize', handleResize);
        if (resizeTimer) {
            clearTimeout(resizeTimer);
            resizeTimer = null;
        }
        if (intersectionObserver) {
            intersectionObserver.disconnect();
            intersectionObserver = null;
        }
        if (resizeObserver) {
            resizeObserver.disconnect();
            resizeObserver = null;
        }
        if (bgStage) {
            bgStage.dispose();
            bgStage = null;
        }
        if (heroStage) {
            heroStage.dispose();
            heroStage = null;
        }
        if (keepsakeStage) {
            keepsakeStage.dispose();
            keepsakeStage = null;
        }
        disposeSharedResources();
        initialized = false;
    }

    return {
        get isSupported() {
            return isSupported;
        },
        get presets() {
            return Object.keys(MATERIAL_PRESETS);
        },
        get themes() {
            return Object.keys(STUDIO_THEMES);
        },
        init,
        setMaterial,
        getMaterial,
        setTheme,
        getTheme,
        pulseHeart,
        setScrollProgress,
        setAudioPlaying,
        setPointer,
        resize,
        destroy
    };
})();

window.Valentime3D = Valentime3D;
window.dispatchEvent(new CustomEvent('valentime3d:ready', { detail: Valentime3D }));

export default Valentime3D;
