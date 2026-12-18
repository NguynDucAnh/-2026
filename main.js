/* ==========================================================================
   Gửi Cá Dàng của ck — 19/12
   Blender-Grade UI/UX Orchestrator:
   - Desktop Lenis Liquid Smooth Scroll + GSAP 3 / ScrollTrigger Scrubbing
   - Three.js PBR 3D Studio Sync (setScrollProgress, setPointer, setMaterial, pulseHeart)
   - Minimalist Desktop Magnetic Cursor (fine-pointer only; hidden on iPhone)
   - Smooth Angular-Velocity Cassette Reel Physics + Autoplay Sync
   - Chronological Timeline Gallery & Zero-Number Cameos
   - Juicy "Thả tim cho Hói 💛" (3D Shockwave + Ripple + 19-Heart Celebration)
   ========================================================================== */

(function () {
    'use strict';

    const DEFAULT_YOUTUBE_URL = 'https://www.youtube.com/watch?v=QxXYWMIQAcQ&t=100s';
    const DEFAULT_START_SECONDS = 100;
    const MILESTONE_HEARTS = 19;
    const THEME_STORAGE_KEY = 'letter_1912_theme';

    const THEME_CONFIG = {
        valentime: {
            metaColor: '#F3ECE9',
            defaultHeartMaterial: 'pearl',
            confettiColors: ['#DA0000', '#F4C88E', '#FFADAD', '#FAF5F0']
        },
        candlelight: {
            metaColor: '#120E11',
            defaultHeartMaterial: 'gold',
            confettiColors: ['#E8C47C', '#E85D75', '#F9E4A4', '#FAF2E8']
        },
        blush: {
            metaColor: '#FAF0F3',
            defaultHeartMaterial: 'rose',
            confettiColors: ['#C81D4E', '#F2A8BF', '#E5A98A', '#FFF4F7']
        }
    };

    let activeTheme = 'valentime';
    let userPickedHeartMaterial = false;
    let applyHeartPresetUI = () => {};

    const HEART_TINTS = {
        pearl: {
            coreA: '#FFFDFB',
            coreB: '#F5E6D3',
            coreC: '#D6B485',
            vein: '#D7A85C',
            aura: 'rgba(244, 200, 142, 0.42)'
        },
        velvet: {
            coreA: '#FF6B74',
            coreB: '#B50516',
            coreC: '#5C000C',
            vein: '#F9E4A4',
            aura: 'rgba(218, 0, 0, 0.22)'
        },
        gold: {
            coreA: '#FFF9DF',
            coreB: '#F0C46C',
            coreC: '#B88428',
            vein: '#FFF7D6',
            aura: 'rgba(240, 196, 108, 0.52)'
        },
        rose: {
            coreA: '#FFF2FD',
            coreB: '#F7A6D4',
            coreC: '#B85BB8',
            vein: '#FFFFFF',
            aura: 'rgba(247, 166, 212, 0.36)'
        },
        coral: {
            coreA: '#FFF0E8',
            coreB: '#FF9D7E',
            coreC: '#D46C56',
            vein: '#FFF4E8',
            aura: 'rgba(255, 157, 126, 0.46)'
        },
        jade: {
            coreA: '#F2FFF9',
            coreB: '#8FE8C7',
            coreC: '#4FA98C',
            vein: '#FFFFFF',
            aura: 'rgba(143, 232, 199, 0.44)'
        }
    };

    const reducedMotionQuery = window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : { matches: false };
    const finePointerQuery = window.matchMedia
        ? window.matchMedia('(hover: hover) and (pointer: fine)')
        : { matches: false };

    function prefersReducedMotion() {
        return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
    }

    function hasFinePointer() {
        return Boolean(finePointerQuery && finePointerQuery.matches);
    }

    function formatTime(seconds) {
        if (!Number.isFinite(seconds) || seconds < 0) return '1:40';
        const total = Math.floor(seconds);
        const mins = Math.floor(total / 60);
        const secs = total % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }

    function getAllPhotos() {
        return Array.isArray(window.LETTER_PHOTOS) ? window.LETTER_PHOTOS : [];
    }

    function getHeroPhotos() {
        const all = getAllPhotos();
        if (Array.isArray(window.LETTER_HERO_PHOTOS) && window.LETTER_HERO_PHOTOS.length > 0) {
            return window.LETTER_HERO_PHOTOS;
        }
        if (Array.isArray(window.LETTER_HERO_IDS) && window.LETTER_HERO_IDS.length > 0 && all.length > 0) {
            return window.LETTER_HERO_IDS.map((idx) => all[idx]).filter(Boolean);
        }
        return all.slice(0, 8);
    }

    /* ======================================================================
       1. PRELOADER VEIL (#EAE0D9)
       ====================================================================== */
    function initPreloader() {
        const preloader = document.getElementById('preloader');
        if (!preloader) return;

        if (prefersReducedMotion()) {
            preloader.classList.add('is-done');
            return;
        }

        const dismiss = () => preloader.classList.add('is-done');
        setTimeout(dismiss, 720);
        preloader.addEventListener('click', dismiss, { once: true });
    }

    /* ======================================================================
       2. THREE.JS BLENDER CYCLES 3D ENGINE + POINTER WIND + 2D FALLBACK
       ====================================================================== */
    let webglActive = false;
    let fallbackCanvasStarted = false;

    function boot3DEngine(api) {
        if (webglActive || !api || typeof api.init !== 'function') return false;
        try {
            const initialTheme = document.documentElement.getAttribute('data-theme') || 'valentime';
            const themeCfg = THEME_CONFIG[initialTheme] || THEME_CONFIG.valentime;
            const ok = api.init({
                bgCanvas: '#bg-canvas',
                heroCanvas: '#hero-3d-canvas',
                keepsakeCanvas: '#keepsake-3d-canvas',
                initialMaterial: themeCfg.defaultHeartMaterial,
                initialTheme: initialTheme
            });
            if (ok) {
                webglActive = true;
                document.body.classList.add('has-webgl-3d');
                if (typeof api.setTheme === 'function') {
                    api.setTheme(activeTheme);
                }
                if (!userPickedHeartMaterial) {
                    applyHeartPresetUI(themeCfg.defaultHeartMaterial, false);
                }
                return true;
            }
        } catch (err) {
            // Graceful fallback below
        }
        return false;
    }

    function init2DFallbackPetalCanvas() {
        if (webglActive || fallbackCanvasStarted) return;
        const canvas = document.getElementById('bg-canvas');
        if (!canvas || !canvas.getContext) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        fallbackCanvasStarted = true;
        let width = window.innerWidth;
        let height = window.innerHeight;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);
        let particles = [];
        let rafId = null;
        let tick = 0;

        const shades = ['#DA0000', '#A80614', '#5C000C', '#E34654'];

        function createParticle(fromTop) {
            return {
                x: Math.random() * width,
                y: fromTop ? -24 : Math.random() * height,
                size: 7 + Math.random() * 9,
                speedY: 0.35 + Math.random() * 0.5,
                speedX: (Math.random() - 0.45) * 0.45,
                swayOffset: Math.random() * Math.PI * 2,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.02,
                opacity: 0.45 + Math.random() * 0.35,
                color: shades[Math.floor(Math.random() * shades.length)]
            };
        }

        function resize() {
            width = window.innerWidth;
            height = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const target = width < 640 ? 18 : 28;
            while (particles.length < target) particles.push(createParticle(false));
            if (particles.length > target) particles.length = target;
        }

        function drawFrame(advance) {
            ctx.clearRect(0, 0, width, height);
            if (advance) tick += 0.014;
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                if (advance) {
                    p.y += p.speedY;
                    p.x += p.speedX + Math.sin(tick + p.swayOffset) * 0.32;
                    p.rot += p.rotSpeed;
                    if (p.y > height + 28) {
                        particles[i] = createParticle(true);
                        continue;
                    }
                }
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.globalAlpha = p.opacity;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.ellipse(0, 0, p.size * 0.52, p.size * 0.9, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }

        function loop() {
            if (document.hidden || prefersReducedMotion() || webglActive) {
                rafId = null;
                return;
            }
            drawFrame(true);
            rafId = requestAnimationFrame(loop);
        }

        window.addEventListener('resize', resize, { passive: true });
        resize();
        if (prefersReducedMotion()) drawFrame(false);
        else rafId = requestAnimationFrame(loop);
    }

    function init3DOrchestration() {
        // Feed normalized pointer coordinates into Valentime3D for wind-reactive 3D rose petals
        window.addEventListener(
            'pointermove',
            (event) => {
                if (!window.Valentime3D || typeof window.Valentime3D.setPointer !== 'function') return;
                const w = window.innerWidth || 1;
                const h = window.innerHeight || 1;
                const nx = (event.clientX / w) * 2 - 1;
                const ny = -((event.clientY / h) * 2 - 1);
                window.Valentime3D.setPointer(nx, ny);
            },
            { passive: true }
        );

        if (window.Valentime3D && boot3DEngine(window.Valentime3D)) {
            return;
        }

        window.addEventListener(
            'valentime3d:ready',
            (event) => {
                const api = (event && event.detail) || window.Valentime3D;
                if (!boot3DEngine(api)) {
                    init2DFallbackPetalCanvas();
                }
            },
            { once: true }
        );

        setTimeout(() => {
            if (!webglActive) {
                if (window.Valentime3D && boot3DEngine(window.Valentime3D)) return;
                init2DFallbackPetalCanvas();
            }
        }, 700);
    }

    /* ======================================================================
       2B. LUXURY 3-THEME GEMSTONE SWITCHER (VALENTIME / CANDLELIGHT / BLUSH)
       ====================================================================== */
    function initThemeSwitcher() {
        const switcher = document.getElementById('theme-switcher');
        const metaTheme = document.querySelector('meta[name="theme-color"]');
        const root = document.documentElement;
        let transitionTimer = null;

        const buttons = switcher
            ? Array.from(switcher.querySelectorAll('[data-theme-choice]'))
            : [];

        function getInitialTheme() {
            const attr = root.getAttribute('data-theme');
            if (attr && THEME_CONFIG[attr]) return attr;
            try {
                const saved = localStorage.getItem(THEME_STORAGE_KEY);
                if (saved && THEME_CONFIG[saved]) return saved;
            } catch (e) {}
            return 'valentime';
        }

        function applyTheme(key, interactive) {
            const themeKey = THEME_CONFIG[key] ? key : 'valentime';
            const cfg = THEME_CONFIG[themeKey];
            activeTheme = themeKey;

            if (interactive && !prefersReducedMotion()) {
                root.classList.add('theme-transitioning');
                if (transitionTimer) clearTimeout(transitionTimer);
                transitionTimer = setTimeout(() => {
                    root.classList.remove('theme-transitioning');
                }, 540);
            }

            root.setAttribute('data-theme', themeKey);
            if (metaTheme) metaTheme.setAttribute('content', cfg.metaColor);

            if (interactive) {
                try {
                    localStorage.setItem(THEME_STORAGE_KEY, themeKey);
                } catch (e) {}
            }

            buttons.forEach((btn) => {
                const isSelected = btn.getAttribute('data-theme-choice') === themeKey;
                btn.classList.toggle('is-active', isSelected);
                btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
            });

            if (window.Valentime3D && typeof window.Valentime3D.setTheme === 'function') {
                window.Valentime3D.setTheme(themeKey);
            }

            if (!userPickedHeartMaterial) {
                applyHeartPresetUI(cfg.defaultHeartMaterial, interactive);
            }
        }

        buttons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const chosen = btn.getAttribute('data-theme-choice');
                if (chosen) applyTheme(chosen, true);
            });
        });

        applyTheme(getInitialTheme(), false);
    }

    /* ======================================================================
       3. DESKTOP LIQUID SMOOTH SCROLL (LENIS + GSAP SCROLLTO / TICKER)
       ====================================================================== */
    let lenisInstance = null;

    function scrollToTarget(target, offsetY) {
        if (lenisInstance) {
            lenisInstance.scrollTo(target, {
                offset: offsetY || 0,
                duration: 1.2
            });
            return;
        }
        if (!prefersReducedMotion() && window.gsap && window.ScrollToPlugin) {
            window.gsap.to(window, {
                duration: 1.05,
                scrollTo: {
                    y: target,
                    offsetY: offsetY ? Math.abs(offsetY) : 0,
                    autoKill: true
                },
                ease: 'power3.inOut'
            });
            return;
        }
        if (typeof target === 'number') {
            window.scrollTo({ top: target, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
            return;
        }
        if (target && typeof target.scrollIntoView === 'function') {
            target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        }
    }

    function initLenisSmoothScroll(onScrollCallback) {
        // Keep iOS / iPhone 15 Pro Max native 120Hz touch scroll untouched; activate Lenis on Desktop fine pointer
        if (!hasFinePointer() || prefersReducedMotion() || typeof window.Lenis !== 'function') {
            return;
        }

        try {
            lenisInstance = new window.Lenis({
                duration: 1.15,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                smoothWheel: true,
                wheelMultiplier: 0.95
            });

            lenisInstance.on('scroll', () => {
                if (window.ScrollTrigger && typeof window.ScrollTrigger.update === 'function') {
                    window.ScrollTrigger.update();
                }
                if (typeof onScrollCallback === 'function') {
                    onScrollCallback();
                }
            });

            if (window.gsap && window.gsap.ticker) {
                window.gsap.ticker.add((time) => {
                    if (lenisInstance) lenisInstance.raf(time * 1000);
                });
                window.gsap.ticker.lagSmoothing(0);
            } else {
                const raf = (time) => {
                    if (lenisInstance) lenisInstance.raf(time);
                    requestAnimationFrame(raf);
                };
                requestAnimationFrame(raf);
            }

            // Pause Lenis while Cinema Lightbox is open so modal scroll never leaks to page
            const lightboxEl = document.getElementById('gallery-lightbox');
            if (lightboxEl && 'MutationObserver' in window) {
                const mo = new MutationObserver(() => {
                    if (!lenisInstance) return;
                    if (lightboxEl.classList.contains('is-open')) lenisInstance.stop();
                    else lenisInstance.start();
                });
                mo.observe(lightboxEl, { attributes: true, attributeFilter: ['class'] });
            }
        } catch (err) {
            lenisInstance = null;
        }
    }

    /* ======================================================================
       4. MINIMALIST MAGNETIC CURSOR (DESKTOP pointer: fine ONLY)
       ====================================================================== */
    function initMagneticCursor() {
        if (!hasFinePointer() || prefersReducedMotion()) return;

        const root = document.getElementById('magnetic-cursor');
        const ring = document.getElementById('magnetic-cursor-ring');
        const dot = document.getElementById('magnetic-cursor-dot');
        const label = document.getElementById('magnetic-cursor-label');
        if (!root || !ring || !dot || !label) return;

        let targetX = -100;
        let targetY = -100;
        let ringX = -100;
        let ringY = -100;
        let visible = false;
        let rafId = null;

        function setCursorMode(mode, badgeText) {
            root.classList.toggle('is-hover', mode === 'hover');
            root.classList.toggle('is-badge', mode === 'badge');
            label.textContent = mode === 'badge' ? badgeText : '';
        }

        function tick() {
            if (document.hidden || !visible) {
                rafId = null;
                return;
            }
            const dx = targetX - ringX;
            const dy = targetY - ringY;
            ringX += dx * 0.18;
            ringY += dy * 0.18;

            ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
            dot.style.transform = `translate3d(${targetX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)`;

            if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15) {
                rafId = requestAnimationFrame(tick);
            } else {
                ringX = targetX;
                ringY = targetY;
                ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
                rafId = null;
            }
        }

        window.addEventListener(
            'pointermove',
            (event) => {
                if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
                targetX = event.clientX;
                targetY = event.clientY;
                if (!visible) {
                    visible = true;
                    ringX = targetX;
                    ringY = targetY;
                    root.classList.add('is-visible');
                }
                if (!rafId) rafId = requestAnimationFrame(tick);

                const el = event.target;
                if (!el || typeof el.closest !== 'function') return;

                const cursorTarget = el.closest('[data-cursor]');
                if (cursorTarget) {
                    setCursorMode('badge', cursorTarget.getAttribute('data-cursor') || '');
                    return;
                }
                if (el.closest('.lg-card-btn, .cameo-item')) {
                    setCursorMode('badge', 'XEM');
                    return;
                }
                if (el.closest('button, a, .cassette-window, .music-progress-track')) {
                    setCursorMode('hover', '');
                    return;
                }
                setCursorMode('default', '');
            },
            { passive: true }
        );

        document.addEventListener('pointerleave', () => {
            visible = false;
            root.classList.remove('is-visible');
        });
    }

    /* ======================================================================
       5. CURSOR-TRACKING OBSIDIAN CTA GLOW & SUBTLE MAGNETIC PULL
       ====================================================================== */
    function initCursorGlowButtons() {
        const fine = hasFinePointer() && !prefersReducedMotion();

        document.querySelectorAll('.btn-primary').forEach((btn) => {
            btn.addEventListener('pointermove', (event) => {
                const rect = btn.getBoundingClientRect();
                if (rect.width <= 0 || rect.height <= 0) return;
                const x = ((event.clientX - rect.left) / rect.width) * 100;
                const y = ((event.clientY - rect.top) / rect.height) * 100;
                btn.style.setProperty('--x', `${x.toFixed(1)}%`);
                btn.style.setProperty('--y', `${y.toFixed(1)}%`);

                if (fine) {
                    const mx = ((event.clientX - rect.left) / rect.width - 0.5) * 7;
                    const my = ((event.clientY - rect.top) / rect.height - 0.5) * 5;
                    btn.style.transform = `translate3d(${mx.toFixed(1)}px, ${(my - 2).toFixed(1)}px, 0)`;
                }
            });

            btn.addEventListener('pointerleave', () => {
                btn.style.transform = '';
            });
        });
    }

    /* ======================================================================
       6. ZERO-NUMBER OVAL CAMEO HIGHLIGHT RAIL
       ====================================================================== */
    function renderCameoRail() {
        const rail = document.getElementById('cameo-rail');
        if (!rail) return;

        const all = getAllPhotos();
        const heroes = getHeroPhotos();
        if (heroes.length === 0) return;

        const frag = document.createDocumentFragment();
        heroes.forEach((photo) => {
            const globalIndex = all.findIndex((p) => p.id === photo.id);
            const targetIdx = globalIndex >= 0 ? globalIndex : Math.max(0, (photo.id || 1) - 1);
            const label = photo.dateLabel || photo.chapterTitle || 'Kỷ niệm 2026';

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'cameo-item';
            btn.dataset.photoIndex = String(targetIdx);
            btn.setAttribute('aria-label', `Mở ảnh kỷ niệm ngày ${label}`);

            const media = document.createElement('span');
            media.className = 'cameo-item__media';

            const img = document.createElement('img');
            img.src = photo.thumb;
            img.alt = `Khoảnh khắc ${label}`;
            img.loading = 'lazy';
            img.decoding = 'async';
            if (photo.thumbWidth) img.width = photo.thumbWidth;
            if (photo.thumbHeight) img.height = photo.thumbHeight;

            const dateBadge = document.createElement('span');
            dateBadge.className = 'cameo-item__date';
            dateBadge.textContent = label;

            media.appendChild(img);
            btn.appendChild(media);
            btn.appendChild(dateBadge);

            btn.addEventListener('click', () => {
                if (window.LetterGallery && typeof window.LetterGallery.openLightbox === 'function') {
                    window.LetterGallery.openLightbox(targetIdx);
                }
            });

            frag.appendChild(btn);
        });

        rail.innerHTML = '';
        rail.appendChild(frag);
    }

    /* ======================================================================
       7. AMBIENT TAP SPARKLES
       ====================================================================== */
    function spawnSparkleBurst(x, y, count) {
        const glyphs = ['✦', '♡', '✧', '·'];
        const colors = ['#DA0000', '#C89E5D', '#A80614', '#E8B86A'];
        const actualCount = prefersReducedMotion() ? Math.min(count, 3) : count;

        for (let i = 0; i < actualCount; i++) {
            const el = document.createElement('span');
            el.className = 'tap-sparkle';
            el.setAttribute('aria-hidden', 'true');
            el.textContent = glyphs[i % glyphs.length];
            el.style.left = `${x}px`;
            el.style.top = `${y}px`;
            el.style.fontSize = `${10 + Math.random() * 10}px`;
            el.style.color = colors[i % colors.length];

            const angle = (Math.PI * 2 * i) / actualCount + (Math.random() - 0.5) * 0.55;
            const dist = 24 + Math.random() * 48;
            el.style.setProperty('--sx', `${Math.cos(angle) * dist}px`);
            el.style.setProperty('--sy', `${Math.sin(angle) * dist - 14}px`);
            el.style.setProperty('--ss', `${0.7 + Math.random() * 0.65}`);
            el.style.setProperty('--sr', `${(Math.random() - 0.5) * 90}deg`);

            document.body.appendChild(el);
            setTimeout(() => el.remove(), 860);
        }
    }

    function initTapSparkles() {
        document.addEventListener('click', (event) => {
            const target = event.target;
            if (!target || typeof target.closest !== 'function') return;
            if (
                target.closest(
                    'button, a, [role="button"], .cassette-widget, .lg-lightbox, .site-header, .portal-3d-canvas'
                )
            ) {
                return;
            }
            if (window.getSelection && String(window.getSelection()).trim().length > 0) return;

            spawnSparkleBurst(event.clientX, event.clientY, 5);
        });
    }

    /* ======================================================================
       8. RIGHT-CORNER SPINNING CASSETTE DECK (SMOOTH REEL SPIN-UP/COAST-DOWN)
       ====================================================================== */
    const musicBridge = {
        triggerOnOpen: () => {}
    };

    function initCassetteMusicDeck() {
        const widget = document.getElementById('cassette-widget');
        const cassetteWindow = document.getElementById('cassette-window');
        const headerSoundBtn = document.getElementById('header-sound-btn');
        const headerSoundLabel = document.getElementById('header-sound-label');
        if (!widget) return;

        const reels = Array.from(widget.querySelectorAll('.cassette-reel'));
        const playBtn = document.getElementById('music-play-btn');
        const replay140Btn = document.getElementById('music-replay-btn');
        const muteBtn = document.getElementById('music-mute-btn');
        const ytIconLink = document.getElementById('music-yt-link');
        const titleEl = document.getElementById('music-title');
        const artistEl = document.getElementById('music-artist');
        const timeEl = document.getElementById('music-time');
        const progressTrack = document.getElementById('music-progress-track');
        const progressFill = document.getElementById('music-progress-fill');
        const progressMarker = document.getElementById('music-progress-marker');
        const noticeBar = document.getElementById('music-notice');
        const noticeText = document.getElementById('music-notice-text');
        const noticeYtLink = document.getElementById('music-notice-yt');

        // Silky analog tape reel inertia physics (smooth spin-up & coast-down)
        let reelAngle = 0;
        let reelOmega = 0; // deg/s
        let targetOmega = 0;
        let reelRafId = null;
        let lastReelTs = 0;

        function stepReels(ts) {
            if (document.hidden || prefersReducedMotion()) {
                reelRafId = null;
                return;
            }
            const dt = lastReelTs ? Math.min(0.05, (ts - lastReelTs) / 1000) : 0.016;
            lastReelTs = ts;

            const accel = targetOmega > reelOmega ? 5.2 : 3.4;
            reelOmega += (targetOmega - reelOmega) * Math.min(1, dt * accel);

            if (Math.abs(reelOmega) < 0.35 && targetOmega === 0) {
                reelOmega = 0;
                reelRafId = null;
                return;
            }

            reelAngle = (reelAngle + reelOmega * dt) % 360;
            const tf = `rotate3d(0, 0, 1, ${reelAngle.toFixed(1)}deg)`;
            for (let i = 0; i < reels.length; i++) {
                reels[i].style.transform = tf;
            }
            reelRafId = requestAnimationFrame(stepReels);
        }

        function setReelSpinning(playing) {
            targetOmega = playing && !prefersReducedMotion() ? 108 : 0;
            if ((targetOmega > 0 || reelOmega > 0.35) && !reelRafId && !document.hidden) {
                lastReelTs = 0;
                reelRafId = requestAnimationFrame(stepReels);
            }
        }

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && targetOmega > 0 && !reelRafId) {
                lastReelTs = 0;
                reelRafId = requestAnimationFrame(stepReels);
            }
        });

        const playIconSvg =
            '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.02-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z"/></svg>';
        const pauseIconSvg =
            '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1.4"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.4"/></svg>';
        const loadingIconSvg =
            '<svg class="icon-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9"/></svg>';
        const volumeOnSvg =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
        const volumeOffSvg =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

        let lastKnownVolume = 80;
        let latestState = {
            state: 'idle',
            currentTime: DEFAULT_START_SECONDS,
            duration: 0,
            startSeconds: DEFAULT_START_SECONDS,
            volume: 80,
            isMuted: false,
            usingFallback: false,
            autoplayBlocked: false,
            waitingForGesture: false,
            trackTitle: 'để dành cho em',
            artist: 'Dangrangto',
            youtubeUrl: DEFAULT_YOUTUBE_URL,
            errorReason: null
        };

        function getController() {
            return window.LetterMusic || null;
        }

        function setNotice(message, showYtLink) {
            if (!noticeBar || !noticeText) return;
            if (!message) {
                noticeBar.classList.remove('is-visible');
                return;
            }
            noticeText.textContent = message;
            if (noticeYtLink) {
                noticeYtLink.style.display = showYtLink ? 'inline-flex' : 'none';
            }
            noticeBar.classList.add('is-visible');
        }

        function renderState(rawState) {
            if (!rawState) return;
            latestState = Object.assign({}, latestState, rawState);

            const isPlaying = latestState.state === 'playing';
            const isLoading = latestState.state === 'loading';
            const isError = latestState.state === 'error';
            const isMuted = Boolean(latestState.isMuted) || latestState.volume === 0;
            const waitingGesture =
                !isPlaying && Boolean(latestState.waitingForGesture || latestState.autoplayBlocked);
            const startSec = Number.isFinite(latestState.startSeconds)
                ? latestState.startSeconds
                : DEFAULT_START_SECONDS;
            const ytUrl = latestState.youtubeUrl || DEFAULT_YOUTUBE_URL;

            if (latestState.volume > 0) lastKnownVolume = latestState.volume;

            widget.classList.toggle('is-playing', isPlaying);
            widget.classList.toggle('is-waiting-gesture', waitingGesture);
            setReelSpinning(isPlaying);

            if (window.Valentime3D && typeof window.Valentime3D.setAudioPlaying === 'function') {
                window.Valentime3D.setAudioPlaying(isPlaying && !isMuted);
            }

            if (headerSoundBtn) {
                const soundActive = isPlaying && !isMuted;
                headerSoundBtn.classList.toggle('is-playing', soundActive);
                headerSoundBtn.setAttribute('aria-pressed', soundActive ? 'true' : 'false');
                if (headerSoundLabel) {
                    headerSoundLabel.textContent = soundActive ? 'SOUND ON' : 'SOUND OFF';
                }
            }

            if (titleEl && latestState.trackTitle) titleEl.textContent = latestState.trackTitle;
            if (artistEl && latestState.artist) artistEl.textContent = latestState.artist;
            if (ytIconLink) ytIconLink.href = ytUrl;
            if (noticeYtLink) noticeYtLink.href = ytUrl;

            if (playBtn) {
                if (isPlaying) {
                    playBtn.innerHTML = pauseIconSvg;
                    playBtn.setAttribute('aria-label', 'Tạm dừng nhạc');
                    playBtn.setAttribute('title', 'Tạm dừng');
                    playBtn.setAttribute('aria-pressed', 'true');
                    playBtn.classList.remove('needs-tap');
                } else if (isLoading) {
                    playBtn.innerHTML = loadingIconSvg;
                    playBtn.setAttribute('aria-label', 'Đang tải nhạc');
                    playBtn.setAttribute('title', 'Đang tải...');
                    playBtn.setAttribute('aria-pressed', 'false');
                } else {
                    playBtn.innerHTML = playIconSvg;
                    playBtn.setAttribute('aria-label', 'Phát nhạc từ 1:40');
                    playBtn.setAttribute('title', 'Phát từ 1:40');
                    playBtn.setAttribute('aria-pressed', 'false');
                    playBtn.classList.toggle('needs-tap', waitingGesture);
                }
            }

            if (muteBtn) {
                muteBtn.innerHTML = isMuted ? volumeOffSvg : volumeOnSvg;
                muteBtn.setAttribute('aria-label', isMuted ? 'Bật âm thanh' : 'Tắt âm thanh');
                muteBtn.setAttribute('title', isMuted ? 'Bật tiếng' : 'Tắt tiếng');
                muteBtn.setAttribute('aria-pressed', isMuted ? 'true' : 'false');
            }

            const cur = Number.isFinite(latestState.currentTime) ? latestState.currentTime : startSec;
            const dur = Number.isFinite(latestState.duration) ? latestState.duration : 0;

            if (timeEl) {
                if (isLoading) timeEl.textContent = 'Đang tải...';
                else if (latestState.usingFallback && isPlaying) timeEl.textContent = 'Hộp nhạc';
                else if (dur > 0) timeEl.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
                else timeEl.textContent = formatTime(cur);
            }

            if (progressFill) {
                let pct = 0;
                if (dur > 0) pct = Math.max(0, Math.min(100, (cur / dur) * 100));
                else if (isPlaying) pct = 50;
                progressFill.style.width = `${pct.toFixed(1)}%`;
            }

            if (progressMarker) {
                if (dur > startSec) {
                    const markerPct = Math.max(4, Math.min(96, (startSec / dur) * 100));
                    progressMarker.style.left = `${markerPct.toFixed(1)}%`;
                    progressMarker.style.opacity = '0.9';
                } else {
                    progressMarker.style.opacity = '0';
                }
            }

            if (latestState.usingFallback) setNotice('Hộp nhạc', true);
            else if (isError) setNotice('YouTube', true);
            else setNotice('', false);
        }

        function handleTogglePlay() {
            const ctrl = getController();
            if (!ctrl) return;
            if (typeof ctrl.toggle === 'function') ctrl.toggle();
            else if (latestState.state === 'playing' && typeof ctrl.pause === 'function') ctrl.pause();
            else if (typeof ctrl.play === 'function') ctrl.play();
        }

        if (playBtn) playBtn.addEventListener('click', handleTogglePlay);
        if (cassetteWindow) {
            cassetteWindow.addEventListener('click', handleTogglePlay);
            cassetteWindow.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    handleTogglePlay();
                }
            });
        }

        if (headerSoundBtn) {
            headerSoundBtn.addEventListener('click', () => {
                const ctrl = getController();
                if (!ctrl) return;
                if (latestState.state === 'playing' && latestState.isMuted && typeof ctrl.unmute === 'function') {
                    ctrl.unmute();
                } else {
                    handleTogglePlay();
                }
            });
        }

        if (replay140Btn) {
            replay140Btn.addEventListener('click', () => {
                const ctrl = getController();
                if (!ctrl) return;
                if (typeof ctrl.replayFromHighlight === 'function') ctrl.replayFromHighlight();
                else if (typeof ctrl.play === 'function') ctrl.play();
            });
        }

        if (muteBtn) {
            muteBtn.addEventListener('click', () => {
                const ctrl = getController();
                if (!ctrl) return;
                if (typeof ctrl.toggleMute === 'function') {
                    ctrl.toggleMute();
                } else if (typeof ctrl.setVolume === 'function') {
                    const currentlyMuted = Boolean(latestState.isMuted) || latestState.volume === 0;
                    ctrl.setVolume(currentlyMuted ? Math.max(40, lastKnownVolume) : 0);
                }
            });
        }

        if (progressTrack) {
            progressTrack.addEventListener('click', (event) => {
                const ctrl = getController();
                if (!ctrl || typeof ctrl.seekTo !== 'function') return;
                const dur = Number(latestState.duration);
                if (!Number.isFinite(dur) || dur <= 0) return;
                const rect = progressTrack.getBoundingClientRect();
                if (rect.width <= 0) return;
                const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
                ctrl.seekTo(ratio * dur);
            });
        }

        const ctrl = getController();
        if (ctrl) {
            if (typeof ctrl.onStateChange === 'function') ctrl.onStateChange(renderState);
            if (typeof ctrl.getState === 'function') renderState(ctrl.getState());
        } else {
            renderState(latestState);
        }

        musicBridge.triggerOnOpen = function () {
            const c = getController();
            if (!c) return;
            const current = typeof c.getState === 'function' ? c.getState() : latestState;
            if (current && current.state === 'playing') return;
            if (typeof c.play === 'function') c.play();
        };
    }

    /* ======================================================================
       9. NAVIGATION, GSAP SCRUBBED HERO PARALLAX & SCROLL CHOREOGRAPHY
       ====================================================================== */
    function initNavigationAndMotion() {
        const siteHeader = document.getElementById('site-header');
        const heroStage = document.getElementById('hero-stage');
        const startBtn = document.getElementById('start-journey-btn');
        const heroPortal = document.getElementById('hero-portal');
        const storySection = document.getElementById('story-section');
        const letterSection = document.getElementById('letter-section');
        const gallerySection = document.getElementById('gallery-section');
        const backToTopBtn = document.getElementById('back-to-top-btn');
        const headerSlideshowBtn = document.getElementById('header-slideshow-btn');
        const drawerSlideshowBtn = document.getElementById('drawer-slideshow-btn');

        const menuOpenBtn = document.getElementById('menu-open-btn');
        const menuCloseBtn = document.getElementById('menu-close-btn');
        const mobileDrawer = document.getElementById('mobile-drawer');
        const navLinks = Array.from(document.querySelectorAll('.header-nav__link[data-nav-target]'));
        const blurBeats = Array.from(document.querySelectorAll('.blur-beat'));
        const revealLines = Array.from(document.querySelectorAll('.reveal-line'));

        function revealAllStoryText() {
            blurBeats.forEach((el) => el.classList.add('is-crisp'));
            revealLines.forEach((el) => el.classList.add('shown'));
        }

        function updateScrollDrivenState() {
            if (siteHeader) {
                siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
            }
            const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
            if (window.Valentime3D && typeof window.Valentime3D.setScrollProgress === 'function') {
                window.Valentime3D.setScrollProgress(progress);
            }
        }

        // Start Desktop Lenis smooth scroll synced with GSAP ticker
        initLenisSmoothScroll(updateScrollDrivenState);
        window.addEventListener('scroll', updateScrollDrivenState, { passive: true });
        updateScrollDrivenState();

        // Smooth Lenis / GSAP ScrollTo anchor links
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener('click', (event) => {
                const href = anchor.getAttribute('href');
                if (!href || href.length < 2) return;
                const dest = document.querySelector(href);
                if (!dest) return;
                if (lenisInstance || (!prefersReducedMotion() && window.gsap && window.ScrollToPlugin)) {
                    event.preventDefault();
                    scrollToTarget(dest, -72);
                }
            });
        });

        // Mobile Drawer
        function openDrawer() {
            if (!mobileDrawer) return;
            mobileDrawer.classList.add('is-open');
            mobileDrawer.setAttribute('aria-hidden', 'false');
            if (menuOpenBtn) menuOpenBtn.setAttribute('aria-expanded', 'true');
            if (lenisInstance) lenisInstance.stop();
        }

        function closeDrawer() {
            if (!mobileDrawer) return;
            mobileDrawer.classList.remove('is-open');
            mobileDrawer.setAttribute('aria-hidden', 'true');
            if (menuOpenBtn) menuOpenBtn.setAttribute('aria-expanded', 'false');
            if (lenisInstance) lenisInstance.start();
        }

        if (menuOpenBtn) menuOpenBtn.addEventListener('click', openDrawer);
        if (menuCloseBtn) menuCloseBtn.addEventListener('click', closeDrawer);
        if (mobileDrawer) {
            mobileDrawer.querySelectorAll('[data-drawer-link]').forEach((link) => {
                link.addEventListener('click', () => {
                    closeDrawer();
                    revealAllStoryText();
                });
            });
        }
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && mobileDrawer && mobileDrawer.classList.contains('is-open')) {
                closeDrawer();
            }
        });

        function launchJourney(originEl) {
            musicBridge.triggerOnOpen();
            if (window.Valentime3D && typeof window.Valentime3D.pulseHeart === 'function') {
                window.Valentime3D.pulseHeart('hero');
            }
            if (originEl) {
                const rect = originEl.getBoundingClientRect();
                spawnSparkleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 10);
            }
            if (storySection) {
                scrollToTarget(storySection, -72);
            }
            setTimeout(() => {
                blurBeats.forEach((el) => el.classList.add('is-crisp'));
            }, 220);
        }

        if (startBtn) startBtn.addEventListener('click', () => launchJourney(startBtn));

        // 360° Drag vs Tap discrimination on Hero 3D Heart portal
        if (heroPortal) {
            let downX = 0;
            let downY = 0;
            heroPortal.addEventListener(
                'pointerdown',
                (event) => {
                    downX = event.clientX;
                    downY = event.clientY;
                },
                { passive: true }
            );
            heroPortal.addEventListener(
                'pointerup',
                (event) => {
                    const moved = Math.hypot(event.clientX - downX, event.clientY - downY);
                    if (moved < 7) {
                        musicBridge.triggerOnOpen();
                        if (window.Valentime3D && typeof window.Valentime3D.pulseHeart === 'function') {
                            window.Valentime3D.pulseHeart('hero');
                        }
                    }
                },
                { passive: true }
            );
        }

        if (headerSlideshowBtn) {
            headerSlideshowBtn.addEventListener('click', () => {
                if (window.LetterGallery && typeof window.LetterGallery.startSlideshow === 'function') {
                    window.LetterGallery.startSlideshow(0);
                }
            });
        }

        if (drawerSlideshowBtn) {
            drawerSlideshowBtn.addEventListener('click', () => {
                closeDrawer();
                if (window.LetterGallery && typeof window.LetterGallery.startSlideshow === 'function') {
                    window.LetterGallery.startSlideshow(0);
                }
            });
        }

        if (backToTopBtn) {
            backToTopBtn.addEventListener('click', () => {
                scrollToTarget(0, 0);
            });
        }

        // Motion choreography: GSAP + ScrollTrigger (scrubbed Hero parallax + chapter reveals)
        if (prefersReducedMotion()) {
            revealAllStoryText();
        } else if (window.gsap && window.ScrollTrigger) {
            if (window.ScrollToPlugin) {
                window.gsap.registerPlugin(window.ScrollTrigger, window.ScrollToPlugin);
            } else {
                window.gsap.registerPlugin(window.ScrollTrigger);
            }

            // Scrubbed GPU-only Hero Parallax
            if (heroStage) {
                const heroTl = window.gsap.timeline({
                    scrollTrigger: {
                        trigger: heroStage,
                        start: 'top top',
                        end: 'bottom top',
                        scrub: 0.7
                    }
                });
                heroTl
                    .to('.hero-numeral--left', { x: -34, y: -28, opacity: 0.45, ease: 'none' }, 0)
                    .to('.hero-numeral--right', { x: 34, y: -28, opacity: 0.45, ease: 'none' }, 0)
                    .to('.hero-crimson-script', { y: -24, ease: 'none' }, 0)
                    .to('.hero-tagline, .hero-cta-group', { y: -20, opacity: 0.55, ease: 'none' }, 0);
            }

            // Smooth blur-to-crisp narrative beats
            blurBeats.forEach((beat) => {
                window.ScrollTrigger.create({
                    trigger: beat,
                    start: 'top 86%',
                    once: true,
                    onEnter: () => beat.classList.add('is-crisp')
                });
            });

            // Editorial letter reveal
            if (letterSection) {
                window.ScrollTrigger.create({
                    trigger: letterSection,
                    start: 'top 84%',
                    once: true,
                    onEnter: () => {
                        revealLines.forEach((el, idx) => {
                            setTimeout(() => el.classList.add('shown'), 60 + idx * 115);
                        });
                    }
                });
                letterSection.addEventListener('click', () => {
                    revealLines.forEach((el) => el.classList.add('shown'));
                });
            }

            // Gentle GPU chapter entrances for Timeline sections
            const chapters = document.querySelectorAll('.lg-chapter-head');
            chapters.forEach((head) => {
                window.gsap.fromTo(
                    head,
                    { y: 18, opacity: 0.15 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: 0.72,
                        ease: 'power3.out',
                        scrollTrigger: {
                            trigger: head,
                            start: 'top 90%',
                            once: true
                        }
                    }
                );
            });
        } else if ('IntersectionObserver' in window) {
            const beatObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('is-crisp');
                            beatObserver.unobserve(entry.target);
                        }
                    });
                },
                { rootMargin: '0px 0px -10% 0px', threshold: 0.08 }
            );
            blurBeats.forEach((el) => beatObserver.observe(el));

            let letterRevealed = false;
            const letterObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting && !letterRevealed) {
                            letterRevealed = true;
                            revealLines.forEach((el, idx) => {
                                setTimeout(() => el.classList.add('shown'), 80 + idx * 130);
                            });
                            letterObserver.disconnect();
                        }
                    });
                },
                { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
            );
            if (letterSection) {
                letterObserver.observe(letterSection);
                letterSection.addEventListener('click', () => {
                    revealLines.forEach((el) => el.classList.add('shown'));
                });
            }
        } else {
            revealAllStoryText();
        }

        // Active Nav Scroll Spy
        if ('IntersectionObserver' in window) {
            const sections = [storySection, letterSection, gallerySection].filter(Boolean);
            const spy = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;
                        const id = entry.target.id;
                        navLinks.forEach((link) => {
                            link.classList.toggle('is-active', link.dataset.navTarget === id);
                        });
                    });
                },
                { rootMargin: '-28% 0px -56% 0px', threshold: 0.04 }
            );
            sections.forEach((sec) => spy.observe(sec));
        }
    }

    /* ======================================================================
       10. 3D HEART KEEPSAKE STUDIO (6 PBR FINISHES) & "THẢ TIM CHO HÓI 💛"
       ====================================================================== */
    function initHeartStudioAndLove() {
        const keepsakeStage = document.getElementById('keepsake-stage');
        const swatchGroup = document.getElementById('tint-swatches');
        const loveBtn = document.getElementById('love-btn');
        const heartCounter = document.getElementById('heart-counter');
        const milestoneToast = document.getElementById('milestone-toast');

        if (swatchGroup && keepsakeStage) {
            const buttons = Array.from(swatchGroup.querySelectorAll('[data-tint]'));

            applyHeartPresetUI = function (key, update3D) {
                const cfg = HEART_TINTS[key];
                if (!cfg) return;

                keepsakeStage.style.setProperty('--heart-core-a', cfg.coreA);
                keepsakeStage.style.setProperty('--heart-core-b', cfg.coreB);
                keepsakeStage.style.setProperty('--heart-core-c', cfg.coreC);
                keepsakeStage.style.setProperty('--heart-vein', cfg.vein);
                keepsakeStage.style.setProperty('--heart-aura', cfg.aura);

                if (update3D !== false && window.Valentime3D && typeof window.Valentime3D.setMaterial === 'function') {
                    window.Valentime3D.setMaterial(key);
                }

                buttons.forEach((b) => {
                    const active = b.dataset.tint === key;
                    b.classList.toggle('is-active', active);
                    b.setAttribute('aria-pressed', active ? 'true' : 'false');
                });
            };

            buttons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const key = btn.dataset.tint;
                    if (!key || !HEART_TINTS[key]) return;
                    userPickedHeartMaterial = true;
                    applyHeartPresetUI(key, true);
                });
            });
        }

        if (!loveBtn) return;

        let loveCount = 0;
        let lastMsgIndex = -1;
        let toastTimer = null;
        let heartConfettiShape = null;

        function getConfettiShapes() {
            if (typeof window.confetti !== 'function') return ['circle'];
            if (!heartConfettiShape && typeof window.confetti.shapeFromPath === 'function') {
                try {
                    heartConfettiShape = window.confetti.shapeFromPath({
                        path: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'
                    });
                } catch (e) {
                    heartConfettiShape = null;
                }
            }
            return heartConfettiShape ? [heartConfettiShape, 'circle'] : ['circle'];
        }

        function fireConfettiBurst(originX, originY, isMilestone) {
            if (prefersReducedMotion() || typeof window.confetti !== 'function') return;
            const cfg = THEME_CONFIG[activeTheme] || THEME_CONFIG.valentime;
            const shapes = getConfettiShapes();
            const vw = Math.max(1, window.innerWidth);
            const vh = Math.max(1, window.innerHeight);

            if (isMilestone) {
                const fireSalvo = () => {
                    window.confetti({
                        particleCount: 38,
                        angle: 62,
                        spread: 60,
                        startVelocity: 48,
                        origin: { x: 0.08, y: 0.72 },
                        colors: cfg.confettiColors,
                        shapes: shapes,
                        scalar: 1.15,
                        zIndex: 155
                    });
                    window.confetti({
                        particleCount: 38,
                        angle: 118,
                        spread: 60,
                        startVelocity: 48,
                        origin: { x: 0.92, y: 0.72 },
                        colors: cfg.confettiColors,
                        shapes: shapes,
                        scalar: 1.15,
                        zIndex: 155
                    });
                };
                fireSalvo();
                setTimeout(fireSalvo, 280);
                return;
            }

            window.confetti({
                particleCount: 18,
                spread: 68,
                startVelocity: 26,
                gravity: 0.78,
                ticks: 130,
                origin: {
                    x: Math.max(0.05, Math.min(0.95, originX / vw)),
                    y: Math.max(0.1, Math.min(0.92, originY / vh))
                },
                colors: cfg.confettiColors,
                shapes: shapes,
                scalar: 0.95,
                zIndex: 155
            });
        }

        const sweetMessages = [
            'Yêu Cá nhất! 💛',
            'Mãi bên nhau nha! ✨',
            '19/12 thật hạnh phúc! 🌸',
            'Cục dàng của ck 💛',
            'Thương Cá nhiều lắm! ❤️',
            'Bên nhau thật lâu nhé! 🥂',
            'Hói yêu Cá Dàng nhất! 🐟💛',
            'Cảm ơn em vì tất cả ✨'
        ];

        function spawnGoldenRipple(originX, originY) {
            if (prefersReducedMotion()) return;
            const ripple = document.createElement('div');
            ripple.className = 'love-ripple';
            ripple.setAttribute('aria-hidden', 'true');
            ripple.style.left = `${originX}px`;
            ripple.style.top = `${originY}px`;
            document.body.appendChild(ripple);
            setTimeout(() => ripple.remove(), 880);
        }

        function spawnHeartFireworks(originX, originY, count) {
            const symbols = ['❤️', '💛', '✨', '🩷', '🤍'];
            const total = prefersReducedMotion() ? Math.min(count, 6) : count;

            for (let i = 0; i < total; i++) {
                const heart = document.createElement('span');
                heart.className = 'burst-heart';
                heart.setAttribute('aria-hidden', 'true');
                heart.textContent = symbols[i % symbols.length];
                heart.style.left = `${originX}px`;
                heart.style.top = `${originY}px`;
                heart.style.fontSize = `${14 + Math.random() * 14}px`;

                const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.42;
                const dist = 58 + Math.random() * 104;
                heart.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
                heart.style.setProperty('--ty', `${Math.sin(angle) * dist - 42}px`);
                heart.style.setProperty('--sc', `${0.78 + Math.random() * 0.72}`);
                heart.style.setProperty('--rot', `${(Math.random() - 0.5) * 76}deg`);

                document.body.appendChild(heart);
                setTimeout(() => heart.remove(), 1420);
            }
        }

        function spawnSweetNote(originX, originY) {
            let idx;
            do {
                idx = Math.floor(Math.random() * sweetMessages.length);
            } while (idx === lastMsgIndex);
            lastMsgIndex = idx;

            const note = document.createElement('div');
            note.className = 'floating-note';
            note.setAttribute('aria-hidden', 'true');
            note.textContent = sweetMessages[idx];

            const halfSafe = Math.min(115, window.innerWidth * 0.32);
            const clampedX = Math.max(
                halfSafe,
                Math.min(window.innerWidth - halfSafe, originX + (Math.random() - 0.5) * 56)
            );
            note.style.left = `${clampedX}px`;
            note.style.top = `${Math.max(64, originY - 22)}px`;

            document.body.appendChild(note);
            setTimeout(() => note.remove(), 2450);
        }

        function showMilestoneCelebration() {
            if (milestoneToast) {
                milestoneToast.classList.add('is-shown');
                if (toastTimer) clearTimeout(toastTimer);
                toastTimer = setTimeout(() => {
                    milestoneToast.classList.remove('is-shown');
                }, 5400);
            }

            if (window.Valentime3D && typeof window.Valentime3D.pulseHeart === 'function') {
                window.Valentime3D.pulseHeart('both');
            }

            fireConfettiBurst(window.innerWidth * 0.5, window.innerHeight * 0.5, true);

            const vw = window.innerWidth;
            const vh = window.innerHeight;
            spawnHeartFireworks(vw * 0.25, vh * 0.36, 14);
            setTimeout(() => spawnHeartFireworks(vw * 0.75, vh * 0.36, 14), 160);
            setTimeout(() => spawnHeartFireworks(vw * 0.5, vh * 0.28, 18), 320);
        }

        if (milestoneToast) {
            milestoneToast.addEventListener('click', () => {
                milestoneToast.classList.remove('is-shown');
                if (toastTimer) {
                    clearTimeout(toastTimer);
                    toastTimer = null;
                }
            });
        }

        loveBtn.addEventListener('click', () => {
            loveCount += 1;

            // Fire Blender 3D double-beat elastic spring + twin golden filigree shockwave halo!
            if (window.Valentime3D && typeof window.Valentime3D.pulseHeart === 'function') {
                window.Valentime3D.pulseHeart('both');
            }

            const rect = loveBtn.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;

            spawnGoldenRipple(cx, cy);
            fireConfettiBurst(cx, cy, false);
            spawnHeartFireworks(cx, cy, 16);
            spawnSweetNote(cx, cy);

            if (heartCounter) {
                heartCounter.textContent = `Đã gửi ${loveCount} tim yêu thương đến Hói 💛`;
                heartCounter.classList.add('is-visible');
            }

            if (loveCount === MILESTONE_HEARTS) {
                showMilestoneCelebration();
            }
        });
    }

    /* ======================================================================
       11. CHRONOLOGICAL TIMELINE GALLERY INITIALIZATION
       ====================================================================== */
    function initGallery() {
        if (!window.LetterGallery || typeof window.LetterGallery.init !== 'function') return;
        window.LetterGallery.init({
            gridEl: '#gallery-grid',
            countEl: null,
            filterContainerEl: '#gallery-filters',
            viewToggleEl: '#gallery-view-toggle',
            slideshowBtnEl: '#gallery-slideshow-btn',
            lightboxEl: '#gallery-lightbox'
        });
    }

    /* ======================================================================
       BOOT
       ====================================================================== */
    function init() {
        initPreloader();
        initHeartStudioAndLove();
        initThemeSwitcher();
        init3DOrchestration();
        initMagneticCursor();
        initCursorGlowButtons();
        renderCameoRail();
        initTapSparkles();
        initCassetteMusicDeck();
        initGallery();
        initNavigationAndMotion();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
