/* ==========================================================================
   Gửi Cá Dàng của ck — 19/12
   Blender Studio-Lit Three.js WebGL PBR 3D Engine (window.Valentime3D)
   - Local Three.js 0.170.0 + RoomEnvironment PMREM softbox reflections
   - Sculpted high-resolution organic 3D Heart + Kintsugi 24K gold veins
   - Ornate 3D Baroque Golden Oval Halo Frame + Crown Ruby + Orbiting Pearls
   - 6 Live-Morphing Blender PBR MeshPhysicalMaterial Presets
   - Juicy 3D Heartbeat + 3D Golden Sparkle Burst on pulseHeart()
   - Instanced 3D Curved Velvet Rose Petals + Pearl Dust Ambient Canvas
   - IntersectionObserver visibility gating + document.hidden pause + graceful fallback
   ========================================================================== */

import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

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
        color: 0xfcf2e8,
        metalness: 0.08,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        iridescence: 0.72,
        iridescenceIOR: 1.35,
        sheen: 0.55,
        sheenColor: 0xffe4cf,
        sheenRoughness: 0.34,
        transmission: 0.0,
        thickness: 0.4,
        ior: 1.48,
        attenuationColor: 0xfff0e4,
        emissive: 0x26170e,
        emissiveIntensity: 0.06,
        envMapIntensity: 1.35,
        coreColor: 0xfff5ec,
        coreOpacity: 0.0,
        veinColor: 0xe6be68,
        rimColor: 0xffd2dc,
        bounceColor: 0xda0000
    },
    velvet: {
        color: 0xb50516,
        metalness: 0.02,
        roughness: 0.62,
        clearcoat: 0.22,
        clearcoatRoughness: 0.42,
        iridescence: 0.06,
        iridescenceIOR: 1.3,
        sheen: 1.0,
        sheenColor: 0xff5c6c,
        sheenRoughness: 0.45,
        transmission: 0.0,
        thickness: 0.3,
        ior: 1.42,
        attenuationColor: 0xc80818,
        emissive: 0x420008,
        emissiveIntensity: 0.2,
        envMapIntensity: 0.82,
        coreColor: 0xd40618,
        coreOpacity: 0.0,
        veinColor: 0xf4cf78,
        rimColor: 0xff8a9a,
        bounceColor: 0xff1e34
    },
    gold: {
        color: 0xf0c46c,
        metalness: 0.94,
        roughness: 0.18,
        clearcoat: 0.62,
        clearcoatRoughness: 0.1,
        iridescence: 0.14,
        iridescenceIOR: 1.4,
        sheen: 0.12,
        sheenColor: 0xfff3cc,
        sheenRoughness: 0.28,
        transmission: 0.0,
        thickness: 0.2,
        ior: 1.5,
        attenuationColor: 0xf7d589,
        emissive: 0x3b2304,
        emissiveIntensity: 0.1,
        envMapIntensity: 1.55,
        coreColor: 0xffdf99,
        coreOpacity: 0.0,
        veinColor: 0xfff4d6,
        rimColor: 0xffe6ba,
        bounceColor: 0xd88820
    },
    rose: {
        color: 0xf7a6d4,
        metalness: 0.03,
        roughness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        iridescence: 0.55,
        iridescenceIOR: 1.45,
        sheen: 0.35,
        sheenColor: 0xffe0f2,
        sheenRoughness: 0.28,
        transmission: 0.45,
        thickness: 1.2,
        ior: 1.54,
        attenuationColor: 0xffbfe4,
        emissive: 0xd968a8,
        emissiveIntensity: 0.24,
        envMapIntensity: 1.42,
        coreColor: 0xffc6e8,
        coreOpacity: 0.72,
        veinColor: 0xfff0f8,
        rimColor: 0xffc4ec,
        bounceColor: 0xf062b0
    },
    coral: {
        color: 0xff9d7e,
        metalness: 0.05,
        roughness: 0.22,
        clearcoat: 0.85,
        clearcoatRoughness: 0.14,
        iridescence: 0.35,
        iridescenceIOR: 1.32,
        sheen: 0.46,
        sheenColor: 0xffd7c4,
        sheenRoughness: 0.34,
        transmission: 0.0,
        thickness: 0.4,
        ior: 1.48,
        attenuationColor: 0xffb399,
        emissive: 0x621e10,
        emissiveIntensity: 0.16,
        envMapIntensity: 1.2,
        coreColor: 0xffb99e,
        coreOpacity: 0.0,
        veinColor: 0xffe9c2,
        rimColor: 0xffccb8,
        bounceColor: 0xf0583c
    },
    jade: {
        color: 0x8fe8c7,
        metalness: 0.04,
        roughness: 0.16,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        iridescence: 0.45,
        iridescenceIOR: 1.42,
        sheen: 0.32,
        sheenColor: 0xdcfff2,
        sheenRoughness: 0.3,
        transmission: 0.35,
        thickness: 1.1,
        ior: 1.62,
        attenuationColor: 0x76e0b8,
        emissive: 0x3aa880,
        emissiveIntensity: 0.22,
        envMapIntensity: 1.38,
        coreColor: 0xb8ffe4,
        coreOpacity: 0.68,
        veinColor: 0xf6e6b8,
        rimColor: 0xc2ffe8,
        bounceColor: 0x2ec492
    }
};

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

/* ==========================================================================
   PROCEDURAL MICRO-SURFACE TEXTURE (Silky Tactile Studio Finish)
   ========================================================================== */
function createMicroGrainTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const img = ctx.createImageData(size, size);
    const data = img.data;
    // Deterministic smooth soft-grain noise for realistic PBR micro-specular breakup
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const nx = (x / size) * Math.PI * 2;
            const ny = (y / size) * Math.PI * 2;
            const wave =
                Math.sin(nx * 6 + Math.cos(ny * 4)) * 0.35 +
                Math.cos(ny * 7 - Math.sin(nx * 5)) * 0.35 +
                Math.sin((nx + ny) * 11) * 0.18;
            const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
            const grain = (hash - Math.floor(hash) - 0.5) * 0.24;
            const val = clamp(Math.round(128 + (wave + grain) * 42), 0, 255);
            const idx = (y * size + x) * 4;
            data[idx] = val;
            data[idx + 1] = val;
            data[idx + 2] = val;
            data[idx + 3] = 255;
        }
    }
    ctx.putImageData(img, 0, 0);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.needsUpdate = true;
    return tex;
}

