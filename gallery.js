/**
 * gallery.js — 19/12 Anniversary True Chronological Timeline Gallery & Cinema Lightbox
 * Exposes window.LetterGallery
 * Depends on window.LETTER_PHOTOS (from ./photos.js)
 * Zero photo numbering (#01..#52 removed across cards, cameos, filmstrip, lightbox)
 */
(function (global) {
  'use strict';

  var SLIDESHOW_MS = 4200;
  var TILT_PATTERN = [-2.2, 1.7, -1.2, 2.0, -1.8, 1.3, -2.4, 1.6, -1.0, 1.9, -1.5, 1.1];

  var state = {
    initialized: false,
    photos: [],
    view: 'timeline',    // 'timeline' (default) | 'polaroid'
    filter: 'all',       // 'all' | 'portrait' | 'landscape'
    lightboxOpen: false,
    activeIndex: 0,      // 0-based index in state.photos
    navIndices: [],      // 0-based indices currently navigable in lightbox
    navPos: 0,           // position inside navIndices
    isSlideshow: false,
    slideshowTimer: null,
    lastFocusedEl: null
  };

  var els = {
    grid: null,
    count: null,
    filters: null,
    viewToggle: null,
    slideshowBtn: null,
    lightbox: null,
    lbBackdropImg: null,
    lbChapter: null,
    lbDate: null,
    lbCounter: null,
    lbSlideshowBtn: null,
    lbCloseBtn: null,
    lbStage: null,
    lbPrevBtn: null,
    lbNextBtn: null,
    lbImg: null,
    lbSpinner: null,
    lbProgressBar: null,
    lbThumbstrip: null
  };

  var touchState = {
    active: false,
    startX: 0,
    startY: 0,
    dx: 0,
    dy: 0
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

  function normalizeView(mode) {
    if (mode === 'polaroid') return 'polaroid';
    // Treat 'timeline', 'masonry', or any fallback as 'timeline' (strict chronological left-to-right)
    return 'timeline';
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
      '.lg-chapter-meta { font-size: 0.85rem; opacity: 0.72; letter-spacing: 0.04em; }',
      '.lg-chapter-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; align-items: start; }',
      '.lg-card { margin: 0; }',
      '.lg-card-btn { display: block; width: 100%; padding: 0; border: 0; background: transparent; text-align: left; cursor: pointer; font-family: inherit; color: inherit; }',
      '.lg-media { position: relative; display: block; overflow: hidden; background: rgba(194, 169, 167, 0.14); }',
      '.lg-img { display: block; width: 100%; height: 100%; object-fit: cover; opacity: 0; transform: scale(1.025); transition: opacity 0.48s ease, transform 0.6s cubic-bezier(0.22, 1, 0.36, 1); }',
      '.lg-img.is-loaded { opacity: 1; transform: scale(1); }',
      '.lg-caption { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 8px 4px 2px; font-size: 0.8rem; opacity: 0.78; }',
      '.lg-lightbox { position: fixed; inset: 0; z-index: 9999; display: flex; flex-direction: column; opacity: 0; visibility: hidden; pointer-events: none; transition: opacity 0.3s ease, visibility 0.3s ease; color: #faf4ec; font-family: inherit; }',
      '.lg-lightbox.is-open { opacity: 1; visibility: visible; pointer-events: auto; }',
      '.lg-backdrop { position: absolute; inset: 0; background: #0e0a0d; overflow: hidden; }',
      '.lg-backdrop-img { position: absolute; inset: -32px; background-size: cover; background-position: center; filter: blur(36px) saturate(1.15) brightness(0.32); transform: scale(1.08); transition: background-image 0.35s ease; }',
      '.lg-backdrop::after { content: ""; position: absolute; inset: 0; background: radial-gradient(circle at center, rgba(16, 11, 14, 0.35) 0%, rgba(10, 7, 9, 0.84) 100%); }',
      '.lg-topbar { position: relative; z-index: 3; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 20px; background: linear-gradient(180deg, rgba(12, 8, 11, 0.78), rgba(12, 8, 11, 0)); }',
      '.lg-meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }',
      '.lg-chapter-label { font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; color: #f4c88e; font-size: 0.92rem; }',
      '.lg-meta-date { font-size: 0.84rem; color: rgba(250, 244, 236, 0.86); padding: 3px 10px; border-radius: 999px; border: 1px solid rgba(244, 200, 142, 0.32); background: rgba(255, 248, 238, 0.07); }',
      '.lg-counter { font-variant-numeric: tabular-nums; font-size: 0.8rem; color: rgba(250, 244, 236, 0.62); letter-spacing: 0.06em; }',
      '.lg-actions { display: flex; align-items: center; gap: 8px; }',
      '.lg-btn { appearance: none; border: 1px solid rgba(244, 200, 142, 0.34); background: rgba(24, 18, 22, 0.72); color: #faf4ec; border-radius: 999px; padding: 8px 14px; font-size: 0.84rem; font-family: inherit; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; backdrop-filter: blur(12px); transition: background 0.2s ease, border-color 0.2s ease, transform 0.18s ease; }',
      '.lg-btn:hover { background: rgba(244, 200, 142, 0.18); border-color: rgba(244, 200, 142, 0.65); }',
      '.lg-btn:focus-visible, .lg-nav:focus-visible, .lg-thumb-btn:focus-visible { outline: 2px solid #f4c88e; outline-offset: 2px; }',
      '.lg-lightbox.is-slideshow .lg-slideshow-toggle { background: rgba(218, 0, 0, 0.28); border-color: #f4c88e; color: #fff5df; }',
      '.lg-close { width: 38px; height: 38px; padding: 0; justify-content: center; font-size: 1.1rem; }',
      '.lg-stage { position: relative; z-index: 2; flex: 1 1 auto; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 8px 64px; touch-action: pan-y; user-select: none; }',
      '.lg-frame { position: relative; max-width: 100%; max-height: 100%; display: flex; align-items: center; justify-content: center; }',
      '.lg-full-img { display: block; max-width: min(92vw, 1240px); max-height: calc(100vh - 178px); width: auto; height: auto; object-fit: contain; border-radius: 10px; box-shadow: 0 24px 70px rgba(0, 0, 0, 0.68), 0 0 0 1px rgba(255, 244, 232, 0.12); opacity: 0; transform: scale(0.985); transition: opacity 0.28s ease, transform 0.32s ease; }',
      '.lg-full-img.is-ready { opacity: 1; transform: scale(1); }',
      '.lg-spinner { position: absolute; width: 34px; height: 34px; border-radius: 50%; border: 2px solid rgba(244, 200, 142, 0.22); border-top-color: #f4c88e; opacity: 0; pointer-events: none; animation: lg-spin 0.8s linear infinite; transition: opacity 0.2s ease; }',
      '.lg-spinner.is-visible { opacity: 1; }',
      '@keyframes lg-spin { to { transform: rotate(360deg); } }',
      '.lg-nav { position: absolute; top: 50%; transform: translateY(-50%); z-index: 4; width: 46px; height: 46px; border-radius: 50%; border: 1px solid rgba(244, 200, 142, 0.34); background: rgba(20, 15, 19, 0.66); color: #faf4ec; font-size: 1.35rem; line-height: 1; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; backdrop-filter: blur(10px); transition: background 0.2s ease, border-color 0.2s ease, transform 0.18s ease; }',
      '.lg-nav:hover { background: rgba(244, 200, 142, 0.22); border-color: #f4c88e; transform: translateY(-50%) scale(1.06); }',
      '.lg-prev { left: 16px; }',
      '.lg-next { right: 16px; }',
      '.lg-bottombar { position: relative; z-index: 3; padding: 8px 16px 14px; background: linear-gradient(0deg, rgba(12, 8, 11, 0.84), rgba(12, 8, 11, 0)); display: flex; flex-direction: column; gap: 10px; }',
      '.lg-progress-track { width: 100%; max-width: 520px; height: 3px; margin: 0 auto; border-radius: 999px; background: rgba(255, 244, 232, 0.16); overflow: hidden; opacity: 0; transition: opacity 0.25s ease; }',
      '.lg-lightbox.is-slideshow .lg-progress-track { opacity: 1; }',
      '.lg-progress-bar { width: 0%; height: 100%; background: linear-gradient(90deg, #da0000, #f4c88e); border-radius: 999px; }',
      '.lg-progress-bar.is-running { animation: lg-progress ' + SLIDESHOW_MS + 'ms linear forwards; }',
      '@keyframes lg-progress { from { width: 0%; } to { width: 100%; } }',
      '.lg-thumbstrip { display: flex; align-items: center; gap: 6px; overflow-x: auto; padding: 2px 4px; scrollbar-width: thin; scrollbar-color: rgba(244, 200, 142, 0.35) transparent; }',
      '.lg-thumb-btn { flex: 0 0 auto; width: 46px; height: 46px; padding: 0; border-radius: 6px; overflow: hidden; border: 2px solid transparent; background: rgba(255, 255, 255, 0.06); cursor: pointer; opacity: 0.56; transition: opacity 0.2s ease, border-color 0.2s ease, transform 0.2s ease; }',
      '.lg-thumb-btn:hover { opacity: 0.9; }',
      '.lg-thumb-btn.is-active { opacity: 1; border-color: #f4c88e; transform: translateY(-2px); }',
      '.lg-thumb-btn img { display: block; width: 100%; height: 100%; object-fit: cover; }',
      'body.lg-lightbox-open { overflow: hidden; }',
      '@media (max-width: 1180px) {',
      '  .lg-chapter-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }',
      '}',
      '@media (max-width: 760px) {',
      '  .lg-timeline { padding-left: 18px; gap: 28px; }',
      '  .lg-timeline::before { left: 5px; }',
      '  .lg-chapter-dot { left: -17px; width: 9px; height: 9px; }',
      '  .lg-chapter-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }',
      '  .lg-stage { padding: 8px 12px; }',
      '  .lg-nav { width: 38px; height: 38px; font-size: 1.15rem; }',
      '  .lg-prev { left: 8px; }',
      '  .lg-next { right: 8px; }',
      '  .lg-topbar { padding: 10px 12px; }',
      '  .lg-full-img { max-width: 96vw; max-height: calc(100vh - 172px); }',
      '  .lg-thumb-btn { width: 40px; height: 40px; }',
      '}',
      '@media (prefers-reduced-motion: reduce) {',
      '  .lg-img, .lg-full-img, .lg-lightbox, .lg-backdrop-img { transition: none !important; }',
      '}'
    ].join('\n');
    var head = document.head || document.documentElement;
    head.insertBefore(style, head.firstChild);
  }

  function getCounts() {
    var total = state.photos.length;
    var portrait = 0;
    var landscape = 0;
    for (var i = 0; i < total; i++) {
      if (state.photos[i].orientation === 'portrait') portrait++;
      else if (state.photos[i].orientation === 'landscape') landscape++;
    }
    return { all: total, portrait: portrait, landscape: landscape };
  }

  function updateFilterBadges() {
    var counts = getCounts();
    var scopes = [els.filters, document];
    var seen = [];
    for (var s = 0; s < scopes.length; s++) {
      if (!scopes[s]) continue;
      var badges = scopes[s].querySelectorAll('[data-filter-count]');
      for (var i = 0; i < badges.length; i++) {
        var el = badges[i];
        if (seen.indexOf(el) !== -1) continue;
        seen.push(el);
        var key = el.getAttribute('data-filter-count');
        if (Object.prototype.hasOwnProperty.call(counts, key)) {
          el.textContent = String(counts[key]);
        }
      }
    }
  }

  function updateCountLabel(shownCount) {
    if (!els.count) return;
    var total = state.photos.length;
    els.count.dataset.shown = String(shownCount);
    els.count.dataset.total = String(total);
    if (state.filter === 'all') {
      els.count.textContent = total + ' khoảnh khắc theo dòng thời gian';
    } else if (state.filter === 'portrait') {
      els.count.textContent = shownCount + ' / ' + total + ' ảnh dọc';
    } else if (state.filter === 'landscape') {
      els.count.textContent = shownCount + ' / ' + total + ' ảnh ngang';
    } else {
      els.count.textContent = shownCount + ' / ' + total + ' khoảnh khắc';
    }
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

      var metaEl = document.createElement('span');
      metaEl.className = 'lg-chapter-meta';
      metaEl.textContent = group.items.length + ' khoảnh khắc';

      info.appendChild(titleEl);
      info.appendChild(metaEl);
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
        var meta = chapter.querySelector('.lg-chapter-meta');
        if (meta) {
          meta.textContent = chapterShown + ' khoảnh khắc';
        }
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

    updateCountLabel(shown);
    return shown;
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
    root.setAttribute('aria-label', 'Trình xem ảnh kỷ niệm 19/12');

    root.innerHTML = [
      '<div class="lg-backdrop" data-lg-close="1"><div class="lg-backdrop-img"></div></div>',
      '<header class="lg-topbar">',
      '  <div class="lg-meta">',
      '    <span class="lg-chapter-label"></span>',
      '    <span class="lg-meta-date"></span>',
      '    <span class="lg-counter"></span>',
      '  </div>',
      '  <div class="lg-actions">',
      '    <button type="button" class="lg-btn lg-slideshow-toggle" aria-pressed="false" aria-label="Bật hoặc dừng trình chiếu kỷ niệm">',
      '      <span class="lg-ss-icon" aria-hidden="true">&#9654;</span>',
      '      <span class="lg-ss-label">Trình chiếu</span>',
      '    </button>',
      '    <button type="button" class="lg-btn lg-close" aria-label="Đóng trình xem ảnh" data-lg-close="1">&#10005;</button>',
      '  </div>',
      '</header>',
      '<div class="lg-stage" data-lg-close="1">',
      '  <button type="button" class="lg-nav lg-prev" aria-label="Ảnh trước">&#8249;</button>',
      '  <div class="lg-frame">',
      '    <div class="lg-spinner" aria-hidden="true"></div>',
      '    <img class="lg-full-img" alt="" decoding="async">',
      '  </div>',
      '  <button type="button" class="lg-nav lg-next" aria-label="Ảnh tiếp theo">&#8250;</button>',
      '</div>',
      '<footer class="lg-bottombar">',
      '  <div class="lg-progress-track" aria-hidden="true"><div class="lg-progress-bar"></div></div>',
      '  <div class="lg-thumbstrip" role="tablist" aria-label="Chọn nhanh ảnh kỷ niệm"></div>',
      '</footer>'
    ].join('');

    els.lightbox = root;
    els.lbBackdropImg = root.querySelector('.lg-backdrop-img');
    els.lbChapter = root.querySelector('.lg-chapter-label');
    els.lbDate = root.querySelector('.lg-meta-date');
    els.lbCounter = root.querySelector('.lg-counter');
    els.lbSlideshowBtn = root.querySelector('.lg-slideshow-toggle');
    els.lbCloseBtn = root.querySelector('.lg-close');
    els.lbStage = root.querySelector('.lg-stage');
    els.lbPrevBtn = root.querySelector('.lg-prev');
    els.lbNextBtn = root.querySelector('.lg-next');
    els.lbImg = root.querySelector('.lg-full-img');
    els.lbSpinner = root.querySelector('.lg-spinner');
    els.lbProgressBar = root.querySelector('.lg-progress-bar');
    els.lbThumbstrip = root.querySelector('.lg-thumbstrip');

    root.addEventListener('click', function (e) {
      if (e.target === els.lbStage || e.target.closest('[data-lg-close="1"]') === e.target) {
        closeLightbox();
      }
    });

    els.lbCloseBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      closeLightbox();
    });

    els.lbPrevBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      prevPhoto();
    });

    els.lbNextBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      nextPhoto();
    });

    els.lbSlideshowBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleSlideshow();
    });

    els.lbThumbstrip.addEventListener('click', function (e) {
      var thumbBtn = e.target.closest('.lg-thumb-btn');
      if (!thumbBtn) return;
      var pos = parseInt(thumbBtn.dataset.navPos, 10);
      if (!isNaN(pos)) {
        goToNavPos(pos);
      }
    });

    els.lbStage.addEventListener('touchstart', function (e) {
      if (!e.touches || e.touches.length !== 1) return;
      touchState.active = true;
      touchState.startX = e.touches[0].clientX;
      touchState.startY = e.touches[0].clientY;
      touchState.dx = 0;
      touchState.dy = 0;
    }, { passive: true });

    els.lbStage.addEventListener('touchmove', function (e) {
      if (!touchState.active || !e.touches || e.touches.length !== 1) return;
      touchState.dx = e.touches[0].clientX - touchState.startX;
      touchState.dy = e.touches[0].clientY - touchState.startY;
    }, { passive: true });

    els.lbStage.addEventListener('touchend', function () {
      if (!touchState.active) return;
      touchState.active = false;
      if (Math.abs(touchState.dx) > 42 && Math.abs(touchState.dx) > Math.abs(touchState.dy) * 1.2) {
        if (touchState.dx < 0) nextPhoto();
        else prevPhoto();
      }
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

  function renderLightboxSlide() {
    if (!els.lightbox || !state.navIndices.length) return;
    var photoIndex = state.navIndices[state.navPos];
    var photo = state.photos[photoIndex];
    if (!photo) return;

    state.activeIndex = photoIndex;
    var dateText = photo.dateLabel || 'Kỷ niệm 2026';

    if (els.lbChapter) {
      els.lbChapter.textContent = photo.chapterTitle || 'Kỷ niệm 19/12';
    }
    if (els.lbDate) {
      els.lbDate.textContent = dateText;
    }
    if (els.lbCounter) {
      els.lbCounter.textContent = (state.navPos + 1) + ' / ' + state.navIndices.length;
    }
    if (els.lbBackdropImg) {
      els.lbBackdropImg.style.backgroundImage = 'url("' + photo.thumb + '")';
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

    if (els.lbImg) {
      var targetSrc = photo.full;
      els.lbImg.classList.remove('is-ready');
      if (els.lbSpinner) els.lbSpinner.classList.add('is-visible');

      var loader = new Image();
      loader.onload = function () {
        if (state.activeIndex !== photoIndex) return;
        els.lbImg.src = targetSrc;
        els.lbImg.alt = 'Kỷ niệm 19/12 — ' + dateText;
        els.lbImg.width = photo.width || 1200;
        els.lbImg.height = photo.height || 1600;
        if (els.lbSpinner) els.lbSpinner.classList.remove('is-visible');
        requestAnimationFrame(function () {
          if (state.activeIndex === photoIndex) {
            els.lbImg.classList.add('is-ready');
          }
        });
      };
      loader.onerror = function () {
        if (state.activeIndex !== photoIndex) return;
        els.lbImg.src = photo.thumb;
        els.lbImg.alt = 'Kỷ niệm 19/12 — ' + dateText;
        if (els.lbSpinner) els.lbSpinner.classList.remove('is-visible');
        els.lbImg.classList.add('is-ready');
      };
      loader.src = targetSrc;
    }

    var nextPos = (state.navPos + 1) % state.navIndices.length;
    var prevPos = (state.navPos - 1 + state.navIndices.length) % state.navIndices.length;
    preloadFull(state.navIndices[nextPos]);
    preloadFull(state.navIndices[prevPos]);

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
    state.slideshowTimer = setTimeout(function () {
      if (!state.isSlideshow || !state.lightboxOpen) return;
      nextPhoto();
    }, SLIDESHOW_MS);
  }

  function updateSlideshowUi() {
    if (!els.lightbox) return;
    els.lightbox.classList.toggle('is-slideshow', state.isSlideshow);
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

  function startSlideshow(startIndex) {
    if (!state.photos.length) return;
    var idx = typeof startIndex === 'number' && !isNaN(startIndex) ? startIndex : 0;
    state.isSlideshow = true;
    if (!state.lightboxOpen) {
      openLightbox(idx, { useAll: true });
    } else if (typeof startIndex === 'number' && !isNaN(startIndex)) {
      openLightbox(idx, { useAll: true });
    }
    updateSlideshowUi();
    scheduleSlideshowTick();
  }

  function stopSlideshow() {
    state.isSlideshow = false;
    if (state.slideshowTimer) {
      clearTimeout(state.slideshowTimer);
      state.slideshowTimer = null;
    }
    updateSlideshowUi();
  }

  function toggleSlideshow() {
    if (state.isSlideshow) {
      stopSlideshow();
    } else {
      state.isSlideshow = true;
      updateSlideshowUi();
      scheduleSlideshowTick();
    }
  }

  function onKeyDown(e) {
    if (!state.lightboxOpen) return;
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
    updateFilterBadges();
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
      isSlideshow: state.isSlideshow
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
    renderHeroCollage: renderHeroCollage,
    renderFilmstrip: renderFilmstrip,
    getState: getState
  };

  global.LetterGallery = api;
})(window);
