/**
 * ==========================================================================
 * KONFIGURASI BACKGROUND MUSIC PLAYER
 * Ubah `src` di bawah ini jika ingin mengganti file musik lokal Anda.
 * Mendukung file lokal seperti .mpeg, .mp3, .wav, atau .ogg.
 * ==========================================================================
 */
const MUSIC_CONFIG = {
  src: 'assets/music/lagu.mpeg',
  title: 'Digital Focus Theme',
  artist: 'Galih Ramadhan // Local Track',
  defaultVolume: 65, // 0 - 100
  loop: true
};

(function () {
  'use strict';

  const audio = document.getElementById('bg-audio');
  const widget = document.getElementById('music-widget');
  const deck = document.getElementById('music-deck');
  const pillTrigger = document.getElementById('music-pill-trigger');
  const collapseBtn = document.getElementById('music-collapse-btn');
  const quickPlayBtn = document.getElementById('music-quick-play');
  const mainPlayBtn = document.getElementById('music-main-play');
  const mainPlayLabel = document.getElementById('music-main-play-label');
  const restartBtn = document.getElementById('music-restart-btn');
  const muteBtn = document.getElementById('music-mute-btn');
  const volumeSlider = document.getElementById('music-volume-slider');
  const volumeValue = document.getElementById('music-volume-value');
  const seekSlider = document.getElementById('music-seek-slider');
  const currentTimeEl = document.getElementById('music-time-current');
  const durationTimeEl = document.getElementById('music-time-duration');
  const trackNameEl = document.getElementById('music-track-name');
  const trackArtistEl = document.getElementById('music-track-artist');
  const pillTitleEl = document.getElementById('music-pill-title');
  const pillStatusEl = document.getElementById('music-pill-status');
  const deckStatusEl = document.getElementById('music-deck-status');
  const visualizerCanvas = document.getElementById('music-visualizer');

  if (!audio || !widget) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STORAGE_VOLUME_KEY = 'gr_music_volume';
  const STORAGE_MUTED_KEY = 'gr_music_muted';

  // Normalisasi path agar aman baik di server HTTP maupun saat dibuka langsung via file://
  function resolveAudioPath(rawPath) {
    const trimmed = String(rawPath || '').trim();
    if (!trimmed) return '';
    if (window.location.protocol === 'file:' && trimmed.startsWith('/')) {
      return trimmed.replace(/^\/+/, '');
    }
    return trimmed;
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  }

  function clampVolume(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return MUSIC_CONFIG.defaultVolume;
    return Math.min(100, Math.max(0, Math.round(n)));
  }

  // Terapkan konfigurasi track lokal
  audio.src = resolveAudioPath(MUSIC_CONFIG.src);
  audio.loop = Boolean(MUSIC_CONFIG.loop);
  if (trackNameEl) trackNameEl.textContent = MUSIC_CONFIG.title;
  if (trackArtistEl) trackArtistEl.textContent = MUSIC_CONFIG.artist;

  // ------------------------------------------------------------------------
  // 1. Volume & Mute State + localStorage Persistence
  // ------------------------------------------------------------------------
  let savedVolume = MUSIC_CONFIG.defaultVolume;
  let savedMuted = false;

  try {
    const storedVol = localStorage.getItem(STORAGE_VOLUME_KEY);
    if (storedVol !== null) savedVolume = clampVolume(storedVol);
    savedMuted = localStorage.getItem(STORAGE_MUTED_KEY) === 'true';
  } catch (_err) {
    // Abaikan jika localStorage tidak tersedia
  }

  let lastNonZeroVolume = savedVolume > 0 ? savedVolume : MUSIC_CONFIG.defaultVolume;

  function syncVolumeUI(volPercent, isMuted) {
    const effective = isMuted ? 0 : volPercent;
    audio.volume = volPercent / 100;
    audio.muted = isMuted;

    if (volumeSlider) volumeSlider.value = String(effective);
    if (volumeValue) volumeValue.textContent = effective + '%';
    widget.style.setProperty('--vol-pct', effective + '%');

    const mutedState = isMuted || effective === 0;
    widget.classList.toggle('is-muted', mutedState);
    if (muteBtn) {
      muteBtn.setAttribute('aria-label', mutedState ? 'Aktifkan suara' : 'Bisukan suara');
    }
  }

  function persistVolume(volPercent, isMuted) {
    try {
      localStorage.setItem(STORAGE_VOLUME_KEY, String(volPercent));
      localStorage.setItem(STORAGE_MUTED_KEY, String(isMuted));
    } catch (_err) {
      // Abaikan jika localStorage dibatasi
    }
  }

  syncVolumeUI(savedVolume, savedMuted);

  if (volumeSlider) {
    volumeSlider.addEventListener('input', () => {
      const nextVol = clampVolume(volumeSlider.value);
      if (nextVol > 0) lastNonZeroVolume = nextVol;
      const shouldMute = nextVol === 0;
      syncVolumeUI(nextVol, shouldMute);
      persistVolume(nextVol, shouldMute);
    });
  }

  if (muteBtn) {
    muteBtn.addEventListener('click', () => {
      const currentlyMuted = audio.muted || audio.volume === 0;
      if (currentlyMuted) {
        const restoreVol = lastNonZeroVolume > 0 ? lastNonZeroVolume : MUSIC_CONFIG.defaultVolume;
        syncVolumeUI(restoreVol, false);
        persistVolume(restoreVol, false);
      } else {
        const currentPct = clampVolume(audio.volume * 100);
        if (currentPct > 0) lastNonZeroVolume = currentPct;
        syncVolumeUI(currentPct, true);
        persistVolume(currentPct, true);
      }
    });
  }

  // ------------------------------------------------------------------------
  // 2. Web Audio API + AnalyserNode & Real-Time Cassette Visualizer
  // ------------------------------------------------------------------------
  const canUseMediaSource = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let analyserFailed = false;
  let visualizerRaf = null;
  let syntheticPhase = 0;

  function initWebAudioAnalyser() {
    if (!canUseMediaSource || analyser || analyserFailed) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      analyserFailed = true;
      return;
    }

    try {
      audioCtx = new AudioContextClass();
      const source = audioCtx.createMediaElementSource(audio);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.8;

      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
    } catch (_err) {
      analyserFailed = true;
    }
  }

  function drawIdleVisualizer() {
    if (!visualizerCanvas) return;
    const ctx = visualizerCanvas.getContext('2d');
    if (!ctx) return;

    const w = visualizerCanvas.width;
    const h = visualizerCanvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(225, 29, 72, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    widget.style.setProperty('--beat-energy', '0');
  }

  function renderVisualizerFrame() {
    if (audio.paused || document.hidden) {
      visualizerRaf = null;
      return;
    }

    let beatEnergy = 0;
    const barCount = 16;

    if (visualizerCanvas) {
      const ctx = visualizerCanvas.getContext('2d');
      const w = visualizerCanvas.width;
      const h = visualizerCanvas.height;

      if (ctx) {
        ctx.clearRect(0, 0, w, h);
        const gap = 2.5;
        const barWidth = (w - gap * (barCount - 1)) / barCount;

        if (analyser && freqData) {
          analyser.getByteFrequencyData(freqData);
          let bassSum = 0;
          const bassBins = Math.min(6, freqData.length);
          for (let b = 0; b < bassBins; b++) {
            bassSum += freqData[b];
          }
          beatEnergy = Math.min(1, bassSum / (bassBins * 255));

          for (let i = 0; i < barCount; i++) {
            const binIdx = Math.min(freqData.length - 1, Math.floor((i / barCount) * (freqData.length * 0.72)));
            const norm = freqData[binIdx] / 255;
            const barH = Math.max(3, norm * (h - 4));
            const x = i * (barWidth + gap);
            const y = (h - barH) / 2;

            const grad = ctx.createLinearGradient(0, y, 0, y + barH);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.45, '#cbd5e1');
            grad.addColorStop(1, '#e11d48');

            ctx.fillStyle = grad;
            ctx.fillRect(x, y, barWidth, barH);
          }
        } else {
          // Fallback visualisasi lembut ketika dibuka lewat file:// (tanpa HTTP server)
          syntheticPhase += 0.09;
          const volFactor = audio.muted ? 0.12 : Math.max(0.25, audio.volume);
          beatEnergy = (0.42 + 0.35 * Math.sin(syntheticPhase * 2.1)) * volFactor;

          for (let i = 0; i < barCount; i++) {
            const wave =
              0.45 +
              0.32 * Math.sin(syntheticPhase + i * 0.55) +
              0.23 * Math.cos(syntheticPhase * 1.6 - i * 0.35);
            const barH = Math.max(3, Math.min(1, wave * volFactor) * (h - 6));
            const x = i * (barWidth + gap);
            const y = (h - barH) / 2;

            const grad = ctx.createLinearGradient(0, y, 0, y + barH);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.45, '#cbd5e1');
            grad.addColorStop(1, '#e11d48');

            ctx.fillStyle = grad;
            ctx.fillRect(x, y, barWidth, barH);
          }
        }
      }
    }

    if (!prefersReducedMotion) {
      widget.style.setProperty('--beat-energy', beatEnergy.toFixed(3));
    }

    visualizerRaf = window.requestAnimationFrame(renderVisualizerFrame);
  }

  function startVisualizer() {
    if (visualizerRaf) return;
    visualizerRaf = window.requestAnimationFrame(renderVisualizerFrame);
  }

  function stopVisualizer() {
    if (visualizerRaf) {
      window.cancelAnimationFrame(visualizerRaf);
      visualizerRaf = null;
    }
    drawIdleVisualizer();
  }

  drawIdleVisualizer();

  // ------------------------------------------------------------------------
  // 3. Playback State & UI Sync (Tidak Autoplay Paksa)
  // ------------------------------------------------------------------------
  function syncPlaybackUI() {
    const isPlaying = !audio.paused && !audio.ended;
    widget.classList.toggle('is-playing', isPlaying);

    if (pillStatusEl) pillStatusEl.textContent = isPlaying ? 'PLAYING' : 'PAUSED';
    if (deckStatusEl) deckStatusEl.textContent = isPlaying ? 'PLAYING' : 'PAUSED';
    if (pillTitleEl) pillTitleEl.textContent = isPlaying ? 'NOW PLAYING' : 'AUDIO // PLAY';
    if (mainPlayLabel) mainPlayLabel.textContent = isPlaying ? 'PAUSE MUSIC' : 'PLAY MUSIC';

    if (quickPlayBtn) {
      quickPlayBtn.setAttribute('aria-label', isPlaying ? 'Jeda musik latar' : 'Putar musik latar');
    }
    if (mainPlayBtn) {
      mainPlayBtn.setAttribute('aria-label', isPlaying ? 'Jeda musik latar' : 'Putar musik latar');
    }

    if (isPlaying) {
      startVisualizer();
    } else {
      stopVisualizer();
    }
  }

  async function togglePlay() {
    if (audio.paused) {
      initWebAudioAnalyser();
      if (audioCtx && audioCtx.state === 'suspended') {
        try {
          await audioCtx.resume();
        } catch (_err) {
          // Lanjutkan pemutaran audio standar jika resume gagal
        }
      }
      try {
        await audio.play();
      } catch (_err) {
        if (pillStatusEl) pillStatusEl.textContent = 'TAP TO PLAY';
      }
    } else {
      audio.pause();
    }
    syncPlaybackUI();
  }

  if (quickPlayBtn) quickPlayBtn.addEventListener('click', togglePlay);
  if (mainPlayBtn) mainPlayBtn.addEventListener('click', togglePlay);

  if (restartBtn) {
    restartBtn.addEventListener('click', async () => {
      audio.currentTime = 0;
      if (audio.paused) {
        await togglePlay();
      }
    });
  }

  audio.addEventListener('play', syncPlaybackUI);
  audio.addEventListener('pause', syncPlaybackUI);
  audio.addEventListener('ended', syncPlaybackUI);
  audio.addEventListener('error', () => {
    if (pillStatusEl) pillStatusEl.textContent = 'AUDIO ERROR';
    if (deckStatusEl) deckStatusEl.textContent = 'FILE NOT FOUND';
    stopVisualizer();
  });

  // ------------------------------------------------------------------------
  // 4. Seek Slider & Durasi Track
  // ------------------------------------------------------------------------
  let isSeeking = false;

  audio.addEventListener('loadedmetadata', () => {
    if (durationTimeEl) durationTimeEl.textContent = formatTime(audio.duration);
  });

  audio.addEventListener('timeupdate', () => {
    if (isSeeking) return;
    const duration = audio.duration || 0;
    const pct = duration > 0 ? Math.min(100, (audio.currentTime / duration) * 100) : 0;

    if (seekSlider) seekSlider.value = String(pct);
    widget.style.setProperty('--seek-pct', pct.toFixed(2) + '%');
    if (currentTimeEl) currentTimeEl.textContent = formatTime(audio.currentTime);
    if (durationTimeEl && duration > 0) durationTimeEl.textContent = formatTime(duration);
  });

  if (seekSlider) {
    seekSlider.addEventListener('input', () => {
      isSeeking = true;
      const pct = Number(seekSlider.value || 0);
      widget.style.setProperty('--seek-pct', pct + '%');
      if (audio.duration) {
        if (currentTimeEl) currentTimeEl.textContent = formatTime((pct / 100) * audio.duration);
      }
    });

    seekSlider.addEventListener('change', () => {
      const pct = Number(seekSlider.value || 0);
      if (audio.duration) {
        audio.currentTime = (pct / 100) * audio.duration;
      }
      isSeeking = false;
    });
  }

  // ------------------------------------------------------------------------
  // 5. Expand / Collapse Floating Deck
  // ------------------------------------------------------------------------
  function setExpanded(expanded) {
    widget.classList.toggle('is-expanded', expanded);
    if (pillTrigger) pillTrigger.setAttribute('aria-expanded', String(expanded));
    if (deck) deck.setAttribute('aria-hidden', String(!expanded));
  }

  if (pillTrigger) {
    pillTrigger.addEventListener('click', () => {
      const expanded = widget.classList.contains('is-expanded');
      setExpanded(!expanded);
    });
  }

  if (collapseBtn) {
    collapseBtn.addEventListener('click', () => setExpanded(false));
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && widget.classList.contains('is-expanded')) {
      setExpanded(false);
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (visualizerRaf) {
        window.cancelAnimationFrame(visualizerRaf);
        visualizerRaf = null;
      }
    } else if (!audio.paused) {
      startVisualizer();
    }
  });
})();
