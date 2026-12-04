(() => {
  const API_BASE = 'https://functions.yandexcloud.net/d4ejp67aftq29hjcdf7q';
  const STORAGE_KEY = 'stint_partner_token';

  const FILTER_ITEMS = [
    { key: 'all', label: 'Все' },
    { key: 'in_work', label: 'В работе' },
    { key: 'paid', label: 'Оплачено' },
    { key: 'confirmed', label: 'Подтверждено' },
    { key: 'unpaid', label: 'Не оплачено' },
    { key: 'refund', label: 'Возврат' }
  ];

  const STATUS_META = {
    in_work: { label: 'В работе', cls: 'lead-status--in_work' },
    paid: { label: 'Оплачено', cls: 'lead-status--paid' },
    confirmed: { label: 'Подтверждено', cls: 'lead-status--confirmed' },
    unpaid: { label: 'Не оплачено', cls: 'lead-status--unpaid' },
    refund: { label: 'Возврат', cls: 'lead-status--refund' }
  };

  const authSection = document.getElementById('authSection');
  const loadingSection = document.getElementById('loadingSection');
  const dashboardSection = document.getElementById('dashboardSection');
  const logoutBtn = document.getElementById('logoutBtn');

  const authForm = document.getElementById('authForm');
  const tokenInput = document.getElementById('tokenInput');
  const authError = document.getElementById('authError');
  const cabinetNotice = document.getElementById('cabinetNotice');

  const partnerOwner = document.getElementById('partnerOwner');
  const partnerStatusBadge = document.getElementById('partnerStatusBadge');
  const partnerCode = document.getElementById('partnerCode');
  const partnerUrl = document.getElementById('partnerUrl');
  const copyCodeBtn = document.getElementById('copyCodeBtn');
  const copyUrlBtn = document.getElementById('copyUrlBtn');

  const metricTotalLeads = document.getElementById('metricTotalLeads');
  const metricTotalSub = document.getElementById('metricTotalSub');
  const metricPaidConfirmed = document.getElementById('metricPaidConfirmed');
  const metricPaidSub = document.getElementById('metricPaidSub');
  const metricPendingPayout = document.getElementById('metricPendingPayout');
  const metricConfirmedPayout = document.getElementById('metricConfirmedPayout');

  const refreshBtn = document.getElementById('refreshBtn');
  const filterPills = document.getElementById('filterPills');
  const leadsTableWrap = document.getElementById('leadsTableWrap');
  const leadsTableBody = document.getElementById('leadsTableBody');
  const leadsEmpty = document.getElementById('leadsEmpty');

  let currentToken = '';
  let currentData = null;
  let activeFilter = 'all';
  let noticeTimer = null;

  function showView(view) {
    authSection.hidden = view !== 'auth';
    loadingSection.hidden = view !== 'loading';
    dashboardSection.hidden = view !== 'dashboard';
    logoutBtn.hidden = view !== 'dashboard';
  }

  function showAuthError(message) {
    authError.textContent = message;
    authError.hidden = false;
  }

  function clearAuthError() {
    authError.textContent = '';
    authError.hidden = true;
  }

  function showNotice(message) {
    if (!message) {
      cabinetNotice.textContent = '';
      cabinetNotice.hidden = true;
      return;
    }
    cabinetNotice.textContent = message;
    cabinetNotice.hidden = false;
    if (noticeTimer) clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => {
      cabinetNotice.hidden = true;
    }, 6000);
  }

  function normalizeStatus(rawStatus) {
    const val = String(rawStatus || '').trim().toLowerCase();
    if (val === 'в работе' || val === 'in_work' || val === 'new' || val === 'work') return 'in_work';
    if (val === 'оплачено' || val === 'paid') return 'paid';
    if (val === 'подтверждено' || val === 'confirmed') return 'confirmed';
    if (val === 'не оплачено' || val === 'unpaid' || val === 'not_paid' || val === 'canceled' || val === 'cancelled') return 'unpaid';
    if (val === 'возврат' || val === 'refund' || val === 'refunded') return 'refund';
    return 'in_work';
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

  async function copyText(text, button, defaultLabel) {
    if (!text || text === '-') return;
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
      button.textContent = 'Скопировано';
      button.classList.add('is-copied');
      setTimeout(() => {
        button.textContent = defaultLabel;
        button.classList.remove('is-copied');
      }, 2000);
    } else {
      showNotice('Не удалось скопировать в буфер обмена.');
    }
  }

  function renderPartner(partner) {
    const p = partner || {};
    partnerOwner.textContent = p.owner || 'Партнер';

    const isActive = p.active === true;
    partnerStatusBadge.textContent = isActive ? 'Активен' : 'Приостановлен';
    partnerStatusBadge.classList.toggle('is-active', isActive);
    partnerStatusBadge.classList.toggle('is-paused', !isActive);

    partnerCode.textContent = p.code || '-';
    partnerUrl.textContent = p.referral_url || '-';
  }

  function renderStats(stats) {
    const s = stats || {};
    const total = Number(s.total_leads) || 0;
    const inWork = Number(s.in_work_count) || 0;
    const paid = Number(s.paid_count) || 0;
    const confirmed = Number(s.confirmed_count) || 0;
    const pendingPayout = Number(s.pending_payout) || 0;
    const confirmedPayout = Number(s.confirmed_payout) || 0;

    metricTotalLeads.textContent = String(total);
    metricTotalSub.textContent = `В работе: ${inWork}`;

    metricPaidConfirmed.textContent = String(paid + confirmed);
    metricPaidSub.textContent = `Оплачено: ${paid} \u2022 Подтверждено: ${confirmed}`;

    metricPendingPayout.textContent = formatMoney(pendingPayout);
    metricConfirmedPayout.textContent = formatMoney(confirmedPayout);
  }

  function getStatusCounts(leads) {
    const counts = {
      all: leads.length,
      in_work: 0,
      paid: 0,
      confirmed: 0,
      unpaid: 0,
      refund: 0
    };
    leads.forEach((lead) => {
      const key = normalizeStatus(lead.status);
      if (Object.prototype.hasOwnProperty.call(counts, key)) {
        counts[key] += 1;
      }
    });
    return counts;
  }

  function renderFilters(leads) {
    const counts = getStatusCounts(leads);
    filterPills.textContent = '';

    FILTER_ITEMS.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cabinet-filter-pill' + (activeFilter === item.key ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(activeFilter === item.key));
      btn.textContent = `${item.label} (${counts[item.key] || 0})`;
      btn.addEventListener('click', () => {
        activeFilter = item.key;
        renderFilters(leads);
        renderLeadsTable(leads);
      });
      filterPills.appendChild(btn);
    });
  }

  async function openReceipt(leadId, btn) {
    if (!currentToken || !leadId) return;
    const receiptWin = window.open('', '_blank');
    const prevText = btn.textContent;
    btn.textContent = 'Загрузка...';
    btn.disabled = true;

    try {
      const url = `${API_BASE}?action=partner_receipt&token=${encodeURIComponent(currentToken)}&lead_id=${encodeURIComponent(leadId)}`;
      const resp = await fetch(url, { method: 'GET' });
      if (resp.status === 403) {
        if (receiptWin && !receiptWin.closed) receiptWin.close();
        logout('Неверный ключ доступа. Проверьте ссылку или обратитесь к менеджеру.');
        return;
      }
      if (!resp.ok) {
        throw new Error('HTTP ' + resp.status);
      }
      const data = await resp.json();
      if (!data || !data.url) {
        throw new Error('Missing receipt url');
      }
      if (receiptWin && !receiptWin.closed) {
        receiptWin.location.href = data.url;
      } else {
        window.location.href = data.url;
      }
    } catch (err) {
      if (receiptWin && !receiptWin.closed) receiptWin.close();
      showNotice('Не удалось открыть чек. Попробуйте еще раз позже.');
    } finally {
      btn.textContent = prevText;
      btn.disabled = false;
    }
  }

  function createCell(label, className) {
    const td = document.createElement('td');
    td.setAttribute('data-label', label);
    if (className) td.className = className;
    return td;
  }

  function renderLeadsTable(leads) {
    const filtered = activeFilter === 'all'
      ? leads
      : leads.filter((lead) => normalizeStatus(lead.status) === activeFilter);

    leadsTableBody.textContent = '';

    if (filtered.length === 0) {
      leadsTableWrap.hidden = true;
      leadsEmpty.hidden = false;
      return;
    }

    leadsTableWrap.hidden = false;
    leadsEmpty.hidden = true;

    filtered.forEach((lead) => {
      const tr = document.createElement('tr');

      const tdId = createCell('ID', 'cabinet-lead-id');
      tdId.textContent = '#' + (lead.short_id || lead.id || '-');

      const tdDate = createCell('Дата', 'cabinet-lead-date');
      tdDate.textContent = formatDate(lead.created_at);

      const tdPlan = createCell('Тариф');
      tdPlan.textContent = lead.plan ? String(lead.plan) : '-';

      const tdPrice = createCell('Сумма', 'cabinet-lead-price');
      tdPrice.textContent = lead.price !== null && lead.price !== undefined && lead.price !== ''
        ? formatMoney(lead.price)
        : '-';

      const statusKey = normalizeStatus(lead.status);
      const statusMeta = STATUS_META[statusKey] || STATUS_META.in_work;
      const tdStatus = createCell('Статус');
      const statusBadge = document.createElement('span');
      statusBadge.className = 'lead-status ' + statusMeta.cls;
      statusBadge.textContent = statusMeta.label;
      tdStatus.appendChild(statusBadge);

      const tdComment = createCell('Комментарий', 'cabinet-lead-comment');
      tdComment.textContent = lead.comment ? String(lead.comment) : '-';

      const tdReceipt = createCell('Чек');
      const leadId = lead.id || lead.lead_id || lead.short_id;
      if (lead.has_receipt === true && leadId) {
        const receiptBtn = document.createElement('button');
        receiptBtn.type = 'button';
        receiptBtn.className = 'btn btn-ghost cabinet-receipt-btn';
        receiptBtn.textContent = 'Открыть чек';
        receiptBtn.addEventListener('click', () => openReceipt(leadId, receiptBtn));
        tdReceipt.appendChild(receiptBtn);
      } else {
        const noReceipt = document.createElement('span');
        noReceipt.className = 'cabinet-receipt-none';
        noReceipt.textContent = 'Нет';
        tdReceipt.appendChild(noReceipt);
      }

      tr.appendChild(tdId);
      tr.appendChild(tdDate);
      tr.appendChild(tdPlan);
      tr.appendChild(tdPrice);
      tr.appendChild(tdStatus);
      tr.appendChild(tdComment);
      tr.appendChild(tdReceipt);
      leadsTableBody.appendChild(tr);
    });
  }

  function renderDashboard(data) {
    currentData = data;
    const leads = Array.isArray(data.leads) ? data.leads : [];
    renderPartner(data.partner);
    renderStats(data.stats);
    renderFilters(leads);
    renderLeadsTable(leads);
  }

  async function loadCabinet(token, options) {
    const opts = options || {};
    const isRefresh = Boolean(opts.isRefresh);

    if (!isRefresh) {
      clearAuthError();
      showView('loading');
    } else {
      refreshBtn.disabled = true;
      refreshBtn.textContent = 'Обновляем...';
    }

    try {
      const url = `${API_BASE}?action=partner_cabinet&token=${encodeURIComponent(token)}`;
      const resp = await fetch(url, { method: 'GET' });

      if (resp.status === 403) {
        logout('Неверный ключ доступа. Проверьте ссылку или обратитесь к менеджеру.');
        return;
      }

      if (!resp.ok) {
        throw new Error('HTTP ' + resp.status);
      }

      const data = await resp.json();
      currentToken = token;
      sessionStorage.setItem(STORAGE_KEY, token);
      showNotice('');
      renderDashboard(data);
      showView('dashboard');
    } catch (err) {
      if (isRefresh && currentData) {
        showNotice('Не удалось обновить данные. Проверьте подключение и попробуйте снова.');
      } else {
        showView('auth');
        showAuthError('Не удалось подключиться к серверу. Проверьте интернет и попробуйте снова.');
      }
    } finally {
      if (isRefresh) {
        refreshBtn.disabled = false;
        refreshBtn.textContent = 'Обновить';
      }
    }
  }

  function stripTokenFromUrl() {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('token')) {
        url.searchParams.delete('token');
        const clean = url.pathname + (url.searchParams.toString() ? '?' + url.searchParams.toString() : '') + url.hash;
        window.history.replaceState(null, '', clean);
      }
    } catch (e) {}
  }

  function logout(errorMessage) {
    sessionStorage.removeItem(STORAGE_KEY);
    currentToken = '';
    currentData = null;
    activeFilter = 'all';
    stripTokenFromUrl();
    if (tokenInput) tokenInput.value = '';
    showNotice('');
    showView('auth');
    if (errorMessage) {
      showAuthError(errorMessage);
    } else {
      clearAuthError();
    }
  }

  authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const token = tokenInput.value.trim();
    if (!token) {
      showAuthError('Введите ключ доступа.');
      tokenInput.focus();
      return;
    }
    loadCabinet(token);
  });

  logoutBtn.addEventListener('click', () => {
    logout('');
  });

  refreshBtn.addEventListener('click', () => {
    if (currentToken) {
      loadCabinet(currentToken, { isRefresh: true });
    }
  });

  copyCodeBtn.addEventListener('click', () => {
    copyText(partnerCode.textContent, copyCodeBtn, 'Скопировать код');
  });

  copyUrlBtn.addEventListener('click', () => {
    copyText(partnerUrl.textContent, copyUrlBtn, 'Скопировать ссылку');
  });

  // Инициализация при загрузке
  const urlToken = new URLSearchParams(window.location.search).get('token');
  const savedToken = sessionStorage.getItem(STORAGE_KEY);
  const initialToken = (urlToken && urlToken.trim()) || (savedToken && savedToken.trim()) || '';

  if (initialToken) {
    sessionStorage.setItem(STORAGE_KEY, initialToken);
    loadCabinet(initialToken);
  } else {
    showView('auth');
  }
})();