/* ==========================================================================
   SCULPTED BLENDER-STYLE ORGANIC 3D HEART GEOMETRY
   High-res smooth parametric cushion-puffed surface with zero pole pinching
   and stitched seam normals
   ========================================================================== */
function evaluateHeartPoint(u, v, out) {
    const su = Math.sin(u);
    const cu = Math.cos(u);

    // Lush sculptural Valentine heart silhouette (softened tangent at cleft & bottom tip)
    const rawX = 15.2 * su * su * su + 1.35 * su;
    const rawY =
        13.1 * cu -
        4.25 * Math.cos(2 * u) -
        1.45 * Math.cos(3 * u) -
        0.55 * Math.cos(4 * u);

    const hx = rawX / 16.0;
    const hy = (rawY + 2.15) / 16.0;
    const cy = -0.06;

    const cv = Math.cos(v); // 0 at front/back poles, 1 at outer rim
    const sv = Math.sin(v); // -1 back center, +1 front center
    const s2 = cv * cv;
    const s4 = s2 * s2;

    const x = hx * cv;
    const y = cy + (hy - cy) * cv;

    // Ultra-smooth Blender Subsurf cushion fullness:
    // Zero sharp crease down center; gentle plumpness over upper lobes and soft taper toward tip
    const upperFullness = 0.5 + 0.5 * cu;
    const tipSoftTaper = Math.pow(0.5 - 0.5 * cu, 2.0);
    const baseDepth = 0.58;
    const localDepth = baseDepth * (1.0 + s4 * (0.10 * upperFullness - 0.14 * tipSoftTaper));

    // Pillowed cushion dome: C^infinity smooth everywhere, lush rounded shoulders
    const z = localDepth * sv * (1.0 + 0.22 * s2);

    out.set(x, y, z);
    return out;
}

function createSculptedHeartGeometry(uSegs = 128, vSegs = 56) {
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

    const epsU = 0.0025;
    const epsV = 0.0025;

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

            // Analytical finite-difference normal guarantees zero seam at u=0/2pi and smooth poles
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

                // Orientation: u goes clockwise on XY (+x -> -y -> -x -> +y) and v goes -z -> +z,
                // so pv x pu points strictly OUTWARD everywhere on the closed 3D heart!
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

            // Clean planar-front UVs so micro-grain maps smoothly without pole swirl
            uvs[ptr2] = p.x * 0.48 + 0.5;
            uvs[ptr2 + 1] = p.y * 0.5 + 0.5;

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

            // Counter-clockwise outward winding matching pv x pu
            if (iv > 0) {
                indices.push(a, c, b);
            }
            if (iv < vSegs - 1) {
                indices.push(b, c, d);
            }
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
   DELICATE 3D KINTSUGI GOLD VEINS HUGGING THE SCULPTED HEART SURFACE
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
            pts.push(new THREE.Vector3(tmp.x * 1.006, tmp.y * 1.006, tmp.z + signZ * zOffset));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const geo = new THREE.TubeGeometry(curve, 48, radius, 8, false);
        return new THREE.Mesh(geo, goldMat);
    };

    // Organic asymmetric Kintsugi gold hairline sweeping diagonally from upper-left shoulder
    // gently across the lush convex heart dome toward the lower-right curve
    const frontMainPath = [
        [Math.PI * 1.58, 0.34],
        [Math.PI * 1.62, 0.68],
        [Math.PI * 1.56, 1.05],
        [Math.PI * 1.48, 1.36],
        [Math.PI * 0.58, 1.42],
        [Math.PI * 0.54, 1.06],
        [Math.PI * 0.48, 0.66],
        [Math.PI * 0.44, 0.34]
    ];

    // Delicate descending gold hairline branching gently toward the lower tip
    const frontBranchPath = [
        [Math.PI * 0.58, 1.42],
        [Math.PI * 0.88, 1.18],
        [Math.PI * 0.96, 0.84],
        [Math.PI * 1.04, 0.52]
    ];

    // Matching subtle back Kintsugi vein
    const backPath = [
        [Math.PI * 0.44, -0.38],
        [Math.PI * 0.52, -0.88],
        [Math.PI * 1.52, -1.32],
        [Math.PI * 1.62, -0.78],
        [Math.PI * 1.58, -0.38]
    ];

    group.add(buildSurfaceRibbon(frontMainPath, 0.009, 0.007));
    group.add(buildSurfaceRibbon(frontBranchPath, 0.007, 0.0065));
    group.add(buildSurfaceRibbon(backPath, 0.0085, 0.007));

    // Tiny refined ruby & gold clasp right at the Kintsugi junction
    const claspPos = evaluateHeartPoint(Math.PI * 0.58, 1.42, new THREE.Vector3());
    const claspRing = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.0095, 12, 26), goldMat);
    claspRing.position.set(claspPos.x, claspPos.y, claspPos.z + 0.011);
    group.add(claspRing);

    const claspGem = new THREE.Mesh(new THREE.SphereGeometry(0.028, 20, 16), rubyMat);
    claspGem.scale.set(1, 1, 0.65);
    claspGem.position.set(claspPos.x, claspPos.y, claspPos.z + 0.016);
    group.add(claspGem);

    return group;
}

/* ==========================================================================
   3D SCULPTED BAROQUE GOLDEN OVAL HALO FRAME + CROWN FINIAL
   ========================================================================== */
