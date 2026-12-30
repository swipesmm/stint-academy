(() => {
  const API_URL = 'https://functions.yandexcloud.net/d4ejp67aftq29hjcdf7q';
  const STORAGE_KEY = 'stint_admin_key';
  const MODE_STORAGE_KEY = 'stint_admin_mode';
  const PARTNER_PAYOUT_RATE = 3000;
  const PORTAL_BASE_URL = 'https://stintacademy.ru/portal.html?token=';

  const MODE_TABS = {
    business: ['leads', 'coaching', 'promos', 'partners'],
    lms: ['participants', 'homeworks', 'modules', 'materials', 'leaderboard']
  };

  const ALL_PLAN_KEYS = ['base', 'setups', 'engineer'];

  const PLAN_LABELS = {
    base: 'Базовый',
    setups: 'Сетапы +',
    engineer: 'Личный инженер'
  };

  const DEFAULT_EXPECTED_TYPES = [
    'Телеметрия MoTeC + реплей',
    'Телеметрия MoTeC',
    'Хотлап (лидерборд)',
    'Скрин онлайн-гонки',
    'Текстовый отчет / тест'
  ];

  const STATUS_ITEMS = [
    { value: 'all', label: 'Все', dotClass: '' },
    { value: 'В работе', label: 'В работе', dotClass: 'in_work' },
    { value: 'Оплачено', label: 'Оплачено', dotClass: 'paid' },
    { value: 'Подтверждено', label: 'Подтверждено', dotClass: 'confirmed' },
    { value: 'Не оплачено', label: 'Не оплачено', dotClass: 'unpaid' },
    { value: 'Возврат', label: 'Возврат', dotClass: 'refund' }
  ];

  const EDITABLE_STATUSES = STATUS_ITEMS.filter((item) => item.value !== 'all');
  const VALID_STATUSES = EDITABLE_STATUSES.map((item) => item.value);
  const STATUS_DOT_MAP = Object.fromEntries(EDITABLE_STATUSES.map((item) => [item.value, item.dotClass]));

  const HW_STATUS_ITEMS = [
    { value: 'all', label: 'Все' },
    { value: 'На проверке', label: 'На проверке' },
    { value: 'На доработку', label: 'На доработку' },
    { value: 'Принято', label: 'Принято' }
  ];
  const HW_EDITABLE_STATUSES = HW_STATUS_ITEMS.filter((item) => item.value !== 'all');

  // DOM-элементы
  const loginSection = document.getElementById('loginSection');
  const loadingSection = document.getElementById('loadingSection');
  const dashboardSection = document.getElementById('dashboardSection');
  const headerActions = document.getElementById('headerActions');

  const loginForm = document.getElementById('loginForm');
  const adminKeyInput = document.getElementById('adminKeyInput');
  const loginSubmitBtn = document.getElementById('loginSubmitBtn');
  const loginError = document.getElementById('loginError');

  const refreshBtn = document.getElementById('refreshBtn');
  const logoutBtn = document.getElementById('logoutBtn');

  const modeButtons = Array.from(document.querySelectorAll('.admin-mode-btn'));
  const modePendingBadge = document.getElementById('modePendingBadge');
  const businessKpiGrid = document.getElementById('businessKpiGrid');
  const lmsSummaryBar = document.getElementById('lmsSummaryBar');
  const lmsKpiActiveStudents = document.getElementById('lmsKpiActiveStudents');
  const lmsKpiPendingHw = document.getElementById('lmsKpiPendingHw');
  const lmsKpiOpenModules = document.getElementById('lmsKpiOpenModules');

  const kpiTotalLeads = document.getElementById('kpiTotalLeads');
  const kpiTotalSub = document.getElementById('kpiTotalSub');
  const kpiPaidConfirmed = document.getElementById('kpiPaidConfirmed');
  const kpiRevenueSub = document.getElementById('kpiRevenueSub');
  const kpiPartnerPayouts = document.getElementById('kpiPartnerPayouts');
  const kpiPartnerSub = document.getElementById('kpiPartnerSub');
  const kpiPartnerRequests = document.getElementById('kpiPartnerRequests');

  const tabCountLeads = document.getElementById('tabCountLeads');
  const tabCountCoaching = document.getElementById('tabCountCoaching');
  const tabCountPromos = document.getElementById('tabCountPromos');
  const tabCountPartners = document.getElementById('tabCountPartners');
  const tabCountParticipants = document.getElementById('tabCountParticipants');
  const tabCountHomeworks = document.getElementById('tabCountHomeworks');
  const tabCountModules = document.getElementById('tabCountModules');
  const tabCountMaterials = document.getElementById('tabCountMaterials');
  const tabCountLeaderboard = document.getElementById('tabCountLeaderboard');
  const tabButtons = Array.from(document.querySelectorAll('.admin-tab-pill'));
  const tabPanels = {
    leads: document.getElementById('tabPanelLeads'),
    coaching: document.getElementById('tabPanelCoaching'),
    promos: document.getElementById('tabPanelPromos'),
    partners: document.getElementById('tabPanelPartners'),
    participants: document.getElementById('tabPanelParticipants'),
    homeworks: document.getElementById('tabPanelHomeworks'),
    modules: document.getElementById('tabPanelModules'),
    materials: document.getElementById('tabPanelMaterials'),
    leaderboard: document.getElementById('tabPanelLeaderboard')
  };

  const leadSearchInput = document.getElementById('leadSearchInput');
  const leadPromoFilter = document.getElementById('leadPromoFilter');
  const exportCsvBtn = document.getElementById('exportCsvBtn');
  const leadStatusPills = document.getElementById('leadStatusPills');
  const leadsTableWrap = document.getElementById('leadsTableWrap');
  const leadsTableBody = document.getElementById('leadsTableBody');
  const leadsEmpty = document.getElementById('leadsEmpty');

  const coachingSearchInput = document.getElementById('coachingSearchInput');
  const coachingStatusPills = document.getElementById('coachingStatusPills');
  const coachingTableWrap = document.getElementById('coachingTableWrap');
  const coachingTableBody = document.getElementById('coachingTableBody');
  const coachingEmpty = document.getElementById('coachingEmpty');

  const createPromoForm = document.getElementById('createPromoForm');
  const promoCodeInput = document.getElementById('promoCodeInput');
  const promoOwnerInput = document.getElementById('promoOwnerInput');
  const promoDiscountTypeSelect = document.getElementById('promoDiscountTypeSelect');
  const promoDiscountLabel = document.getElementById('promoDiscountLabel');
  const promoDiscountInput = document.getElementById('promoDiscountInput');
  const promoExpiresInput = document.getElementById('promoExpiresInput');
  const createPromoBtn = document.getElementById('createPromoBtn');
  const promosTableWrap = document.getElementById('promosTableWrap');
  const promosTableBody = document.getElementById('promosTableBody');
  const promosEmpty = document.getElementById('promosEmpty');

  const partnersTableWrap = document.getElementById('partnersTableWrap');
  const partnersTableBody = document.getElementById('partnersTableBody');
  const partnersEmpty = document.getElementById('partnersEmpty');

  const createParticipantForm = document.getElementById('createParticipantForm');
  const participantNameInput = document.getElementById('participantNameInput');
  const participantTelegramInput = document.getElementById('participantTelegramInput');
  const participantPlanSelect = document.getElementById('participantPlanSelect');
  const createParticipantBtn = document.getElementById('createParticipantBtn');
  const participantsTableWrap = document.getElementById('participantsTableWrap');
  const participantsTableBody = document.getElementById('participantsTableBody');
  const participantsEmpty = document.getElementById('participantsEmpty');

  const hwSearchInput = document.getElementById('hwSearchInput');
  const hwModuleFilter = document.getElementById('hwModuleFilter');
  const hwRefreshBtn = document.getElementById('hwRefreshBtn');
  const hwStatusPills = document.getElementById('hwStatusPills');
  const hwLoading = document.getElementById('hwLoading');
  const hwError = document.getElementById('hwError');
  const hwErrorText = document.getElementById('hwErrorText');
  const hwRetryBtn = document.getElementById('hwRetryBtn');
  const hwSubmissionsList = document.getElementById('hwSubmissionsList');
  const hwEmpty = document.getElementById('hwEmpty');

  const moduleFormTitle = document.getElementById('moduleFormTitle');
  const moduleCancelEditBtn = document.getElementById('moduleCancelEditBtn');
  const moduleForm = document.getElementById('moduleForm');
  const moduleIdInput = document.getElementById('moduleIdInput');
  const moduleBlockInput = document.getElementById('moduleBlockInput');
  const moduleOrderInput = document.getElementById('moduleOrderInput');
  const moduleTitleInput = document.getElementById('moduleTitleInput');
  const moduleYoutubeInput = document.getElementById('moduleYoutubeInput');
  const moduleExpectedTypeSelect = document.getElementById('moduleExpectedTypeSelect');
  const moduleTaskInput = document.getElementById('moduleTaskInput');
  const moduleIsOpenInput = document.getElementById('moduleIsOpenInput');
  const moduleSubmitBtn = document.getElementById('moduleSubmitBtn');
  const moduleSubmitLabel = document.getElementById('moduleSubmitLabel');
  const modulesTableWrap = document.getElementById('modulesTableWrap');
  const modulesTableBody = document.getElementById('modulesTableBody');
  const modulesEmpty = document.getElementById('modulesEmpty');

  const materialFormTitle = document.getElementById('materialFormTitle');
  const materialCancelEditBtn = document.getElementById('materialCancelEditBtn');
  const materialForm = document.getElementById('materialForm');
  const materialIdInput = document.getElementById('materialIdInput');
  const materialOrderInput = document.getElementById('materialOrderInput');
  const materialTitleInput = document.getElementById('materialTitleInput');
  const materialUrlInput = document.getElementById('materialUrlInput');
  const materialDescInput = document.getElementById('materialDescInput');
  const materialPlanCheckboxes = Array.from(document.querySelectorAll('.js-material-plan'));
  const materialIsActiveInput = document.getElementById('materialIsActiveInput');
  const materialSubmitBtn = document.getElementById('materialSubmitBtn');
  const materialSubmitLabel = document.getElementById('materialSubmitLabel');
  const materialsTableWrap = document.getElementById('materialsTableWrap');
  const materialsTableBody = document.getElementById('materialsTableBody');
  const materialsEmpty = document.getElementById('materialsEmpty');

  const leaderboardFormTitle = document.getElementById('leaderboardFormTitle');
  const leaderboardForm = document.getElementById('leaderboardForm');
  const leaderboardOriginalNameInput = document.getElementById('leaderboardOriginalNameInput');
  const leaderboardNameInput = document.getElementById('leaderboardNameInput');
  const leaderboardParticipantsList = document.getElementById('leaderboardParticipantsList');
  const leaderboardPointsInput = document.getElementById('leaderboardPointsInput');
  const leaderboardSubmitBtn = document.getElementById('leaderboardSubmitBtn');
  const leaderboardSubmitLabel = document.getElementById('leaderboardSubmitLabel');
  const leaderboardCancelBtn = document.getElementById('leaderboardCancelBtn');
  const leaderboardSearchBar = document.getElementById('leaderboardSearchBar');
  const leaderboardSearchInput = document.getElementById('leaderboardSearchInput');
  const leaderboardTableWrap = document.getElementById('leaderboardTableWrap');
  const leaderboardTableBody = document.getElementById('leaderboardTableBody');
  const leaderboardEmpty = document.getElementById('leaderboardEmpty');

  const toastContainer = document.getElementById('toastContainer');

  const state = {
    adminKey: '',
    activeMode: 'business',
    activeTab: 'leads',
    statusFilter: 'all',
    promoFilter: 'all',
    searchQuery: '',
    coachingStatusFilter: 'all',
    coachingSearchQuery: '',
    leads: [],
    coachingLeads: [],
    promos: [],
    partnerRequests: [],
    participants: [],
    submissions: [],
    hwStatusFilter: 'all',
    hwModuleFilter: 'all',
    hwSearchQuery: '',
    hwLoading: false,
    hwError: '',
    expandedHwIds: new Set(),
    modules: [],
    materials: [],
    leaderboard: [],
    leaderboardSearchQuery: '',
    editingModuleAssetsJson: '[]',
    pendingFiles: new Map()
  };

  // Переключение экранов
  function showView(view) {
    loginSection.hidden = view !== 'login';
    loadingSection.hidden = view !== 'loading';
    dashboardSection.hidden = view !== 'dashboard';
    headerActions.hidden = view !== 'dashboard';
  }

  function showLoginError(message) {
    loginError.textContent = message;
    loginError.hidden = false;
  }

  function clearLoginError() {
    loginError.textContent = '';
    loginError.hidden = true;
  }

  // Toast-уведомления
  function showToast(message, type, options) {
    const opts = options || {};
    const toast = document.createElement('div');
    toast.className = 'admin-toast' + (type === 'success' ? ' is-success' : type === 'error' ? ' is-error' : '');

    const contentBox = document.createElement('div');
    contentBox.className = 'admin-toast-content';

    const textSpan = document.createElement('span');
    textSpan.textContent = message;
    contentBox.appendChild(textSpan);

    if (opts.actionLabel && typeof opts.onAction === 'function') {
      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'admin-toast-action';
      actionBtn.textContent = opts.actionLabel;
      actionBtn.addEventListener('click', () => {
        opts.onAction(actionBtn);
      });
      contentBox.appendChild(actionBtn);
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'admin-toast-close';
    closeBtn.setAttribute('aria-label', 'Закрыть уведомление');
    closeBtn.textContent = '\u00D7';

    const removeToast = () => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    };

    closeBtn.addEventListener('click', removeToast);
    toast.appendChild(contentBox);
    toast.appendChild(closeBtn);
    toastContainer.appendChild(toast);

    const timeoutMs = Number(opts.duration) > 0 ? Number(opts.duration) : 3800;
    setTimeout(removeToast, timeoutMs);
  }

  // Запросы к API
  async function apiPost(type, payload, overrideKey) {
    const key = overrideKey !== undefined ? overrideKey : state.adminKey;
    const body = Object.assign({ type, admin_key: key }, payload || {});

    const resp = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (resp.status === 403) {
      const err = new Error('Неверный ключ');
      err.status = 403;
      throw err;
    }

    let data = null;
    try {
      data = await resp.json();
    } catch (e) {
      data = null;
    }

    if (!resp.ok) {
      const msg = (data && (data.error || data.message)) || ('Ошибка сервера: HTTP ' + resp.status);
      const err = new Error(msg);
      err.status = resp.status;
      throw err;
    }

    return data || {};
  }

  function handleAuthError(err) {
    if (err && err.status === 403) {
      logout('Неверный ключ');
      return true;
    }
    return false;
  }

  // Форматирование и утилиты
  function normalizeStatus(rawStatus) {
    const trimmed = String(rawStatus || '').trim();
    if (VALID_STATUSES.includes(trimmed)) return trimmed;
    const val = trimmed.replace(/^•\s*/, '').toLowerCase();
    if (val === 'в работе' || val === 'in_work' || val === 'new' || val === 'work') return 'В работе';
    if (val === 'оплачено' || val === 'paid') return 'Оплачено';
    if (val === 'подтверждено' || val === 'confirmed') return 'Подтверждено';
    if (val === 'не оплачено' || val === 'unpaid' || val === 'not_paid' || val === 'canceled' || val === 'cancelled') return 'Не оплачено';
    if (val === 'возврат' || val === 'refund' || val === 'refunded') return 'Возврат';
    return 'В работе';
  }

  function formatMoney(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return '0 ₽';
    return Math.round(num).toLocaleString('ru-RU') + ' ₽';
  }

  function formatDate(rawDate) {
    if (!rawDate) return '-';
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
      return `${map.day}.${map.month}.${map.year}, ${map.hour}:${map.minute}`;
    } catch (e) {
      return parsed.toLocaleString('ru-RU');
    }
  }

  function cleanTelegramHandle(raw) {
    const str = String(raw || '').trim();
    if (!str) return '';
    const withoutUrl = str.replace(/^https?:\/\/(t\.me|telegram\.me)\//i, '');
    const clean = withoutUrl.replace(/^@+/, '').split(/[/?#\s]/)[0];
    if (!/^[A-Za-z0-9_]{2,}$/.test(clean)) return '';
    return clean;
  }

  function safeHttpUrl(raw) {
    const str = String(raw || '').trim();
    if (!str) return null;
    try {
      const candidate = /^https?:\/\//i.test(str) ? str : 'https://' + str;
      const url = new URL(candidate);
      if (url.protocol === 'http:' || url.protocol === 'https:') {
        return url.href;
      }
    } catch (e) {
      return null;
    }
    return null;
  }

  function parseUtm(rawUtm) {
    if (!rawUtm) return null;
    if (typeof rawUtm === 'object' && !Array.isArray(rawUtm)) {
      return rawUtm;
    }
    if (typeof rawUtm === 'string') {
      try {
        const parsed = JSON.parse(rawUtm);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed;
        }
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  function getLeadId(lead) {
    return lead.id !== undefined && lead.id !== null
      ? lead.id
      : (lead.lead_id !== undefined && lead.lead_id !== null ? lead.lead_id : lead.short_id);
  }

  function getLeadDisplayId(lead) {
    return lead.short_id || lead.id || lead.lead_id || '-';
  }

  function getLeadPromo(lead) {
    return String(lead.promo || lead.promocode || lead.promo_code || '').trim();
  }

  function getLeadPlan(lead, utmObj) {
    if (utmObj && utmObj.plan) return String(utmObj.plan);
    if (lead.plan) return String(lead.plan);
    return '';
  }

  function formatPlanLabel(rawPlan) {
    const val = String(rawPlan || '').trim();
    if (!val) return PLAN_LABELS.base;
    const key = val.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(PLAN_LABELS, key)) {
      return PLAN_LABELS[key];
    }
    return val;
  }

  function normalizePlanKey(rawPlan) {
    const val = String(rawPlan || '').trim();
    const lower = val.toLowerCase();
    if (lower === 'base' || lower === 'базовый') return 'base';
    if (lower === 'setups' || lower === 'сетапы +' || lower === 'сетапы+') return 'setups';
    if (lower === 'engineer' || lower === 'личный инженер') return 'engineer';
    return val || 'base';
  }

  function buildPortalUrl(participant) {
    if (!participant) return '';
    if (participant.portal_url) return String(participant.portal_url);
    if (participant.access_token) {
      return PORTAL_BASE_URL + encodeURIComponent(String(participant.access_token));
    }
    return '';
  }

  function findParticipantByLeadId(leadId) {
    if (leadId === undefined || leadId === null || leadId === '') return null;
    const target = String(leadId);
    return state.participants.find((p) => p && p.lead_id && String(p.lead_id) === target) || null;
  }

  function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        const commaIdx = result.indexOf(',');
        resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
      };
      reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
      reader.readAsDataURL(file);
    });
  }

  async function copyText(text, button, defaultLabel) {
    if (!text) {
      showToast('Ссылка отсутствует', 'error');
      return;
    }

    let copied = false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch (e) {
        copied = false;
      }
    }

    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (e) {
        copied = false;
      }
    }

    if (copied) {
      showToast('Ссылка скопирована', 'success');
      if (button) {
        button.textContent = 'Скопировано';
        button.classList.add('is-copied');
        setTimeout(() => {
          button.textContent = defaultLabel;
          button.classList.remove('is-copied');
        }, 2000);
      }
    } else {
      showToast('Не удалось скопировать ссылку', 'error');
    }
  }

  // Рендер KPI и счетчиков вкладок
  function renderKpisAndCounts() {
    const leads = state.leads;
    const promos = state.promos;
    const partnerRequests = state.partnerRequests;

    let inWorkCount = 0;
    let paidConfirmedCount = 0;
    let revenue = 0;
    let pendingPayoutCount = 0;
    let confirmedPayoutCount = 0;

    leads.forEach((lead) => {
      const status = normalizeStatus(lead.status);
      const hasPromo = getLeadPromo(lead) !== '';
      const price = Number(lead.price);
      const validPrice = Number.isFinite(price) ? price : 0;

      if (status === 'В работе') {
        inWorkCount += 1;
      } else if (status === 'Оплачено') {
        paidConfirmedCount += 1;
        revenue += validPrice;
        if (hasPromo) pendingPayoutCount += 1;
      } else if (status === 'Подтверждено') {
        paidConfirmedCount += 1;
        revenue += validPrice;
        if (hasPromo) confirmedPayoutCount += 1;
      }
    });

    const pendingPayoutSum = pendingPayoutCount * PARTNER_PAYOUT_RATE;
    const confirmedPayoutSum = confirmedPayoutCount * PARTNER_PAYOUT_RATE;
    const totalPayoutSum = pendingPayoutSum + confirmedPayoutSum;

    kpiTotalLeads.textContent = String(leads.length);
    kpiTotalSub.textContent = `В работе: ${inWorkCount}`;

    kpiPaidConfirmed.textContent = String(paidConfirmedCount);
    kpiRevenueSub.textContent = `Выручка: ${formatMoney(revenue)}`;

    kpiPartnerPayouts.textContent = formatMoney(totalPayoutSum);
    kpiPartnerSub.textContent = `Ожидает: ${formatMoney(pendingPayoutSum)} \u2022 К выплате: ${formatMoney(confirmedPayoutSum)}`;

    kpiPartnerRequests.textContent = String(partnerRequests.length);

    tabCountLeads.textContent = String(leads.length);
    if (tabCountCoaching) tabCountCoaching.textContent = String(state.coachingLeads.length);
    tabCountPromos.textContent = String(promos.length);
    tabCountPartners.textContent = String(partnerRequests.length);
    if (tabCountParticipants) tabCountParticipants.textContent = String(state.participants.length);

    const pendingHwCount = state.submissions.filter(
      (sub) => normalizeHwStatus(sub.status) === 'На проверке'
    ).length;
    if (tabCountHomeworks) {
      tabCountHomeworks.textContent = String(pendingHwCount);
      tabCountHomeworks.classList.toggle('is-pending-alert', pendingHwCount > 0);
    }
    if (modePendingBadge) {
      modePendingBadge.textContent = String(pendingHwCount);
      modePendingBadge.hidden = pendingHwCount <= 0;
    }

    if (tabCountModules) tabCountModules.textContent = String(state.modules.length);
    if (tabCountMaterials) tabCountMaterials.textContent = String(state.materials.length);
    if (tabCountLeaderboard) tabCountLeaderboard.textContent = String(state.leaderboard.length);

    // Компактная сводка режима Обучение
    if (lmsKpiActiveStudents) {
      const activeStudents = state.participants.filter((p) => p && Boolean(p.active)).length;
      lmsKpiActiveStudents.textContent = String(activeStudents);
    }
    if (lmsKpiPendingHw) {
      lmsKpiPendingHw.textContent = String(pendingHwCount);
    }
    if (lmsKpiOpenModules) {
      const openModules = state.modules.filter((m) => m && Boolean(m.is_open)).length;
      lmsKpiOpenModules.textContent = `${openModules} / ${state.modules.length}`;
    }
  }

  // Фильтрация заявок
  function getFilteredLeads() {
    const query = state.searchQuery.trim().toLowerCase();

    return state.leads.filter((lead) => {
      if (state.statusFilter !== 'all') {
        if (normalizeStatus(lead.status) !== state.statusFilter) return false;
      }

      const promoCode = getLeadPromo(lead);
      if (state.promoFilter === 'none') {
        if (promoCode !== '') return false;
      } else if (state.promoFilter !== 'all') {
        if (promoCode.toUpperCase() !== state.promoFilter.toUpperCase()) return false;
      }

      if (query) {
        const haystack = [
          getLeadDisplayId(lead),
          lead.id,
          lead.name,
          lead.telegram,
          promoCode,
          lead.admin_comment
        ]
          .map((v) => String(v || '').toLowerCase())
          .join(' ');
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }

  function renderLeadPromoDropdown() {
    const codesSet = new Set();
    state.promos.forEach((p) => {
      if (p && p.code) codesSet.add(String(p.code).trim().toUpperCase());
    });
    state.leads.forEach((l) => {
      const c = getLeadPromo(l);
      if (c) codesSet.add(c.toUpperCase());
    });

    const sortedCodes = Array.from(codesSet).sort();
    const prevValue = state.promoFilter;

    leadPromoFilter.textContent = '';

    const optAll = document.createElement('option');
    optAll.value = 'all';
    optAll.textContent = 'Все промокоды';
    leadPromoFilter.appendChild(optAll);

    const optNone = document.createElement('option');
    optNone.value = 'none';
    optNone.textContent = 'Без промокода';
    leadPromoFilter.appendChild(optNone);

    sortedCodes.forEach((code) => {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = code;
      leadPromoFilter.appendChild(opt);
    });

    if (prevValue === 'all' || prevValue === 'none' || codesSet.has(prevValue)) {
      leadPromoFilter.value = prevValue;
    } else {
      state.promoFilter = 'all';
      leadPromoFilter.value = 'all';
    }
  }

  function renderLeadStatusPills() {
    const counts = {
      all: state.leads.length,
      'В работе': 0,
      'Оплачено': 0,
      'Подтверждено': 0,
      'Не оплачено': 0,
      'Возврат': 0
    };

    state.leads.forEach((lead) => {
      const status = normalizeStatus(lead.status);
      if (Object.prototype.hasOwnProperty.call(counts, status)) {
        counts[status] += 1;
      }
    });

    leadStatusPills.textContent = '';

    STATUS_ITEMS.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'admin-filter-pill' + (state.statusFilter === item.value ? ' is-active' : '');
      btn.textContent = `${item.label} (${counts[item.value] || 0})`;
      btn.addEventListener('click', () => {
        state.statusFilter = item.value;
        renderLeadStatusPills();
        renderLeadsTable();
      });
      leadStatusPills.appendChild(btn);
    });
  }

  function createCell(label) {
    const td = document.createElement('td');
    td.setAttribute('data-label', label);
    return td;
  }

  function createTrashIcon() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', '15');
    svg.setAttribute('height', '15');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');

    const p1 = document.createElementNS(svgNS, 'path');
    p1.setAttribute('d', 'M3 6h18');
    const p2 = document.createElementNS(svgNS, 'path');
    p2.setAttribute('d', 'M8 6V4h8v2');
    const p3 = document.createElementNS(svgNS, 'path');
    p3.setAttribute('d', 'M19 6l-1 14H6L5 6');

    svg.appendChild(p1);
    svg.appendChild(p2);
    svg.appendChild(p3);
    return svg;
  }

  async function openReceipt(leadId, btn) {
    if (!leadId) return;
    // Открываем вкладку синхронно до await для совместимости с Safari
    const receiptWin = window.open('', '_blank');
    const prevText = btn.textContent;
    btn.textContent = 'Загрузка...';
    btn.disabled = true;

    try {
      const data = await apiPost('admin_get_receipt', { lead_id: leadId });
      if (!data || !data.url) {
        throw new Error('Ссылка на чек не получена');
      }
      if (receiptWin && !receiptWin.closed) {
        receiptWin.location.href = data.url;
      } else {
        window.location.href = data.url;
      }
    } catch (err) {
      if (receiptWin && !receiptWin.closed) receiptWin.close();
      if (!handleAuthError(err)) {
        showToast(err.message || 'Не удалось открыть чек', 'error');
      }
    } finally {
      btn.textContent = prevText;
      btn.disabled = false;
    }
  }

  function renderLeadsTable() {
    const filtered = getFilteredLeads();
    leadsTableBody.textContent = '';

    if (filtered.length === 0) {
      leadsTableWrap.hidden = true;
      leadsEmpty.hidden = false;
      return;
    }

    leadsTableWrap.hidden = false;
    leadsEmpty.hidden = true;

    filtered.forEach((lead) => {
      const leadId = getLeadId(lead);
      const displayId = getLeadDisplayId(lead);
      const tr = document.createElement('tr');

      // 1. Заявка (ID + дата)
      const tdMeta = createCell('Заявка');
      const metaBox = document.createElement('div');
      metaBox.className = 'admin-lead-meta';

      const idSpan = document.createElement('span');
      idSpan.className = 'admin-lead-id';
      idSpan.textContent = '#' + displayId;

      const dateSpan = document.createElement('span');
      dateSpan.className = 'admin-lead-date';
      dateSpan.textContent = formatDate(lead.created_at);

      metaBox.appendChild(idSpan);
      metaBox.appendChild(dateSpan);
      tdMeta.appendChild(metaBox);

      // 2. Клиент (имя + ссылка на Telegram)
      const tdClient = createCell('Клиент');
      const clientBox = document.createElement('div');
      clientBox.className = 'admin-client-cell';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'admin-client-name';
      nameSpan.textContent = lead.name ? String(lead.name) : '-';
      clientBox.appendChild(nameSpan);

      const tgUsername = cleanTelegramHandle(lead.telegram);
      if (tgUsername) {
        const tgLink = document.createElement('a');
        tgLink.className = 'admin-tg-link';
        tgLink.href = 'https://t.me/' + encodeURIComponent(tgUsername);
        tgLink.target = '_blank';
        tgLink.rel = 'noopener noreferrer';
        tgLink.textContent = '@' + tgUsername;
        clientBox.appendChild(tgLink);
      } else if (lead.telegram) {
        const tgPlain = document.createElement('span');
        tgPlain.className = 'admin-lead-date';
        tgPlain.textContent = String(lead.telegram);
        clientBox.appendChild(tgPlain);
      }
      tdClient.appendChild(clientBox);

      // 3. Тариф, сумма, промокод, UTM
      const tdPlan = createCell('Тариф и сумма');
      const planBox = document.createElement('div');
      planBox.className = 'admin-plan-cell';

      const utmObj = parseUtm(lead.utm_json);
      const planText = getLeadPlan(lead, utmObj);
      const promoCode = getLeadPromo(lead);

      const planTop = document.createElement('div');
      planTop.className = 'admin-plan-top';

      if (planText) {
        const planSpan = document.createElement('span');
        planSpan.className = 'admin-plan-name';
        planSpan.textContent = planText;
        planTop.appendChild(planSpan);
      }

      const priceSpan = document.createElement('span');
      priceSpan.className = 'admin-lead-price';
      priceSpan.textContent = lead.price !== null && lead.price !== undefined && lead.price !== ''
        ? formatMoney(lead.price)
        : '-';
      planTop.appendChild(priceSpan);
      planBox.appendChild(planTop);

      if (promoCode) {
        const promoBadge = document.createElement('span');
        promoBadge.className = 'admin-promo-badge';
        promoBadge.textContent = promoCode;
        planBox.appendChild(promoBadge);
      }

      if (utmObj) {
        const utmEntries = Object.entries(utmObj).filter(([, val]) => val !== null && val !== undefined && String(val).trim() !== '');
        if (utmEntries.length > 0) {
          const utmBtn = document.createElement('button');
          utmBtn.type = 'button';
          utmBtn.className = 'admin-utm-btn';
          utmBtn.textContent = 'UTM';
          utmBtn.setAttribute('aria-expanded', 'false');

          const utmBox = document.createElement('div');
          utmBox.className = 'admin-utm-box';
          utmBox.hidden = true;

          utmEntries.forEach(([k, v]) => {
            const line = document.createElement('div');
            line.textContent = `${k}: ${String(v)}`;
            utmBox.appendChild(line);
          });

          utmBtn.addEventListener('click', () => {
            const willOpen = utmBox.hidden;
            utmBox.hidden = !willOpen;
            utmBtn.setAttribute('aria-expanded', String(willOpen));
          });

          planBox.appendChild(utmBtn);
          planBox.appendChild(utmBox);
        }
      }
      tdPlan.appendChild(planBox);

      // 4. Статус (select с индикатором)
      const tdStatus = createCell('Статус');
      const currentStatus = normalizeStatus(lead.status);
      const statusControl = document.createElement('div');
      statusControl.className = 'admin-status-control';

      const dot = document.createElement('span');
      dot.className = 'admin-status-dot admin-status-dot--' + (STATUS_DOT_MAP[currentStatus] || 'in_work');

      const statusSelect = document.createElement('select');
      statusSelect.className = 'admin-status-select';
      statusSelect.setAttribute('aria-label', 'Статус заявки #' + displayId);

      EDITABLE_STATUSES.forEach((item) => {
        const opt = document.createElement('option');
        opt.value = item.value;
        opt.textContent = item.label;
        statusSelect.appendChild(opt);
      });
      statusSelect.value = currentStatus;

      statusSelect.addEventListener('change', () => {
        dot.className = 'admin-status-dot admin-status-dot--' + (STATUS_DOT_MAP[statusSelect.value] || 'in_work');
      });

      statusControl.appendChild(dot);
      statusControl.appendChild(statusSelect);
      tdStatus.appendChild(statusControl);

      // 5. Комментарий
      const tdComment = createCell('Комментарий');
      const commentInput = document.createElement('input');
      commentInput.type = 'text';
      commentInput.className = 'admin-comment-input';
      commentInput.placeholder = 'Комментарий...';
      commentInput.value = lead.admin_comment ? String(lead.admin_comment) : '';
      commentInput.setAttribute('aria-label', 'Комментарий к заявке #' + displayId);
      tdComment.appendChild(commentInput);

      // 6. Чек
      const tdReceipt = createCell('Чек');
      const receiptBox = document.createElement('div');
      receiptBox.className = 'admin-receipt-cell';

      const receiptActions = document.createElement('div');
      receiptActions.className = 'admin-receipt-actions';

      if (lead.has_receipt === true && leadId) {
        const openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'btn btn-ghost admin-mini-btn';
        openBtn.textContent = 'Открыть чек';
        openBtn.addEventListener('click', () => openReceipt(leadId, openBtn));
        receiptActions.appendChild(openBtn);
      }

      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '.png,.jpg,.jpeg,.webp,.pdf';
      fileInput.hidden = true;

      const uploadBtn = document.createElement('button');
      uploadBtn.type = 'button';
      uploadBtn.className = 'btn btn-ghost admin-mini-btn';
      uploadBtn.textContent = lead.has_receipt === true ? 'Заменить чек' : 'Загрузить чек';

      const fileNameLabel = document.createElement('span');
      fileNameLabel.className = 'admin-file-name';
      const existingPending = state.pendingFiles.get(String(leadId));
      if (existingPending) {
        fileNameLabel.textContent = existingPending.name;
      } else {
        fileNameLabel.hidden = true;
      }

      uploadBtn.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', () => {
        const chosen = fileInput.files && fileInput.files[0];
        if (chosen) {
          state.pendingFiles.set(String(leadId), chosen);
          fileNameLabel.textContent = chosen.name;
          fileNameLabel.hidden = false;
        }
      });

      receiptActions.appendChild(uploadBtn);
      receiptActions.appendChild(fileInput);
      receiptBox.appendChild(receiptActions);
      receiptBox.appendChild(fileNameLabel);
      tdReceipt.appendChild(receiptBox);

      // 7. Действия (Сохранить + Удалить + Выдать доступ)
      const tdActions = createCell('Действия');
      const actionsCol = document.createElement('div');
      actionsCol.className = 'admin-lead-actions-col';

      const actionsBox = document.createElement('div');
      actionsBox.className = 'admin-row-actions';

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'btn admin-save-btn';
      saveBtn.textContent = 'Сохранить';

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'admin-icon-delete';
      deleteBtn.setAttribute('aria-label', 'Удалить заявку #' + displayId);
      deleteBtn.title = 'Удалить заявку';
      deleteBtn.appendChild(createTrashIcon());

      saveBtn.addEventListener('click', async () => {
        if (!leadId) return;
        const newStatus = normalizeStatus(statusSelect.value);
        const newComment = commentInput.value.trim();
        const pendingFile = state.pendingFiles.get(String(leadId));

        saveBtn.disabled = true;
        saveBtn.textContent = 'Сохранение...';

        try {
          const payload = {
            lead_id: leadId,
            status: newStatus,
            admin_comment: newComment
          };

          if (pendingFile) {
            const base64 = await readFileAsBase64(pendingFile);
            payload.receipt_base64 = base64;
            payload.receipt_filename = pendingFile.name;
            payload.receipt_content_type = pendingFile.type || 'application/octet-stream';
          }

          await apiPost('admin_update_lead', payload);

          lead.status = newStatus;
          lead.admin_comment = newComment;
          if (pendingFile) {
            lead.has_receipt = true;
            state.pendingFiles.delete(String(leadId));
          }

          renderKpisAndCounts();
          renderLeadStatusPills();
          renderLeadsTable();
          renderPromosTable();
          showToast('Заявка сохранена', 'success');
        } catch (err) {
          if (!handleAuthError(err)) {
            showToast(err.message || 'Не удалось сохранить заявку', 'error');
          }
        } finally {
          saveBtn.disabled = false;
          saveBtn.textContent = 'Сохранить';
        }
      });

      deleteBtn.addEventListener('click', async () => {
        if (!leadId) return;
        if (!window.confirm('Удалить заявку #' + displayId + '?')) return;

        deleteBtn.disabled = true;
        try {
          await apiPost('admin_delete_lead', { lead_id: leadId });
          state.leads = state.leads.filter((item) => getLeadId(item) !== leadId);
          state.pendingFiles.delete(String(leadId));
          renderKpisAndCounts();
          renderLeadPromoDropdown();
          renderLeadStatusPills();
          renderLeadsTable();
          renderPromosTable();
          showToast('Заявка удалена', 'success');
        } catch (err) {
          if (!handleAuthError(err)) {
            showToast(err.message || 'Не удалось удалить заявку', 'error');
          }
        } finally {
          deleteBtn.disabled = false;
        }
      });

      actionsBox.appendChild(saveBtn);
      actionsBox.appendChild(deleteBtn);
      actionsCol.appendChild(actionsBox);

      const linkedParticipant = findParticipantByLeadId(leadId);
      if (linkedParticipant) {
        const portalUrl = buildPortalUrl(linkedParticipant);
        const copyAccessBtn = document.createElement('button');
        copyAccessBtn.type = 'button';
        copyAccessBtn.className = 'btn btn-ghost admin-mini-btn admin-access-btn';
        copyAccessBtn.textContent = 'Скопировать ссылку';
        copyAccessBtn.addEventListener('click', () => {
          copyText(portalUrl, copyAccessBtn, 'Скопировать ссылку');
        });
        actionsCol.appendChild(copyAccessBtn);
      } else if (currentStatus === 'Оплачено' || currentStatus === 'Подтверждено') {
        const grantBtn = document.createElement('button');
        grantBtn.type = 'button';
        grantBtn.className = 'btn btn-ghost admin-mini-btn admin-access-btn';
        grantBtn.textContent = 'Выдать доступ';
        grantBtn.addEventListener('click', async () => {
          grantBtn.disabled = true;
          grantBtn.textContent = 'Создание...';
          try {
            const payload = {
              lead_id: leadId ? String(leadId) : '',
              name: lead.name ? String(lead.name) : '',
              telegram: lead.telegram ? String(lead.telegram) : '',
              plan: normalizePlanKey(planText)
            };
            const res = await apiPost('admin_create_participant', payload);
            const created = res.participant || {
              id: res.id || '',
              lead_id: payload.lead_id,
              name: payload.name,
              telegram: payload.telegram,
              plan: payload.plan,
              access_token: res.access_token || '',
              active: true,
              created_at: new Date().toISOString(),
              portal_url: res.portal_url || (res.access_token ? PORTAL_BASE_URL + encodeURIComponent(res.access_token) : '')
            };
            state.participants.unshift(created);
            renderKpisAndCounts();
            renderParticipantsTable();
            renderLeadsTable();

            const createdUrl = buildPortalUrl(created);
            showToast('Доступ в кабинет создан', 'success', {
              actionLabel: 'Скопировать ссылку',
              duration: 9000,
              onAction: (toastBtn) => copyText(createdUrl, toastBtn, 'Скопировать ссылку')
            });
          } catch (err) {
            if (!handleAuthError(err)) {
              showToast(err.message || 'Не удалось выдать доступ', 'error');
            }
            grantBtn.disabled = false;
            grantBtn.textContent = 'Выдать доступ';
          }
        });
        actionsCol.appendChild(grantBtn);
      }

      tdActions.appendChild(actionsCol);

      tr.appendChild(tdMeta);
      tr.appendChild(tdClient);
      tr.appendChild(tdPlan);
      tr.appendChild(tdStatus);
      tr.appendChild(tdComment);
      tr.appendChild(tdReceipt);
      tr.appendChild(tdActions);
      leadsTableBody.appendChild(tr);
    });
  }

  // Тренировки 1-на-1 (coaching_leads)
  function getCoachingLeadField(lead, snakeKey, camelKey) {
    if (!lead) return '';
    if (lead[snakeKey] !== undefined && lead[snakeKey] !== null && String(lead[snakeKey]).trim() !== '') {
      return String(lead[snakeKey]).trim();
    }
    if (camelKey && lead[camelKey] !== undefined && lead[camelKey] !== null && String(lead[camelKey]).trim() !== '') {
      return String(lead[camelKey]).trim();
    }
    return '';
  }

  function parseCoachingPackage(lead) {
    const rawPkg = getCoachingLeadField(lead, 'package_name', 'packageName') || getCoachingLeadField(lead, 'package');
    const rawPrice = lead && lead.price !== undefined && lead.price !== null && lead.price !== '' ? Number(lead.price) : NaN;

    let title = rawPkg;
    let priceLabel = Number.isFinite(rawPrice) && rawPrice > 0 ? formatMoney(rawPrice) : '';

    const trailingPriceMatch = rawPkg.match(/\s*(\d[\d\s\u00A0]*\s*₽)\s*$/);
    if (trailingPriceMatch) {
      title = rawPkg.slice(0, trailingPriceMatch.index).trim();
      if (!priceLabel) {
        priceLabel = trailingPriceMatch[1].replace(/\s+/g, ' ').trim();
      }
    }

    if (!priceLabel && rawPkg) {
      const lower = rawPkg.toLowerCase();
      if (lower.includes('разов') || lower.startsWith('1 ')) {
        priceLabel = '2 300 ₽';
      } else if (lower.includes('3 ')) {
        priceLabel = '6 300 ₽';
      } else if (lower.includes('5 ')) {
        priceLabel = '9 500 ₽';
      }
    }

    return {
      title: title || '-',
      priceLabel: priceLabel || '-'
    };
  }

  function createCoachingContactNode(rawContact) {
    const str = String(rawContact || '').trim();
    if (!str) return null;

    if (str.startsWith('@') || /^(https?:\/\/)?(t\.me|telegram\.me)\//i.test(str)) {
      const handle = cleanTelegramHandle(str);
      if (handle) {
        const tgLink = document.createElement('a');
        tgLink.className = 'admin-tg-link';
        tgLink.href = 'https://t.me/' + encodeURIComponent(handle);
        tgLink.target = '_blank';
        tgLink.rel = 'noopener noreferrer';
        tgLink.textContent = '@' + handle;
        return tgLink;
      }
    }

    const digitsOnly = str.replace(/\D/g, '');
    if (/^[+\d\s().-]+$/.test(str) && digitsOnly.length >= 7) {
      const telHref = (str.startsWith('+') ? '+' : '') + digitsOnly;
      const telLink = document.createElement('a');
      telLink.className = 'admin-tg-link';
      telLink.href = 'tel:' + telHref;
      telLink.textContent = str;
      return telLink;
    }

    if (/[A-Za-z]/.test(str)) {
      const handle = cleanTelegramHandle(str);
      if (handle) {
        const tgLink = document.createElement('a');
        tgLink.className = 'admin-tg-link';
        tgLink.href = 'https://t.me/' + encodeURIComponent(handle);
        tgLink.target = '_blank';
        tgLink.rel = 'noopener noreferrer';
        tgLink.textContent = '@' + handle;
        return tgLink;
      }
    }

    const plain = document.createElement('span');
    plain.className = 'admin-lead-date';
    plain.textContent = str;
    return plain;
  }

  function getFilteredCoachingLeads() {
    const query = state.coachingSearchQuery.trim().toLowerCase();

    return state.coachingLeads.filter((lead) => {
      if (state.coachingStatusFilter !== 'all') {
        if (normalizeStatus(lead.status) !== state.coachingStatusFilter) return false;
      }

      if (query) {
        const haystack = [
          getLeadDisplayId(lead),
          lead.id,
          lead.name,
          lead.contact,
          getCoachingLeadField(lead, 'car_class', 'carClass'),
          getCoachingLeadField(lead, 'experience'),
          getCoachingLeadField(lead, 'monza_time', 'monzaTime'),
          getCoachingLeadField(lead, 'spa_time', 'spaTime'),
          getCoachingLeadField(lead, 'package_name', 'packageName'),
          lead.admin_comment,
          lead.comment
        ]
          .map((v) => String(v || '').toLowerCase())
          .join(' ');
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }

  function renderCoachingStatusPills() {
    if (!coachingStatusPills) return;

    const counts = {
      all: state.coachingLeads.length,
      'В работе': 0,
      'Оплачено': 0,
      'Подтверждено': 0,
      'Не оплачено': 0,
      'Возврат': 0
    };

    state.coachingLeads.forEach((lead) => {
      const status = normalizeStatus(lead.status);
      if (Object.prototype.hasOwnProperty.call(counts, status)) {
        counts[status] += 1;
      }
    });

    coachingStatusPills.textContent = '';

    STATUS_ITEMS.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'admin-filter-pill' + (state.coachingStatusFilter === item.value ? ' is-active' : '');
      btn.textContent = `${item.label} (${counts[item.value] || 0})`;
      btn.addEventListener('click', () => {
        state.coachingStatusFilter = item.value;
        renderCoachingStatusPills();
        renderCoachingTable();
      });
      coachingStatusPills.appendChild(btn);
    });
  }

  function renderCoachingTable() {
    if (!coachingTableBody || !coachingTableWrap || !coachingEmpty) return;

    const filtered = getFilteredCoachingLeads();
    coachingTableBody.textContent = '';

    if (filtered.length === 0) {
      coachingTableWrap.hidden = true;
      coachingEmpty.hidden = false;
      coachingEmpty.textContent = state.coachingLeads.length === 0
        ? 'Заявок на индивидуальные тренировки пока нет.'
        : 'Заявок по выбранным фильтрам не найдено.';
      return;
    }

    coachingTableWrap.hidden = false;
    coachingEmpty.hidden = true;

    filtered.forEach((lead) => {
      const leadId = getLeadId(lead);
      const displayId = getLeadDisplayId(lead);
      const tr = document.createElement('tr');

      // 1. Заявка (ID + дата)
      const tdMeta = createCell('Заявка');
      const metaBox = document.createElement('div');
      metaBox.className = 'admin-lead-meta';

      const idSpan = document.createElement('span');
      idSpan.className = 'admin-lead-id';
      idSpan.textContent = '#' + displayId;

      const dateSpan = document.createElement('span');
      dateSpan.className = 'admin-lead-date';
      dateSpan.textContent = formatDate(lead.created_at);

      metaBox.appendChild(idSpan);
      metaBox.appendChild(dateSpan);
      tdMeta.appendChild(metaBox);

      // 2. Клиент (имя + контакт)
      const tdClient = createCell('Клиент');
      const clientBox = document.createElement('div');
      clientBox.className = 'admin-client-cell';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'admin-client-name';
      nameSpan.textContent = lead.name ? String(lead.name) : '-';
      clientBox.appendChild(nameSpan);

      const contactNode = createCoachingContactNode(lead.contact || lead.telegram);
      if (contactNode) {
        clientBox.appendChild(contactNode);
      }
      tdClient.appendChild(clientBox);

      // 3. Пакет и цена
      const tdPkg = createCell('Пакет и цена');
      const pkgBox = document.createElement('div');
      pkgBox.className = 'admin-plan-cell';

      const pkgInfo = parseCoachingPackage(lead);
      const pkgTop = document.createElement('div');
      pkgTop.className = 'admin-plan-top';

      const pkgNameSpan = document.createElement('span');
      pkgNameSpan.className = 'admin-plan-name';
      pkgNameSpan.textContent = pkgInfo.title;
      pkgTop.appendChild(pkgNameSpan);

      const pkgPriceSpan = document.createElement('span');
      pkgPriceSpan.className = 'admin-lead-price';
      pkgPriceSpan.textContent = pkgInfo.priceLabel;
      pkgTop.appendChild(pkgPriceSpan);

      pkgBox.appendChild(pkgTop);
      tdPkg.appendChild(pkgBox);

      // 4. Квалификация из квиза
      const tdQual = createCell('Квалификация');
      const qualBox = document.createElement('div');
      qualBox.className = 'admin-coaching-qual';

      const qualItems = [
        { label: 'Класс', value: getCoachingLeadField(lead, 'car_class', 'carClass') || '-', isClass: true },
        { label: 'Опыт', value: getCoachingLeadField(lead, 'experience') || '-' },
        { label: 'Monza', value: getCoachingLeadField(lead, 'monza_time', 'monzaTime') || '-' },
        { label: 'Spa', value: getCoachingLeadField(lead, 'spa_time', 'spaTime') || '-' }
      ];

      qualItems.forEach((qi) => {
        const tag = document.createElement('span');
        tag.className = 'admin-qual-tag' + (qi.isClass ? ' admin-qual-tag--class' : '');

        const k = document.createElement('span');
        k.className = 'admin-qual-key';
        k.textContent = qi.label + ':';

        const v = document.createElement('span');
        v.className = 'admin-qual-val';
        v.textContent = qi.value;

        tag.appendChild(k);
        tag.appendChild(v);
        qualBox.appendChild(tag);
      });
      tdQual.appendChild(qualBox);

      // 5. Статус
      const tdStatus = createCell('Статус');
      const currentStatus = normalizeStatus(lead.status);
      const statusControl = document.createElement('div');
      statusControl.className = 'admin-status-control';

      const dot = document.createElement('span');
      dot.className = 'admin-status-dot admin-status-dot--' + (STATUS_DOT_MAP[currentStatus] || 'in_work');

      const statusSelect = document.createElement('select');
      statusSelect.className = 'admin-status-select';
      statusSelect.setAttribute('aria-label', 'Статус заявки #' + displayId);

      EDITABLE_STATUSES.forEach((item) => {
        const opt = document.createElement('option');
        opt.value = item.value;
        opt.textContent = item.label;
        statusSelect.appendChild(opt);
      });
      statusSelect.value = currentStatus;

      statusSelect.addEventListener('change', () => {
        dot.className = 'admin-status-dot admin-status-dot--' + (STATUS_DOT_MAP[statusSelect.value] || 'in_work');
      });

      statusControl.appendChild(dot);
      statusControl.appendChild(statusSelect);
      tdStatus.appendChild(statusControl);

      // 6. Комментарий (admin_comment)
      const tdComment = createCell('Комментарий');
      const commentInput = document.createElement('input');
      commentInput.type = 'text';
      commentInput.className = 'admin-comment-input';
      commentInput.placeholder = 'Комментарий...';
      const existingComment = lead.admin_comment !== undefined && lead.admin_comment !== null
        ? String(lead.admin_comment)
        : (lead.comment ? String(lead.comment) : '');
      commentInput.value = existingComment;
      commentInput.setAttribute('aria-label', 'Комментарий к заявке #' + displayId);
      tdComment.appendChild(commentInput);

      // 7. Действия (Сохранить + Удалить)
      const tdActions = createCell('Действия');
      const actionsBox = document.createElement('div');
      actionsBox.className = 'admin-row-actions';

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'btn admin-save-btn';
      saveBtn.textContent = 'Сохранить';

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'admin-icon-delete';
      deleteBtn.setAttribute('aria-label', 'Удалить заявку #' + displayId);
      deleteBtn.title = 'Удалить заявку';
      deleteBtn.appendChild(createTrashIcon());

      saveBtn.addEventListener('click', async () => {
        if (!leadId) return;
        const newStatus = normalizeStatus(statusSelect.value);
        const newComment = commentInput.value.trim();

        saveBtn.disabled = true;
        saveBtn.textContent = 'Сохранение...';

        try {
          await apiPost('admin_update_coaching_lead', {
            id: leadId,
            lead_id: leadId,
            status: newStatus,
            admin_comment: newComment
          });

          lead.status = newStatus;
          lead.admin_comment = newComment;

          renderKpisAndCounts();
          renderCoachingStatusPills();
          renderCoachingTable();
          showToast('Заявка сохранена', 'success');
        } catch (err) {
          if (!handleAuthError(err)) {
            showToast(err.message || 'Не удалось сохранить заявку', 'error');
          }
        } finally {
          saveBtn.disabled = false;
          saveBtn.textContent = 'Сохранить';
        }
      });

      deleteBtn.addEventListener('click', async () => {
        if (!leadId) return;
        if (!window.confirm('Удалить заявку #' + displayId + '?')) return;

        deleteBtn.disabled = true;
        try {
          await apiPost('admin_delete_coaching_lead', {
            id: leadId,
            lead_id: leadId
          });
          state.coachingLeads = state.coachingLeads.filter((item) => getLeadId(item) !== leadId);
          renderKpisAndCounts();
          renderCoachingStatusPills();
          renderCoachingTable();
          showToast('Заявка удалена', 'success');
        } catch (err) {
          if (!handleAuthError(err)) {
            showToast(err.message || 'Не удалось удалить заявку', 'error');
          }
        } finally {
          deleteBtn.disabled = false;
        }
      });

      actionsBox.appendChild(saveBtn);
      actionsBox.appendChild(deleteBtn);
      tdActions.appendChild(actionsBox);

      tr.appendChild(tdMeta);
      tr.appendChild(tdClient);
      tr.appendChild(tdPkg);
      tr.appendChild(tdQual);
      tr.appendChild(tdStatus);
      tr.appendChild(tdComment);
      tr.appendChild(tdActions);
      coachingTableBody.appendChild(tr);
    });
  }

  // Экспорт CSV (UTF-8 с BOM для Excel)
  function escapeCsvCell(val) {
    const str = String(val === null || val === undefined ? '' : val);
    return '"' + str.replace(/"/g, '""') + '"';
  }

  function exportFilteredCsv() {
    const filtered = getFilteredLeads();
    if (filtered.length === 0) {
      showToast('Нет заявок для экспорта', 'error');
      return;
    }

    const statusLabelMap = {};
    EDITABLE_STATUSES.forEach((s) => { statusLabelMap[s.value] = s.label; });

    const headers = ['ID', 'Дата', 'Имя', 'Telegram', 'Тариф', 'Сумма', 'Промокод', 'Статус', 'Комментарий', 'Чек'];
    const rows = [headers.map(escapeCsvCell).join(',')];

    filtered.forEach((lead) => {
      const utmObj = parseUtm(lead.utm_json);
      const statusValue = normalizeStatus(lead.status);
      const row = [
        getLeadDisplayId(lead),
        formatDate(lead.created_at),
        lead.name || '',
        lead.telegram || '',
        getLeadPlan(lead, utmObj),
        lead.price !== null && lead.price !== undefined ? lead.price : '',
        getLeadPromo(lead),
        statusLabelMap[statusValue] || statusValue,
        lead.admin_comment || '',
        lead.has_receipt ? 'Да' : 'Нет'
      ];
      rows.push(row.map(escapeCsvCell).join(','));
    });

    const csvContent = '\uFEFF' + rows.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    const today = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `stint-leads-${today}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('CSV-файл выгружен', 'success');
  }

  // Вкладка «Промокоды»
  function computePromoStatsMap() {
    const statsMap = new Map();
    state.leads.forEach((lead) => {
      const code = getLeadPromo(lead).toUpperCase();
      if (!code) return;
      if (!statsMap.has(code)) {
        statsMap.set(code, { total: 0, paid: 0, confirmed: 0 });
      }
      const entry = statsMap.get(code);
      entry.total += 1;
      const status = normalizeStatus(lead.status);
      if (status === 'Оплачено') {
        entry.paid += 1;
      } else if (status === 'Подтверждено') {
        entry.confirmed += 1;
      }
    });
    return statsMap;
  }

  function formatPromoDiscount(promo) {
    const type = promo && promo.discount_type === 'fixed' ? 'fixed' : 'percent';
    const val = Number(promo && promo.discount);
    if (!Number.isFinite(val) || val <= 0) {
      return type === 'fixed' ? '0 ₽' : '-10%';
    }
    return type === 'fixed' ? `-${formatMoney(val)}` : `-${val}%`;
  }

  function formatPromoExpires(expiresAt) {
    const raw = String(expiresAt || '').trim();
    if (!raw) return 'Бессрочный';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return `до ${raw}`;
    try {
      const formatted = new Intl.DateTimeFormat('ru-RU', {
        timeZone: 'Europe/Moscow',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(d);
      return `до ${formatted} МСК`;
    } catch (e) {
      return `до ${raw}`;
    }
  }

  function isPromoExpiredClient(promo) {
    if (promo && typeof promo.expired === 'boolean') return promo.expired;
    const raw = String((promo && promo.expires_at) || '').trim();
    if (!raw) return false;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return false;
    return Date.now() > d.getTime();
  }

  function renderPromosTable() {
    promosTableBody.textContent = '';

    if (state.promos.length === 0) {
      promosTableWrap.hidden = true;
      promosEmpty.hidden = false;
      return;
    }

    promosTableWrap.hidden = false;
    promosEmpty.hidden = true;

    const statsMap = computePromoStatsMap();

    state.promos.forEach((promo) => {
      const tr = document.createElement('tr');
      const code = String(promo.code || '').trim();
      const upperCode = code.toUpperCase();
      const stats = statsMap.get(upperCode) || { total: 0, paid: 0, confirmed: 0 };
      const paidTotal = stats.paid + stats.confirmed;
      const payoutAmount = stats.confirmed * PARTNER_PAYOUT_RATE;
      const isActive = promo.active !== false;
      const isExpired = isPromoExpiredClient(promo);

      // 1. Код
      const tdCode = createCell('Код');
      const codeSpan = document.createElement('span');
      codeSpan.className = 'admin-promo-code-text';
      codeSpan.textContent = code || '-';
      tdCode.appendChild(codeSpan);

      // 2. Владелец
      const tdOwner = createCell('Владелец');
      tdOwner.textContent = promo.owner ? String(promo.owner) : '-';

      // 3. Скидка и срок
      const tdMeta = createCell('Скидка и срок');
      const metaBox = document.createElement('div');
      metaBox.className = 'admin-promo-meta';

      const discSpan = document.createElement('span');
      discSpan.className = 'admin-promo-discount-val';
      discSpan.textContent = formatPromoDiscount(promo);

      const expSpan = document.createElement('span');
      expSpan.className = 'admin-promo-expires-val' + (isExpired ? ' is-expired' : '');
      expSpan.textContent = formatPromoExpires(promo.expires_at);

      metaBox.appendChild(discSpan);
      metaBox.appendChild(expSpan);
      tdMeta.appendChild(metaBox);

      // 4. Статистика
      const tdStats = createCell('Статистика');
      const statsBox = document.createElement('div');
      statsBox.className = 'admin-promo-stats';

      const sLeads = document.createElement('span');
      sLeads.textContent = 'Заявок: ';
      const sLeadsVal = document.createElement('strong');
      sLeadsVal.textContent = String(stats.total);
      sLeads.appendChild(sLeadsVal);

      const sPaid = document.createElement('span');
      sPaid.textContent = 'Оплат: ';
      const sPaidVal = document.createElement('strong');
      sPaidVal.textContent = String(paidTotal);
      sPaid.appendChild(sPaidVal);

      const sPayout = document.createElement('span');
      sPayout.textContent = 'К выплате: ';
      const sPayoutVal = document.createElement('strong');
      sPayoutVal.textContent = formatMoney(payoutAmount);
      sPayout.appendChild(sPayoutVal);

      statsBox.appendChild(sLeads);
      statsBox.appendChild(sPaid);
      statsBox.appendChild(sPayout);
      tdStats.appendChild(statsBox);

      // 5. Статус
      const tdStatus = createCell('Статус');
      const badge = document.createElement('span');
      if (!isActive) {
        badge.className = 'admin-status-badge is-disabled';
        badge.textContent = 'Выключен';
      } else if (isExpired) {
        badge.className = 'admin-status-badge is-expired';
        badge.textContent = 'Истёк';
      } else {
        badge.className = 'admin-status-badge is-active';
        badge.textContent = 'Активен';
      }
      tdStatus.appendChild(badge);

      // 6. Кнопки управления
      const tdActions = createCell('Ссылки и управление');
      const actionsBox = document.createElement('div');
      actionsBox.className = 'admin-promo-actions';

      const cabinetBtn = document.createElement('button');
      cabinetBtn.type = 'button';
      cabinetBtn.className = 'btn btn-ghost admin-mini-btn';
      cabinetBtn.textContent = 'Ссылка в кабинет';
      cabinetBtn.addEventListener('click', () => {
        copyText(promo.cabinet_url || '', cabinetBtn, 'Ссылка в кабинет');
      });

      const refBtn = document.createElement('button');
      refBtn.type = 'button';
      refBtn.className = 'btn btn-ghost admin-mini-btn';
      refBtn.textContent = 'Реф. ссылка';
      refBtn.addEventListener('click', () => {
        copyText(promo.referral_url || '', refBtn, 'Реф. ссылка');
      });

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'btn btn-ghost admin-mini-btn';
      toggleBtn.textContent = isActive ? 'Выключить' : 'Включить';
      toggleBtn.addEventListener('click', async () => {
        const targetActive = !isActive;
        toggleBtn.disabled = true;
        try {
          await apiPost('admin_toggle_promo', {
            code: code,
            active: targetActive
          });
          promo.active = targetActive;
          renderPromosTable();
          showToast(targetActive ? 'Промокод включен' : 'Промокод выключен', 'success');
        } catch (err) {
          if (!handleAuthError(err)) {
            showToast(err.message || 'Не удалось изменить статус промокода', 'error');
          }
        } finally {
          toggleBtn.disabled = false;
        }
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn btn-ghost admin-mini-btn';
      deleteBtn.textContent = 'Удалить';
      deleteBtn.addEventListener('click', async () => {
        if (!code) return;
        if (!window.confirm(`Удалить промокод "${code}"? История существующих заявок сохранится.`)) {
          return;
        }
        deleteBtn.disabled = true;
        try {
          await apiPost('admin_delete_promo', { code: code });
          state.promos = state.promos.filter(
            (item) => String(item.code || '').trim().toUpperCase() !== upperCode
          );
          renderKpisAndCounts();
          renderLeadPromoDropdown();
          renderPromosTable();
          showToast('Промокод удален', 'success');
        } catch (err) {
          if (!handleAuthError(err)) {
            showToast(err.message || 'Не удалось удалить промокод', 'error');
          }
        } finally {
          deleteBtn.disabled = false;
        }
      });

      actionsBox.appendChild(cabinetBtn);
      actionsBox.appendChild(refBtn);
      actionsBox.appendChild(toggleBtn);
      actionsBox.appendChild(deleteBtn);
      tdActions.appendChild(actionsBox);

      tr.appendChild(tdCode);
      tr.appendChild(tdOwner);
      tr.appendChild(tdMeta);
      tr.appendChild(tdStats);
      tr.appendChild(tdStatus);
      tr.appendChild(tdActions);
      promosTableBody.appendChild(tr);
    });
  }

  // Вкладка «Заявки партнеров»
  function renderPartnersTable() {
    partnersTableBody.textContent = '';

    if (state.partnerRequests.length === 0) {
      partnersTableWrap.hidden = true;
      partnersEmpty.hidden = false;
      return;
    }

    partnersTableWrap.hidden = false;
    partnersEmpty.hidden = true;

    state.partnerRequests.forEach((req) => {
      const reqId = req.id !== undefined && req.id !== null ? req.id : req.request_id;
      const tr = document.createElement('tr');

      // 1. Дата
      const tdDate = createCell('Дата');
      const dateSpan = document.createElement('span');
      dateSpan.className = 'admin-lead-date';
      dateSpan.textContent = formatDate(req.created_at);
      tdDate.appendChild(dateSpan);

      // 2. Имя / канал
      const tdName = createCell('Имя / канал');
      const nameSpan = document.createElement('span');
      nameSpan.className = 'admin-client-name';
      nameSpan.textContent = req.name ? String(req.name) : '-';
      tdName.appendChild(nameSpan);

      // 3. Ресурс
      const tdResource = createCell('Ресурс');
      const rawResource = req.channel || req.resource || req.url || '';
      const validUrl = safeHttpUrl(rawResource);
      if (validUrl) {
        const resLink = document.createElement('a');
        resLink.className = 'admin-resource-link';
        resLink.href = validUrl;
        resLink.target = '_blank';
        resLink.rel = 'noopener noreferrer';
        resLink.textContent = String(rawResource);
        tdResource.appendChild(resLink);
      } else {
        tdResource.textContent = rawResource ? String(rawResource) : '-';
      }

      // 4. Телеграм
      const tdTg = createCell('Телеграм');
      const tgUsername = cleanTelegramHandle(req.telegram);
      if (tgUsername) {
        const tgLink = document.createElement('a');
        tgLink.className = 'admin-tg-link';
        tgLink.href = 'https://t.me/' + encodeURIComponent(tgUsername);
        tgLink.target = '_blank';
        tgLink.rel = 'noopener noreferrer';
        tgLink.textContent = '@' + tgUsername;
        tdTg.appendChild(tgLink);
      } else {
        tdTg.textContent = req.telegram ? String(req.telegram) : '-';
      }

      // 5. Действия
      const tdActions = createCell('Действия');
      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn btn-ghost admin-mini-btn';
      deleteBtn.textContent = 'Удалить';
      deleteBtn.addEventListener('click', async () => {
        if (reqId === undefined || reqId === null) return;
        const label = req.name ? String(req.name) : '#' + reqId;
        if (!window.confirm(`Удалить заявку партнера "${label}"?`)) return;

        deleteBtn.disabled = true;
        try {
          await apiPost('admin_delete_partner_request', { partner_id: reqId });
          state.partnerRequests = state.partnerRequests.filter((item) => {
            const itemId = item.id !== undefined && item.id !== null ? item.id : item.request_id;
            return itemId !== reqId;
          });
          renderKpisAndCounts();
          renderPartnersTable();
          showToast('Заявка партнера удалена', 'success');
        } catch (err) {
          if (!handleAuthError(err)) {
            showToast(err.message || 'Не удалось удалить заявку партнера', 'error');
          }
        } finally {
          deleteBtn.disabled = false;
        }
      });

      tdActions.appendChild(deleteBtn);

      tr.appendChild(tdDate);
      tr.appendChild(tdName);
      tr.appendChild(tdResource);
      tr.appendChild(tdTg);
      tr.appendChild(tdActions);
      partnersTableBody.appendChild(tr);
    });
  }

  // Вкладка «Участники»
  function renderParticipantsTable() {
    if (!participantsTableBody) return;
    participantsTableBody.textContent = '';

    if (state.participants.length === 0) {
      participantsTableWrap.hidden = true;
      participantsEmpty.hidden = false;
      return;
    }

    participantsTableWrap.hidden = false;
    participantsEmpty.hidden = true;

    state.participants.forEach((participant) => {
      const tr = document.createElement('tr');
      const isActive = participant.active !== false;
      const portalUrl = buildPortalUrl(participant);

      // 1. Участник (имя + дата создания)
      const tdName = createCell('Участник');
      const nameBox = document.createElement('div');
      nameBox.className = 'admin-client-cell';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'admin-client-name';
      nameSpan.textContent = participant.name ? String(participant.name) : '-';
      nameBox.appendChild(nameSpan);

      if (participant.created_at) {
        const dateSpan = document.createElement('span');
        dateSpan.className = 'admin-lead-date';
        dateSpan.textContent = formatDate(participant.created_at);
        nameBox.appendChild(dateSpan);
      }
      tdName.appendChild(nameBox);

      // 2. Telegram
      const tdTg = createCell('Telegram');
      const tgUsername = cleanTelegramHandle(participant.telegram);
      if (tgUsername) {
        const tgLink = document.createElement('a');
        tgLink.className = 'admin-tg-link';
        tgLink.href = 'https://t.me/' + encodeURIComponent(tgUsername);
        tgLink.target = '_blank';
        tgLink.rel = 'noopener noreferrer';
        tgLink.textContent = '@' + tgUsername;
        tdTg.appendChild(tgLink);
      } else {
        tdTg.textContent = participant.telegram ? String(participant.telegram) : '-';
      }

      // 3. Тариф
      const tdPlan = createCell('Тариф');
      const planBadge = document.createElement('span');
      planBadge.className = 'admin-plan-pill';
      planBadge.textContent = formatPlanLabel(participant.plan);
      tdPlan.appendChild(planBadge);

      // 4. Статус
      const tdStatus = createCell('Статус');
      const statusBadge = document.createElement('span');
      statusBadge.className = 'admin-status-badge ' + (isActive ? 'is-active' : 'is-disabled');
      statusBadge.textContent = isActive ? 'Активен' : 'Отключен';
      tdStatus.appendChild(statusBadge);

      // 5. Доступ и управление
      const tdActions = createCell('Доступ и управление');
      const actionsBox = document.createElement('div');
      actionsBox.className = 'admin-promo-actions';

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn btn-ghost admin-mini-btn';
      copyBtn.textContent = 'Скопировать ссылку';
      copyBtn.addEventListener('click', () => {
        copyText(portalUrl, copyBtn, 'Скопировать ссылку');
      });

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'btn btn-ghost admin-mini-btn';
      toggleBtn.textContent = isActive ? 'Отключить' : 'Включить';
      toggleBtn.addEventListener('click', async () => {
        if (!participant.id) return;
        const targetActive = !isActive;
        toggleBtn.disabled = true;
        try {
          await apiPost('admin_toggle_participant', {
            participant_id: participant.id,
            active: targetActive
          });
          participant.active = targetActive;
          renderParticipantsTable();
          showToast(targetActive ? 'Доступ участника включен' : 'Доступ участника отключен', 'success');
        } catch (err) {
          if (!handleAuthError(err)) {
            showToast(err.message || 'Не удалось изменить статус доступа', 'error');
          }
        } finally {
          toggleBtn.disabled = false;
        }
      });

      actionsBox.appendChild(copyBtn);
      actionsBox.appendChild(toggleBtn);
      tdActions.appendChild(actionsBox);

      tr.appendChild(tdName);
      tr.appendChild(tdTg);
      tr.appendChild(tdPlan);
      tr.appendChild(tdStatus);
      tr.appendChild(tdActions);
      participantsTableBody.appendChild(tr);
    });
  }

  // Вкладка «Модули»
  function resetModuleForm() {
    if (!moduleForm) return;
    moduleForm.reset();
    moduleIdInput.value = '';
    moduleBlockInput.value = '1';
    moduleOrderInput.value = String(state.modules.length + 1);
    moduleIsOpenInput.checked = false;
    state.editingModuleAssetsJson = '[]';
    moduleFormTitle.textContent = 'НОВЫЙ МОДУЛЬ';
    moduleSubmitLabel.textContent = 'Сохранить модуль';
    moduleCancelEditBtn.hidden = true;
  }

  function ensureExpectedTypeOption(val) {
    if (!val || !moduleExpectedTypeSelect) return;
    const exists = Array.from(moduleExpectedTypeSelect.options).some((o) => o.value === val);
    if (!exists) {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = val;
      moduleExpectedTypeSelect.appendChild(opt);
    }
  }

  function fillModuleFormForEdit(mod) {
    if (!moduleForm || !mod) return;
    moduleIdInput.value = mod.id || '';
    moduleBlockInput.value = String(mod.block_num || 1);
    moduleOrderInput.value = String(mod.order_num || 1);
    moduleTitleInput.value = mod.title || '';
    moduleYoutubeInput.value = mod.youtube_url || '';
    moduleTaskInput.value = mod.task_text || '';
    const expType = mod.expected_type || DEFAULT_EXPECTED_TYPES[0];
    ensureExpectedTypeOption(expType);
    moduleExpectedTypeSelect.value = expType;
    moduleIsOpenInput.checked = Boolean(mod.is_open);
    state.editingModuleAssetsJson = mod.assets_json || '[]';

    moduleFormTitle.textContent = 'РЕДАКТИРОВАНИЕ МОДУЛЯ';
    moduleSubmitLabel.textContent = 'Сохранить изменения';
    moduleCancelEditBtn.hidden = false;
    moduleForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    moduleTitleInput.focus();
  }

  function getSortedModules() {
    return state.modules.slice().sort((a, b) => {
      const blockDiff = (Number(a.block_num) || 0) - (Number(b.block_num) || 0);
      if (blockDiff !== 0) return blockDiff;
      const orderDiff = (Number(a.order_num) || 0) - (Number(b.order_num) || 0);
      if (orderDiff !== 0) return orderDiff;
      return String(a.title || '').localeCompare(String(b.title || ''), 'ru');
    });
  }

  function renderModulesTable() {
    if (!modulesTableBody) return;
    modulesTableBody.textContent = '';

    const sorted = getSortedModules();
    if (sorted.length === 0) {
      modulesTableWrap.hidden = true;
      modulesEmpty.hidden = false;
      return;
    }

    modulesTableWrap.hidden = false;
    modulesEmpty.hidden = true;

    sorted.forEach((mod) => {
      const tr = document.createElement('tr');
      const isOpen = Boolean(mod.is_open);

      // 1. Блок и номер
      const tdBlock = createCell('Блок и номер');
      const blockBadge = document.createElement('span');
      blockBadge.className = 'admin-block-badge';
      blockBadge.textContent = `Блок ${Number(mod.block_num) || 1} \u2022 №${Number(mod.order_num) || 1}`;
      tdBlock.appendChild(blockBadge);

      // 2. Модуль (название, YouTube, краткий текст задания)
      const tdInfo = createCell('Модуль');
      const infoBox = document.createElement('div');
      infoBox.className = 'admin-item-cell';

      const titleSpan = document.createElement('span');
      titleSpan.className = 'admin-item-title';
      titleSpan.textContent = mod.title || '-';
      infoBox.appendChild(titleSpan);

      const validYoutube = safeHttpUrl(mod.youtube_url);
      if (validYoutube) {
        const ytLink = document.createElement('a');
        ytLink.className = 'admin-tg-link';
        ytLink.href = validYoutube;
        ytLink.target = '_blank';
        ytLink.rel = 'noopener noreferrer';
        ytLink.textContent = 'Открыть ролик YouTube';
        infoBox.appendChild(ytLink);
      }

      if (mod.task_text && String(mod.task_text).trim()) {
        const descP = document.createElement('p');
        descP.className = 'admin-item-desc';
        descP.textContent = String(mod.task_text).trim();
        infoBox.appendChild(descP);
      }
      tdInfo.appendChild(infoBox);

      // 3. Формат сдачи
      const tdExpected = createCell('Формат сдачи');
      const expBadge = document.createElement('span');
      expBadge.className = 'admin-expected-badge';
      expBadge.textContent = mod.expected_type || '-';
      tdExpected.appendChild(expBadge);

      // 4. Статус
      const tdStatus = createCell('Статус');
      const statusBadge = document.createElement('span');
      statusBadge.className = 'admin-status-badge ' + (isOpen ? 'is-active' : 'is-disabled');
      statusBadge.textContent = isOpen ? 'Открыт' : 'Скрыт';
      tdStatus.appendChild(statusBadge);

      // 5. Управление
      const tdActions = createCell('Управление');
      const actionsBox = document.createElement('div');
      actionsBox.className = 'admin-promo-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-ghost admin-mini-btn';
      editBtn.textContent = 'Редактировать';
      editBtn.addEventListener('click', () => fillModuleFormForEdit(mod));

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn btn-ghost admin-mini-btn is-danger';
      deleteBtn.textContent = 'Удалить';
      deleteBtn.addEventListener('click', async () => {
        if (!mod.id) return;
        const label = mod.title ? String(mod.title) : '#' + mod.id;
        if (!window.confirm(`Удалить модуль "${label}"?`)) return;

        deleteBtn.disabled = true;
        try {
          await apiPost('admin_delete_module', { module_id: mod.id });
          state.modules = state.modules.filter((item) => item.id !== mod.id);
          if (moduleIdInput && moduleIdInput.value === mod.id) {
            resetModuleForm();
          }
          renderKpisAndCounts();
          renderModulesTable();
          renderHwModuleDropdown();
          showToast('Модуль удален', 'success');
        } catch (err) {
          if (!handleAuthError(err)) {
            showToast(err.message || 'Не удалось удалить модуль', 'error');
          }
        } finally {
          deleteBtn.disabled = false;
        }
      });

      actionsBox.appendChild(editBtn);
      actionsBox.appendChild(deleteBtn);
      tdActions.appendChild(actionsBox);

      tr.appendChild(tdBlock);
      tr.appendChild(tdInfo);
      tr.appendChild(tdExpected);
      tr.appendChild(tdStatus);
      tr.appendChild(tdActions);
      modulesTableBody.appendChild(tr);
    });
  }

  // Вкладка «Материалы»
  function parseAllowedPlans(raw) {
    let tokens = [];
    if (Array.isArray(raw)) {
      tokens = raw.map((item) => String(item || '').trim());
    } else if (typeof raw === 'string') {
      const text = raw.trim();
      if (!text) return ALL_PLAN_KEYS.slice();
      if (text.startsWith('[')) {
        try {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) {
            tokens = parsed.map((item) => String(item || '').trim());
          } else {
            tokens = text.split(',').map((s) => s.trim());
          }
        } catch (e) {
          tokens = text.split(',').map((s) => s.trim());
        }
      } else {
        tokens = text.split(',').map((s) => s.trim());
      }
    } else {
      return ALL_PLAN_KEYS.slice();
    }

    const matched = new Set();
    tokens.forEach((tok) => {
      const t = tok.toLowerCase();
      if (t === 'base' || t === 'базовый') matched.add('base');
      else if (t === 'setups' || t === 'сетапы +' || t === 'сетапы+' || t === 'сетапы') matched.add('setups');
      else if (t === 'engineer' || t === 'личный инженер' || t === 'инженер') matched.add('engineer');
    });

    const ordered = ALL_PLAN_KEYS.filter((k) => matched.has(k));
    return ordered.length > 0 ? ordered : ALL_PLAN_KEYS.slice();
  }

  function setSelectedMaterialPlans(plans) {
    const allowedSet = new Set(parseAllowedPlans(plans));
    materialPlanCheckboxes.forEach((cb) => {
      cb.checked = allowedSet.has(cb.value);
    });
  }

  function getSelectedMaterialPlans() {
    return materialPlanCheckboxes
      .filter((cb) => cb.checked && ALL_PLAN_KEYS.includes(cb.value))
      .map((cb) => cb.value);
  }

  function resetMaterialForm() {
    if (!materialForm) return;
    materialForm.reset();
    materialIdInput.value = '';
    materialOrderInput.value = String(state.materials.length + 1);
    materialIsActiveInput.checked = true;
    setSelectedMaterialPlans(ALL_PLAN_KEYS);
    materialFormTitle.textContent = 'НОВЫЙ МАТЕРИАЛ';
    materialSubmitLabel.textContent = 'Сохранить материал';
    materialCancelEditBtn.hidden = true;
  }

  function fillMaterialFormForEdit(mat) {
    if (!materialForm || !mat) return;
    materialIdInput.value = mat.id || '';
    materialOrderInput.value = String(mat.order_num || 1);
    materialTitleInput.value = mat.title || '';
    materialUrlInput.value = mat.url || '';
    materialDescInput.value = mat.description || '';
    materialIsActiveInput.checked = Boolean(mat.is_active);
    setSelectedMaterialPlans(mat.allowed_plans);

    materialFormTitle.textContent = 'РЕДАКТИРОВАНИЕ МАТЕРИАЛА';
    materialSubmitLabel.textContent = 'Сохранить изменения';
    materialCancelEditBtn.hidden = false;
    materialForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    materialTitleInput.focus();
  }

  function getSortedMaterials() {
    return state.materials.slice().sort((a, b) => {
      const orderDiff = (Number(a.order_num) || 0) - (Number(b.order_num) || 0);
      if (orderDiff !== 0) return orderDiff;
      return String(a.title || '').localeCompare(String(b.title || ''), 'ru');
    });
  }

  function renderMaterialsTable() {
    if (!materialsTableBody) return;
    materialsTableBody.textContent = '';

    const sorted = getSortedMaterials();
    if (sorted.length === 0) {
      materialsTableWrap.hidden = true;
      materialsEmpty.hidden = false;
      return;
    }

    materialsTableWrap.hidden = false;
    materialsEmpty.hidden = true;

    sorted.forEach((mat) => {
      const tr = document.createElement('tr');
      const isActive = Boolean(mat.is_active);

      // 1. Порядковый номер
      const tdOrder = createCell('№');
      const orderSpan = document.createElement('span');
      orderSpan.className = 'admin-order-num';
      orderSpan.textContent = '#' + String(Number(mat.order_num) || 1);
      tdOrder.appendChild(orderSpan);

      // 2. Материал (название + описание)
      const tdInfo = createCell('Материал');
      const infoBox = document.createElement('div');
      infoBox.className = 'admin-item-cell';

      const titleSpan = document.createElement('span');
      titleSpan.className = 'admin-item-title';
      titleSpan.textContent = mat.title || '-';
      infoBox.appendChild(titleSpan);

      if (mat.description && String(mat.description).trim()) {
        const descP = document.createElement('p');
        descP.className = 'admin-item-desc';
        descP.textContent = String(mat.description).trim();
        infoBox.appendChild(descP);
      }
      tdInfo.appendChild(infoBox);

      // 3. Ссылка
      const tdUrl = createCell('Ссылка');
      const validUrl = safeHttpUrl(mat.url);
      if (validUrl) {
        const link = document.createElement('a');
        link.className = 'admin-resource-link';
        link.href = validUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = String(mat.url);
        tdUrl.appendChild(link);
      } else {
        tdUrl.textContent = mat.url ? String(mat.url) : '-';
      }

      // 4. Тарифы
      const tdPlans = createCell('Тарифы');
      const plansWrap = document.createElement('div');
      plansWrap.className = 'admin-material-plans';
      const allowedPlans = parseAllowedPlans(mat.allowed_plans);
      allowedPlans.forEach((planKey) => {
        const pill = document.createElement('span');
        pill.className = 'admin-hw-plan-pill'
          + (planKey === 'setups' ? ' is-setups' : planKey === 'engineer' ? ' is-engineer' : '');
        pill.textContent = PLAN_LABELS[planKey] || planKey;
        plansWrap.appendChild(pill);
      });
      tdPlans.appendChild(plansWrap);

      // 5. Статус
      const tdStatus = createCell('Статус');
      const statusBadge = document.createElement('span');
      statusBadge.className = 'admin-status-badge ' + (isActive ? 'is-active' : 'is-disabled');
      statusBadge.textContent = isActive ? 'Показан' : 'Скрыт';
      tdStatus.appendChild(statusBadge);

      // 6. Управление
      const tdActions = createCell('Управление');
      const actionsBox = document.createElement('div');
      actionsBox.className = 'admin-promo-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-ghost admin-mini-btn';
      editBtn.textContent = 'Редактировать';
      editBtn.addEventListener('click', () => fillMaterialFormForEdit(mat));

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn btn-ghost admin-mini-btn is-danger';
      deleteBtn.textContent = 'Удалить';
      deleteBtn.addEventListener('click', async () => {
        if (!mat.id) return;
        const label = mat.title ? String(mat.title) : '#' + mat.id;
        if (!window.confirm(`Удалить материал "${label}"?`)) return;

        deleteBtn.disabled = true;
        try {
          await apiPost('admin_delete_material', { material_id: mat.id });
          state.materials = state.materials.filter((item) => item.id !== mat.id);
          if (materialIdInput && materialIdInput.value === mat.id) {
            resetMaterialForm();
          }
          renderKpisAndCounts();
          renderMaterialsTable();
          showToast('Материал удален', 'success');
        } catch (err) {
          if (!handleAuthError(err)) {
            showToast(err.message || 'Не удалось удалить материал', 'error');
          }
        } finally {
          deleteBtn.disabled = false;
        }
      });

      actionsBox.appendChild(editBtn);
      actionsBox.appendChild(deleteBtn);
      tdActions.appendChild(actionsBox);

      tr.appendChild(tdOrder);
      tr.appendChild(tdInfo);
      tr.appendChild(tdUrl);
      tr.appendChild(tdPlans);
      tr.appendChild(tdStatus);
      tr.appendChild(tdActions);
      materialsTableBody.appendChild(tr);
    });
  }

  // Вкладка «Проверка ДЗ»
  function normalizeHwStatus(rawStatus) {
    const val = String(rawStatus || '').trim().toLowerCase();
    if (val === 'принято') return 'Принято';
    if (val === 'на доработку') return 'На доработку';
    return 'На проверке';
  }

  function getHwStatusClass(status) {
    const normalized = normalizeHwStatus(status);
    if (normalized === 'Принято') return 'is-accepted';
    if (normalized === 'На доработку') return 'is-rework';
    return 'is-pending';
  }

  function formatFileSize(bytes) {
    const num = Number(bytes);
    if (!Number.isFinite(num) || num <= 0) return '0 Б';
    if (num < 1024) return `${num} Б`;
    if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} КБ`;
    return `${(num / (1024 * 1024)).toFixed(2)} МБ`;
  }

  function getModuleMetaForSubmission(sub) {
    const modId = String((sub && sub.module_id) || '');
    const found = state.modules.find((m) => m && String(m.id) === modId) || null;
    const blockNum = found ? (Number(found.block_num) || 0) : 0;
    const orderNum = found ? (Number(found.order_num) || 0) : 0;
    const title = (sub && sub.module_title) || (found && found.title) || 'Без названия';
    let badgeText = '';
    if (blockNum > 0 && orderNum > 0) {
      badgeText = `Блок ${blockNum} · Модуль ${orderNum}`;
    } else if (orderNum > 0) {
      badgeText = `Модуль ${orderNum}`;
    } else if (blockNum > 0) {
      badgeText = `Блок ${blockNum}`;
    }
    return { blockNum, orderNum, title, badgeText };
  }

  function renderHwModuleDropdown() {
    if (!hwModuleFilter) return;

    const optionsMap = new Map();
    const sortedModules = [...state.modules].sort((a, b) => {
      const blockDiff = (Number(a.block_num) || 0) - (Number(b.block_num) || 0);
      if (blockDiff !== 0) return blockDiff;
      return (Number(a.order_num) || 0) - (Number(b.order_num) || 0);
    });

    sortedModules.forEach((mod) => {
      if (!mod || !mod.id) return;
      const b = Number(mod.block_num) || 0;
      const o = Number(mod.order_num) || 0;
      const prefix = b > 0 ? `Б${b}·М${o || 1}` : `М${o || 1}`;
      const label = `${prefix} — ${mod.title || 'Без названия'}`;
      optionsMap.set(String(mod.id), label);
    });

    state.submissions.forEach((sub) => {
      if (!sub || !sub.module_id) return;
      const idStr = String(sub.module_id);
      if (!optionsMap.has(idStr)) {
        optionsMap.set(idStr, sub.module_title || idStr);
      }
    });

    const prevValue = state.hwModuleFilter;
    hwModuleFilter.textContent = '';

    const optAll = document.createElement('option');
    optAll.value = 'all';
    optAll.textContent = 'Все модули';
    hwModuleFilter.appendChild(optAll);

    optionsMap.forEach((label, id) => {
      const opt = document.createElement('option');
      opt.value = id;
      opt.textContent = label;
      hwModuleFilter.appendChild(opt);
    });

    if (prevValue === 'all' || optionsMap.has(prevValue)) {
      hwModuleFilter.value = prevValue;
    } else {
      state.hwModuleFilter = 'all';
      hwModuleFilter.value = 'all';
    }
  }

  function renderHwStatusPills() {
    if (!hwStatusPills) return;

    const counts = {
      all: state.submissions.length,
      'На проверке': 0,
      'На доработку': 0,
      'Принято': 0
    };

    state.submissions.forEach((sub) => {
      const st = normalizeHwStatus(sub.status);
      if (Object.prototype.hasOwnProperty.call(counts, st)) {
        counts[st] += 1;
      }
    });

    hwStatusPills.textContent = '';

    HW_STATUS_ITEMS.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'admin-filter-pill' + (state.hwStatusFilter === item.value ? ' is-active' : '');
      btn.textContent = `${item.label} (${counts[item.value] || 0})`;
      btn.addEventListener('click', () => {
        state.hwStatusFilter = item.value;
        renderHwStatusPills();
        renderHomeworksList();
      });
      hwStatusPills.appendChild(btn);
    });
  }

  function getFilteredSubmissions() {
    const query = state.hwSearchQuery.trim().toLowerCase();

    return state.submissions.filter((sub) => {
      if (state.hwStatusFilter !== 'all') {
        if (normalizeHwStatus(sub.status) !== state.hwStatusFilter) return false;
      }

      if (state.hwModuleFilter !== 'all') {
        if (String(sub.module_id || '') !== state.hwModuleFilter) return false;
      }

      if (query) {
        const modMeta = getModuleMetaForSubmission(sub);
        const haystack = [
          sub.participant_name,
          sub.participant_telegram,
          formatPlanLabel(sub.participant_plan),
          modMeta.title,
          modMeta.badgeText,
          sub.comment,
          sub.expert_comment
        ]
          .map((v) => String(v || '').toLowerCase())
          .join(' ');
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }

  async function downloadHwFile(fileKey, filename, btn) {
    if (!fileKey) return;
    // Открываем вкладку синхронно до await для совместимости с Safari
    const downloadWin = window.open('', '_blank');
    const prevText = btn.textContent;
    btn.textContent = 'Загрузка...';
    btn.disabled = true;

    try {
      const data = await apiPost('admin_hw_file_url', {
        file_key: fileKey,
        filename: filename || ''
      });
      if (!data || !data.url) {
        throw new Error('Ссылка на файл не получена');
      }
      if (downloadWin && !downloadWin.closed) {
        downloadWin.location.href = data.url;
      } else {
        window.location.href = data.url;
      }
    } catch (err) {
      if (downloadWin && !downloadWin.closed) downloadWin.close();
      if (!handleAuthError(err)) {
        showToast(err.message || 'Не удалось получить ссылку на файл', 'error');
      }
    } finally {
      btn.textContent = prevText;
      btn.disabled = false;
    }
  }

  async function loadSubmissions(key, options) {
    const opts = options || {};
    const authKey = key || state.adminKey;
    if (!authKey) return;

    if (!opts.silent) {
      state.hwLoading = true;
      state.hwError = '';
      renderHomeworksList();
    }
    if (hwRefreshBtn && opts.isRefresh) {
      hwRefreshBtn.disabled = true;
      hwRefreshBtn.textContent = 'Обновляем...';
    }

    try {
      const data = await apiPost('admin_submissions_list', {}, authKey);
      state.submissions = Array.isArray(data.submissions) ? data.submissions : [];
      state.hwError = '';
      if (opts.isRefresh) {
        showToast('Список ДЗ обновлен', 'success');
      }
    } catch (err) {
      if (!handleAuthError(err)) {
        const msg = (err && err.message) || 'Не удалось загрузить домашние задания';
        state.hwError = msg;
        if (opts.isRefresh || opts.silent) {
          showToast(msg, 'error');
        }
      }
    } finally {
      state.hwLoading = false;
      if (hwRefreshBtn && opts.isRefresh) {
        hwRefreshBtn.disabled = false;
        hwRefreshBtn.textContent = 'Обновить ДЗ';
      }
      renderKpisAndCounts();
      renderHwModuleDropdown();
      renderHwStatusPills();
      renderHomeworksList();
    }
  }

  function renderHomeworksList() {
    if (!hwSubmissionsList || !hwEmpty || !hwLoading || !hwError) return;

    if (state.hwLoading) {
      hwLoading.hidden = false;
      hwError.hidden = true;
      hwSubmissionsList.hidden = true;
      hwEmpty.hidden = true;
      return;
    }

    hwLoading.hidden = true;

    if (state.hwError) {
      hwErrorText.textContent = state.hwError;
      hwError.hidden = false;
      hwSubmissionsList.hidden = true;
      hwEmpty.hidden = true;
      return;
    }

    hwError.hidden = true;

    const filtered = getFilteredSubmissions();
    hwSubmissionsList.textContent = '';

    if (filtered.length === 0) {
      hwSubmissionsList.hidden = true;
      hwEmpty.hidden = false;
      hwEmpty.textContent = state.submissions.length === 0
        ? 'Домашних заданий пока нет.'
        : 'Домашних заданий по выбранным фильтрам не найдено.';
      return;
    }

    hwSubmissionsList.hidden = false;
    hwEmpty.hidden = true;

    filtered.forEach((sub) => {
      const subId = String(sub.id || '');
      const statusNorm = normalizeHwStatus(sub.status);
      const statusCls = getHwStatusClass(statusNorm);
      const modMeta = getModuleMetaForSubmission(sub);
      const planLabel = formatPlanLabel(sub.participant_plan);
      const planLower = planLabel.toLowerCase();
      const files = Array.isArray(sub.files) ? sub.files.filter((f) => f && f.key) : [];
      const extUrl = safeHttpUrl(sub.external_url);
      const studentComment = String(sub.comment || '').trim();
      const expertComment = String(sub.expert_comment || '').trim();
      const expertVideoUrl = String(sub.expert_video_url || '').trim();
      const pointsAwarded = Number(sub.points_awarded) || 0;
      const isExpanded = state.expandedHwIds.has(subId);

      const card = document.createElement('article');
      card.className = 'admin-hw-card' + (statusNorm === 'На проверке' ? ' is-pending' : '');

      // 1. Шапка карточки: ученик + статус и дата
      const head = document.createElement('div');
      head.className = 'admin-hw-card-head';

      const studentBox = document.createElement('div');
      studentBox.className = 'admin-hw-student';

      const nameEl = document.createElement('span');
      nameEl.className = 'admin-hw-student-name';
      nameEl.textContent = sub.participant_name ? String(sub.participant_name) : 'Без имени';
      studentBox.appendChild(nameEl);

      const tgUsername = cleanTelegramHandle(sub.participant_telegram);
      if (tgUsername) {
        const tgLink = document.createElement('a');
        tgLink.className = 'admin-tg-link';
        tgLink.href = 'https://t.me/' + encodeURIComponent(tgUsername);
        tgLink.target = '_blank';
        tgLink.rel = 'noopener noreferrer';
        tgLink.textContent = '@' + tgUsername;
        studentBox.appendChild(tgLink);
      } else if (sub.participant_telegram) {
        const tgText = document.createElement('span');
        tgText.className = 'admin-lead-date';
        tgText.textContent = String(sub.participant_telegram);
        studentBox.appendChild(tgText);
      }

      const planBadge = document.createElement('span');
      planBadge.className = 'admin-hw-plan-pill'
        + (planLower.includes('инженер') ? ' is-engineer' : (planLower.includes('сетап') ? ' is-setups' : ''));
      planBadge.textContent = planLabel;
      studentBox.appendChild(planBadge);

      const metaRight = document.createElement('div');
      metaRight.className = 'admin-hw-meta-right';

      const statusBadge = document.createElement('span');
      statusBadge.className = 'admin-hw-status-badge ' + statusCls;
      statusBadge.textContent = statusNorm;
      metaRight.appendChild(statusBadge);

      const dateEl = document.createElement('span');
      dateEl.className = 'admin-hw-date';
      dateEl.textContent = sub.updated_at ? `${formatDate(sub.updated_at)} МСК` : '-';
      metaRight.appendChild(dateEl);

      head.appendChild(studentBox);
      head.appendChild(metaRight);
      card.appendChild(head);

      // 2. Модуль и баллы
      const modRow = document.createElement('div');
      modRow.className = 'admin-hw-module-row';

      if (modMeta.badgeText) {
        const modBadge = document.createElement('span');
        modBadge.className = 'admin-block-badge';
        modBadge.textContent = modMeta.badgeText;
        modRow.appendChild(modBadge);
      }

      const modTitle = document.createElement('span');
      modTitle.className = 'admin-hw-module-title';
      modTitle.textContent = modMeta.title;
      modRow.appendChild(modTitle);

      if (pointsAwarded > 0) {
        const ptsBadge = document.createElement('span');
        ptsBadge.className = 'admin-hw-points-badge';
        ptsBadge.textContent = `+${pointsAwarded} очк.`;
        modRow.appendChild(ptsBadge);
      }

      card.appendChild(modRow);

      // 3. Контент отправки (комментарий, ссылка, файлы)
      if (studentComment || extUrl || files.length > 0) {
        const contentBox = document.createElement('div');
        contentBox.className = 'admin-hw-content';

        if (studentComment) {
          const commentBox = document.createElement('div');
          commentBox.className = 'admin-hw-comment-box';
          const commentLabel = document.createElement('span');
          commentLabel.className = 'admin-hw-comment-label';
          commentLabel.textContent = 'Комментарий ученика';
          commentBox.appendChild(commentLabel);
          commentBox.appendChild(document.createTextNode(studentComment));
          contentBox.appendChild(commentBox);
        }

        if (extUrl) {
          const linkRow = document.createElement('div');
          linkRow.className = 'admin-hw-ext-link-row';
          const linkPrefix = document.createElement('strong');
          linkPrefix.textContent = 'Внешняя ссылка:';
          const linkEl = document.createElement('a');
          linkEl.className = 'admin-resource-link';
          linkEl.href = extUrl;
          linkEl.target = '_blank';
          linkEl.rel = 'noopener noreferrer';
          linkEl.textContent = String(sub.external_url || extUrl);
          linkRow.appendChild(linkPrefix);
          linkRow.appendChild(linkEl);
          contentBox.appendChild(linkRow);
        }

        if (files.length > 0) {
          const filesWrap = document.createElement('div');
          filesWrap.className = 'admin-hw-files';

          files.forEach((file) => {
            const fileRow = document.createElement('div');
            fileRow.className = 'admin-hw-file-row';

            const fileInfo = document.createElement('div');
            fileInfo.className = 'admin-hw-file-info';

            const fileName = document.createElement('span');
            fileName.className = 'admin-hw-file-name';
            fileName.textContent = String(file.name || file.key.split('/').pop() || 'Файл');
            fileInfo.appendChild(fileName);

            if (Number(file.size) > 0) {
              const fileSize = document.createElement('span');
              fileSize.className = 'admin-hw-file-size';
              fileSize.textContent = formatFileSize(file.size);
              fileInfo.appendChild(fileSize);
            }

            const dlBtn = document.createElement('button');
            dlBtn.type = 'button';
            dlBtn.className = 'btn btn-ghost admin-mini-btn';
            dlBtn.textContent = 'Скачать';
            dlBtn.addEventListener('click', () => {
              downloadHwFile(String(file.key), String(file.name || ''), dlBtn);
            });

            fileRow.appendChild(fileInfo);
            fileRow.appendChild(dlBtn);
            filesWrap.appendChild(fileRow);
          });

          contentBox.appendChild(filesWrap);
        }

        card.appendChild(contentBox);
      }

      // Превью уже сохраненного разбора (когда форма свернута)
      if (!isExpanded && (expertComment || expertVideoUrl)) {
        const preview = document.createElement('div');
        preview.className = 'admin-hw-review-preview';
        if (expertComment) {
          const previewText = document.createElement('div');
          const lbl = document.createElement('strong');
          lbl.textContent = 'Разбор тренера: ';
          previewText.appendChild(lbl);
          previewText.appendChild(document.createTextNode(expertComment));
          preview.appendChild(previewText);
        }
        const safeVideo = safeHttpUrl(expertVideoUrl);
        if (safeVideo) {
          const videoRow = document.createElement('div');
          const lbl = document.createElement('strong');
          lbl.textContent = 'Видеоразбор: ';
          const a = document.createElement('a');
          a.className = 'admin-resource-link';
          a.href = safeVideo;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = expertVideoUrl;
          videoRow.appendChild(lbl);
          videoRow.appendChild(a);
          preview.appendChild(videoRow);
        }
        card.appendChild(preview);
      }

      // 4. Кнопка раскрытия формы проверки
      const footer = document.createElement('div');
      footer.className = 'admin-hw-card-footer';

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = isExpanded
        ? 'btn btn-ghost admin-mini-btn'
        : 'btn btn-ghost admin-mini-btn admin-access-btn';
      toggleBtn.textContent = isExpanded
        ? 'Скрыть форму проверки'
        : (statusNorm === 'На проверке' ? 'Проверить ДЗ' : 'Редактировать разбор');
      toggleBtn.setAttribute('aria-expanded', String(isExpanded));

      footer.appendChild(toggleBtn);
      card.appendChild(footer);

      // 5. Раскрывающаяся форма проверки
      const reviewForm = document.createElement('form');
      reviewForm.className = 'admin-hw-review-form';
      reviewForm.noValidate = true;
      reviewForm.hidden = !isExpanded;

      const grid = document.createElement('div');
      grid.className = 'admin-hw-review-grid';

      // Статус
      const statusField = document.createElement('div');
      statusField.className = 'admin-field';
      const statusLbl = document.createElement('label');
      statusLbl.className = 'admin-field-label';
      statusLbl.textContent = 'Статус проверки';
      const statusSel = document.createElement('select');
      statusSel.className = 'input admin-input-compact admin-select-input';
      HW_EDITABLE_STATUSES.forEach((stItem) => {
        const opt = document.createElement('option');
        opt.value = stItem.value;
        opt.textContent = stItem.label;
        if (stItem.value === statusNorm) opt.selected = true;
        statusSel.appendChild(opt);
      });
      statusField.appendChild(statusLbl);
      statusField.appendChild(statusSel);

      // Баллы
      const pointsField = document.createElement('div');
      pointsField.className = 'admin-field';
      const pointsLbl = document.createElement('label');
      pointsLbl.className = 'admin-field-label';
      pointsLbl.textContent = 'Очки в лидерборд';
      const pointsInput = document.createElement('input');
      pointsInput.type = 'number';
      pointsInput.className = 'input admin-input-compact';
      pointsInput.min = '0';
      pointsInput.step = '1';
      pointsInput.value = String(Math.max(0, Math.floor(pointsAwarded)));
      pointsField.appendChild(pointsLbl);
      pointsField.appendChild(pointsInput);

      grid.appendChild(statusField);
      grid.appendChild(pointsField);
      reviewForm.appendChild(grid);

      // Ссылка на видеоразбор
      const videoField = document.createElement('div');
      videoField.className = 'admin-field';
      const videoLbl = document.createElement('label');
      videoLbl.className = 'admin-field-label';
      videoLbl.textContent = 'Ссылка на видеоразбор (YouTube или внешняя)';
      const videoInput = document.createElement('input');
      videoInput.type = 'url';
      videoInput.className = 'input admin-input-compact';
      videoInput.placeholder = 'https://www.youtube.com/watch?v=...';
      videoInput.value = expertVideoUrl;
      videoInput.autocomplete = 'off';
      videoInput.spellcheck = false;
      videoField.appendChild(videoLbl);
      videoField.appendChild(videoInput);
      reviewForm.appendChild(videoField);

      // Комментарий тренера
      const commentField = document.createElement('div');
      commentField.className = 'admin-field';
      const commentLbl = document.createElement('label');
      commentLbl.className = 'admin-field-label';
      commentLbl.textContent = 'Тренерский разбор';
      const commentArea = document.createElement('textarea');
      commentArea.className = 'input admin-textarea';
      commentArea.rows = 3;
      commentArea.placeholder = 'Напишите разбор ошибок, точки торможения, рекомендации...';
      commentArea.value = expertComment;
      commentField.appendChild(commentLbl);
      commentField.appendChild(commentArea);
      reviewForm.appendChild(commentField);

      // Кнопка сохранения
      const actionsRow = document.createElement('div');
      actionsRow.className = 'admin-hw-review-actions';

      const submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.className = 'btn admin-save-btn';
      submitBtn.textContent = 'Сохранить проверку';
      actionsRow.appendChild(submitBtn);
      reviewForm.appendChild(actionsRow);

      toggleBtn.addEventListener('click', () => {
        if (state.expandedHwIds.has(subId)) {
          state.expandedHwIds.delete(subId);
        } else {
          state.expandedHwIds.add(subId);
        }
        renderHomeworksList();
      });

      reviewForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!subId) return;

        const nextStatus = statusSel.value;
        const rawPoints = pointsInput.value.trim();
        const parsedPoints = rawPoints === '' ? 0 : Number(rawPoints);
        if (!Number.isInteger(parsedPoints) || parsedPoints < 0) {
          showToast('Очки должны быть целым числом ≥ 0', 'error');
          pointsInput.focus();
          return;
        }

        const nextComment = commentArea.value.trim();
        const nextVideoUrl = videoInput.value.trim();

        submitBtn.disabled = true;
        submitBtn.textContent = 'Сохранение...';

        try {
          await apiPost('admin_review_submission', {
            submission_id: subId,
            status: nextStatus,
            expert_comment: nextComment,
            expert_video_url: nextVideoUrl,
            points_awarded: parsedPoints
          });

          state.expandedHwIds.delete(subId);
          showToast('Проверка сохранена', 'success');
          await Promise.allSettled([
            loadSubmissions(state.adminKey, { silent: true }),
            loadLeaderboard(state.adminKey, { silent: true })
          ]);
        } catch (err) {
          if (!handleAuthError(err)) {
            showToast(err.message || 'Не удалось сохранить проверку', 'error');
          }
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Сохранить проверку';
        }
      });

      card.appendChild(reviewForm);
      hwSubmissionsList.appendChild(card);
    });
  }

  // Вкладка «Лидерборд»
  function renderLeaderboardParticipantsDatalist() {
    if (!leaderboardParticipantsList) return;
    leaderboardParticipantsList.textContent = '';

    const seen = new Set();
    state.participants.forEach((p) => {
      const name = String((p && p.name) || '').trim();
      if (!name) return;
      const key = name.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);

      const opt = document.createElement('option');
      opt.value = name;
      leaderboardParticipantsList.appendChild(opt);
    });
  }

  function resetLeaderboardForm() {
    if (!leaderboardForm) return;
    leaderboardForm.reset();
    if (leaderboardOriginalNameInput) leaderboardOriginalNameInput.value = '';
    if (leaderboardPointsInput) leaderboardPointsInput.value = '0';
    if (leaderboardFormTitle) leaderboardFormTitle.textContent = 'ДОБАВИТЬ ПИЛОТА В ЛИДЕРБОРД';
    if (leaderboardSubmitLabel) leaderboardSubmitLabel.textContent = 'Сохранить';
  }

  function fillLeaderboardFormForEdit(item) {
    if (!leaderboardForm || !item) return;
    if (leaderboardOriginalNameInput) leaderboardOriginalNameInput.value = item.name || '';
    if (leaderboardNameInput) leaderboardNameInput.value = item.name || '';
    if (leaderboardPointsInput) leaderboardPointsInput.value = String(Number(item.points) || 0);
    if (leaderboardFormTitle) leaderboardFormTitle.textContent = 'РЕДАКТИРОВАНИЕ ЗАПИСИ';
    if (leaderboardSubmitLabel) leaderboardSubmitLabel.textContent = 'Сохранить изменения';
    leaderboardForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (leaderboardPointsInput) {
      leaderboardPointsInput.focus();
      leaderboardPointsInput.select();
    }
  }

  function resolveParticipantMetaForLeaderboard(item) {
    const rawName = String((item && item.name) || '').trim().toLowerCase();
    const matched = rawName
      ? state.participants.find((p) => p && String(p.name || '').trim().toLowerCase() === rawName)
      : null;

    return {
      telegram: (item && item.participant_telegram) || (matched && matched.telegram) || '',
      plan: (item && item.participant_plan) || (matched && matched.plan) || '',
      linked: Boolean((item && item.participant_id) || matched)
    };
  }

  function getSortedLeaderboard() {
    const sorted = state.leaderboard
      .filter((item) => item && String(item.name || '').trim() !== '')
      .slice()
      .sort((a, b) => {
        const ptsDiff = (Number(b.points) || 0) - (Number(a.points) || 0);
        if (ptsDiff !== 0) return ptsDiff;
        return String(a.name || '').localeCompare(String(b.name || ''), 'ru', { sensitivity: 'base' });
      });

    return sorted.map((item, idx) => Object.assign({}, item, { rank: idx + 1 }));
  }

  async function loadLeaderboard(key, options) {
    const opts = options || {};
    const authKey = key || state.adminKey;
    if (!authKey) return;

    try {
      const data = await apiPost('admin_leaderboard_list', {}, authKey);
      if (Array.isArray(data.items)) {
        state.leaderboard = data.items;
      }
      renderKpisAndCounts();
      renderLeaderboardTable();
    } catch (err) {
      if (!handleAuthError(err) && !opts.silent) {
        showToast(err.message || 'Не удалось загрузить лидерборд', 'error');
      }
    }
  }

  async function adjustLeaderboardPoints(item, delta, disableButtons) {
    if (!item || !item.name) return;
    const btns = Array.isArray(disableButtons) ? disableButtons : [];
    btns.forEach((b) => { if (b) b.disabled = true; });

    try {
      const res = await apiPost('admin_save_leaderboard', {
        name: item.name,
        delta
      });
      const updatedPoints = res && res.item && Number.isFinite(Number(res.item.points))
        ? Number(res.item.points)
        : (Number(item.points) || 0) + delta;

      const idx = state.leaderboard.findIndex((row) => row && row.name === item.name);
      if (idx >= 0) {
        state.leaderboard[idx] = Object.assign({}, state.leaderboard[idx], { points: updatedPoints });
      } else {
        state.leaderboard.push({ name: item.name, points: updatedPoints });
      }

      if (leaderboardOriginalNameInput && leaderboardOriginalNameInput.value === item.name && leaderboardPointsInput) {
        leaderboardPointsInput.value = String(updatedPoints);
      }

      renderKpisAndCounts();
      renderLeaderboardTable();
      const sign = delta > 0 ? `+${delta}` : String(delta);
      showToast(`${item.name}: ${sign} (${updatedPoints} очк.)`, 'success');
    } catch (err) {
      if (!handleAuthError(err)) {
        showToast(err.message || 'Не удалось изменить очки', 'error');
      }
    } finally {
      btns.forEach((b) => { if (b) b.disabled = false; });
    }
  }

  function renderLeaderboardTable() {
    if (!leaderboardTableBody) return;
    leaderboardTableBody.textContent = '';

    const ranked = getSortedLeaderboard();
    const hasSearch = ranked.length > 5 || state.leaderboardSearchQuery.trim() !== '';
    if (leaderboardSearchBar) {
      leaderboardSearchBar.hidden = !hasSearch;
    }

    const query = state.leaderboardSearchQuery.trim().toLowerCase();
    const filtered = query
      ? ranked.filter((item) => {
          const meta = resolveParticipantMetaForLeaderboard(item);
          const haystack = [item.name, meta.telegram]
            .map((v) => String(v || '').toLowerCase())
            .join(' ');
          return haystack.includes(query);
        })
      : ranked;

    if (filtered.length === 0) {
      if (leaderboardTableWrap) leaderboardTableWrap.hidden = true;
      if (leaderboardEmpty) {
        leaderboardEmpty.hidden = false;
        leaderboardEmpty.textContent = ranked.length === 0
          ? 'В лидерборде пока нет записей. Добавьте пилота в форме выше или начислите баллы при проверке ДЗ.'
          : 'Пилотов по вашему запросу не найдено.';
      }
      return;
    }

    if (leaderboardTableWrap) leaderboardTableWrap.hidden = false;
    if (leaderboardEmpty) leaderboardEmpty.hidden = true;

    filtered.forEach((item) => {
      const tr = document.createElement('tr');
      const meta = resolveParticipantMetaForLeaderboard(item);

      // 1. Место
      const tdRank = createCell('Место');
      const rankBadge = document.createElement('span');
      const topCls = item.rank === 1 ? ' is-top-1' : (item.rank === 2 ? ' is-top-2' : (item.rank === 3 ? ' is-top-3' : ''));
      rankBadge.className = 'admin-lb-rank' + topCls;
      rankBadge.textContent = String(item.rank);
      tdRank.appendChild(rankBadge);

      // 2. Пилот + инфо участника
      const tdPilot = createCell('Пилот');
      const pilotBox = document.createElement('div');
      pilotBox.className = 'admin-lb-pilot-cell';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'admin-client-name';
      nameSpan.textContent = item.name;
      pilotBox.appendChild(nameSpan);

      if (meta.telegram || meta.plan) {
        const metaRow = document.createElement('div');
        metaRow.className = 'admin-lb-pilot-meta';

        const tgUsername = cleanTelegramHandle(meta.telegram);
        if (tgUsername) {
          const tgLink = document.createElement('a');
          tgLink.className = 'admin-tg-link';
          tgLink.href = 'https://t.me/' + encodeURIComponent(tgUsername);
          tgLink.target = '_blank';
          tgLink.rel = 'noopener noreferrer';
          tgLink.textContent = '@' + tgUsername;
          metaRow.appendChild(tgLink);
        } else if (meta.telegram) {
          const tgText = document.createElement('span');
          tgText.className = 'admin-lead-date';
          tgText.textContent = String(meta.telegram);
          metaRow.appendChild(tgText);
        }

        if (meta.plan) {
          const planLabel = formatPlanLabel(meta.plan);
          const planLower = planLabel.toLowerCase();
          const planBadge = document.createElement('span');
          planBadge.className = 'admin-hw-plan-pill'
            + (planLower.includes('инженер') ? ' is-engineer' : (planLower.includes('сетап') ? ' is-setups' : ''));
          planBadge.textContent = planLabel;
          metaRow.appendChild(planBadge);
        }

        pilotBox.appendChild(metaRow);
      }
      tdPilot.appendChild(pilotBox);

      // 3. Очки + быстрые -1 / +1
      const tdPoints = createCell('Очки');
      const pointsCell = document.createElement('div');
      pointsCell.className = 'admin-lb-points-cell';

      const pointsVal = document.createElement('span');
      pointsVal.className = 'admin-lb-points-val';
      pointsVal.textContent = String(Number(item.points) || 0);

      const stepGroup = document.createElement('div');
      stepGroup.className = 'admin-lb-step-group';

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.className = 'admin-lb-step-btn';
      minusBtn.textContent = '-1';
      minusBtn.title = 'Уменьшить на 1 очко';

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = 'admin-lb-step-btn';
      plusBtn.textContent = '+1';
      plusBtn.title = 'Прибавить 1 очко';

      minusBtn.addEventListener('click', () => adjustLeaderboardPoints(item, -1, [minusBtn, plusBtn]));
      plusBtn.addEventListener('click', () => adjustLeaderboardPoints(item, 1, [minusBtn, plusBtn]));

      stepGroup.appendChild(minusBtn);
      stepGroup.appendChild(plusBtn);
      pointsCell.appendChild(pointsVal);
      pointsCell.appendChild(stepGroup);
      tdPoints.appendChild(pointsCell);

      // 4. Управление
      const tdActions = createCell('Управление');
      const actionsBox = document.createElement('div');
      actionsBox.className = 'admin-promo-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-ghost admin-mini-btn';
      editBtn.textContent = 'Редактировать';
      editBtn.addEventListener('click', () => fillLeaderboardFormForEdit(item));

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn btn-ghost admin-mini-btn is-danger';
      deleteBtn.textContent = 'Удалить';
      deleteBtn.addEventListener('click', async () => {
        if (!window.confirm(`Удалить "${item.name}" из лидерборда?`)) return;

        deleteBtn.disabled = true;
        try {
          await apiPost('admin_delete_leaderboard', { name: item.name });
          state.leaderboard = state.leaderboard.filter((row) => row && row.name !== item.name);
          if (leaderboardOriginalNameInput && leaderboardOriginalNameInput.value === item.name) {
            resetLeaderboardForm();
          }
          renderKpisAndCounts();
          renderLeaderboardTable();
          showToast('Запись удалена из лидерборда', 'success');
        } catch (err) {
          if (!handleAuthError(err)) {
            showToast(err.message || 'Не удалось удалить запись', 'error');
          }
        } finally {
          deleteBtn.disabled = false;
        }
      });

      actionsBox.appendChild(editBtn);
      actionsBox.appendChild(deleteBtn);
      tdActions.appendChild(actionsBox);

      tr.appendChild(tdRank);
      tr.appendChild(tdPilot);
      tr.appendChild(tdPoints);
      tr.appendChild(tdActions);
      leaderboardTableBody.appendChild(tr);
    });
  }

  // Полный рендер панели
  function renderAll() {
    renderKpisAndCounts();
    renderLeadPromoDropdown();
    renderLeadStatusPills();
    renderLeadsTable();
    renderCoachingStatusPills();
    renderCoachingTable();
    renderPromosTable();
    renderPartnersTable();
    renderParticipantsTable();
    renderHwModuleDropdown();
    renderHwStatusPills();
    renderHomeworksList();
    renderModulesTable();
    renderMaterialsTable();
    renderLeaderboardParticipantsDatalist();
    renderLeaderboardTable();
  }

  // Загрузка данных
  async function loadOverview(key, options) {
    const opts = options || {};
    const isRefresh = Boolean(opts.isRefresh);
    const isSilent = Boolean(opts.silent);

    if (!isRefresh && !isSilent) {
      clearLoginError();
      showView('loading');
    } else if (isRefresh) {
      refreshBtn.disabled = true;
      refreshBtn.textContent = 'Обновляем...';
    }

    try {
      const data = await apiPost('admin_overview', {}, key);
      state.adminKey = key;
      sessionStorage.setItem(STORAGE_KEY, key);

      state.leads = Array.isArray(data.leads) ? data.leads : [];
      state.coachingLeads = Array.isArray(data.coaching_leads) ? data.coaching_leads : [];
      state.promos = Array.isArray(data.promos) ? data.promos : [];
      state.partnerRequests = Array.isArray(data.partner_requests)
        ? data.partner_requests
        : (Array.isArray(data.partners) ? data.partners : []);

      // Подгружаем данные новых вкладок параллельно
      const [participantsRes, modulesRes, materialsRes, submissionsRes, leaderboardRes] = await Promise.allSettled([
        apiPost('admin_participants_list', {}, key),
        apiPost('admin_modules_list', {}, key),
        apiPost('admin_materials_list', {}, key),
        apiPost('admin_submissions_list', {}, key),
        apiPost('admin_leaderboard_list', {}, key)
      ]);

      if (participantsRes.status === 'fulfilled' && Array.isArray(participantsRes.value.participants)) {
        state.participants = participantsRes.value.participants;
      }
      if (modulesRes.status === 'fulfilled' && Array.isArray(modulesRes.value.modules)) {
        state.modules = modulesRes.value.modules;
      }
      if (materialsRes.status === 'fulfilled' && Array.isArray(materialsRes.value.materials)) {
        state.materials = materialsRes.value.materials;
      }
      if (submissionsRes.status === 'fulfilled' && Array.isArray(submissionsRes.value.submissions)) {
        state.submissions = submissionsRes.value.submissions;
        state.hwError = '';
      } else if (submissionsRes.status === 'rejected') {
        state.hwError = (submissionsRes.reason && submissionsRes.reason.message)
          || 'Не удалось загрузить домашние задания';
      }
      if (leaderboardRes.status === 'fulfilled' && Array.isArray(leaderboardRes.value.items)) {
        state.leaderboard = leaderboardRes.value.items;
      }

      renderAll();
      showView('dashboard');

      if (isRefresh) {
        showToast('Данные обновлены', 'success');
      }
    } catch (err) {
      if (err && err.status === 403) {
        logout('Неверный ключ');
      } else if (isRefresh || isSilent) {
        showToast(err.message || 'Ошибка сети при обновлении данных', 'error');
      } else {
        showView('login');
        showLoginError(err.message || 'Не удалось подключиться к серверу.');
      }
    } finally {
      if (isRefresh) {
        refreshBtn.disabled = false;
        refreshBtn.textContent = 'Обновить данные';
      }
    }
  }

  function logout(errorMessage) {
    sessionStorage.removeItem(STORAGE_KEY);
    state.adminKey = '';
    state.leads = [];
    state.coachingLeads = [];
    state.coachingStatusFilter = 'all';
    state.coachingSearchQuery = '';
    if (coachingSearchInput) coachingSearchInput.value = '';
    state.promos = [];
    state.partnerRequests = [];
    state.participants = [];
    state.submissions = [];
    state.hwStatusFilter = 'all';
    state.hwModuleFilter = 'all';
    state.hwSearchQuery = '';
    state.hwLoading = false;
    state.hwError = '';
    state.expandedHwIds.clear();
    if (hwSearchInput) hwSearchInput.value = '';
    if (hwModuleFilter) hwModuleFilter.value = 'all';
    state.modules = [];
    state.materials = [];
    state.leaderboard = [];
    state.leaderboardSearchQuery = '';
    if (leaderboardSearchInput) leaderboardSearchInput.value = '';
    state.editingModuleAssetsJson = '[]';
    state.pendingFiles.clear();
    resetModuleForm();
    resetMaterialForm();
    resetLeaderboardForm();
    if (adminKeyInput) adminKeyInput.value = '';
    showView('login');
    if (errorMessage) {
      showLoginError(errorMessage);
    } else {
      clearLoginError();
    }
  }

  // Переключение режимов и вкладок
  function loadStoredMode() {
    try {
      const saved = String(localStorage.getItem(MODE_STORAGE_KEY) || '').trim();
      if (saved === 'lms' || saved === 'business') return saved;
    } catch (e) {}
    return 'business';
  }

  function saveStoredMode(mode) {
    try {
      localStorage.setItem(MODE_STORAGE_KEY, mode);
    } catch (e) {}
  }

  function switchMode(modeName, options) {
    const opts = options || {};
    const nextMode = modeName === 'lms' ? 'lms' : 'business';
    state.activeMode = nextMode;
    if (!opts.skipPersist) {
      saveStoredMode(nextMode);
    }

    modeButtons.forEach((btn) => {
      const isActive = btn.dataset.mode === nextMode;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    if (businessKpiGrid) {
      businessKpiGrid.hidden = nextMode !== 'business';
    }
    if (lmsSummaryBar) {
      lmsSummaryBar.hidden = nextMode !== 'lms';
    }

    tabButtons.forEach((btn) => {
      btn.hidden = btn.dataset.mode !== nextMode;
    });

    const allowedTabs = MODE_TABS[nextMode] || MODE_TABS.business;
    if (!allowedTabs.includes(state.activeTab)) {
      switchTab(allowedTabs[0]);
    }
  }

  function switchTab(tabName) {
    const ownerMode = MODE_TABS.lms.includes(tabName) ? 'lms' : 'business';
    if (state.activeMode !== ownerMode) {
      state.activeTab = tabName;
      switchMode(ownerMode);
    }
    state.activeTab = tabName;
    tabButtons.forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
    Object.keys(tabPanels).forEach((key) => {
      tabPanels[key].hidden = key !== tabName;
    });
  }

  // Обработчики событий
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const key = adminKeyInput.value.trim();
    if (!key) {
      showLoginError('Введите ключ администратора.');
      adminKeyInput.focus();
      return;
    }
    loginSubmitBtn.disabled = true;
    await loadOverview(key);
    loginSubmitBtn.disabled = false;
  });

  refreshBtn.addEventListener('click', () => {
    if (state.adminKey) {
      loadOverview(state.adminKey, { isRefresh: true });
    }
  });

  logoutBtn.addEventListener('click', () => {
    logout('');
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.mode) {
        switchMode(btn.dataset.mode);
      }
    });
  });

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.tab) {
        switchTab(btn.dataset.tab);
      }
    });
  });

  leadSearchInput.addEventListener('input', () => {
    state.searchQuery = leadSearchInput.value;
    renderLeadsTable();
  });

  if (coachingSearchInput) {
    coachingSearchInput.addEventListener('input', () => {
      state.coachingSearchQuery = coachingSearchInput.value;
      renderCoachingTable();
    });
  }

  if (hwSearchInput) {
    hwSearchInput.addEventListener('input', () => {
      state.hwSearchQuery = hwSearchInput.value;
      renderHomeworksList();
    });
  }

  if (hwModuleFilter) {
    hwModuleFilter.addEventListener('change', () => {
      state.hwModuleFilter = hwModuleFilter.value;
      renderHomeworksList();
    });
  }

  if (hwRefreshBtn) {
    hwRefreshBtn.addEventListener('click', () => {
      if (state.adminKey) {
        loadSubmissions(state.adminKey, { isRefresh: true });
      }
    });
  }

  if (hwRetryBtn) {
    hwRetryBtn.addEventListener('click', () => {
      if (state.adminKey) {
        loadSubmissions(state.adminKey, { isRefresh: false });
      }
    });
  }

  leadPromoFilter.addEventListener('change', () => {
    state.promoFilter = leadPromoFilter.value;
    renderLeadsTable();
  });

  exportCsvBtn.addEventListener('click', exportFilteredCsv);

  promoCodeInput.addEventListener('input', () => {
    const start = promoCodeInput.selectionStart;
    const end = promoCodeInput.selectionEnd;
    promoCodeInput.value = promoCodeInput.value.toUpperCase();
    try {
      promoCodeInput.setSelectionRange(start, end);
    } catch (e) {}
  });

  function syncPromoDiscountInputUI() {
    if (!promoDiscountTypeSelect || !promoDiscountInput) return;
    const isFixed = promoDiscountTypeSelect.value === 'fixed';
    if (promoDiscountLabel) {
      promoDiscountLabel.textContent = isFixed ? 'Скидка, ₽' : 'Скидка, %';
    }
    if (isFixed) {
      promoDiscountInput.removeAttribute('max');
      promoDiscountInput.step = '100';
      promoDiscountInput.placeholder = 'Например, 3000';
      if (promoDiscountInput.value === '10') promoDiscountInput.value = '2000';
    } else {
      promoDiscountInput.max = '100';
      promoDiscountInput.step = '1';
      promoDiscountInput.placeholder = '10';
      if (!promoDiscountInput.value || Number(promoDiscountInput.value) > 100) {
        promoDiscountInput.value = '10';
      }
    }
  }

  if (promoDiscountTypeSelect) {
    promoDiscountTypeSelect.addEventListener('change', syncPromoDiscountInputUI);
    syncPromoDiscountInputUI();
  }

  createPromoForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const code = promoCodeInput.value.trim().toUpperCase();
    const owner = promoOwnerInput.value.trim();
    const discountType = promoDiscountTypeSelect ? promoDiscountTypeSelect.value : 'percent';
    const discountRaw = promoDiscountInput.value.trim();
    const expiresAt = promoExpiresInput ? promoExpiresInput.value.trim() : '';

    if (!code || !owner) {
      showToast('Укажите код и владельца промокода', 'error');
      return;
    }

    const discountNum = discountRaw === '' ? (discountType === 'percent' ? 10 : 0) : Number(discountRaw);
    if (!Number.isFinite(discountNum) || discountNum <= 0) {
      showToast('Укажите скидку больше 0', 'error');
      return;
    }
    if (discountType === 'percent' && discountNum > 100) {
      showToast('Скидка в процентах не может быть больше 100%', 'error');
      return;
    }

    const payload = {
      code,
      owner,
      discount_type: discountType,
      discount: Math.round(discountNum),
      expires_at: expiresAt
    };

    createPromoBtn.disabled = true;
    try {
      await apiPost('admin_create_promo', payload);
      createPromoForm.reset();
      if (promoDiscountTypeSelect) promoDiscountTypeSelect.value = 'percent';
      promoDiscountInput.value = '10';
      syncPromoDiscountInputUI();
      showToast('Промокод создан', 'success');
      await loadOverview(state.adminKey, { silent: true });
    } catch (err) {
      if (!handleAuthError(err)) {
        showToast(err.message || 'Не удалось создать промокод', 'error');
      }
    } finally {
      createPromoBtn.disabled = false;
    }
  });

  if (createParticipantForm) {
    createParticipantForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = participantNameInput.value.trim();
      const telegram = participantTelegramInput.value.trim();
      const plan = participantPlanSelect.value || 'base';

      if (!name) {
        showToast('Укажите имя участника', 'error');
        participantNameInput.focus();
        return;
      }

      createParticipantBtn.disabled = true;
      try {
        const res = await apiPost('admin_create_participant', {
          name,
          telegram,
          plan
        });
        const created = res.participant || {
          id: res.id || '',
          lead_id: '',
          name,
          telegram,
          plan,
          access_token: res.access_token || '',
          active: true,
          created_at: new Date().toISOString(),
          portal_url: res.portal_url || (res.access_token ? PORTAL_BASE_URL + encodeURIComponent(res.access_token) : '')
        };
        state.participants.unshift(created);
        createParticipantForm.reset();
        participantPlanSelect.value = 'base';
        renderKpisAndCounts();
        renderParticipantsTable();

        const createdUrl = buildPortalUrl(created);
        showToast('Участник добавлен', 'success', {
          actionLabel: 'Скопировать ссылку',
          duration: 9000,
          onAction: (toastBtn) => copyText(createdUrl, toastBtn, 'Скопировать ссылку')
        });
      } catch (err) {
        if (!handleAuthError(err)) {
          showToast(err.message || 'Не удалось добавить участника', 'error');
        }
      } finally {
        createParticipantBtn.disabled = false;
      }
    });
  }

  if (moduleCancelEditBtn) {
    moduleCancelEditBtn.addEventListener('click', resetModuleForm);
  }

  if (moduleForm) {
    moduleForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const existingId = moduleIdInput.value.trim();
      const blockNum = Number(moduleBlockInput.value);
      const orderNum = Number(moduleOrderInput.value);
      const title = moduleTitleInput.value.trim();
      const youtubeUrl = moduleYoutubeInput.value.trim();
      const taskText = moduleTaskInput.value;
      const expectedType = moduleExpectedTypeSelect.value;
      const isOpen = moduleIsOpenInput.checked;

      if (!title) {
        showToast('Укажите название модуля', 'error');
        moduleTitleInput.focus();
        return;
      }
      if (!Number.isInteger(blockNum) || blockNum < 1 || blockNum > 4) {
        showToast('Номер блока должен быть от 1 до 4', 'error');
        moduleBlockInput.focus();
        return;
      }
      if (!Number.isInteger(orderNum) || orderNum < 1) {
        showToast('Укажите корректный порядковый номер модуля', 'error');
        moduleOrderInput.focus();
        return;
      }

      const payload = {
        block_num: blockNum,
        order_num: orderNum,
        title,
        youtube_url: youtubeUrl,
        task_text: taskText,
        expected_type: expectedType,
        is_open: isOpen
      };
      if (existingId) {
        payload.id = existingId;
        payload.assets_json = state.editingModuleAssetsJson || '[]';
      }

      moduleSubmitBtn.disabled = true;
      try {
        const res = await apiPost('admin_save_module', payload);
        const saved = res.module || Object.assign({ id: res.id || existingId }, payload);
        const idx = state.modules.findIndex((item) => item.id === saved.id);
        if (idx >= 0) {
          state.modules[idx] = saved;
        } else {
          state.modules.push(saved);
        }
        resetModuleForm();
        renderKpisAndCounts();
        renderModulesTable();
        renderHwModuleDropdown();
        showToast(existingId ? 'Модуль обновлен' : 'Модуль создан', 'success');
      } catch (err) {
        if (!handleAuthError(err)) {
          showToast(err.message || 'Не удалось сохранить модуль', 'error');
        }
      } finally {
        moduleSubmitBtn.disabled = false;
      }
    });
  }

  if (materialCancelEditBtn) {
    materialCancelEditBtn.addEventListener('click', resetMaterialForm);
  }

  if (materialForm) {
    materialForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const existingId = materialIdInput.value.trim();
      const orderNum = Number(materialOrderInput.value);
      const title = materialTitleInput.value.trim();
      const description = materialDescInput.value.trim();
      const url = materialUrlInput.value.trim();
      const isActive = materialIsActiveInput.checked;
      const allowedPlans = getSelectedMaterialPlans();

      if (!title) {
        showToast('Укажите название материала', 'error');
        materialTitleInput.focus();
        return;
      }
      if (!Number.isInteger(orderNum) || orderNum < 1) {
        showToast('Укажите корректный порядковый номер материала', 'error');
        materialOrderInput.focus();
        return;
      }
      if (allowedPlans.length === 0) {
        showToast('Выберите хотя бы один тариф для доступа к материалу', 'error');
        return;
      }

      const payload = {
        order_num: orderNum,
        title,
        description,
        url,
        is_active: isActive,
        allowed_plans: allowedPlans
      };
      if (existingId) {
        payload.id = existingId;
      }

      materialSubmitBtn.disabled = true;
      try {
        const res = await apiPost('admin_save_material', payload);
        const saved = res.material || Object.assign({ id: res.id || existingId }, payload);
        const idx = state.materials.findIndex((item) => item.id === saved.id);
        if (idx >= 0) {
          state.materials[idx] = saved;
        } else {
          state.materials.push(saved);
        }
        resetMaterialForm();
        renderKpisAndCounts();
        renderMaterialsTable();
        showToast(existingId ? 'Материал обновлен' : 'Материал добавлен', 'success');
      } catch (err) {
        if (!handleAuthError(err)) {
          showToast(err.message || 'Не удалось сохранить материал', 'error');
        }
      } finally {
        materialSubmitBtn.disabled = false;
      }
    });
  }

  if (leaderboardSearchInput) {
    leaderboardSearchInput.addEventListener('input', () => {
      state.leaderboardSearchQuery = leaderboardSearchInput.value;
      renderLeaderboardTable();
    });
  }

  if (leaderboardCancelBtn) {
    leaderboardCancelBtn.addEventListener('click', resetLeaderboardForm);
  }

  if (leaderboardForm) {
    leaderboardForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = leaderboardNameInput.value.trim();
      const originalName = leaderboardOriginalNameInput ? leaderboardOriginalNameInput.value.trim() : '';
      const rawPoints = leaderboardPointsInput.value.trim();

      if (!name) {
        showToast('Укажите имя пилота', 'error');
        leaderboardNameInput.focus();
        return;
      }

      if (rawPoints === '' || !/^[+-]?\d+$/.test(rawPoints)) {
        showToast('Очки должны быть целым числом', 'error');
        leaderboardPointsInput.focus();
        return;
      }
      const points = Number(rawPoints);
      if (!Number.isSafeInteger(points)) {
        showToast('Некорректное значение очков', 'error');
        leaderboardPointsInput.focus();
        return;
      }

      const payload = { name, points };
      if (originalName) {
        payload.original_name = originalName;
      }

      leaderboardSubmitBtn.disabled = true;
      try {
        const res = await apiPost('admin_save_leaderboard', payload);
        const savedName = (res && res.item && res.item.name) ? res.item.name : name;
        const savedPoints = (res && res.item && Number.isFinite(Number(res.item.points)))
          ? Number(res.item.points)
          : points;

        if (originalName && originalName !== savedName) {
          state.leaderboard = state.leaderboard.filter((row) => row && row.name !== originalName);
        }

        const existingIdx = state.leaderboard.findIndex((row) => row && row.name === savedName);
        const meta = resolveParticipantMetaForLeaderboard({ name: savedName });
        const nextRow = {
          name: savedName,
          points: savedPoints,
          participant_telegram: meta.telegram,
          participant_plan: meta.plan
        };
        if (existingIdx >= 0) {
          state.leaderboard[existingIdx] = Object.assign({}, state.leaderboard[existingIdx], nextRow);
        } else {
          state.leaderboard.push(nextRow);
        }

        resetLeaderboardForm();
        renderKpisAndCounts();
        renderLeaderboardTable();
        showToast(originalName ? 'Запись лидерборда обновлена' : 'Запись добавлена в лидерборд', 'success');
      } catch (err) {
        if (!handleAuthError(err)) {
          showToast(err.message || 'Не удалось сохранить запись лидерборда', 'error');
        }
      } finally {
        leaderboardSubmitBtn.disabled = false;
      }
    });
  }

  // Инициализация
  switchMode(loadStoredMode(), { skipPersist: true });
  const savedKey = sessionStorage.getItem(STORAGE_KEY);
  if (savedKey && savedKey.trim()) {
    loadOverview(savedKey.trim());
  } else {
    showView('login');
  }
})();
