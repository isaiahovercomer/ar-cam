// AR 濾鏡相機 (ar-cam) — Account, Google/LINE Bidirectional Linking, Usage Tracking & Admin Console

const COPY = {
  zh: {
    signIn: '登入',
    account: '帳號',
    admin: '管理後台',
    accountTitle: '帳號與連結設定',
    close: '關閉',
    privacyNote: '拍照、錄影與所有 AR 濾鏡皆在您的裝置上處理，照片與影片絕不會上傳。登入為選填，可綁定 Google 與 LINE 帳號。',
    signInGoogle: '使用 Google 帳號登入',
    signInLine: '使用 LINE 帳號登入',
    noProviderConfigured: '目前尚未啟用登入服務，您仍可自由使用所有 AR 濾鏡與場景。',
    lineInAppWarn: '偵測到您正在使用 LINE 內建瀏覽器，Google 登入可能會被阻擋。請先改用 Safari／Chrome 開啟，或直接使用 LINE 帳號登入。',
    linkedAccountsTitle: '帳號綁定狀態（Google ↔ LINE）',
    linkedAccountsHint: '可同時綁定 Google 與 LINE，未來無論藉著哪一種方式登入，皆為同一位使用者。',
    connected: '已綁定',
    notConnected: '未綁定',
    linkGoogle: '綁定 Google',
    linkLine: '綁定 LINE',
    unlink: '解除綁定',
    unlinkConfirm: '確定要解除此登入方式的綁定嗎？',
    needTwoToUnlink: '至少需保留一種登入方式',
    signOut: '登出',
    signedOut: '已登出帳號。',
    noticeLinked: '帳號綁定成功！之後可直接藉著 Google 或 LINE 登入。',
    noticeMerged: '帳號已自動合併！原先兩邊的使用紀錄皆已完整保留。',
    errorRevoked: '此帳號目前已被停權，如有疑問請聯繫網站管理員。',
    errorCannotMergeRevoked: '無法合併已被停權的帳號，請聯繫網站管理員。',
    errorGeneric: '登入或綁定未完成，請稍後再試。',
    errorConflict: '此帳號已被其他使用者綁定，無法重複綁定。',
    errorCancelled: '已取消登入授權。',
    loginCount: '登入次數',
    adminTitle: '管理後台',
    totalUsers: '總使用者',
    activeUsers: '啟用中',
    revokedUsers: '已停權',
    dualBoundUsers: '雙重綁定',
    googleUsers: 'Google 帳號',
    lineUsers: 'LINE 帳號',
    totalEvents: '總使用紀錄',
    active24h: '近 24h 活躍',
    searchPlaceholder: '搜尋姓名、Email、ID…',
    statusAll: '全部狀態',
    statusActive: '啟用中',
    statusRevoked: '已停權',
    bindingAll: '全部綁定方式',
    bindingDual: '雙重綁定（Google + LINE）',
    bindingGoogle: '含 Google',
    bindingLine: '含 LINE',
    bindingGoogleOnly: '僅 Google',
    bindingLineOnly: '僅 LINE',
    refresh: '重新整理',
    showingRange: '顯示第 {from}–{to} 位，共 {total} 位使用者',
    noUsersFound: '找不到符合條件的使用者。',
    prevPage: '上一頁',
    nextPage: '下一頁',
    loadMore: '載入更多',
    pageInfo: '第 {page} / {totalPages} 頁',
    eventsCount: '{n} 筆紀錄',
    loginsCount: '登入 {n} 次',
    backToUsers: '← 返回使用者列表',
    revokeBtn: '停權',
    restoreBtn: '恢復權限',
    revokePrompt: '請輸入停權原因（可留空）：',
    revokeConfirm: '確定要將此使用者停權並立即登出其所有裝置嗎？',
    restoreConfirm: '確定要恢復此使用者的存取權限嗎？',
    protectedSelf: '管理員本人受保護',
    protectedOwner: '網站擁有者受保護',
    activityTitle: '使用紀錄時間軸',
    noEvents: '目前尚無使用紀錄。',
    loading: '載入中…',
    loadError: '載入失敗，請重試。',
    ownerBadge: '擁有者',
    revokedReason: '停權原因：',
  },
  en: {
    signIn: 'Sign In',
    account: 'Account',
    admin: 'Admin',
    accountTitle: 'Account & Linked Sign-In',
    close: 'Close',
    privacyNote: 'Photos, videos, and AR filters stay strictly on your device and are never uploaded. Signing in is optional.',
    signInGoogle: 'Sign in with Google',
    signInLine: 'Sign in with LINE',
    noProviderConfigured: 'Sign-in is not enabled yet. You can freely use all AR filters and scenes.',
    lineInAppWarn: 'LINE in-app browser detected. Google sign-in may be blocked here — open in Safari/Chrome or sign in with LINE.',
    linkedAccountsTitle: 'Linked Accounts (Google ↔ LINE)',
    linkedAccountsHint: 'Link both Google and LINE so either sign-in opens the same account.',
    connected: 'Linked',
    notConnected: 'Not linked',
    linkGoogle: 'Link Google',
    linkLine: 'Link LINE',
    unlink: 'Unlink',
    unlinkConfirm: 'Unlink this sign-in method from your account?',
    needTwoToUnlink: 'Keep at least one sign-in method',
    signOut: 'Sign Out',
    signedOut: 'You have been signed out.',
    noticeLinked: 'Account linked! You can now sign in with either Google or LINE.',
    noticeMerged: 'Accounts merged! Your usage history from both accounts has been combined.',
    errorRevoked: 'This account has been revoked. Please contact the site administrator.',
    errorCannotMergeRevoked: 'Cannot merge a revoked account. Please contact the site administrator.',
    errorGeneric: 'Sign-in or linking could not be completed. Please try again.',
    errorConflict: 'That account is already linked to another user.',
    errorCancelled: 'Sign-in was cancelled.',
    loginCount: 'Sign-ins',
    adminTitle: 'Admin Console',
    totalUsers: 'Total Users',
    activeUsers: 'Active',
    revokedUsers: 'Revoked',
    dualBoundUsers: 'Dual Bound',
    googleUsers: 'Google',
    lineUsers: 'LINE',
    totalEvents: 'Total Events',
    active24h: 'Active 24h',
    searchPlaceholder: 'Search name, email, ID…',
    statusAll: 'All statuses',
    statusActive: 'Active',
    statusRevoked: 'Revoked',
    bindingAll: 'All bindings',
    bindingDual: 'Dual (Google + LINE)',
    bindingGoogle: 'Has Google',
    bindingLine: 'Has LINE',
    bindingGoogleOnly: 'Google only',
    bindingLineOnly: 'LINE only',
    refresh: 'Refresh',
    showingRange: 'Showing {from}–{to} of {total} users',
    noUsersFound: 'No matching users found.',
    prevPage: 'Previous',
    nextPage: 'Next',
    loadMore: 'Load More',
    pageInfo: 'Page {page} of {totalPages}',
    eventsCount: '{n} events',
    loginsCount: '{n} logins',
    backToUsers: '← Back to Users',
    revokeBtn: 'Revoke',
    restoreBtn: 'Restore',
    revokePrompt: 'Enter a reason for revoking access (optional):',
    revokeConfirm: 'Revoke this user and immediately sign out all sessions?',
    restoreConfirm: 'Restore access for this user?',
    protectedSelf: 'Protected (your account)',
    protectedOwner: 'Protected (owner)',
    activityTitle: 'Usage Timeline',
    noEvents: 'No usage events recorded yet.',
    loading: 'Loading…',
    loadError: 'Failed to load data. Please retry.',
    ownerBadge: 'Owner',
    revokedReason: 'Reason: ',
  },
};