function createVariableOvalRingGeometry(rx, ry, baseRadius, radialBoost, uSegs = 120, vSegs = 18) {
    const geom = new THREE.BufferGeometry();
    const cols = vSegs + 1;
    const rows = uSegs + 1;
    const positions = new Float32Array(rows * cols * 3);
    const normals = new Float32Array(rows * cols * 3);
    const indices = [];

    const center = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const normal2D = new THREE.Vector3();
    const binormal = new THREE.Vector3(0, 0, 1);

    let ptr = 0;
    for (let i = 0; i <= uSegs; i++) {
        const t = (i / uSegs) * Math.PI * 2;
        const ct = Math.cos(t);
        const st = Math.sin(t);

        center.set(rx * ct, ry * st, 0);
        tangent.set(-rx * st, ry * ct, 0).normalize();
        // Outward normal in XY plane
        normal2D.set(tangent.y, -tangent.x, 0).normalize();

        // Sculpted Baroque swell at top/bottom crowns + subtle floral ripples
        const crownSwell = Math.pow(Math.abs(st), 4) * radialBoost;
        const sideSwell = Math.pow(Math.abs(ct), 6) * (radialBoost * 0.45);
        const ripple = Math.sin(t * 16) * (baseRadius * 0.07);
        const rLocal = baseRadius + crownSwell + sideSwell + ripple;

        for (let j = 0; j <= vSegs; j++) {
            const phi = (j / vSegs) * Math.PI * 2;
            const cPhi = Math.cos(phi);
            const sPhi = Math.sin(phi);

            // Slightly elliptical cross-section (deeper in Z for sculptural profile)
            const nx = normal2D.x * cPhi + binormal.x * sPhi;
            const ny = normal2D.y * cPhi + binormal.y * sPhi;
            const nz = normal2D.z * cPhi + binormal.z * sPhi;

            positions[ptr] = center.x + normal2D.x * (cPhi * rLocal);
            positions[ptr + 1] = center.y + normal2D.y * (cPhi * rLocal);
            positions[ptr + 2] = center.z + sPhi * (rLocal * 1.18);

            const len = Math.hypot(nx, ny, nz) || 1;
            normals[ptr] = nx / len;
            normals[ptr + 1] = ny / len;
            normals[ptr + 2] = nz / len;

            ptr += 3;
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
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
}

function createBaroqueHaloGroup(goldMat, champagneMat, pearlMat, rubyMat) {
    const group = new THREE.Group();
    const rx = 1.38;
    const ry = 1.76;

    // 1. Primary sculpted 24K gold oval frame
    const outerRing = new THREE.Mesh(
        createVariableOvalRingGeometry(rx, ry, 0.044, 0.026, 128, 18),
        goldMat
    );
    group.add(outerRing);

    // 2. Delicate inner champagne-gold filigree halo
    const innerRing = new THREE.Mesh(
        createVariableOvalRingGeometry(rx - 0.13, ry - 0.14, 0.017, 0.005, 112, 12),
        champagneMat
    );
    innerRing.position.z = -0.05;
    group.add(innerRing);

    // 3. Ethereal translucent frosted-pearl mirror aura behind the heart
    const mistCanvas = document.createElement('canvas');
    mistCanvas.width = 256;
    mistCanvas.height = 256;
    const mCtx = mistCanvas.getContext('2d');
    if (mCtx) {
        const grad = mCtx.createRadialGradient(128, 102, 10, 128, 128, 124);
        grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.85)');
        grad.addColorStop(0.48, 'rgba(232, 238, 249, 0.56)');
        grad.addColorStop(0.84, 'rgba(238, 220, 228, 0.34)');
        grad.addColorStop(1.0, 'rgba(243, 236, 233, 0.0)');
        mCtx.fillStyle = grad;
        mCtx.fillRect(0, 0, 256, 256);
    }
    const mistTex = new THREE.CanvasTexture(mistCanvas);
    const mistGeo = new THREE.CircleGeometry(1.0, 64);
    mistGeo.scale(rx - 0.15, ry - 0.16, 1);
    const mistMat = new THREE.MeshBasicMaterial({
        map: mistTex,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        side: THREE.DoubleSide
    });
    const mistMesh = new THREE.Mesh(mistGeo, mistMat);
    mistMesh.position.z = -0.58;
    group.add(mistMesh);

    // 4. Sculpted Baroque Crown Finial at the top of the oval (y = +ry)
    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, ry + 0.05, 0.02);

    const petalGeo = new THREE.SphereGeometry(0.095, 20, 16);
    const centerCrest = new THREE.Mesh(petalGeo, goldMat);
    centerCrest.scale.set(0.68, 1.48, 0.48);
    centerCrest.position.set(0, 0.13, 0);
    crownGroup.add(centerCrest);

    const leftScroll = new THREE.Mesh(petalGeo, goldMat);
    leftScroll.scale.set(0.55, 1.12, 0.42);
    leftScroll.position.set(-0.15, 0.05, -0.01);
    leftScroll.rotation.z = 0.62;
    crownGroup.add(leftScroll);

    const rightScroll = new THREE.Mesh(petalGeo, goldMat);
    rightScroll.scale.set(0.55, 1.12, 0.42);
    rightScroll.position.set(0.15, 0.05, -0.01);
    rightScroll.rotation.z = -0.62;
    crownGroup.add(rightScroll);

    const leftWing = new THREE.Mesh(petalGeo, champagneMat);
    leftWing.scale.set(0.36, 0.78, 0.34);
    leftWing.position.set(-0.29, -0.04, -0.02);
    leftWing.rotation.z = 1.04;
    crownGroup.add(leftWing);

    const rightWing = new THREE.Mesh(petalGeo, champagneMat);
    rightWing.scale.set(0.36, 0.78, 0.34);
    rightWing.position.set(0.29, -0.04, -0.02);
    rightWing.rotation.z = -1.04;
    crownGroup.add(rightWing);

    // Crown crimson ruby cabochon
    const topRuby = new THREE.Mesh(new THREE.SphereGeometry(0.058, 22, 18), rubyMat);
    topRuby.scale.set(1.0, 1.18, 0.75);
    topRuby.position.set(0, 0.05, 0.055);
    crownGroup.add(topRuby);

    const topPearl = new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 14), pearlMat);
    topPearl.position.set(0, 0.27, 0.01);
    crownGroup.add(topPearl);

    group.add(crownGroup);

    // 5. Bottom Finial & Side Baroque Gold/Pearl Studs
    const bottomDrop = new THREE.Mesh(petalGeo, goldMat);
    bottomDrop.scale.set(0.54, 1.02, 0.46);
    bottomDrop.position.set(0, -ry - 0.08, 0.01);
    group.add(bottomDrop);

    const bottomRuby = new THREE.Mesh(new THREE.SphereGeometry(0.045, 18, 14), rubyMat);
    bottomRuby.position.set(0, -ry - 0.03, 0.052);
    group.add(bottomRuby);

    const studAngles = [0, Math.PI, Math.PI * 0.24, Math.PI * 0.76, Math.PI * 1.24, Math.PI * 1.76];
    const studGeo = new THREE.SphereGeometry(0.036, 16, 12);
    for (let i = 0; i < studAngles.length; i++) {
        const a = studAngles[i];
        const isCardinal = i < 2;
        const stud = new THREE.Mesh(studGeo, isCardinal ? goldMat : pearlMat);
        const s = isCardinal ? 1.25 : 0.78;
        stud.scale.set(s, s, s * 0.85);
        stud.position.set(rx * Math.cos(a), ry * Math.sin(a), 0.045);
        group.add(stud);
    }

    return group;
}

/* ==========================================================================
   CURVED 3D VELVET ROSE PETAL GEOMETRY (For Background InstancedMesh)
   ========================================================================== */
