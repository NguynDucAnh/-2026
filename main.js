/* ==========================================================================
   Gửi Cá Dàng của ck — 19/12
   Main UI Orchestrator:
   - Blender-lit Three.js PBR 3D Engine Integration (window.Valentime3D)
   - GSAP 3 + ScrollTrigger Storytelling Motion (graceful fallback)
   - Right-Corner Spinning Cassette Deck + Autoplay Sync (window.LetterMusic)
   - Chronological Timeline Gallery & Zero-Number Cameos (window.LetterGallery)
   - Interactive 3D Heart Studio (6 PBR Finishes) + "Thả tim cho Hói 💛"
   ========================================================================== */

(function () {
    'use strict';

    const DEFAULT_YOUTUBE_URL = 'https://www.youtube.com/watch?v=QxXYWMIQAcQ&t=100s';
    const DEFAULT_START_SECONDS = 100;
    const MILESTONE_HEARTS = 19;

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

    function prefersReducedMotion() {
        return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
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
        setTimeout(dismiss, 760);
        preloader.addEventListener('click', dismiss, { once: true });
    }

    /* ======================================================================
       2. THREE.JS BLENDER 3D ENGINE + 2D FALLBACK CANVAS
       ====================================================================== */
    let webglActive = false;
    let fallbackCanvasStarted = false;

    function boot3DEngine(api) {
        if (webglActive || !api || typeof api.init !== 'function') return false;
        try {
            const ok = api.init({
                bgCanvas: '#bg-canvas',
                heroCanvas: '#hero-3d-canvas',
                keepsakeCanvas: '#keepsake-3d-canvas',
                initialMaterial: 'pearl'
            });
            if (ok) {
                webglActive = true;
                document.body.classList.add('has-webgl-3d');
                return true;
            }
        } catch (err) {
            // Graceful fallback to 2D canvas + SVG below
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

        // Fallback safeguard if module script doesn't provide WebGL shortly after load
        setTimeout(() => {
            if (!webglActive) {
                if (window.Valentime3D && boot3DEngine(window.Valentime3D)) return;
                init2DFallbackPetalCanvas();
            }
        }, 700);
    }

    /* ======================================================================
       3. CURSOR-TRACKING OBSIDIAN CTA GLOW
       ====================================================================== */
    function initCursorGlowButtons() {
        document.querySelectorAll('.btn-primary').forEach((btn) => {
            btn.addEventListener('pointermove', (event) => {
                const rect = btn.getBoundingClientRect();
                if (rect.width <= 0 || rect.height <= 0) return;
                const x = ((event.clientX - rect.left) / rect.width) * 100;
                const y = ((event.clientY - rect.top) / rect.height) * 100;
                btn.style.setProperty('--x', `${x.toFixed(1)}%`);
                btn.style.setProperty('--y', `${y.toFixed(1)}%`);
            });
        });
    }

    /* ======================================================================
       4. DYNAMIC PHOTO COUNTS & ZERO-NUMBER OVAL CAMEO HIGHLIGHT RAIL
       ====================================================================== */
    function syncPhotoTotalLabels() {
        const photos = getAllPhotos();
        if (photos.length === 0) return;
        const total = String(photos.length);
        document.querySelectorAll('[data-photo-total]').forEach((el) => {
            el.textContent = total;
        });
    }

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
       5. AMBIENT TAP SPARKLES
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
            if (target.closest('button, a, [role="button"], .cassette-widget, .lg-lightbox, .site-header')) return;
            if (window.getSelection && String(window.getSelection()).trim().length > 0) return;

            spawnSparkleBurst(event.clientX, event.clientY, 5);
        });
    }

    /* ======================================================================
       6. RIGHT-CORNER SPINNING CASSETTE DECK + AUTOPLAY & 3D AUDIO SYNC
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

            // Sync Three.js 3D Heart rhythmic breathing with audio playback
            if (window.Valentime3D && typeof window.Valentime3D.setAudioPlaying === 'function') {
                window.Valentime3D.setAudioPlaying(isPlaying && !isMuted);
            }

            // Sync Header Sound Button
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

            if (latestState.usingFallback) {
                setNotice('Giai điệu hộp nhạc', true);
            } else if (isError) {
                setNotice('Mở trên YouTube', true);
            } else if (waitingGesture) {
                setNotice('Chạm để bật nhạc (1:40)', false);
            } else {
                setNotice('', false);
            }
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
       7. NAVIGATION, GSAP SCROLLTRIGGER & BLUR-TO-CRISP REVEAL
       ====================================================================== */
    function initNavigationAndMotion() {
        const siteHeader = document.getElementById('site-header');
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

        function onScroll() {
            if (siteHeader) {
                siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
            }
            const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
            if (window.Valentime3D && typeof window.Valentime3D.setScrollProgress === 'function') {
                window.Valentime3D.setScrollProgress(progress);
            }
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        // Mobile Drawer
        function openDrawer() {
            if (!mobileDrawer) return;
            mobileDrawer.classList.add('is-open');
            mobileDrawer.setAttribute('aria-hidden', 'false');
            if (menuOpenBtn) menuOpenBtn.setAttribute('aria-expanded', 'true');
        }

        function closeDrawer() {
            if (!mobileDrawer) return;
            mobileDrawer.classList.remove('is-open');
            mobileDrawer.setAttribute('aria-hidden', 'true');
            if (menuOpenBtn) menuOpenBtn.setAttribute('aria-expanded', 'false');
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
                storySection.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
            }
            setTimeout(() => {
                blurBeats.forEach((el) => el.classList.add('is-crisp'));
            }, 220);
        }

        if (startBtn) startBtn.addEventListener('click', () => launchJourney(startBtn));
        if (heroPortal) {
            heroPortal.addEventListener('click', () => {
                musicBridge.triggerOnOpen();
                if (window.Valentime3D && typeof window.Valentime3D.pulseHeart === 'function') {
                    window.Valentime3D.pulseHeart('hero');
                }
            });
            heroPortal.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    launchJourney(heroPortal);
                }
            });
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
                window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
            });
        }

        // Motion choreography: GSAP + ScrollTrigger when available, IntersectionObserver fallback
        if (prefersReducedMotion()) {
            revealAllStoryText();
        } else if (window.gsap && window.ScrollTrigger) {
            window.gsap.registerPlugin(window.ScrollTrigger);

            blurBeats.forEach((beat) => {
                window.ScrollTrigger.create({
                    trigger: beat,
                    start: 'top 86%',
                    once: true,
                    onEnter: () => beat.classList.add('is-crisp')
                });
            });

            if (letterSection) {
                window.ScrollTrigger.create({
                    trigger: letterSection,
                    start: 'top 84%',
                    once: true,
                    onEnter: () => {
                        revealLines.forEach((el, idx) => {
                            setTimeout(() => el.classList.add('shown'), 70 + idx * 120);
                        });
                    }
                });
                letterSection.addEventListener('click', () => {
                    revealLines.forEach((el) => el.classList.add('shown'));
                });
            }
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
       8. 3D HEART KEEPSAKE STUDIO (6 PBR FINISHES) & "THẢ TIM CHO HÓI 💛"
       ====================================================================== */
    function initHeartStudioAndLove() {
        const keepsakeStage = document.getElementById('keepsake-stage');
        const swatchGroup = document.getElementById('tint-swatches');
        const loveBtn = document.getElementById('love-btn');
        const heartCounter = document.getElementById('heart-counter');
        const milestoneToast = document.getElementById('milestone-toast');

        // Live 3D PBR Material Switcher
        if (swatchGroup && keepsakeStage) {
            const buttons = Array.from(swatchGroup.querySelectorAll('[data-tint]'));
            buttons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const key = btn.dataset.tint;
                    const cfg = HEART_TINTS[key];
                    if (!cfg) return;

                    keepsakeStage.style.setProperty('--heart-core-a', cfg.coreA);
                    keepsakeStage.style.setProperty('--heart-core-b', cfg.coreB);
                    keepsakeStage.style.setProperty('--heart-core-c', cfg.coreC);
                    keepsakeStage.style.setProperty('--heart-vein', cfg.vein);
                    keepsakeStage.style.setProperty('--heart-aura', cfg.aura);

                    if (window.Valentime3D && typeof window.Valentime3D.setMaterial === 'function') {
                        window.Valentime3D.setMaterial(key);
                    }

                    buttons.forEach((b) => {
                        const active = b === btn;
                        b.classList.toggle('is-active', active);
                        b.setAttribute('aria-pressed', active ? 'true' : 'false');
                    });
                });
            });
        }

        if (!loveBtn) return;

        let loveCount = 0;
        let lastMsgIndex = -1;
        let toastTimer = null;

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

            // Trigger juicy Blender 3D Heartbeat squash-and-stretch + 3D sparkle burst!
            if (window.Valentime3D && typeof window.Valentime3D.pulseHeart === 'function') {
                window.Valentime3D.pulseHeart('both');
            }

            const rect = loveBtn.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;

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
       9. CHRONOLOGICAL TIMELINE GALLERY INITIALIZATION (window.LetterGallery)
       ====================================================================== */
    function initGallery() {
        if (!window.LetterGallery || typeof window.LetterGallery.init !== 'function') return;
        window.LetterGallery.init({
            gridEl: '#gallery-grid',
            countEl: '#gallery-count',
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
        syncPhotoTotalLabels();
        initPreloader();
        init3DOrchestration();
        initCursorGlowButtons();
        renderCameoRail();
        initTapSparkles();
        initCassetteMusicDeck();
        initGallery();
        initNavigationAndMotion();
        initHeartStudioAndLove();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