function getCurrentLang() {
  try {
    const htmlLang = (document.documentElement?.lang || '').toLowerCase();
    if (htmlLang === 'en' || htmlLang.startsWith('en-')) return 'en';
  } catch { /* ignore */ }
  return 'zh';
}

function tr(key, vars = null) {
  const lang = getCurrentLang();
  const table = COPY[lang] || COPY.zh;
  let text = table[key] || COPY.zh[key] || key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }
  return text;
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'textContent') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (v === true) {
      node.setAttribute(k, '');
    } else {
      node.setAttribute(k, String(v));
    }
  }
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.append(document.createTextNode(String(child)));
    } else {
      node.append(child);
    }
  }
  return node;
}

function formatDate(iso) {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString(getCurrentLang() === 'en' ? 'en-US' : 'zh-TW', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function makeAvatar(url, name, className) {
  if (url && /^https?:\/\//i.test(url)) {
    const img = el('img', {
      className,
      src: url,
      alt: '',
      referrerpolicy: 'no-referrer',
      loading: 'lazy',
    });
    img.addEventListener('error', () => {
      const fallback = el('span', { className, textContent: (name || '?').slice(0, 1).toUpperCase() });
      img.replaceWith(fallback);
    });
    return img;
  }
  return el('span', { className, textContent: (name || '?').slice(0, 1).toUpperCase() });
}

function isLineInAppBrowser() {
  return /\bLine\//i.test(navigator.userAgent || '');
}

const state = {
  providers: { google: false, line: false },
  user: null,
  isAdmin: false,
  loaded: false,
  accountBtn: null,
  accountDialog: null,
  adminDialog: null,
  adminState: {
    overview: null,
    q: '',
    status: 'all',
    binding: 'all',
    page: 1,
    pageSize: 25,
    users: [],
    total: 0,
    totalPages: 1,
    hasMore: false,
    selectedUserId: null,
    eventsData: null,
    eventsPage: 1,
  },
};

let toastTimer = null;
function showToast(message, isError = false) {
  if (!document.body) return;
  const existing = document.getElementById('ac-auth-toast');
  if (existing) existing.remove();
  if (toastTimer) clearTimeout(toastTimer);

  const toast = el(
    'div',
    {
      id: 'ac-auth-toast',
      className: `ac-toast${isError ? ' is-error' : ''}`,
      role: 'status',
      'aria-live': 'polite',
    },
    [
      el('span', { textContent: message }),
      el('button', {
        type: 'button',
        className: 'ac-toast-close',
        'aria-label': tr('close'),
        textContent: '×',
        onClick: () => toast.remove(),
      }),
    ]
  );
  document.body.append(toast);
  toastTimer = setTimeout(() => toast.remove(), 6000);
}

function handleAuthQueryNotices() {
  try {
    const url = new URL(location.href);
    const notice = url.searchParams.get('auth_notice');
    const error = url.searchParams.get('auth_error');
    if (!notice && !error) return;

    if (notice === 'linked') showToast(tr('noticeLinked'), false);
    else if (notice === 'merged') showToast(tr('noticeMerged'), false);
    else if (error === 'revoked') showToast(tr('errorRevoked'), true);
    else if (error === 'cannot_merge_revoked_account') showToast(tr('errorCannotMergeRevoked'), true);
    else if (error === 'oauth_cancelled') showToast(tr('errorCancelled'), true);
    else if (error === 'provider_already_linked' || error === 'merge_provider_conflict') {
      showToast(tr('errorConflict'), true);
    } else if (error) {
      showToast(tr('errorGeneric'), true);
    }

    url.searchParams.delete('auth_notice');
    url.searchParams.delete('auth_error');
    history.replaceState(null, '', url.pathname + url.search + url.hash);
  } catch { /* ignore */ }
}

function currentReturnTo() {
  return `${location.pathname}${location.search}${location.hash}`;
}

function buildAuthUrl(provider, mode = 'login') {
  const params = new URLSearchParams({ returnTo: currentReturnTo() });
  if (mode === 'link') params.set('mode', 'link');
  return `/api/auth/${provider}/start?${params.toString()}`;
}

// Non-blocking, silent usage tracker exposed globally
export function trackEvent(eventType, details = {}) {
  if (!eventType || typeof eventType !== 'string') return;
  if (state.loaded && !state.user) return;
  const payload = {
    eventType,
    filterId: details.filterId ?? details.filter_id ?? undefined,
    filterGroup: details.filterGroup ?? details.filter_group ?? undefined,
    scene: details.scene ?? undefined,
    lang: details.lang || getCurrentLang(),
    meta: details.meta ?? undefined,
  };
  try {
    fetch('/api/usage/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
      credentials: 'same-origin',
    }).catch(() => {});
  } catch { /* silent */ }
}

if (typeof window !== 'undefined') {
  window.__arcamTrack = trackEvent;
}

function getMountHost() {
  const start = document.getElementById('start');
  if (start) return { host: start, isArk: false };
  const stage = document.getElementById('stage');
  if (stage) return { host: stage, isArk: true };
  return null;
}

function renderAccountButton() {
  const mount = getMountHost();
  if (!mount) return;

  if (!state.accountBtn) {
    state.accountBtn = el('button', {
      id: 'ac-account-open',
      type: 'button',
      className: `ac-auth-btn${mount.isArk ? ' is-ark' : ''}`,
      onClick: () => openAccountDialog(),
    });
    mount.host.append(state.accountBtn);
  }

  state.accountBtn.textContent = '';
  state.accountBtn.classList.toggle('is-signed-out', !state.user);

  if (state.user) {
    state.accountBtn.append(
      makeAvatar(state.user.avatarUrl, state.user.displayName || state.user.email, 'ac-auth-avatar-sm'),
      el('span', { className: 'ac-auth-label', textContent: state.user.displayName || tr('account') })
    );
    if (state.isAdmin) {
      state.accountBtn.append(el('span', { className: 'ac-auth-dot', 'aria-hidden': 'true' }));
    }
    state.accountBtn.setAttribute('aria-label', tr('accountTitle'));
  } else {
    state.accountBtn.append(el('span', { className: 'ac-auth-label', textContent: tr('signIn') }));
    state.accountBtn.setAttribute('aria-label', tr('signIn'));
  }
}

function ensureDialog(id, extraClass = '') {
  let dlg = document.getElementById(id);
  if (!dlg) {
    dlg = el('dialog', {
      id,
      className: `ac-dialog${extraClass ? ` ${extraClass}` : ''}`,
    });
    dlg.addEventListener('click', e => {
      if (e.target === dlg) dlg.close();
    });
    document.body.append(dlg);
  }
  return dlg;
}

function renderAccountDialog() {
  const dlg = ensureDialog('ac-account-dialog');
  state.accountDialog = dlg;
  dlg.textContent = '';

  const body = el('div', { className: 'ac-dialog-body' });

  if (!state.user) {
    body.append(el('p', { className: 'ac-note', textContent: tr('privacyNote') }));
    if (isLineInAppBrowser() && state.providers.google) {
      body.append(el('div', { className: 'ac-warn-box', textContent: tr('lineInAppWarn') }));
    }

    const stack = el('div', { className: 'ac-oauth-stack' });
    if (state.providers.google) {
      stack.append(
        el('a', {
          className: 'ac-oauth-btn ac-oauth-google',
          href: buildAuthUrl('google', 'login'),
          textContent: tr('signInGoogle'),
        })
      );
    }
    if (state.providers.line) {
      stack.append(
        el('a', {
          className: 'ac-oauth-btn ac-oauth-line',
          href: buildAuthUrl('line', 'login'),
          textContent: tr('signInLine'),
        })
      );
    }
    if (!state.providers.google && !state.providers.line) {
      stack.append(el('div', { className: 'ac-empty', textContent: tr('noProviderConfigured') }));
    }
    body.append(stack);
  } else {
    const u = state.user;
    const identities = Array.isArray(u.identities) ? u.identities : [];
    const googleId = identities.find(i => i.provider === 'google');
    const lineId = identities.find(i => i.provider === 'line');
    const canUnlink = identities.length >= 2;

    body.append(
      el('div', { className: 'ac-profile-card' }, [
        makeAvatar(u.avatarUrl, u.displayName || u.email, 'ac-avatar-lg'),
        el('div', { className: 'ac-profile-info' }, [
          el('div', { className: 'ac-profile-name', textContent: u.displayName || tr('account') }),
          u.email ? el('div', { className: 'ac-profile-email', textContent: u.email }) : null,
          el('div', {
            className: 'ac-profile-email',
            textContent: `${tr('loginCount')}: ${u.loginCount || 1}`,
          }),
        ]),
      ])
    );

    body.append(el('h3', { className: 'ac-section-title', textContent: tr('linkedAccountsTitle') }));
    body.append(el('p', { className: 'ac-note', textContent: tr('linkedAccountsHint') }));

    const list = el('div', { className: 'ac-link-list' });
    for (const [provider, label, idRow, enabled, linkLabel] of [
      ['google', 'Google', googleId, state.providers.google, tr('linkGoogle')],
      ['line', 'LINE', lineId, state.providers.line, tr('linkLine')],
    ]) {
      const actionArea = el('div');
      if (idRow) {
        const unlinkBtn = el('button', {
          type: 'button',
          className: 'ac-btn ac-btn-danger',
          disabled: !canUnlink,
          title: canUnlink ? tr('unlink') : tr('needTwoToUnlink'),
          textContent: tr('unlink'),
          onClick: async () => {
            if (!canUnlink) return;
            if (!window.confirm(tr('unlinkConfirm'))) return;
            unlinkBtn.disabled = true;
            try {
              const res = await fetch('/api/auth/unlink', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ provider }),
                credentials: 'same-origin',
              });
              const data = await res.json();
              if (!res.ok) throw new Error(data.error || 'unlink_failed');
              state.user = data.user;
              state.isAdmin = Boolean(data.isAdmin ?? data.user?.isAdmin);
              renderAccountButton();
              renderAccountDialog();
            } catch {
              showToast(tr('errorGeneric'), true);
              unlinkBtn.disabled = false;
            }
          },
        });
        actionArea.append(unlinkBtn);
      } else if (enabled) {
        actionArea.append(
          el('a', {
            className: 'ac-btn ac-btn-primary',
            href: buildAuthUrl(provider, 'link'),
            textContent: linkLabel,
          })
        );
      }

      list.append(
        el('div', { className: 'ac-link-row' }, [
          el('div', { className: 'ac-link-meta' }, [
            el('div', { className: 'ac-link-provider' }, [
              el('span', {
                className: `ac-badge ${provider === 'google' ? 'ac-badge-google' : 'ac-badge-line'}`,
                textContent: label,
              }),
              el('span', { textContent: idRow ? tr('connected') : tr('notConnected') }),
            ]),
            idRow
              ? el('div', {
                  className: 'ac-link-sub',
                  textContent: idRow.email || idRow.displayName || idRow.providerSub,
                })
              : null,
          ]),
          actionArea,
        ])
      );
    }
    body.append(list);

    const footer = el('div', { className: 'ac-account-footer' });
    if (state.isAdmin) {
      footer.append(
        el('button', {
          type: 'button',
          className: 'ac-btn ac-btn-primary',
          textContent: tr('admin'),
          onClick: () => {
            dlg.close();
            openAdminDialog();
          },
        })
      );
    }
    footer.append(
      el('button', {
        type: 'button',
        className: 'ac-btn ac-btn-danger',
        textContent: tr('signOut'),
        onClick: async () => {
          try {
            await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
          } catch { /* ignore */ }
          state.user = null;
          state.isAdmin = false;
          dlg.close();
          renderAccountButton();
          showToast(tr('signedOut'), false);
        },
      })
    );
    body.append(footer);
  }

  dlg.append(
    el('div', { className: 'ac-dialog-wrap' }, [
      el('div', { className: 'ac-dialog-header' }, [
        el('h2', { className: 'ac-dialog-title', textContent: tr('accountTitle') }),
        el('button', {
          type: 'button',
          className: 'ac-dialog-close',
          'aria-label': tr('close'),
          textContent: '×',
          onClick: () => dlg.close(),
        }),
      ]),
      body,
    ])
  );
}