function createCurvedRosePetalGeometry() {
    const uSegs = 10;
    const vSegs = 12;
    const geom = new THREE.BufferGeometry();
    const cols = uSegs + 1;
    const rows = vSegs + 1;

    const positions = new Float32Array(rows * cols * 3);
    const uvs = new Float32Array(rows * cols * 2);
    const indices = [];

    let ptr3 = 0;
    let ptr2 = 0;

    for (let iv = 0; iv <= vSegs; iv++) {
        const v = iv / vSegs; // 0 = base stem, 1 = curved petal rim
        // Organic rose-petal width profile: narrow base, broad heart-like top, tiny notch at top center
        const baseWidth = Math.sin(Math.pow(v, 0.68) * Math.PI * 0.94);

        for (let iu = 0; iu <= uSegs; iu++) {
            const u = (iu / uSegs) * 2 - 1; // -1..+1 across width
            const absU = Math.abs(u);

            // Delicate top-center petal cleft
            const topNotch = v > 0.72 ? (1.0 - absU * absU) * (v - 0.72) * 0.26 : 0;

            const x = u * baseWidth * 0.16;
            const y = (v - 0.45) * 0.34 - topNotch * 0.25;

            // Transverse cup + gentle backward lip curl at the top tip (real rose petal!)
            const cup = (1.0 - u * u) * Math.sin(v * Math.PI) * 0.042;
            const lipCurl = Math.pow(v, 3.0) * -0.055;
            const twist = u * v * 0.016;
            const z = cup + lipCurl + twist;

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
   HEART STAGE CONTROLLER (Hero & Keepsake Blender 3D Studio Viewports)
   ========================================================================== */
class HeartStage {
    constructor(canvas, options) {
        this.canvas = canvas;
        this.kind = options.kind; // 'hero' | 'keepsake'
        this.reducedMotion = options.reducedMotion;
        this.shared = options.shared;
        this.isVisible = true;
        this.disposed = false;

        this.pointerTargetX = 0;
        this.pointerTargetY = 0;
        this.pointerX = 0;
        this.pointerY = 0;
        this.isDragging = false;
        this.dragStartX = 0;
        this.dragStartY = 0;
        this.dragRotY = 0;
        this.dragRotX = 0;
        this.dragTargetY = 0;
        this.dragTargetX = 0;

        this.pulseTime = -1;
        this.pulseEnergy = 0;
        this.audioLevel = 0;
        this.scrollProgress = 0;

        // Renderer setup — authentic Blender ACES Filmic studio pipeline
        this.renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            preserveDrawingBuffer: false
        });
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.15;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

        this.scene = new THREE.Scene();

        // Bake procedural Blender studio softbox HDRI via RoomEnvironment + PMREMGenerator
        const pmrem = new THREE.PMREMGenerator(this.renderer);
        pmrem.compileEquirectangularShader();
        const envScene = new RoomEnvironment();
        this.envRT = pmrem.fromScene(envScene, 0.04);
        this.scene.environment = this.envRT.texture;
        this.scene.environmentIntensity = 1.08;
        envScene.dispose();
        pmrem.dispose();

        // Camera
        this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
        this.camera.position.set(0, 0.02, 7.15);

        // 3-Point + Crimson Bounce Studio Lighting Rig
        this.keyLight = new THREE.DirectionalLight(0xfff5e8, 2.35);
        this.keyLight.position.set(3.4, 4.6, 5.2);
        this.scene.add(this.keyLight);

        this.rimLight = new THREE.PointLight(0xffd2dc, 4.8, 16, 1.6);
        this.rimLight.position.set(-3.2, 2.4, -3.4);
        this.scene.add(this.rimLight);

        this.fillLight = new THREE.PointLight(0xf6cf96, 3.2, 14, 1.6);
        this.fillLight.position.set(3.0, -2.2, 2.8);
        this.scene.add(this.fillLight);

        this.bounceLight = new THREE.PointLight(0xda0000, 1.5, 10, 1.8);
        this.bounceLight.position.set(0, -2.9, 1.9);
        this.scene.add(this.bounceLight);

        this.pulseLight = new THREE.PointLight(0xffd488, 0.0, 9, 1.6);
        this.pulseLight.position.set(0, 0.1, 2.4);
        this.scene.add(this.pulseLight);

        // Root assembly for pointer tilt & gentle hover float
        this.rootGroup = new THREE.Group();
        this.scene.add(this.rootGroup);

        // Shared luxury materials (per-renderer context safe)
        this.goldMat = new THREE.MeshPhysicalMaterial({
            color: 0xe8be6a,
            metalness: 0.94,
            roughness: 0.18,
            clearcoat: 0.65,
            clearcoatRoughness: 0.1,
            envMapIntensity: 1.45
        });

        this.champagneMat = new THREE.MeshPhysicalMaterial({
            color: 0xf4dcab,
            metalness: 0.88,
            roughness: 0.24,
            clearcoat: 0.5,
            envMapIntensity: 1.3
        });

        this.pearlAccentMat = new THREE.MeshPhysicalMaterial({
            color: 0xfdf5ee,
            metalness: 0.06,
            roughness: 0.12,
            clearcoat: 1.0,
            clearcoatRoughness: 0.06,
            iridescence: 0.78,
            iridescenceIOR: 1.35,
            envMapIntensity: 1.35
        });

        this.rubyMat = new THREE.MeshPhysicalMaterial({
            color: 0xda0000,
            metalness: 0.08,
            roughness: 0.08,
            clearcoat: 1.0,
            clearcoatRoughness: 0.04,
            emissive: 0x520008,
            emissiveIntensity: 0.35,
            envMapIntensity: 1.4
        });

        // 1. Baroque Sculpted Golden Oval Halo
        this.haloGroup = createBaroqueHaloGroup(
            this.goldMat,
            this.champagneMat,
            this.pearlAccentMat,
            this.rubyMat
        );
        this.rootGroup.add(this.haloGroup);

        // 2. Sculpted Organic 3D Heart + Inner Luminous Translucent Core + Kintsugi Veins
        const initialPreset = MATERIAL_PRESETS[options.initialMaterial] || MATERIAL_PRESETS.pearl;
        this.targetPresetKey = options.initialMaterial || 'pearl';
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
            bumpMap: this.shared.microGrainTex,
            bumpScale: 0.0055
        });

        this.veinMat = new THREE.MeshPhysicalMaterial({
            color: initialPreset.veinColor,
            metalness: 0.95,
            roughness: 0.14,
            clearcoat: 0.85,
            envMapIntensity: 1.5
        });

        this.heartCoreMat = new THREE.MeshBasicMaterial({
            color: initialPreset.coreColor,
            transparent: true,
            opacity: initialPreset.coreOpacity,
            depthWrite: false
        });

        this.heartPivot = new THREE.Group();
        this.heartPivot.position.set(0, 0.02, 0.16);
        this.heartPivot.scale.setScalar(0.96);
        this.rootGroup.add(this.heartPivot);

        this.heartMesh = new THREE.Mesh(this.shared.heartGeometry, this.heartMat);
        this.heartPivot.add(this.heartMesh);

        // Soft inner crystal core glows through translucent Rose Quartz / Jade on alpha canvas
        this.heartCoreMesh = new THREE.Mesh(this.shared.heartGeometry, this.heartCoreMat);
        this.heartCoreMesh.scale.setScalar(0.68);
        this.heartCoreMesh.visible = initialPreset.coreOpacity > 0.01;
        this.heartPivot.add(this.heartCoreMesh);

        this.kintsugiGroup = createKintsugiVeinsGroup(this.veinMat, this.rubyMat);
        this.heartPivot.add(this.kintsugiGroup);

        // 3. Orbiting 3D Luminous Pearls & 24K Gold Beads
        this.orbitGroup = new THREE.Group();
        this.rootGroup.add(this.orbitGroup);
        this.orbiters = [];
        const orbiterCount = 12;
        for (let i = 0; i < orbiterCount; i++) {
            const isGold = i % 3 === 0;
            const radius = isGold ? 0.032 + (i % 2) * 0.014 : 0.044 + (i % 3) * 0.014;
            const mesh = new THREE.Mesh(
                this.shared.pearlSphereGeometry,
                isGold ? this.goldMat : this.pearlAccentMat
            );
            mesh.scale.setScalar(radius);
            this.orbitGroup.add(mesh);

            this.orbiters.push({
                mesh,
                angle: (i / orbiterCount) * Math.PI * 2,
                speed: (0.22 + (i % 4) * 0.06) * (i % 2 === 0 ? 1 : -0.85),
                rx: 1.05 + (i % 3) * 0.19,
                ry: 1.24 + ((i + 1) % 3) * 0.21,
                rz: 0.42 + (i % 4) * 0.14,
                tiltX: -0.45 + (i % 5) * 0.22,
                bobPhase: i * 1.15
            });
        }

        // 4. 3D Golden & Pearl Sparkle Burst Pool (triggered on pulseHeart())
        this.burstGroup = new THREE.Group();
        this.scene.add(this.burstGroup);
        this.sparkles = [];
        const sparkleCount = 28;
        for (let i = 0; i < sparkleCount; i++) {
            const isHeartSpark = i % 3 === 0;
            const mat =
                i % 4 === 0 ? this.rubyMat : i % 2 === 0 ? this.goldMat : this.pearlAccentMat;
            const mesh = new THREE.Mesh(
                isHeartSpark ? this.shared.miniHeartGeometry : this.shared.sparkleGeometry,
                mat
            );
            mesh.visible = false;
            this.burstGroup.add(mesh);
            this.sparkles.push({
                mesh,
                active: false,
                age: 0,
                life: 1.1,
                baseScale: isHeartSpark ? 0.085 : 0.055,
                vx: 0,
                vy: 0,
                vz: 0,
                rx: 0,
                ry: 0,
                rz: 0
            });
        }

        this._bindPointerEvents();
        this.resize();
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
            coreColor: new THREE.Color(p.coreColor),
            coreOpacity: p.coreOpacity,
            veinColor: new THREE.Color(p.veinColor),
            rimColor: new THREE.Color(p.rimColor),
            bounceColor: new THREE.Color(p.bounceColor)
        };
    }

    setMaterial(presetKey) {
        const canonical = resolvePresetKey(presetKey);
        const preset = MATERIAL_PRESETS[canonical] || MATERIAL_PRESETS.pearl;
        this.targetPresetKey = canonical;
        this.targetPreset = this._clonePresetState(preset);
    }

    pulse() {
        this.pulseTime = 0;
        this.pulseEnergy = 1.0;

        // Launch 3D golden & rose-pearl sparkle burst from the heart center
        for (let i = 0; i < this.sparkles.length; i++) {
            const sp = this.sparkles[i];
            const theta = (i / this.sparkles.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
            const phi = (Math.random() - 0.35) * Math.PI * 0.72;
            const speed = 1.65 + Math.random() * 1.95;

            sp.active = true;
            sp.age = 0;
            sp.life = 0.95 + Math.random() * 0.55;
            sp.vx = Math.cos(theta) * Math.cos(phi) * speed;
            sp.vy = Math.sin(phi) * speed + 0.85;
            sp.vz = (Math.sin(theta) * 0.65 + 0.45) * speed * 0.65;
            sp.rx = (Math.random() - 0.5) * 7.5;
            sp.ry = (Math.random() - 0.5) * 7.5;
            sp.rz = (Math.random() - 0.5) * 6.0;

            sp.mesh.position.set(
                (Math.random() - 0.5) * 0.25,
                (Math.random() - 0.5) * 0.25,
                0.28 + (Math.random() - 0.5) * 0.18
            );
            sp.mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
            sp.mesh.scale.setScalar(sp.baseScale);
            sp.mesh.visible = true;
        }
    }

    _bindPointerEvents() {
        const host = this.canvas.parentElement || this.canvas;
        this._host = host;

        this._onPointerMove = (e) => {
            const rect = host.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;
            const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
            this.pointerTargetX = clamp(nx, -1, 1);
            this.pointerTargetY = clamp(ny, -1, 1);

            if (this.isDragging) {
                const dx = (e.clientX - this.dragStartX) / Math.max(rect.width, 160);
                const dy = (e.clientY - this.dragStartY) / Math.max(rect.height, 160);
                this.dragTargetY = clamp(dx * 2.4, -1.35, 1.35);
                this.dragTargetX = clamp(dy * 1.3, -0.65, 0.65);
            }
        };

        this._onPointerLeave = () => {
            this.pointerTargetX = 0;
            this.pointerTargetY = 0;
            this.isDragging = false;
            this.dragTargetX = 0;
            this.dragTargetY = 0;
        };

        this._onPointerDown = (e) => {
            if (e.button && e.button !== 0) return;
            this.isDragging = true;
            this.dragStartX = e.clientX;
            this.dragStartY = e.clientY;
        };

        this._onPointerUp = () => {
            this.isDragging = false;
            this.dragTargetX = 0;
            this.dragTargetY = 0;
        };

        host.addEventListener('pointermove', this._onPointerMove, { passive: true });
        host.addEventListener('pointerleave', this._onPointerLeave, { passive: true });
        host.addEventListener('pointerdown', this._onPointerDown, { passive: true });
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
        // Keep the full Baroque oval crown + bottom finial framed cleanly on both tall & wide boxes
        const baseZ = aspect < 0.78 ? 6.8 / Math.max(aspect, 0.56) * 0.78 : 7.05;
        this.camera.position.z = clamp(baseZ, 6.75, 8.6);
        this.camera.updateProjectionMatrix();
    }

    update(dt, elapsed, audioPlaying, scrollProgress) {
        if (this.disposed || !this.isVisible) return;

        // 1. Smoothly morph PBR material properties toward active preset
        const morphRate = 1 - Math.exp(-dt * 11.5);
        const cur = this.currentPreset;
        const tgt = this.targetPreset;

        cur.color.lerp(tgt.color, morphRate);
        cur.sheenColor.lerp(tgt.sheenColor, morphRate);
        cur.attenuationColor.lerp(tgt.attenuationColor, morphRate);
        cur.emissive.lerp(tgt.emissive, morphRate);
        cur.coreColor.lerp(tgt.coreColor, morphRate);
        cur.veinColor.lerp(tgt.veinColor, morphRate);
        cur.rimColor.lerp(tgt.rimColor, morphRate);
        cur.bounceColor.lerp(tgt.bounceColor, morphRate);

        cur.metalness = lerp(cur.metalness, tgt.metalness, morphRate);
        cur.roughness = lerp(cur.roughness, tgt.roughness, morphRate);
        cur.clearcoat = lerp(cur.clearcoat, tgt.clearcoat, morphRate);
        cur.clearcoatRoughness = lerp(cur.clearcoatRoughness, tgt.clearcoatRoughness, morphRate);
        cur.iridescence = lerp(cur.iridescence, tgt.iridescence, morphRate);
        cur.iridescenceIOR = lerp(cur.iridescenceIOR, tgt.iridescenceIOR, morphRate);
        cur.sheen = lerp(cur.sheen, tgt.sheen, morphRate);
        cur.sheenRoughness = lerp(cur.sheenRoughness, tgt.sheenRoughness, morphRate);
        cur.transmission = lerp(cur.transmission, tgt.transmission, morphRate);
        cur.thickness = lerp(cur.thickness, tgt.thickness, morphRate);
        cur.ior = lerp(cur.ior, tgt.ior, morphRate);
        cur.emissiveIntensity = lerp(cur.emissiveIntensity, tgt.emissiveIntensity, morphRate);
        cur.envMapIntensity = lerp(cur.envMapIntensity, tgt.envMapIntensity, morphRate);
        cur.coreOpacity = lerp(cur.coreOpacity, tgt.coreOpacity, morphRate);

        // Sync live audio breath & pulse glow
        const targetAudio = audioPlaying ? 1.0 : 0.0;
        this.audioLevel = lerp(this.audioLevel, targetAudio, 1 - Math.exp(-dt * 4.0));
        const audioBreath = this.audioLevel * (0.5 + 0.5 * Math.sin(elapsed * 3.1));

        // Heartbeat squash-and-stretch envelope ("lub-dub")
        let beatScaleX = 1.0;
        let beatScaleY = 1.0;
        let beatScaleZ = 1.0;
        if (this.pulseTime >= 0) {
            this.pulseTime += dt;
            const t = this.pulseTime;
            if (t < 0.85) {
                // Double harmonic damped heartbeat
                const beat1 = Math.exp(-t * 6.5) * Math.sin(t * 21.0);
                const beat2 = t > 0.16 ? Math.exp(-(t - 0.16) * 7.5) * Math.sin((t - 0.16) * 18.0) * 0.55 : 0;
                const amp = (beat1 + beat2) * 0.19;
                beatScaleX = 1.0 + amp * 1.08;
                beatScaleY = 1.0 + amp * 0.94;
                beatScaleZ = 1.0 + amp * 1.18;
                this.pulseEnergy = Math.max(0, 1.0 - t / 0.85);
            } else {
                this.pulseTime = -1;
                this.pulseEnergy = 0;
            }
        }

        // Apply morphed PBR values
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
            cur.emissiveIntensity + audioBreath * 0.09 + this.pulseEnergy * 0.42;
        this.heartMat.envMapIntensity = cur.envMapIntensity + this.pulseEnergy * 0.35;

        this.veinMat.color.copy(cur.veinColor);
        this.heartCoreMat.color.copy(cur.coreColor);
        this.heartCoreMat.opacity = cur.coreOpacity;
        this.heartCoreMesh.visible = cur.coreOpacity > 0.015;

        this.rimLight.color.copy(cur.rimColor);
        this.bounceLight.color.copy(cur.bounceColor);
        this.pulseLight.intensity = this.pulseEnergy * 6.5 + audioBreath * 0.75;

        // 2. Smooth pointer & touch inertia + sculptural idle float
        const ease = 1 - Math.exp(-dt * 6.0);
        this.pointerX = lerp(this.pointerX, this.pointerTargetX, ease);
        this.pointerY = lerp(this.pointerY, this.pointerTargetY, ease);
        this.dragRotX = lerp(this.dragRotX, this.dragTargetX, ease);
        this.dragRotY = lerp(this.dragRotY, this.dragTargetY, ease);
        this.scrollProgress = lerp(this.scrollProgress, scrollProgress, ease);

        const motionMult = this.reducedMotion ? 0.14 : 1.0;
        const idleYaw = Math.sin(elapsed * 0.62) * 0.24 * motionMult;
        const idlePitch = Math.cos(elapsed * 0.48) * 0.075 * motionMult;
        const idleFloatY = Math.sin(elapsed * 1.18) * 0.065 * motionMult;

        // Scroll subtle tilt for hero stage
        const scrollYaw = this.kind === 'hero' ? this.scrollProgress * 0.55 : 0;

        // Whole Baroque portal tilts gracefully toward pointer
        this.rootGroup.rotation.y = this.pointerX * 0.22 + this.dragRotY * 0.45 + scrollYaw * 0.35;
        this.rootGroup.rotation.x = this.pointerY * 0.14 + this.dragRotX * 0.45;
        this.rootGroup.position.y = idleFloatY;

        // Baroque golden halo counter-sways subtly in 3D space for studio depth
        this.haloGroup.rotation.y = Math.sin(elapsed * 0.42 + 0.8) * 0.11 * motionMult - this.pointerX * 0.08;
        this.haloGroup.rotation.x = Math.cos(elapsed * 0.36) * 0.05 * motionMult;

        // Heart gently turns inside the Baroque ring + audio breath + heartbeat scale
        const audioScale = 1.0 + audioBreath * 0.022;
        this.heartPivot.rotation.y = idleYaw + this.pointerX * 0.36 + this.dragRotY + scrollYaw * 0.4;
        this.heartPivot.rotation.x = idlePitch + this.pointerY * 0.22 + this.dragRotX;
        this.heartPivot.rotation.z = Math.sin(elapsed * 0.55) * 0.035 * motionMult;
        this.heartPivot.scale.set(
            0.96 * beatScaleX * audioScale,
            0.96 * beatScaleY * audioScale,
            0.96 * beatScaleZ * audioScale
        );

        // 3. Orbiting 3D Pearls & Gold Beads
        for (let i = 0; i < this.orbiters.length; i++) {
            const o = this.orbiters[i];
            const ang = o.angle + elapsed * o.speed * motionMult;
            const ox = Math.cos(ang) * o.rx;
            const oyBase = Math.sin(ang) * o.ry;
            const ozBase = Math.sin(ang + o.bobPhase) * o.rz;

            // Tilt orbit plane in 3D
            const ct = Math.cos(o.tiltX);
            const st = Math.sin(o.tiltX);
            o.mesh.position.set(
                ox,
                oyBase * ct - ozBase * st,
                oyBase * st + ozBase * ct
            );
        }

        // 4. Update 3D Sparkle Burst particles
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
            const drag = Math.exp(-dt * 2.2);
            sp.vx *= drag;
            sp.vy = sp.vy * drag - 1.65 * dt;
            sp.vz *= drag;

            sp.mesh.position.x += sp.vx * dt;
            sp.mesh.position.y += sp.vy * dt;
            sp.mesh.position.z += sp.vz * dt;

            sp.mesh.rotation.x += sp.rx * dt;
            sp.mesh.rotation.y += sp.ry * dt;
            sp.mesh.rotation.z += sp.rz * dt;

            // Quick pop-in, smooth fade-out shrink
            const env = progress < 0.15 ? progress / 0.15 : Math.pow(1.0 - (progress - 0.15) / 0.85, 1.5);
            sp.mesh.scale.setScalar(Math.max(0.001, sp.baseScale * env * 1.15));
        }

        // Gentle studio light drift for living Blender specular reflections
        this.keyLight.position.x = 3.4 + Math.sin(elapsed * 0.45) * 0.65 * motionMult;
        this.rimLight.position.y = 2.4 + Math.cos(elapsed * 0.52) * 0.5 * motionMult;

        this.renderer.render(this.scene, this.camera);
    }

    dispose() {
        if (this.disposed) return;
        this.disposed = true;
        if (this._host) {
            this._host.removeEventListener('pointermove', this._onPointerMove);
            this._host.removeEventListener('pointerleave', this._onPointerLeave);
            this._host.removeEventListener('pointerdown', this._onPointerDown);
        }
        window.removeEventListener('pointerup', this._onPointerUp);
        window.removeEventListener('pointercancel', this._onPointerUp);

        this.scene.traverse((obj) => {
            if (obj.isMesh && obj.material) {
                if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
                else obj.material.dispose();
            }
        });
        if (this.envRT) this.envRT.dispose();
        this.renderer.dispose();
    }
}

