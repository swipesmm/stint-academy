(() => {
  const API_BASE = 'https://functions.yandexcloud.net/d4ejp67aftq29hjcdf7q';
  const STORAGE_KEY = 'stint_portal_token';
  const MAX_FILES = 4;
  const MAX_FILE_BYTES = 300 * 1024 * 1024;
  const ALLOWED_EXTENSIONS = new Set([
    '.ld',
    '.ldx',
    '.vcr',
    '.png',
    '.jpg',
    '.jpeg',
    '.webp',
    '.zip'
  ]);

  const authSection = document.getElementById('authSection');
  const loadingSection = document.getElementById('loadingSection');
  const portalSection = document.getElementById('portalSection');

  const headerParticipantMeta = document.getElementById('headerParticipantMeta');
  const headerGuestActions = document.getElementById('headerGuestActions');
  const participantNameEl = document.getElementById('participantName');
  const participantPlanBadge = document.getElementById('participantPlanBadge');
  const refreshBtn = document.getElementById('refreshBtn');
  const logoutBtn = document.getElementById('logoutBtn');

  const authForm = document.getElementById('authForm');
  const tokenInput = document.getElementById('tokenInput');
  const authSubmitBtn = document.getElementById('authSubmitBtn');
  const authError = document.getElementById('authError');

  const portalNotice = document.getElementById('portalNotice');
  const summaryAccepted = document.getElementById('summaryAccepted');
  const summaryPoints = document.getElementById('summaryPoints');

  const tabBtnProgram = document.getElementById('tabBtnProgram');
  const tabBtnMaterials = document.getElementById('tabBtnMaterials');
  const tabPanelProgram = document.getElementById('tabPanelProgram');
  const tabPanelMaterials = document.getElementById('tabPanelMaterials');

  const programEmpty = document.getElementById('programEmpty');
  const programLayout = document.getElementById('programLayout');
  const modulesNavList = document.getElementById('modulesNavList');
  const moduleDetailHost = document.getElementById('moduleDetailHost');

  const materialsAccessNote = document.getElementById('materialsAccessNote');
  const materialsEmpty = document.getElementById('materialsEmpty');
  const materialsGrid = document.getElementById('materialsGrid');

  let currentToken = '';
  let currentData = null;
  let activeTab = 'program';
  let activeModuleId = '';
  let isUploading = false;
  let noticeTimer = null;

  /* Локальное состояние формы активного модуля */
  let keptExistingFiles = [];
  let pendingFiles = [];

  /* Активные видеоплееры, водяные знаки и функции очистки */
  let activeVideoCleanups = [];
  let ytApiPromise = null;
  let videoMountGeneration = 0;
  let videoPlayerSeq = 0;
  let videoControllers = [];
  let activeVideoController = null;

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeHref(rawUrl) {
    const str = String(rawUrl || '').trim();
    if (!str) return '';
    try {
      const parsed = new URL(str, window.location.origin);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.href;
      }
      return '';
    } catch (e) {
      return '';
    }
  }

  function extractYoutubeId(rawUrl) {
    const str = String(rawUrl || '').trim();
    if (!str) return '';
    let parsed;
    try {
      parsed = new URL(str);
    } catch (e) {
      try {
        parsed = new URL('https://' + str);
      } catch (e2) {
        return '';
      }
    }

    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
    const pathParts = parsed.pathname.split('/').filter(Boolean);
    let candidate = '';

    if (host === 'youtu.be') {
      candidate = pathParts[0] || '';
    } else if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      if (parsed.pathname === '/watch') {
        candidate = parsed.searchParams.get('v') || '';
      } else if (
        pathParts[0] === 'embed' ||
        pathParts[0] === 'shorts' ||
        pathParts[0] === 'live' ||
        pathParts[0] === 'v'
      ) {
        candidate = pathParts[1] || '';
      }
    }

    candidate = candidate.trim();
    if (/^[A-Za-z0-9_-]{6,20}$/.test(candidate)) {
      return candidate;
    }
    return '';
  }

  function formatFileSize(bytes) {
    const num = Number(bytes);
    if (!Number.isFinite(num) || num <= 0) return '0 Б';
    if (num < 1024) return `${num} Б`;
    if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} КБ`;
    return `${(num / (1024 * 1024)).toFixed(2)} МБ`;
  }

  function formatDate(rawDate) {
    if (!rawDate) return '';
    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) return String(rawDate);
    try {
      const parts = new Intl.DateTimeFormat('ru-RU', {
        timeZone: 'Europe/Moscow',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).formatToParts(parsed);
      const map = {};
      parts.forEach((p) => { map[p.type] = p.value; });
      return `${map.day}.${map.month}.${map.year}, ${map.hour}:${map.minute} МСК`;
    } catch (e) {
      return parsed.toLocaleString('ru-RU');
    }
  }

  function getFileExtension(filename) {
    const name = String(filename || '').trim().toLowerCase();
    const dotIdx = name.lastIndexOf('.');
    if (dotIdx <= 0) return '';
    return name.slice(dotIdx);
  }

  function getStatusMeta(submission) {
    if (!submission || !submission.status) {
      return { label: 'Не сдано', cls: 'is-none', code: 'none' };
    }
    const raw = String(submission.status).trim().toLowerCase();
    if (raw === 'принято') {
      return { label: 'Принято', cls: 'is-accepted', code: 'accepted' };
    }
    if (raw === 'на доработку') {
      return { label: 'На доработку', cls: 'is-rework', code: 'rework' };
    }
    if (raw === 'на проверке') {
      return { label: 'На проверке', cls: 'is-pending', code: 'pending' };
    }
    return { label: 'Не сдано', cls: 'is-none', code: 'none' };
  }

  function showView(view) {
    authSection.hidden = view !== 'auth';
    loadingSection.hidden = view !== 'loading';
    portalSection.hidden = view !== 'portal';

    const isAuthed = view === 'portal';
    headerParticipantMeta.hidden = !isAuthed;
    headerGuestActions.hidden = isAuthed;
  }

  function showAuthError(message) {
    authError.textContent = message;
    authError.hidden = false;
  }

  function clearAuthError() {
    authError.textContent = '';
    authError.hidden = true;
  }

  function showNotice(message, type = 'error') {
    if (!message) {
      portalNotice.textContent = '';
      portalNotice.hidden = true;
      portalNotice.classList.remove('is-error', 'is-success');
      return;
    }
    portalNotice.textContent = message;
    portalNotice.classList.remove('is-error', 'is-success');
    portalNotice.classList.add(type === 'success' ? 'is-success' : 'is-error');
    portalNotice.hidden = false;

    if (noticeTimer) clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => {
      portalNotice.hidden = true;
    }, 7000);
  }

  function saveToken(token) {
    try {
      localStorage.setItem(STORAGE_KEY, token);
    } catch (e) {
      /* localStorage может быть недоступен в приватном режиме */
    }
  }

  function loadStoredToken() {
    try {
      const fromLocal = String(localStorage.getItem(STORAGE_KEY) || '').trim();
      if (fromLocal) return fromLocal;
    } catch (e) {
      /* ignore */
    }
    try {
      const fromSession = String(sessionStorage.getItem(STORAGE_KEY) || '').trim();
      if (fromSession) return fromSession;
    } catch (e) {
      /* ignore */
    }
    return '';
  }

  function clearStoredToken() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      /* ignore */
    }
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      /* ignore */
    }
  }

  function extractAndCleanTokenFromUrl() {
    const url = new URL(window.location.href);
    const token = String(url.searchParams.get('token') || '').trim();
    if (token) {
      url.searchParams.delete('token');
      const cleanUrl = url.pathname + (url.search ? url.search : '') + (url.hash ? url.hash : '');
      try {
        window.history.replaceState({}, document.title, cleanUrl);
      } catch (e) {
        /* ignore */
      }
    }
    return token;
  }

  function switchTab(tabName) {
    activeTab = tabName === 'materials' ? 'materials' : 'program';
    const isProgram = activeTab === 'program';

    if (!isProgram && videoControllers.length) {
      videoControllers.forEach((ctrl) => ctrl.pause());
    }

    tabBtnProgram.classList.toggle('is-active', isProgram);
    tabBtnProgram.setAttribute('aria-selected', String(isProgram));
    tabPanelProgram.hidden = !isProgram;

    tabBtnMaterials.classList.toggle('is-active', !isProgram);
    tabBtnMaterials.setAttribute('aria-selected', String(!isProgram));
    tabPanelMaterials.hidden = isProgram;
  }

  const PLAN_LABELS = {
    base: 'Базовый',
    setups: 'Сетапы +',
    engineer: 'Личный инженер'
  };

  function formatPlanLabel(rawPlan) {
    const val = String(rawPlan || '').trim();
    if (!val) return PLAN_LABELS.base;
    const key = val.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(PLAN_LABELS, key)) {
      return PLAN_LABELS[key];
    }
    return val;
  }

  function renderHeader(participant) {
    const p = participant || {};
    participantNameEl.textContent = p.name || 'Участник';

    const planText = formatPlanLabel(p.plan);
    participantPlanBadge.textContent = planText;
    participantPlanBadge.classList.remove('is-setups', 'is-engineer');

    const planLower = planText.toLowerCase();
    if (planLower.includes('инженер')) {
      participantPlanBadge.classList.add('is-engineer');
    } else if (planLower.includes('сетап')) {
      participantPlanBadge.classList.add('is-setups');
    }

    const modules = Array.isArray(currentData && currentData.modules) ? currentData.modules : [];
    const openModules = modules.filter((m) => Boolean(m && m.is_open));
    const acceptedCount = openModules.filter((m) => getStatusMeta(m.submission).code === 'accepted').length;
    summaryAccepted.textContent = `${acceptedCount} / ${openModules.length}`;
    summaryPoints.textContent = String(Number(p.points) || 0);
  }

  function sortModules(rawModules) {
    return [...rawModules].sort((a, b) => {
      const blockDiff = (Number(a.block_num) || 0) - (Number(b.block_num) || 0);
      if (blockDiff !== 0) return blockDiff;
      const orderDiff = (Number(a.order_num) || 0) - (Number(b.order_num) || 0);
      if (orderDiff !== 0) return orderDiff;
      return String(a.title || '').localeCompare(String(b.title || ''), 'ru');
    });
  }

  function groupModulesByBlock(modules) {
    const map = new Map();
    modules.forEach((mod) => {
      const blockNum = Number(mod.block_num) || 0;
      if (!map.has(blockNum)) {
        map.set(blockNum, []);
      }
      map.get(blockNum).push(mod);
    });
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }

  function getActiveModule() {
    const modules = Array.isArray(currentData && currentData.modules) ? currentData.modules : [];
    return modules.find((m) => m.id === activeModuleId) || null;
  }

  function renderModulesNav(modules) {
    if (!modules.length) {
      programEmpty.hidden = false;
      programLayout.hidden = true;
      modulesNavList.innerHTML = '';
      return;
    }

    programEmpty.hidden = true;
    programLayout.hidden = false;

    const groups = groupModulesByBlock(modules);
    const html = groups.map(([blockNum, items]) => {
      const blockLabel = blockNum > 0 ? `Блок ${blockNum}` : 'Общий блок';
      const itemsHtml = items.map((mod) => {
        const isOpen = Boolean(mod.is_open);
        const status = getStatusMeta(mod.submission);
        const isActive = mod.id === activeModuleId;
        const modNumLabel = blockNum > 0
          ? `Блок ${blockNum} · Модуль ${mod.order_num || 1}`
          : `Модуль ${mod.order_num || 1}`;
        const expectedBadge = mod.expected_type
          ? `<span class="portal-type-badge">${escapeHtml(mod.expected_type)}</span>`
          : '';
        const statusBadgeHtml = isOpen
          ? `<span class="portal-status-badge ${status.cls}">${escapeHtml(status.label)}</span>`
          : `<span class="portal-status-badge is-locked">${ICON_LOCK}<span>Закрыт</span></span>`;

        return `
          <button
            type="button"
            class="portal-module-btn${isOpen ? '' : ' is-locked'}${isActive ? ' is-active' : ''}"
            data-module-id="${escapeHtml(mod.id)}"
            aria-current="${isActive ? 'true' : 'false'}"
          >
            <div class="portal-module-btn-top">
              <span class="portal-module-num">${escapeHtml(modNumLabel)}</span>
              ${statusBadgeHtml}
            </div>
            <div class="portal-module-btn-title">${escapeHtml(mod.title || 'Без названия')}</div>
            ${expectedBadge ? `<div class="portal-module-btn-meta">${expectedBadge}</div>` : ''}
          </button>
        `;
      }).join('');

      return `
        <div class="portal-block-group">
          <div class="portal-block-head">
            <span class="portal-block-title">${escapeHtml(blockLabel)}</span>
            <span class="portal-block-count">${items.length} мод.</span>
          </div>
          <div class="portal-module-items">${itemsHtml}</div>
        </div>
      `;
    }).join('');

    modulesNavList.innerHTML = html;
  }

  function initActiveModuleFormState(mod) {
    const sub = mod && mod.submission ? mod.submission : null;
    const rawFiles = sub && Array.isArray(sub.files) ? sub.files : [];
    keptExistingFiles = rawFiles
      .filter((f) => f && f.key)
      .map((f) => ({
        key: String(f.key),
        name: String(f.name || f.key.split('/').pop() || 'file'),
        size: Number(f.size) || 0
      }));
    pendingFiles = [];
  }

  function buildWatermarkText(participant) {
    const p = participant || {};
    const name = String(p.name || '').trim();
    const rawTg = String(p.telegram || '').trim();
    let secondPart = '';
    if (rawTg) {
      secondPart = /^(@|https?:\/\/)/i.test(rawTg) ? rawTg : `@${rawTg}`;
    } else {
      const shortId = String(p.short_id || p.id || '').trim().slice(0, 8);
      if (shortId) {
        secondPart = `ID: ${shortId}`;
      }
    }
    if (name && secondPart) return `${name} • ${secondPart}`;
    return name || secondPart || 'STINT ACADEMY';
  }

  const ICON_PLAY = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const ICON_PAUSE = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  const ICON_VOL_ON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  const ICON_VOL_MUTE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  const ICON_FS_ENTER = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
  const ICON_FS_EXIT = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>';
  const ICON_LOCK = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
  const ICON_LOCK_LG = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';

  function formatVideoTime(rawSeconds) {
    const total = Number(rawSeconds);
    if (!Number.isFinite(total) || total < 0) return '00:00';
    const sec = Math.floor(total);
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const rem = sec % 60;
    const mm = String(mins).padStart(2, '0');
    const ss = String(rem).padStart(2, '0');
    if (hrs > 0) {
      return `${hrs}:${mm}:${ss}`;
    }
    return `${mm}:${ss}`;
  }

  function loadYouTubeIframeApi() {
    if (window.YT && typeof window.YT.Player === 'function') {
      return Promise.resolve(window.YT);
    }
    if (ytApiPromise) {
      return ytApiPromise;
    }

    ytApiPromise = new Promise((resolve) => {
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevCallback === 'function') {
          try {
            prevCallback();
          } catch (e) {
            /* ignore */
          }
        }
        resolve(window.YT);
      };

      const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      if (!existing) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        document.head.appendChild(tag);
      }
    });

    return ytApiPromise;
  }

  function cleanupActiveVideos() {
    videoMountGeneration += 1;
    videoControllers = [];
    activeVideoController = null;

    while (activeVideoCleanups.length > 0) {
      const fn = activeVideoCleanups.pop();
      try {
        fn();
      } catch (e) {
        /* ignore */
      }
    }
  }

  function mountLockedVideoPlayers(rootEl, participant) {
    cleanupActiveVideos();
    if (!rootEl) return;

    const wrappers = Array.from(rootEl.querySelectorAll('.portal-video-wrap[data-yt-id]'));
    if (!wrappers.length) return;

    const mountGen = videoMountGeneration;
    const watermarkText = buildWatermarkText(participant);

    wrappers.forEach((wrapper) => {
      const videoId = String(wrapper.getAttribute('data-yt-id') || '').trim();
      const videoTitle = String(wrapper.getAttribute('data-yt-title') || 'Видеоурок').trim();
      const stage = wrapper.querySelector('.portal-video-stage');
      const hostEl = wrapper.querySelector('.portal-video-iframe-host');
      const overlayEl = wrapper.querySelector('.portal-video-overlay');
      const playBtn = wrapper.querySelector('.js-vc-play');
      const seekEl = wrapper.querySelector('.js-vc-seek');
      const timeEl = wrapper.querySelector('.js-vc-time');
      const muteBtn = wrapper.querySelector('.js-vc-mute');
      const volumeEl = wrapper.querySelector('.js-vc-volume');
      const speedEl = wrapper.querySelector('.js-vc-speed');
      const fsBtn = wrapper.querySelector('.js-vc-fs');

      if (!videoId || !stage || !hostEl) return;

      let destroyed = false;
      let player = null;
      let isReady = false;
      let isPlaying = false;
      let isSeeking = false;
      let pendingPlay = false;
      let lastVolume = 100;
      let durationSec = 0;
      let pollInterval = null;
      let clickTimer = null;

      /* --- Динамический водяной знак внутри .portal-video-stage --- */
      let currentTop = 0;
      let currentLeft = 0;
      let wmTimerId = null;
      let isRestoringWm = false;

      function pickRandomPos() {
        currentTop = Math.round((10 + Math.random() * 72) * 10) / 10;   // 10% - 82%
        currentLeft = Math.round((8 + Math.random() * 57) * 10) / 10;   // 8% - 65%
      }

      function createWatermarkEl() {
        const el = document.createElement('div');
        el.className = 'portal-video-watermark';
        el.setAttribute('aria-hidden', 'true');
        el.textContent = watermarkText;
        el.style.top = `${currentTop}%`;
        el.style.left = `${currentLeft}%`;
        return el;
      }

      pickRandomPos();
      let wmEl = createWatermarkEl();
      stage.appendChild(wmEl);

      function enforceWatermarkIntegrity() {
        if (destroyed || isRestoringWm) return;
        isRestoringWm = true;
        try {
          if (!stage.contains(wmEl)) {
            wmEl = createWatermarkEl();
            stage.appendChild(wmEl);
          } else {
            if (wmEl.className !== 'portal-video-watermark') {
              wmEl.className = 'portal-video-watermark';
            }
            if (wmEl.hidden) {
              wmEl.hidden = false;
            }
            if (wmEl.textContent !== watermarkText) {
              wmEl.textContent = watermarkText;
            }
            const desiredCss = `top: ${currentTop}%; left: ${currentLeft}%;`;
            if (wmEl.getAttribute('style') !== desiredCss) {
              wmEl.setAttribute('style', desiredCss);
            }
          }
        } finally {
          isRestoringWm = false;
        }
      }

      function scheduleNextMove() {
        const delayMs = 12000 + Math.floor(Math.random() * 6001); // 12–18 секунд
        wmTimerId = window.setTimeout(() => {
          if (destroyed) return;
          pickRandomPos();
          isRestoringWm = true;
          try {
            if (!stage.contains(wmEl)) {
              wmEl = createWatermarkEl();
              stage.appendChild(wmEl);
            } else {
              wmEl.setAttribute('style', `top: ${currentTop}%; left: ${currentLeft}%;`);
            }
          } finally {
            isRestoringWm = false;
          }
          scheduleNextMove();
        }, delayMs);
      }

      scheduleNextMove();

      let wmObserver = null;
      if (typeof MutationObserver === 'function') {
        wmObserver = new MutationObserver(() => {
          enforceWatermarkIntegrity();
        });
        wmObserver.observe(stage, {
          childList: true,
          attributes: true,
          subtree: true,
          attributeFilter: ['style', 'class', 'hidden']
        });
      }

      /* --- Вспомогательные функции UI плеера --- */
      function setPlayUi(playing) {
        isPlaying = playing;
        if (playBtn) {
          playBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
          playBtn.setAttribute('aria-label', playing ? 'Пауза' : 'Воспроизвести');
          playBtn.title = playing ? 'Пауза (Пробел)' : 'Воспроизвести (Пробел)';
        }
      }

      function setOverlayVisible(visible) {
        wrapper.classList.toggle('is-paused', visible);
      }

      function syncVolumeUi(muted, volumeVal) {
        const clamped = Math.max(0, Math.min(100, Math.round(Number(volumeVal) || 0)));
        const effectiveMuted = Boolean(muted) || clamped === 0;
        if (muteBtn) {
          muteBtn.innerHTML = effectiveMuted ? ICON_VOL_MUTE : ICON_VOL_ON;
          muteBtn.setAttribute('aria-label', effectiveMuted ? 'Включить звук' : 'Выключить звук');
          muteBtn.title = effectiveMuted ? 'Включить звук' : 'Выключить звук';
        }
        if (volumeEl) {
          const displayVol = effectiveMuted ? 0 : clamped;
          volumeEl.value = String(displayVol);
          volumeEl.style.setProperty('--vol-pct', `${displayVol}%`);
        }
      }

      function syncTimelineUi(currentSec, totalSec) {
        const safeTotal = Number.isFinite(totalSec) && totalSec > 0 ? totalSec : 0;
        const safeCurrent = Number.isFinite(currentSec) && currentSec >= 0
          ? (safeTotal > 0 ? Math.min(currentSec, safeTotal) : currentSec)
          : 0;
        const pct = safeTotal > 0 ? (safeCurrent / safeTotal) * 100 : 0;

        if (seekEl) {
          seekEl.value = String(Math.round(pct * 10));
          seekEl.style.setProperty('--seek-pct', `${pct.toFixed(2)}%`);
        }
        if (timeEl) {
          timeEl.textContent = `${formatVideoTime(safeCurrent)} / ${formatVideoTime(safeTotal)}`;
        }
      }

      function toggleFullscreen() {
        const fsEl = document.fullscreenElement || document.webkitFullscreenElement || null;
        if (fsEl === wrapper) {
          if (document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
          } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
          }
        } else if (wrapper.requestFullscreen) {
          wrapper.requestFullscreen().catch(() => {});
        } else if (wrapper.webkitRequestFullscreen) {
          wrapper.webkitRequestFullscreen();
        }
      }

      function syncFsUi() {
        if (!fsBtn) return;
        const fsEl = document.fullscreenElement || document.webkitFullscreenElement || null;
        const isThisFs = fsEl === wrapper;
        fsBtn.innerHTML = isThisFs ? ICON_FS_EXIT : ICON_FS_ENTER;
        fsBtn.setAttribute('aria-label', isThisFs ? 'Выйти из полноэкранного режима' : 'Во весь экран');
        fsBtn.title = isThisFs ? 'Свернуть' : 'Во весь экран';
      }

      const controller = {
        wrapper,
        togglePlay() {
          activeVideoController = controller;
          if (!isReady || !player) {
            pendingPlay = !pendingPlay;
            return;
          }
          try {
            const state = player.getPlayerState();
            if (state === window.YT.PlayerState.PLAYING || state === window.YT.PlayerState.BUFFERING) {
              player.pauseVideo();
            } else {
              player.playVideo();
            }
          } catch (e) {
            /* ignore */
          }
        },
        pause() {
          pendingPlay = false;
          if (!isReady || !player) return;
          try {
            const state = player.getPlayerState();
            if (state === window.YT.PlayerState.PLAYING || state === window.YT.PlayerState.BUFFERING) {
              player.pauseVideo();
            }
          } catch (e) {
            /* ignore */
          }
        },
        seekBy(deltaSeconds) {
          activeVideoController = controller;
          if (!isReady || !player) return;
          try {
            const cur = Number(player.getCurrentTime()) || 0;
            const dur = Number(player.getDuration()) || durationSec || 0;
            const next = dur > 0
              ? Math.max(0, Math.min(dur, cur + deltaSeconds))
              : Math.max(0, cur + deltaSeconds);
            player.seekTo(next, true);
            syncTimelineUi(next, dur);
          } catch (e) {
            /* ignore */
          }
        }
      };

      videoControllers.push(controller);
      if (!activeVideoController) {
        activeVideoController = controller;
      }

      /* Блокировка контекстного меню поверх видео */
      const onContextMenu = (evt) => {
        evt.preventDefault();
      };
      wrapper.addEventListener('contextmenu', onContextMenu);

      /* Прозрачный оверлей: 1 клик = Play/Pause, 2 клика = Fullscreen */
      if (overlayEl) {
        overlayEl.addEventListener('click', (evt) => {
          evt.preventDefault();
          activeVideoController = controller;
          if (clickTimer !== null) {
            window.clearTimeout(clickTimer);
            clickTimer = null;
          }
          clickTimer = window.setTimeout(() => {
            clickTimer = null;
            controller.togglePlay();
          }, 220);
        });

        overlayEl.addEventListener('dblclick', (evt) => {
          evt.preventDefault();
          activeVideoController = controller;
          if (clickTimer !== null) {
            window.clearTimeout(clickTimer);
            clickTimer = null;
          }
          toggleFullscreen();
        });
      }

      /* Кнопка Play / Pause */
      if (playBtn) {
        playBtn.addEventListener('click', () => {
          controller.togglePlay();
        });
      }

      /* Полоса перемотки */
      if (seekEl) {
        const startSeek = () => {
          isSeeking = true;
          activeVideoController = controller;
        };
        const endSeek = () => {
          isSeeking = false;
        };
        seekEl.addEventListener('pointerdown', startSeek);
        seekEl.addEventListener('mousedown', startSeek);
        seekEl.addEventListener('touchstart', startSeek, { passive: true });
        seekEl.addEventListener('pointerup', endSeek);
        seekEl.addEventListener('blur', endSeek);

        seekEl.addEventListener('input', () => {
          isSeeking = true;
          const pct = Math.max(0, Math.min(100, (Number(seekEl.value) || 0) / 10));
          seekEl.style.setProperty('--seek-pct', `${pct.toFixed(2)}%`);
          if (durationSec > 0 && timeEl) {
            const previewSec = (pct / 100) * durationSec;
            timeEl.textContent = `${formatVideoTime(previewSec)} / ${formatVideoTime(durationSec)}`;
          }
        });

        seekEl.addEventListener('change', () => {
          const pct = Math.max(0, Math.min(100, (Number(seekEl.value) || 0) / 10));
          if (isReady && player) {
            const dur = Number(player.getDuration()) || durationSec || 0;
            if (dur > 0) {
              const target = (pct / 100) * dur;
              try {
                player.seekTo(target, true);
              } catch (e) {
                /* ignore */
              }
              syncTimelineUi(target, dur);
            }
          }
          isSeeking = false;
        });
      }

      /* Кнопка Mute + слайдер громкости */
      if (muteBtn) {
        muteBtn.addEventListener('click', () => {
          activeVideoController = controller;
          if (!isReady || !player) return;
          try {
            if (player.isMuted() || Number(player.getVolume()) === 0) {
              player.unMute();
              const restoreVol = lastVolume > 0 ? lastVolume : 100;
              player.setVolume(restoreVol);
              syncVolumeUi(false, restoreVol);
            } else {
              const curVol = Number(player.getVolume()) || 100;
              if (curVol > 0) lastVolume = curVol;
              player.mute();
              syncVolumeUi(true, 0);
            }
          } catch (e) {
            /* ignore */
          }
        });
      }

      if (volumeEl) {
        volumeEl.style.setProperty('--vol-pct', '100%');
        volumeEl.addEventListener('input', () => {
          activeVideoController = controller;
          const val = Math.max(0, Math.min(100, Number(volumeEl.value) || 0));
          if (val > 0) lastVolume = val;
          syncVolumeUi(val === 0, val);
          if (!isReady || !player) return;
          try {
            if (val === 0) {
              player.mute();
            } else {
              if (player.isMuted()) player.unMute();
              player.setVolume(val);
            }
          } catch (e) {
            /* ignore */
          }
        });
      }

      /* Выбор скорости воспроизведения */
      if (speedEl) {
        speedEl.addEventListener('change', () => {
          activeVideoController = controller;
          const rate = Number(speedEl.value) || 1;
          if (!isReady || !player) return;
          try {
            player.setPlaybackRate(rate);
          } catch (e) {
            /* ignore */
          }
        });
      }

      /* Кнопка Fullscreen */
      const canFullscreen = Boolean(wrapper.requestFullscreen || wrapper.webkitRequestFullscreen);
      if (fsBtn) {
        if (!canFullscreen) {
          fsBtn.hidden = true;
        } else {
          fsBtn.addEventListener('click', () => {
            activeVideoController = controller;
            toggleFullscreen();
          });
        }
      }

      document.addEventListener('fullscreenchange', syncFsUi);
      document.addEventListener('webkitfullscreenchange', syncFsUi);

      /* Инициализация YouTube IFrame Player */
      loadYouTubeIframeApi().then((YT) => {
        if (destroyed || mountGen !== videoMountGeneration || !wrapper.isConnected) {
          return;
        }

        try {
          player = new YT.Player(hostEl.id, {
            videoId,
            playerVars: {
              controls: 0,
              rel: 0,
              modestbranding: 1,
              disablekb: 1,
              fs: 0,
              iv_load_policy: 3,
              playsinline: 1,
              origin: window.location.origin
            },
            events: {
              onReady(evt) {
                if (destroyed || mountGen !== videoMountGeneration) return;
                isReady = true;

                try {
                  const iframeEl = evt.target.getIframe();
                  if (iframeEl) {
                    iframeEl.setAttribute('title', videoTitle);
                    iframeEl.setAttribute('tabindex', '-1');
                    iframeEl.style.pointerEvents = 'none';
                    iframeEl.style.userSelect = 'none';
                  }
                } catch (e) {
                  /* ignore */
                }

                try {
                  durationSec = Number(evt.target.getDuration()) || 0;
                  const initVol = Number(evt.target.getVolume());
                  if (Number.isFinite(initVol) && initVol > 0) {
                    lastVolume = initVol;
                  }
                  syncVolumeUi(evt.target.isMuted(), Number.isFinite(initVol) ? initVol : 100);
                  syncTimelineUi(0, durationSec);

                  if (speedEl) {
                    const selectedRate = Number(speedEl.value) || 1;
                    if (selectedRate !== 1) {
                      evt.target.setPlaybackRate(selectedRate);
                    }
                  }

                  if (pendingPlay) {
                    pendingPlay = false;
                    evt.target.playVideo();
                  }
                } catch (e) {
                  /* ignore */
                }

                pollInterval = window.setInterval(() => {
                  if (destroyed || !isReady || !player || isSeeking) return;
                  try {
                    const cur = Number(player.getCurrentTime()) || 0;
                    const dur = Number(player.getDuration()) || durationSec || 0;
                    if (dur > 0) durationSec = dur;
                    syncTimelineUi(cur, dur);
                  } catch (e) {
                    /* ignore */
                  }
                }, 250);
              },
              onStateChange(evt) {
                if (destroyed || mountGen !== videoMountGeneration) return;
                const state = evt.data;

                if (state === YT.PlayerState.PLAYING) {
                  setPlayUi(true);
                  setOverlayVisible(false);
                  activeVideoController = controller;
                  videoControllers.forEach((other) => {
                    if (other !== controller) {
                      other.pause();
                    }
                  });
                } else if (state === YT.PlayerState.BUFFERING) {
                  setOverlayVisible(false);
                } else if (
                  state === YT.PlayerState.PAUSED ||
                  state === YT.PlayerState.ENDED ||
                  state === YT.PlayerState.UNSTARTED ||
                  state === YT.PlayerState.CUED
                ) {
                  setPlayUi(false);
                  setOverlayVisible(true);
                  if (state === YT.PlayerState.ENDED && durationSec > 0) {
                    syncTimelineUi(durationSec, durationSec);
                  }
                }
              }
            }
          });
        } catch (e) {
          /* ignore */
        }
      });

      activeVideoCleanups.push(() => {
        destroyed = true;
        if (pollInterval !== null) {
          window.clearInterval(pollInterval);
          pollInterval = null;
        }
        if (clickTimer !== null) {
          window.clearTimeout(clickTimer);
          clickTimer = null;
        }
        if (wmTimerId !== null) {
          window.clearTimeout(wmTimerId);
          wmTimerId = null;
        }
        if (wmObserver) {
          wmObserver.disconnect();
          wmObserver = null;
        }
        wrapper.removeEventListener('contextmenu', onContextMenu);
        document.removeEventListener('fullscreenchange', syncFsUi);
        document.removeEventListener('webkitfullscreenchange', syncFsUi);
        if (player && typeof player.destroy === 'function') {
          try {
            player.destroy();
          } catch (e) {
            /* ignore */
          }
          player = null;
        }
      });
    });
  }

  function renderYoutubeEmbedHtml(videoId, titleText) {
    videoPlayerSeq += 1;
    const hostId = `ytPlayerHost_${videoPlayerSeq}`;
    return `
      <div class="portal-video-wrap is-paused" data-yt-id="${escapeHtml(videoId)}" data-yt-title="${escapeHtml(titleText)}">
        <div class="portal-video-stage">
          <div id="${hostId}" class="portal-video-iframe-host"></div>
          <div class="portal-video-overlay" role="button" tabindex="0" aria-label="Воспроизвести или поставить на паузу">
            <span class="portal-video-center-play" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </span>
          </div>
        </div>
        <div class="portal-video-controls" role="group" aria-label="Управление видео">
          <button type="button" class="portal-vc-btn portal-vc-play-btn js-vc-play" aria-label="Воспроизвести" title="Воспроизвести (Пробел)">
            ${ICON_PLAY}
          </button>
          <div class="portal-vc-timeline">
            <input type="range" class="portal-vc-seek js-vc-seek" min="0" max="1000" step="1" value="0" aria-label="Позиция воспроизведения">
            <span class="portal-vc-time js-vc-time">00:00 / 00:00</span>
          </div>
          <div class="portal-vc-volume-group">
            <button type="button" class="portal-vc-btn js-vc-mute" aria-label="Выключить звук" title="Выключить звук">
              ${ICON_VOL_ON}
            </button>
            <input type="range" class="portal-vc-volume js-vc-volume" min="0" max="100" step="1" value="100" aria-label="Громкость">
          </div>
          <select class="portal-vc-speed js-vc-speed" aria-label="Скорость воспроизведения" title="Скорость воспроизведения">
            <option value="0.75">0.75x</option>
            <option value="1" selected>1x</option>
            <option value="1.25">1.25x</option>
            <option value="1.5">1.5x</option>
            <option value="2">2x</option>
          </select>
          <button type="button" class="portal-vc-btn js-vc-fs" aria-label="Во весь экран" title="Во весь экран">
            ${ICON_FS_ENTER}
          </button>
        </div>
      </div>
    `;
  }

  function renderExpertReviewHtml(sub) {
    if (!sub) return '';
    const comment = String(sub.expert_comment || '').trim();
    const videoUrl = String(sub.expert_video_url || '').trim();
    const points = Number(sub.points_awarded) || 0;

    if (!comment && !videoUrl && points <= 0) {
      return '';
    }

    const ytId = extractYoutubeId(videoUrl);
    const cleanLink = safeHref(videoUrl);

    let videoSection = '';
    if (ytId) {
      videoSection = renderYoutubeEmbedHtml(ytId, 'Видеоразбор от Артема');
    } else if (cleanLink) {
      videoSection = `
        <div class="portal-review-video-actions">
          <a href="${escapeHtml(cleanLink)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
            <span>Смотреть видеоразбор</span>
            <span class="btn-circle" aria-hidden="true">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                <path d="M7 17L17 7M17 7H8M17 7V16"/>
              </svg>
            </span>
          </a>
        </div>
      `;
    }

    return `
      <section class="portal-review-card" aria-label="Разбор от эксперта">
        <div class="portal-review-head">
          <div>
            <span class="kicker" style="margin-bottom:4px;">РАЗБОР ОТ ЭКСПЕРТА</span>
            <h3 class="portal-review-title">Комментарий Артема</h3>
          </div>
          ${points > 0 ? `<span class="portal-points-badge">+${points} очк. в лидерборд</span>` : ''}
        </div>
        ${comment ? `<p class="portal-review-text">${escapeHtml(comment)}</p>` : ''}
        ${videoSection}
      </section>
    `;
  }

  function renderSubmittedFilesSection(sub) {
    if (!sub) return '';
    const files = Array.isArray(sub.files) ? sub.files.filter((f) => f && f.key) : [];
    const extUrl = safeHref(sub.external_url);
    const comment = String(sub.comment || '').trim();
    const updatedStr = formatDate(sub.updated_at);

    if (!files.length && !extUrl && !comment) {
      return '';
    }

    const filesHtml = files.length
      ? `
        <div class="portal-files-list">
          ${files.map((f) => `
            <div class="portal-file-row">
              <div class="portal-file-info">
                <span class="portal-file-name" title="${escapeHtml(f.name || '')}">${escapeHtml(f.name || 'Файл')}</span>
                <span class="portal-file-size">${escapeHtml(formatFileSize(f.size))}</span>
              </div>
              <div class="portal-file-actions">
                <button
                  type="button"
                  class="portal-file-btn js-download-file"
                  data-submission-id="${escapeHtml(sub.id)}"
                  data-file-key="${escapeHtml(f.key)}"
                >
                  Скачать
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      `
      : '';

    const metaParts = [];
    if (extUrl) {
      metaParts.push(`<div><strong>Внешняя ссылка:</strong> <a href="${escapeHtml(extUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(sub.external_url)}</a></div>`);
    }
    if (comment) {
      metaParts.push(`<div><strong>Ваш комментарий:</strong> ${escapeHtml(comment)}</div>`);
    }

    return `
      <div class="portal-submitted-box">
        <div class="portal-submitted-head">
          <span class="portal-submitted-label">Отправленные материалы</span>
          ${updatedStr ? `<span class="portal-submitted-date">Обновлено: ${escapeHtml(updatedStr)}</span>` : ''}
        </div>
        ${filesHtml}
        ${metaParts.length ? `<div class="portal-submitted-meta">${metaParts.join('')}</div>` : ''}
      </div>
    `;
  }

  function renderModuleAssetsHtml(assets) {
    if (!Array.isArray(assets) || !assets.length) return '';
    const validAssets = assets.filter((item) => item && safeHref(item.url));
    if (!validAssets.length) return '';

    return `
      <div class="portal-module-assets">
        ${validAssets.map((item) => `
          <a href="${escapeHtml(safeHref(item.url))}" target="_blank" rel="noopener noreferrer" class="portal-asset-link">
            <span>${escapeHtml(item.title || 'Материал модуля')}</span>
          </a>
        `).join('')}
      </div>
    `;
  }

  function renderPendingFilesList() {
    const container = document.getElementById('hwFilesSelectionList');
    if (!container) return;

    const totalCount = keptExistingFiles.length + pendingFiles.length;
    if (totalCount === 0) {
      container.innerHTML = '';
      return;
    }

    const keptHtml = keptExistingFiles.map((f, idx) => `
      <div class="portal-file-row">
        <div class="portal-file-info">
          <span class="portal-file-name" title="${escapeHtml(f.name)}">${escapeHtml(f.name)}</span>
          <span class="portal-file-size">${escapeHtml(formatFileSize(f.size))} · уже загружен</span>
        </div>
        <div class="portal-file-actions">
          <button
            type="button"
            class="portal-file-btn is-danger js-remove-kept"
            data-index="${idx}"
            ${isUploading ? 'disabled' : ''}
          >
            Убрать
          </button>
        </div>
      </div>
    `).join('');

    const newHtml = pendingFiles.map((file, idx) => `
      <div class="portal-file-row">
        <div class="portal-file-info">
          <span class="portal-file-name" title="${escapeHtml(file.name)}">${escapeHtml(file.name)}</span>
          <span class="portal-file-size">${escapeHtml(formatFileSize(file.size))} · к загрузке</span>
        </div>
        <div class="portal-file-actions">
          <button
            type="button"
            class="portal-file-btn is-danger js-remove-pending"
            data-index="${idx}"
            ${isUploading ? 'disabled' : ''}
          >
            Удалить
          </button>
        </div>
      </div>
    `).join('');

    container.innerHTML = keptHtml + newHtml;
  }

  function renderModuleDetail(mod) {
    cleanupActiveVideos();

    if (!mod) {
      moduleDetailHost.innerHTML = `
        <div class="portal-card portal-detail-placeholder">
          <p class="portal-muted">Выберите модуль в списке, чтобы посмотреть видеоразбор и задание.</p>
        </div>
      `;
      return;
    }

    if (!mod.is_open) {
      const blockNum = Number(mod.block_num) || 0;
      const modNumLabel = blockNum > 0
        ? `Блок ${blockNum} · Модуль ${mod.order_num || 1}`
        : `Модуль ${mod.order_num || 1}`;
      moduleDetailHost.innerHTML = `
        <div class="portal-detail-stack">
          <button type="button" id="mobileBackBtn" class="portal-mobile-back">
            &larr; К списку модулей
          </button>

          <div class="portal-card portal-locked-card" role="status">
            <div class="portal-locked-icon" aria-hidden="true">
              ${ICON_LOCK_LG}
            </div>
            <div class="portal-detail-badges portal-locked-badges">
              <span class="portal-module-num">${escapeHtml(modNumLabel)}</span>
              ${mod.expected_type ? `<span class="portal-type-badge">${escapeHtml(mod.expected_type)}</span>` : ''}
              <span class="portal-status-badge is-locked">${ICON_LOCK}<span>Закрыт</span></span>
            </div>
            <h2 class="portal-detail-title">${escapeHtml(mod.title || 'Без названия')}</h2>
            <p class="portal-muted portal-locked-desc">Этот модуль откроется по расписанию потока.</p>
          </div>
        </div>
      `;

      const mobileBackBtn = document.getElementById('mobileBackBtn');
      if (mobileBackBtn) {
        mobileBackBtn.addEventListener('click', () => {
          modulesNavList.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
      return;
    }

    const sub = mod.submission || null;
    const status = getStatusMeta(sub);
    const blockNum = Number(mod.block_num) || 0;
    const modNumLabel = blockNum > 0
      ? `Блок ${blockNum} · Модуль ${mod.order_num || 1}`
      : `Модуль ${mod.order_num || 1}`;
    const ytId = extractYoutubeId(mod.youtube_url);
    const taskText = String(mod.task_text || '').trim();
    const isAccepted = status.code === 'accepted';
    const submitBtnText = sub ? 'Обновить отправку' : 'Отправить на проверку';

    const videoCardHtml = ytId
      ? `
        <div class="portal-card">
          <h3 class="portal-section-heading">Видеоразбор</h3>
          ${renderYoutubeEmbedHtml(ytId, mod.title || 'Видеоразбор модуля')}
        </div>
      `
      : '';

    const taskCardHtml = (taskText || (Array.isArray(mod.assets) && mod.assets.length))
      ? `
        <div class="portal-card">
          <h3 class="portal-section-heading">Описание задания</h3>
          ${taskText ? `<p class="portal-task-text">${escapeHtml(taskText)}</p>` : '<p class="portal-muted">Описание задания не указано.</p>'}
          ${renderModuleAssetsHtml(mod.assets)}
        </div>
      `
      : '';

    const reviewCardHtml = renderExpertReviewHtml(sub);
    const submittedSectionHtml = renderSubmittedFilesSection(sub);

    const formOrAcceptedHtml = isAccepted
      ? `
        <div class="portal-accepted-banner" role="status">
          <span class="portal-accepted-icon" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8">
              <path d="M20 6L9 17l-5-5"/>
            </svg>
          </span>
          <span>Задание принято</span>
        </div>
      `
      : `
        <form id="hwSubmitForm" class="portal-hw-form" novalidate>
          <div class="portal-field">
            <label class="portal-label" for="hwFileInput">Файлы задания (до 4 файлов)</label>
            <div id="hwDropzone" class="portal-dropzone">
              <input
                type="file"
                id="hwFileInput"
                class="portal-file-input"
                multiple
                accept=".ld,.ldx,.vcr,.png,.jpg,.jpeg,.webp,.zip"
              >
              <span class="portal-dropzone-title">Выберите файлы или перетащите их сюда</span>
              <span class="portal-dropzone-sub">Форматы: .ld, .ldx, .vcr, .png, .jpg, .jpeg, .webp, .zip (до 300 МБ на файл)</span>
            </div>
            <div id="hwFilesSelectionList" class="portal-files-list"></div>
          </div>

          <div class="portal-field">
            <label class="portal-label" for="hwExternalUrl">Ссылка на внешний диск (если реплей больше 300 МБ)</label>
            <input
              type="url"
              id="hwExternalUrl"
              class="portal-input"
              placeholder="https://disk.yandex.ru/... или https://drive.google.com/..."
              value="${escapeHtml(sub && sub.external_url ? sub.external_url : '')}"
            >
          </div>

          <div class="portal-field">
            <label class="portal-label" for="hwComment">Комментарий для Артема</label>
            <textarea
              id="hwComment"
              class="portal-textarea"
              placeholder="Укажите трассу, автомобиль, время круга или вопросы по сессии..."
            >${escapeHtml(sub && sub.comment ? sub.comment : '')}</textarea>
          </div>

          <div id="hwUploadProgress" class="portal-upload-progress" hidden>
            <div class="portal-progress-top">
              <span id="hwProgressName" class="portal-progress-name">Подготовка загрузки...</span>
              <span id="hwProgressPct" class="portal-progress-pct">0%</span>
            </div>
            <div class="portal-progress-track">
              <div id="hwProgressBar" class="portal-progress-bar"></div>
            </div>
          </div>

          <div id="hwFormError" class="portal-alert is-error" role="alert" hidden></div>

          <div class="portal-form-actions">
            <button type="submit" id="hwSubmitBtn" class="btn btn-primary">
              <span>${escapeHtml(submitBtnText)}</span>
              <span class="btn-circle" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7V16"/>
                </svg>
              </span>
            </button>
          </div>
        </form>
      `;

    moduleDetailHost.innerHTML = `
      <div class="portal-detail-stack">
        <button type="button" id="mobileBackBtn" class="portal-mobile-back">
          &larr; К списку модулей
        </button>

        <div class="portal-card portal-detail-header">
          <div class="portal-detail-badges">
            <span class="portal-module-num">${escapeHtml(modNumLabel)}</span>
            ${mod.expected_type ? `<span class="portal-type-badge">${escapeHtml(mod.expected_type)}</span>` : ''}
            <span class="portal-status-badge ${status.cls}">${escapeHtml(status.label)}</span>
          </div>
          <h2 class="portal-detail-title">${escapeHtml(mod.title || 'Без названия')}</h2>
        </div>

        ${videoCardHtml}
        ${taskCardHtml}
        ${reviewCardHtml}

        <section class="portal-card portal-submission-card" aria-label="Сдача задания">
          <h3 class="portal-section-heading" style="margin-bottom:0;">Сдача задания</h3>
          ${submittedSectionHtml}
          ${formOrAcceptedHtml}
        </section>
      </div>
    `;

    bindModuleDetailEvents(mod);
    renderPendingFilesList();
    mountLockedVideoPlayers(moduleDetailHost, currentData && currentData.participant);
  }

  function showFormError(message) {
    const el = document.getElementById('hwFormError');
    if (!el) return;
    if (!message) {
      el.textContent = '';
      el.hidden = true;
      return;
    }
    el.textContent = message;
    el.hidden = false;
  }

  function setUploadProgress(visible, label, percent) {
    const wrap = document.getElementById('hwUploadProgress');
    const nameEl = document.getElementById('hwProgressName');
    const pctEl = document.getElementById('hwProgressPct');
    const barEl = document.getElementById('hwProgressBar');
    if (!wrap || !nameEl || !pctEl || !barEl) return;

    wrap.hidden = !visible;
    if (visible) {
      const clamped = Math.max(0, Math.min(100, Math.round(percent)));
      nameEl.textContent = label || 'Загрузка...';
      pctEl.textContent = `${clamped}%`;
      barEl.style.width = `${clamped}%`;
    }
  }

  function addSelectedFiles(fileList) {
    showFormError('');
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;

    const errors = [];
    for (const file of incoming) {
      const totalNow = keptExistingFiles.length + pendingFiles.length;
      if (totalNow >= MAX_FILES) {
        errors.push(`Можно прикрепить не более ${MAX_FILES} файлов.`);
        break;
      }

      const ext = getFileExtension(file.name);
      if (!ALLOWED_EXTENSIONS.has(ext)) {
        errors.push(`Файл «${file.name}»: неподдерживаемый формат. Разрешены .ld, .ldx, .vcr, .png, .jpg, .jpeg, .webp, .zip.`);
        continue;
      }

      if (file.size <= 0) {
        errors.push(`Файл «${file.name}» пустой.`);
        continue;
      }

      if (file.size > MAX_FILE_BYTES) {
        errors.push(`Файл «${file.name}» превышает лимит 300 МБ. Загрузите его на внешний диск и укажите ссылку ниже.`);
        continue;
      }

      const duplicate = pendingFiles.some((f) => f.name === file.name && f.size === file.size);
      if (!duplicate) {
        pendingFiles.push(file);
      }
    }

    renderPendingFilesList();
    if (errors.length) {
      showFormError(errors.join(' '));
    }
  }

  function uploadFileToS3(uploadUrl, file, contentType, onProgress) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', uploadUrl, true);
      xhr.setRequestHeader('Content-Type', contentType);

      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable && evt.total > 0) {
          onProgress((evt.loaded / evt.total) * 100);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress(100);
          resolve();
        } else {
          reject(new Error(`Ошибка хранилища S3 (HTTP ${xhr.status}). Попробуйте повторить отправку.`));
        }
      };

      xhr.onerror = () => {
        reject(new Error('Сетевая ошибка или блокировка CORS при загрузке файла в хранилище. Проверьте интернет и попробуйте снова.'));
      };

      xhr.ontimeout = () => {
        reject(new Error('Превышено время ожидания загрузки файла. Попробуйте снова.'));
      };

      xhr.send(file);
    });
  }

  async function requestUploadUrl(moduleId, file) {
    const resp = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'portal_upload_url',
        token: currentToken,
        module_id: moduleId,
        filename: file.name,
        size: file.size,
        content_type: file.type || 'application/octet-stream'
      })
    });

    let data = {};
    try {
      data = await resp.json();
    } catch (e) {
      data = {};
    }

    if (resp.status === 403) {
      throw new Error('Доступ по токену недействителен. Войдите в кабинет заново.');
    }
    if (!resp.ok || !data.ok || !data.upload_url || !data.file_key) {
      throw new Error(data.error || `Не удалось получить ссылку загрузки (HTTP ${resp.status}).`);
    }

    return {
      upload_url: data.upload_url,
      file_key: data.file_key,
      content_type: data.content_type || 'application/octet-stream'
    };
  }

  async function handleDownloadFile(btn) {
    const submissionId = btn.getAttribute('data-submission-id') || '';
    const fileKey = btn.getAttribute('data-file-key') || '';
    if (!submissionId || !fileKey || !currentToken) return;

    /* Safari-safe: открываем вкладку синхронно в обработчике клика до fetch */
    const popup = window.open('', '_blank');
    const prevText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Открываем...';

    try {
      const url =
        `${API_BASE}?action=portal_file_url` +
        `&token=${encodeURIComponent(currentToken)}` +
        `&submission_id=${encodeURIComponent(submissionId)}` +
        `&file_key=${encodeURIComponent(fileKey)}`;

      const resp = await fetch(url, { method: 'GET' });
      let data = {};
      try {
        data = await resp.json();
      } catch (e) {
        data = {};
      }

      if (!resp.ok || !data.url) {
        throw new Error(data.error || 'Не удалось получить ссылку на скачивание файла.');
      }

      if (popup && !popup.closed) {
        popup.location.href = data.url;
      } else {
        window.location.href = data.url;
      }
    } catch (err) {
      if (popup && !popup.closed) {
        popup.close();
      }
      showNotice(err.message || 'Ошибка при скачивании файла.', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = prevText;
    }
  }

  async function handleSubmitHomework(mod, evt) {
    evt.preventDefault();
    if (isUploading) return;

    showFormError('');
    const externalUrlInput = document.getElementById('hwExternalUrl');
    const commentInput = document.getElementById('hwComment');
    const submitBtn = document.getElementById('hwSubmitBtn');
    const fileInput = document.getElementById('hwFileInput');

    const externalUrl = String(externalUrlInput ? externalUrlInput.value : '').trim();
    const comment = String(commentInput ? commentInput.value : '').trim();

    if (externalUrl && !safeHref(externalUrl)) {
      showFormError('Укажите корректную ссылку, начинающуюся с https:// или http://');
      return;
    }

    if (keptExistingFiles.length === 0 && pendingFiles.length === 0 && !externalUrl && !comment) {
      showFormError('Прикрепите хотя бы один файл, добавьте ссылку на внешний диск или напишите комментарий.');
      return;
    }

    if (keptExistingFiles.length + pendingFiles.length > MAX_FILES) {
      showFormError(`Максимум ${MAX_FILES} файла в одной отправке.`);
      return;
    }

    isUploading = true;
    if (submitBtn) submitBtn.disabled = true;
    if (fileInput) fileInput.disabled = true;
    if (externalUrlInput) externalUrlInput.disabled = true;
    if (commentInput) commentInput.disabled = true;
    renderPendingFilesList();

    try {
      const uploadedFiles = [];
      const totalNew = pendingFiles.length;

      for (let i = 0; i < totalNew; i += 1) {
        const file = pendingFiles[i];
        const prefix = `Файл ${i + 1} из ${totalNew}: ${file.name}`;
        setUploadProgress(true, `${prefix} (получаем ссылку...)`, 0);

        const uploadMeta = await requestUploadUrl(mod.id, file);

        await uploadFileToS3(uploadMeta.upload_url, file, uploadMeta.content_type, (pct) => {
          setUploadProgress(true, `Загрузка (${i + 1}/${totalNew}): ${file.name}`, pct);
        });

        uploadedFiles.push({
          key: uploadMeta.file_key,
          name: file.name,
          size: file.size
        });
      }

      setUploadProgress(true, 'Сохраняем отправку задания...', 100);

      const finalFiles = [...keptExistingFiles, ...uploadedFiles];
      const submitResp = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'portal_submit_hw',
          token: currentToken,
          module_id: mod.id,
          comment: comment,
          external_url: externalUrl,
          files: finalFiles
        })
      });

      let submitData = {};
      try {
        submitData = await submitResp.json();
      } catch (e) {
        submitData = {};
      }

      if (!submitResp.ok || !submitData.ok) {
        throw new Error(submitData.error || `Не удалось сохранить задание (HTTP ${submitResp.status}).`);
      }

      pendingFiles = [];
      isUploading = false;
      await fetchPortalData(currentToken, { silent: true });
      showNotice('Задание отправлено на проверку.', 'success');
    } catch (err) {
      isUploading = false;
      setUploadProgress(false, '', 0);
      if (submitBtn) submitBtn.disabled = false;
      if (fileInput) fileInput.disabled = false;
      if (externalUrlInput) externalUrlInput.disabled = false;
      if (commentInput) commentInput.disabled = false;
      renderPendingFilesList();

      const msg = err && err.message
        ? err.message
        : 'Не удалось отправить задание. Проверьте соединение с интернетом и попробуйте снова.';
      showFormError(msg);
      showNotice(msg, 'error');
    }
  }

  function bindModuleDetailEvents(mod) {
    const mobileBackBtn = document.getElementById('mobileBackBtn');
    if (mobileBackBtn) {
      mobileBackBtn.addEventListener('click', () => {
        modulesNavList.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    moduleDetailHost.querySelectorAll('.js-download-file').forEach((btn) => {
      btn.addEventListener('click', () => handleDownloadFile(btn));
    });

    const fileInput = document.getElementById('hwFileInput');
    const dropzone = document.getElementById('hwDropzone');
    const filesListEl = document.getElementById('hwFilesSelectionList');
    const form = document.getElementById('hwSubmitForm');

    if (fileInput) {
      fileInput.addEventListener('change', () => {
        if (fileInput.files && fileInput.files.length) {
          addSelectedFiles(fileInput.files);
          fileInput.value = '';
        }
      });
    }

    if (dropzone) {
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('is-dragover');
      });
      dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('is-dragover');
      });
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('is-dragover');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
          addSelectedFiles(e.dataTransfer.files);
        }
      });
    }

    if (filesListEl) {
      filesListEl.addEventListener('click', (e) => {
        const target = e.target;
        if (!(target instanceof HTMLElement)) return;
        if (isUploading) return;

        if (target.classList.contains('js-remove-pending')) {
          const idx = Number(target.getAttribute('data-index'));
          if (Number.isInteger(idx) && idx >= 0 && idx < pendingFiles.length) {
            pendingFiles.splice(idx, 1);
            renderPendingFilesList();
          }
        } else if (target.classList.contains('js-remove-kept')) {
          const idx = Number(target.getAttribute('data-index'));
          if (Number.isInteger(idx) && idx >= 0 && idx < keptExistingFiles.length) {
            keptExistingFiles.splice(idx, 1);
            renderPendingFilesList();
          }
        }
      });
    }

    if (form) {
      form.addEventListener('submit', (evt) => handleSubmitHomework(mod, evt));
    }
  }

  function renderMaterials(materials) {
    const items = Array.isArray(materials) ? materials : [];
    if (!items.length) {
      if (materialsAccessNote) materialsAccessNote.hidden = true;
      materialsEmpty.hidden = false;
      materialsGrid.hidden = true;
      materialsGrid.innerHTML = '';
      return;
    }

    if (materialsAccessNote) materialsAccessNote.hidden = false;
    materialsEmpty.hidden = true;
    materialsGrid.hidden = false;

    const sorted = [...items].sort((a, b) => {
      const orderDiff = (Number(a.order_num) || 0) - (Number(b.order_num) || 0);
      if (orderDiff !== 0) return orderDiff;
      return String(a.title || '').localeCompare(String(b.title || ''), 'ru');
    });

    materialsGrid.innerHTML = sorted.map((mat) => {
      const link = safeHref(mat.url);
      const btnHtml = link
        ? `
          <a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
            <span>Открыть</span>
            <span class="btn-circle" aria-hidden="true">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                <path d="M7 17L17 7M17 7H8M17 7V16"/>
              </svg>
            </span>
          </a>
        `
        : '<span class="portal-muted">Ссылка пока не добавлена</span>';

      return `
        <article class="portal-material-card">
          <div>
            <h3 class="portal-material-title">${escapeHtml(mat.title || 'Материал')}</h3>
            ${mat.description ? `<p class="portal-material-desc">${escapeHtml(mat.description)}</p>` : ''}
          </div>
          <div class="portal-material-footer">
            ${btnHtml}
          </div>
        </article>
      `;
    }).join('');
  }

  function selectModule(moduleId, options = {}) {
    if (isUploading) return;
    activeModuleId = moduleId;
    const modules = Array.isArray(currentData && currentData.modules) ? currentData.modules : [];
    const mod = modules.find((m) => m.id === activeModuleId)
      || modules.find((m) => Boolean(m.is_open))
      || modules[0]
      || null;
    if (mod) {
      activeModuleId = mod.id;
    }

    renderModulesNav(modules);
    initActiveModuleFormState(mod);
    renderModuleDetail(mod);

    if (options.scrollToDetail && window.innerWidth < 960) {
      moduleDetailHost.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderPortal(data) {
    const sortedModules = sortModules(Array.isArray(data.modules) ? data.modules : []);
    currentData = {
      participant: data.participant || {},
      modules: sortedModules,
      materials: Array.isArray(data.materials) ? data.materials : []
    };

    renderHeader(currentData.participant);
    renderMaterials(currentData.materials);

    if (sortedModules.length) {
      const exists = sortedModules.some((m) => m.id === activeModuleId);
      if (!exists) {
        const firstOpen = sortedModules.find((m) => Boolean(m.is_open));
        activeModuleId = firstOpen ? firstOpen.id : sortedModules[0].id;
      }
      selectModule(activeModuleId, { scrollToDetail: false });
    } else {
      activeModuleId = '';
      renderModulesNav([]);
      renderModuleDetail(null);
    }

    switchTab(activeTab);
    showView('portal');
  }

  async function fetchPortalData(token, options = {}) {
    const cleanToken = String(token || '').trim();
    if (!cleanToken) {
      showView('auth');
      return false;
    }

    if (!options.silent) {
      showView('loading');
    }
    clearAuthError();

    try {
      const url = `${API_BASE}?action=portal_data&token=${encodeURIComponent(cleanToken)}`;
      const resp = await fetch(url, { method: 'GET' });
      let data = {};
      try {
        data = await resp.json();
      } catch (e) {
        data = {};
      }

      if (resp.status === 403 || resp.status === 401) {
        cleanupActiveVideos();
        clearStoredToken();
        currentToken = '';
        currentData = null;
        showView('auth');
        showAuthError('Неверный или неактивный токен доступа. Проверьте ссылку или напишите в поддержку.');
        return false;
      }

      if (!resp.ok || !data.participant) {
        throw new Error(data.error || `Ошибка сервера (HTTP ${resp.status}).`);
      }

      currentToken = cleanToken;
      saveToken(cleanToken);
      renderPortal(data);
      return true;
    } catch (err) {
      if (options.silent && currentData) {
        showNotice(err.message || 'Не удалось обновить данные кабинета.', 'error');
        return false;
      }
      showView('auth');
      showAuthError(err.message || 'Не удалось подключиться к серверу. Проверьте интернет и попробуйте снова.');
      return false;
    }
  }

  /* Обработчики событий */
  authForm.addEventListener('submit', async (evt) => {
    evt.preventDefault();
    const entered = String(tokenInput.value || '').trim();
    if (!entered) {
      showAuthError('Введите персональный токен доступа.');
      tokenInput.focus();
      return;
    }
    authSubmitBtn.disabled = true;
    await fetchPortalData(entered);
    authSubmitBtn.disabled = false;
  });

  logoutBtn.addEventListener('click', () => {
    if (isUploading) return;
    cleanupActiveVideos();
    clearStoredToken();
    currentToken = '';
    currentData = null;
    activeModuleId = '';
    activeTab = 'program';
    keptExistingFiles = [];
    pendingFiles = [];
    tokenInput.value = '';
    showNotice('');
    clearAuthError();
    showView('auth');
  });

  refreshBtn.addEventListener('click', async () => {
    if (!currentToken || isUploading) return;
    const prevText = refreshBtn.textContent;
    refreshBtn.disabled = true;
    refreshBtn.textContent = 'Обновляем...';
    const ok = await fetchPortalData(currentToken, { silent: true });
    refreshBtn.disabled = false;
    refreshBtn.textContent = prevText;
    if (ok) {
      showNotice('Данные кабинета обновлены.', 'success');
    }
  });

  tabBtnProgram.addEventListener('click', () => switchTab('program'));
  tabBtnMaterials.addEventListener('click', () => switchTab('materials'));

  modulesNavList.addEventListener('click', (evt) => {
    const btn = evt.target instanceof Element ? evt.target.closest('.portal-module-btn') : null;
    if (!btn) return;
    const modId = btn.getAttribute('data-module-id') || '';
    if (modId && modId !== activeModuleId) {
      selectModule(modId, { scrollToDetail: true });
    } else if (modId && window.innerWidth < 960) {
      moduleDetailHost.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  /* Горячие клавиши видеоплеера (Space, ArrowLeft, ArrowRight) вне полей ввода */
  document.addEventListener('keydown', (evt) => {
    if (portalSection.hidden || activeTab !== 'program' || !activeVideoController) return;
    if (evt.ctrlKey || evt.metaKey || evt.altKey) return;

    const target = evt.target;
    if (target instanceof HTMLElement) {
      const tag = target.tagName;
      if (tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
        return;
      }
      if (tag === 'INPUT') {
        const inputType = String(target.getAttribute('type') || 'text').toLowerCase();
        if (inputType !== 'range') {
          return;
        }
      }
    }

    const isSpace = evt.code === 'Space' || evt.key === ' ';
    if (isSpace) {
      if (
        target instanceof HTMLElement &&
        (target.tagName === 'BUTTON' || target.tagName === 'A') &&
        !target.closest('.portal-video-wrap')
      ) {
        return;
      }
      evt.preventDefault();
      activeVideoController.togglePlay();
    } else if (evt.key === 'ArrowLeft') {
      evt.preventDefault();
      activeVideoController.seekBy(-5);
    } else if (evt.key === 'ArrowRight') {
      evt.preventDefault();
      activeVideoController.seekBy(5);
    }
  });

  /* Инициализация */
  const urlToken = extractAndCleanTokenFromUrl();
  const initialToken = urlToken || loadStoredToken();
  if (initialToken) {
    saveToken(initialToken);
    fetchPortalData(initialToken);
  } else {
    showView('auth');
  }
})();
