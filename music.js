/**
 * LetterMusic — Background Music Controller for "Gửi Cá Dàng của ck — 19/12"
 *
 * Track: Dangrangto - "để dành cho em" (Visualizer)
 * YouTube ID: QxXYWMIQAcQ
 * Highlight start: 1:40 (100 seconds)
 *
 * Autoplay + First-Interaction Unlock:
 *   - Automatically attempts playback from 1:40 (100s) with smooth 1.8s fade-in
 *     as soon as the page initializes.
 *   - If the browser blocks unmuted autoplay (Safari / iOS 15 Pro Max / strict Chrome),
 *     gracefully sets `autoplayBlocked: true` and `waitingForGesture: true` (no ugly error)
 *     and attaches capture-phase unlock listeners on `window` for
 *     ['pointerdown', 'touchstart', 'click', 'keydown', 'wheel'] so the very first user
 *     interaction anywhere on the page starts playback from 1:40 immediately.
 *   - Respects explicit `pause()`: once paused by the user, later clicks/scrolls never
 *     re-trigger autoplay.
 *
 * 3-Tier Seamless Playback Engine:
 *   1. PRIMARY   — Local project audio (.m4a) via HTML5 <audio> (instant seek to 1:40,
 *                  smooth 1.8s fade-in, clean loop back to 1:40, zero embed blocks)
 *   2. SECONDARY — YouTube IFrame Player API (videoId: QxXYWMIQAcQ, start: 100,
 *                  safe http(s)-only origin, offscreen #yt-player-host)
 *   3. TERTIARY  — Warm Web Audio API music-box lullaby fallback (usingFallback: true)
 *                  paired with optional "Mở trên YouTube (1:40)" link
 *
 * Exposes `window.LetterMusic` with:
 *   init(), play(), pause(), toggle(), replayFromHighlight(),
 *   setVolume(0..100), mute(), unmute(), toggleMute(), seekTo(seconds),
 *   getState(), onStateChange(cb)
 */