/* ==========================================================================
   FLOATING 3D VELVET ROSE PETALS & GOLDEN MOTES BACKGROUND CANVAS
   Single InstancedMesh draw call per layer for silky 60fps mobile performance
   ========================================================================== */
class AmbientPetalsStage {
    constructor(canvas, options) {
        this.canvas = canvas;
        this.reducedMotion = options.reducedMotion;
        this.shared = options.shared;
        this.disposed = false;
        this.scrollProgress = 0;
        this.smoothScroll = 0;
        this.pointerX = 0;
        this.smoothPointerX = 0;

        this.renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.12;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

        this.scene = new THREE.Scene();

        // Lightweight studio reflection for velvet sheen & gold motes
        const pmrem = new THREE.PMREMGenerator(this.renderer);
        const envScene = new RoomEnvironment();
        this.envRT = pmrem.fromScene(envScene, 0.06);
        this.scene.environment = this.envRT.texture;
        this.scene.environmentIntensity = 0.85;
        envScene.dispose();
        pmrem.dispose();

        this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
        this.camera.position.set(0, 0, 9.2);

        const keyLight = new THREE.DirectionalLight(0xfff4e8, 2.2);
        keyLight.position.set(4, 6, 7);
        this.scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xffb8c4, 1.3);
        rimLight.position.set(-5, -2, 3);
        this.scene.add(rimLight);