function openAccountDialog() {
  renderAccountDialog();
  if (!state.accountDialog.open) state.accountDialog.showModal();
}

// === Admin Console ===

async function fetchAdminOverview() {
  const res = await fetch('/api/admin/overview', { credentials: 'same-origin' });
  if (!res.ok) throw new Error('overview_failed');
  state.adminState.overview = await res.json();
}

async function fetchAdminUsers(append = false) {
  const a = state.adminState;
  const params = new URLSearchParams({
    page: String(a.page),
    pageSize: String(a.pageSize),
    status: a.status,
    binding: a.binding,
  });
  if (a.q) params.set('q', a.q);
  const res = await fetch(`/api/admin/users?${params.toString()}`, { credentials: 'same-origin' });
  if (!res.ok) throw new Error('users_failed');
  const data = await res.json();
  a.users = append ? [...a.users, ...data.users] : data.users;
  a.total = data.total;
  a.totalPages = data.totalPages;
  a.hasMore = data.hasMore;
}

async function fetchAdminUserEvents(userId, append = false) {
  const a = state.adminState;
  const params = new URLSearchParams({
    page: String(a.eventsPage),
    pageSize: '30',
  });
  const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}/events?${params.toString()}`, {
    credentials: 'same-origin',
  });
  if (!res.ok) throw new Error('events_failed');
  const data = await res.json();
  if (append && a.eventsData) {
    a.eventsData = {
      ...data,
      events: [...a.eventsData.events, ...data.events],
    };
  } else {
    a.eventsData = data;
  }
}

function renderAdminDialog() {
  const dlg = ensureDialog('ac-admin-dialog', 'ac-dialog-admin');
  state.adminDialog = dlg;
  dlg.textContent = '';

  const a = state.adminState;
  const body = el('div', { className: 'ac-dialog-body' });

  if (a.selectedUserId) {
    renderAdminUserDetail(body);
  } else {
    renderAdminUserList(body);
  }

  dlg.append(
    el('div', { className: 'ac-dialog-wrap' }, [
      el('div', { className: 'ac-dialog-header' }, [
        el('h2', { className: 'ac-dialog-title', textContent: tr('adminTitle') }),
        el('button', {
          type: 'button',
          className: 'ac-dialog-close',
          'aria-label': tr('close'),
          textContent: '×',
          onClick: () => dlg.close(),
        }),
      ]),
      body,
    ])
  );
}

function renderAdminUserList(body) {
  const a = state.adminState;

  if (a.overview) {
    const ov = a.overview;
    const grid = el('div', { className: 'ac-kpi-grid' });
    for (const [label, val] of [
      [tr('totalUsers'), ov.totalUsers],
      [tr('activeUsers'), ov.activeUsers],
      [tr('revokedUsers'), ov.revokedUsers],
      [tr('dualBoundUsers'), ov.dualBoundUsers],
      [tr('googleUsers'), ov.googleUsers],
      [tr('lineUsers'), ov.lineUsers],
      [tr('totalEvents'), ov.totalEvents],
      [tr('active24h'), ov.active24h],
    ]) {
      grid.append(
        el('div', { className: 'ac-kpi-card' }, [
          el('div', { className: 'ac-kpi-label', textContent: label }),
          el('div', { className: 'ac-kpi-value', textContent: String(val ?? 0) }),
        ])
      );
    }
    body.append(grid);
  }

  let searchTimer = null;
  const searchInput = el('input', {
    type: 'search',
    placeholder: tr('searchPlaceholder'),
    value: a.q,
    'aria-label': tr('searchPlaceholder'),
  });
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(async () => {
      a.q = searchInput.value.trim();
      a.page = 1;
      await reloadAdminList();
    }, 280);
  });

  const statusSelect = el('select', { 'aria-label': tr('statusAll') }, [
    el('option', { value: 'all', textContent: tr('statusAll'), selected: a.status === 'all' }),
    el('option', { value: 'active', textContent: tr('statusActive'), selected: a.status === 'active' }),
    el('option', { value: 'revoked', textContent: tr('statusRevoked'), selected: a.status === 'revoked' }),
  ]);
  statusSelect.addEventListener('change', async () => {
    a.status = statusSelect.value;
    a.page = 1;
    await reloadAdminList();
  });

  const bindingSelect = el('select', { 'aria-label': tr('bindingAll') }, [
    el('option', { value: 'all', textContent: tr('bindingAll'), selected: a.binding === 'all' }),
    el('option', { value: 'dual', textContent: tr('bindingDual'), selected: a.binding === 'dual' }),
    el('option', { value: 'google', textContent: tr('bindingGoogle'), selected: a.binding === 'google' }),
    el('option', { value: 'line', textContent: tr('bindingLine'), selected: a.binding === 'line' }),
    el('option', { value: 'google_only', textContent: tr('bindingGoogleOnly'), selected: a.binding === 'google_only' }),
    el('option', { value: 'line_only', textContent: tr('bindingLineOnly'), selected: a.binding === 'line_only' }),
  ]);
  bindingSelect.addEventListener('change', async () => {
    a.binding = bindingSelect.value;
    a.page = 1;
    await reloadAdminList();
  });

  const refreshBtn = el('button', {
    type: 'button',
    className: 'ac-btn',
    textContent: tr('refresh'),
    onClick: () => loadAdminDashboard(),
  });

  body.append(
    el('div', { className: 'ac-admin-toolbar' }, [
      searchInput,
      statusSelect,
      bindingSelect,
      refreshBtn,
    ])
  );

  const from = a.total === 0 ? 0 : (a.page - 1) * a.pageSize + 1;
  const to = Math.min(a.total, (a.page - 1) * a.pageSize + a.users.length);
  body.append(
    el('div', { className: 'ac-admin-meta' }, [
      el('span', { textContent: tr('showingRange', { from, to, total: a.total }) }),
      el('span', { textContent: tr('pageInfo', { page: a.page, totalPages: a.totalPages }) }),
    ])
  );

  if (!a.users.length) {
    body.append(el('div', { className: 'ac-empty', textContent: tr('noUsersFound') }));
    return;
  }

  const list = el('div', { className: 'ac-user-list' });
  for (const u of a.users) {
    const badges = el('div', { className: 'ac-user-badges' });
    const providers = new Set((u.identities || []).map(i => i.provider));
    if (providers.size === 0 && u.provider) providers.add(u.provider);
    if (providers.has('google')) {
      badges.append(el('span', { className: 'ac-badge ac-badge-google', textContent: 'Google' }));
    }
    if (providers.has('line')) {
      badges.append(el('span', { className: 'ac-badge ac-badge-line', textContent: 'LINE' }));
    }
    badges.append(
      el('span', {
        className: `ac-badge ${u.status === 'revoked' ? 'ac-badge-revoked' : 'ac-badge-active'}`,
        textContent: u.status === 'revoked' ? tr('statusRevoked') : tr('statusActive'),
      })
    );
    if (u.isOwner) {
      badges.append(el('span', { className: 'ac-badge ac-badge-admin', textContent: tr('ownerBadge') }));
    }

    const row = el(
      'div',
      {
        className: 'ac-user-row',
        tabindex: '0',
        role: 'button',
        onClick: () => openAdminUserDetail(u.id),
        onKeydown: e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openAdminUserDetail(u.id);
          }
        },
      },
      [
        el('div', { className: 'ac-user-main' }, [
          makeAvatar(u.avatarUrl, u.displayName || u.email, 'ac-user-avatar'),
          el('div', { className: 'ac-user-text' }, [
            el('div', { className: 'ac-user-name', textContent: u.displayName || u.email || u.id }),
            el('div', { className: 'ac-user-sub', textContent: u.email || u.id }),
          ]),
        ]),
        badges,
        el('div', { className: 'ac-user-stats' }, [
          el('div', {
            textContent: `${tr('loginsCount', { n: u.loginCount ?? 0 })} · ${tr('eventsCount', { n: u.eventCount ?? 0 })}`,
          }),
          el('div', { textContent: formatDate(u.lastActiveAt) }),
        ]),
      ]
    );
    list.append(row);
  }
  body.append(list);

  const pager = el('div', { className: 'ac-pager' }, [
    el('div', { className: 'ac-pager-group' }, [
      el('button', {
        type: 'button',
        className: 'ac-btn',
        disabled: a.page <= 1,
        textContent: tr('prevPage'),
        onClick: async () => {
          if (a.page <= 1) return;
          a.page -= 1;
          await reloadAdminList();
        },
      }),
      el('button', {
        type: 'button',
        className: 'ac-btn',
        disabled: a.page >= a.totalPages,
        textContent: tr('nextPage'),
        onClick: async () => {
          if (a.page >= a.totalPages) return;
          a.page += 1;
          await reloadAdminList();
        },
      }),
    ]),
    a.hasMore
      ? el('button', {
          type: 'button',
          className: 'ac-btn ac-btn-primary',
          textContent: tr('loadMore'),
          onClick: async () => {
            a.page += 1;
            await fetchAdminUsers(true);
            renderAdminDialog();
          },
        })
      : null,
  ]);
  body.append(pager);
}

function renderAdminUserDetail(body) {
  const a = state.adminState;
  const data = a.eventsData;

  const backBtn = el('button', {
    type: 'button',
    className: 'ac-btn',
    textContent: tr('backToUsers'),
    onClick: () => {
      a.selectedUserId = null;
      a.eventsData = null;
      a.eventsPage = 1;
      renderAdminDialog();
    },
  });

  if (!data) {
    body.append(backBtn, el('div', { className: 'ac-empty', textContent: tr('loading') }));
    return;
  }

  const u = data.user;
  const isSelf = state.user && u.id === state.user.id;
  const isProtected = isSelf || u.isOwner;

  const actionGroup = el('div', { className: 'ac-detail-actions' });
  if (isProtected) {
    actionGroup.append(
      el('span', {
        className: 'ac-badge ac-badge-admin',
        textContent: isSelf ? tr('protectedSelf') : tr('protectedOwner'),
      })
    );
  } else if (u.status === 'revoked') {
    actionGroup.append(
      el('button', {
        type: 'button',
        className: 'ac-btn ac-btn-primary',
        textContent: tr('restoreBtn'),
        onClick: async () => {
          if (!window.confirm(tr('restoreConfirm'))) return;
          const res = await fetch(`/api/admin/users/${encodeURIComponent(u.id)}/restore`, {
            method: 'POST',
            credentials: 'same-origin',
          });
          if (res.ok) {
            await Promise.all([fetchAdminOverview(), fetchAdminUsers(false), fetchAdminUserEvents(u.id, false)]);
            renderAdminDialog();
          } else {
            showToast(tr('errorGeneric'), true);
          }
        },
      })
    );
  } else {
    actionGroup.append(
      el('button', {
        type: 'button',
        className: 'ac-btn ac-btn-danger',
        textContent: tr('revokeBtn'),
        onClick: async () => {
          if (!window.confirm(tr('revokeConfirm'))) return;
          const reason = window.prompt(tr('revokePrompt'), '');
          if (reason === null) return;
          const res = await fetch(`/api/admin/users/${encodeURIComponent(u.id)}/revoke`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reason }),
            credentials: 'same-origin',
          });
          if (res.ok) {
            await Promise.all([fetchAdminOverview(), fetchAdminUsers(false), fetchAdminUserEvents(u.id, false)]);
            renderAdminDialog();
          } else {
            showToast(tr('errorGeneric'), true);
          }
        },
      })
    );
  }

  body.append(el('div', { className: 'ac-detail-header' }, [backBtn, actionGroup]));

  body.append(
    el('div', { className: 'ac-profile-card' }, [
      makeAvatar(u.avatarUrl, u.displayName || u.email, 'ac-avatar-lg'),
      el('div', { className: 'ac-profile-info' }, [
        el('div', { className: 'ac-profile-name', textContent: u.displayName || u.id }),
        u.email ? el('div', { className: 'ac-profile-email', textContent: u.email }) : null,
        el('div', {
          className: 'ac-profile-email',
          textContent: `${tr('loginCount')}: ${u.loginCount || 0} · ${formatDate(u.lastActiveAt)}`,
        }),
        u.status === 'revoked' && u.revokedReason
          ? el('div', {
              className: 'ac-profile-email',
              textContent: `${tr('revokedReason')}${u.revokedReason}`,
            })
          : null,
      ]),
    ])
  );

  const idChips = el('div', { className: 'ac-user-badges' });
  for (const id of data.identities || []) {
    idChips.append(
      el('span', {
        className: `ac-badge ${id.provider === 'google' ? 'ac-badge-google' : 'ac-badge-line'}`,
        textContent: `${id.provider.toUpperCase()}: ${id.email || id.displayName || id.providerSub}`,
      })
    );
  }
  body.append(idChips);

  if (Array.isArray(data.summary) && data.summary.length > 0) {
    const chips = el('div', { className: 'ac-summary-chips' });
    for (const s of data.summary) {
      chips.append(
        el('span', {
          className: 'ac-summary-chip',
          textContent: `${s.eventType}: ${s.count}`,
        })
      );
    }
    body.append(chips);
  }

  body.append(el('h3', { className: 'ac-section-title', textContent: tr('activityTitle') }));

  if (!data.events || data.events.length === 0) {
    body.append(el('div', { className: 'ac-empty', textContent: tr('noEvents') }));
    return;
  }

  const timeline = el('div', { className: 'ac-timeline' });
  for (const ev of data.events) {
    const parts = [ev.eventType];
    if (ev.filterId) parts.push(ev.filterGroup ? `${ev.filterGroup}/${ev.filterId}` : ev.filterId);
    if (ev.scene) parts.push(`scene:${ev.scene}`);
    if (ev.lang) parts.push(`[${ev.lang}]`);
    timeline.append(
      el('div', { className: 'ac-event-item' }, [
        el('div', { className: 'ac-event-left', textContent: parts.join(' · ') }),
        el('div', { className: 'ac-event-time', textContent: formatDate(ev.createdAt) }),
      ])
    );
  }
  body.append(timeline);

  if (data.hasMore) {
    body.append(
      el('div', { className: 'ac-pager' }, [
        el('button', {
          type: 'button',
          className: 'ac-btn ac-btn-primary',
          textContent: tr('loadMore'),
          onClick: async () => {
            a.eventsPage += 1;
            await fetchAdminUserEvents(u.id, true);
            renderAdminDialog();
          },
        }),
      ])
    );
  }
}

async function reloadAdminList() {
  try {
    await fetchAdminUsers(false);
    renderAdminDialog();
  } catch {
    showToast(tr('loadError'), true);
  }
}

async function openAdminUserDetail(userId) {
  const a = state.adminState;
  a.selectedUserId = userId;
  a.eventsPage = 1;
  a.eventsData = null;
  renderAdminDialog();
  try {
    await fetchAdminUserEvents(userId, false);
    renderAdminDialog();
  } catch {
    showToast(tr('loadError'), true);
  }
}

async function loadAdminDashboard() {
  try {
    await Promise.all([fetchAdminOverview(), fetchAdminUsers(false)]);
    renderAdminDialog();
  } catch {
    showToast(tr('loadError'), true);
  }
}

async function openAdminDialog() {
  if (!state.isAdmin) return;
  state.adminState.selectedUserId = null;
  state.adminState.page = 1;
  renderAdminDialog();
  if (!state.adminDialog.open) state.adminDialog.showModal();
  await loadAdminDashboard();
}

function observeLangChanges() {
  const rerender = () => {
    renderAccountButton();
    if (state.accountDialog?.open) renderAccountDialog();
    if (state.adminDialog?.open) renderAdminDialog();
  };
  if (typeof MutationObserver !== 'undefined' && document.documentElement) {
    const mo = new MutationObserver(rerender);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
}

async function initAuthAdmin() {
  handleAuthQueryNotices();
  renderAccountButton();
  observeLangChanges();

  try {
    const meRes = await fetch('/api/auth/me', { credentials: 'same-origin' }).catch(() => null);
    if (meRes) {
      const me = await meRes.json().catch(() => null);
      if (me?.providers) {
        state.providers = {
          google: Boolean(me.providers.google),
          line: Boolean(me.providers.line),
        };
      }
      if (meRes.status === 403 && me?.revoked) {
        state.user = null;
        state.isAdmin = false;
        showToast(tr('errorRevoked'), true);
      } else if (meRes.ok && me?.authenticated && me.user) {
        state.user = me.user;
        state.isAdmin = Boolean(me.isAdmin ?? me.user.isAdmin);
      } else {
        state.user = null;
        state.isAdmin = false;
      }
    }
  } catch {
    // Non-blocking: AR camera and scenes remain fully functional offline or without API
  }

  state.loaded = true;
  renderAccountButton();
  if (state.accountDialog?.open) renderAccountDialog();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAuthAdmin, { once: true });
  } else {
    initAuthAdmin();
  }
}
