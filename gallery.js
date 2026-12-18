/**
 * gallery.js — 19/12 Anniversary True Chronological Timeline Gallery & Private Cinema Slideshow
 * Exposes window.LetterGallery
 * Depends on window.LETTER_PHOTOS (from ./photos.js)
 * Zero photo numbering (#01..#52) & zero total photo counts anywhere
 */
(function (global) {
  'use strict';

  var TILT_PATTERN = [-2.2, 1.7, -1.2, 2.0, -1.8, 1.3, -2.4, 1.6, -1.0, 1.9, -1.5, 1.1];
  var HUD_IDLE_MS = 3200;
  var SWIPE_X_THRESHOLD = 54;
  var SWIPE_Y_CLOSE_THRESHOLD = 95;
  var DOUBLE_TAP_MS = 300;

  var SPEED_PRESETS = [
    { key: 'medium', label: 'Vừa',   ms: 4200 },
    { key: 'fast',   label: 'Nhanh', ms: 2800 },
    { key: 'slow',   label: 'Chậm',  ms: 6200 }
  ];

  var HEART_GLYPHS = ['💛', '❤', '💛', '✦', '❤', '💛', '✧'];

  var state = {
    initialized: false,
    photos: [],
    view: 'timeline',      // 'timeline' (default) | 'polaroid'
    filter: 'all',         // 'all' | 'portrait' | 'landscape'
    lightboxOpen: false,
    activeIndex: 0,        // 0-based index in state.photos
    navIndices: [],        // 0-based indices currently navigable in lightbox
    navPos: 0,             // position inside navIndices
    isSlideshow: false,
    slideshowTimer: null,
    speedIndex: 0,         // index into SPEED_PRESETS (default: 'Vừa' 4200ms)
    activeBuffer: 'b',     // alternates 'a' / 'b' on each slide (first open switches to 'a')
    hasLoadedFirstSlide: false,
    renderSeq: 0,
    kbCounter: 0,
    lastChapterTitle: '',
    chapterPulseTimer: null,
    spinnerDelayTimer: null,
    hudTimer: null,
    hudHidden: false,
    hudHovering: false,
    lastPointerMoveTs: 0,
    musicUnsub: null,
    lastFocusedEl: null
  };

  var els = {
    grid: null,
    count: null,
    filters: null,
    viewToggle: null,
    slideshowBtn: null,
    lightbox: null,
    lbBackdropA: null,
    lbBackdropB: null,
    lbTopbar: null,
    lbChapterBadge: null,
    lbChapter: null,
    lbDate: null,
    lbMusicBtn: null,
    lbFullscreenBtn: null,
    lbCloseBtn: null,
    lbStage: null,
    lbFrame: null,
    lbLayerA: null,
    lbLayerB: null,
    lbImgA: null,
    lbImgB: null,
    lbPrevBtn: null,
    lbNextBtn: null,
    lbSpinner: null,
    lbHeartsLayer: null,
    lbBottombar: null,
    lbDock: null,
    lbDockPrevBtn: null,
    lbDockNextBtn: null,
    lbSlideshowBtn: null,
    lbSpeedBtn: null,
    lbHeartBtn: null,
    lbProgressBar: null,
    lbThumbstrip: null
  };

  var touchState = {
    active: false,
    axis: null,
    startX: 0,
    startY: 0,
    dx: 0,
    dy: 0,
    moved: false,
    startedOnImage: false,
    lastTapTime: 0,
    lastTapX: 0,
    lastTapY: 0,
    singleTapTimer: null
  };

  var preloadCache = Object.create(null);

  function resolveEl(input, fallbackSelector) {
    if (!input) {
      return fallbackSelector ? document.querySelector(fallbackSelector) : null;
    }
    if (typeof input === 'string') {
      return document.querySelector(input);
    }
    return input;
  }

  function getPhotos() {
    if (Array.isArray(global.LETTER_PHOTOS)) {
      return global.LETTER_PHOTOS;
    }
    return [];
  }

  function getHeroPhotos() {
    if (Array.isArray(global.LETTER_HERO_PHOTOS) && global.LETTER_HERO_PHOTOS.length) {
      return global.LETTER_HERO_PHOTOS;
    }
    var photos = getPhotos();
    if (Array.isArray(global.LETTER_HERO_IDS) && global.LETTER_HERO_IDS.length) {
      return global.LETTER_HERO_IDS
        .map(function (idx) { return photos[idx]; })
        .filter(Boolean);
    }
    return photos.slice(0, 8);
  }

  function getCurrentSpeed() {
    return SPEED_PRESETS[state.speedIndex] || SPEED_PRESETS[0];
  }

  function normalizeView(mode) {
    if (mode === 'polaroid') return 'polaroid';
    return 'timeline';
  }

  function isFullscreenSupported() {
    return Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  }

  function getFullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function injectBaseStyles() {
    if (document.getElementById('lg-base-styles')) return;
    var style = document.createElement('style');
    style.id = 'lg-base-styles';
    style.textContent = [
      '.lg-card[hidden], .lg-card.is-hidden, .lg-chapter[hidden], .lg-chapter.is-hidden { display: none !important; }',
      '.lg-timeline { position: relative; display: flex; flex-direction: column; gap: 38px; padding-left: 26px; }',
      '.lg-timeline::before { content: ""; position: absolute; left: 7px; top: 14px; bottom: 14px; width: 1px; background: linear-gradient(180deg, rgba(194,169,167,0), rgba(194,169,167,0.85) 6%, rgba(194,169,167,0.85) 94%, rgba(194,169,167,0)); }',
      '.lg-chapter { position: relative; display: flex; flex-direction: column; gap: 16px; }',
      '.lg-chapter-head { position: relative; display: flex; align-items: center; gap: 14px; padding-bottom: 10px; border-bottom: 1px solid rgba(194,169,167,0.45); }',
      '.lg-chapter-dot { position: absolute; left: -24px; width: 11px; height: 11px; transform: rotate(45deg); border: 1px solid #c2a9a7; background: #f3ece9; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }',
      '.lg-chapter-dot::after { content: ""; width: 4px; height: 4px; background: #da0000; display: block; }',
      '.lg-chapter-info { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; width: 100%; }',
      '.lg-chapter-title { margin: 0; font-size: clamp(1.15rem, 2vw, 1.55rem); font-weight: 400; letter-spacing: 0.06em; text-transform: uppercase; }',
      '.lg-chapter-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; align-items: start; }',
      '.lg-card { margin: 0; }',
      '.lg-card-btn { display: block; width: 100%; padding: 0; border: 0; background: transparent; text-align: left; cursor: pointer; font-family: inherit; color: inherit; }',
      '.lg-media { position: relative; display: block; overflow: hidden; background: rgba(194, 169, 167, 0.14); }',
      '.lg-img { display: block; width: 100%; height: 100%; object-fit: cover; opacity: 0; transform: scale(1.025); transition: opacity 0.48s ease, transform 0.6s cubic-bezier(0.22, 1, 0.36, 1); }',
      '.lg-img.is-loaded { opacity: 1; transform: scale(1); }',
      '.lg-caption { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 8px 4px 2px; font-size: 0.8rem; opacity: 0.78; }',

      /* Cinema Lightbox structural base (prepended so styles.css wins cascade) */
      '.lg-lightbox { position: fixed; inset: 0; z-index: 9999; display: flex; flex-direction: column; opacity: 0; visibility: hidden; pointer-events: none; transition: opacity 0.36s ease, visibility 0.36s ease; color: #faf4ec; font-family: inherit; overflow: hidden; --slide-duration: 4200ms; }',
      '.lg-lightbox.is-open { opacity: 1; visibility: visible; pointer-events: auto; }',
      '.lg-backdrop { position: absolute; inset: 0; background: #0c090b; overflow: hidden; }',
      '.lg-backdrop-img { position: absolute; inset: -40px; background-size: cover; background-position: center; filter: blur(42px) saturate(1.25) brightness(0.42); transform: scale(1.1); opacity: 0; transition: opacity 0.95s ease; will-change: opacity; }',
      '.lg-backdrop-img.is-active { opacity: 1; }',
      '.lg-vignette { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at center, rgba(14, 10, 13, 0.24) 0%, rgba(10, 7, 10, 0.84) 100%); }',

      '.lg-topbar { position: relative; z-index: 5; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(14px + env(safe-area-inset-top, 0px)) 20px 12px; transition: opacity 0.38s ease, transform 0.38s ease; }',
      '.lg-chapter-badge { display: inline-flex; align-items: center; gap: 9px; padding: 7px 14px; border-radius: 999px; background: rgba(16, 13, 18, 0.62); border: 1px solid rgba(244, 200, 142, 0.26); backdrop-filter: blur(16px); transition: border-color 0.35s ease, box-shadow 0.35s ease, transform 0.35s ease; }',
      '.lg-chapter-badge.is-chapter-changed { border-color: rgba(244, 200, 142, 0.85); box-shadow: 0 0 24px rgba(244, 200, 142, 0.32); transform: scale(1.03); }',
      '.lg-chapter-diamond { width: 7px; height: 7px; transform: rotate(45deg); background: #da0000; box-shadow: 0 0 0 2px rgba(244, 200, 142, 0.45); flex-shrink: 0; }',
      '.lg-chapter-label { font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; color: #f4c88e; font-size: 0.88rem; }',
      '.lg-meta-sep { opacity: 0.45; }',
      '.lg-meta-date { font-size: 0.82rem; color: rgba(250, 244, 236, 0.88); }',
      '.lg-actions { display: flex; align-items: center; gap: 8px; }',
      '.lg-btn, .lg-dock-btn, .lg-dock-pill { appearance: none; border: 1px solid rgba(244, 200, 142, 0.28); background: rgba(18, 15, 22, 0.68); color: #faf4ec; border-radius: 999px; padding: 8px 14px; font-size: 0.84rem; font-family: inherit; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 7px; backdrop-filter: blur(14px); transition: background 0.22s ease, border-color 0.22s ease, transform 0.18s ease, box-shadow 0.22s ease; }',
      '.lg-btn:hover, .lg-dock-btn:hover, .lg-dock-pill:hover { background: rgba(244, 200, 142, 0.16); border-color: rgba(244, 200, 142, 0.62); }',
      '.lg-btn:focus-visible, .lg-dock-btn:focus-visible, .lg-dock-pill:focus-visible, .lg-nav:focus-visible, .lg-thumb-btn:focus-visible { outline: 2px solid #f4c88e; outline-offset: 2px; }',
      '.lg-music-eq { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; }',
      '.lg-music-eq i { display: block; width: 2px; height: 4px; background: #f4c88e; border-radius: 2px; transition: height 0.2s ease; }',
      '.lg-music-btn.is-playing .lg-music-eq i:nth-child(1) { animation: lg-eq 0.72s ease-in-out infinite alternate; }',
      '.lg-music-btn.is-playing .lg-music-eq i:nth-child(2) { animation: lg-eq 0.56s ease-in-out 0.15s infinite alternate; }',
      '.lg-music-btn.is-playing .lg-music-eq i:nth-child(3) { animation: lg-eq 0.82s ease-in-out 0.28s infinite alternate; }',
      '@keyframes lg-eq { from { height: 3px; } to { height: 12px; } }',
      '.lg-fullscreen-btn, .lg-close { width: 38px; height: 38px; padding: 0; font-size: 1rem; }',

      '.lg-stage { position: relative; z-index: 3; flex: 1 1 auto; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 6px 68px; touch-action: none; user-select: none; overflow: hidden; }',
      '.lg-frame { position: relative; width: 100%; height: 100%; max-width: min(92vw, 1260px); display: flex; align-items: center; justify-content: center; transform: translate3d(var(--drag-x, 0px), var(--drag-y, 0px), 0) scale(var(--drag-scale, 1)); opacity: var(--drag-opacity, 1); transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease; will-change: transform, opacity; }',
      '.lg-frame.is-dragging { transition: none !important; }',
      '.lg-slide-layer { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; opacity: 0; transform: scale(0.985); pointer-events: none; transition: opacity 0.68s cubic-bezier(0.22, 1, 0.36, 1), transform 0.72s cubic-bezier(0.22, 1, 0.36, 1); will-change: opacity, transform; }',
      '.lg-slide-layer.is-active { opacity: 1; transform: scale(1); z-index: 2; }',
      '.lg-slide-layer.is-active .lg-full-img { pointer-events: auto; }',
      '.lg-full-img { display: block; max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; border-radius: 12px; box-shadow: 0 26px 76px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(244, 200, 142, 0.16); pointer-events: none; will-change: transform; }',
      '.lg-lightbox.is-slideshow-playing .lg-slide-layer.is-active.kb-dir-0 .lg-full-img { animation: lg-kb-0 var(--slide-duration, 4200ms) ease-out forwards; }',
      '.lg-lightbox.is-slideshow-playing .lg-slide-layer.is-active.kb-dir-1 .lg-full-img { animation: lg-kb-1 var(--slide-duration, 4200ms) ease-out forwards; }',
      '.lg-lightbox.is-slideshow-playing .lg-slide-layer.is-active.kb-dir-2 .lg-full-img { animation: lg-kb-2 var(--slide-duration, 4200ms) ease-out forwards; }',
      '@keyframes lg-kb-0 { from { transform: scale(1) translate3d(0, 0, 0); } to { transform: scale(1.052) translate3d(-0.8%, -0.6%, 0); } }',
      '@keyframes lg-kb-1 { from { transform: scale(1) translate3d(0, 0, 0); } to { transform: scale(1.052) translate3d(0.9%, -0.5%, 0); } }',
      '@keyframes lg-kb-2 { from { transform: scale(1.01) translate3d(0, 0.4%, 0); } to { transform: scale(1.055) translate3d(0, -0.6%, 0); } }',

      '.lg-spinner { position: absolute; z-index: 4; width: 34px; height: 34px; border-radius: 50%; border: 2px solid rgba(244, 200, 142, 0.22); border-top-color: #f4c88e; opacity: 0; pointer-events: none; animation: lg-spin 0.8s linear infinite; transition: opacity 0.2s ease; }',
      '.lg-spinner.is-visible { opacity: 1; }',
      '@keyframes lg-spin { to { transform: rotate(360deg); } }',

      '.lg-nav { position: absolute; top: 50%; transform: translateY(-50%); z-index: 5; width: 46px; height: 46px; border-radius: 50%; border: 1px solid rgba(244, 200, 142, 0.3); background: rgba(18, 15, 22, 0.62); color: #faf4ec; font-size: 1.4rem; line-height: 1; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; backdrop-filter: blur(12px); transition: background 0.22s ease, border-color 0.22s ease, transform 0.22s ease, opacity 0.38s ease; }',
      '.lg-nav:hover { background: rgba(244, 200, 142, 0.2); border-color: #f4c88e; transform: translateY(-50%) scale(1.06); }',
      '.lg-prev { left: 16px; }',
      '.lg-next { right: 16px; }',

      '.lg-hearts-layer { position: absolute; inset: 0; z-index: 6; pointer-events: none; overflow: hidden; }',
      '.lg-float-heart { position: absolute; left: 50%; top: 50%; font-size: var(--hs, 22px); line-height: 1; pointer-events: none; will-change: transform, opacity; animation: lg-heart-rise var(--hd, 1150ms) cubic-bezier(0.16, 1, 0.3, 1) forwards; }',
      '@keyframes lg-heart-rise { 0% { opacity: 0; transform: translate(-50%, -50%) scale(0.45) rotate(0deg); } 18% { opacity: 1; transform: translate(calc(-50% + var(--hx, 0px) * 0.3), calc(-50% - 26px)) scale(1.15) rotate(var(--hr, 0deg)); } 100% { opacity: 0; transform: translate(calc(-50% + var(--hx, 0px)), calc(-50% - var(--hy, 130px))) scale(0.85) rotate(var(--hr, 0deg)); } }',

      '.lg-bottombar { position: relative; z-index: 5; padding: 10px 16px calc(14px + env(safe-area-inset-bottom, 0px)); display: flex; flex-direction: column; align-items: center; gap: 10px; transition: opacity 0.38s ease, transform 0.38s ease; }',
      '.lg-controls-dock { display: inline-flex; align-items: center; gap: 6px; padding: 6px 8px; border-radius: 999px; background: rgba(16, 13, 20, 0.72); border: 1px solid rgba(244, 200, 142, 0.28); backdrop-filter: blur(18px); box-shadow: 0 12px 34px rgba(0, 0, 0, 0.45); transition: opacity 0.38s ease, transform 0.38s ease; }',
      '.lg-dock-btn { width: 36px; height: 36px; padding: 0; border-color: transparent; background: transparent; font-size: 1.05rem; }',
      '.lg-dock-pill { height: 34px; padding: 0 12px; font-size: 0.78rem; letter-spacing: 0.05em; text-transform: uppercase; border-color: rgba(244, 200, 142, 0.22); background: rgba(255, 255, 255, 0.05); }',
      '.lg-dock-sep { width: 1px; height: 18px; background: rgba(244, 200, 142, 0.24); margin: 0 2px; }',
      '.lg-slideshow-toggle { height: 38px; padding: 0 16px; background: rgba(244, 200, 142, 0.14); border-color: rgba(244, 200, 142, 0.48); font-weight: 500; }',
      '.lg-lightbox.is-slideshow-playing .lg-slideshow-toggle { background: linear-gradient(135deg, rgba(218, 0, 0, 0.36), rgba(244, 200, 142, 0.24)); border-color: #f4c88e; color: #fff6e2; }',
      '.lg-heart-btn.is-pulsing { transform: scale(1.25); }',

      '.lg-progress-track { width: 100%; max-width: 540px; height: 3px; border-radius: 999px; background: rgba(255, 244, 232, 0.16); overflow: hidden; opacity: 0; transition: opacity 0.3s ease; }',
      '.lg-lightbox.is-slideshow .lg-progress-track { opacity: 1; }',
      '.lg-progress-bar { width: 100%; height: 100%; transform-origin: left center; transform: scaleX(0); background: linear-gradient(90deg, #da0000, #f4c88e); border-radius: 999px; will-change: transform; }',
      '.lg-progress-bar.is-running { animation: lg-progress-scale var(--slide-duration, 4200ms) linear forwards; }',
      '@keyframes lg-progress-scale { from { transform: scaleX(0); } to { transform: scaleX(1); } }',

      '.lg-thumbstrip { width: 100%; max-width: 820px; display: flex; align-items: center; gap: 7px; overflow-x: auto; padding: 4px 28px; scrollbar-width: none; -webkit-mask-image: linear-gradient(90deg, transparent, #000 32px, #000 calc(100% - 32px), transparent); mask-image: linear-gradient(90deg, transparent, #000 32px, #000 calc(100% - 32px), transparent); transition: opacity 0.38s ease, transform 0.38s ease; }',
      '.lg-thumbstrip::-webkit-scrollbar { display: none; }',
      '.lg-thumb-btn { flex: 0 0 auto; width: 46px; height: 46px; padding: 0; border-radius: 8px; overflow: hidden; border: 2px solid transparent; background: rgba(255, 255, 255, 0.06); cursor: pointer; opacity: 0.52; transition: opacity 0.22s ease, border-color 0.22s ease, transform 0.22s ease; }',
      '.lg-thumb-btn:hover { opacity: 0.9; }',
      '.lg-thumb-btn.is-active { opacity: 1; border-color: #f4c88e; transform: translateY(-2px) scale(1.06); }',
      '.lg-thumb-btn img { display: block; width: 100%; height: 100%; object-fit: cover; }',

      /* Auto-Hide Cinema HUD while playing */
      '.lg-lightbox.is-hud-hidden .lg-topbar { opacity: 0; transform: translateY(-10px); pointer-events: none; }',
      '.lg-lightbox.is-hud-hidden .lg-nav { opacity: 0; pointer-events: none; }',
      '.lg-lightbox.is-hud-hidden .lg-controls-dock, .lg-lightbox.is-hud-hidden .lg-thumbstrip { opacity: 0; transform: translateY(10px); pointer-events: none; }',
      '.lg-lightbox.is-hud-hidden .lg-progress-track { opacity: 0.45; }',

      'body.lg-lightbox-open { overflow: hidden; }',
      '@media (max-width: 1180px) {',
      '  .lg-chapter-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }',
      '}',
      '@media (max-width: 760px) {',
      '  .lg-timeline { padding-left: 18px; gap: 28px; }',
      '  .lg-timeline::before { left: 5px; }',
      '  .lg-chapter-dot { left: -17px; width: 9px; height: 9px; }',
      '  .lg-chapter-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }',
      '}',
      '@media (max-width: 640px) {',
      '  .lg-stage { padding: 4px 10px; }',
      '  .lg-nav { display: none !important; }',
      '  .lg-topbar { padding: calc(10px + env(safe-area-inset-top, 0px)) 12px 8px; }',
      '  .lg-music-label { display: none; }',
      '  .lg-thumb-btn { width: 40px; height: 40px; }',
      '}',
      '@media (prefers-reduced-motion: reduce) {',
      '  .lg-img, .lg-slide-layer, .lg-lightbox, .lg-backdrop-img, .lg-full-img { transition: none !important; animation: none !important; }',
      '}'
    ].join('\n');
    var head = document.head || document.documentElement;
    head.insertBefore(style, head.firstChild);
  }

  function attachImageLoadState(img, cardEl, fallbackSrc) {
    var markLoaded = function () {
      img.classList.add('is-loaded');
      if (cardEl) cardEl.classList.add('is-loaded');
    };
    img.addEventListener('load', markLoaded);
    img.addEventListener('error', function () {
      if (fallbackSrc && !img.dataset.fallbackTried) {
        img.dataset.fallbackTried = '1';
        img.src = fallbackSrc;
        return;
      }
      markLoaded();
    });
    if (img.complete && img.naturalWidth > 0) {
      markLoaded();
    }
  }

  function groupPhotosByChapter(photos) {
    var groups = [];
    var map = Object.create(null);
    for (var i = 0; i < photos.length; i++) {
      var p = photos[i];
      var key = p.chapterKey || 'undated';
      var title = p.chapterTitle || 'Những khoảnh khắc không ngày';
      if (!map[key]) {
        map[key] = { key: key, title: title, items: [] };
        groups.push(map[key]);
      }
      map[key].items.push({ photo: p, index: i });
    }
    return groups;
  }

  function buildGrid() {
    if (!els.grid) return;
    els.grid.classList.add('lg-grid', 'lg-timeline');
    els.grid.innerHTML = '';

    var groups = groupPhotosByChapter(state.photos);
    var frag = document.createDocumentFragment();

    for (var g = 0; g < groups.length; g++) {
      var group = groups[g];

      var section = document.createElement('section');
      section.className = 'lg-chapter';
      section.dataset.chapter = group.key;

      var head = document.createElement('header');
      head.className = 'lg-chapter-head';

      var dot = document.createElement('span');
      dot.className = 'lg-chapter-dot';
      dot.setAttribute('aria-hidden', 'true');

      var info = document.createElement('div');
      info.className = 'lg-chapter-info';

      var titleEl = document.createElement('h3');
      titleEl.className = 'lg-chapter-title';
      titleEl.textContent = group.title;

      info.appendChild(titleEl);
      head.appendChild(dot);
      head.appendChild(info);

      var chapterGrid = document.createElement('div');
      chapterGrid.className = 'lg-chapter-grid';

      for (var k = 0; k < group.items.length; k++) {
        var entry = group.items[k];
        var p = entry.photo;
        var i = entry.index;
        var tw = p.thumbWidth || p.width || 640;
        var th = p.thumbHeight || p.height || 853;
        var tilt = TILT_PATTERN[i % TILT_PATTERN.length];
        var delay = Math.min((k % 8) * 40, 280);
        var dateText = p.dateLabel || 'Kỷ niệm 2026';

        var figure = document.createElement('figure');
        figure.className = 'lg-card is-' + (p.orientation || 'portrait');
        figure.dataset.index = String(i);
        figure.dataset.id = String(p.id);
        figure.dataset.chapter = group.key;
        figure.dataset.orientation = p.orientation || 'portrait';
        figure.style.setProperty('--card-tilt', tilt + 'deg');
        figure.style.setProperty('--card-delay', delay + 'ms');

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lg-card-btn';
        btn.setAttribute('aria-label', 'Xem ảnh kỷ niệm — ' + dateText);

        var media = document.createElement('span');
        media.className = 'lg-media';
        media.style.aspectRatio = tw + ' / ' + th;

        var img = document.createElement('img');
        img.className = 'lg-img';
        img.src = p.thumb;
        img.alt = 'Kỷ niệm 19/12 — ' + dateText;
        img.width = tw;
        img.height = th;
        img.loading = 'lazy';
        img.decoding = 'async';
        attachImageLoadState(img, figure, p.full);

        media.appendChild(img);

        var caption = document.createElement('figcaption');
        caption.className = 'lg-caption';

        var dateSpan = document.createElement('span');
        dateSpan.className = 'lg-date';
        dateSpan.textContent = dateText;

        caption.appendChild(dateSpan);

        btn.appendChild(media);
        btn.appendChild(caption);
        figure.appendChild(btn);
        chapterGrid.appendChild(figure);
      }

      section.appendChild(head);
      section.appendChild(chapterGrid);
      frag.appendChild(section);
    }

    els.grid.appendChild(frag);
  }

  function getFilteredIndices() {
    var out = [];
    for (var i = 0; i < state.photos.length; i++) {
      var orient = state.photos[i].orientation;
      if (state.filter === 'all' || orient === state.filter) {
        out.push(i);
      }
    }
    return out;
  }

  function getAllIndices() {
    var out = [];
    for (var i = 0; i < state.photos.length; i++) {
      out.push(i);
    }
    return out;
  }

  function setView(mode) {
    var nextMode = normalizeView(mode);
    state.view = nextMode;

    if (els.grid) {
      els.grid.dataset.view = nextMode;
      els.grid.classList.toggle('is-timeline', nextMode === 'timeline');
      els.grid.classList.toggle('is-masonry', nextMode === 'timeline');
      els.grid.classList.toggle('is-polaroid', nextMode === 'polaroid');
    }

    if (els.viewToggle) {
      var btns = els.viewToggle.querySelectorAll('[data-view]');
      for (var i = 0; i < btns.length; i++) {
        var btnMode = normalizeView(btns[i].getAttribute('data-view'));
        var active = btnMode === nextMode;
        btns[i].classList.toggle('is-active', active);
        btns[i].setAttribute('aria-pressed', active ? 'true' : 'false');
      }
    }

    return nextMode;
  }

  function setFilter(filter) {
    var nextFilter = (filter === 'portrait' || filter === 'landscape') ? filter : 'all';
    state.filter = nextFilter;

    var shown = 0;
    if (els.grid) {
      els.grid.dataset.filter = nextFilter;
      var chapters = els.grid.querySelectorAll('.lg-chapter');
      for (var c = 0; c < chapters.length; c++) {
        var chapter = chapters[c];
        var cards = chapter.querySelectorAll('.lg-card');
        var chapterShown = 0;
        for (var i = 0; i < cards.length; i++) {
          var card = cards[i];
          var match = nextFilter === 'all' || card.dataset.orientation === nextFilter;
          card.hidden = !match;
          card.classList.toggle('is-hidden', !match);
          if (match) {
            chapterShown++;
            shown++;
          }
        }
        chapter.hidden = chapterShown === 0;
        chapter.classList.toggle('is-hidden', chapterShown === 0);
      }
    } else {
      shown = getFilteredIndices().length;
    }

    if (els.filters) {
      var btns = els.filters.querySelectorAll('[data-filter]');
      for (var j = 0; j < btns.length; j++) {
        var active = btns[j].getAttribute('data-filter') === nextFilter;
        btns[j].classList.toggle('is-active', active);
        btns[j].setAttribute('aria-pressed', active ? 'true' : 'false');
      }
    }

    return shown;
  }

  function clearHudTimer() {
    if (state.hudTimer) {
      clearTimeout(state.hudTimer);
      state.hudTimer = null;
    }
  }

  function setHudHidden(hidden) {
    state.hudHidden = Boolean(hidden);
    if (els.lightbox) {
      els.lightbox.classList.toggle('is-hud-hidden', state.hudHidden);
    }
  }

  function scheduleHudAutoHide() {
    clearHudTimer();
    if (!state.lightboxOpen || !state.isSlideshow || state.hudHovering) return;
    state.hudTimer = setTimeout(function () {
      if (state.lightboxOpen && state.isSlideshow && !state.hudHovering) {
        setHudHidden(true);
      }
    }, HUD_IDLE_MS);
  }

  function wakeHud() {
    setHudHidden(false);
    scheduleHudAutoHide();
  }

  function syncMusicButton(musicState) {
    if (!els.lbMusicBtn) return;
    var ms = musicState;
    if (!ms && global.LetterMusic && typeof global.LetterMusic.getState === 'function') {
      ms = global.LetterMusic.getState();
    }
    var isPlaying = Boolean(ms && ms.state === 'playing' && !ms.isMuted);
    els.lbMusicBtn.classList.toggle('is-playing', isPlaying);
    els.lbMusicBtn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
    var labelEl = els.lbMusicBtn.querySelector('.lg-music-label');
    if (labelEl) {
      labelEl.textContent = isPlaying ? 'Đang phát' : 'Nhạc';
    }
  }

  function bindMusicSubscription() {
    if (state.musicUnsub) {
      try { state.musicUnsub(); } catch (e) {}
      state.musicUnsub = null;
    }
    if (global.LetterMusic && typeof global.LetterMusic.onStateChange === 'function') {
      state.musicUnsub = global.LetterMusic.onStateChange(function (mState) {
        syncMusicButton(mState);
      });
    }
    syncMusicButton();
  }

  function syncFullscreenButton() {
    if (!els.lbFullscreenBtn) return;
    if (!isFullscreenSupported()) {
      els.lbFullscreenBtn.hidden = true;
      return;
    }
    var active = getFullscreenElement() === els.lightbox;
    els.lbFullscreenBtn.classList.toggle('is-active', active);
    els.lbFullscreenBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    var iconEl = els.lbFullscreenBtn.querySelector('.lg-fs-icon');
    if (iconEl) {
      iconEl.textContent = active ? '⤢' : '⛶';
    }
  }

  function toggleFullscreen() {
    if (!els.lightbox || !isFullscreenSupported()) return;
    try {
      if (getFullscreenElement()) {
        var exitFn = document.exitFullscreen || document.webkitExitFullscreen;
        if (exitFn) {
          var pExit = exitFn.call(document);
          if (pExit && typeof pExit.catch === 'function') pExit.catch(function () {});
        }
      } else {
        var reqFn = els.lightbox.requestFullscreen || els.lightbox.webkitRequestFullscreen;
        if (reqFn) {
          var pReq = reqFn.call(els.lightbox);
          if (pReq && typeof pReq.catch === 'function') pReq.catch(function () {});
        }
      }
    } catch (e) {}
  }

  function spawnHeartBurst(clientX, clientY) {
    if (!els.lbHeartsLayer || !els.lbStage) return;
    var rect = els.lbStage.getBoundingClientRect();
    var x = typeof clientX === 'number' ? (clientX - rect.left) : rect.width * 0.5;
    var y = typeof clientY === 'number' ? (clientY - rect.top) : rect.height * 0.52;

    if (els.lbHeartBtn) {
      els.lbHeartBtn.classList.remove('is-pulsing');
      void els.lbHeartBtn.offsetWidth;
      els.lbHeartBtn.classList.add('is-pulsing');
      setTimeout(function () {
        if (els.lbHeartBtn) els.lbHeartBtn.classList.remove('is-pulsing');
      }, 280);
    }

    var count = 8;
    for (var i = 0; i < count; i++) {
      var el = document.createElement('span');
      el.className = 'lg-float-heart';
      el.textContent = HEART_GLYPHS[i % HEART_GLYPHS.length];
      var spreadX = (Math.random() - 0.5) * 140;
      var riseY = 95 + Math.random() * 95;
      var rot = (Math.random() - 0.5) * 34;
      var size = 18 + Math.round(Math.random() * 14);
      var dur = 950 + Math.round(Math.random() * 420);

      el.style.left = x + 'px';
      el.style.top = y + 'px';
      el.style.setProperty('--hx', spreadX.toFixed(1) + 'px');
      el.style.setProperty('--hy', riseY.toFixed(1) + 'px');
      el.style.setProperty('--hr', rot.toFixed(1) + 'deg');
      el.style.setProperty('--hs', size + 'px');
      el.style.setProperty('--hd', dur + 'ms');

      els.lbHeartsLayer.appendChild(el);
      (function (node, ms) {
        setTimeout(function () {
          if (node.parentNode) node.parentNode.removeChild(node);
        }, ms + 80);
      })(el, dur);
    }
  }

  function applySpeedUi() {
    var preset = getCurrentSpeed();
    if (els.lightbox) {
      els.lightbox.style.setProperty('--slide-duration', preset.ms + 'ms');
    }
    if (els.lbSpeedBtn) {
      els.lbSpeedBtn.dataset.speed = preset.key;
      var lbl = els.lbSpeedBtn.querySelector('.lg-speed-label');
      if (lbl) lbl.textContent = preset.label;
    }
  }

  function setSpeed(speedKey) {
    for (var i = 0; i < SPEED_PRESETS.length; i++) {
      if (SPEED_PRESETS[i].key === speedKey) {
        state.speedIndex = i;
        break;
      }
    }
    applySpeedUi();
    if (state.isSlideshow && state.lightboxOpen) {
      scheduleSlideshowTick();
    }
    return getCurrentSpeed();
  }

  function cycleSpeed() {
    state.speedIndex = (state.speedIndex + 1) % SPEED_PRESETS.length;
    applySpeedUi();
    wakeHud();
    if (state.isSlideshow && state.lightboxOpen) {
      scheduleSlideshowTick();
    }
    return getCurrentSpeed();
  }

  function resetDragStyles() {
    if (!els.lbFrame) return;
    els.lbFrame.classList.remove('is-dragging');
    if (els.lightbox) els.lightbox.classList.remove('is-dragging');
    els.lbFrame.style.setProperty('--drag-x', '0px');
    els.lbFrame.style.setProperty('--drag-y', '0px');
    els.lbFrame.style.setProperty('--drag-scale', '1');
    els.lbFrame.style.setProperty('--drag-opacity', '1');
  }

  function buildLightboxDom(container) {
    var root = container;
    if (!root) {
      root = document.createElement('div');
      root.id = 'gallery-lightbox';
      document.body.appendChild(root);
    }

    root.classList.add('lg-lightbox');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-hidden', 'true');
    root.setAttribute('aria-label', 'Trình chiếu kỷ niệm 19/12');

    root.innerHTML = [
      '<div class="lg-backdrop" data-lg-close="1">',
      '  <div class="lg-backdrop-img is-a"></div>',
      '  <div class="lg-backdrop-img is-b"></div>',
      '  <div class="lg-vignette" aria-hidden="true"></div>',
      '</div>',
      '<header class="lg-topbar">',
      '  <div class="lg-chapter-badge">',
      '    <span class="lg-chapter-diamond" aria-hidden="true"></span>',
      '    <span class="lg-chapter-label"></span>',
      '    <span class="lg-meta-sep" aria-hidden="true">&middot;</span>',
      '    <span class="lg-meta-date"></span>',
      '  </div>',
      '  <div class="lg-actions">',
      '    <button type="button" class="lg-btn lg-music-btn" aria-pressed="false" aria-label="Bật hoặc tắt nhạc nền">',
      '      <span class="lg-music-eq" aria-hidden="true"><i></i><i></i><i></i></span>',
      '      <span class="lg-music-label">Nhạc</span>',
      '    </button>',
      '    <button type="button" class="lg-btn lg-fullscreen-btn" aria-pressed="false" aria-label="Toàn màn hình">',
      '      <span class="lg-fs-icon" aria-hidden="true">&#x26F6;</span>',
      '    </button>',
      '    <button type="button" class="lg-btn lg-close" aria-label="Đóng trình chiếu" data-lg-close="1">&#10005;</button>',
      '  </div>',
      '</header>',
      '<div class="lg-stage" data-lg-close="1">',
      '  <button type="button" class="lg-nav lg-prev" aria-label="Ảnh trước">&#8249;</button>',
      '  <div class="lg-frame">',
      '    <div class="lg-spinner" aria-hidden="true"></div>',
      '    <div class="lg-slide-layer is-a"><img class="lg-full-img" alt="" decoding="async"></div>',
      '    <div class="lg-slide-layer is-b"><img class="lg-full-img" alt="" decoding="async"></div>',
      '  </div>',
      '  <button type="button" class="lg-nav lg-next" aria-label="Ảnh tiếp theo">&#8250;</button>',
      '  <div class="lg-hearts-layer" aria-hidden="true"></div>',
      '</div>',
      '<footer class="lg-bottombar">',
      '  <div class="lg-controls-dock" role="toolbar" aria-label="Điều khiển trình chiếu">',
      '    <button type="button" class="lg-dock-btn lg-dock-prev" aria-label="Ảnh trước">&#8249;</button>',
      '    <button type="button" class="lg-btn lg-slideshow-toggle" aria-pressed="false" aria-label="Bật hoặc tạm dừng trình chiếu">',
      '      <span class="lg-ss-icon" aria-hidden="true">&#9654;</span>',
      '      <span class="lg-ss-label">Trình chiếu</span>',
      '    </button>',
      '    <button type="button" class="lg-dock-btn lg-dock-next" aria-label="Ảnh tiếp theo">&#8250;</button>',
      '    <span class="lg-dock-sep" aria-hidden="true"></span>',
      '    <button type="button" class="lg-dock-pill lg-speed-btn" data-speed="medium" aria-label="Đổi tốc độ trình chiếu">',
      '      <span class="lg-speed-label">Vừa</span>',
      '    </button>',
      '    <button type="button" class="lg-dock-btn lg-heart-btn" aria-label="Thả tim kỷ niệm">&#128155;</button>',
      '  </div>',
      '  <div class="lg-progress-track" aria-hidden="true"><div class="lg-progress-bar"></div></div>',
      '  <div class="lg-thumbstrip" role="tablist" aria-label="Chọn nhanh ảnh kỷ niệm"></div>',
      '</footer>'
    ].join('');

    els.lightbox = root;
    els.lbBackdropA = root.querySelector('.lg-backdrop-img.is-a');
    els.lbBackdropB = root.querySelector('.lg-backdrop-img.is-b');
    els.lbTopbar = root.querySelector('.lg-topbar');
    els.lbChapterBadge = root.querySelector('.lg-chapter-badge');
    els.lbChapter = root.querySelector('.lg-chapter-label');
    els.lbDate = root.querySelector('.lg-meta-date');
    els.lbMusicBtn = root.querySelector('.lg-music-btn');
    els.lbFullscreenBtn = root.querySelector('.lg-fullscreen-btn');
    els.lbCloseBtn = root.querySelector('.lg-close');
    els.lbStage = root.querySelector('.lg-stage');
    els.lbFrame = root.querySelector('.lg-frame');
    els.lbLayerA = root.querySelector('.lg-slide-layer.is-a');
    els.lbLayerB = root.querySelector('.lg-slide-layer.is-b');
    els.lbImgA = els.lbLayerA.querySelector('.lg-full-img');
    els.lbImgB = els.lbLayerB.querySelector('.lg-full-img');
    els.lbPrevBtn = root.querySelector('.lg-prev');
    els.lbNextBtn = root.querySelector('.lg-next');
    els.lbSpinner = root.querySelector('.lg-spinner');
    els.lbHeartsLayer = root.querySelector('.lg-hearts-layer');
    els.lbBottombar = root.querySelector('.lg-bottombar');
    els.lbDock = root.querySelector('.lg-controls-dock');
    els.lbDockPrevBtn = root.querySelector('.lg-dock-prev');
    els.lbDockNextBtn = root.querySelector('.lg-dock-next');
    els.lbSlideshowBtn = root.querySelector('.lg-slideshow-toggle');
    els.lbSpeedBtn = root.querySelector('.lg-speed-btn');
    els.lbHeartBtn = root.querySelector('.lg-heart-btn');
    els.lbProgressBar = root.querySelector('.lg-progress-bar');
    els.lbThumbstrip = root.querySelector('.lg-thumbstrip');

    applySpeedUi();
    syncFullscreenButton();
    bindMusicSubscription();

    // Backdrop / empty stage click closes lightbox
    root.addEventListener('click', function (e) {
      if (e.target === els.lbStage || e.target === els.lbFrame || e.target.closest('.lg-backdrop')) {
        closeLightbox();
      }
    });

    // Wake HUD on pointer motion inside cinema lightbox
    root.addEventListener('mousemove', function () {
      var now = Date.now();
      if (now - state.lastPointerMoveTs < 140) return;
      state.lastPointerMoveTs = now;
      wakeHud();
    }, { passive: true });

    // Keep HUD visible while hovering chrome controls
    var chromeEls = [els.lbTopbar, els.lbBottombar, els.lbPrevBtn, els.lbNextBtn];
    for (var i = 0; i < chromeEls.length; i++) {
      if (!chromeEls[i]) continue;
      chromeEls[i].addEventListener('mouseenter', function () {
        state.hudHovering = true;
        clearHudTimer();
        setHudHidden(false);
      });
      chromeEls[i].addEventListener('mouseleave', function () {
        state.hudHovering = false;
        scheduleHudAutoHide();
      });
    }

    els.lbCloseBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      closeLightbox();
    });

    els.lbMusicBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      wakeHud();
      if (global.LetterMusic && typeof global.LetterMusic.toggle === 'function') {
        var ms = typeof global.LetterMusic.getState === 'function' ? global.LetterMusic.getState() : null;
        if (ms && ms.isMuted && typeof global.LetterMusic.toggleMute === 'function') {
          global.LetterMusic.toggleMute();
          if (ms.state !== 'playing' && typeof global.LetterMusic.play === 'function') {
            global.LetterMusic.play();
          }
        } else {
          global.LetterMusic.toggle();
        }
        syncMusicButton();
      }
    });

    els.lbFullscreenBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      wakeHud();
      toggleFullscreen();
    });

    els.lbPrevBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      wakeHud();
      prevPhoto();
    });

    els.lbNextBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      wakeHud();
      nextPhoto();
    });

    els.lbDockPrevBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      wakeHud();
      prevPhoto();
    });

    els.lbDockNextBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      wakeHud();
      nextPhoto();
    });

    els.lbSlideshowBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleSlideshow();
    });

    els.lbSpeedBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      cycleSpeed();
    });

    els.lbHeartBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      wakeHud();
      spawnHeartBurst();
    });

    // Desktop double-click on photo spawns heart burst
    els.lbFrame.addEventListener('dblclick', function (e) {
      e.stopPropagation();
      wakeHud();
      spawnHeartBurst(e.clientX, e.clientY);
    });

    // Single click on photo wakes hidden HUD cleanly
    els.lbFrame.addEventListener('click', function (e) {
      if (!e.target.closest('.lg-full-img')) return;
      e.stopPropagation();
      if (state.hudHidden) {
        wakeHud();
      }
    });

    els.lbThumbstrip.addEventListener('click', function (e) {
      var thumbBtn = e.target.closest('.lg-thumb-btn');
      if (!thumbBtn) return;
      wakeHud();
      var pos = parseInt(thumbBtn.dataset.navPos, 10);
      if (!isNaN(pos)) {
        goToNavPos(pos);
      }
    });

    // Real-time finger-tracking swipe (horizontal nav + vertical swipe-down-to-close + double-tap hearts)
    els.lbStage.addEventListener('touchstart', function (e) {
      if (!e.touches || e.touches.length !== 1) return;
      if (e.target.closest('button')) return;
      touchState.active = true;
      touchState.axis = null;
      touchState.moved = false;
      touchState.startX = e.touches[0].clientX;
      touchState.startY = e.touches[0].clientY;
      touchState.dx = 0;
      touchState.dy = 0;
      touchState.startedOnImage = Boolean(e.target.closest('.lg-full-img'));
    }, { passive: true });

    els.lbStage.addEventListener('touchmove', function (e) {
      if (!touchState.active || !e.touches || e.touches.length !== 1) return;
      var dx = e.touches[0].clientX - touchState.startX;
      var dy = e.touches[0].clientY - touchState.startY;
      touchState.dx = dx;
      touchState.dy = dy;

      if (!touchState.axis && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
        touchState.moved = true;
        if (Math.abs(dx) > Math.abs(dy) * 1.1) {
          touchState.axis = 'x';
        } else if (dy > 0 && Math.abs(dy) > Math.abs(dx) * 1.1) {
          touchState.axis = 'y';
        }
      }

      if (!touchState.axis || !els.lbFrame) return;

      els.lbFrame.classList.add('is-dragging');
      if (els.lightbox) els.lightbox.classList.add('is-dragging');

      if (touchState.axis === 'x') {
        var opacityX = Math.max(0.45, 1 - Math.abs(dx) / 480);
        els.lbFrame.style.setProperty('--drag-x', dx.toFixed(1) + 'px');
        els.lbFrame.style.setProperty('--drag-y', '0px');
        els.lbFrame.style.setProperty('--drag-scale', '1');
        els.lbFrame.style.setProperty('--drag-opacity', opacityX.toFixed(3));
      } else if (touchState.axis === 'y') {
        var clampedY = Math.max(0, dy);
        var scaleY = Math.max(0.84, 1 - clampedY / 720);
        var opacityY = Math.max(0.32, 1 - clampedY / 340);
        els.lbFrame.style.setProperty('--drag-x', '0px');
        els.lbFrame.style.setProperty('--drag-y', clampedY.toFixed(1) + 'px');
        els.lbFrame.style.setProperty('--drag-scale', scaleY.toFixed(3));
        els.lbFrame.style.setProperty('--drag-opacity', opacityY.toFixed(3));
      }
    }, { passive: true });

    els.lbStage.addEventListener('touchend', function () {
      if (!touchState.active) return;
      var axis = touchState.axis;
      var dx = touchState.dx;
      var dy = touchState.dy;
      var moved = touchState.moved;
      var tapX = touchState.startX;
      var tapY = touchState.startY;
      var onImage = touchState.startedOnImage;

      touchState.active = false;
      touchState.axis = null;
      resetDragStyles();

      if (axis === 'x' && Math.abs(dx) >= SWIPE_X_THRESHOLD) {
        wakeHud();
        if (dx < 0) nextPhoto();
        else prevPhoto();
        return;
      }

      if (axis === 'y' && dy >= SWIPE_Y_CLOSE_THRESHOLD) {
        closeLightbox();
        return;
      }

      if (!moved && onImage) {
        var now = Date.now();
        var dist = Math.hypot(tapX - touchState.lastTapX, tapY - touchState.lastTapY);
        if (now - touchState.lastTapTime < DOUBLE_TAP_MS && dist < 56) {
          if (touchState.singleTapTimer) {
            clearTimeout(touchState.singleTapTimer);
            touchState.singleTapTimer = null;
          }
          touchState.lastTapTime = 0;
          wakeHud();
          spawnHeartBurst(tapX, tapY);
        } else {
          touchState.lastTapTime = now;
          touchState.lastTapX = tapX;
          touchState.lastTapY = tapY;
          if (touchState.singleTapTimer) clearTimeout(touchState.singleTapTimer);
          touchState.singleTapTimer = setTimeout(function () {
            touchState.singleTapTimer = null;
            if (!state.lightboxOpen) return;
            if (state.hudHidden) {
              wakeHud();
            } else if (state.isSlideshow) {
              clearHudTimer();
              setHudHidden(true);
            }
          }, DOUBLE_TAP_MS);
        }
      }
    }, { passive: true });

    els.lbStage.addEventListener('touchcancel', function () {
      touchState.active = false;
      touchState.axis = null;
      resetDragStyles();
    }, { passive: true });
  }

  function rebuildThumbstrip() {
    if (!els.lbThumbstrip) return;
    els.lbThumbstrip.innerHTML = '';
    var frag = document.createDocumentFragment();
    for (var i = 0; i < state.navIndices.length; i++) {
      var photo = state.photos[state.navIndices[i]];
      if (!photo) continue;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lg-thumb-btn';
      btn.dataset.navPos = String(i);
      btn.setAttribute('aria-label', 'Xem ảnh ' + (photo.dateLabel || 'Kỷ niệm 2026'));

      var img = document.createElement('img');
      img.src = photo.thumb;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';

      btn.appendChild(img);
      frag.appendChild(btn);
    }
    els.lbThumbstrip.appendChild(frag);
  }

  function preloadFull(photoIndex) {
    var p = state.photos[photoIndex];
    if (!p || !p.full || preloadCache[p.full]) return;
    preloadCache[p.full] = true;
    var img = new Image();
    img.src = p.full;
  }

  function restartProgressBar() {
    if (!els.lbProgressBar) return;
    els.lbProgressBar.classList.remove('is-running');
    void els.lbProgressBar.offsetWidth;
    if (state.isSlideshow && state.lightboxOpen) {
      els.lbProgressBar.classList.add('is-running');
    }
  }

  function triggerChapterPulse(nextChapterTitle) {
    if (!els.lbChapterBadge) return;
    if (state.lastChapterTitle && state.lastChapterTitle !== nextChapterTitle) {
      if (state.chapterPulseTimer) {
        clearTimeout(state.chapterPulseTimer);
        state.chapterPulseTimer = null;
      }
      els.lbChapterBadge.classList.remove('is-chapter-changed');
      void els.lbChapterBadge.offsetWidth;
      els.lbChapterBadge.classList.add('is-chapter-changed');
      state.chapterPulseTimer = setTimeout(function () {
        state.chapterPulseTimer = null;
        if (els.lbChapterBadge) {
          els.lbChapterBadge.classList.remove('is-chapter-changed');
        }
      }, 950);
    }
    state.lastChapterTitle = nextChapterTitle;
  }

  function commitSlideToBuffer(nextBuf, photo, srcUrl, seq) {
    if (seq !== state.renderSeq) return;
    if (state.spinnerDelayTimer) {
      clearTimeout(state.spinnerDelayTimer);
      state.spinnerDelayTimer = null;
    }
    if (els.lbSpinner) els.lbSpinner.classList.remove('is-visible');

    var nextLayer = nextBuf === 'a' ? els.lbLayerA : els.lbLayerB;
    var prevLayer = nextBuf === 'a' ? els.lbLayerB : els.lbLayerA;
    var nextImg = nextBuf === 'a' ? els.lbImgA : els.lbImgB;
    var dateText = photo.dateLabel || 'Kỷ niệm 2026';

    if (nextImg) {
      nextImg.src = srcUrl;
      nextImg.alt = 'Kỷ niệm 19/12 — ' + dateText;
      nextImg.width = photo.width || 1200;
      nextImg.height = photo.height || 1600;
    }

    if (nextLayer) {
      nextLayer.classList.remove('kb-dir-0', 'kb-dir-1', 'kb-dir-2');
      void nextLayer.offsetWidth;
      nextLayer.classList.add('kb-dir-' + (state.kbCounter % 3));
      state.kbCounter++;
      nextLayer.classList.add('is-active');
    }

    if (prevLayer && prevLayer !== nextLayer) {
      prevLayer.classList.remove('is-active');
    }

    state.activeBuffer = nextBuf;
    state.hasLoadedFirstSlide = true;
  }

  function renderLightboxSlide() {
    if (!els.lightbox || !state.navIndices.length) return;
    var photoIndex = state.navIndices[state.navPos];
    var photo = state.photos[photoIndex];
    if (!photo) return;

    state.activeIndex = photoIndex;
    var seq = ++state.renderSeq;
    var dateText = photo.dateLabel || 'Kỷ niệm 2026';
    var chapterTitle = photo.chapterTitle || 'Kỷ niệm 19/12';

    if (els.lbChapter) els.lbChapter.textContent = chapterTitle;
    if (els.lbDate) els.lbDate.textContent = dateText;
    triggerChapterPulse(chapterTitle);

    var nextBuf = !state.hasLoadedFirstSlide ? 'a' : (state.activeBuffer === 'a' ? 'b' : 'a');
    var nextBg = nextBuf === 'a' ? els.lbBackdropA : els.lbBackdropB;
    var prevBg = nextBuf === 'a' ? els.lbBackdropB : els.lbBackdropA;

    if (nextBg) {
      nextBg.style.backgroundImage = 'url("' + photo.thumb + '")';
      nextBg.classList.add('is-active');
    }
    if (prevBg && prevBg !== nextBg) {
      prevBg.classList.remove('is-active');
    }

    if (els.lbThumbstrip) {
      var thumbs = els.lbThumbstrip.querySelectorAll('.lg-thumb-btn');
      for (var i = 0; i < thumbs.length; i++) {
        var isCurr = i === state.navPos;
        thumbs[i].classList.toggle('is-active', isCurr);
        thumbs[i].setAttribute('aria-selected', isCurr ? 'true' : 'false');
        if (isCurr && typeof thumbs[i].scrollIntoView === 'function') {
          thumbs[i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      }
    }

    // Delayed spinner so already-cached slides crossfade with zero spinner flicker
    if (state.spinnerDelayTimer) {
      clearTimeout(state.spinnerDelayTimer);
      state.spinnerDelayTimer = null;
    }
    state.spinnerDelayTimer = setTimeout(function () {
      if (seq === state.renderSeq && els.lbSpinner) {
        els.lbSpinner.classList.add('is-visible');
      }
    }, 180);

    var targetSrc = photo.full;
    var settled = false;
    var finishLoad = function (resolvedSrc) {
      if (settled) return;
      settled = true;
      commitSlideToBuffer(nextBuf, photo, resolvedSrc, seq);
    };
    var loader = new Image();
    loader.onload = function () { finishLoad(targetSrc); };
    loader.onerror = function () { finishLoad(photo.thumb); };
    loader.src = targetSrc;
    if (loader.complete && loader.naturalWidth > 0) {
      finishLoad(targetSrc);
    }

    // Preload next 2 + previous 1 full-res images for instant cinema transitions
    var len = state.navIndices.length;
    preloadFull(state.navIndices[(state.navPos + 1) % len]);
    preloadFull(state.navIndices[(state.navPos + 2) % len]);
    preloadFull(state.navIndices[(state.navPos - 1 + len) % len]);

    if (state.isSlideshow) {
      scheduleSlideshowTick();
    }
  }

  function scheduleSlideshowTick() {
    if (state.slideshowTimer) {
      clearTimeout(state.slideshowTimer);
      state.slideshowTimer = null;
    }
    restartProgressBar();
    var delay = getCurrentSpeed().ms;
    state.slideshowTimer = setTimeout(function () {
      if (!state.isSlideshow || !state.lightboxOpen) return;
      nextPhoto();
    }, delay);
  }

  function updateSlideshowUi() {
    if (!els.lightbox) return;
    els.lightbox.classList.toggle('is-slideshow', state.isSlideshow);
    els.lightbox.classList.toggle('is-slideshow-playing', state.isSlideshow);
    if (els.lbSlideshowBtn) {
      els.lbSlideshowBtn.setAttribute('aria-pressed', state.isSlideshow ? 'true' : 'false');
      var iconEl = els.lbSlideshowBtn.querySelector('.lg-ss-icon');
      var labelEl = els.lbSlideshowBtn.querySelector('.lg-ss-label');
      if (iconEl) iconEl.innerHTML = state.isSlideshow ? '&#10074;&#10074;' : '&#9654;';
      if (labelEl) labelEl.textContent = state.isSlideshow ? 'Tạm dừng' : 'Trình chiếu';
    }
    if (!state.isSlideshow && els.lbProgressBar) {
      els.lbProgressBar.classList.remove('is-running');
    }
  }

  function goToNavPos(pos) {
    if (!state.navIndices.length) return;
    var len = state.navIndices.length;
    state.navPos = ((pos % len) + len) % len;
    renderLightboxSlide();
  }

  function openLightbox(index, options) {
    if (!state.photos.length) return;
    if (!els.lightbox) {
      buildLightboxDom(resolveEl(null, '#gallery-lightbox'));
    }

    var opts = options || {};
    var targetIndex = typeof index === 'number' && !isNaN(index) ? index : 0;
    if (targetIndex < 0) targetIndex = 0;
    if (targetIndex >= state.photos.length) targetIndex = state.photos.length - 1;

    var useAll = opts.useAll === true || state.filter === 'all';
    var indices = useAll ? getAllIndices() : getFilteredIndices();
    var pos = indices.indexOf(targetIndex);
    if (pos === -1) {
      indices = getAllIndices();
      pos = targetIndex;
    }

    var listChanged =
      indices.length !== state.navIndices.length ||
      indices.some(function (val, idx) { return val !== state.navIndices[idx]; });

    state.navIndices = indices;
    state.navPos = pos;

    if (listChanged || !els.lbThumbstrip.children.length) {
      rebuildThumbstrip();
    }

    if (!state.lightboxOpen) {
      state.lastFocusedEl = document.activeElement;
      state.lightboxOpen = true;
      state.lastChapterTitle = '';
      state.hudHovering = false;
      setHudHidden(false);
      syncMusicButton();
      syncFullscreenButton();
      els.lightbox.classList.add('is-open');
      els.lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('lg-lightbox-open');
      if (els.lbCloseBtn && typeof els.lbCloseBtn.focus === 'function') {
        setTimeout(function () {
          try { els.lbCloseBtn.focus({ preventScroll: true }); } catch (e) {}
        }, 40);
      }
    }

    renderLightboxSlide();
  }

  function closeLightbox() {
    if (!state.lightboxOpen || !els.lightbox) return;
    stopSlideshow();
    clearHudTimer();
    setHudHidden(false);
    resetDragStyles();

    if (getFullscreenElement() === els.lightbox) {
      toggleFullscreen();
    }

    state.lightboxOpen = false;
    els.lightbox.classList.remove('is-open');
    els.lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lg-lightbox-open');

    if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === 'function') {
      try { state.lastFocusedEl.focus({ preventScroll: true }); } catch (e) {}
    }
    state.lastFocusedEl = null;
  }

  function nextPhoto() {
    if (!state.lightboxOpen || !state.navIndices.length) return;
    goToNavPos(state.navPos + 1);
  }

  function prevPhoto() {
    if (!state.lightboxOpen || !state.navIndices.length) return;
    goToNavPos(state.navPos - 1);
  }

  function gentlyEnsureMusicPlaying() {
    if (!global.LetterMusic || typeof global.LetterMusic.play !== 'function') return;
    try {
      var ms = typeof global.LetterMusic.getState === 'function' ? global.LetterMusic.getState() : null;
      if (!ms || (ms.state !== 'playing' && !ms.isMuted)) {
        global.LetterMusic.play();
      }
    } catch (e) {}
  }

  function startSlideshow(startIndex) {
    if (!state.photos.length) return;
    var idx = typeof startIndex === 'number' && !isNaN(startIndex) ? startIndex : 0;
    state.isSlideshow = true;
    gentlyEnsureMusicPlaying();
    if (!state.lightboxOpen) {
      openLightbox(idx, { useAll: true });
    } else if (typeof startIndex === 'number' && !isNaN(startIndex)) {
      openLightbox(idx, { useAll: true });
    }
    updateSlideshowUi();
    scheduleSlideshowTick();
    scheduleHudAutoHide();
  }

  function stopSlideshow() {
    state.isSlideshow = false;
    if (state.slideshowTimer) {
      clearTimeout(state.slideshowTimer);
      state.slideshowTimer = null;
    }
    clearHudTimer();
    setHudHidden(false);
    updateSlideshowUi();
  }

  function toggleSlideshow() {
    if (state.isSlideshow) {
      stopSlideshow();
    } else {
      state.isSlideshow = true;
      gentlyEnsureMusicPlaying();
      updateSlideshowUi();
      scheduleSlideshowTick();
      scheduleHudAutoHide();
    }
  }

  function onKeyDown(e) {
    if (!state.lightboxOpen) return;
    wakeHud();
    if (e.key === 'Escape') {
      e.preventDefault();
      closeLightbox();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      nextPhoto();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prevPhoto();
    } else if (e.key === ' ' || e.code === 'Space') {
      e.preventDefault();
      toggleSlideshow();
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      toggleFullscreen();
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToNavPos(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToNavPos(state.navIndices.length - 1);
    }
  }

  function renderHeroCollage(containerEl, options) {
    var target = resolveEl(containerEl);
    if (!target) return [];
    var opts = options || {};
    var limit = opts.limit || 8;
    var heroes = getHeroPhotos().slice(0, limit);
    var allPhotos = getPhotos();

    target.innerHTML = '';
    var frag = document.createDocumentFragment();
    for (var i = 0; i < heroes.length; i++) {
      var p = heroes[i];
      var photoIndex = allPhotos.indexOf(p);
      if (photoIndex === -1) photoIndex = Math.max(0, (p.id || 1) - 1);
      var dateText = p.dateLabel || 'Kỷ niệm 2026';

      var item = document.createElement('figure');
      item.className = 'lg-hero-frame lg-hero-frame--' + (i + 1) + ' is-' + (p.orientation || 'portrait');
      item.dataset.photoIndex = String(photoIndex);

      var img = document.createElement('img');
      img.src = p.thumb;
      img.alt = 'Kỷ niệm 19/12 — ' + dateText;
      img.width = p.thumbWidth || 640;
      img.height = p.thumbHeight || 853;
      img.decoding = 'async';
      img.loading = 'eager';
      attachImageLoadState(img, item, p.full);

      item.appendChild(img);
      frag.appendChild(item);
    }
    target.appendChild(frag);
    return heroes;
  }

  function renderFilmstrip(containerEl, options) {
    var target = resolveEl(containerEl);
    if (!target) return [];
    var opts = options || {};
    var heroes = opts.photos || getHeroPhotos();
    var allPhotos = getPhotos();
    var repeat = opts.duplicate ? 2 : 1;

    target.innerHTML = '';
    var frag = document.createDocumentFragment();
    for (var r = 0; r < repeat; r++) {
      for (var i = 0; i < heroes.length; i++) {
        var p = heroes[i];
        var photoIndex = allPhotos.indexOf(p);
        if (photoIndex === -1) photoIndex = Math.max(0, (p.id || 1) - 1);
        var dateText = p.dateLabel || 'Kỷ niệm 2026';

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lg-film-frame is-' + (p.orientation || 'portrait');
        btn.dataset.photoIndex = String(photoIndex);
        btn.setAttribute('aria-label', 'Mở ảnh kỷ niệm — ' + dateText);

        var img = document.createElement('img');
        img.src = p.thumb;
        img.alt = 'Kỷ niệm 19/12 — ' + dateText;
        img.width = p.thumbWidth || 640;
        img.height = p.thumbHeight || 853;
        img.loading = 'lazy';
        img.decoding = 'async';
        attachImageLoadState(img, btn, p.full);

        var stamp = document.createElement('span');
        stamp.className = 'lg-film-stamp';
        stamp.textContent = dateText;

        btn.appendChild(img);
        btn.appendChild(stamp);
        frag.appendChild(btn);
      }
    }
    target.appendChild(frag);

    if (!target.dataset.lgFilmBound) {
      target.dataset.lgFilmBound = '1';
      target.addEventListener('click', function (e) {
        var frame = e.target.closest('[data-photo-index]');
        if (!frame) return;
        var idx = parseInt(frame.dataset.photoIndex, 10);
        if (!isNaN(idx)) {
          openLightbox(idx, { useAll: true });
        }
      });
    }

    return heroes;
  }

  function init(options) {
    var opts = options || {};
    state.photos = getPhotos();

    injectBaseStyles();

    els.grid = resolveEl(opts.gridEl, '#gallery-grid');
    els.count = resolveEl(opts.countEl, '#gallery-count');
    els.filters = resolveEl(opts.filterContainerEl, '#gallery-filters');
    els.viewToggle = resolveEl(opts.viewToggleEl, '#gallery-view-toggle');
    els.slideshowBtn = resolveEl(opts.slideshowBtnEl, '#gallery-slideshow-btn');

    var existingLightbox = resolveEl(opts.lightboxEl, '#gallery-lightbox');
    if (!els.lightbox || (existingLightbox && existingLightbox !== els.lightbox)) {
      buildLightboxDom(existingLightbox);
    }

    buildGrid();
    setView(opts.initialView || state.view || 'timeline');
    setFilter(opts.initialFilter || state.filter || 'all');

    if (els.grid && !els.grid.dataset.lgBound) {
      els.grid.dataset.lgBound = '1';
      els.grid.addEventListener('click', function (e) {
        var card = e.target.closest('.lg-card');
        if (!card) return;
        var idx = parseInt(card.dataset.index, 10);
        if (!isNaN(idx)) {
          openLightbox(idx, { useAll: false });
        }
      });
    }

    if (els.filters && !els.filters.dataset.lgBound) {
      els.filters.dataset.lgBound = '1';
      els.filters.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-filter]');
        if (!btn) return;
        setFilter(btn.getAttribute('data-filter'));
      });
    }

    if (els.viewToggle && !els.viewToggle.dataset.lgBound) {
      els.viewToggle.dataset.lgBound = '1';
      els.viewToggle.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-view]');
        if (!btn) return;
        setView(btn.getAttribute('data-view'));
      });
    }

    if (els.slideshowBtn && !els.slideshowBtn.dataset.lgBound) {
      els.slideshowBtn.dataset.lgBound = '1';
      els.slideshowBtn.addEventListener('click', function () {
        startSlideshow(0);
      });
    }

    if (!state.initialized) {
      document.addEventListener('keydown', onKeyDown);
      document.addEventListener('fullscreenchange', syncFullscreenButton);
      document.addEventListener('webkitfullscreenchange', syncFullscreenButton);
      state.initialized = true;
    }

    return api;
  }

  function getState() {
    return {
      total: state.photos.length,
      filteredCount: getFilteredIndices().length,
      view: state.view,
      filter: state.filter,
      lightboxOpen: state.lightboxOpen,
      activeIndex: state.activeIndex,
      isSlideshow: state.isSlideshow,
      speed: getCurrentSpeed().key,
      hudHidden: state.hudHidden
    };
  }

  var api = {
    init: init,
    setView: setView,
    setFilter: setFilter,
    openLightbox: openLightbox,
    closeLightbox: closeLightbox,
    nextPhoto: nextPhoto,
    prevPhoto: prevPhoto,
    startSlideshow: startSlideshow,
    stopSlideshow: stopSlideshow,
    toggleSlideshow: toggleSlideshow,
    setSpeed: setSpeed,
    cycleSpeed: cycleSpeed,
    spawnHeartBurst: spawnHeartBurst,
    renderHeroCollage: renderHeroCollage,
    renderFilmstrip: renderFilmstrip,
    getState: getState
  };

  global.LetterGallery = api;
})(window);
