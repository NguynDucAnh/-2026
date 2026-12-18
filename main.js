/* ==========================================================================
   Gửi Cá Dàng của ck — 19/12
   Noomo Valentime Storytelling Engine:
   - Preloader Veil & Velvet Crimson Petal Canvas
   - Cursor-Tracking Obsidian CTA Glow & 3D Baroque Portal Tilt
   - Blur-to-Crisp Narrative Beats & Oval Cameo Highlight Rail
   - Heart Keepsake Studio (6 Finishes) + 19-Heart Milestone Celebration
   - Pearl-Glass Music Widget & Header Sound Sync (window.LetterMusic)
   - Full 52-Photo Gallery Wiring (window.LetterGallery)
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
            aura: 'rgba(244, 200, 142, 0.44)'
        },
        crimson: {
            coreA: '#FF6B74',
            coreB: '#DA0000',
            coreC: '#5C000C',
            vein: '#F9E4A4',
            aura: 'rgba(218, 0, 0, 0.24)'
        },
        gold: {
            coreA: '#FFF9DF',
            coreB: '#F9E4A4',
            coreC: '#C89236',
            vein: '#FFF7D6',
            aura: 'rgba(249, 228, 164, 0.56)'
        },
        coral: {
            coreA: '#FFF0E8',
            coreB: '#FFAF91',
            coreC: '#D46C56',
            vein: '#FFF4E8',
            aura: 'rgba(255, 175, 145, 0.48)'
        },
        quartz: {
            coreA: '#FFF2FD',
            coreB: '#FF97F7',
            coreC: '#B85BB8',
            vein: '#FFFFFF',
            aura: 'rgba(255, 151, 247, 0.34)'
        },
        jade: {
            coreA: '#F2FFF9',
            coreB: '#B7FFE3',
            coreC: '#4FA98C',
            vein: '#FFFFFF',
            aura: 'rgba(183, 255, 227, 0.48)'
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
       1. PRELOADER VEIL (#EAE0D9) — BRIEF DISSOLVE, ZERO BLOCKING
       ====================================================================== */
    function initPreloader() {
        const preloader = document.getElementById('preloader');
        if (!preloader) return;

        if (prefersReducedMotion()) {
            preloader.classList.add('is-done');
            return;
        }

        const dismiss = () => preloader.classList.add('is-done');
        setTimeout(dismiss, 820);
        preloader.addEventListener('click', dismiss, { once: true });
    }

    /* ======================================================================
       2. VELVET CRIMSON ROSE PETALS & PEARL MOTES CANVAS (60FPS DPR-SCALED)
       ====================================================================== */
    function initVelvetPetalCanvas() {
        const canvas = document.getElementById('bg-canvas');
        if (!canvas || !canvas.getContext) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = window.innerWidth;
        let height = window.innerHeight;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);
        let particles = [];
        let rafId = null;
        let tick = 0;

        const petalShades = [
            { fill: '#DA0000', shade: '#A80614' },
            { fill: '#C20512', shade: '#7E020C' },
            { fill: '#9E0512', shade: '#5C000C' },
            { fill: '#E34654', shade: '#B51526' }
        ];

        function computeCount() {
            if (prefersReducedMotion()) return width < 640 ? 12 : 18;
            return width < 640 ? 22 : 34;
        }

        function createParticle(fromEdge) {
            const isMote = Math.random() > 0.62;
            const palette = petalShades[Math.floor(Math.random() * petalShades.length)];
            const depth = 0.55 + Math.random() * 0.9;

            return {
                isMote,
                x: Math.random() * width,
                y: fromEdge ? -28 : Math.random() * height,
                size: isMote ? 2.5 + Math.random() * 4.5 : (8 + Math.random() * 11) * depth,
                speedY: isMote ? 0.14 + Math.random() * 0.25 : (0.34 + Math.random() * 0.52) * depth,
                speedX: (Math.random() - 0.42) * 0.48,
                swayAmp: 0.4 + Math.random() * 0.85,
                swayOffset: Math.random() * Math.PI * 2,
                rotation: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.022,
                flip: Math.random() * Math.PI * 2,
                flipSpeed: 0.015 + Math.random() * 0.02,
                opacity: isMote ? 0.22 + Math.random() * 0.32 : 0.46 + Math.random() * 0.36,
                fill: palette.fill,
                shade: palette.shade
            };
        }

        function resize() {
            width = window.innerWidth;
            height = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const target = computeCount();
            while (particles.length < target) particles.push(createParticle(false));
            if (particles.length > target) particles.length = target;
            if (prefersReducedMotion()) drawFrame(false);
        }

        function drawVelvetPetal(p) {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            const scaleX = 0.45 + 0.55 * Math.abs(Math.cos(p.flip));
            ctx.scale(scaleX, 1);
            ctx.globalAlpha = p.opacity;

            const grad = ctx.createRadialGradient(-p.size * 0.2, -p.size * 0.2, 1, 0, 0, p.size * 1.15);
            grad.addColorStop(0, p.fill);
            grad.addColorStop(1, p.shade);
            ctx.fillStyle = grad;

            ctx.beginPath();
            ctx.moveTo(0, -p.size);
            ctx.bezierCurveTo(p.size * 0.9, -p.size * 0.55, p.size * 0.78, p.size * 0.55, 0, p.size * 0.92);
            ctx.bezierCurveTo(-p.size * 0.78, p.size * 0.55, -p.size * 0.9, -p.size * 0.55, 0, -p.size);
            ctx.fill();
            ctx.restore();
        }

        function drawFrame(advance) {
            ctx.clearRect(0, 0, width, height);
            if (advance) tick += 0.014;

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                if (advance) {
                    p.y += p.speedY;
                    p.x += p.speedX + Math.sin(tick + p.swayOffset) * p.swayAmp * 0.42;
                    p.rotation += p.rotSpeed;
                    p.flip += p.flipSpeed;

                    if (p.y > height + 32) {
                        particles[i] = createParticle(true);
                        continue;
                    }
                    if (p.x < -36) p.x = width + 24;
                    if (p.x > width + 36) p.x = -24;
                }

                if (p.isMote) {
                    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.2);
                    grad.addColorStop(0, `rgba(244, 200, 142, ${p.opacity})`);
                    grad.addColorStop(1, 'rgba(244, 200, 142, 0)');
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    drawVelvetPetal(p);
                }
            }
        }

        function loop() {
            if (document.hidden || prefersReducedMotion()) {
                rafId = null;
                return;
            }
            drawFrame(true);
            rafId = requestAnimationFrame(loop);
        }

        function startLoop() {
            if (prefersReducedMotion()) {
                drawFrame(false);
                return;
            }
            if (!rafId && !document.hidden) {
                rafId = requestAnimationFrame(loop);
            }
        }

        window.addEventListener('resize', resize, { passive: true });
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            } else if (!document.hidden) {
                startLoop();
            }
        });

        resize();
        startLoop();
    }

    /* ======================================================================
       3. CURSOR-TRACKING OBSIDIAN CTA & 3D BAROQUE PORTAL TILT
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

    function attachTilt(wrapperEl, cardEl, maxDeg) {
        if (!wrapperEl || !cardEl || prefersReducedMotion()) return;
        wrapperEl.addEventListener('pointermove', (event) => {
            const rect = wrapperEl.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;
            const nx = (event.clientX - rect.left) / rect.width - 0.5;
            const ny = (event.clientY - rect.top) / rect.height - 0.5;
            const rx = (-ny * maxDeg * 2).toFixed(2);
            const ry = (nx * maxDeg * 2).toFixed(2);
            cardEl.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
        });
        wrapperEl.addEventListener('pointerleave', () => {
            cardEl.style.transform = 'rotateX(0deg) rotateY(0deg)';
        });
    }

    /* ======================================================================
       4. DYNAMIC PHOTO COUNTS & OVAL CAMEO HIGHLIGHT RAIL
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

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'cameo-item';
            btn.dataset.photoIndex = String(targetIdx);
            btn.setAttribute('aria-label', `Mở ảnh kỷ niệm #${photo.num}`);

            const media = document.createElement('span');
            media.className = 'cameo-item__media';

            const img = document.createElement('img');
            img.src = photo.thumb;
            img.alt = `Khoảnh khắc #${photo.num}`;
            img.loading = 'lazy';
            img.decoding = 'async';
            if (photo.thumbWidth) img.width = photo.thumbWidth;
            if (photo.thumbHeight) img.height = photo.thumbHeight;

            const badge = document.createElement('span');
            badge.className = 'cameo-item__num';
            badge.textContent = `#${photo.num}`;

            media.appendChild(img);
            btn.appendChild(media);
            btn.appendChild(badge);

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
       5. AMBIENT TAP SPARKLES & PARTICLE FIREWORKS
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
            if (target.closest('button, a, [role="button"], .music-widget, .lg-lightbox, .site-header')) return;
            if (window.getSelection && String(window.getSelection()).trim().length > 0) return;

            spawnSparkleBurst(event.clientX, event.clientY, 5);
        });
    }

    /* ======================================================================
       6. PEARL-GLASS MUSIC WIDGET & HEADER SOUND SYNC (window.LetterMusic)
       ====================================================================== */
    const musicBridge = {
        triggerOnOpen: () => {}
    };

    function initMusicWidget() {
        const widget = document.getElementById('music-widget');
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
        let userRequestedOpenPlay = false;
        let autoplayNudgeTimer = null;
        let latestState = {
            state: 'idle',
            currentTime: DEFAULT_START_SECONDS,
            duration: 0,
            startSeconds: DEFAULT_START_SECONDS,
            volume: 80,
            isMuted: false,
            usingFallback: false,
            autoplayBlocked: false,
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
            const startSec = Number.isFinite(latestState.startSeconds)
                ? latestState.startSeconds
                : DEFAULT_START_SECONDS;
            const ytUrl = latestState.youtubeUrl || DEFAULT_YOUTUBE_URL;

            if (latestState.volume > 0) lastKnownVolume = latestState.volume;

            widget.classList.toggle('is-playing', isPlaying);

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
                if (isLoading) {
                    timeEl.textContent = 'Đang tải...';
                } else if (latestState.usingFallback && isPlaying) {
                    timeEl.textContent = 'Hộp nhạc';
                } else if (dur > 0) {
                    timeEl.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
                } else {
                    timeEl.textContent = formatTime(cur);
                }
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

            if (isPlaying) {
                userRequestedOpenPlay = false;
                if (autoplayNudgeTimer) {
                    clearTimeout(autoplayNudgeTimer);
                    autoplayNudgeTimer = null;
                }
            }

            if (latestState.usingFallback) {
                setNotice('Đang phát giai điệu hộp nhạc dự phòng', true);
                if (playBtn) playBtn.classList.remove('needs-tap');
            } else if (isError) {
                setNotice('Chưa thể phát trực tiếp trên trình duyệt này', true);
                if (playBtn) playBtn.classList.remove('needs-tap');
            } else if (latestState.autoplayBlocked && !isPlaying) {
                setNotice('Chạm để phát nhạc từ 1:40', false);
                if (playBtn) playBtn.classList.add('needs-tap');
            } else if (!isPlaying && !isLoading && userRequestedOpenPlay) {
                setNotice('Chạm để phát nhạc từ 1:40', false);
                if (playBtn) playBtn.classList.add('needs-tap');
            } else {
                setNotice('', false);
                if (playBtn) playBtn.classList.remove('needs-tap');
            }
        }

        function handleTogglePlay() {
            const ctrl = getController();
            if (!ctrl) return;
            userRequestedOpenPlay = false;
            if (playBtn) playBtn.classList.remove('needs-tap');
            if (typeof ctrl.toggle === 'function') ctrl.toggle();
            else if (latestState.state === 'playing' && typeof ctrl.pause === 'function') ctrl.pause();
            else if (typeof ctrl.play === 'function') ctrl.play();
        }

        if (playBtn) playBtn.addEventListener('click', handleTogglePlay);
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
                userRequestedOpenPlay = false;
                if (playBtn) playBtn.classList.remove('needs-tap');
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

            userRequestedOpenPlay = true;
            if (typeof c.play === 'function') c.play();

            if (autoplayNudgeTimer) clearTimeout(autoplayNudgeTimer);
            autoplayNudgeTimer = setTimeout(() => {
                const nowState = typeof c.getState === 'function' ? c.getState() : latestState;
                if (nowState && nowState.state !== 'playing' && nowState.state !== 'loading') {
                    renderState(nowState);
                }
            }, 2200);
        };
    }

    /* ======================================================================
       7. NAVIGATION, MOBILE DRAWER, HERO CTA & BLUR-TO-CRISP SCROLL REVEAL
       ====================================================================== */
    function initNavigationAndStoryReveal() {
        const siteHeader = document.getElementById('site-header');
        const startBtn = document.getElementById('start-journey-btn');
        const heroPortal = document.getElementById('hero-portal');
        const heroPortalCard = document.getElementById('hero-portal-card');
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

        attachTilt(heroPortal, heroPortalCard, 9);

        function revealAllStoryText() {
            blurBeats.forEach((el) => el.classList.add('is-crisp'));
            revealLines.forEach((el) => el.classList.add('shown'));
        }

        // Scroll header glass + scroll spy
        function onScroll() {
            if (siteHeader) {
                siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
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

        // Start Journey CTA & Hero Baroque Mirror Click -> Play 1:40 + Scroll to Story
        function launchJourney(originEl) {
            // Synchronous user-gesture music trigger!
            musicBridge.triggerOnOpen();

            if (originEl) {
                const rect = originEl.getBoundingClientRect();
                spawnSparkleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 12);
            }

            if (storySection) {
                storySection.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
            }
            setTimeout(() => {
                blurBeats.forEach((el) => el.classList.add('is-crisp'));
            }, 220);
        }

        if (startBtn) {
            startBtn.addEventListener('click', () => launchJourney(startBtn));
        }

        if (heroPortal) {
            heroPortal.addEventListener('click', () => launchJourney(heroPortal));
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

        // Scroll-triggered Blur-to-Crisp & Letter Reveal
        if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
            revealAllStoryText();
        } else {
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
                                setTimeout(() => el.classList.add('shown'), 80 + idx * 140);
                            });
                            letterObserver.disconnect();
                        }
                    });
                },
                { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
            );
            if (letterSection) letterObserver.observe(letterSection);

            // Instant reveal safeguard on tap inside letter
            if (letterSection) {
                letterSection.addEventListener('click', () => {
                    revealLines.forEach((el) => el.classList.add('shown'));
                });
            }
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
       8. HEART KEEPSAKE STUDIO (6 TINTS) & 19-HEART MILESTONE CELEBRATION
       ====================================================================== */
    function initHeartStudioAndLove() {
        const keepsakeStage = document.getElementById('keepsake-stage');
        const keepsakePortal = document.getElementById('keepsake-portal');
        const keepsakeInner = document.getElementById('keepsake-portal-inner');
        const keepsakeHeart = document.getElementById('keepsake-heart-svg');
        const swatchGroup = document.getElementById('tint-swatches');
        const loveBtn = document.getElementById('love-btn');
        const heartCounter = document.getElementById('heart-counter');
        const milestoneToast = document.getElementById('milestone-toast');

        attachTilt(keepsakePortal, keepsakeInner, 11);

        // Heart Finish Customizer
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

                    buttons.forEach((b) => {
                        const active = b === btn;
                        b.classList.toggle('is-active', active);
                        b.setAttribute('aria-pressed', active ? 'true' : 'false');
                    });

                    if (keepsakeHeart) {
                        keepsakeHeart.classList.add('is-beating');
                        setTimeout(() => keepsakeHeart.classList.remove('is-beating'), 260);
                    }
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

            if (keepsakeHeart) {
                keepsakeHeart.classList.add('is-beating');
                setTimeout(() => keepsakeHeart.classList.remove('is-beating'), 260);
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
       9. GALLERY INITIALIZATION (WIRED TO window.LetterGallery)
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
        initVelvetPetalCanvas();
        initCursorGlowButtons();
        renderCameoRail();
        initTapSparkles();
        initMusicWidget();
        initGallery();
        initNavigationAndStoryReveal();
        initHeartStudioAndLove();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