        const ambientLight = new THREE.AmbientLight(0xfff0ec, 0.55);
        this.scene.add(ambientLight);

        const isMobile = window.innerWidth < 768;
        this.petalCount = isMobile ? 22 : 36;
        this.moteCount = isMobile ? 16 : 26;

        // 1. 3D Curved Velvet Rose Petals (InstancedMesh)
        this.petalMat = new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            roughness: 0.56,
            metalness: 0.02,
            sheen: 0.95,
            sheenColor: new THREE.Color(0xff7f8e),
            sheenRoughness: 0.45,
            clearcoat: 0.18,
            clearcoatRoughness: 0.4,
            side: THREE.DoubleSide
        });

        this.petalMesh = new THREE.InstancedMesh(
            this.shared.petalGeometry,
            this.petalMat,
            this.petalCount
        );
        this.petalMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

        const palette = [
            new THREE.Color(0xc20616),
            new THREE.Color(0xda0000),
            new THREE.Color(0xb00514),
            new THREE.Color(0xdc2638),
            new THREE.Color(0xe87b8a)
        ];

        this.petals = [];
        for (let i = 0; i < this.petalCount; i++) {
            const c = palette[i % palette.length];
            this.petalMesh.setColorAt(i, c);

            this.petals.push({
                x: (Math.random() - 0.5) * 13.5,
                y: (Math.random() - 0.5) * 9.5,
                z: (Math.random() - 0.5) * 5.2 - 0.6,
                scale: 0.72 + Math.random() * 0.88,
                fallSpeed: 0.24 + Math.random() * 0.32,
                swayAmp: 0.4 + Math.random() * 0.65,
                swayFreq: 0.45 + Math.random() * 0.55,
                phase: Math.random() * Math.PI * 2,
                rx: Math.random() * Math.PI * 2,
                ry: Math.random() * Math.PI * 2,
                rz: Math.random() * Math.PI * 2,
                vrx: (Math.random() - 0.5) * 0.95,
                vry: (Math.random() - 0.5) * 1.15,
                vrz: (Math.random() - 0.5) * 0.75
            });
        }
        if (this.petalMesh.instanceColor) this.petalMesh.instanceColor.needsUpdate = true;
        this.scene.add(this.petalMesh);

        // 2. 3D Floating Champagne-Gold Pearl Dust Motes (InstancedMesh)
        this.moteMat = new THREE.MeshPhysicalMaterial({
            color: 0xf4cf84,
            metalness: 0.88,
            roughness: 0.16,
            clearcoat: 0.8,
            emissive: 0x5c3c0e,
            emissiveIntensity: 0.28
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
                x: (Math.random() - 0.5) * 13.0,
                y: (Math.random() - 0.5) * 9.0,
                z: (Math.random() - 0.5) * 4.5 - 0.8,
                riseSpeed: 0.08 + Math.random() * 0.14,
                phase: Math.random() * Math.PI * 2,
                scale: 0.022 + Math.random() * 0.028
            });
        }
        this.scene.add(this.moteMesh);

        this._dummy = new THREE.Object3D();

        this._onPointerMove = (e) => {
            if (window.innerWidth > 0) {
                this.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
            }
        };
        window.addEventListener('pointermove', this._onPointerMove, { passive: true });

        this.resize();
    }

    resize() {
        if (this.disposed) return;
        const w = Math.max(1, window.innerWidth || 1280);
        const h = Math.max(1, window.innerHeight || 800);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setSize(w, h, false);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();

        // Compute visible world bounds at z=0 so petals wrap smoothly offscreen
        const vFov = (this.camera.fov * Math.PI) / 180;
        this.boundY = Math.tan(vFov * 0.5) * this.camera.position.z + 1.4;
        this.boundX = this.boundY * this.camera.aspect + 1.4;
    }

    update(dt, elapsed, audioPlaying, scrollProgress) {
        if (this.disposed) return;

        const ease = 1 - Math.exp(-dt * 4.5);
        this.smoothScroll = lerp(this.smoothScroll, scrollProgress, ease);
        this.smoothPointerX = lerp(this.smoothPointerX, this.pointerX, ease);

        const speedMult = this.reducedMotion ? 0.12 : audioPlaying ? 1.18 : 1.0;
        const parallaxY = (this.smoothScroll - 0.5) * 1.45;
        const breezeX = this.smoothPointerX * 0.45;

        const dummy = this._dummy;

        for (let i = 0; i < this.petalCount; i++) {
            const p = this.petals[i];
            p.y -= p.fallSpeed * dt * speedMult;
            p.x += Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp * 0.24 * dt * speedMult;
            p.x += breezeX * 0.14 * dt * speedMult;

            p.rx += p.vrx * dt * speedMult;
            p.ry += p.vry * dt * speedMult;
            p.rz += p.vrz * dt * speedMult;

            if (p.y < -this.boundY) {
                p.y = this.boundY + Math.random() * 1.2;
                p.x = (Math.random() - 0.5) * this.boundX * 2;
            }
            if (p.x > this.boundX) p.x = -this.boundX;
            if (p.x < -this.boundX) p.x = this.boundX;

            dummy.position.set(
                p.x + Math.cos(elapsed * p.swayFreq * 0.7 + p.phase) * 0.18,
                p.y + parallaxY * (0.45 + (p.z + 3) * 0.12),
                p.z
            );
            dummy.rotation.set(p.rx, p.ry, p.rz);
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
                m.x + Math.sin(elapsed * 0.6 + m.phase) * 0.22,
                m.y + parallaxY * 0.65,
                m.z
            );
            dummy.rotation.set(elapsed * 0.6 + m.phase, elapsed * 0.8, 0);
            dummy.scale.setScalar(m.scale * twinkle);
            dummy.updateMatrix();
            this.moteMesh.setMatrixAt(i, dummy.matrix);
        }
        this.moteMesh.instanceMatrix.needsUpdate = true;

        this.camera.position.x = this.smoothPointerX * 0.22;
        this.camera.position.y = -parallaxY * 0.28;
        this.camera.lookAt(0, -parallaxY * 0.12, 0);

        this.renderer.render(this.scene, this.camera);
    }

    dispose() {
        if (this.disposed) return;
        this.disposed = true;
        window.removeEventListener('pointermove', this._onPointerMove);
        this.petalMat.dispose();
        this.moteMat.dispose();
        if (this.envRT) this.envRT.dispose();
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
            heartGeometry: createSculptedHeartGeometry(128, 56),
            miniHeartGeometry: createSculptedHeartGeometry(32, 16),
            pearlSphereGeometry: new THREE.SphereGeometry(1, 22, 16),
            sparkleGeometry: new THREE.OctahedronGeometry(1, 0),
            petalGeometry: createCurvedRosePetalGeometry(),
            microGrainTex: createMicroGrainTexture()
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
        if (sharedResources.microGrainTex) sharedResources.microGrainTex.dispose();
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
        const reduced = isReducedMotion();
        const shared = buildSharedResources();

        try {
            if (bgCanvas) {
                bgStage = new AmbientPetalsStage(bgCanvas, {
                    reducedMotion: reduced,
                    shared
                });
            }
            if (heroCanvas) {
                heroStage = new HeartStage(heroCanvas, {
                    kind: 'hero',
                    initialMaterial: currentMaterial,
                    reducedMotion: reduced,
                    shared
                });
            }
            if (keepsakeCanvas) {
                keepsakeStage = new HeartStage(keepsakeCanvas, {
                    kind: 'keepsake',
                    initialMaterial: currentMaterial,
                    reducedMotion: reduced,
                    shared
                });
            }
        } catch (err) {
            // Graceful fallback: never crash page if GPU context creation fails
            destroy();
            return false;
        }

        // Visibility gating via IntersectionObserver so off-screen 3D hearts pause GPU work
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
                    { rootMargin: '140px 0px 140px 0px', threshold: 0.01 }
                );
                stageByEl.forEach((_, el) => intersectionObserver.observe(el));
            }
        }

        // Crisp automatic resize tracking on heart portal containers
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
        init,
        setMaterial,
        getMaterial,
        pulseHeart,
        setScrollProgress,
        setAudioPlaying,
        resize,
        destroy
    };
})();

window.Valentime3D = Valentime3D;
window.dispatchEvent(new CustomEvent('valentime3d:ready', { detail: Valentime3D }));

export default Valentime3D;