(function (global) {
  'use strict';

  var VIDEO_ID = 'QxXYWMIQAcQ';
  var START_SECONDS = 100; // 1:40
  var DEFAULT_TRACK_DURATION = 293; // 4:53 (Dangrangto - để dành cho em)
  var TRACK_TITLE = 'để dành cho em';
  var ARTIST = 'Dangrangto';
  var YOUTUBE_URL = 'https://www.youtube.com/watch?v=' + VIDEO_ID + '&t=' + START_SECONDS + 's';

  // Local project audio candidates (URL-encoded UTF-8 NFC first for GitHub Pages / HTTP,
  // raw UTF-8 NFC second as compatibility fallback)
  var LOCAL_AUDIO_SOURCES = [
    './YTDown.com_YouTube_Media_QxXYWMIQAcQ_Dangrangto-%C4%91%E1%BB%83-d%C3%A0nh-cho-em-Visualizer_010_256k.m4a',
    './YTDown.com_YouTube_Media_QxXYWMIQAcQ_Dangrangto-\u0111\u1ec3-d\u00e0nh-cho-em-Visualizer_010_256k.m4a'
  ];

  var DEFAULT_VOLUME = 80;
  var FADE_IN_MS = 1800;
  var RESUME_FADE_MS = 450;
  var LOOP_FADE_MS = 1000;
  var PROGRESS_TICK_MS = 500;
  var AUDIO_PLAY_WATCHDOG_MS = 6500;
  var YT_INIT_TIMEOUT_MS = 10000;
  var YT_PLAY_WATCHDOG_MS = 6500;
  var AUTOPLAY_CHECK_MS = 2200;
  var UNLOCK_TOGGLE_GUARD_MS = 450;

  var GESTURE_EVENTS = ['pointerdown', 'touchstart', 'click', 'keydown', 'wheel'];

  var YT_ERROR_LABELS = {
    2: 'youtube-invalid-param (2)',
    5: 'youtube-html5-error (5)',
    100: 'youtube-video-not-found (100)',
    101: 'youtube-embed-restricted (101)',
    150: 'youtube-embed-restricted (150)',
    153: 'youtube-player-config-error (153)'
  };

  // Playback engine tier: 'audio' | 'youtube' | 'musicbox'
  var activeSource = 'audio';

  // Public state fields
  var state = 'idle'; // 'idle' | 'loading' | 'ready' | 'playing' | 'paused' | 'error'
  var currentTime = START_SECONDS;
  var duration = DEFAULT_TRACK_DURATION;
  var targetVolume = DEFAULT_VOLUME;
  var isMuted = false;
  var usingFallback = false;
  var autoplayBlocked = false;
  var waitingForGesture = false;
  var errorReason = null;

  // Internal lifecycle & autoplay unlock flags
  var initialized = false;
  var wantPlaying = false;
  var pendingPlay = false;
  var hasStartedHighlight = false;
  var needsSeekToHighlight = false;
  var highlightSeekRetries = 0;
  var pendingFadeMs = 0;
  var lastTimeEmitAt = 0;
  var userExplicitlyPaused = false;
  var gestureListenersArmed = false;
  var wheelUnlockDisallowed = false;
  var lastGestureTriggerEvent = null;
  var lastAutoUnlockAt = 0;

  // Tier 1: HTML5 <audio>
  var audioEl = null;
  var audioSourceIndex = 0;
  var audioFailed = false;

  // Tier 2: YouTube IFrame API
  var ytPlayer = null;
  var ytReady = false;
  var ytApiRequested = false;

  // Tier 3: Web Audio Music-Box
  var fallbackEngine = null;
  var FALLBACK_LOOP_SECONDS = 32; // 8 bars at 60 BPM

  // Timers
  var fadeIntervalId = null;
  var progressIntervalId = null;
  var audioWatchdogId = null;
  var initTimeoutId = null;
  var playWatchdogId = null;
  var autoplayCheckId = null;

  // Event subscribers
  var listeners = [];

  /* --------------------------------------------------------------------------
   * Helpers
   * -------------------------------------------------------------------------- */

  function clamp(value, min, max) {
    var n = Number(value);
    if (isNaN(n)) return min;
    return Math.min(max, Math.max(min, n));
  }

  function isHttpOrigin() {
    try {
      var proto = global.location && global.location.protocol;
      var origin = global.location && global.location.origin;
      return (proto === 'http:' || proto === 'https:') && Boolean(origin) && origin !== 'null';
    } catch (e) {
      return false;
    }
  }

  function getSnapshot() {
    return {
      state: state,
      currentTime: Number(currentTime) || 0,
      duration: Number(duration) || 0,
      startSeconds: START_SECONDS,
      volume: targetVolume,
      isMuted: isMuted,
      usingFallback: usingFallback,
      autoplayBlocked: autoplayBlocked,
      waitingForGesture: waitingForGesture,
      source: activeSource,
      trackTitle: TRACK_TITLE,
      artist: ARTIST,
      youtubeUrl: YOUTUBE_URL,
      errorReason: errorReason
    };
  }

  function emitState() {
    var snapshot = getSnapshot();
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](snapshot);
      } catch (err) {
        if (global.console && typeof global.console.error === 'function') {
          global.console.error('[LetterMusic] Listener error:', err);
        }
      }
    }
  }

  function clearFade() {
    if (fadeIntervalId !== null) {
      clearInterval(fadeIntervalId);
      fadeIntervalId = null;
    }
  }

  function clearProgressTicker() {
    if (progressIntervalId !== null) {
      clearInterval(progressIntervalId);
      progressIntervalId = null;
    }
  }

  function clearAudioWatchdog() {
    if (audioWatchdogId !== null) {
      clearTimeout(audioWatchdogId);
      audioWatchdogId = null;
    }
  }

  function clearInitTimeout() {
    if (initTimeoutId !== null) {
      clearTimeout(initTimeoutId);
      initTimeoutId = null;
    }
  }

  function clearPlayWatchdog() {
    if (playWatchdogId !== null) {
      clearTimeout(playWatchdogId);
      playWatchdogId = null;
    }
  }

  function clearAutoplayCheck() {
    if (autoplayCheckId !== null) {
      clearTimeout(autoplayCheckId);
      autoplayCheckId = null;
    }
  }

  function safeYtCurrentTime() {
    if (!ytPlayer || typeof ytPlayer.getCurrentTime !== 'function') return currentTime;
    try {
      var t = ytPlayer.getCurrentTime();
      return typeof t === 'number' && !isNaN(t) && isFinite(t) ? t : currentTime;
    } catch (e) {
      return currentTime;
    }
  }

  function safeYtDuration() {
    if (!ytPlayer || typeof ytPlayer.getDuration !== 'function') return duration;
    try {
      var d = ytPlayer.getDuration();
      return typeof d === 'number' && !isNaN(d) && isFinite(d) && d > 0 ? d : duration;
    } catch (e) {
      return duration;
    }
  }

  function safeYtPlayerState() {
    if (!ytPlayer || typeof ytPlayer.getPlayerState !== 'function') return -1;
    try {
      return ytPlayer.getPlayerState();
    } catch (e) {
      return -1;
    }
  }

  /* --------------------------------------------------------------------------
   * First-Interaction Autoplay Unlock (Safari / iOS 15 Pro Max / Chrome)
   * -------------------------------------------------------------------------- */

  function handleGestureUnlock(event) {
    if (userExplicitlyPaused || !waitingForGesture || state === 'playing') {
      disarmGestureUnlock();
      return;
    }

    var evType = event && event.type ? event.type : 'unknown';
    if (evType === 'wheel' && wheelUnlockDisallowed) {
      return;
    }

    // Disarm immediately (will re-arm automatically if browser still rejects e.g. on wheel)
    disarmGestureUnlock();
    lastGestureTriggerEvent = evType;
    lastAutoUnlockAt = Date.now();

    triggerPlayback({ isGestureUnlock: true });
  }

  function armGestureUnlock() {
    if (userExplicitlyPaused || gestureListenersArmed) return;
    if (typeof global.addEventListener !== 'function') return;

    gestureListenersArmed = true;
    for (var i = 0; i < GESTURE_EVENTS.length; i++) {
      var ev = GESTURE_EVENTS[i];
      if (ev === 'wheel' && wheelUnlockDisallowed) continue;
      try {
        global.addEventListener(ev, handleGestureUnlock, { capture: true, passive: true });
      } catch (e) {
        try {
          global.addEventListener(ev, handleGestureUnlock, true);
        } catch (err) {}
      }
    }
  }

  function disarmGestureUnlock() {
    if (!gestureListenersArmed) return;
    gestureListenersArmed = false;
    if (typeof global.removeEventListener !== 'function') return;

    for (var i = 0; i < GESTURE_EVENTS.length; i++) {
      var ev = GESTURE_EVENTS[i];
      try {
        global.removeEventListener(ev, handleGestureUnlock, { capture: true });
      } catch (e) {
        try {
          global.removeEventListener(ev, handleGestureUnlock, true);
        } catch (err) {}
      }
    }
  }

  function handleAutoplayBlocked() {
    clearFade();
    clearAudioWatchdog();
    clearAutoplayCheck();

    // If a wheel scroll wasn't accepted as user activation by the browser, stop retrying on wheel
    // while keeping pointerdown/touchstart/click/keydown armed.
    if (lastGestureTriggerEvent === 'wheel') {
      wheelUnlockDisallowed = true;
    }
    lastGestureTriggerEvent = null;

    wantPlaying = false;
    pendingPlay = false;
    pendingFadeMs = 0;

    if (userExplicitlyPaused) {
      autoplayBlocked = false;
      waitingForGesture = false;
      state = 'paused';
      emitState();
      return;
    }

    autoplayBlocked = true;
    waitingForGesture = true;
    // Keep errorReason clean so UI shows a gentle prompt rather than an error banner
    if (errorReason === 'autoplay-blocked') {
      errorReason = null;
    }
    state = 'paused';
    armGestureUnlock();
    emitState();
  }

  function markPlaybackUnlocked() {
    disarmGestureUnlock();
    autoplayBlocked = false;
    waitingForGesture = false;
    lastGestureTriggerEvent = null;
    if (errorReason === 'autoplay-blocked') {
      errorReason = null;
    }
  }

  /* --------------------------------------------------------------------------
   * Smooth Volume Fades (HTML5 Audio & YouTube)
   * -------------------------------------------------------------------------- */

  function fadeHtmlAudioVolume(fromVol, toVol, durationMs) {
    clearFade();
    if (!audioEl || activeSource !== 'audio') return;

    if (isMuted) {
      try {
        audioEl.muted = true;
      } catch (e) {}
      return;
    }

    var startVol = clamp(fromVol, 0, 100);
    var endVol = clamp(toVol, 0, 100);

    try {
      audioEl.muted = false;
    } catch (e) {}

    if (!durationMs || durationMs <= 50 || startVol === endVol) {
      try {
        audioEl.volume = endVol / 100;
      } catch (e) {}
      return;
    }

    var startTs = Date.now();
    try {
      audioEl.volume = startVol / 100;
    } catch (e) {}

    fadeIntervalId = setInterval(function () {
      if (!audioEl || activeSource !== 'audio' || isMuted || audioEl.paused) {
        clearFade();
        return;
      }
      var elapsed = Date.now() - startTs;
      var progress = Math.min(1, elapsed / durationMs);
      // Gentle quadratic ease-out swell
      var eased = 1 - Math.pow(1 - progress, 2);
      var currentVol = startVol + (endVol - startVol) * eased;

      try {
        audioEl.volume = clamp(currentVol / 100, 0, 1);
      } catch (e) {
        clearFade();
        return;
      }

      if (progress >= 1) {
        clearFade();
      }
    }, 50);
  }

  function fadeYouTubeVolume(fromVol, toVol, durationMs) {
    clearFade();
    if (!ytPlayer || !ytReady || activeSource !== 'youtube') return;

    var endVol = isMuted ? 0 : clamp(Math.round(toVol), 0, 100);
    var startVol = isMuted ? 0 : clamp(Math.round(fromVol), 0, 100);

    if (isMuted) {
      try {
        ytPlayer.mute();
      } catch (e) {}
      return;
    }

    try {
      ytPlayer.unMute();
    } catch (e) {}

    if (!durationMs || durationMs <= 50 || startVol === endVol) {
      try {
        ytPlayer.setVolume(endVol);
      } catch (e) {}
      return;
    }

    var startTs = Date.now();
    try {
      ytPlayer.setVolume(startVol);
    } catch (e) {}

    fadeIntervalId = setInterval(function () {
      if (!ytPlayer || !ytReady || activeSource !== 'youtube' || isMuted) {
        clearFade();
        return;
      }
      var elapsed = Date.now() - startTs;
      var progress = Math.min(1, elapsed / durationMs);
      var eased = 1 - Math.pow(1 - progress, 2);
      var currentVol = Math.round(startVol + (endVol - startVol) * eased);

      try {
        ytPlayer.setVolume(currentVol);
      } catch (e) {
        clearFade();
        return;
      }

      if (progress >= 1) {
        clearFade();
      }
    }, 50);
  }

  /* --------------------------------------------------------------------------
   * Progress Ticker (used by YouTube & Web Audio fallback)
   * -------------------------------------------------------------------------- */

  function startProgressTicker() {
    clearProgressTicker();
    progressIntervalId = setInterval(function () {
      if (state !== 'playing') {
        clearProgressTicker();
        return;
      }

      if (activeSource === 'musicbox' && fallbackEngine) {
        var fbTime = fallbackEngine.getCurrentTime();
        if (Math.abs(fbTime - currentTime) >= 0.25) {
          currentTime = fbTime;
          emitState();
        }
        return;
      }

      if (activeSource === 'youtube' && ytReady && ytPlayer) {
        var t = safeYtCurrentTime();
        var d = safeYtDuration();
        var changed = false;

        if (d > 0 && Math.abs(d - duration) >= 0.5) {
          duration = d;
          changed = true;
        }
        if (Math.abs(t - currentTime) >= 0.25) {
          currentTime = t;
          changed = true;
        }
        if (changed) {
          emitState();
        }
      }
    }, PROGRESS_TICK_MS);
  }

  /* --------------------------------------------------------------------------
   * TIER 1 (PRIMARY): Local Project HTML5 <audio> (.m4a)
   * -------------------------------------------------------------------------- */

  function teardownLocalAudio() {
    clearAudioWatchdog();
    clearFade();
    if (!audioEl) return;
    try {
      audioEl.pause();
      audioEl.removeAttribute('src');
      audioEl.load();
    } catch (e) {}
    audioEl = null;
  }

  function failLocalAudio(reason) {
    if (audioFailed) return;

    // Try next local URL candidate (e.g., unencoded path) before cascading
    if (audioEl && audioSourceIndex + 1 < LOCAL_AUDIO_SOURCES.length) {
      audioSourceIndex += 1;
      try {
        audioEl.src = LOCAL_AUDIO_SOURCES[audioSourceIndex];
        audioEl.load();
        if (wantPlaying) {
          startLocalAudioPlayback(true, pendingFadeMs || FADE_IN_MS);
        }
        return;
      } catch (e) {}
    }

    audioFailed = true;
    teardownLocalAudio();
    activateYouTubeTier(reason || 'local-audio-unavailable');
  }

  function finishLocalAudioPlayingState() {
    if (!audioEl || activeSource !== 'audio') return;

    clearAudioWatchdog();
    hasStartedHighlight = true;
    needsSeekToHighlight = false;
    highlightSeekRetries = 0;
    markPlaybackUnlocked();

    if (isFinite(audioEl.duration) && audioEl.duration > 0) {
      duration = audioEl.duration;
    }
    currentTime = audioEl.currentTime;
    state = 'playing';

    if (pendingFadeMs > 0) {
      var fadeMs = pendingFadeMs;
      pendingFadeMs = 0;
      fadeHtmlAudioVolume(0, targetVolume, fadeMs);
    } else if (!isMuted && fadeIntervalId === null) {
      try {
        audioEl.volume = targetVolume / 100;
      } catch (e) {}
    }

    emitState();
  }

  function initLocalAudio() {
    if (audioFailed || audioEl) return;
    if (typeof global.Audio !== 'function' && (!global.document || !global.document.createElement)) {
      failLocalAudio('html5-audio-unsupported');
      return;
    }

    try {
      audioEl = global.document ? global.document.createElement('audio') : new global.Audio();
    } catch (e) {
      failLocalAudio('html5-audio-create-failed');
      return;
    }

    audioEl.preload = 'metadata';
    audioEl.playsInline = true;
    if (typeof audioEl.setAttribute === 'function') {
      audioEl.setAttribute('playsinline', '');
      audioEl.setAttribute('webkit-playsinline', '');
    }
    audioEl.muted = isMuted;
    try {
      audioEl.volume = targetVolume / 100;
    } catch (e) {}

    audioEl.addEventListener('loadedmetadata', function () {
      if (activeSource !== 'audio' || !audioEl) return;

      if (isFinite(audioEl.duration) && audioEl.duration > 0) {
        duration = audioEl.duration;
      }

      var seekTarget = Math.min(START_SECONDS, Math.max(0, duration - 1));
      if (needsSeekToHighlight || (!wantPlaying && !hasStartedHighlight)) {
        try {
          audioEl.currentTime = seekTarget;
          currentTime = seekTarget;
          needsSeekToHighlight = false;
        } catch (e) {}
      }

      if (!wantPlaying && state !== 'playing' && !waitingForGesture) {
        state = 'ready';
      }
      emitState();
    });

    audioEl.addEventListener('playing', function () {
      if (activeSource !== 'audio' || !audioEl) return;

      // Enforce 1:40 highlight start silently before fading in
      if (
        (needsSeekToHighlight || (!hasStartedHighlight && audioEl.currentTime < START_SECONDS - 2)) &&
        highlightSeekRetries < 3
      ) {
        highlightSeekRetries += 1;
        needsSeekToHighlight = false;
        try {
          if (!isMuted) audioEl.volume = 0;
          audioEl.currentTime = START_SECONDS;
          currentTime = START_SECONDS;
        } catch (e) {}
        return;
      }

      finishLocalAudioPlayingState();
    });

    audioEl.addEventListener('seeked', function () {
      if (activeSource !== 'audio' || !audioEl) return;
      currentTime = audioEl.currentTime;

      if (
        wantPlaying &&
        !audioEl.paused &&
        !needsSeekToHighlight &&
        audioEl.currentTime >= START_SECONDS - 2 &&
        (state !== 'playing' || pendingFadeMs > 0)
      ) {
        finishLocalAudioPlayingState();
        return;
      }

      emitState();
    });

    audioEl.addEventListener('waiting', function () {
      if (activeSource !== 'audio' || !audioEl) return;
      if (wantPlaying && state === 'playing') {
        state = 'loading';
        emitState();
      }
    });

    audioEl.addEventListener('timeupdate', function () {
      if (activeSource !== 'audio' || !audioEl) return;

      // Safety net if seek completed and fade is still pending
      if (
        wantPlaying &&
        !audioEl.paused &&
        pendingFadeMs > 0 &&
        audioEl.currentTime >= START_SECONDS - 2
      ) {
        finishLocalAudioPlayingState();
        return;
      }

      if (state !== 'playing') return;

      var now = Date.now();
      var t = audioEl.currentTime;
      if (now - lastTimeEmitAt >= 350 || Math.floor(t) !== Math.floor(currentTime)) {
        lastTimeEmitAt = now;
        currentTime = t;
        emitState();
      }
    });

    audioEl.addEventListener('pause', function () {
      if (activeSource !== 'audio' || !audioEl) return;
      if (audioEl.ended) return; // handled by 'ended' for seamless loop

      clearFade();
      clearAudioWatchdog();
      currentTime = audioEl.currentTime;
      if (wantPlaying && !hasStartedHighlight) {
        return;
      }
      wantPlaying = false;
      state = 'paused';
      emitState();
    });

    audioEl.addEventListener('ended', function () {
      if (activeSource !== 'audio' || !audioEl) return;
      clearFade();

      if (wantPlaying) {
        // Loop cleanly back to 1:40 (100s) with gentle fade-in
        hasStartedHighlight = false;
        needsSeekToHighlight = false;
        highlightSeekRetries = 0;
        pendingFadeMs = LOOP_FADE_MS;
        currentTime = START_SECONDS;

        try {
          if (!isMuted) {
            audioEl.muted = false;
            audioEl.volume = 0;
          }
          audioEl.currentTime = START_SECONDS;
          var loopPromise = audioEl.play();
          if (loopPromise && typeof loopPromise.catch === 'function') {
            loopPromise.catch(function (err) {
              if (err && err.name === 'NotAllowedError') {
                handleAutoplayBlocked();
              }
            });
          }
        } catch (e) {}
        emitState();
      } else {
        currentTime = START_SECONDS;
        state = 'paused';
        emitState();
      }
    });

    audioEl.addEventListener('error', function () {
      if (activeSource !== 'audio') return;
      failLocalAudio('local-audio-load-error');
    });

    activeSource = 'audio';
    usingFallback = false;
    state = 'ready';
    currentTime = START_SECONDS;
    audioSourceIndex = 0;
    audioEl.src = LOCAL_AUDIO_SOURCES[audioSourceIndex];
    emitState();
  }

  function startLocalAudioPlayback(fromHighlight, fadeMs) {
    if (!audioEl || activeSource !== 'audio') return;

    clearFade();
    clearAudioWatchdog();
    wantPlaying = true;
    autoplayBlocked = false;
    waitingForGesture = false;
    if (errorReason === 'autoplay-blocked') {
      errorReason = null;
    }

    pendingFadeMs = fadeMs;

    try {
      audioEl.muted = isMuted;
      if (!isMuted) {
        audioEl.volume = fadeMs > 0 ? 0 : targetVolume / 100;
      }

      if (fromHighlight) {
        hasStartedHighlight = false;
        highlightSeekRetries = 0;
        currentTime = START_SECONDS;

        if (audioEl.readyState >= 1) {
          audioEl.currentTime = START_SECONDS;
          needsSeekToHighlight = false;
        } else {
          needsSeekToHighlight = true;
        }
      }
    } catch (e) {
      needsSeekToHighlight = fromHighlight;
    }

    state = 'loading';
    emitState();

    // Watchdog in case the .m4a hangs without firing playing/error
    audioWatchdogId = setTimeout(function () {
      if (activeSource === 'audio' && wantPlaying && state !== 'playing') {
        failLocalAudio('local-audio-timeout');
      }
    }, AUDIO_PLAY_WATCHDOG_MS);

    try {
      var playPromise = audioEl.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.catch(function (err) {
          if (activeSource !== 'audio' || !wantPlaying) return;
          clearAudioWatchdog();

          if (err && err.name === 'NotAllowedError') {
            handleAutoplayBlocked();
            return;
          }

          if (err && err.name === 'AbortError') {
            return;
          }

          failLocalAudio('local-audio-play-error');
        });
      }
    } catch (e) {
      if (e && e.name === 'NotAllowedError') {
        handleAutoplayBlocked();
        return;
      }
      failLocalAudio('local-audio-play-exception');
    }
  }

  /* --------------------------------------------------------------------------
   * TIER 2 (SECONDARY): YouTube IFrame Player API
   * -------------------------------------------------------------------------- */

  function ensurePlayerMount() {
    if (!global.document || !global.document.body) return null;

    var host = global.document.getElementById('yt-player-host');
    if (!host) {
      host = global.document.createElement('div');
      host.id = 'yt-player-host';
      host.setAttribute('aria-hidden', 'true');
      host.style.position = 'fixed';
      host.style.left = '-240px';
      host.style.top = '-240px';
      host.style.width = '200px';
      host.style.height = '200px';
      host.style.opacity = '0.01';
      host.style.pointerEvents = 'none';
      host.style.overflow = 'hidden';
      host.style.zIndex = '-1';
      global.document.body.appendChild(host);
    }

    var mount = global.document.getElementById('yt-player-mount');
    if (!mount) {
      mount = global.document.createElement('div');
      mount.id = 'yt-player-mount';
      host.appendChild(mount);
    }
    return mount;
  }

  function createYouTubePlayer() {
    if (activeSource !== 'youtube' || ytPlayer) return;
    if (!global.YT || typeof global.YT.Player !== 'function') return;

    var mount = ensurePlayerMount();
    if (!mount) return;

    var playerVars = {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      enablejsapi: 1,
      fs: 0,
      iv_load_policy: 3,
      modestbranding: 1,
      playsinline: 1,
      rel: 0,
      start: START_SECONDS
    };

    if (isHttpOrigin()) {
      playerVars.origin = global.location.origin;
    }

    try {
      ytPlayer = new global.YT.Player(mount, {
        width: '200',
        height: '200',
        videoId: VIDEO_ID,
        playerVars: playerVars,
        events: {
          onReady: handleYouTubeReady,
          onStateChange: handleYouTubeStateChange,
          onError: handleYouTubeError
        }
      });
    } catch (err) {
      activateFallback('youtube-init-exception');
    }
  }

  function loadYouTubeApiScript() {
    if (activeSource !== 'youtube') return;

    if (global.YT && typeof global.YT.Player === 'function') {
      createYouTubePlayer();
      return;
    }

    if (ytApiRequested) return;
    ytApiRequested = true;

    var previousReady = global.onYouTubeIframeAPIReady;
    global.onYouTubeIframeAPIReady = function () {
      if (typeof previousReady === 'function') {
        try {
          previousReady();
        } catch (e) {}
      }
      if (activeSource === 'youtube') {
        createYouTubePlayer();
      }
    };

    var existingScript = global.document.querySelector(
      'script[src^="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      var tag = global.document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = function () {
        activateFallback('youtube-api-load-failed');
      };
      var firstScript = global.document.getElementsByTagName('script')[0];
      if (firstScript && firstScript.parentNode) {
        firstScript.parentNode.insertBefore(tag, firstScript);
      } else if (global.document.head) {
        global.document.head.appendChild(tag);
      } else if (global.document.body) {
        global.document.body.appendChild(tag);
      }
    }

    clearInitTimeout();
    initTimeoutId = setTimeout(function () {
      if (!ytReady && activeSource === 'youtube') {
        activateFallback('youtube-init-timeout');
      }
    }, YT_INIT_TIMEOUT_MS);
  }

  function activateYouTubeTier(reason) {
    if (activeSource === 'youtube' || activeSource === 'musicbox') return;

    activeSource = 'youtube';
    usingFallback = false;
    errorReason = reason || null;
    ytReady = false;

    if (wantPlaying) {
      pendingPlay = true;
      pendingFadeMs = pendingFadeMs || FADE_IN_MS;
      state = 'loading';
      clearPlayWatchdog();
      playWatchdogId = setTimeout(function () {
        if (pendingPlay && !ytReady && activeSource === 'youtube') {
          activateFallback('youtube-load-watchdog-timeout');
        }
      }, YT_PLAY_WATCHDOG_MS);
    } else {
      state = 'loading';
    }

    emitState();
    ensurePlayerMount();
    loadYouTubeApiScript();
  }

  function handleYouTubeReady(event) {
    if (activeSource !== 'youtube') return;

    clearInitTimeout();
    clearPlayWatchdog();
    ytReady = true;

    try {
      var d = event.target.getDuration();
      if (typeof d === 'number' && !isNaN(d) && d > 0) {
        duration = d;
      }
      if (isMuted) {
        event.target.mute();
      } else {
        event.target.setVolume(targetVolume);
      }
    } catch (e) {}

    currentTime = START_SECONDS;

    if (pendingPlay) {
      pendingPlay = false;
      startYouTubePlayback(true, pendingFadeMs || FADE_IN_MS);
      return;
    }

    state = 'ready';
    emitState();
  }

  function handleYouTubeStateChange(event) {
    if (activeSource !== 'youtube') return;

    var YTState = (global.YT && global.YT.PlayerState) || {
      UNSTARTED: -1,
      ENDED: 0,
      PLAYING: 1,
      PAUSED: 2,
      BUFFERING: 3,
      CUED: 5
    };

    var code = event.data;

    if (code === YTState.PLAYING) {
      clearAutoplayCheck();
      clearPlayWatchdog();
      markPlaybackUnlocked();

      var t = safeYtCurrentTime();
      var d = safeYtDuration();
      if (d > 0) duration = d;

      if (!hasStartedHighlight && t < START_SECONDS - 2 && highlightSeekRetries < 3) {
        highlightSeekRetries += 1;
        try {
          if (!isMuted) ytPlayer.setVolume(0);
          ytPlayer.seekTo(START_SECONDS, true);
        } catch (e) {}
        return;
      }

      hasStartedHighlight = true;
      highlightSeekRetries = 0;
      currentTime = t;
      state = 'playing';

      if (pendingFadeMs > 0) {
        var fadeDuration = pendingFadeMs;
        pendingFadeMs = 0;
        fadeYouTubeVolume(0, targetVolume, fadeDuration);
      } else if (!isMuted && fadeIntervalId === null) {
        try {
          ytPlayer.setVolume(targetVolume);
        } catch (e) {}
      }

      startProgressTicker();
      emitState();
      return;
    }

    if (code === YTState.BUFFERING) {
      if (wantPlaying) {
        state = 'loading';
        emitState();
      }
      return;
    }

    if (code === YTState.PAUSED) {
      clearFade();
      clearProgressTicker();
      currentTime = safeYtCurrentTime();
      if (!wantPlaying || hasStartedHighlight) {
        wantPlaying = false;
        state = 'paused';
        emitState();
      }
      return;
    }

    if (code === YTState.ENDED) {
      clearFade();
      clearProgressTicker();
      if (wantPlaying) {
        hasStartedHighlight = false;
        highlightSeekRetries = 0;
        pendingFadeMs = LOOP_FADE_MS;
        currentTime = START_SECONDS;
        try {
          if (!isMuted) ytPlayer.setVolume(0);
          ytPlayer.seekTo(START_SECONDS, true);
          ytPlayer.playVideo();
        } catch (e) {}
        emitState();
      } else {
        currentTime = START_SECONDS;
        state = 'paused';
        emitState();
      }
      return;
    }

    if (code === YTState.CUED) {
      if (!wantPlaying && state !== 'ready') {
        state = 'ready';
        emitState();
      }
    }
  }

  function handleYouTubeError(event) {
    if (activeSource !== 'youtube') return;
    var code = event && event.data;
    var reason = YT_ERROR_LABELS[code] || ('youtube-error (' + code + ')');
    activateFallback(reason);
  }

  function scheduleAutoplayCheck(delayMs) {
    clearAutoplayCheck();
    autoplayCheckId = setTimeout(function () {
      autoplayCheckId = null;
      if (!wantPlaying || activeSource !== 'youtube' || !ytReady) return;

      var ytState = safeYtPlayerState();
      if (ytState === 1) return;
      if (ytState === 3) {
        scheduleAutoplayCheck(3000);
        return;
      }

      handleAutoplayBlocked();
    }, delayMs || AUTOPLAY_CHECK_MS);
  }

  function startYouTubePlayback(fromHighlight, fadeMs) {
    if (!ytPlayer || !ytReady || activeSource !== 'youtube') return;

    clearFade();
    wantPlaying = true;
    autoplayBlocked = false;
    waitingForGesture = false;
    if (errorReason === 'autoplay-blocked') {
      errorReason = null;
    }

    pendingFadeMs = fadeMs;

    try {
      if (isMuted) {
        ytPlayer.mute();
      } else {
        ytPlayer.unMute();
        ytPlayer.setVolume(fadeMs > 0 ? 0 : targetVolume);
      }

      if (fromHighlight) {
        hasStartedHighlight = false;
        highlightSeekRetries = 0;
        currentTime = START_SECONDS;
        ytPlayer.seekTo(START_SECONDS, true);
      }

      ytPlayer.playVideo();
      scheduleAutoplayCheck(AUTOPLAY_CHECK_MS);
    } catch (e) {
      activateFallback('youtube-play-exception');
    }
  }

  /* --------------------------------------------------------------------------
   * TIER 3 (TERTIARY FALLBACK): Warm Web Audio API Music-Box Lullaby
   * -------------------------------------------------------------------------- */

  function createFallbackMusicBox() {
    var AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return null;

    var ctx = null;
    var masterGain = null;
    var lowpass = null;
    var schedulerId = null;
    var isPlaying = false;
    var stepIndex = 0;
    var nextNoteTime = 0;
    var startedAtCtxTime = 0;
    var elapsedOffset = 0;

    var STEP_DURATION = 0.5;
    var TOTAL_STEPS = 64;

    var N = {
      Bb2: 116.54, C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, Bb3: 233.08,
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, Bb4: 466.16,
      C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00
    };

    var MELODY = [
      N.A4, null, N.C5, N.E5, N.F5, null, N.E5, N.C5,
      N.E5, null, N.D5, N.C5, N.G4, null, N.A4, N.C5,
      N.D5, null, N.F5, N.E5, N.C5, null, N.A4, N.F4,
      N.A4, null, N.D5, N.C5, N.A4, null, N.G4, N.F4,
      N.G4, null, N.Bb4, N.D5, N.F5, null, N.D5, N.Bb4,
      N.C5, null, N.D5, N.E5, N.G5, null, N.E5, N.C5,
      N.E5, null, N.C5, N.A4, N.D5, null, N.C5, N.A4,
      N.Bb4, null, N.A4, N.G4, N.A4, null, N.G4, null
    ];

    var BASS_ARPEGGIO = [
      N.F3, N.C4, N.A4, N.E4, N.F3, N.C4, N.E4, N.A4,
      N.A3, N.E4, N.C5, N.G4, N.A3, N.E4, N.G4, N.C5,
      N.D3, N.A3, N.F4, N.C4, N.D3, N.A3, N.C4, N.F4,
      N.Bb2, N.F3, N.D4, N.A3, N.Bb2, N.F3, N.A3, N.D4,
      N.G3, N.D4, N.Bb4, N.F4, N.G3, N.D4, N.F4, N.Bb4,
      N.C3, N.G3, N.D4, N.Bb3, N.C3, N.G3, N.E4, N.Bb3,
      N.A3, N.E4, N.G4, N.C4, N.D3, N.A3, N.F4, N.C4,
      N.G3, N.D4, N.F4, N.Bb3, N.C3, N.G3, N.C4, N.E4
    ];

    function ensureContext() {
      if (!ctx) {
        ctx = new AudioCtx();
        lowpass = ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = 2600;
        lowpass.Q.value = 0.7;

        masterGain = ctx.createGain();
        masterGain.gain.value = 0;

        lowpass.connect(masterGain);
        masterGain.connect(ctx.destination);
      }
      return ctx;
    }

    function targetGainLevel() {
      if (isMuted) return 0;
      return (clamp(targetVolume, 0, 100) / 100) * 0.28;
    }

    function scheduleMusicBoxTone(freq, time, dur, peakGain, isMelody) {
      if (!ctx || !lowpass || !freq) return;

      var osc1 = ctx.createOscillator();
      var g1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, time);

      g1.gain.setValueAtTime(0.0001, time);
      g1.gain.linearRampToValueAtTime(peakGain, time + 0.015);
      g1.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc1.connect(g1);
      g1.connect(lowpass);
      osc1.start(time);
      osc1.stop(time + dur + 0.04);

      if (isMelody) {
        var osc2 = ctx.createOscillator();
        var g2 = ctx.createGain();
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(freq * 2, time);

        g2.gain.setValueAtTime(0.0001, time);
        g2.gain.linearRampToValueAtTime(peakGain * 0.22, time + 0.01);
        g2.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(dur * 0.55, 0.9));

        osc2.connect(g2);
        g2.connect(lowpass);
        osc2.start(time);
        osc2.stop(time + Math.min(dur * 0.6, 0.95));
      }
    }

    function schedulerTick() {
      if (!isPlaying || !ctx) return;
      var lookAhead = 0.25;
      while (nextNoteTime < ctx.currentTime + lookAhead) {
        var idx = stepIndex % TOTAL_STEPS;
        var mel = MELODY[idx];
        var arp = BASS_ARPEGGIO[idx];

        if (arp) scheduleMusicBoxTone(arp, nextNoteTime, 1.45, 0.22, false);
        if (mel) scheduleMusicBoxTone(mel, nextNoteTime, 1.85, 0.42, true);

        nextNoteTime += STEP_DURATION;
        stepIndex = (stepIndex + 1) % TOTAL_STEPS;
      }
    }

    function applyGain(fadeMs) {
      if (!ctx || !masterGain) return;
      var now = ctx.currentTime;
      var goal = targetGainLevel();
      try {
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(masterGain.gain.value, now);
        if (fadeMs && fadeMs > 30) {
          masterGain.gain.linearRampToValueAtTime(goal, now + fadeMs / 1000);
        } else {
          masterGain.gain.setTargetAtTime(goal, now, 0.03);
        }
      } catch (e) {}
    }

    return {
      play: function (fromStart, fadeMs, onBlocked) {
        var audioCtx = ensureContext();
        if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
          try {
            var res = audioCtx.resume();
            if (res && typeof res.catch === 'function') {
              res.catch(function () {});
            }
          } catch (e) {}
        }

        if (fromStart) {
          stepIndex = 0;
          elapsedOffset = 0;
        }

        isPlaying = true;
        startedAtCtxTime = audioCtx.currentTime;
        nextNoteTime = audioCtx.currentTime + 0.06;

        try {
          var now = audioCtx.currentTime;
          masterGain.gain.cancelScheduledValues(now);
          if (fadeMs && fadeMs > 30) {
            masterGain.gain.setValueAtTime(0.0001, now);
            masterGain.gain.linearRampToValueAtTime(targetGainLevel(), now + fadeMs / 1000);
          } else {
            masterGain.gain.setValueAtTime(targetGainLevel(), now);
          }
        } catch (e) {}

        if (schedulerId !== null) clearInterval(schedulerId);
        schedulerTick();
        schedulerId = setInterval(schedulerTick, 110);

        setTimeout(function () {
          if (isPlaying && ctx && ctx.state === 'suspended') {
            isPlaying = false;
            if (schedulerId !== null) {
              clearInterval(schedulerId);
              schedulerId = null;
            }
            if (typeof onBlocked === 'function') onBlocked();
          }
        }, 350);
      },

      pause: function () {
        if (isPlaying && ctx) {
          elapsedOffset = (elapsedOffset + (ctx.currentTime - startedAtCtxTime)) % FALLBACK_LOOP_SECONDS;
        }
        isPlaying = false;
        if (schedulerId !== null) {
          clearInterval(schedulerId);
          schedulerId = null;
        }
        if (ctx && masterGain) {
          try {
            var now = ctx.currentTime;
            masterGain.gain.cancelScheduledValues(now);
            masterGain.gain.setTargetAtTime(0, now, 0.04);
          } catch (e) {}
        }
      },

      setVolume: function () {
        applyGain(0);
      },

      seekTo: function (seconds) {
        var rel = Math.max(0, Number(seconds) - START_SECONDS) % FALLBACK_LOOP_SECONDS;
        elapsedOffset = rel;
        stepIndex = Math.floor(rel / STEP_DURATION) % TOTAL_STEPS;
        if (ctx) {
          startedAtCtxTime = ctx.currentTime;
        }
      },

      getCurrentTime: function () {
        if (!ctx || !isPlaying) {
          return START_SECONDS + (elapsedOffset % FALLBACK_LOOP_SECONDS);
        }
        var total = (elapsedOffset + Math.max(0, ctx.currentTime - startedAtCtxTime)) % FALLBACK_LOOP_SECONDS;
        return START_SECONDS + total;
      }
    };
  }

  function activateFallback(reason) {
    if (activeSource === 'musicbox') return;

    clearAudioWatchdog();
    clearInitTimeout();
    clearPlayWatchdog();
    clearAutoplayCheck();
    clearFade();
    clearProgressTicker();

    activeSource = 'musicbox';
    usingFallback = true;
    ytReady = false;
    errorReason = reason || 'youtube-unavailable';
    duration = START_SECONDS + FALLBACK_LOOP_SECONDS;

    if (ytPlayer) {
      try {
        if (typeof ytPlayer.stopVideo === 'function') ytPlayer.stopVideo();
        if (typeof ytPlayer.destroy === 'function') ytPlayer.destroy();
      } catch (e) {}
      ytPlayer = null;
    }

    fallbackEngine = createFallbackMusicBox();
    if (!fallbackEngine) {
      state = 'error';
      wantPlaying = false;
      pendingPlay = false;
      emitState();
      return;
    }

    if (wantPlaying || pendingPlay) {
      pendingPlay = false;
      startFallbackPlayback(true, FADE_IN_MS);
    } else {
      currentTime = START_SECONDS;
      state = 'ready';
      emitState();
    }
  }

  function startFallbackPlayback(fromStart, fadeMs) {
    if (!fallbackEngine) {
      fallbackEngine = createFallbackMusicBox();
    }
    if (!fallbackEngine) {
      state = 'error';
      errorReason = errorReason || 'webaudio-unavailable';
      emitState();
      return;
    }

    wantPlaying = true;
    markPlaybackUnlocked();
    if (fromStart) {
      currentTime = START_SECONDS;
    }
    state = 'playing';

    fallbackEngine.play(fromStart, fadeMs, function onAudioBlocked() {
      handleAutoplayBlocked();
    });

    startProgressTicker();
    emitState();
  }

  /* --------------------------------------------------------------------------
   * Internal Play Dispatcher & Public API
   * -------------------------------------------------------------------------- */

  function triggerPlayback(options) {
    var opts = options || {};
    if (!initialized) {
      init();
    }

    if (!opts.isAutoplay && !opts.isGestureUnlock) {
      userExplicitlyPaused = false;
      disarmGestureUnlock();
    }

    // Already playing smoothly — keep playing without jarring restart
    if (state === 'playing') return;

    // Tier 1: Local project .m4a audio
    if (activeSource === 'audio' && audioEl) {
      var fromHighlightAudio =
        !hasStartedHighlight || audioEl.ended || currentTime < START_SECONDS - 1;
      startLocalAudioPlayback(
        fromHighlightAudio,
        fromHighlightAudio ? FADE_IN_MS : RESUME_FADE_MS
      );
      return;
    }

    // Tier 3: Web Audio music-box fallback
    if (activeSource === 'musicbox') {
      var fromStartFb = !hasStartedHighlight;
      hasStartedHighlight = true;
      startFallbackPlayback(fromStartFb, fromStartFb ? FADE_IN_MS : RESUME_FADE_MS);
      return;
    }

    // Tier 2: YouTube IFrame API
    if (ytReady && ytPlayer) {
      var fromHighlightYt =
        !hasStartedHighlight || currentTime < START_SECONDS - 1;
      startYouTubePlayback(
        fromHighlightYt,
        fromHighlightYt ? FADE_IN_MS : RESUME_FADE_MS
      );
      return;
    }

    // YouTube still loading — queue play for immediate execution onReady
    wantPlaying = true;
    pendingPlay = true;
    pendingFadeMs = FADE_IN_MS;
    autoplayBlocked = false;
    waitingForGesture = false;
    if (state !== 'loading') {
      state = 'loading';
      emitState();
    }

    clearPlayWatchdog();
    playWatchdogId = setTimeout(function () {
      if (pendingPlay && !ytReady && activeSource === 'youtube') {
        activateFallback('youtube-load-watchdog-timeout');
      }
    }, YT_PLAY_WATCHDOG_MS);
  }

  function init() {
    if (initialized) return;
    if (!global.document || !global.document.body) return;

    initialized = true;
    initLocalAudio();

    // Autoplay immediately from 1:40 (100s) on page open
    if (!userExplicitlyPaused) {
      triggerPlayback({ isAutoplay: true });
    }
  }

  function play() {
    triggerPlayback({ isAutoplay: false, isGestureUnlock: false });
  }

  function pause() {
    userExplicitlyPaused = true;
    disarmGestureUnlock();
    autoplayBlocked = false;
    waitingForGesture = false;
    lastGestureTriggerEvent = null;

    clearFade();
    clearProgressTicker();
    clearAudioWatchdog();
    clearPlayWatchdog();
    clearAutoplayCheck();

    wantPlaying = false;
    pendingPlay = false;
    pendingFadeMs = 0;

    if (activeSource === 'audio' && audioEl) {
      try {
        currentTime = audioEl.currentTime || currentTime;
        audioEl.pause();
      } catch (e) {}
      state = 'paused';
      emitState();
      return;
    }

    if (activeSource === 'musicbox') {
      if (fallbackEngine) {
        fallbackEngine.pause();
        currentTime = fallbackEngine.getCurrentTime();
      }
      state = 'paused';
      emitState();
      return;
    }

    if (ytReady && ytPlayer) {
      try {
        currentTime = safeYtCurrentTime();
        ytPlayer.pauseVideo();
      } catch (e) {}
      state = 'paused';
      emitState();
      return;
    }

    if (state === 'loading' || state === 'playing') {
      state = ytReady ? 'paused' : 'ready';
      emitState();
    }
  }

  function toggle() {
    // Guard against same-tap double-toggle: if capture-phase pointerdown/touchstart just
    // auto-unlocked playback moments ago on this very tap, keep playing instead of pausing.
    if (
      lastAutoUnlockAt > 0 &&
      Date.now() - lastAutoUnlockAt < UNLOCK_TOGGLE_GUARD_MS &&
      (state === 'playing' || (state === 'loading' && wantPlaying))
    ) {
      lastAutoUnlockAt = 0;
      return;
    }

    if (state === 'playing' || (state === 'loading' && (wantPlaying || pendingPlay))) {
      pause();
    } else {
      play();
    }
  }

  function replayFromHighlight() {
    if (!initialized) {
      init();
    }

    userExplicitlyPaused = false;
    disarmGestureUnlock();

    if (activeSource === 'audio' && audioEl) {
      startLocalAudioPlayback(true, FADE_IN_MS);
      return;
    }

    if (activeSource === 'musicbox') {
      hasStartedHighlight = true;
      startFallbackPlayback(true, FADE_IN_MS);
      return;
    }

    if (ytReady && ytPlayer) {
      startYouTubePlayback(true, FADE_IN_MS);
      return;
    }

    wantPlaying = true;
    pendingPlay = true;
    hasStartedHighlight = false;
    pendingFadeMs = FADE_IN_MS;
    currentTime = START_SECONDS;
    autoplayBlocked = false;
    waitingForGesture = false;
    state = 'loading';
    emitState();

    clearPlayWatchdog();
    playWatchdogId = setTimeout(function () {
      if (pendingPlay && !ytReady && activeSource === 'youtube') {
        activateFallback('youtube-load-watchdog-timeout');
      }
    }, YT_PLAY_WATCHDOG_MS);
  }

  function setVolume(vol) {
    var clamped = clamp(Math.round(Number(vol)), 0, 100);
    targetVolume = clamped;
    clearFade();

    if (clamped > 0 && isMuted) {
      isMuted = false;
    }

    if (activeSource === 'audio' && audioEl) {
      try {
        audioEl.muted = isMuted;
        audioEl.volume = clamped / 100;
      } catch (e) {}
      emitState();
      return;
    }

    if (activeSource === 'musicbox') {
      if (fallbackEngine) fallbackEngine.setVolume();
      emitState();
      return;
    }

    if (ytReady && ytPlayer) {
      try {
        if (isMuted) {
          ytPlayer.mute();
        } else {
          ytPlayer.unMute();
          ytPlayer.setVolume(targetVolume);
        }
      } catch (e) {}
    }

    emitState();
  }

  function mute() {
    if (isMuted) return;
    isMuted = true;
    clearFade();

    if (activeSource === 'audio' && audioEl) {
      try {
        audioEl.muted = true;
      } catch (e) {}
    } else if (activeSource === 'musicbox') {
      if (fallbackEngine) fallbackEngine.setVolume();
    } else if (ytReady && ytPlayer) {
      try {
        ytPlayer.mute();
      } catch (e) {}
    }

    emitState();
  }

  function unmute() {
    if (!isMuted) return;
    isMuted = false;
    if (targetVolume === 0) {
      targetVolume = DEFAULT_VOLUME;
    }
    clearFade();

    if (activeSource === 'audio' && audioEl) {
      try {
        audioEl.muted = false;
        audioEl.volume = targetVolume / 100;
      } catch (e) {}
    } else if (activeSource === 'musicbox') {
      if (fallbackEngine) fallbackEngine.setVolume();
    } else if (ytReady && ytPlayer) {
      try {
        ytPlayer.unMute();
        ytPlayer.setVolume(targetVolume);
      } catch (e) {}
    }

    emitState();
  }

  function toggleMute() {
    if (isMuted) {
      unmute();
    } else {
      mute();
    }
  }

  function seekTo(seconds) {
    var target = Math.max(0, Number(seconds) || 0);
    if (duration > 0) {
      target = Math.min(target, duration);
    }

    if (activeSource === 'audio' && audioEl) {
      hasStartedHighlight = true;
      needsSeekToHighlight = false;
      currentTime = target;
      try {
        if (audioEl.readyState >= 1) {
          audioEl.currentTime = target;
        }
      } catch (e) {}
      emitState();
      return;
    }

    if (activeSource === 'musicbox') {
      if (fallbackEngine) {
        fallbackEngine.seekTo(target);
        currentTime = fallbackEngine.getCurrentTime();
      }
      emitState();
      return;
    }

    if (ytReady && ytPlayer) {
      hasStartedHighlight = true;
      currentTime = target;
      try {
        ytPlayer.seekTo(target, true);
      } catch (e) {}
      emitState();
    }
  }

  function getState() {
    return getSnapshot();
  }

  function onStateChange(callback) {
    if (typeof callback !== 'function') {
      return function noop() {};
    }
    listeners.push(callback);

    // Emit immediately so UI syncs cleanly on mount
    try {
      callback(getSnapshot());
    } catch (err) {
      if (global.console && typeof global.console.error === 'function') {
        global.console.error('[LetterMusic] Initial listener error:', err);
      }
    }

    return function unsubscribe() {
      var idx = listeners.indexOf(callback);
      if (idx !== -1) {
        listeners.splice(idx, 1);
      }
    };
  }

  var LetterMusic = {
    VIDEO_ID: VIDEO_ID,
    START_SECONDS: START_SECONDS,
    TRACK_TITLE: TRACK_TITLE,
    ARTIST: ARTIST,
    YOUTUBE_URL: YOUTUBE_URL,
    init: init,
    play: play,
    pause: pause,
    toggle: toggle,
    replayFromHighlight: replayFromHighlight,
    setVolume: setVolume,
    mute: mute,
    unmute: unmute,
    toggleMute: toggleMute,
    seekTo: seekTo,
    getState: getState,
    onStateChange: onStateChange
  };

  global.LetterMusic = LetterMusic;

  // Auto-initialize once DOM body is ready (immediately attempts autoplay from 1:40)
  if (global.document) {
    if (global.document.readyState === 'loading') {
      global.document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
      init();
    }
  }
})(window);
