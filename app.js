// GitHub Pages -> Google Apps Script API Bridge Polyfill
(function () {
  if (typeof window.google !== 'undefined' && window.google.script && window.google.script.run) return;
  const API_URL = 'https://script.google.com/macros/s/AKfycbxiS0OfIsnQqv46WHUrVdiABNg0n2b43QXOcFN8E8xeSf2Dq5B4gVbPVGk7gPcHJSRFww/exec';
  function makeRunner(onOk, onErr) {
    return new Proxy({}, {
      get: function (_, prop) {
        if (prop === 'withSuccessHandler') return function (fn) { return makeRunner(fn, onErr); };
        if (prop === 'withFailureHandler') return function (fn) { return makeRunner(onOk, fn); };
        return function () {
          const args = Array.prototype.slice.call(arguments);
          fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: String(prop), args: args })
          })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (j && j.ok) {
              if (typeof onOk === 'function') onOk(j.data);
            } else {
              const err = new Error((j && j.error) ? j.error : 'سرور سے جواب موصول نہیں ہوا۔');
              if (typeof onErr === 'function') onErr(err);
            }
          })
          .catch(function (err) {
            if (typeof onErr === 'function') onErr(err);
          });
        };
      }
    });
  }
  window.google = window.google || {};
  window.google.script = window.google.script || {};
  window.google.script.run = makeRunner(null, null);
})();

// محفوظ اسٹوریج (Google Apps Script iframe اور پرائیویٹ براؤزر میں کریش سے بچاؤ)
    // اہم وضاحت: localStorage صرف عارضی UI اور سیشن ٹوکن کی سہولت کے لیے ہے،
    // مکمل تصدیق اور کردار کی جانچ ہمیشہ سرور سائیڈ پر ہوتی ہے۔
    const _memStore = {};
    function sGet(key, fallback) {
      try {
        const v = window.localStorage.getItem(key);
        return v !== null ? v : fallback;
      } catch (e) {
        return Object.prototype.hasOwnProperty.call(_memStore, key) ? _memStore[key] : fallback;
      }
    }
    function sSet(key, val) {
      _memStore[key] = String(val);
      try { window.localStorage.setItem(key, String(val)); } catch (e) {}
    }
    function sDel(key) {
      delete _memStore[key];
      try { window.localStorage.removeItem(key); } catch (e) {}
    }
    function safeJsonArray(raw) {
      try {
        const parsed = JSON.parse(raw || '[]');
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }

    // Lucide Inline SVG Icon Registry (ZERO EMOJI POLICY)
    const SVG_PATHS = {
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
      moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
      eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
      'eye-off': '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>',
      'book-open': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
      bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
      'bookmark-fill': '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" fill="currentColor"/>',
      pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
      trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
      check: '<polyline points="20 6 9 17 4 12"/>',
      x: '<line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/>',
      'chevron-right': '<polyline points="9 18 15 12 9 6"/>',
      'chevron-left': '<polyline points="15 18 9 12 15 6"/>',
      restore: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
      key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
      user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      'file-text': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/>',
      lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
      unlock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>'
    };

    function iconSvg(name, cls) {
      const inner = SVG_PATHS[name] || '';
      return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + inner + '</svg>';
    }

    function normalizeClientPhone(p) {
      let digits = String(p || '').replace(/[^\d]/g, '');
      if (digits.length === 12 && digits.indexOf('91') === 0) digits = digits.slice(2);
      if (digits.length === 11 && digits.indexOf('0') === 0) digits = digits.slice(1);
      return digits;
    }

    function isValidClientPhone(clean) {
      return /^[6-9]\d{9}$/.test(String(clean || ''));
    }

    function validateClientPassword(p) {
      const s = String(p || '');
      if (s.length < 8) return 'پاس ورڈ کم از کم 8 حروف یا اعداد کا ہونا چاہیے۔';
      if (!/[A-Za-z]/.test(s) || !/\d/.test(s)) return 'مضبوط پاس ورڈ کے لیے کم از کم ایک انگریزی حرف اور ایک عدد شامل کریں۔';
      return '';
    }

    function showAlert(id, msg, type) {
      const el = document.getElementById(id);
      if (!el) return;
      if (!msg) {
        el.className = 'form-alert';
        el.textContent = '';
        return;
      }
      el.className = 'form-alert show ' + (type === 'success' ? 'success' : 'error');
      el.textContent = msg;
    }

    const IS_GAS = (typeof google !== 'undefined' && google.script && google.script.run);
    const PAGE_SIZE = 18;

    let sessionToken = sGet('khk_token', '');
    let currentUser = null;
    let publicBooks = [];
    let nonSilsilaBooks = [];
    let nsFilteredBooks = [];
    let nsCurrentPage = 1;
    let qalmiBooks = [];
    let qalmiTotalCount = 0;
    let filteredBooks = [];
    let currentPage = 1;
    let onlyFavs = false;
    let adminData = null;
    let showRecycle = false;
    let adminWhatsapp = '';
    let readerInvert = false;
    let showAllShaykhs = false;
    let qalmiRequestStatus = '';

    let favs = new Set(safeJsonArray(sGet('khk_favs', '[]')));
    let recentIds = safeJsonArray(sGet('khk_recent', '[]'));

    // نمونہ ڈیٹا صرف Canvas لائیو پری ویو کے لیے
    const DEMO_BOOKS = [
      { bookId: 'BK-0001', title: 'کشف المحجوب (مترجم: کپتان واحد بخش سیال)', century: '05۔ پانچویں صدی ہجری (401-500ھ)', author: 'حضرت داتا گنج بخش علی ہجویریؒ', type: 'عام', sizeMb: 231.2, reads: 42, previewUrl: '' },
      { bookId: 'BK-0002', title: 'فتوح الغیب', century: '06۔ چھٹی صدی ہجری (501-600ھ)', author: 'حضرت عبدالقادر جیلانیؒ', type: 'عام', sizeMb: 18.4, reads: 31, previewUrl: '' },
      { bookId: 'BK-0003', title: 'عوارف المعارف (اردو)', century: '07۔ ساتویں صدی ہجری (601-700ھ)', author: 'حضرت شہاب الدین سہروردیؒ', type: 'عام', sizeMb: 36.5, reads: 25, previewUrl: '' },
      { bookId: 'BK-0004', title: 'قوام العقائد (حالات حضرت خواجہ نظام الدین اولیاءؒ)', century: '08۔ آٹھویں صدی ہجری (701-800ھ)', author: 'حضرت خواجہ نظام الدین بدایونیؒ', type: 'عام', sizeMb: 4.12, reads: 19, previewUrl: '' },
      { bookId: 'BK-0005', title: 'جوامع الکلم (ملفوظات حضرت گیسودرازؒ)', century: '09۔ نویں صدی ہجری (801-900ھ)', author: 'حضرت گیسودرازؒ', type: 'عام', sizeMb: 31.6, reads: 38, previewUrl: '' },
      { bookId: 'BK-0006', title: 'مکتوباتِ امام ربانیؒ', century: '11۔ گیارہویں صدی ہجری (1001-1100ھ)', author: 'حضرت احمد سرہندیؒ', type: 'عام', sizeMb: 64.8, reads: 27, previewUrl: '' },
      { bookId: 'BK-0007', title: 'انتباہ فی سلاسل اولیاء', century: '12۔ بارہویں صدی ہجری (1101-1200ھ)', author: 'حضرت شاہ ولی ﷲ محدث دہلویؒ', type: 'عام', sizeMb: 33.6, reads: 22, previewUrl: '' },
      { bookId: 'BK-0008', title: 'برزخ', century: '14۔ چودہویں صدی ہجری (1301-1400ھ)', author: 'حضرت سید محمد ذوقی شاہؒ', type: 'عام', sizeMb: 4.0, reads: 16, previewUrl: '' }
    ];
    const DEMO_QALMI = [
      { bookId: 'QM-0001', title: 'رجسٹر حضرت مچھلی والے شاہ صاحب', century: 'قلمی مخطوطات', author: 'فقیر عبدالحق المعروف بہ حضوری شاہ ثانی', type: 'قلمی', sizeMb: 7.4, reads: 12, previewUrl: '' },
      { bookId: 'QM-0002', title: 'قلمی نوٹس تصوف و سلوک — مالکیت و حاکمیت الہیہ', century: 'قلمی مخطوطات', author: 'قلمی نسخہ', type: 'قلمی', sizeMb: 9.26, reads: 9, previewUrl: '' }
    ];

    // کی بورڈ پر Save / Print بند کریں
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && ['s', 'p', 'u'].indexOf(e.key.toLowerCase()) !== -1) {
        e.preventDefault();
        toast('اس مکتبے میں صرف آن لائن مطالعے کی اجازت ہے۔');
      }
      if (e.key === 'Escape') {
        const ro = document.getElementById('readerOverlay');
        if (ro && ro.classList.contains('open')) closeReader();
      }
    });


    // =========================================================
    // VIEW MODE SYSTEM (Auto / Mobile / Desktop)
    // =========================================================
    const VIEW_MODE_KEY = 'khk_view_mode';
    let currentViewMode = 'auto';
    let viewModeResizeBound = false;

    function computeEffectiveView(mode) {
      if (mode === 'mobile' || mode === 'desktop') return mode;
      return window.innerWidth <= 780 ? 'mobile' : 'desktop';
    }

    function syncViewSwitcherUI() {
      const buttons = document.querySelectorAll('.view-sw-btn[data-view-opt]');
      buttons.forEach(function (btn) {
        const isActive = btn.getAttribute('data-view-opt') === currentViewMode;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
    }

    function applyViewMode(mode, persist) {
      const clean = (mode === 'mobile' || mode === 'desktop') ? mode : (window.innerWidth <= 780 ? 'mobile' : 'desktop');
      currentViewMode = clean;
      const eff = computeEffectiveView(clean);
      document.documentElement.setAttribute('data-view', clean);
      document.documentElement.setAttribute('data-effective-view', eff);
      if (persist) {
        sSet(VIEW_MODE_KEY, clean);
      }
      syncViewSwitcherUI();
    }

    function setViewMode(mode) {
      applyViewMode(mode, true);
    }

    function initViewMode() {
      let saved = sGet(VIEW_MODE_KEY, '') || '';
      if (saved !== 'mobile' && saved !== 'desktop') {
        saved = (window.innerWidth <= 780) ? 'mobile' : 'desktop';
      }
      applyViewMode(saved, false);
      if (!viewModeResizeBound) {
        viewModeResizeBound = true;
        const onViewportChange = function () {
          if (currentViewMode === 'auto') {
            document.documentElement.setAttribute('data-effective-view', computeEffectiveView('auto'));
          }
        };
        if (window.matchMedia) {
          const mq = window.matchMedia('(max-width: 780px)');
          if (mq.addEventListener) mq.addEventListener('change', onViewportChange);
          else if (mq.addListener) mq.addListener(onViewportChange);
        }
        window.addEventListener('resize', onViewportChange);
      }
    }

    function init() {
      const savedTheme = sGet('khk_theme', 'light') || 'light';
      applyTheme(savedTheme);
      initViewMode();

      if (!IS_GAS) {
        const banner = document.getElementById('authDemoBanner');
        const quick = document.getElementById('demoQuickBtns');
        if (banner) banner.style.display = 'block';
        if (quick) quick.classList.remove('hidden');
        return;
      }

      if (!sessionToken) {
        showAuthScreen();
        return;
      }

      // 1) 0ms Instant Read from IndexedDB (works offline too)
      Promise.all([KHKStore.getMeta('snapshot'), KHKStore.getAllBooks()]).then(function (pair) {
        const snap = pair[0];
        const cachedBooks = pair[1] || [];
        const hasCache = (snap && snap.user && cachedBooks.length > 0);
        if (hasCache) {
          currentUser = snap.user;
          publicBooks = cachedBooks;
          nonSilsilaBooks = Array.isArray(snap.nonSilsilaBooks) ? snap.nonSilsilaBooks : [];
          qalmiBooks = []; // قلمی فہرست ہمیشہ سرور سے آئے گی
          qalmiTotalCount = snap.qalmiTotalCount || 0;
          adminWhatsapp = snap.adminWhatsapp || '';
          if (snap.noticeText) {
            const nt = document.getElementById('noticeBarText');
            if (nt) nt.textContent = snap.noticeText;
          }
          if (snap.lastSync) {
            const ls = document.getElementById('lastSyncText');
            if (ls) ls.textContent = 'آخری ہم آہنگی: ' + snap.lastSync;
          }
          setSyncStatus('محفوظ ذخیرے سے فوری پیشکش (' + publicBooks.length + ' کتب) — اپڈیٹ چیک ہو رہا ہے...');
          enterApp();
        }

        const sinceVersion = (hasCache && snap.booksVersion) ? snap.booksVersion : '';
        // 2) Background updatedAt Delta Sync
        google.script.run
          .withSuccessHandler(applyDeltaAndSave)
          .withFailureHandler(function (e) {
            if (hasCache) {
              setSyncStatus('غیر متصل حالت: محفوظ شدہ معلومات دکھائی جا رہی ہیں (' + publicBooks.length + ' کتب)');
            } else {
              showAuthScreen();
              showAlert('loginAlert', (e && e.message) ? e.message : 'معلومات کے حصول میں خرابی پیش آئی۔', 'error');
            }
          })
          .getBootstrapDelta(sessionToken, sinceVersion);
      });
    }


    // IndexedDB Instant Read + updatedAt Delta Sync Store
    const KHKStore = (function () {
      const DB_NAME = 'khk_library_db';
      const DB_VER = 1;
      let dbPromise = null;

      function open() {
        if (dbPromise) return dbPromise;
        dbPromise = new Promise(function (resolve) {
          if (typeof indexedDB === 'undefined') { resolve(null); return; }
          try {
            const req = indexedDB.open(DB_NAME, DB_VER);
            req.onupgradeneeded = function (e) {
              const db = e.target.result;
              if (!db.objectStoreNames.contains('books')) db.createObjectStore('books', { keyPath: 'bookId' });
              if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'key' });
            };
            req.onsuccess = function (e) { resolve(e.target.result); };
            req.onerror = function () { resolve(null); };
          } catch (err) {
            resolve(null);
          }
        });
        return dbPromise;
      }

      async function getMeta(key) {
        const db = await open();
        if (!db) return null;
        return new Promise(function (resolve) {
          try {
            const tx = db.transaction('meta', 'readonly');
            const req = tx.objectStore('meta').get(key);
            req.onsuccess = function () { resolve(req.result ? req.result.value : null); };
            req.onerror = function () { resolve(null); };
          } catch (e) { resolve(null); }
        });
      }

      async function setMeta(key, value) {
        const db = await open();
        if (!db) return;
        return new Promise(function (resolve) {
          try {
            const tx = db.transaction('meta', 'readwrite');
            tx.objectStore('meta').put({ key: key, value: value });
            tx.oncomplete = function () { resolve(); };
            tx.onerror = function () { resolve(); };
          } catch (e) { resolve(); }
        });
      }

      async function getAllBooks() {
        const db = await open();
        if (!db) return [];
        return new Promise(function (resolve) {
          try {
            const tx = db.transaction('books', 'readonly');
            const req = tx.objectStore('books').getAll();
            req.onsuccess = function () { resolve(req.result || []); };
            req.onerror = function () { resolve([]); };
          } catch (e) { resolve([]); }
        });
      }

      async function replaceBooks(list) {
        const db = await open();
        if (!db) return;
        return new Promise(function (resolve) {
          try {
            const tx = db.transaction('books', 'readwrite');
            const store = tx.objectStore('books');
            store.clear();
            (list || []).forEach(function (b) { if (b && b.bookId) store.put(b); });
            tx.oncomplete = function () { resolve(); };
            tx.onerror = function () { resolve(); };
          } catch (e) { resolve(); }
        });
      }

      async function applyDelta(changedBooks, deletedIds) {
        const db = await open();
        if (!db) return;
        return new Promise(function (resolve) {
          try {
            const tx = db.transaction('books', 'readwrite');
            const store = tx.objectStore('books');
            (deletedIds || []).forEach(function (id) { if (id) store.delete(id); });
            (changedBooks || []).forEach(function (b) { if (b && b.bookId) store.put(b); });
            tx.oncomplete = function () { resolve(); };
            tx.onerror = function () { resolve(); };
          } catch (e) { resolve(); }
        });
      }

      async function clearAll() {
        const db = await open();
        if (!db) return;
        return new Promise(function (resolve) {
          try {
            const tx = db.transaction(['books', 'meta'], 'readwrite');
            tx.objectStore('books').clear();
            tx.objectStore('meta').clear();
            tx.oncomplete = function () { resolve(); };
            tx.onerror = function () { resolve(); };
          } catch (e) { resolve(); }
        });
      }

      return { getMeta, setMeta, getAllBooks, replaceBooks, applyDelta, clearAll };
    })();

    function setSyncStatus(txt) {
      const el = document.getElementById('syncStatusText');
      if (el) el.textContent = txt;
    }

    function applyDeltaAndSave(res) {
      if (!res) return;
      if (res.noticeText) {
        const nt = document.getElementById('noticeBarText');
        if (nt) nt.textContent = res.noticeText;
      }
      adminWhatsapp = res.adminWhatsapp || adminWhatsapp;
      if (!res.authenticated) {
        KHKStore.clearAll();
        sDel('khk_token');
        sessionToken = '';
        showAuthScreen();
        return;
      }

      currentUser = res.user;
      qalmiBooks = res.qalmiBooks || [];
      qalmiTotalCount = (typeof res.qalmiTotalCount === 'number') ? res.qalmiTotalCount : qalmiBooks.length;
      qalmiRequestStatus = res.qalmiRequestStatus || '';
      if (res.lastSync) {
        const ls = document.getElementById('lastSyncText');
        if (ls) ls.textContent = 'آخری ہم آہنگی: ' + res.lastSync;
      }

      if (Array.isArray(res.nonSilsilaBooks)) nonSilsilaBooks = res.nonSilsilaBooks;
      const mode = res.mode || 'full';
      if (mode === 'full') {
        publicBooks = res.books || [];
        KHKStore.replaceBooks(publicBooks);
        setSyncStatus('تازہ معلومات حاصل ہو گئیں (' + publicBooks.length + ' کتب)');
      } else if (mode === 'delta') {
        const map = {};
        publicBooks.forEach(function (b) { map[b.bookId] = b; });
        (res.deletedBookIds || []).forEach(function (id) { delete map[id]; });
        (res.changedBooks || []).forEach(function (b) { map[b.bookId] = b; });
        publicBooks = Object.keys(map).map(function (k) { return map[k]; });
        KHKStore.applyDelta(res.changedBooks || [], res.deletedBookIds || []);
        const deltaCount = (res.changedBooks || []).length + (res.deletedBookIds || []).length;
        setSyncStatus('صرف ' + deltaCount + ' تبدیلیوں کی تازہ کاری ہو گئی');
      } else if (mode === 'unchanged') {
        setSyncStatus('ڈیٹا مکمل تازہ ہے (' + publicBooks.length + ' کتب — فوری کیش)');
      }

      KHKStore.setMeta('snapshot', {
        user: currentUser,
        booksVersion: res.booksVersion || '',
        noticeText: res.noticeText || '',
        adminWhatsapp: adminWhatsapp,
        lastSync: res.lastSync || '',
        qalmiTotalCount: qalmiTotalCount,
        nonSilsilaBooks: nonSilsilaBooks
      });

      enterApp();
    }

    function handleChangeOwnPassword() {
      const oldP = (document.getElementById('chgOldPass') || {}).value || '';
      const newP = (document.getElementById('chgNewPass') || {}).value || '';
      const confP = (document.getElementById('chgConfPass') || {}).value || '';
      if (!oldP) return showAlert('chgPassAlert', 'موجودہ پاس ورڈ درج کریں۔', 'error');
      if (newP !== confP) return showAlert('chgPassAlert', 'نیا پاس ورڈ اور تصدیقی پاس ورڈ ایک جیسے نہیں ہیں۔', 'error');
      const err = checkPasswordStrengthClient(newP);
      if (err) return showAlert('chgPassAlert', err, 'error');

      const btn = document.getElementById('chgPassBtn');
      if (btn) btn.disabled = true;
      google.script.run
        .withSuccessHandler(function (res) {
          if (btn) btn.disabled = false;
          if (!res || !res.ok) return showAlert('chgPassAlert', (res && res.error) || 'تبدیلی ناکام رہی۔', 'error');
          document.getElementById('chgOldPass').value = '';
          document.getElementById('chgNewPass').value = '';
          document.getElementById('chgConfPass').value = '';
          showAlert('chgPassAlert', res.message || 'پاس ورڈ تبدیل ہو گیا۔', 'success');
        })
        .withFailureHandler(function (e) {
          if (btn) btn.disabled = false;
          showAlert('chgPassAlert', (e && e.message) || 'سرور سے رابطہ نہ ہو سکا۔', 'error');
        })
        .changeOwnPassword(sessionToken, oldP, newP, confP);
    }

    function adminUnlockPhone(phone) {
      if (!IS_GAS) { toast('ڈیمو: لاک آؤٹ ختم ہوا۔'); return; }
      google.script.run
        .withSuccessHandler(function (res) { toast((res && (res.message || res.error)) || 'مکمل'); })
        .withFailureHandler(function (e) { toast((e && e.message) || 'لاک آؤٹ نہ کھل سکا'); })
        .adminUnlockUser(sessionToken, phone);
    }

    function onBootstrap(res) {
      if (res.noticeText) {
        const nt = document.getElementById('noticeBarText');
        if (nt) nt.textContent = res.noticeText;
      }
      adminWhatsapp = res.adminWhatsapp || '';
      if (!res.authenticated) {
        sDel('khk_token');
        sessionToken = '';
        showAuthScreen();
        return;
      }
      currentUser = res.user;
      publicBooks = res.books || [];
      nonSilsilaBooks = res.nonSilsilaBooks || [];
      qalmiBooks = res.qalmiBooks || [];
      qalmiTotalCount = res.qalmiTotalCount || qalmiBooks.length;
      qalmiRequestStatus = res.qalmiRequestStatus || '';
      if (res.lastSync) document.getElementById('lastSyncText').textContent = 'آخری ہم آہنگی: ' + res.lastSync;
      enterApp();
    }

    function demoLogin(role) {
      currentUser = role === 'admin'
        ? { userId: 'ADM-001', name: 'حضوری شاہ ثانی', phone: '9876543210', role: 'ایڈمن', qalmiAllowed: true }
        : { userId: 'USR-001', name: 'قاری صاحب', phone: '9000012345', role: 'قاری', qalmiAllowed: false };
      publicBooks = DEMO_BOOKS.slice();
      qalmiBooks = currentUser.qalmiAllowed ? DEMO_QALMI.slice() : [];
      qalmiTotalCount = DEMO_QALMI.length;
      adminData = {
        activeBooks: DEMO_BOOKS.concat(DEMO_QALMI),
        deletedBooks: [],
        users: [
          { userId: 'ADM-001', name: 'حضوری شاہ ثانی', phone: '9876543210', role: 'ایڈمن', status: 'فعال', qalmiAllowed: true },
          { userId: 'USR-001', name: 'قاری صاحب', phone: '9000012345', role: 'قاری', status: 'فعال', qalmiAllowed: false },
          { userId: 'USR-002', name: 'نیا طالب علم', phone: '9111122222', role: 'قاری', status: 'زیرِ غور', qalmiAllowed: false }
        ],
        qalmiReqs: [{ reqId: 'QRM-0001', name: 'قاری صاحب', phone: '9000012345', reason: 'تحقیقی مطالعہ', status: 'زیرِ غور' }],
        bookReqs: [{ reqId: 'REQ-0001', name: 'قاری صاحب', title: 'فوائد الفواد', author: 'حضرت امیر حسن سجزیؒ', status: 'زیرِ غور' }],
        auditLogs: [{ time: '2026-12-24 10:15', phone: '9876543210', action: 'ڈیمو', detail: 'آزمائشی معائنہ فعال' }],
        settings: { notice_text: document.getElementById('noticeBarText').textContent, admin_whatsapp: '' }
      };
      enterApp();
      toast('ڈیمو موڈ میں داخل ہو گئے (' + currentUser.role + ')');
    }

    function enterApp() {
      document.getElementById('authSection').classList.add('hidden');
      document.getElementById('appShell').classList.remove('hidden');
      document.getElementById('welcomeUserName').textContent = currentUser.name;
      const hun = document.getElementById('headerUserName');
      const hur = document.getElementById('headerUserRole');
      if (hun) hun.textContent = currentUser.name;
      if (hur) hur.textContent = '(' + currentUser.role + ')';

      const isAdmin = currentUser.role === 'ایڈمن';
      const atb = document.getElementById('adminTabBtn');
      const mab = document.getElementById('mobileAdminBtn');
      const aab = document.getElementById('accAdminBtn');
      if (atb) atb.classList.toggle('hidden', !isAdmin);
      if (mab) mab.classList.toggle('hidden', !isAdmin);
      if (aab) aab.classList.toggle('hidden', !isAdmin);
      renderAccount();

      renderStats();
      renderCenturies();
      renderShaykhDirectory();
      renderRecentlyAdded();
      renderPopularBooks();
      populateFilters();
      applyFilters();
      if (typeof populateNonSilsilaFilters === 'function') { populateNonSilsilaFilters(); applyNonSilsilaFilters(); }
      renderRecent();
      renderQalmiSection();
      switchTab('home');
    }

    function showAuthScreen() {
      document.getElementById('appShell').classList.add('hidden');
      document.getElementById('authSection').classList.remove('hidden');
    }

    function showAuthView(v) {
      showAlert('loginAlert', '', 'error');
      showAlert('regAlert', '', 'error');
      document.getElementById('loginCard').classList.toggle('hidden', v !== 'login');
      document.getElementById('registerCard').classList.toggle('hidden', v !== 'register');
    }

    function handleLogin() {
      showAlert('loginAlert', '', 'error');
      const rawPhone = document.getElementById('loginPhone').value.trim();
      const phone = normalizeClientPhone(rawPhone);
      const pass = document.getElementById('loginPass').value;

      if (!isValidClientPhone(phone)) {
        showAlert('loginAlert', 'براہِ کرم درست 10 ہندسوں کا بھارتی موبائل نمبر درج کریں۔', 'error');
        return;
      }
      if (!pass) {
        showAlert('loginAlert', 'براہِ کرم اپنا پاس ورڈ درج کریں۔', 'error');
        return;
      }

      if (!IS_GAS) { demoLogin('admin'); return; }

      const btn = document.getElementById('loginSubmitBtn');
      btn.disabled = true;
      toast('تصدیق ہو رہی ہے...');
      google.script.run
        .withSuccessHandler(function (res) {
          btn.disabled = false;
          if (!res || !res.ok) {
            showAlert('loginAlert', (res && res.error) ? res.error : 'موبائل نمبر یا پاس ورڈ درست نہیں ہے۔', 'error');
            return;
          }
          sessionToken = res.token;
          sSet('khk_token', sessionToken);
          document.getElementById('loginPass').value = '';
          google.script.run
            .withSuccessHandler(onBootstrap)
            .withFailureHandler(function (e) {
              showAlert('loginAlert', (e && e.message) ? e.message : 'ڈیٹا لوڈ نہ ہو سکا۔', 'error');
            })
            .getBootstrapData(sessionToken);
        })
        .withFailureHandler(function (e) {
          btn.disabled = false;
          showAlert('loginAlert', (e && e.message) ? e.message : 'لاگ اِن کے دوران خرابی پیش آئی۔', 'error');
        })
        .loginUser(phone, pass);
    }

    function handleRegister() {
      showAlert('regAlert', '', 'error');
      const name = document.getElementById('regName').value.trim();
      const phone = normalizeClientPhone(document.getElementById('regPhone').value.trim());
      const password = document.getElementById('regPass').value;
      const confirmPassword = document.getElementById('regPassConfirm').value;
      const city = document.getElementById('regCity').value.trim();

      if (name.length < 2) {
        showAlert('regAlert', 'براہِ کرم اپنا مکمل نام درج کریں۔', 'error');
        return;
      }
      if (!isValidClientPhone(phone)) {
        showAlert('regAlert', 'براہِ کرم درست 10 ہندسوں کا بھارتی موبائل نمبر درج کریں (6، 7، 8 یا 9 سے شروع)۔', 'error');
        return;
      }
      const passErr = validateClientPassword(password);
      if (passErr) {
        showAlert('regAlert', passErr, 'error');
        return;
      }
      if (password !== confirmPassword) {
        showAlert('regAlert', 'دونوں پاس ورڈ ایک جیسے نہیں ہیں۔', 'error');
        return;
      }

      if (!IS_GAS) {
        showAlert('regAlert', 'ڈیمو موڈ: آپ کی رجسٹریشن درخواست محفوظ ہو گئی (حیثیت: زیرِ غور)۔', 'success');
        return;
      }

      const btn = document.getElementById('regSubmitBtn');
      btn.disabled = true;
      google.script.run
        .withSuccessHandler(function (res) {
          btn.disabled = false;
          if (!res || !res.ok) {
            showAlert('regAlert', (res && res.error) ? res.error : 'درخواست جمع نہ ہو سکی۔', 'error');
            return;
          }
          document.getElementById('registerForm').reset();
          showAuthView('login');
          showAlert('loginAlert', res.message, 'success');
        })
        .withFailureHandler(function (e) {
          btn.disabled = false;
          showAlert('regAlert', (e && e.message) ? e.message : 'رجسٹریشن کے دوران خرابی پیش آئی۔', 'error');
        })
        .registerUserRequest({ name: name, phone: phone, password: password, confirmPassword: confirmPassword, city: city });
    }

    function handleLogout() {
      if (IS_GAS && sessionToken) {
        google.script.run
          .withFailureHandler(function () {})
          .logoutUser(sessionToken);
      }
      KHKStore.clearAll();
      sDel('khk_token');
      sessionToken = '';
      currentUser = null;
      publicBooks = [];
      nonSilsilaBooks = [];
      qalmiBooks = [];
      adminData = null;
      showAuthScreen();
      showAuthView('login');
    }

    function forgotPasswordHelp() {
      if (adminWhatsapp) {
        const cleanWa = String(adminWhatsapp).replace(/[^\d]/g, '');
        window.open('https://wa.me/' + cleanWa + '?text=' + encodeURIComponent('السلام علیکم! کتبِ سلسلہ حضوریہ کمالیہ کا پاس ورڈ کی تجدید کروانا ہے۔'), '_blank');
      } else {
        showAlert('loginAlert', 'پاس ورڈ کی تجدید کے لیے براہِ کرم حضوری شاہ ثانی سے رابطہ فرمائیں۔ منتظم تصدیق کے بعد نیا پاس ورڈ مقرر کریں گے۔', 'error');
      }
    }

    // Navigation
    function switchTab(tab) {
      ['home', 'intro', 'shajra', 'mashayikh', 'authors', 'malfuzat', 'library', 'nonsilsila', 'qalmi', 'request', 'admin', 'account'].forEach(function (t) {
        const el = document.getElementById('tab-' + t);
        if (el) el.classList.toggle('hidden', t !== tab);
      });
      document.querySelectorAll('[data-tab]').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
      });
      if (tab === 'intro' || tab === 'shajra' || tab === 'mashayikh' || tab === 'authors' || tab === 'malfuzat' || tab === 'qalmi') {
        ensureHeritageLoaded();
        if (typeof ensureArchiveSynced === 'function') ensureArchiveSynced();
      }
      if (tab === 'authors' && typeof renderAuthorsDirectory === 'function') renderAuthorsDirectory();
      if (tab === 'malfuzat' && typeof renderMalfuzatView === 'function') renderMalfuzatView();
      if (tab === 'qalmi' && typeof renderQalmiCatalogCards === 'function') renderQalmiCatalogCards();
      if (tab === 'shajra') {
        requestAnimationFrame(function () {
          if (typeof renderShajraView === 'function') renderShajraView(true);
        });
      }
      if (tab === 'library' && typeof closeBookDetail === 'function') closeBookDetail();
      if (tab === 'nonsilsila' && typeof renderNonSilsilaPage === 'function') renderNonSilsilaPage();
      if (tab === 'admin') loadAdminDashboard();
      if (tab === 'account') renderAccount();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Stats & Home (Phase 4)
    function renderStats() {
      const centuries = new Set(publicBooks.map(function (b) { return b.century; }).filter(function (c) { return /صدی\s*ہجری/.test(String(c || "")); }));
      const authors = new Set(publicBooks.map(function (b) { return b.author; }));
      document.getElementById('stBooks').textContent = publicBooks.length;
      document.getElementById('stCenturies').textContent = centuries.size;
      document.getElementById('stAuthors').textContent = authors.size;
      document.getElementById('stQalmi').textContent = qalmiTotalCount;
      const hqc = document.getElementById('homeQalmiCount');
      if (hqc) hqc.textContent = qalmiTotalCount;
      const stc = document.getElementById('shaykhTotalCount');
      if (stc) stc.textContent = authors.size;
    }

    function homeQuickSearch() {
      const val = (document.getElementById('homeSearchInput').value || '').trim();
      document.getElementById('searchInput').value = val;
      document.getElementById('centurySelect').value = '';
      populateAuthors('');
      onlyFavs = false;
      document.getElementById('favFilterBtn').classList.remove('btn-gold');
      applyFilters();
      switchTab('library');
    }

    function renderCenturies() {
      const counts = {};
      const shaykhSets = {};
      publicBooks.forEach(function (b) {
        counts[b.century] = (counts[b.century] || 0) + 1;
        if (!shaykhSets[b.century]) shaykhSets[b.century] = new Set();
        shaykhSets[b.century].add(b.author);
      });
      const keys = Object.keys(counts).sort(function (a, b) { return a.localeCompare(b, 'ur'); });
      document.getElementById('centuryCards').innerHTML = keys.map(function (c) {
        const sCount = shaykhSets[c] ? shaykhSets[c].size : 0;
        return '<div class="century-card" onclick="openCentury(\'' + escAttr(c) + '\')">' +
          '<div class="c-name">' + esc(c) + '</div>' +
          '<div class="c-meta">' +
            '<span><span class="num">' + counts[c] + '</span> کتابیں</span>' +
            '<span><span class="num">' + sCount + '</span> مشائخ</span>' +
          '</div>' +
        '</div>';
      }).join('');
    }

    function renderShaykhDirectory() {
      const grid = document.getElementById('shaykhGrid');
      const toggleBtn = document.getElementById('shaykhToggleBtn');
      if (!grid) return;

      const counts = {};
      publicBooks.forEach(function (b) {
        const a = b.author || 'متفرق / عمومی';
        counts[a] = (counts[a] || 0) + 1;
      });
      const q = (document.getElementById('shaykhSearchInput') ? document.getElementById('shaykhSearchInput').value : '').trim().toLowerCase();
      let list = Object.keys(counts).map(function (name) {
        return { name: name, count: counts[name] };
      });
      list.sort(function (a, b) {
        return (b.count - a.count) || a.name.localeCompare(b.name, 'ur');
      });
      if (q) {
        list = list.filter(function (x) { return x.name.toLowerCase().indexOf(q) !== -1; });
      }

      const limit = (showAllShaykhs || q) ? list.length : 18;
      const visible = list.slice(0, limit);

      if (toggleBtn) {
        toggleBtn.classList.toggle('hidden', !!q || list.length <= 18);
        toggleBtn.textContent = showAllShaykhs ? 'مختصر فہرست' : ('مکمل فہرست (' + list.length + ')');
      }

      grid.innerHTML = visible.map(function (item) {
        return '<div class="shaykh-card" onclick="openAuthor(\'' + escAttr(item.name) + '\')">' +
          '<div class="shaykh-name">' + iconSvg('user', 'ico-sm ico-gold') + '<span>' + esc(item.name) + '</span></div>' +
          '<span class="shaykh-count"><span class="num">' + item.count + '</span> کتب</span>' +
        '</div>';
      }).join('') || '<div class="card" style="grid-column:1/-1;text-align:center;">کوئی شیخ یا مصنف نہیں ملا۔</div>';
    }

    function toggleAllShaykhs() {
      showAllShaykhs = !showAllShaykhs;
      renderShaykhDirectory();
    }

    function openAuthor(author) {
      document.getElementById('searchInput').value = '';
      document.getElementById('centurySelect').value = '';
      populateAuthors('');
      document.getElementById('authorSelect').value = author;
      onlyFavs = false;
      document.getElementById('favFilterBtn').classList.remove('btn-gold');
      applyFilters();
      switchTab('library');
    }

    function renderRecentlyAdded() {
      const sec = document.getElementById('newlyAddedSection');
      const grid = document.getElementById('newlyAddedGrid');
      if (!sec || !grid) return;
      const sorted = publicBooks.slice().sort(function (a, b) {
        return String(b.addedAt || '').localeCompare(String(a.addedAt || '')) ||
               String(b.bookId || '').localeCompare(String(a.bookId || ''));
      }).slice(0, 6);
      sec.classList.toggle('hidden', sorted.length === 0);
      grid.innerHTML = sorted.map(bookCardHtml).join('');
    }

    function renderPopularBooks() {
      const sec = document.getElementById('popularSection');
      const grid = document.getElementById('popularBooksGrid');
      if (!sec || !grid) return;
      const popular = publicBooks.filter(function (b) { return (Number(b.reads) || 0) > 0; })
        .sort(function (a, b) { return (Number(b.reads) || 0) - (Number(a.reads) || 0); })
        .slice(0, 6);
      sec.classList.toggle('hidden', popular.length === 0);
      grid.innerHTML = popular.map(bookCardHtml).join('');
    }

    function openCentury(c) {
      document.getElementById('centurySelect').value = c;
      onCenturyChange();
      switchTab('library');
    }

    // Filters & Library
    function populateFilters() {
      const cSel = document.getElementById('centurySelect');
      const centuries = Array.from(new Set(publicBooks.map(function (b) { return b.century; }))).sort(function (a, b) { return a.localeCompare(b, 'ur'); });
      cSel.innerHTML = '<option value="">تمام صدیاں اور زمرے</option>' + centuries.map(function (c) {
        return '<option value="' + escAttr(c) + '">' + esc(c) + '</option>';
      }).join('');
      populateAuthors('');
    }

    function populateAuthors(century) {
      const aSel = document.getElementById('authorSelect');
      const src = century ? publicBooks.filter(function (b) { return b.century === century; }) : publicBooks;
      const authors = Array.from(new Set(src.map(function (b) { return b.author; }))).sort(function (a, b) { return a.localeCompare(b, 'ur'); });
      aSel.innerHTML = '<option value="">تمام مشائخ و مصنفین</option>' + authors.map(function (a) {
        return '<option value="' + escAttr(a) + '">' + esc(a) + '</option>';
      }).join('');
    }

    function onCenturyChange() {
      populateAuthors(document.getElementById('centurySelect').value);
      applyFilters();
    }

    function applyFilters() {
      const qRaw = document.getElementById('searchInput').value.trim();
      const q = (typeof normUrduSearch === 'function') ? normUrduSearch(qRaw) : qRaw.toLowerCase();
      const c = document.getElementById('centurySelect').value;
      const a = document.getElementById('authorSelect').value;
      const catList = (typeof archiveData !== 'undefined' && archiveData && archiveData.catalogDetails) ? archiveData.catalogDetails : [];
      const catByBook = {};
      if (q && catList.length) {
        catList.forEach(function (cd) { if (cd && cd.bookId) catByBook[cd.bookId] = cd; });
      }

      filteredBooks = publicBooks.filter(function (b) {
        if (onlyFavs && !favs.has(b.bookId)) return false;
        if (c && b.century !== c) return false;
        if (a && b.author !== a) return false;
        if (q) {
          const cd = catByBook[b.bookId];
          const hay = [
            b.title, b.author, b.century, b.bookId,
            cd ? cd.altTitle : '', cd ? cd.adadAam : '', cd ? cd.adadKhas : '', cd ? cd.callNumber : '',
            cd ? cd.editor : '', cd ? cd.translator : '', cd ? cd.researcher : '',
            cd ? cd.subject : '', cd ? cd.language : '', cd ? cd.genre : ''
          ].join(' ');
          const normHay = (typeof normUrduSearch === 'function') ? normUrduSearch(hay) : hay.toLowerCase();
          if (normHay.indexOf(q) === -1) return false;
        }
        return true;
      });
      currentPage = 1;
      renderLibraryPage();
    }

    function renderLibraryPage() {
      document.getElementById('libResultCount').textContent = 'نتائج: ' + filteredBooks.length + ' کتابیں';
      const grid = document.getElementById('booksGrid');
      if (!filteredBooks.length) {
        grid.innerHTML = '<div class="card" style="grid-column:1/-1;text-align:center;">کوئی کتاب نہیں ملی۔</div>';
        document.getElementById('paginationBar').innerHTML = '';
        return;
      }
      const start = (currentPage - 1) * PAGE_SIZE;
      const items = filteredBooks.slice(start, start + PAGE_SIZE);
      grid.innerHTML = items.map(bookCardHtml).join('');

      const totalPages = Math.ceil(filteredBooks.length / PAGE_SIZE);
      document.getElementById('paginationBar').innerHTML = totalPages > 1
        ? '<button class="btn btn-outline btn-sm" ' + (currentPage === 1 ? 'disabled' : '') + ' onclick="goPage(' + (currentPage - 1) + ')">' + iconSvg('chevron-right', 'ico-sm') + '<span>پچھلا</span></button>' +
          '<span style="padding:6px 10px;">صفحہ <span class="num">' + currentPage + ' / ' + totalPages + '</span></span>' +
          '<button class="btn btn-outline btn-sm" ' + (currentPage === totalPages ? 'disabled' : '') + ' onclick="goPage(' + (currentPage + 1) + ')"><span>اگلا</span>' + iconSvg('chevron-left', 'ico-sm') + '</button>'
        : '';
    }

    function bookCardHtml(b) {
      const isFav = favs.has(b.bookId);
      const hasPdf = !!b.fileId || !!b.previewUrl || !IS_GAS;
      return '<article class="book-card ' + (b.type === 'قلمی' ? 'qalmi-card' : '') + '">' +
        '<div>' +
          '<div class="book-card-accent">' +
            '<span class="badge">' + esc(b.century) + '</span>' +
            '<span class="pdf-pill">' + iconSvg('file-text', 'ico-sm') + '<span>' + (hasPdf ? 'PDF' : 'معلومات') + (b.sizeMb ? (' <span class="num">' + b.sizeMb + ' MB</span>') : '') + '</span></span>' +
          '</div>' +
          '<h3 class="book-title" style="cursor:pointer;" onclick="openBookDetail(\'' + escAttr(b.bookId) + '\')">' + esc(b.title) + '</h3>' +
          '<div class="book-meta">' + iconSvg('user', 'ico-sm ico-gold') + '<span>' + esc(b.author) + '</span></div>' +
          ((Number(b.reads) || 0) > 0 ? '<div class="book-meta" style="font-size:14px;">مطالعہ: <span class="num">' + b.reads + '</span> مرتبہ</div>' : '') +
        '</div>' +
        '<div class="book-card-actions">' +
          '<button class="btn btn-primary btn-sm" onclick="openBookReader(\'' + escAttr(b.bookId) + '\')">' +
            iconSvg('book-open', 'ico-sm') +
            '<span>مطالعہ</span>' +
          '</button>' +
          '<button class="btn btn-outline btn-sm" onclick="openBookDetail(\'' + escAttr(b.bookId) + '\')">' +
            iconSvg('info', 'ico-sm') +
            '<span>تفصیلات دیکھیں</span>' +
          '</button>' +
          '<button class="btn btn-outline btn-icon" aria-label="پسندیدہ میں محفوظ کریں" title="پسندیدہ" onclick="toggleFav(\'' + escAttr(b.bookId) + '\')">' +
            iconSvg(isFav ? 'bookmark-fill' : 'bookmark', isFav ? 'ico-gold' : '') +
          '</button>' +
        '</div>' +
      '</article>';
    }

    function manuscriptCardHtml(b) {
      const isFav = favs.has(b.bookId);
      return '<article class="manuscript-card">' +
        '<div>' +
          '<div class="book-card-accent">' +
            '<span class="badge">' + iconSvg('file-text', 'ico-sm ico-gold') + '<span>قلمی مخطوطہ</span></span>' +
            '<span class="pdf-pill">' + iconSvg('file-text', 'ico-sm') + '<span class="num">' + (b.sizeMb || 0) + ' MB</span></span>' +
          '</div>' +
          '<h3 class="book-title" style="cursor:pointer;" onclick="openBookDetail(\'' + escAttr(b.bookId) + '\')">' + esc(b.title) + '</h3>' +
          '<div class="manuscript-meta-grid">' +
            '<div>مصنف / کاتب: <strong>' + esc(b.author || 'قلمی نسخہ') + '</strong></div>' +
            '<div>ماخذ: <strong>' + esc(b.path || 'قلمی مخطوطات') + '</strong></div>' +
            (b.addedAt ? '<div>اندراج: <strong class="num">' + esc(b.addedAt) + '</strong></div>' : '') +
            '<div>مطالعہ: <strong class="num">' + (b.reads || 0) + '</strong></div>' +
          '</div>' +
        '</div>' +
        '<div class="book-card-actions">' +
          '<button class="btn btn-primary btn-sm" onclick="openBookReader(\'' + escAttr(b.bookId) + '\')">' +
            iconSvg('book-open', 'ico-sm') +
            '<span>مطالعہ</span>' +
          '</button>' +
          '<button class="btn btn-outline btn-sm" onclick="openBookDetail(\'' + escAttr(b.bookId) + '\')">' +
            iconSvg('info', 'ico-sm') +
            '<span>تفصیلات دیکھیں</span>' +
          '</button>' +
          '<button class="btn btn-outline btn-icon" aria-label="پسندیدہ" onclick="toggleFav(\'' + escAttr(b.bookId) + '\')">' +
            iconSvg(isFav ? 'bookmark-fill' : 'bookmark', isFav ? 'ico-gold' : '') +
          '</button>' +
        '</div>' +
      '</article>';
    }

    function goPage(p) { currentPage = p; renderLibraryPage(); window.scrollTo({ top: 120, behavior: 'smooth' }); }
    function toggleFavFilter() { onlyFavs = !onlyFavs; document.getElementById('favFilterBtn').classList.toggle('btn-gold', onlyFavs); applyFilters(); }
    // Non-Silsila Books (کتب غیر سلسلہ)
    function populateNonSilsilaFilters() {
      const cSel = document.getElementById('nsCategorySelect');
      if (!cSel) return;
      const cats = Array.from(new Set(nonSilsilaBooks.map(function (b) { return b.century || 'متفرق / عمومی'; }))).sort(function (a, b) { return a.localeCompare(b, 'ur'); });
      cSel.innerHTML = '<option value="">تمام زمرے</option>' + cats.map(function (c) {
        return '<option value="' + escAttr(c) + '">' + esc(c) + '</option>';
      }).join('');
      populateNsAuthors('');
    }

    function populateNsAuthors(cat) {
      const aSel = document.getElementById('nsAuthorSelect');
      if (!aSel) return;
      const src = cat ? nonSilsilaBooks.filter(function (b) { return (b.century || 'متفرق / عمومی') === cat; }) : nonSilsilaBooks;
      const authors = Array.from(new Set(src.map(function (b) { return b.author || 'متفرق / عمومی'; }))).sort(function (a, b) { return a.localeCompare(b, 'ur'); });
      aSel.innerHTML = '<option value="">تمام مصنفین</option>' + authors.map(function (a) {
        return '<option value="' + escAttr(a) + '">' + esc(a) + '</option>';
      }).join('');
    }

    function onNsCategoryChange() {
      const cSel = document.getElementById('nsCategorySelect');
      populateNsAuthors(cSel ? cSel.value : '');
      applyNonSilsilaFilters();
    }

    function applyNonSilsilaFilters() {
      const qEl = document.getElementById('nsSearchInput');
      const cEl = document.getElementById('nsCategorySelect');
      const aEl = document.getElementById('nsAuthorSelect');
      const qRaw = qEl ? qEl.value.trim() : '';
      const q = (typeof normUrduSearch === 'function') ? normUrduSearch(qRaw) : qRaw.toLowerCase();
      const c = cEl ? cEl.value : '';
      const a = aEl ? aEl.value : '';

      nsFilteredBooks = nonSilsilaBooks.filter(function (b) {
        const bCat = b.century || 'متفرق / عمومی';
        const bAuth = b.author || 'متفرق / عمومی';
        if (c && bCat !== c) return false;
        if (a && bAuth !== a) return false;
        if (q) {
          const hay = [b.title, bAuth, bCat, b.bookId].join(' ');
          const normHay = (typeof normUrduSearch === 'function') ? normUrduSearch(hay) : hay.toLowerCase();
          if (normHay.indexOf(q) === -1) return false;
        }
        return true;
      });
      nsCurrentPage = 1;
      renderNonSilsilaPage();
    }

    function renderNonSilsilaPage() {
      const cntEl = document.getElementById('nsResultCount');
      const grid = document.getElementById('nsBooksGrid');
      const pBar = document.getElementById('nsPaginationBar');
      if (!grid) return;
      if (cntEl) cntEl.textContent = 'نتائج: ' + nsFilteredBooks.length + ' کتابیں';
      if (!nsFilteredBooks.length) {
        grid.innerHTML = '<div class="card" style="grid-column:1/-1;text-align:center;">کوئی کتاب نہیں ملی۔</div>';
        if (pBar) pBar.innerHTML = '';
        return;
      }
      const start = (nsCurrentPage - 1) * PAGE_SIZE;
      const items = nsFilteredBooks.slice(start, start + PAGE_SIZE);
      grid.innerHTML = items.map(bookCardHtml).join('');
      const totalPages = Math.ceil(nsFilteredBooks.length / PAGE_SIZE);
      if (pBar) {
        pBar.innerHTML = totalPages > 1
          ? '<button class="btn btn-outline btn-sm" ' + (nsCurrentPage === 1 ? 'disabled' : '') + ' onclick="goNsPage(' + (nsCurrentPage - 1) + ')">' + iconSvg('chevron-right', 'ico-sm') + '<span>پچھلا</span></button>' +
            '<span style="padding:6px 10px;">صفحہ <span class="num">' + nsCurrentPage + ' / ' + totalPages + '</span></span>' +
            '<button class="btn btn-outline btn-sm" ' + (nsCurrentPage === totalPages ? 'disabled' : '') + ' onclick="goNsPage(' + (nsCurrentPage + 1) + ')"><span>اگلا</span>' + iconSvg('chevron-left', 'ico-sm') + '</button>'
          : '';
      }
    }

    function goNsPage(p) {
      nsCurrentPage = p;
      renderNonSilsilaPage();
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }

    function resetNonSilsilaFilters() {
      const qEl = document.getElementById('nsSearchInput');
      const cEl = document.getElementById('nsCategorySelect');
      if (qEl) qEl.value = '';
      if (cEl) cEl.value = '';
      populateNsAuthors('');
      applyNonSilsilaFilters();
    }

    function resetFilters() { document.getElementById('searchInput').value = ''; document.getElementById('centurySelect').value = ''; populateAuthors(''); onlyFavs = false; document.getElementById('favFilterBtn').classList.remove('btn-gold'); applyFilters(); }
    function toggleFav(id) { favs.has(id) ? favs.delete(id) : favs.add(id); sSet('khk_favs', JSON.stringify(Array.from(favs))); applyFilters(); if (typeof renderNonSilsilaPage === 'function') renderNonSilsilaPage(); renderQalmiSection(); renderAccount(); }

    function renderRecent() {
      const sec = document.getElementById('recentSection');
      const all = publicBooks.concat(qalmiBooks, nonSilsilaBooks);
      const list = recentIds.map(function (id) { return all.find(function (b) { return b.bookId === id; }); }).filter(Boolean).slice(0, 3);
      sec.classList.toggle('hidden', list.length === 0);
      document.getElementById('recentBooksGrid').innerHTML = list.map(bookCardHtml).join('');
    }

    // Qalmi Section (Phase 5 Archival Permission Interface)
    function renderQalmiSection() {
      const allowed = !!(currentUser && (currentUser.qalmiAllowed || currentUser.role === 'ایڈمن'));
      const lockedView = document.getElementById('qalmiLockedView');
      const unlockedView = document.getElementById('qalmiUnlockedView');
      const headerBadge = document.getElementById('qalmiHeaderBadge');

      lockedView.classList.toggle('hidden', allowed);
      unlockedView.classList.toggle('hidden', !allowed);

      if (headerBadge) {
        headerBadge.innerHTML = allowed
          ? '<span class="badge badge-ok">' + iconSvg('unlock', 'ico-sm') + '<span>مجاز رسائی فعال (<span class="num">' + qalmiBooks.length + '</span> نسخے)</span></span>'
          : '<span class="badge">' + iconSvg('lock', 'ico-sm ico-gold') + '<span>محدود ذخیرہ (<span class="num">' + qalmiTotalCount + '</span> نسخے)</span></span>';
      }

      if (!allowed) {
        const pendingEl = document.getElementById('qalmiPendingNotice');
        const formBox = document.getElementById('qalmiReqFormBox');
        if (qalmiRequestStatus === 'زیرِ غور') {
          if (pendingEl) {
            pendingEl.textContent = 'آپ کی قلمی مخطوطات تک رسائی کی درخواست منتظم کے پاس زیرِ انتظار ہے۔ منظوری کے بعد یہ شعبہ خودکار کھل جائے گا۔';
            pendingEl.classList.add('show');
          }
          if (formBox) formBox.classList.add('hidden');
        } else {
          if (pendingEl) pendingEl.classList.remove('show');
          if (formBox) formBox.classList.remove('hidden');
        }
        return;
      }

      const q = (document.getElementById('qalmiSearchInput') ? document.getElementById('qalmiSearchInput').value : '').trim().toLowerCase();
      const filteredQ = qalmiBooks.filter(function (b) {
        return !q || (b.title + ' ' + b.author + ' ' + (b.path || '')).toLowerCase().indexOf(q) !== -1;
      });
      const countLbl = document.getElementById('qalmiCountLabel');
      if (countLbl) countLbl.textContent = 'دستیاب مخطوطات: ' + filteredQ.length;

      document.getElementById('qalmiGrid').innerHTML = filteredQ.length
        ? filteredQ.map(manuscriptCardHtml).join('')
        : '<div class="card" style="grid-column:1/-1;text-align:center;">کوئی قلمی مخطوطہ نہیں ملا۔</div>';
    }

    function requestQalmiAccess() {
      const reason = document.getElementById('qalmiReqReason').value;
      if (!IS_GAS) {
        qalmiRequestStatus = 'زیرِ غور';
        renderQalmiSection();
        toast('ڈیمو: قلمی اجازت کی درخواست منتظم کو بھیج دی گئی۔');
        return;
      }
      google.script.run
        .withSuccessHandler(function (res) {
          toast(res.message || res.error);
          if (res && res.ok) {
            qalmiRequestStatus = 'زیرِ غور';
            renderQalmiSection();
          }
        })
        .withFailureHandler(function (e) { toast((e && e.message) || 'درخواست ارسال نہ ہو سکی۔'); })
        .submitQalmiPermissionRequest(sessionToken, reason);
    }

    // Book Request
    function sendBookRequest() {
      const payload = {
        title: document.getElementById('reqBookTitle').value,
        author: document.getElementById('reqBookAuthor').value,
        notes: document.getElementById('reqBookNotes').value
      };
      if (!payload.title.trim()) return toast('کتاب کا نام درج کریں۔');
      if (!IS_GAS) { toast('ڈیمو: فرمائش محفوظ ہو گئی۔'); return; }
      google.script.run
        .withSuccessHandler(function (res) {
          toast(res.ok ? res.message : res.error);
          if (res.ok) {
            document.getElementById('reqBookTitle').value = '';
            document.getElementById('reqBookAuthor').value = '';
            document.getElementById('reqBookNotes').value = '';
          }
        })
        .withFailureHandler(function (e) { toast((e && e.message) || 'فرمائش محفوظ نہ ہو سکی۔'); })
        .submitBookRequest(sessionToken, payload);
    }

    // Full Screen Reader
    function openBookReader(bookId) {
      const book = publicBooks.concat(qalmiBooks, nonSilsilaBooks).find(function (b) { return b.bookId === bookId; });
      if (!book) return;

      recentIds = [bookId].concat(recentIds.filter(function (x) { return x !== bookId; })).slice(0, 6);
      sSet('khk_recent', JSON.stringify(recentIds));
      renderRecent();

      document.getElementById('readerBookTitle').textContent = book.title;
      const rba = document.getElementById('readerBookAuthor');
      if (rba) rba.textContent = (book.author || '') + (book.century ? (' | ' + book.century) : '');
      document.getElementById('readerWatermark').textContent = (currentUser ? currentUser.phone + ' | ' : '') + 'کتبِ سلسلہ حضوریہ کمالیہ';
      setReaderMode('day');
      const iframe = document.getElementById('readerIframe');
      if (book.previewUrl) {
        iframe.src = book.previewUrl;
      } else {
        iframe.srcdoc = '<html dir="rtl"><body style="font-family:serif;background:#F5F0E5;color:#342E26;text-align:center;padding:60px 20px;"><h2>' + esc(book.title) + '</h2><p>ڈیمو پری ویو: Apps Script پر Deploy ہونے کے بعد یہاں گوگل ڈرائیو سے اصل PDF کھلے گی۔</p></body></html>';
      }
      document.getElementById('readerOverlay').classList.add('open');

      if (IS_GAS) {
        google.script.run
          .withFailureHandler(function () {})
          .recordBookRead(sessionToken, bookId);
      }
    }

    function closeReader() {
      document.getElementById('readerOverlay').classList.remove('open');
      const iframe = document.getElementById('readerIframe');
      iframe.src = 'about:blank';
      iframe.removeAttribute('srcdoc');
    }

    function setReaderMode(mode) {
      const iframe = document.getElementById('readerIframe');
      if (iframe) {
        if (mode === 'night') iframe.style.filter = 'invert(0.88) hue-rotate(180deg)';
        else if (mode === 'sepia') iframe.style.filter = 'sepia(0.32) contrast(0.96)';
        else iframe.style.filter = 'none';
      }
      readerInvert = (mode === 'night');
      const mDay = document.getElementById('rmDay');
      const mSep = document.getElementById('rmSepia');
      const mNgt = document.getElementById('rmNight');
      if (mDay) mDay.classList.toggle('active', mode === 'day');
      if (mSep) mSep.classList.toggle('active', mode === 'sepia');
      if (mNgt) mNgt.classList.toggle('active', mode === 'night');
    }

    function toggleReaderInvert() {
      setReaderMode(readerInvert ? 'day' : 'night');
    }

    function toggleReaderFullscreen() {
      const overlay = document.getElementById('readerOverlay');
      if (!overlay) return;
      if (!document.fullscreenElement) {
        if (overlay.requestFullscreen) overlay.requestFullscreen().catch(function () {});
      } else {
        if (document.exitFullscreen) document.exitFullscreen().catch(function () {});
      }
    }

    function renderAccount() {
      if (!currentUser) return;
      const n = document.getElementById('accName');
      const r = document.getElementById('accRole');
      const ph = document.getElementById('accPhone');
      const q = document.getElementById('accQalmi');
      const fc = document.getElementById('accFavCount');
      const rc = document.getElementById('accRecentCount');
      if (n) n.textContent = currentUser.name;
      if (r) r.textContent = currentUser.role;
      if (ph) ph.textContent = currentUser.phone;
      if (q) q.textContent = (currentUser.qalmiAllowed || currentUser.role === 'ایڈمن') ? 'مجاز رسائی فعال' : 'محدود (اجازت درکار)';
      if (fc) fc.textContent = favs.size;
      if (rc) rc.textContent = recentIds.length;
    }

    // Admin Panel
    function loadAdminDashboard() {
      if (!IS_GAS) { renderAdminAll(); return; }
      google.script.run
        .withSuccessHandler(function (res) { adminData = res; renderAdminAll(); })
        .withFailureHandler(function (e) { toast((e && e.message) || 'انتظامی معلومات حاصل نہیں کی جا سکیں۔'); })
        .adminGetDashboard(sessionToken);
    }

    function switchAdminSub(sub) {
      ['books', 'users', 'requests', 'settings', 'heritage'].forEach(function (s) {
        const el = document.getElementById('adm-' + s);
        if (el) el.classList.toggle('hidden', s !== sub);
      });
      if (sub === 'heritage' && typeof loadAdminHeritageData === 'function') {
        loadAdminHeritageData();
      }
    }

    function renderAdminAll() {
      if (!adminData) return;
      document.getElementById('recycleCount').textContent = adminData.deletedBooks.length;
      const active = adminData.activeBooks || [];
      const qalmiCnt = active.filter(function (b) { return b.type === 'قلمی'; }).length;
      const centCnt = new Set(active.map(function (b) { return b.century; }).filter(function (c) { return /صدی\s*ہجری/.test(String(c || "")); })).size;
      const authCnt = new Set(active.map(function (b) { return b.author; })).size;
      const pendUsers = (adminData.users || []).filter(function (u) { return u.status === 'زیرِ غور'; }).length;
      const pendQalmi = (adminData.qalmiReqs || []).filter(function (r) { return r.status === 'زیرِ غور'; }).length;
      const setTxt = function (id, val) { const el = document.getElementById(id); if (el) el.textContent = val; };
      setTxt('akBooks', active.length);
      setTxt('akAuthors', authCnt);
      setTxt('akNonSilsila', nonSilsilaBooks.length);
      setTxt('akQalmi', qalmiCnt);
      setTxt('akUsers', (adminData.users || []).length);
      setTxt('akPending', pendUsers + pendQalmi);
      renderAdminBooks();
      renderAdminUsers();
      renderAdminRequests();
      document.getElementById('setNoticeText').value = adminData.settings.notice_text || '';
      document.getElementById('setAdminWa').value = adminData.settings.admin_whatsapp || '';
      document.getElementById('admAuditBody').innerHTML = adminData.auditLogs.map(function (l) {
        return '<tr><td class="num">' + esc(l.time) + '</td><td class="num">' + esc(l.phone) + '</td><td>' + esc(l.action) + '</td><td>' + esc(l.detail) + '</td></tr>';
      }).join('');
    }

    function toggleRecycleView() { showRecycle = !showRecycle; renderAdminBooks(); }

    function renderAdminBooks() {
      if (!adminData) return;
      const q = (document.getElementById('admBookSearch').value || '').trim().toLowerCase();
      const src = showRecycle ? adminData.deletedBooks : adminData.activeBooks;
      const list = src.filter(function (b) { return !q || (b.title + ' ' + b.author + ' ' + b.century).toLowerCase().indexOf(q) !== -1; }).slice(0, 80);

      document.getElementById('admBooksBody').innerHTML = list.map(function (b) {
        return '<tr>' +
          '<td>' + esc(b.title) + '</td>' +
          '<td>' + esc(b.century) + '</td>' +
          '<td>' + esc(b.author) + '</td>' +
          '<td><span class="badge">' + esc(b.type) + '</span></td>' +
          '<td style="white-space:nowrap;">' +
            (showRecycle
              ? '<button class="btn btn-primary btn-sm" onclick="adminBookAction(\'' + escAttr(b.bookId) + '\',\'restore\')">' + iconSvg('restore', 'ico-sm') + '<span>بحال</span></button> ' +
                '<button class="btn btn-danger btn-sm" onclick="adminBookAction(\'' + escAttr(b.bookId) + '\',\'trash_drive\')">' + iconSvg('trash', 'ico-sm') + '<span>Drive Trash</span></button>'
              : '<button class="btn btn-outline btn-sm" onclick="openEditBookModal(\'' + escAttr(b.bookId) + '\')">' + iconSvg('pencil', 'ico-sm') + '<span>ترمیم</span></button> ' +
                '<button class="btn btn-danger btn-sm" onclick="adminBookAction(\'' + escAttr(b.bookId) + '\',\'soft_delete\')">' + iconSvg('trash', 'ico-sm') + '<span>حذف</span></button>') +
          '</td>' +
        '</tr>';
      }).join('') || '<tr><td colspan="5" style="text-align:center;">کوئی ریکارڈ نہیں۔</td></tr>';
    }

    function renderAdminUsers() {
      const stFilter = document.getElementById('admUserFilter') ? document.getElementById('admUserFilter').value : '';
      const usersList = (adminData.users || []).filter(function (u) { return !stFilter || u.status === stFilter; });
      document.getElementById('admUsersBody').innerHTML = usersList.map(function (u) {
        const qalmiBadge = u.qalmiAllowed
          ? '<span class="badge badge-ok">' + iconSvg('check', 'ico-sm') + '<span>ہاں</span></span>'
          : '<span class="badge badge-err">' + iconSvg('x', 'ico-sm') + '<span>نہیں</span></span>';
        return '<tr>' +
          '<td>' + esc(u.name) + '</td>' +
          '<td class="num">' + esc(u.phone) + '</td>' +
          '<td>' + esc(u.role) + '</td>' +
          '<td><span class="badge">' + esc(u.status) + '</span></td>' +
          '<td>' + qalmiBadge + '</td>' +
          '<td style="white-space:nowrap;">' +
            '<button class="btn btn-outline btn-sm" onclick="adminToggleUser(\'' + escAttr(u.userId) + '\',\'' + (u.status === 'فعال' ? 'معطل' : 'فعال') + '\',null)">' + (u.status === 'فعال' ? 'معطل' : 'فعال کریں') + '</button> ' +
            '<button class="btn btn-outline btn-sm" onclick="adminToggleUser(\'' + escAttr(u.userId) + '\',null,' + (!u.qalmiAllowed) + ')">' + (u.qalmiAllowed ? 'قلمی بند' : 'قلمی اجازت') + '</button> ' +
            '<button class="btn btn-outline btn-sm" onclick="adminResetPasswordPrompt(\'' + escAttr(u.userId) + '\',\'' + escAttr(u.name) + '\')">' + iconSvg('key', 'ico-sm') + '<span>پاس ورڈ</span></button>' +
          '</td>' +
        '</tr>';
      }).join('');
    }

    function renderAdminRequests() {
      document.getElementById('admQalmiReqBody').innerHTML = adminData.qalmiReqs.map(function (r) {
        return '<tr>' +
          '<td>' + esc(r.name) + '</td><td class="num">' + esc(r.phone) + '</td><td>' + esc(r.reason) + '</td><td>' + esc(r.status) + '</td>' +
          '<td style="white-space:nowrap;"><button class="btn btn-primary btn-sm" onclick="adminHandleReq(\'qalmi\',\'' + escAttr(r.reqId) + '\',\'منظور\',\'' + escAttr(r.phone) + '\')">' + iconSvg('check', 'ico-sm') + '<span>منظور</span></button> ' +
          '<button class="btn btn-danger btn-sm" onclick="adminHandleReq(\'qalmi\',\'' + escAttr(r.reqId) + '\',\'مسترد\',\'\')">' + iconSvg('x', 'ico-sm') + '<span>مسترد</span></button></td>' +
        '</tr>';
      }).join('') || '<tr><td colspan="5" style="text-align:center;">کوئی درخواست نہیں۔</td></tr>';

      document.getElementById('admBookReqBody').innerHTML = adminData.bookReqs.map(function (r) {
        return '<tr>' +
          '<td>' + esc(r.title) + '</td><td>' + esc(r.author) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.status) + '</td>' +
          '<td><button class="btn btn-primary btn-sm" onclick="adminHandleReq(\'book\',\'' + escAttr(r.reqId) + '\',\'شامل کر دی گئی\',\'\')">' + iconSvg('check', 'ico-sm') + '<span>مکمل</span></button></td>' +
        '</tr>';
      }).join('') || '<tr><td colspan="5" style="text-align:center;">کوئی فرمائش نہیں۔</td></tr>';
    }

    function openEditBookModal(bookId) {
      const b = adminData.activeBooks.find(function (x) { return x.bookId === bookId; });
      if (!b) return;
      document.getElementById('editBookId').value = b.bookId;
      document.getElementById('editTitle').value = b.title;
      document.getElementById('editCentury').value = b.century;
      document.getElementById('editAuthor').value = b.author;
      document.getElementById('editType').value = b.type;
      document.getElementById('editBookModal').classList.add('open');
    }

    function submitEditBook() {
      const payload = {
        bookId: document.getElementById('editBookId').value,
        title: document.getElementById('editTitle').value,
        century: document.getElementById('editCentury').value,
        author: document.getElementById('editAuthor').value,
        type: document.getElementById('editType').value
      };
      closeModal('editBookModal');
      if (!IS_GAS) { toast('ڈیمو: کتاب اپڈیٹ ہو گئی۔'); return; }
      toast('تازہ کاری کی جا رہی ہے...');
      google.script.run
        .withSuccessHandler(function (res) { toast(res.message || res.error); loadAdminDashboard(); })
        .withFailureHandler(function (e) { toast((e && e.message) || 'تازہ کاری میں خرابی'); })
        .adminUpdateBook(sessionToken, payload);
    }

    function adminBookAction(bookId, mode) {
      if (mode === 'trash_drive' && !confirm('کیا واقعی اس کتاب کو گوگل ڈرائیو کے Trash میں منتقل کرنا ہے؟')) return;
      if (!IS_GAS) { toast('ڈیمو: عمل مکمل ہوا۔'); return; }
      google.script.run
        .withSuccessHandler(function (res) { toast(res.message || res.error); loadAdminDashboard(); })
        .withFailureHandler(function (e) { toast((e && e.message) || 'عمل مکمل نہ ہو سکا'); })
        .adminSetBookStatus(sessionToken, bookId, mode);
    }

    function openAddBookModal() { document.getElementById('addBookModal').classList.add('open'); }
    function submitAddBook() {
      const title = document.getElementById('addTitle').value.trim();
      const century = document.getElementById('addCentury').value.trim();
      const author = document.getElementById('addAuthor').value.trim();
      const type = document.getElementById('addType').value;
      const driveLink = document.getElementById('addDriveLink').value.trim();
      const fileInput = document.getElementById('addFile');

      if (!title) return toast('کتاب کا نام درج کریں۔');
      if (!IS_GAS) { closeModal('addBookModal'); toast('ڈیمو: نئی کتاب شامل ہو گئی۔'); return; }

      if (fileInput.files && fileInput.files[0]) {
        const f = fileInput.files[0];
        if (f.size > 25 * 1024 * 1024) return toast('25 MB سے بڑی فائل کے لیے گوگل ڈرائیو ربط استعمال کریں۔');
        const reader = new FileReader();
        reader.onload = function () {
          const base64Data = reader.result.split(',')[1];
          closeModal('addBookModal');
          toast('فائل منتقل کی جا رہی ہے...');
          google.script.run
            .withSuccessHandler(function (res) { toast(res.message || res.error); loadAdminDashboard(); })
            .withFailureHandler(function (e) { toast((e && e.message) || 'فائل منتقلی میں خرابی'); })
            .adminAddBook(sessionToken, { title: title, century: century, author: author, type: type, base64Data: base64Data });
        };
        reader.readAsDataURL(f);
      } else {
        closeModal('addBookModal');
        toast('کتاب شامل ہو رہی ہے...');
        google.script.run
          .withSuccessHandler(function (res) { toast(res.message || res.error); loadAdminDashboard(); })
          .withFailureHandler(function (e) { toast((e && e.message) || 'کتاب شامل نہ ہو سکی'); })
          .adminAddBook(sessionToken, { title: title, century: century, author: author, type: type, driveLink: driveLink });
      }
    }

    function openAddUserModal() { document.getElementById('addUserModal').classList.add('open'); }
    function submitAddUser() {
      const name = document.getElementById('newUserName').value.trim();
      const phone = normalizeClientPhone(document.getElementById('newUserPhone').value);
      const password = document.getElementById('newUserPass').value;
      if (!name || !isValidClientPhone(phone)) return toast('درست نام اور 10 ہندسوں کا بھارتی موبائل نمبر درج کریں۔');
      const passErr = validateClientPassword(password);
      if (passErr) return toast(passErr);

      const payload = {
        mode: 'add',
        name: name,
        phone: phone,
        password: password,
        city: document.getElementById('newUserCity').value.trim(),
        role: document.getElementById('newUserRole').value,
        qalmiAllowed: document.getElementById('newUserQalmi').checked
      };
      closeModal('addUserModal');
      if (!IS_GAS) { toast('ڈیمو: نیا صارف شامل ہو گیا۔'); return; }
      google.script.run
        .withSuccessHandler(function (res) { toast(res.message || res.error); loadAdminDashboard(); })
        .withFailureHandler(function (e) { toast((e && e.message) || 'صارف شامل نہ ہو سکا'); })
        .adminSaveUser(sessionToken, payload);
    }

    function adminToggleUser(userId, status, qalmiAllowed) {
      if (!IS_GAS) { toast('ڈیمو: صارف اپڈیٹ ہو گیا۔'); return; }
      const payload = { mode: 'update', userId: userId };
      if (status) payload.status = status;
      if (qalmiAllowed !== null) payload.qalmiAllowed = qalmiAllowed;
      google.script.run
        .withSuccessHandler(function (res) { toast(res.message || res.error); loadAdminDashboard(); })
        .withFailureHandler(function (e) { toast((e && e.message) || 'صارف کی تازہ کاری نہ ہو سکی'); })
        .adminSaveUser(sessionToken, payload);
    }

    function adminResetPasswordPrompt(userId, name) {
      const nextPass = prompt('صارف "' + name + '" کے لیے نیا پاس ورڈ درج کریں (کم از کم 8 حروف اور اعداد):');
      if (!nextPass) return;
      const err = validateClientPassword(nextPass);
      if (err) return toast(err);
      if (!IS_GAS) { toast('ڈیمو: پاس ورڈ کی تجدید ہو گیا۔'); return; }
      google.script.run
        .withSuccessHandler(function (res) { toast(res.message || res.error); loadAdminDashboard(); })
        .withFailureHandler(function (e) { toast((e && e.message) || 'پاس ورڈ کی تجدید نہ ہو سکا'); })
        .adminSaveUser(sessionToken, { mode: 'update', userId: userId, newPassword: nextPass });
    }

    function adminHandleReq(key, reqId, status, phone) {
      if (!IS_GAS) { toast('ڈیمو: درخواست اپڈیٹ ہو گئی۔'); return; }
      google.script.run
        .withSuccessHandler(function (res) { toast(res.message || res.error); loadAdminDashboard(); })
        .withFailureHandler(function (e) { toast((e && e.message) || 'درخواست کی تازہ کاری نہ ہو سکی'); })
        .adminUpdateRequestStatus(sessionToken, key, reqId, status, phone);
    }

    function saveAdminSettings() {
      const notice = document.getElementById('setNoticeText').value;
      const wa = document.getElementById('setAdminWa').value;
      const nt = document.getElementById('noticeBarText');
      if (nt) nt.textContent = notice;
      if (!IS_GAS) { toast('ڈیمو: ترتیبات محفوظ ہو گئیں۔'); return; }
      google.script.run
        .withSuccessHandler(function (res) { toast(res.message || res.error); })
        .withFailureHandler(function (e) { toast((e && e.message) || 'ترتیبات محفوظ نہ ہو سکیں'); })
        .adminSaveSettings(sessionToken, notice, wa);
    }

    function exportAdminBackup() {
      if (!IS_GAS) { toast('ڈیمو: JSON بیک اپ تیار ہو گیا۔'); return; }
      toast('محفوظ نقل تیار کی جا رہی ہے...');
      google.script.run
        .withSuccessHandler(function (res) {
          if (!res || !res.ok) return toast((res && res.error) || 'محفوظ نقل ناکام');
          const blob = new Blob([JSON.stringify(res.backup, null, 2)], { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'kutub_huzuriya_backup_' + new Date().toISOString().slice(0, 10) + '.json';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          toast('محفوظ نقل کامیابی سے حاصل ہو گئی۔');
        })
        .withFailureHandler(function (e) { toast((e && e.message) || 'محفوظ نقل کی تیاری میں خرابی'); })
        .adminExportBackup(sessionToken);
    }

    function triggerDriveSync() {
      if (!IS_GAS) { toast('ڈیمو: Drive Sync مکمل۔'); return; }
      toast('گوگل ڈرائیو سے کتب سنک ہو رہی ہیں...');
      google.script.run
        .withSuccessHandler(function (res) {
          toast(res && res.ok ? ('ہم آہنگی مکمل: ' + res.count + ' کتب') : ((res && res.error) || 'ہم آہنگی ناکام'));
          loadAdminDashboard();
        })
        .withFailureHandler(function (e) { toast((e && e.message) || 'گوگل ڈرائیو ہم آہنگی میں خرابی'); })
        .syncLibraryFromDrive(sessionToken);
    }

    // Utilities
    function toggleTheme() {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      sSet('khk_theme', next);
    }
    function applyTheme(t) {
      document.documentElement.setAttribute('data-theme', t);
      const isDark = t === 'dark';
      const iconHtml = iconSvg(isDark ? 'sun' : 'moon', 'ico-sm');
      const labelTxt = isDark ? 'روشن' : 'شبینہ';
      const ti = document.getElementById('themeIcon');
      const tl = document.getElementById('themeLabel');
      const ati = document.getElementById('authThemeIcon');
      const atl = document.getElementById('authThemeLabel');
      if (ti) ti.innerHTML = iconHtml;
      if (tl) tl.textContent = labelTxt;
      if (ati) ati.innerHTML = iconHtml;
      if (atl) atl.textContent = labelTxt;
    }
    function togglePass(id, btnId) {
      const el = document.getElementById(id);
      const isHidden = el.type === 'password';
      el.type = isHidden ? 'text' : 'password';
      const btn = btnId ? document.getElementById(btnId) : null;
      if (btn) btn.innerHTML = iconSvg(isHidden ? 'eye-off' : 'eye');
    }
    function closeModal(id) { document.getElementById(id).classList.remove('open'); }
    function toast(msg) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.style.display = 'block';
      clearTimeout(window._tTimer);
      window._tTimer = setTimeout(function () { t.style.display = 'none'; }, 3400);
    }
    function esc(s) { return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
    function escAttr(s) { return esc(s).replace(/'/g, '&#39;'); }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }

    // =========================================================
    // HERITAGE MODULES FRONTEND & ADMIN (Stage 3)
    // =========================================================
    let heritagePublicData = { introSections: [], shaykhs: [], shajraRelations: [], references: [], loaded: false };
    let heritageAdminData = { introSections: [], shaykhs: [], shajraRelations: [], references: [] };
    let shajraZoom = 1;
    let shajraHorizontalOverride = null;

    function openAdminHeritage(sub) {
      switchTab('admin');
      switchAdminSub('heritage');
      switchHeritageAdminTab(sub || 'intro');
    }

    function ensureHeritageLoaded(force) {
      if (heritagePublicData.loaded && !force) {
        renderAllHeritageViews();
        return;
      }
      if (!IS_GAS || !sessionToken) {
        renderAllHeritageViews();
        return;
      }
      google.script.run
        .withSuccessHandler(function (res) {
          if (res && res.ok) {
            heritagePublicData = {
              introSections: res.introSections || [],
              shaykhs: res.shaykhs || [],
              shajraRelations: res.shajraRelations || [],
              references: res.references || [],
              loaded: true
            };
          }
          renderAllHeritageViews();
        })
        .withFailureHandler(function () {
          renderAllHeritageViews();
        })
        .getHeritagePublicData(sessionToken);
    }

    function renderAllHeritageViews() {
      const isAdmin = currentUser && currentUser.role === 'ایڈمن';
      ['introAdminEditBtn', 'shajraAdminEditBtn', 'mashayikhAdminEditBtn'].forEach(function (id) {
        const b = document.getElementById(id);
        if (b) b.classList.toggle('hidden', !isAdmin);
      });
      renderHomeHeritageExcerpt();
      renderIntroView();
      renderMashayikhDirectory();
      renderShajraView(!(document.getElementById('tab-shajra') && document.getElementById('tab-shajra').classList.contains('hidden')));
    }

    function renderHomeHeritageExcerpt() {
      const el = document.getElementById('homeIntroExcerpt');
      if (!el) return;
      const first = (heritagePublicData.introSections || [])[0];
      if (first && first.bodyUrdu) {
        const snippet = first.bodyUrdu.length > 220 ? first.bodyUrdu.slice(0, 220) + '...' : first.bodyUrdu;
        el.textContent = snippet;
      } else {
        el.textContent = 'سلسلہ حضوریہ کمالیہ کا مستند تعارف، شجرۂ طریقت اور اکابر مشائخ کے احوال کا مطالعہ کیجیے۔';
      }
    }

    function buildRefsMap_(list) {
      const m = {};
      (list || []).forEach(function (r) { m[r.refId] = r; });
      return m;
    }

    function renderIntroView() {
      const toc = document.getElementById('introTocList');
      const wrap = document.getElementById('introChaptersWrap');
      if (!toc || !wrap) return;
      const secs = heritagePublicData.introSections || [];
      const refsMap = buildRefsMap_(heritagePublicData.references);
      if (!secs.length) {
        toc.innerHTML = '<div style="color:var(--text-muted);font-size:15px;">ابھی کوئی باب شائع نہیں ہوا۔</div>';
        wrap.innerHTML = '<div class="card"><p style="color:var(--text-muted);">تعارفِ سلسلۂ حضوریہ کمالیہ کے مستند ابواب انتظامی پینل سے شائع ہونے کے بعد یہاں ظاہر ہوں گے۔</p></div>';
        return;
      }
      toc.innerHTML = secs.map(function (s, idx) {
        return '<a class="intro-toc-link" href="#intro-sec-' + escAttr(s.sectionId) + '">' + (idx + 1) + '۔ ' + esc(s.heading) + '</a>';
      }).join('');

      wrap.innerHTML = secs.map(function (s) {
        const refsHtml = (s.refIds || []).map(function (rid) {
          const r = refsMap[rid];
          if (!r) return '';
          return '<li>' + esc(r.title) + (r.author ? ' — ' + esc(r.author) : '') + (r.volumePage ? ' (' + esc(r.volumePage) + ')' : '') + '</li>';
        }).filter(Boolean).join('');
        return '<article class="intro-chapter-card" id="intro-sec-' + escAttr(s.sectionId) + '">' +
          '<div class="intro-chapter-head"><h3>' + esc(s.heading) + '</h3>' +
          (s.historicalDate ? '<span class="badge">' + esc(s.historicalDate) + '</span>' : '') + '</div>' +
          '<div class="manuscript-divider" aria-hidden="true"><svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></svg></div>' +
          '<div class="intro-body">' + esc(s.bodyUrdu || '') + '</div>' +
          (s.quoteText ? '<blockquote class="intro-quote">' + esc(s.quoteText) + '</blockquote>' : '') +
          (refsHtml ? '<div class="elder-profile-sec"><h4>مستند حوالہ جات</h4><ul>' + refsHtml + '</ul></div>' : '') +
          '</article>';
      }).join('');
    }

    function renderMashayikhDirectory() {
      const grid = document.getElementById('mashayikhCardsGrid');
      const badge = document.getElementById('mashayikhCountBadge');
      if (!grid) return;
      const q = ((document.getElementById('mashayikhSearchInput') || {}).value || '').trim().toLowerCase();
      const list = (heritagePublicData.shaykhs || []).filter(function (s) {
        if (!q) return true;
        return [s.fullName, s.laqab, s.shortBio, s.birthPlace, s.deathPlace, s.works].join(' ').toLowerCase().indexOf(q) !== -1;
      });
      if (badge) badge.textContent = list.length + ' مشائخ';
      if (!list.length) {
        grid.innerHTML = '<div class="card"><p style="color:var(--text-muted);">کوئی شائع شدہ تذکرۂ شیخ دستیاب نہیں۔</p></div>';
        return;
      }
      grid.innerHTML = list.map(function (s) {
        const period = [s.birthDate ? 'ولادت: ' + s.birthDate : '', s.deathDate ? 'وفات: ' + s.deathDate : ''].filter(Boolean).join(' | ');
        return '<div class="elder-card">' +
          '<div class="elder-card-top">' +
            '<div class="heritage-medallion" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></svg></div>' +
            '<div><h3>' + esc(s.fullName) + '</h3>' +
            (s.laqab ? '<div class="elder-laqab">' + esc(s.laqab) + '</div>' : '') + '</div>' +
          '</div>' +
          (period ? '<div class="elder-period">' + esc(period) + '</div>' : '') +
          (s.shortBio ? '<p style="font-size:16px;margin:4px 0;">' + esc(s.shortBio) + '</p>' : '') +
          '<div style="margin-top:auto;padding-top:8px;"><button type="button" class="btn btn-outline btn-sm" onclick="openShaykhProfile(\'' + escAttr(s.shaykhId) + '\')">مکمل تذکرہ پڑھیں</button></div>' +
        '</div>';
      }).join('');
    }

    function openShaykhProfile(shaykhId) {
      switchTab('mashayikh');
      const dir = document.getElementById('mashayikhDirectoryView');
      const prof = document.getElementById('shaykhProfileView');
      const body = document.getElementById('shaykhProfileContent');
      if (dir) dir.classList.add('hidden');
      if (prof) prof.classList.remove('hidden');
      if (body) body.innerHTML = '<p style="color:var(--text-muted);">سوانحی تذکرہ حاصل کیا جا رہا ہے...</p>';

      const renderLocal = function (detail) {
        const s = detail.shaykh;
        const fields = [
          ['تاریخی پس منظر', s.background],
          ['تعلیم و تربیت', s.education],
          ['اساتذہ و مشائخ', s.teachers],
          ['بیعت و اجازت', s.bayatIjazat],
          ['سیرت و اخلاق', s.character],
          ['علمی و روحانی خدمات', s.services],
          ['تعلیمات و ملفوظات', s.teachings],
          ['تصانیف و تالیفات', s.works],
          ['خلفاء و متعلقین', s.khulafa],
          ['سلسلے میں مقام و نسبت', s.statusInOrder]
        ].filter(function (f) { return typeof isMeaningfulBioValue_ === 'function' ? isMeaningfulBioValue_(f[1]) : (f[1] && String(f[1]).trim()); });

        const metaPills = [
          s.birthDate ? 'تاریخِ ولادت: ' + s.birthDate : '',
          s.birthPlace ? 'مقامِ ولادت: ' + s.birthPlace : '',
          s.deathDate ? 'تاریخِ وفات: ' + s.deathDate : '',
          s.deathPlace ? 'مقامِ وفات: ' + s.deathPlace : ''
        ].filter(Boolean).map(function (t) { return '<span class="badge">' + esc(t) + '</span>'; }).join('');

        const upHtml = ((detail.lineage && detail.lineage.upstream) || []).map(function (u) {
          return '<button type="button" class="btn btn-outline btn-sm" onclick="openShaykhProfile(\'' + escAttr(u.shaykh.shaykhId) + '\')">' +
            esc(u.shaykh.fullName) + ' (' + esc(u.relationType) + ')</button>';
        }).join(' ');
        const dnHtml = ((detail.lineage && detail.lineage.downstream) || []).map(function (d) {
          return '<button type="button" class="btn btn-outline btn-sm" onclick="openShaykhProfile(\'' + escAttr(d.shaykh.shaykhId) + '\')">' +
            esc(d.shaykh.fullName) + ' (' + esc(d.relationType) + ')</button>';
        }).join(' ');
        const booksHtml = (detail.linkedBooks || []).map(function (b) {
          return '<button type="button" class="btn btn-outline btn-sm" onclick="openBookReader(\'' + escAttr(b.bookId) + '\')">' + esc(b.title) + '</button>';
        }).join(' ');
        const refsHtml = (detail.references || []).map(function (r) {
          return '<li>' + esc(r.title) + (r.author ? ' — ' + esc(r.author) : '') + (r.volumePage ? ' (' + esc(r.volumePage) + ')' : '') + '</li>';
        }).join('');

        body.innerHTML = buildDynamicBiographyHtml_(s, {
          showHeader: true,
          upstream: (detail.lineage && detail.lineage.upstream) || [],
          downstream: (detail.lineage && detail.lineage.downstream) || [],
          linkedBooks: detail.linkedBooks || [],
          references: detail.references || [],
          onSelectShaykhFn: 'openShaykhProfile'
        });
      };

      const buildLocalDetail = function (found) {
        const sMap = {};
        (heritagePublicData.shaykhs || []).forEach(function (x) { sMap[x.shaykhId] = x; });
        const upstream = [];
        const downstream = [];
        (heritagePublicData.shajraRelations || []).forEach(function (r) {
          const fromId = r.fromShaykhId || r.parentShaykhId || '';
          const toId = r.toShaykhId || r.childShaykhId || '';
          if (toId === found.shaykhId && sMap[fromId]) {
            upstream.push({ shaykh: sMap[fromId], relationType: r.relationType, notes: r.notes || '' });
          }
          if (fromId === found.shaykhId && sMap[toId]) {
            downstream.push({ shaykh: sMap[toId], relationType: r.relationType, notes: r.notes || '' });
          }
        });
        const rMap = buildRefsMap_(heritagePublicData.references);
        const refs = (found.refIds || []).map(function (id) { return rMap[id]; }).filter(Boolean);
        const linkedIds = found.linkedBookIds || [];
        const linkedBooks = (allBooks || []).filter(function (b) {
          const bid = b.bookId || b.id || '';
          return linkedIds.indexOf(bid) !== -1;
        }).map(function (b) {
          return { bookId: b.bookId || b.id || '', title: b.title || '' };
        });
        return { shaykh: found, lineage: { upstream: upstream, downstream: downstream }, linkedBooks: linkedBooks, references: refs };
      };

      if (IS_GAS && sessionToken) {
        google.script.run
          .withSuccessHandler(function (res) {
            if (res && res.ok) renderLocal(res);
            else body.innerHTML = '<p style="color:var(--danger);">' + esc((res && res.message) || 'سوانحی تذکرہ حاصل نہیں کیا جا سکا۔') + '</p>';
          })
          .withFailureHandler(function () {
            const found = (heritagePublicData.shaykhs || []).find(function (x) { return x.shaykhId === shaykhId; });
            if (found) renderLocal(buildLocalDetail(found));
          })
          .getShaykhDetail(sessionToken, shaykhId);
      } else {
        const found = (heritagePublicData.shaykhs || []).find(function (x) { return x.shaykhId === shaykhId; });
        if (found) renderLocal(buildLocalDetail(found));
      }
    }

    function closeShaykhProfile() {
      const dir = document.getElementById('mashayikhDirectoryView');
      const prof = document.getElementById('shaykhProfileView');
      if (prof) prof.classList.add('hidden');
      if (dir) dir.classList.remove('hidden');
    }

    // ===== SHAJRA-E-TARIQAT 100% DYNAMIC LAYERED DAG GRAPH ENGINE =====
    let shajraPanX = 30;
    let shajraPanY = 24;
    let shajraTreeBounds = { width: 900, height: 600 };
    let shajraCollapsedNodes = new Set();
    let shajraCollapsedConverging = new Set();
    let shajraConvergingInitialized = false;
    let shajraHighlightedIds = new Set();
    let shajraSearchMatchIds = new Set();
    let shajraSelectedId = '';
    let shajraSavedView = null;
    let shajraPanZoomBound = false;
    let shajraLastGraph = null;

    function isShajraMobileMode_() {
      return document.documentElement.getAttribute('data-effective-view') === 'mobile' ||
        (window.innerWidth && window.innerWidth <= 768);
    }

    function isMeaningfulBioValue_(v) {
      if (v === null || v === undefined) return false;
      const s = String(v).trim();
      if (!s) return false;
      return !/^([-—–_]+|n\/a|na|none|null|نامعلوم|معلوم نہیں|درج نہیں|ابھی درج نہیں)$/i.test(s);
    }

    // ===== FREE & DYNAMIC BIOGRAPHY LAYOUT ENGINE =====
    function splitBioParagraphs_(text) {
      const clean = String(text || '').trim();
      if (!clean) return [];
      const explicit = clean.split(/\n+/).map(function (p) { return p.trim(); }).filter(Boolean);
      const out = [];
      explicit.forEach(function (para) {
        if (para.length > 420) {
          const sentences = para.split(/(?<=[۔\.\؟!])\s+/);
          let buf = '';
          sentences.forEach(function (sent) {
            if ((buf + ' ' + sent).trim().length > 340 && buf) {
              out.push(buf.trim());
              buf = sent;
            } else {
              buf = (buf ? buf + ' ' : '') + sent;
            }
          });
          if (buf.trim()) out.push(buf.trim());
        } else {
          out.push(para);
        }
      });
      return out;
    }

    function renderBioProseHtml_(text) {
      return splitBioParagraphs_(text).map(function (p) {
        return '<p class="dyn-bio-para">' + esc(p) + '</p>';
      }).join('');
    }

    function renderBioListOrProse_(text) {
      const clean = String(text || '').trim();
      if (!clean) return '';
      const rawItems = clean.split(/[\n،؛]+/).map(function (x) { return x.trim(); }).filter(Boolean);
      const looksLikeList = rawItems.length >= 2 && rawItems.every(function (x) { return x.length <= 75; });
      if (looksLikeList) {
        return '<div class="dyn-bio-chips">' + rawItems.map(function (it) {
          return '<span class="dyn-bio-chip">' + esc(it) + '</span>';
        }).join('') + '</div>';
      }
      return renderBioProseHtml_(clean);
    }

    function buildDynamicBiographyHtml_(s, opts) {
      opts = opts || {};
      const showHeader = opts.showHeader !== false;
      const upstream = opts.upstream || [];
      const downstream = opts.downstream || [];
      const linkedBooks = opts.linkedBooks || [];
      const references = opts.references || [];
      const onSelectShaykhFn = opts.onSelectShaykhFn || 'openShaykhProfile';

      const val = function (k) { return isMeaningfulBioValue_(s[k]) ? String(s[k]).trim() : ''; };
      const birthDate = val('birthDate');
      const birthPlace = val('birthPlace');
      const deathDate = val('deathDate');
      const deathPlace = val('deathPlace');
      const shortBio = val('shortBio');

      const narrativeDefs = [
        { key: 'background', title: 'ابتدائی حالات اور تاریخی پس منظر', kind: 'prose' },
        { key: 'education', title: 'علمی سفر و تعلیم و تربیت', kind: 'prose' },
        { key: 'teachers', title: 'اساتذہ و مشائخ', kind: 'list' },
        { key: 'bayatIjazat', title: 'بیعت اور اجازت و خلافت', kind: 'prose' },
        { key: 'character', title: 'سیرت و اخلاق', kind: 'prose' },
        { key: 'services', title: 'علمی و اصلاحی خدمات', kind: 'prose' },
        { key: 'teachings', title: 'تعلیمات، ملفوظات و ارشادات', kind: 'quote' },
        { key: 'works', title: 'تصانیف و علمی آثار', kind: 'list' },
        { key: 'khulafa', title: 'خلفاء و متعلقین', kind: 'list' },
        { key: 'statusInOrder', title: 'سلسلے میں مقام و روحانی نسبت', kind: 'prose' }
      ];

      const activeSections = narrativeDefs.filter(function (d) { return !!val(d.key); });
      const archetype = activeSections.length <= 2
        ? 'short'
        : (activeSections.length <= 5 ? 'medium' : 'rich');

      let html = '<article class="dyn-bio-wrap dyn-bio-archetype-' + archetype + '">';

      if (showHeader) {
        html += '<header class="dyn-bio-header">' +
          '<h2 class="dyn-bio-title">' + esc(s.fullName || '') + '</h2>' +
          (val('laqab') ? '<div class="dyn-bio-laqab">' + esc(val('laqab')) + '</div>' : '') +
        '</header>';
      }

      // Chronological Timeline (ONLY if real dates or places exist)
      const tlItems = [];
      if (birthDate || birthPlace) {
        tlItems.push('<span class="dyn-bio-tl-item"><span class="dyn-bio-tl-lbl">ولادت:</span> <span>' +
          esc([birthDate, birthPlace].filter(Boolean).join(' — ')) + '</span></span>');
      }
      if (deathDate || deathPlace) {
        tlItems.push('<span class="dyn-bio-tl-item"><span class="dyn-bio-tl-lbl">وصال:</span> <span>' +
          esc([deathDate, deathPlace].filter(Boolean).join(' — ')) + '</span></span>');
      }
      if (tlItems.length) {
        html += '<div class="dyn-bio-timeline">' + tlItems.join('') + '</div>';
      }

      // Opening lead (ONLY if shortBio exists)
      if (shortBio) {
        html += '<div class="dyn-bio-lead">' + renderBioProseHtml_(shortBio) + '</div>';
      }

      // Render each genuinely present section in its natural literary form
      activeSections.forEach(function (sec) {
        const text = val(sec.key);
        if (sec.kind === 'quote') {
          html += '<blockquote class="dyn-bio-quote">' +
            '<div class="dyn-bio-quote-head">' + esc(sec.title) + '</div>' +
            renderBioProseHtml_(text) +
          '</blockquote>';
        } else if (sec.kind === 'list') {
          html += '<section class="dyn-bio-section">' +
            (archetype !== 'short' ? '<h4 class="dyn-bio-sec-title">' + esc(sec.title) + '</h4>' : '<div class="dyn-bio-lineage-lbl">' + esc(sec.title) + '</div>') +
            renderBioListOrProse_(text) +
          '</section>';
        } else {
          html += '<section class="dyn-bio-section">' +
            (archetype !== 'short' ? '<h4 class="dyn-bio-sec-title">' + esc(sec.title) + '</h4>' : '') +
            renderBioProseHtml_(text) +
          '</section>';
        }
      });

      // Verified Shajra Spiritual Relations (ONLY if present)
      if (upstream.length || downstream.length) {
        html += '<section class="dyn-bio-section dyn-bio-lineage">';
        html += '<h4 class="dyn-bio-sec-title">مصدقہ روحانی نسبتیں (شجرۂ طریقت)</h4>';
        if (upstream.length) {
          html += '<div class="dyn-bio-lineage-group"><div class="dyn-bio-lineage-lbl">مشائخ و اساتذہ:</div><div class="dyn-bio-chips">' +
            upstream.map(function (u) {
              return '<button type="button" class="btn btn-outline btn-sm" onclick="' + onSelectShaykhFn + '(\'' + escAttr(u.shaykh.shaykhId) + '\')">' +
                esc(u.shaykh.fullName) + (u.relationType ? ' (' + esc(u.relationType) + ')' : '') + '</button>';
            }).join('') + '</div></div>';
        }
        if (downstream.length) {
          html += '<div class="dyn-bio-lineage-group"><div class="dyn-bio-lineage-lbl">خلفاء و تلامذہ:</div><div class="dyn-bio-chips">' +
            downstream.map(function (d) {
              return '<button type="button" class="btn btn-outline btn-sm" onclick="' + onSelectShaykhFn + '(\'' + escAttr(d.shaykh.shaykhId) + '\')">' +
                esc(d.shaykh.fullName) + (d.relationType ? ' (' + esc(d.relationType) + ')' : '') + '</button>';
            }).join('') + '</div></div>';
        }
        html += '</section>';
      }

      // Linked Books in Library (ONLY if present)
      if (linkedBooks.length) {
        html += '<section class="dyn-bio-section dyn-bio-books">' +
          '<h4 class="dyn-bio-sec-title">مکتبے میں دستیاب تصانیف</h4>' +
          '<div class="dyn-bio-chips">' +
            linkedBooks.map(function (b) {
              return '<button type="button" class="btn btn-outline btn-sm" onclick="openBookReader(\'' + escAttr(b.bookId) + '\')">' + esc(b.title) + '</button>';
            }).join('') +
          '</div></section>';
      }

      // Verified Historical References (ONLY if present)
      if (references.length) {
        html += '<section class="dyn-bio-section dyn-bio-refs">' +
          '<h4 class="dyn-bio-sec-title">مستند مآخذ و حوالہ جات</h4>' +
          '<ul class="dyn-bio-refs-list">' +
            references.map(function (r) {
              return '<li>' + esc(r.title) + (r.author ? ' — ' + esc(r.author) : '') + (r.volumePage ? ' (' + esc(r.volumePage) + ')' : '') + '</li>';
            }).join('') +
          '</ul></section>';
      }

      html += '</article>';
      return html;
    }
    function getShajraNodeDims_() {
      return isShajraMobileMode_()
        ? { w: 226, h: 72, cw: 244, ch: 80, hGap: 16, vGap: 26, indentX: 26 }
        : { w: 212, h: 76, cw: 256, ch: 84, hGap: 16, vGap: 46, tierGapY: 24 };
    }

    function applyShajraTransform_() {
      const world = document.getElementById('shajraWorld');
      if (world) {
        world.style.transform = 'translate(' + shajraPanX + 'px, ' + shajraPanY + 'px) scale(' + shajraZoom + ')';
      }
      const lbl = document.getElementById('shajraZoomLabel');
      if (lbl) lbl.textContent = Math.round(shajraZoom * 100) + '%';
    }

    function adjustShajraZoom(delta) {
      if (delta === 0) {
        resetShajraView();
        return;
      }
      const vp = document.getElementById('shajraViewport');
      const prevZoom = shajraZoom;
      const nextZoom = Math.min(1.6, Math.max(0.28, Number((shajraZoom + delta).toFixed(2))));
      if (vp && vp.clientWidth > 0) {
        const cx = vp.clientWidth / 2;
        const cy = vp.clientHeight / 2;
        shajraPanX = cx - ((cx - shajraPanX) / prevZoom) * nextZoom;
        shajraPanY = cy - ((cy - shajraPanY) / prevZoom) * nextZoom;
      }
      shajraZoom = nextZoom;
      applyShajraTransform_();
    }

    function fitShajraToScreen() {
      const vp = document.getElementById('shajraViewport');
      if (!vp) return;
      const vw = vp.clientWidth;
      const vh = vp.clientHeight;
      if (!vw || !vh) return;
      const bw = Math.max(shajraTreeBounds.width || 1, 1);
      const bh = Math.max(shajraTreeBounds.height || 1, 1);
      const padX = isShajraMobileMode_() ? 16 : 32;
      const padY = isShajraMobileMode_() ? 22 : 36;
      const sx = (vw - padX * 2) / bw;
      const sy = (vh - padY * 2) / bh;
      const minZoom = isShajraMobileMode_() ? 0.34 : 0.38;
      shajraZoom = Math.min(1.0, Math.max(minZoom, Number(Math.min(sx, sy).toFixed(2))));
      shajraPanX = Math.round((vw - bw * shajraZoom) / 2);
      shajraPanY = Math.max(10, Math.round((vh - bh * shajraZoom) / 2) - 8);
      applyShajraTransform_();
    }

    function resetShajraView() {
      const vp = document.getElementById('shajraViewport');
      if (!vp || !vp.clientWidth) return;
      const vw = vp.clientWidth;
      const isMob = isShajraMobileMode_();
      shajraZoom = isMob ? 0.94 : 0.90;
      shajraPanX = Math.round((vw - (shajraTreeBounds.width || 300) * shajraZoom) / 2);
      shajraPanY = 14;
      applyShajraTransform_();
    }

    function bindShajraPanZoom_() {
      if (shajraPanZoomBound) return;
      const vp = document.getElementById('shajraViewport');
      if (!vp) return;
      shajraPanZoomBound = true;

      let dragging = false, startX = 0, startY = 0, origX = 0, origY = 0;
      let pinchDist = 0, pinchStartZoom = 1, pinchMidX = 0, pinchMidY = 0;

      vp.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'touch') return;
        if (e.target.closest('.shajra-node') || e.target.closest('.shajra-legend')) return;
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        origX = shajraPanX;
        origY = shajraPanY;
        vp.classList.add('dragging');
        if (vp.setPointerCapture) {
          try { vp.setPointerCapture(e.pointerId); } catch (err) {}
        }
      });

      vp.addEventListener('pointermove', function (e) {
        if (!dragging || e.pointerType === 'touch') return;
        shajraPanX = origX + (e.clientX - startX);
        shajraPanY = origY + (e.clientY - startY);
        applyShajraTransform_();
      });

      vp.addEventListener('pointerup', function () {
        dragging = false;
        vp.classList.remove('dragging');
      });

      vp.addEventListener('wheel', function (e) {
        e.preventDefault();
        adjustShajraZoom(e.deltaY < 0 ? 0.08 : -0.08);
      }, { passive: false });

      // Mobile Touch Drag + Two-Finger Midpoint Pinch-to-Zoom
      vp.addEventListener('touchstart', function (e) {
        if (e.touches.length === 2) {
          dragging = false;
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          pinchDist = Math.hypot(dx, dy);
          pinchStartZoom = shajraZoom;
          const rect = vp.getBoundingClientRect();
          pinchMidX = ((e.touches[0].clientX + e.touches[1].clientX) / 2) - rect.left;
          pinchMidY = ((e.touches[0].clientY + e.touches[1].clientY) / 2) - rect.top;
        } else if (e.touches.length === 1 && !e.target.closest('.shajra-branch-btn')) {
          dragging = true;
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
          origX = shajraPanX;
          origY = shajraPanY;
        }
      }, { passive: true });

      vp.addEventListener('touchmove', function (e) {
        if (e.touches.length === 2 && pinchDist > 0) {
          e.preventDefault();
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const curDist = Math.hypot(dx, dy);
          const prevZoom = shajraZoom;
          const nextZoom = Math.min(1.6, Math.max(0.28, Number((pinchStartZoom * (curDist / pinchDist)).toFixed(2))));
          shajraPanX = pinchMidX - ((pinchMidX - shajraPanX) / prevZoom) * nextZoom;
          shajraPanY = pinchMidY - ((pinchMidY - shajraPanY) / prevZoom) * nextZoom;
          shajraZoom = nextZoom;
          applyShajraTransform_();
        } else if (e.touches.length === 1 && dragging) {
          e.preventDefault();
          shajraPanX = origX + (e.touches[0].clientX - startX);
          shajraPanY = origY + (e.touches[0].clientY - startY);
          applyShajraTransform_();
        }
      }, { passive: false });

      vp.addEventListener('touchend', function (e) {
        if (e.touches.length < 2) pinchDist = 0;
        if (e.touches.length === 0) dragging = false;
      });
    }

    function populateShajraFilterDropdown_(shaykhMap, allVerifiedRels) {
      const sel = document.getElementById('shajraTypeFilter');
      if (!sel) return;
      const curVal = sel.value || '';

      const relTypes = [];
      allVerifiedRels.forEach(function (r) {
        if (r && r.relationType && relTypes.indexOf(r.relationType) === -1) {
          relTypes.push(r.relationType);
        }
      });

      const inDeg = {};
      const outEdges = {};
      allVerifiedRels.forEach(function (r) {
        if (!r || !shaykhMap[r.fromShaykhId] || !shaykhMap[r.toShaykhId]) return;
        inDeg[r.toShaykhId] = (inDeg[r.toShaykhId] || 0) + 1;
        if (!outEdges[r.fromShaykhId]) outEdges[r.fromShaykhId] = [];
        outEdges[r.fromShaykhId].push(r);
      });

      const chainOptions = [];
      Object.keys(shaykhMap).forEach(function (id) {
        const outs = outEdges[id] || [];
        if ((inDeg[id] || 0) === 0 && outs.length === 1 && (inDeg[outs[0].toShaykhId] || 0) >= 3) {
          chainOptions.push(shaykhMap[id]);
        }
      });
      chainOptions.sort(function (a, b) {
        return (Number(a.orderNo) || 0) - (Number(b.orderNo) || 0);
      });

      let html = '<option value="">تمام سلاسل و نسبتیں</option>';
      if (chainOptions.length) {
        html += '<optgroup label="متصل سلاسل و شجرات (' + chainOptions.length + ')">';
        chainOptions.forEach(function (c) {
          html += '<option value="CHAIN:' + escAttr(c.shaykhId) + '">' + esc(c.fullName) + '</option>';
        });
        html += '</optgroup>';
      }
      if (relTypes.length) {
        html += '<optgroup label="مصدقہ نسبت کی نوعیت">';
        relTypes.forEach(function (rt) {
          html += '<option value="REL:' + escAttr(rt) + '">' + esc(rt) + '</option>';
        });
        html += '</optgroup>';
      }
      sel.innerHTML = html;
      if (curVal && Array.from(sel.options).some(function (o) { return o.value === curVal; })) {
        sel.value = curVal;
      }
    }

    function detectShajraCycles_(nodeIds, outEdges) {
      const state = {}; // 0=unvisited, 1=visiting, 2=done
      let hasCycle = false;
      const dfs = function (u) {
        state[u] = 1;
        const outs = outEdges[u] || [];
        for (let i = 0; i < outs.length; i++) {
          const v = outs[i].toShaykhId;
          if (state[v] === 1) { hasCycle = true; continue; }
          if (!state[v]) dfs(v);
        }
        state[u] = 2;
      };
      nodeIds.forEach(function (id) {
        if (!state[id]) dfs(id);
      });
      return hasCycle;
    }

    // 100% Dynamic Layered DAG Builder with Cycle Detection & Invalid Relation Guard
    function buildShajraDynamicGraph_(shaykhMap, allVerifiedRels, filterValue) {
      let invalidCount = 0;
      const cleanRels = allVerifiedRels.filter(function (r) {
        if (!r || !r.fromShaykhId || !r.toShaykhId || r.fromShaykhId === r.toShaykhId) {
          invalidCount++;
          return false;
        }
        if (!shaykhMap[r.fromShaykhId] || !shaykhMap[r.toShaykhId]) {
          invalidCount++;
          return false;
        }
        return true;
      });

      let activeRels = cleanRels;
      if (filterValue) {
        if (filterValue.indexOf('CHAIN:') === 0) {
          const chainId = filterValue.slice(6);
          const keepNodes = new Set([chainId]);
          const q = [chainId];
          while (q.length) {
            const cur = q.shift();
            cleanRels.forEach(function (r) {
              if (r.fromShaykhId === cur && !keepNodes.has(r.toShaykhId)) {
                keepNodes.add(r.toShaykhId);
                q.push(r.toShaykhId);
              }
            });
          }
          activeRels = cleanRels.filter(function (r) {
            return keepNodes.has(r.fromShaykhId) && keepNodes.has(r.toShaykhId);
          });
        } else if (filterValue.indexOf('REL:') === 0) {
          const rt = filterValue.slice(4);
          activeRels = cleanRels.filter(function (r) { return r.relationType === rt; });
        } else {
          activeRels = cleanRels.filter(function (r) { return r.relationType === filterValue; });
        }
      }

      const inEdges = {};
      const outEdges = {};
      const nodeIds = new Set();

      activeRels.forEach(function (r) {
        nodeIds.add(r.fromShaykhId);
        nodeIds.add(r.toShaykhId);
        if (!outEdges[r.fromShaykhId]) outEdges[r.fromShaykhId] = [];
        if (!inEdges[r.toShaykhId]) inEdges[r.toShaykhId] = [];
        outEdges[r.fromShaykhId].push(r);
        inEdges[r.toShaykhId].push(r);
      });

      const hasCycle = detectShajraCycles_(nodeIds, outEdges);

      // Dynamically detect central personality (highest total degree, tie-broken by inDegree)
      let centralId = '';
      let maxDeg = -1;
      let maxIn = -1;
      nodeIds.forEach(function (id) {
        const ind = (inEdges[id] || []).length;
        const outd = (outEdges[id] || []).length;
        const deg = ind + outd;
        if (deg > maxDeg || (deg === maxDeg && ind > maxIn)) {
          maxDeg = deg;
          maxIn = ind;
          centralId = id;
        }
      });

      // Longest-path topological layering (cycle-safe bounded relaxation)
      const layer = {};
      nodeIds.forEach(function (id) { layer[id] = 0; });
      const maxIter = Math.max(1, nodeIds.size);
      for (let it = 0; it < maxIter; it++) {
        let changed = false;
        activeRels.forEach(function (r) {
          const nextL = (layer[r.fromShaykhId] || 0) + 1;
          if (nextL <= maxIter && nextL > (layer[r.toShaykhId] || 0)) {
            layer[r.toShaykhId] = nextL;
            changed = true;
          }
        });
        if (!changed) break;
      }

      // Detect converging root sources dynamically (inDegree === 0, outDegree === 1 feeding central/deep target)
      const convergingByTarget = {};
      nodeIds.forEach(function (id) {
        const ind = (inEdges[id] || []).length;
        const outs = outEdges[id] || [];
        if (ind === 0 && outs.length === 1) {
          const targetId = outs[0].toShaykhId;
          if ((layer[targetId] || 0) >= 2 && (inEdges[targetId] || []).length >= 3) {
            if (!convergingByTarget[targetId]) convergingByTarget[targetId] = [];
            convergingByTarget[targetId].push(id);
          }
        }
      });

      const activeConvGroups = {};
      Object.keys(convergingByTarget).forEach(function (targetId) {
        const list = convergingByTarget[targetId];
        if (list.length >= 3) {
          activeConvGroups[targetId] = list.sort(function (a, b) {
            return (Number(shaykhMap[a].orderNo) || 0) - (Number(shaykhMap[b].orderNo) || 0);
          });
          list.forEach(function (srcId) {
            layer[srcId] = Math.max(0, (layer[targetId] || 1) - 1);
          });
          if (!shajraConvergingInitialized) {
            shajraCollapsedConverging.add(targetId);
          }
        }
      });
      shajraConvergingInitialized = true;

      // Determine hidden downstream nodes from collapsed parent nodes
      const hiddenDownstream = new Set();
      let progress = true;
      while (progress) {
        progress = false;
        nodeIds.forEach(function (id) {
          if (hiddenDownstream.has(id)) return;
          const ins = inEdges[id] || [];
          if (!ins.length) return;
          const allParentsBlocked = ins.every(function (r) {
            return shajraCollapsedNodes.has(r.fromShaykhId) || hiddenDownstream.has(r.fromShaykhId);
          });
          if (allParentsBlocked) {
            hiddenDownstream.add(id);
            progress = true;
          }
        });
      }

      const visibleIds = new Set();
      const summaryNodes = [];
      const visibleEdges = [];
      const collapsedConvSourceSet = new Set();

      Object.keys(activeConvGroups).forEach(function (targetId) {
        if (shajraCollapsedConverging.has(targetId) && !hiddenDownstream.has(targetId)) {
          const list = activeConvGroups[targetId];
          list.forEach(function (srcId) { collapsedConvSourceSet.add(srcId); });
          const sumId = '__conv__' + targetId;
          summaryNodes.push({
            id: sumId,
            isSummary: true,
            targetId: targetId,
            sourceIds: list,
            layer: Math.max(0, (layer[targetId] || 1) - 1)
          });
          visibleEdges.push({
            relId: 'SUM-' + targetId,
            fromId: sumId,
            toId: targetId,
            relationType: 'متصل اسناد (' + list.length + ')',
            isSummaryEdge: true
          });
        }
      });

      nodeIds.forEach(function (id) {
        if (!hiddenDownstream.has(id) && !collapsedConvSourceSet.has(id)) {
          visibleIds.add(id);
        }
      });

      activeRels.forEach(function (r) {
        if (visibleIds.has(r.fromShaykhId) && visibleIds.has(r.toShaykhId)) {
          visibleEdges.push({
            relId: r.relId,
            fromId: r.fromShaykhId,
            toId: r.toShaykhId,
            relationType: r.relationType,
            dateNote: r.dateNote,
            refIds: r.refIds || []
          });
        }
      });

      return {
        nodeIds: nodeIds,
        visibleIds: visibleIds,
        summaryNodes: summaryNodes,
        visibleEdges: visibleEdges,
        inEdges: inEdges,
        outEdges: outEdges,
        layer: layer,
        centralId: centralId,
        activeConvGroups: activeConvGroups,
        activeRels: activeRels,
        invalidCount: invalidCount,
        hasCycle: hasCycle
      };
    }

    function shajraEdgeStyle_(relType) {
      if (relType === 'بیعت') {
        return { stroke: '#245744', dash: '', marker: 'url(#arrBayat)' };
      }
      if (relType === 'روحانی نسبت') {
        return { stroke: '#2D6A56', dash: '5,4', marker: 'url(#arrSpiritual)' };
      }
      return { stroke: '#A9874F', dash: '', marker: 'url(#arrIjazat)' };
    }

    function renderShajraView(shouldAutoFit) {
      const canvas = document.getElementById('shajraCanvas');
      const svg = document.getElementById('shajraSvg');
      const world = document.getElementById('shajraWorld');
      if (!canvas || !svg || !world) return;

      const shaykhMap = {};
      (heritagePublicData.shaykhs || []).forEach(function (s) {
        if (s && s.shaykhId) shaykhMap[s.shaykhId] = s;
      });
      const allVerifiedRels = (heritagePublicData.shajraRelations || []).slice();
      populateShajraFilterDropdown_(shaykhMap, allVerifiedRels);

      const filterValue = ((document.getElementById('shajraTypeFilter') || {}).value || '').trim();

      const linkedSet = new Set();
      allVerifiedRels.forEach(function (r) {
        if (shaykhMap[r.fromShaykhId] && shaykhMap[r.toShaykhId]) {
          linkedSet.add(r.fromShaykhId);
          linkedSet.add(r.toShaykhId);
        }
      });
      const unlinkedList = (heritagePublicData.shaykhs || []).filter(function (s) {
        return s && s.shaykhId && !linkedSet.has(s.shaykhId);
      });
      renderShajraUnlinked_(unlinkedList);

      const graph = buildShajraDynamicGraph_(shaykhMap, allVerifiedRels, filterValue);
      shajraLastGraph = graph;

      const statsEl = document.getElementById('shajraStatsReadout');
      if (statsEl) {
        const refCnt = (heritagePublicData.references || []).length;
        statsEl.textContent = (heritagePublicData.shaykhs || []).length + ' شخصیات | ' + allVerifiedRels.length + ' مصدقہ نسبتیں | ' + refCnt + ' حوالہ جات';
      }

      if (!graph.visibleIds.size) {
        canvas.innerHTML = '<div class="card" style="position:static;margin:24px;text-align:center;">منتخب فلٹر کے مطابق کوئی مصدقہ نسبت موجود نہیں۔</div>';
        svg.innerHTML = '';
        return;
      }

      const isMob = isShajraMobileMode_();
      const dims = getShajraNodeDims_();
      const padX = isMob ? 24 : 36;
      const padY = isMob ? 20 : 28;

      const convChainSet = new Set();
      Object.keys(graph.activeConvGroups).forEach(function (tId) {
        if (!shajraCollapsedConverging.has(tId)) {
          graph.activeConvGroups[tId].forEach(function (cid) {
            convChainSet.add(cid);
          });
        }
      });

      const summaryByTarget = {};
      graph.summaryNodes.forEach(function (sn) {
        summaryByTarget[sn.targetId] = sn;
      });

      const pos = {};
      const nodeSize = function (id, isSummary) {
        if (isSummary) return { w: isMob ? 226 : 220, h: 46 };
        if (id === graph.centralId) return { w: dims.cw, h: dims.ch };
        return { w: dims.w, h: dims.h };
      };

      const centralId = graph.centralId;
      const visibleSet = graph.visibleIds;

      // Descendants strictly reachable downward from centralId
      const descChildren = {};
      const descSet = new Set();
      if (centralId && visibleSet.has(centralId)) {
        const qD = [centralId];
        const visD = new Set([centralId]);
        while (qD.length) {
          const cur = qD.shift();
          const kids = (graph.outEdges[cur] || [])
            .map(function (e) { return e.toShaykhId || e.toId; })
            .filter(function (tid) { return visibleSet.has(tid) && !convChainSet.has(tid) && !visD.has(tid); })
            .sort(function (a, b) { return ((shaykhMap[a] && shaykhMap[a].orderNo) || 999) - ((shaykhMap[b] && shaykhMap[b].orderNo) || 999); });
          descChildren[cur] = kids;
          kids.forEach(function (tid) {
            visD.add(tid);
            descSet.add(tid);
            qD.push(tid);
          });
        }
      }

      // Primary unbroken spine ancestors (never interrupted by converging chains!)
      const spineAncestors = Array.from(visibleSet).filter(function (id) {
        return id !== centralId && !convChainSet.has(id) && !descSet.has(id);
      }).sort(function (a, b) {
        const la = graph.layer[a] || 0;
        const lb = graph.layer[b] || 0;
        if (la !== lb) return la - lb;
        return ((shaykhMap[a] && shaykhMap[a].orderNo) || 999) - ((shaykhMap[b] && shaykhMap[b].orderNo) || 999);
      });

      const convArr = Array.from(convChainSet).sort(function (a, b) {
        return ((shaykhMap[a] && shaykhMap[a].orderNo) || 999) - ((shaykhMap[b] && shaykhMap[b].orderNo) || 999);
      });

      let totalW = 400;
      let totalH = 400;
      let svgPaths = [];

      if (isMob) {
        // ===== MOBILE: UNBROKEN PRIMARY SPINE AT TOP + 14 CONVERGING SILSILAS AS SIDE-TRUNK BRANCH BELOW =====
        const spineX = padX + 34; // left corridor reserved for upward collector trunk into SHK-006
        let curY = padY;
        const rightMarginTrackX = spineX + dims.cw + 22;

        // 1. Unbroken Primary Ancestor Spine (SHK-001 -> SHK-002 -> SHK-003 -> SHK-004)
        spineAncestors.forEach(function (id) {
          const sz = nodeSize(id, false);
          pos[id] = { x: spineX, y: curY, w: sz.w, h: sz.h };
          curY += sz.h + dims.vGap;
        });

        // 2. Central Node (SHK-006) DIRECTLY below SHK-004!
        if (centralId && visibleSet.has(centralId)) {
          const sz = nodeSize(centralId, false);
          pos[centralId] = { x: spineX, y: curY, w: sz.w, h: sz.h };
          curY += sz.h + dims.vGap;
        }

        // 3. Descendants recursively indented vertically directly below SHK-006 (SHK-013, etc.)
        const layoutDescMob = function (parentId, depth) {
          const kids = descChildren[parentId] || [];
          kids.forEach(function (kid) {
            const sz = nodeSize(kid, false);
            const kx = spineX + Math.min(depth, 4) * dims.indentX;
            pos[kid] = { x: kx, y: curY, w: sz.w, h: sz.h };
            curY += sz.h + dims.vGap;
            layoutDescMob(kid, depth + 1);
          });
        };
        if (centralId && pos[centralId]) layoutDescMob(centralId, 1);

        // 4. Converging Silsila Chains (SHK-101..114) placed cleanly BELOW with upward left-corridor trunk into SHK-006
        const convTrunkX = padX + 8;
        if (convArr.length > 0) {
          curY += 12;
          const branchX = spineX + 10;
          convArr.forEach(function (cid) {
            const sz = nodeSize(cid, false);
            pos[cid] = { x: branchX, y: curY, w: sz.w, h: sz.h };
            curY += sz.h + 12;
          });
        } else if (centralId && summaryByTarget[centralId]) {
          curY += 8;
          const sn = summaryByTarget[centralId];
          const sz = nodeSize(sn.id, true);
          pos[sn.id] = { x: spineX + 10, y: curY, w: sz.w, h: sz.h, isSummary: true, summary: sn };
          curY += sz.h + 16;
        }

        let maxR = rightMarginTrackX + 16;
        Object.keys(pos).forEach(function (id) {
          const p = pos[id];
          if (p.x + p.w + padX > maxR) maxR = p.x + p.w + padX;
        });
        totalW = Math.max(348, Math.round(maxR));
        totalH = Math.max(360, Math.round(curY + padY));

        const drawPathM = function (d, relType, isHi, isDim) {
          const st = shajraEdgeStyle_(relType);
          const sw = isHi ? 3.2 : 2.0;
          const op = isDim ? 0.2 : 0.92;
          svgPaths.push(
            '<path d="' + d + '" fill="none" stroke="' + st.stroke + '" stroke-width="' + sw + '"' +
            (st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') +
            ' stroke-linecap="round" stroke-linejoin="round" opacity="' + op + '" marker-end="' + st.marker + '"/>'
          );
        };

        // Upward left-corridor collector trunk from 14 converging Silsilas -> SHK-006 left port
        if (convArr.length > 0 && centralId && pos[centralId]) {
          const cp = pos[centralId];
          const lastP = pos[convArr[convArr.length - 1]];
          const lastY = lastP.y + lastP.h / 2;
          const targetY = cp.y + cp.h / 2;
          const anyHi = convArr.some(function (cid) { return shajraHighlightedIds.has(cid) && shajraHighlightedIds.has(centralId); });
          const anyDim = shajraHighlightedIds.size > 0 && !anyHi;
          svgPaths.push(
            '<path d="M ' + convTrunkX + ' ' + lastY + ' V ' + targetY + ' H ' + (cp.x - 5) + '" fill="none" stroke="#A9874F" stroke-width="' + (anyHi ? 3.2 : 2.1) + '" stroke-linecap="round" stroke-linejoin="round" opacity="' + (anyDim ? 0.2 : 0.92) + '" marker-end="url(#arrIjazat)"/>'
          );
          convArr.forEach(function (cid) {
            const p = pos[cid];
            const rel = graph.visibleEdges.find(function (e) { return e.fromId === cid && e.toId === centralId; });
            const st = shajraEdgeStyle_(rel ? rel.relationType : 'اجازت/خلافت');
            const hi = shajraHighlightedIds.has(cid) && shajraHighlightedIds.has(centralId);
            const dim = shajraHighlightedIds.size > 0 && !hi;
            const cy = p.y + p.h / 2;
            svgPaths.push(
              '<path d="M ' + p.x + ' ' + cy + ' H ' + convTrunkX + '" fill="none" stroke="' + st.stroke + '" stroke-width="' + (hi ? 3.0 : 1.9) + '"' +
              (st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') +
              ' opacity="' + (dim ? 0.2 : 0.92) + '"/>'
            );
          });
        }

        // Summary node connector on mobile -> upward left trunk into SHK-006
        graph.summaryNodes.forEach(function (sn) {
          const p1 = pos[sn.id];
          const p2 = pos[sn.targetId];
          if (!p1 || !p2) return;
          drawPathM(
            'M ' + p1.x + ' ' + (p1.y + p1.h / 2) +
            ' H ' + convTrunkX +
            ' V ' + (p2.y + p2.h / 2) +
            ' H ' + (p2.x - 5),
            'اجازت/خلافت', false, false
          );
        });

        // All primary spine & descendant edges on Mobile
        graph.visibleEdges.forEach(function (e) {
          if (convChainSet.has(e.fromId)) return;
          const p1 = pos[e.fromId];
          const p2 = pos[e.toId];
          if (!p1 || !p2) return;
          const hi = shajraHighlightedIds.has(e.fromId) && shajraHighlightedIds.has(e.toId);
          const dim = shajraHighlightedIds.size > 0 && !hi;

          const hasIntervening = Object.keys(pos).some(function (oid) {
            if (oid === e.fromId || oid === e.toId) return false;
            const op = pos[oid];
            return op.y > p1.y && op.y < p2.y && op.x < p1.x + p1.w && op.x + op.w > p1.x;
          });

          if (hasIntervening) {
            const x1 = p1.x + p1.w;
            const y1 = p1.y + p1.h / 2;
            const x2 = p2.x + p2.w;
            const y2 = p2.y + p2.h / 2;
            drawPathM('M ' + x1 + ' ' + y1 + ' H ' + rightMarginTrackX + ' V ' + y2 + ' H ' + (x2 + 5), e.relationType, hi, dim);
          } else if (p2.x > p1.x + 8) {
            const bx = p1.x + 18;
            drawPathM('M ' + bx + ' ' + (p1.y + p1.h) + ' V ' + (p2.y + p2.h / 2) + ' H ' + (p2.x - 5), e.relationType, hi, dim);
          } else {
            const cx = p1.x + Math.min(p1.w, p2.w) / 2;
            drawPathM('M ' + cx + ' ' + (p1.y + p1.h) + ' V ' + (p2.y - 5), e.relationType, hi, dim);
          }
        });

      } else {
        // ===== DESKTOP: UNBROKEN PRIMARY VERTICAL SPINE ON RIGHT/CENTER + 14 CONVERGING SILSILAS IN CLEAN SIDE WING ON LEFT =====
        // 1. Measure descendant subtree widths bottom-up
        const subW = {};
        const measureSubtree = function (id) {
          const sz = nodeSize(id, false);
          const kids = descChildren[id] || [];
          if (!kids.length) {
            subW[id] = sz.w;
            return sz.w;
          }
          let sum = 0;
          kids.forEach(function (kid, idx) {
            sum += measureSubtree(kid) + (idx > 0 ? dims.hGap : 0);
          });
          subW[id] = Math.max(sz.w, sum);
          return subW[id];
        };
        if (centralId && visibleSet.has(centralId)) measureSubtree(centralId);

        // 2. Side wing geometry for 14 converging Silsilas (2 crisp vertical columns of 7 on the left, NEVER between SHK-004 and SHK-006!)
        const convColCount = convArr.length > 7 ? 2 : (convArr.length > 0 ? 1 : 0);
        const convPerCol = convColCount ? Math.ceil(convArr.length / convColCount) : 0;
        const convNodeW = 204;
        const convNodeH = 60;
        const convColGap = 42; // room for clean orthogonal bus between columns
        const convRowGap = 14;
        const wingWidth = convColCount
          ? (convColCount * convNodeW + (convColCount - 1) * convColGap + 56)
          : (centralId && summaryByTarget[centralId] ? 270 : 0);

        const descTotalW = (centralId && subW[centralId]) ? subW[centralId] : dims.cw;
        const spineBlockW = Math.max(dims.cw + 80, descTotalW + 40);
        const spineCenterX = padX + wingWidth + Math.round(spineBlockW / 2);

        // 3. Place UNBROKEN Primary Spine (SHK-001 -> SHK-002 -> SHK-003 -> SHK-004 -> SHK-006 -> SHK-013)
        const spineLayers = {};
        spineAncestors.forEach(function (id) {
          const lv = graph.layer[id] || 0;
          if (!spineLayers[lv]) spineLayers[lv] = [];
          spineLayers[lv].push(id);
        });
        const spineLayerKeys = Object.keys(spineLayers).map(Number).sort(function (a, b) { return a - b; });

        let curY = padY;
        spineLayerKeys.forEach(function (lv) {
          const arr = spineLayers[lv];
          const rowW = arr.length * dims.w + (arr.length - 1) * dims.hGap;
          let x = Math.round(spineCenterX - rowW / 2);
          arr.forEach(function (id) {
            const sz = nodeSize(id, false);
            pos[id] = { x: x, y: curY, w: sz.w, h: sz.h };
            x += sz.w + dims.hGap;
          });
          curY += dims.h + dims.vGap;
        });

        // Central node (SHK-006) sits DIRECTLY beneath SHK-004!
        if (centralId && visibleSet.has(centralId)) {
          const sz = nodeSize(centralId, false);
          pos[centralId] = { x: Math.round(spineCenterX - sz.w / 2), y: curY, w: sz.w, h: sz.h };
          curY += sz.h + dims.vGap;
        }

        // Descendants recursively below SHK-006
        let maxBottomY = curY;
        const placeDescDesktop = function (parentId, topY) {
          const kids = descChildren[parentId] || [];
          if (!kids.length) return;
          let sumW = 0;
          kids.forEach(function (kid, idx) { sumW += subW[kid] + (idx > 0 ? dims.hGap : 0); });
          const pp = pos[parentId];
          let x = Math.round((pp.x + pp.w / 2) - sumW / 2);
          kids.forEach(function (kid) {
            const sz = nodeSize(kid, false);
            const kw = subW[kid];
            const kx = Math.round(x + (kw - sz.w) / 2);
            pos[kid] = { x: kx, y: topY, w: sz.w, h: sz.h };
            if (topY + sz.h > maxBottomY) maxBottomY = topY + sz.h;
            placeDescDesktop(kid, topY + sz.h + dims.vGap);
            x += kw + dims.hGap;
          });
        };
        if (centralId && pos[centralId]) {
          placeDescDesktop(centralId, pos[centralId].y + pos[centralId].h + dims.vGap);
        }

        // 4. Place 14 Converging Silsila Chains cleanly in the Left Side Wing (aligned vertically alongside the spine!)
        const convCols = [];
        if (convArr.length > 0 && centralId && pos[centralId]) {
          for (let c = 0; c < convColCount; c++) {
            const slice = convArr.slice(c * convPerCol, (c + 1) * convPerCol);
            convCols.push(slice);
            const colX = padX + c * (convNodeW + convColGap);
            let cy = padY + 6;
            slice.forEach(function (cid) {
              pos[cid] = { x: colX, y: cy, w: convNodeW, h: convNodeH };
              if (cy + convNodeH > maxBottomY) maxBottomY = cy + convNodeH;
              cy += convNodeH + convRowGap;
            });
          }
        } else if (centralId && summaryByTarget[centralId] && pos[centralId]) {
          const sn = summaryByTarget[centralId];
          const sz = nodeSize(sn.id, true);
          const cp = pos[centralId];
          pos[sn.id] = {
            x: Math.max(padX, cp.x - sz.w - 54),
            y: Math.round(cp.y + (cp.h - sz.h) / 2),
            w: sz.w,
            h: sz.h,
            isSummary: true,
            summary: sn
          };
        }

        let maxRightX = spineCenterX + Math.round(spineBlockW / 2) + padX;
        Object.keys(pos).forEach(function (id) {
          const p = pos[id];
          if (p.x + p.w + 56 > maxRightX) maxRightX = p.x + p.w + 56;
        });
        totalW = Math.max(760, Math.round(maxRightX));
        totalH = Math.max(460, Math.round(maxBottomY + padY + 14));

        const drawPathD = function (d, relType, isHi, isDim) {
          const st = shajraEdgeStyle_(relType);
          const sw = isHi ? 3.2 : 2.1;
          const op = isDim ? 0.2 : 0.92;
          svgPaths.push(
            '<path d="' + d + '" fill="none" stroke="' + st.stroke + '" stroke-width="' + sw + '"' +
            (st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') +
            ' stroke-linecap="round" stroke-linejoin="round" opacity="' + op + '" marker-end="' + st.marker + '"/>'
          );
        };

        // Side-wing orthogonal collector trunks -> enter SHK-006 left port (ZERO crossing!)
        if (convCols.length > 0 && centralId && pos[centralId]) {
          const cp = pos[centralId];
          const targetY = cp.y + cp.h / 2;
          const mainJoinX = padX + convColCount * convNodeW + (convColCount - 1) * convColGap + 24;
          const anyHi = convArr.some(function (cid) { return shajraHighlightedIds.has(cid) && shajraHighlightedIds.has(centralId); });
          const anyDim = shajraHighlightedIds.size > 0 && !anyHi;

          convCols.forEach(function (colIds, cIdx) {
            if (!colIds.length) return;
            const colBusX = padX + cIdx * (convNodeW + convColGap) + convNodeW + 18;
            const firstP = pos[colIds[0]];
            const lastP = pos[colIds[colIds.length - 1]];
            const topY = firstP.y + firstP.h / 2;
            const botY = lastP.y + lastP.h / 2;
            const colHi = colIds.some(function (cid) { return shajraHighlightedIds.has(cid) && shajraHighlightedIds.has(centralId); });
            const colDim = shajraHighlightedIds.size > 0 && !colHi;

            // Horizontal tap from each chain node right edge -> colBusX
            colIds.forEach(function (cid) {
              const p = pos[cid];
              const rel = graph.visibleEdges.find(function (e) { return e.fromId === cid && e.toId === centralId; });
              const st = shajraEdgeStyle_(rel ? rel.relationType : 'اجازت/خلافت');
              const hi = shajraHighlightedIds.has(cid) && shajraHighlightedIds.has(centralId);
              const dim = shajraHighlightedIds.size > 0 && !hi;
              const cy = p.y + p.h / 2;
              svgPaths.push(
                '<path d="M ' + (p.x + p.w) + ' ' + cy + ' H ' + colBusX + '" fill="none" stroke="' + st.stroke + '" stroke-width="' + (hi ? 3.0 : 1.9) + '"' +
                (st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') + ' opacity="' + (dim ? 0.2 : 0.92) + '"/>'
              );
            });

            if (cIdx < convCols.length - 1) {
              // Left column bus drops below column 2 cleanly, then joins mainJoinX at bottom!
              const underY = Math.max(botY, targetY) + 28;
              if (underY + 24 > totalH) totalH = Math.round(underY + 34);
              svgPaths.push(
                '<path d="M ' + colBusX + ' ' + topY + ' V ' + underY + ' H ' + mainJoinX + ' V ' + targetY + '" fill="none" stroke="#A9874F" stroke-width="' + (colHi ? 3.0 : 2.0) + '" stroke-linecap="round" stroke-linejoin="round" opacity="' + (colDim ? 0.2 : 0.88) + '"/>'
              );
            } else {
              // Rightmost wing column bus connects vertically straight to targetY
              const vTop = Math.min(topY, targetY);
              const vBot = Math.max(botY, targetY);
              svgPaths.push(
                '<path d="M ' + colBusX + ' ' + vTop + ' V ' + vBot + '" fill="none" stroke="#A9874F" stroke-width="' + (colHi ? 3.0 : 2.0) + '" opacity="' + (colDim ? 0.2 : 0.88) + '"/>'
              );
              if (colBusX !== mainJoinX) {
                svgPaths.push(
                  '<path d="M ' + colBusX + ' ' + targetY + ' H ' + mainJoinX + '" fill="none" stroke="#A9874F" stroke-width="2.0" opacity="' + (colDim ? 0.2 : 0.88) + '"/>'
                );
              }
            }
          });

          // Single clean horizontal trunk from mainJoinX -> SHK-006 left port
          drawPathD('M ' + mainJoinX + ' ' + targetY + ' H ' + (cp.x - 5), 'اجازت/خلافت', anyHi, anyDim);
        }

        // Primary spine & descendant edges on Desktop
        graph.visibleEdges.forEach(function (e) {
          if (convChainSet.has(e.fromId)) return;
          const p1 = pos[e.fromId];
          const p2 = pos[e.toId];
          if (!p1 || !p2) return;
          const hi = shajraHighlightedIds.has(e.fromId) && shajraHighlightedIds.has(e.toId);
          const dim = shajraHighlightedIds.size > 0 && !hi;

          const x1 = p1.x + p1.w / 2;
          const y1 = p1.y + p1.h;
          const x2 = p2.x + p2.w / 2;
          const y2 = p2.y;

          const hasIntervening = Object.keys(pos).some(function (oid) {
            if (oid === e.fromId || oid === e.toId) return false;
            const op = pos[oid];
            return op.y > p1.y && op.y < p2.y && op.x < Math.max(x1, x2) + 20 && (op.x + op.w) > Math.min(x1, x2) - 20;
          });

          if (hasIntervening) {
            let maxRight = Math.max(p1.x + p1.w, p2.x + p2.w);
            Object.keys(pos).forEach(function (oid) {
              const op = pos[oid];
              if (op.y > p1.y && op.y < p2.y && op.x > p1.x - 40 && op.x + op.w > maxRight) maxRight = op.x + op.w;
            });
            const laneX = maxRight + (e.relationType === 'بیعت' ? 28 : 42);
            if (laneX + 24 > totalW) totalW = Math.round(laneX + 32);
            drawPathD(
              'M ' + (p1.x + p1.w) + ' ' + (p1.y + p1.h / 2) +
              ' H ' + laneX +
              ' V ' + (p2.y + p2.h / 2) +
              ' H ' + (p2.x + p2.w + 5),
              e.relationType, hi, dim
            );
          } else {
            const midY = Math.round(y1 + (y2 - y1) / 2);
            drawPathD('M ' + x1 + ' ' + y1 + ' V ' + midY + ' H ' + x2 + ' V ' + (y2 - 5), e.relationType, hi, dim);
          }
        });

        // Summary node connector on Desktop -> direct horizontal line into SHK-006 left port
        graph.summaryNodes.forEach(function (sn) {
          const p1 = pos[sn.id];
          const p2 = pos[sn.targetId];
          if (!p1 || !p2) return;
          drawPathD(
            'M ' + (p1.x + p1.w) + ' ' + (p1.y + p1.h / 2) +
            ' H ' + (p2.x - 5),
            'اجازت/خلافت', false, false
          );
        });
      }

      shajraTreeBounds = { width: totalW, height: totalH };
      world.style.width = totalW + 'px';
      world.style.height = totalH + 'px';

      svg.setAttribute('width', String(totalW));
      svg.setAttribute('height', String(totalH));
      svg.setAttribute('viewBox', '0 0 ' + totalW + ' ' + totalH);
      svg.innerHTML =
        '<defs>' +
          '<marker id="arrIjazat" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#A9874F"/></marker>' +
          '<marker id="arrBayat" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#245744"/></marker>' +
          '<marker id="arrSpiritual" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#2D6A56"/></marker>' +
        '</defs>' +
        svgPaths.join('');

      const nodeHtmlParts = [];
      Object.keys(pos).forEach(function (id) {
        const p = pos[id];
        if (p.isSummary && p.summary) {
          const sn = p.summary;
          nodeHtmlParts.push(
            '<div class="shajra-name-node is-summary" role="button" tabindex="0"' +
            ' style="left:' + p.x + 'px;top:' + p.y + 'px;width:' + p.w + 'px;height:' + p.h + 'px;"' +
            ' onclick="toggleShajraConverging(\'' + escAttr(sn.targetId) + '\')">' +
              '<span class="sn-name">' + esc(sn.count + ' دیگر سلاسلِ طریقت — کھولیں') + '</span>' +
            '</div>'
          );
          return;
        }
        const s = shaykhMap[id];
        if (!s) return;
        const isCentral = id === centralId;
        const isHi = shajraHighlightedIds.has(id);
        const isDim = shajraHighlightedIds.size > 0 && !isHi;
        const isSearch = shajraSearchMatchIds.has(id);
        const hasKids = ((descChildren[id] || []).length > 0 || shajraCollapsedNodes.has(id));
        const isCollapsed = shajraCollapsedNodes.has(id);

        const cls = [
          'shajra-name-node',
          isCentral ? 'is-central' : '',
          isHi ? 'is-highlighted' : '',
          isDim ? 'is-dimmed' : '',
          isSearch ? 'is-search-match' : ''
        ].filter(Boolean).join(' ');

        const toggleBtn = hasKids
          ? '<button type="button" class="shajra-node-toggle-dot" title="' + (isCollapsed ? 'شاخ کھولیں' : 'شاخ سمیٹیں') + '" aria-label="' + (isCollapsed ? 'شاخ کھولیں' : 'شاخ سمیٹیں') + '" onclick="event.stopPropagation();toggleShajraNodeBranch(\'' + escAttr(id) + '\')">' + (isCollapsed ? '+' : '−') + '</button>'
          : '';

        nodeHtmlParts.push(
          '<div class="' + cls + '" data-shajra-id="' + escAttr(id) + '" role="button" tabindex="0"' +
          ' style="left:' + p.x + 'px;top:' + p.y + 'px;width:' + p.w + 'px;height:' + p.h + 'px;"' +
          ' onclick="openShajraNodeProfile(\'' + escAttr(id) + '\')">' +
            '<span class="sn-name">' + esc(s.fullName || id) + '</span>' +
            toggleBtn +
          '</div>'
        );
      });

      canvas.innerHTML = nodeHtmlParts.join('');
      bindShajraPanZoom_();

      if (shouldAutoFit) {
        if (isMob) {
          resetShajraView();
        } else {
          fitShajraToScreen();
        }
      } else {
        applyShajraTransform_();
      }
    }

    function renderShajraUnlinked_(list) {
      const wrap = document.getElementById('shajraUnlinkedWrap');
      const grid = document.getElementById('shajraUnlinkedGrid');
      const cnt = document.getElementById('shajraUnlinkedCount');
      if (!wrap || !grid) return;
      if (!list || !list.length) {
        wrap.classList.add('hidden');
        return;
      }
      wrap.classList.remove('hidden');
      if (cnt) cnt.textContent = list.length + ' شخصیات';
      grid.innerHTML = list.map(function (s) {
        const isMatch = shajraSearchMatchIds.has(s.shaykhId);
        return '<button type="button" class="shajra-unlinked-name-node' + (isMatch ? ' is-search-match' : '') + '"' +
          ' data-unlinked-id="' + escAttr(s.shaykhId) + '"' +
          ' onclick="openShajraNodeProfile(\'' + escAttr(s.shaykhId) + '\')">' +
          esc(s.fullName || s.shaykhId) +
        '</button>';
      }).join('');
    }

    function toggleShajraNodeBranch(id) {
      if (shajraCollapsedNodes.has(id)) shajraCollapsedNodes.delete(id);
      else shajraCollapsedNodes.add(id);
      renderShajraView(false);
    }

    function toggleShajraConverging(targetId) {
      if (shajraCollapsedConverging.has(targetId)) shajraCollapsedConverging.delete(targetId);
      else shajraCollapsedConverging.add(targetId);
      renderShajraView(true);
    }

    function expandAllShajraBranches() {
      shajraCollapsedNodes.clear();
      shajraCollapsedConverging.clear();
      renderShajraView(true);
    }

    function collapseAllShajraBranches() {
      shajraCollapsedNodes.clear();
      shajraCollapsedConverging.clear();
      if (shajraLastGraph) {
        Object.keys(shajraLastGraph.activeConvGroups || {}).forEach(function (tId) {
          shajraCollapsedConverging.add(tId);
        });
        if (shajraLastGraph.centralId && (shajraLastGraph.outEdges[shajraLastGraph.centralId] || []).length) {
          shajraCollapsedNodes.add(shajraLastGraph.centralId);
        }
      }
      renderShajraView(true);
    }

    function handleShajraSearch() {
      const q = ((document.getElementById('shajraSearchInput') || {}).value || '').trim().toLowerCase();
      shajraSearchMatchIds.clear();
      if (!q) {
        renderShajraView(false);
        return;
      }
      const shaykhs = heritagePublicData.shaykhs || [];
      const rels = heritagePublicData.shajraRelations || [];
      let firstConnectedMatch = '';

      shaykhs.forEach(function (s) {
        const hay = [s.fullName, s.laqab, s.shortBio, s.shaykhId, s.statusInOrder].join(' ').toLowerCase();
        if (hay.indexOf(q) !== -1) {
          shajraSearchMatchIds.add(s.shaykhId);
        }
      });
      rels.forEach(function (r) {
        const hay = [r.relationType, r.dateNote, r.relId].join(' ').toLowerCase();
        if (hay.indexOf(q) !== -1) {
          shajraSearchMatchIds.add(r.fromShaykhId);
          shajraSearchMatchIds.add(r.toShaykhId);
        }
      });

      if (shajraLastGraph) {
        Object.keys(shajraLastGraph.activeConvGroups || {}).forEach(function (tId) {
          const srcs = shajraLastGraph.activeConvGroups[tId] || [];
          if (srcs.some(function (sid) { return shajraSearchMatchIds.has(sid); })) {
            shajraCollapsedConverging.delete(tId);
          }
        });
        shajraCollapsedNodes.clear();
      }

      renderShajraView(false);

      shajraSearchMatchIds.forEach(function (id) {
        if (!firstConnectedMatch && document.querySelector('[data-shajra-id="' + id + '"]')) {
          firstConnectedMatch = id;
        }
      });
      if (firstConnectedMatch) {
        const el = document.querySelector('[data-shajra-id="' + firstConnectedMatch + '"]');
        const vp = document.getElementById('shajraViewport');
        if (el && vp && vp.clientWidth > 0) {
          const dims = getShajraNodeDims_();
          const nx = parseFloat(el.style.left) + dims.w / 2;
          const ny = parseFloat(el.style.top) + dims.h / 2;
          shajraPanX = (vp.clientWidth / 2) - nx * shajraZoom;
          shajraPanY = (vp.clientHeight / 2) - ny * shajraZoom;
          applyShajraTransform_();
        }
      }
    }

    function clearShajraHighlights() {
      shajraHighlightedIds.clear();
      shajraSearchMatchIds.clear();
      const inp = document.getElementById('shajraSearchInput');
      if (inp) inp.value = '';
      renderShajraView(true);
    }

    function openShajraNodeProfile(shaykhId) {
      const shaykhMap = {};
      const refMap = {};
      (heritagePublicData.shaykhs || []).forEach(function (s) { shaykhMap[s.shaykhId] = s; });
      (heritagePublicData.references || []).forEach(function (rf) { refMap[rf.refId] = rf; });
      const s = shaykhMap[shaykhId];
      if (!s) return;

      shajraSavedView = { x: shajraPanX, y: shajraPanY, z: shajraZoom };
      shajraSelectedId = shaykhId;

      const nameEl = document.getElementById('shajraProfName');
      const laqabEl = document.getElementById('shajraProfLaqab');
      const idEl = document.getElementById('shajraProfId');
      const bodyEl = document.getElementById('shajraProfBody');
      const pathBtn = document.getElementById('shajraProfPathBtn');
      const isLinked = shajraLastGraph && shajraLastGraph.nodeIds && shajraLastGraph.nodeIds.has(shaykhId);

      if (nameEl) nameEl.textContent = s.fullName || '';
      if (laqabEl) laqabEl.textContent = isMeaningfulBioValue_(s.laqab) ? s.laqab : '';
      if (idEl) idEl.textContent = s.shaykhId || '';
      if (pathBtn) pathBtn.classList.toggle('hidden', !isLinked);

      const rels = heritagePublicData.shajraRelations || [];
      const upstream = rels.filter(function (r) { return r.toShaykhId === shaykhId && shaykhMap[r.fromShaykhId]; })
        .map(function (r) { return { shaykh: shaykhMap[r.fromShaykhId], relationType: r.relationType }; });
      const downstream = rels.filter(function (r) { return r.fromShaykhId === shaykhId && shaykhMap[r.toShaykhId]; })
        .map(function (r) { return { shaykh: shaykhMap[r.toShaykhId], relationType: r.relationType }; });

      const rIds = Array.isArray(s.refIds) ? s.refIds : [];
      const refs = rIds.map(function (rid) { return refMap[rid]; }).filter(Boolean);
      const linkedIds = Array.isArray(s.linkedBookIds) ? s.linkedBookIds : [];
      const pool = (typeof publicBooks !== 'undefined' ? publicBooks : []).concat(
        typeof qalmiBooks !== 'undefined' ? qalmiBooks : [],
        typeof nonSilsilaBooks !== 'undefined' ? nonSilsilaBooks : []
      );
      const linkedBooks = pool.filter(function (b) {
        return linkedIds.indexOf(b.bookId || b.id || '') !== -1;
      });

      if (bodyEl) {
        bodyEl.innerHTML = buildDynamicBiographyHtml_(s, {
          showHeader: false,
          upstream: upstream,
          downstream: downstream,
          linkedBooks: linkedBooks,
          references: refs,
          onSelectShaykhFn: 'openShajraNodeProfile'
        });
      }

      const panel = document.getElementById('shajraProfilePanel');
      if (panel) panel.classList.add('open');
    }

    function closeShajraProfilePanel() {
      const panel = document.getElementById('shajraProfilePanel');
      if (panel) panel.classList.remove('open');
      if (shajraSavedView) {
        shajraPanX = shajraSavedView.panX;
        shajraPanY = shajraSavedView.panY;
        shajraZoom = shajraSavedView.zoom;
        applyShajraTransform_();
      }
    }

    function openFullProfileFromShajra() {
      if (shajraSelectedId && typeof openShaykhProfile === 'function') {
        openShaykhProfile(shajraSelectedId);
      }
    }

    function highlightShajraSelectedPath() {
      if (!shajraSelectedId || !shajraLastGraph) return;
      const hi = new Set([shajraSelectedId]);
      const qUp = [shajraSelectedId];
      while (qUp.length) {
        const cur = qUp.shift();
        (shajraLastGraph.inEdges[cur] || []).forEach(function (r) {
          if (!hi.has(r.fromShaykhId)) {
            hi.add(r.fromShaykhId);
            qUp.push(r.fromShaykhId);
          }
        });
      }
      Object.keys(shajraLastGraph.activeConvGroups || {}).forEach(function (tId) {
        const srcs = shajraLastGraph.activeConvGroups[tId] || [];
        if (srcs.some(function (sid) { return hi.has(sid); })) {
          shajraCollapsedConverging.delete(tId);
        }
      });
      shajraHighlightedIds = hi;
      renderShajraView(true);
    }

    function printShajraTree() {
      closeShajraProfilePanel();
      document.body.classList.add('printing-shajra');
      window.print();
      setTimeout(function () { document.body.classList.remove('printing-shajra'); }, 400);
    }

    function switchHeritageAdminTab(sub) {
      ['intro', 'shaykhs', 'shajra', 'refs', 'catalog', 'persons', 'manuscripts', 'malfuzat'].forEach(function (s) {
        const el = document.getElementById('hadm-' + s);
        if (el) el.classList.toggle('hidden', s !== sub);
      });
    }

    function loadAdminHeritageData() {
      if (!IS_GAS || !sessionToken) return;
      google.script.run
        .withSuccessHandler(function (res) {
          if (res && res.ok) {
            heritageAdminData = res;
            renderAdminHeritageLists();
          }
        })
        .withFailureHandler(function (err) {
          showToast((err && err.message) || 'تاریخی مواد حاصل نہیں کیا جا سکا۔');
        })
        .adminGetHeritageData(sessionToken);
    }

    function renderAdminHeritageLists() {
      const iList = document.getElementById('admIntroList');
      if (iList) {
        iList.innerHTML = (heritageAdminData.introSections || []).map(function (s) {
          return '<button type="button" class="hadm-item" onclick="editIntroItem(\'' + escAttr(s.sectionId) + '\')">' +
            '<strong>' + esc(s.orderNo + '۔ ' + s.heading) + '</strong>' +
            '<div style="font-size:13px;color:var(--text-muted);">' + esc(s.sectionId + ' | ' + s.status) + '</div></button>';
        }).join('') || '<div style="color:var(--text-muted);">کوئی باب نہیں</div>';
      }
      const sList = document.getElementById('admShaykhList');
      if (sList) {
        sList.innerHTML = (heritageAdminData.shaykhs || []).map(function (s) {
          return '<button type="button" class="hadm-item" onclick="editShaykhItem(\'' + escAttr(s.shaykhId) + '\')">' +
            '<strong>' + esc(s.fullName) + '</strong>' +
            '<div style="font-size:13px;color:var(--text-muted);">' + esc(s.shaykhId + ' | ' + s.status) + '</div></button>';
        }).join('') || '<div style="color:var(--text-muted);">کوئی تذکرہ نہیں</div>';
      }
      const opts = '<option value="">منتخب کریں...</option>' + (heritageAdminData.shaykhs || []).map(function (s) {
        return '<option value="' + escAttr(s.shaykhId) + '">' + esc(s.fullName + ' (' + s.shaykhId + ')') + '</option>';
      }).join('');
      const fSel = document.getElementById('edRelFrom');
      const tSel = document.getElementById('edRelTo');
      if (fSel) fSel.innerHTML = opts;
      if (tSel) tSel.innerHTML = opts;

      const rList = document.getElementById('admShajraList');
      if (rList) {
        const sm = {};
        (heritageAdminData.shaykhs || []).forEach(function (s) { sm[s.shaykhId] = s.fullName; });
        rList.innerHTML = (heritageAdminData.shajraRelations || []).map(function (r) {
          return '<button type="button" class="hadm-item" onclick="editShajraItem(\'' + escAttr(r.relId) + '\')">' +
            '<strong>' + esc(sm[r.fromShaykhId] || r.fromShaykhId) + ' <svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:middle;"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg> ' + esc(sm[r.toShaykhId] || r.toShaykhId) + '</strong>' +
            '<div style="font-size:13px;color:var(--text-muted);">' + esc(r.relationType + ' | ' + (r.verified ? 'تصدیق شدہ' : 'غیر تصدیق شدہ') + ' | ' + r.status) + '</div></button>';
        }).join('') || '<div style="color:var(--text-muted);">کوئی ربط نہیں</div>';
      }
      const refList = document.getElementById('admRefList');
      if (refList) {
        refList.innerHTML = (heritageAdminData.references || []).map(function (r) {
          return '<button type="button" class="hadm-item" onclick="editRefItem(\'' + escAttr(r.refId) + '\')">' +
            '<strong>' + esc(r.title) + '</strong>' +
            '<div style="font-size:13px;color:var(--text-muted);">' + esc(r.refId + ' | ' + r.status) + '</div></button>';
        }).join('') || '<div style="color:var(--text-muted);">کوئی حوالہ نہیں</div>';
      }
    }

    function resetIntroEditor() {
      ['edIntroId', 'edIntroHeading', 'edIntroDate', 'edIntroRefs', 'edIntroBody', 'edIntroQuote'].forEach(function (id) {
        const el = document.getElementById(id); if (el) el.value = '';
      });
      document.getElementById('edIntroOrder').value = (heritageAdminData.introSections || []).length + 1;
      document.getElementById('edIntroStatus').value = 'مسودہ';
      document.getElementById('edIntroPreview').classList.add('hidden');
    }

    function editIntroItem(id) {
      const s = (heritageAdminData.introSections || []).find(function (x) { return x.sectionId === id; });
      if (!s) return;
      document.getElementById('edIntroId').value = s.sectionId;
      document.getElementById('edIntroHeading').value = s.heading;
      document.getElementById('edIntroOrder').value = s.orderNo;
      document.getElementById('edIntroStatus').value = s.status;
      document.getElementById('edIntroDate').value = s.historicalDate || '';
      document.getElementById('edIntroRefs').value = (s.refIds || []).join(', ');
      document.getElementById('edIntroBody').value = s.bodyUrdu || '';
      document.getElementById('edIntroQuote').value = s.quoteText || '';
    }

    function previewIntroDraft() {
      const box = document.getElementById('edIntroPreview');
      if (!box) return;
      box.classList.remove('hidden');
      box.innerHTML = '<h4 style="color:var(--primary);margin:0 0 6px;">' + esc(document.getElementById('edIntroHeading').value) + '</h4>' +
        '<div class="intro-body">' + esc(document.getElementById('edIntroBody').value) + '</div>' +
        (document.getElementById('edIntroQuote').value ? '<blockquote class="intro-quote">' + esc(document.getElementById('edIntroQuote').value) + '</blockquote>' : '');
    }

    function saveIntroFromAdmin() {
      const payload = {
        sectionId: document.getElementById('edIntroId').value.trim(),
        heading: document.getElementById('edIntroHeading').value.trim(),
        orderNo: Number(document.getElementById('edIntroOrder').value) || 1,
        status: document.getElementById('edIntroStatus').value,
        historicalDate: document.getElementById('edIntroDate').value.trim(),
        refIds: document.getElementById('edIntroRefs').value.trim(),
        bodyUrdu: document.getElementById('edIntroBody').value,
        quoteText: document.getElementById('edIntroQuote').value
      };
      google.script.run
        .withSuccessHandler(function (res) {
          showAlert('admIntroAlert', res.message || 'محفوظ ہو گیا۔', res.ok ? 'success' : 'error');
          if (res.ok) { loadAdminHeritageData(); ensureHeritageLoaded(true); }
        })
        .withFailureHandler(function (e) { showAlert('admIntroAlert', e.message || 'خرابی پیش آئی۔', 'error'); })
        .adminSaveIntroSection(sessionToken, payload);
    }

    function deleteIntroFromAdmin() {
      const id = document.getElementById('edIntroId').value.trim();
      if (!id) return;
      google.script.run
        .withSuccessHandler(function (res) {
          showAlert('admIntroAlert', res.message || 'آرکائیو ہو گیا۔', res.ok ? 'success' : 'error');
          if (res.ok) { resetIntroEditor(); loadAdminHeritageData(); ensureHeritageLoaded(true); }
        })
        .adminDeleteIntroSection(sessionToken, id);
    }

    function resetShaykhEditor() {
      ['edShkId','edShkName','edShkLaqab','edShkShort','edShkBirthDate','edShkBirthPlace','edShkDeathDate','edShkDeathPlace','edShkBg','edShkEdu','edShkTeachers','edShkBayat','edShkChar','edShkServ','edShkTeach','edShkWorks','edShkKhulafa','edShkStatusOrder','edShkAuthorKey','edShkRefs'].forEach(function (id) {
        const el = document.getElementById(id); if (el) el.value = '';
      });
      document.getElementById('edShkOrder').value = (heritageAdminData.shaykhs || []).length + 1;
      document.getElementById('edShkStatus').value = 'مسودہ';
    }

    function editShaykhItem(id) {
      const s = (heritageAdminData.shaykhs || []).find(function (x) { return x.shaykhId === id; });
      if (!s) return;
      document.getElementById('edShkId').value = s.shaykhId;
      document.getElementById('edShkName').value = s.fullName;
      document.getElementById('edShkLaqab').value = s.laqab;
      document.getElementById('edShkOrder').value = s.orderNo;
      document.getElementById('edShkStatus').value = s.status;
      document.getElementById('edShkShort').value = s.shortBio;
      document.getElementById('edShkBirthDate').value = s.birthDate;
      document.getElementById('edShkBirthPlace').value = s.birthPlace;
      document.getElementById('edShkDeathDate').value = s.deathDate;
      document.getElementById('edShkDeathPlace').value = s.deathPlace;
      document.getElementById('edShkBg').value = s.background;
      document.getElementById('edShkEdu').value = s.education;
      document.getElementById('edShkTeachers').value = s.teachers;
      document.getElementById('edShkBayat').value = s.bayatIjazat;
      document.getElementById('edShkChar').value = s.character;
      document.getElementById('edShkServ').value = s.services;
      document.getElementById('edShkTeach').value = s.teachings;
      document.getElementById('edShkWorks').value = s.works;
      document.getElementById('edShkKhulafa').value = s.khulafa;
      document.getElementById('edShkStatusOrder').value = s.statusInOrder;
      document.getElementById('edShkAuthorKey').value = s.linkedAuthorKey;
      document.getElementById('edShkRefs').value = (s.refIds || []).join(', ');
    }

    function saveShaykhFromAdmin() {
      const payload = {
        shaykhId: document.getElementById('edShkId').value.trim(),
        fullName: document.getElementById('edShkName').value.trim(),
        laqab: document.getElementById('edShkLaqab').value.trim(),
        orderNo: Number(document.getElementById('edShkOrder').value) || 1,
        status: document.getElementById('edShkStatus').value,
        shortBio: document.getElementById('edShkShort').value.trim(),
        birthDate: document.getElementById('edShkBirthDate').value.trim(),
        birthPlace: document.getElementById('edShkBirthPlace').value.trim(),
        deathDate: document.getElementById('edShkDeathDate').value.trim(),
        deathPlace: document.getElementById('edShkDeathPlace').value.trim(),
        background: document.getElementById('edShkBg').value,
        education: document.getElementById('edShkEdu').value,
        teachers: document.getElementById('edShkTeachers').value,
        bayatIjazat: document.getElementById('edShkBayat').value,
        character: document.getElementById('edShkChar').value,
        services: document.getElementById('edShkServ').value,
        teachings: document.getElementById('edShkTeach').value,
        works: document.getElementById('edShkWorks').value,
        khulafa: document.getElementById('edShkKhulafa').value,
        statusInOrder: document.getElementById('edShkStatusOrder').value,
        linkedAuthorKey: document.getElementById('edShkAuthorKey').value.trim(),
        refIds: document.getElementById('edShkRefs').value.trim()
      };
      google.script.run
        .withSuccessHandler(function (res) {
          showAlert('admShaykhAlert', res.message || 'محفوظ ہو گیا۔', res.ok ? 'success' : 'error');
          if (res.ok) { loadAdminHeritageData(); ensureHeritageLoaded(true); }
        })
        .withFailureHandler(function (e) { showAlert('admShaykhAlert', e.message || 'خرابی پیش آئی۔', 'error'); })
        .adminSaveShaykh(sessionToken, payload);
    }

    function deleteShaykhFromAdmin() {
      const id = document.getElementById('edShkId').value.trim();
      if (!id) return;
      google.script.run
        .withSuccessHandler(function (res) {
          showAlert('admShaykhAlert', res.message || 'آرکائیو ہو گیا۔', res.ok ? 'success' : 'error');
          if (res.ok) { resetShaykhEditor(); loadAdminHeritageData(); ensureHeritageLoaded(true); }
        })
        .adminDeleteShaykh(sessionToken, id);
    }

    function resetShajraEditor() {
      ['edRelId', 'edRelFrom', 'edRelTo', 'edRelDate', 'edRelRefs'].forEach(function (id) {
        const el = document.getElementById(id); if (el) el.value = '';
      });
      document.getElementById('edRelType').value = 'بیعت';
      document.getElementById('edRelOrder').value = (heritageAdminData.shajraRelations || []).length + 1;
      document.getElementById('edRelVerified').value = 'ہاں';
      document.getElementById('edRelStatus').value = 'مسودہ';
    }

    function editShajraItem(id) {
      const r = (heritageAdminData.shajraRelations || []).find(function (x) { return x.relId === id; });
      if (!r) return;
      document.getElementById('edRelId').value = r.relId;
      document.getElementById('edRelFrom').value = r.fromShaykhId;
      document.getElementById('edRelTo').value = r.toShaykhId;
      document.getElementById('edRelType').value = r.relationType;
      document.getElementById('edRelOrder').value = r.orderNo;
      document.getElementById('edRelDate').value = r.dateNote || '';
      document.getElementById('edRelRefs').value = (r.refIds || []).join(', ');
      document.getElementById('edRelVerified').value = r.verified ? 'ہاں' : 'نہیں';
      document.getElementById('edRelStatus').value = r.status;
    }

    function saveShajraFromAdmin() {
      const payload = {
        relId: document.getElementById('edRelId').value.trim(),
        fromShaykhId: document.getElementById('edRelFrom').value,
        toShaykhId: document.getElementById('edRelTo').value,
        relationType: document.getElementById('edRelType').value,
        orderNo: Number(document.getElementById('edRelOrder').value) || 1,
        dateNote: document.getElementById('edRelDate').value.trim(),
        refIds: document.getElementById('edRelRefs').value.trim(),
        verified: document.getElementById('edRelVerified').value === 'ہاں',
        status: document.getElementById('edRelStatus').value
      };
      google.script.run
        .withSuccessHandler(function (res) {
          showAlert('admShajraAlert', res.message || 'محفوظ ہو گیا۔', res.ok ? 'success' : 'error');
          if (res.ok) { loadAdminHeritageData(); ensureHeritageLoaded(true); }
        })
        .withFailureHandler(function (e) { showAlert('admShajraAlert', e.message || 'خرابی پیش آئی۔', 'error'); })
        .adminSaveShajraRelation(sessionToken, payload);
    }

    function deleteShajraFromAdmin() {
      const id = document.getElementById('edRelId').value.trim();
      if (!id) return;
      google.script.run
        .withSuccessHandler(function (res) {
          showAlert('admShajraAlert', res.message || 'آرکائیو ہو گیا۔', res.ok ? 'success' : 'error');
          if (res.ok) { resetShajraEditor(); loadAdminHeritageData(); ensureHeritageLoaded(true); }
        })
        .adminDeleteShajraRelation(sessionToken, id);
    }

    function resetRefEditor() {
      ['edRefId', 'edRefTitle', 'edRefAuthor', 'edRefPub', 'edRefVol', 'edRefBookId', 'edRefNotes'].forEach(function (id) {
        const el = document.getElementById(id); if (el) el.value = '';
      });
      document.getElementById('edRefStatus').value = 'شائع';
    }

    function editRefItem(id) {
      const r = (heritageAdminData.references || []).find(function (x) { return x.refId === id; });
      if (!r) return;
      document.getElementById('edRefId').value = r.refId;
      document.getElementById('edRefTitle').value = r.title;
      document.getElementById('edRefAuthor').value = r.author;
      document.getElementById('edRefPub').value = r.publisherYear;
      document.getElementById('edRefVol').value = r.volumePage;
      document.getElementById('edRefBookId').value = r.linkedBookId;
      document.getElementById('edRefNotes').value = r.notes;
      document.getElementById('edRefStatus').value = r.status;
    }

    function saveRefFromAdmin() {
      const payload = {
        refId: document.getElementById('edRefId').value.trim(),
        title: document.getElementById('edRefTitle').value.trim(),
        author: document.getElementById('edRefAuthor').value.trim(),
        publisherYear: document.getElementById('edRefPub').value.trim(),
        volumePage: document.getElementById('edRefVol').value.trim(),
        linkedBookId: document.getElementById('edRefBookId').value.trim(),
        notes: document.getElementById('edRefNotes').value.trim(),
        status: document.getElementById('edRefStatus').value
      };
      google.script.run
        .withSuccessHandler(function (res) {
          showAlert('admRefAlert', res.message || 'محفوظ ہو گیا۔', res.ok ? 'success' : 'error');
          if (res.ok) { loadAdminHeritageData(); ensureHeritageLoaded(true); }
        })
        .withFailureHandler(function (e) { showAlert('admRefAlert', e.message || 'خرابی پیش آئی۔', 'error'); })
        .adminSaveReference(sessionToken, payload);
    }

    function deleteRefFromAdmin() {
      const id = document.getElementById('edRefId').value.trim();
      if (!id) return;
      google.script.run
        .withSuccessHandler(function (res) {
          showAlert('admRefAlert', res.message || 'آرکائیو ہو گیا۔', res.ok ? 'success' : 'error');
          if (res.ok) { resetRefEditor(); loadAdminHeritageData(); ensureHeritageLoaded(true); }
        })
        .adminDeleteReference(sessionToken, id);
    }

  
    // ==================== MASTER ARCHIVE FRONTEND & IDB DELTA SYNC (V2) ====================
    let archiveLoaded = false;
    let archiveSyncCursor = '';
    let archiveData = {
      catalogDetails: [],
      persons: [],
      bookPersonLinks: [],
      manuscripts: [],
      malfuzat: []
    };
    let archiveAdminData = {
      catalogDetails: [],
      persons: [],
      bookPersonLinks: [],
      manuscripts: [],
      malfuzat: []
    };

    function normUrduSearch(str) {
      return String(str || '')
        .trim()
        .toLowerCase()
        .replace(/[\u064B-\u065F\u0670\u0610-\u061A]/g, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/[يیىئ]/g, 'ی')
        .replace(/[ةهہھ]/g, 'ہ')
        .replace(/[كک]/g, 'ک')
        .replace(/\s+/g, ' ');
    }

    // ---------- IndexedDB v2 Public Archive Cache (Zero tokens/passwords/admin drafts) ----------
    const ARCHIVE_IDB_NAME = 'khk_archive_db_v2';
    const ARCHIVE_IDB_STORE = 'public_archive';

    function openArchiveIdb_() {
      return new Promise(function (resolve, reject) {
        if (typeof indexedDB === 'undefined') return resolve(null);
        try {
          const req = indexedDB.open(ARCHIVE_IDB_NAME, 2);
          req.onupgradeneeded = function (e) {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(ARCHIVE_IDB_STORE)) {
              db.createObjectStore(ARCHIVE_IDB_STORE, { keyPath: 'key' });
            }
          };
          req.onsuccess = function (e) { resolve(e.target.result); };
          req.onerror = function () { resolve(null); };
        } catch (err) { resolve(null); }
      });
    }

    function readArchiveFromIdb_() {
      return openArchiveIdb_().then(function (db) {
        if (!db) return null;
        return new Promise(function (resolve) {
          try {
            const tx = db.transaction(ARCHIVE_IDB_STORE, 'readonly');
            const req = tx.objectStore(ARCHIVE_IDB_STORE).get('snapshot_v2');
            req.onsuccess = function () { resolve(req.result ? req.result.value : null); };
            req.onerror = function () { resolve(null); };
          } catch (e) { resolve(null); }
        });
      });
    }

    function writeArchiveToIdb_(snapshot) {
      return openArchiveIdb_().then(function (db) {
        if (!db) return;
        return new Promise(function (resolve) {
          try {
            const tx = db.transaction(ARCHIVE_IDB_STORE, 'readwrite');
            tx.objectStore(ARCHIVE_IDB_STORE).put({ key: 'snapshot_v2', value: snapshot });
            tx.oncomplete = function () { resolve(true); };
            tx.onerror = function () { resolve(false); };
          } catch (e) { resolve(false); }
        });
      });
    }

    function mergeDeltaList_(existing, pack, idKey) {
      const map = {};
      (existing || []).forEach(function (item) {
        if (item && item[idKey]) map[item[idKey]] = item;
      });
      ((pack && pack.deletedIds) || []).forEach(function (did) {
        delete map[did];
      });
      ((pack && pack.upserts) || []).forEach(function (item) {
        if (item && item[idKey]) map[item[idKey]] = item;
      });
      return Object.keys(map).map(function (k) { return map[k]; });
    }

    function ensureArchiveSynced(retryCount) {
      const attempt = retryCount || 0;
      if (!archiveLoaded) {
        readArchiveFromIdb_().then(function (cached) {
          if (cached && cached.schemaVersion === '2.0') {
            archiveSyncCursor = cached.cursor || '';
            archiveData = cached.data || archiveData;
            renderAllArchiveViews();
          }
          runArchiveDeltaFetch_(attempt);
        });
      } else {
        renderAllArchiveViews();
      }
    }

    function runArchiveDeltaFetch_(attempt) {
      if (!IS_GAS || !sessionToken) {
        archiveLoaded = true;
        renderAllArchiveViews();
        return;
      }
      google.script.run
        .withSuccessHandler(function (res) {
          if (!res || !res.ok) return;
          archiveLoaded = true;
          if (res.mode === 'full') {
            archiveData = {
              catalogDetails: (res.catalog && res.catalog.upserts) || [],
              persons: (res.persons && res.persons.upserts) || [],
              bookPersonLinks: (res.bookPersonLinks && res.bookPersonLinks.upserts) || [],
              manuscripts: (res.manuscripts && res.manuscripts.upserts) || [],
              malfuzat: (res.malfuzat && res.malfuzat.upserts) || []
            };
          } else if (res.mode === 'delta') {
            archiveData.catalogDetails = mergeDeltaList_(archiveData.catalogDetails, res.catalog, 'bookId');
            archiveData.persons = mergeDeltaList_(archiveData.persons, res.persons, 'personId');
            archiveData.bookPersonLinks = mergeDeltaList_(archiveData.bookPersonLinks, res.bookPersonLinks, 'linkId');
            archiveData.manuscripts = mergeDeltaList_(archiveData.manuscripts, res.manuscripts, 'manuscriptId');
            archiveData.malfuzat = mergeDeltaList_(archiveData.malfuzat, res.malfuzat, 'malfuzId');
          }
          if (res.heritage && res.heritage.ok) {
            heritagePublicData = res.heritage;
            heritageLoaded = true;
          }
          archiveSyncCursor = res.cursor || archiveSyncCursor;
          writeArchiveToIdb_({
            schemaVersion: res.schemaVersion || '2.0',
            cursor: archiveSyncCursor,
            lastSyncedAt: res.syncedAt || new Date().toISOString(),
            data: archiveData
          });
          renderAllArchiveViews();
        })
        .withFailureHandler(function () {
          if (attempt < 1) {
            setTimeout(function () { runArchiveDeltaFetch_(attempt + 1); }, 1800);
          }
        })
        .getArchiveDelta(sessionToken, archiveSyncCursor);
    }

    function renderAllArchiveViews() {
      renderHomeThematicCollections();
      renderAuthorsDirectory();
      renderMalfuzatView();
      renderQalmiCatalogCards();
      if (typeof renderAllHeritageViews === 'function') renderAllHeritageViews();
    }

    // ---------- Phase 2: Homepage Thematic Collections & Global Archive Search ----------
    const THEMATIC_COLLECTIONS_ = [
      { key: 'تصوف', title: 'تصوف و سلوک', desc: 'بنیادی کتبِ تصوف و احسان', action: 'library', query: 'تصوف' },
      { key: 'ملفوظات', title: 'ملفوظات و مجالس', desc: 'اکابر مشائخ کے ملفوظات', action: 'malfuzat', query: 'ملفوظات' },
      { key: 'مکتوبات', title: 'مکتوباتِ مشائخ', desc: 'روحانی و اصلاحی خطوط', action: 'library', query: 'مکتوبات' },
      { key: 'تذکرہ', title: 'تذکرے و سوانح', desc: 'احوالِ اولیاء و مشائخ', action: 'mashayikh', query: '' },
      { key: 'اوراد', title: 'اوراد و وظائف', desc: 'معمولات اور اذکار', action: 'library', query: 'اوراد' },
      { key: 'قلمی', title: 'قلمی مخطوطات', desc: 'نادر و قدیم مخطوطات', action: 'qalmi', query: '' }
    ];

    function renderHomeThematicCollections() {
      const wrap = document.getElementById('homeThematicCollections');
      if (!wrap) return;
      const books = ((typeof allBooks !== 'undefined' && Array.isArray(allBooks)) ? allBooks : []).concat(publicBooks, qalmiBooks, nonSilsilaBooks);
      wrap.innerHTML = THEMATIC_COLLECTIONS_.map(function (c) {
        let cntText = c.desc;
        if (c.key === 'قلمی') {
          const qCnt = books.filter(function (b) { return b.type === 'قلمی'; }).length;
          cntText = qCnt + ' مخطوطات';
        } else if (c.key === 'ملفوظات') {
          const mCnt = (archiveData.malfuzat || []).length;
          cntText = mCnt ? (mCnt + ' اندراجات') : c.desc;
        }
        return '<button type="button" class="thematic-tile" onclick="openThematicCollection(\'' + escAttr(c.action) + '\',\'' + escAttr(c.query) + '\')">' +
          '<span class="thematic-tile-title">' + esc(c.title) + '</span>' +
          '<span class="thematic-tile-count">' + esc(cntText) + '</span>' +
        '</button>';
      }).join('');
    }

    function openThematicCollection(action, query) {
      if (action === 'malfuzat') {
        switchTab('malfuzat');
        return;
      }
      if (action === 'mashayikh') {
        switchTab('mashayikh');
        return;
      }
      if (action === 'qalmi') {
        switchTab('qalmi');
        return;
      }
      switchTab('library');
      const sInp = document.getElementById('searchInput');
      if (sInp) {
        sInp.value = query || '';
        if (typeof renderLibrary === 'function') renderLibrary();
      }
    }

    function runGlobalArchiveSearch(rawQuery) {
      const box = document.getElementById('globalSearchResults');
      if (!box) return;
      const q = normUrduSearch(rawQuery);
      if (!q || q.length < 2) {
        box.classList.add('hidden');
        box.innerHTML = '';
        return;
      }

      const catMap = {};
      (archiveData.catalogDetails || []).forEach(function (c) { catMap[c.bookId] = c; });

      const books = ((typeof allBooks !== 'undefined' && Array.isArray(allBooks)) ? allBooks : []).filter(function (b) {
        const bid = b.bookId || b.id || '';
        const cat = catMap[bid] || {};
        const hay = normUrduSearch([
          b.title, b.author, b.century, bid,
          cat.altTitle, cat.adadAam, cat.adadKhas, cat.callNumber, cat.subject, cat.editor, cat.translator, cat.researcher
        ].join(' '));
        return hay.indexOf(q) !== -1;
      }).slice(0, 6);

      const authors = buildUnifiedAuthorsList_().filter(function (a) {
        return normUrduSearch([a.fullName, a.laqab, a.century, a.otherRoles].join(' ')).indexOf(q) !== -1;
      }).slice(0, 5);

      const shaykhs = ((heritagePublicData && heritagePublicData.shaykhs) || []).filter(function (s) {
        return normUrduSearch([s.fullName, s.laqab, s.shortBio, s.works].join(' ')).indexOf(q) !== -1;
      }).slice(0, 5);

      const malfuzat = (archiveData.malfuzat || []).filter(function (m) {
        return normUrduSearch([m.title, m.body, m.topic, m.kind].join(' ')).indexOf(q) !== -1;
      }).slice(0, 4);

      const manuscripts = (archiveData.manuscripts || []).filter(function (ms) {
        return normUrduSearch([ms.origTitle, ms.scribe, ms.subject, ms.manuscriptId].join(' ')).indexOf(q) !== -1;
      }).slice(0, 4);

      const total = books.length + authors.length + shaykhs.length + malfuzat.length + manuscripts.length;
      if (!total) {
        box.classList.remove('hidden');
        box.innerHTML = '<p style="color:var(--text-muted);margin:0;">کوئی نتیجہ نہیں ملا۔</p>';
        return;
      }

      let out = '<div class="sec-head" style="margin-bottom:10px;"><h3 style="margin:0;color:var(--primary);">جامع تلاش کے نتائج (' + total + ')</h3>' +
        '<button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById(\'globalSearchResults\').classList.add(\'hidden\')">بند کریں</button></div>';

      if (books.length) {
        out += '<div class="global-search-group"><h4>کتب خانہ</h4><div class="global-search-list">' +
          books.map(function (b) {
            const bid = b.bookId || b.id || '';
            return '<button type="button" class="global-search-item" onclick="openBookDetail(\'' + escAttr(bid) + '\')">' +
              '<span><strong>' + esc(b.title) + '</strong> — ' + esc(b.author || '') + '</span>' +
              '<span class="badge font-latin">' + esc(bid) + '</span></button>';
          }).join('') + '</div></div>';
      }
      if (authors.length) {
        out += '<div class="global-search-group"><h4>مصنفین و شخصیات</h4><div class="global-search-list">' +
          authors.map(function (a) {
            return '<button type="button" class="global-search-item" onclick="openAuthorProfile(\'' + escAttr(a.key) + '\')">' +
              '<span><strong>' + esc(a.fullName) + '</strong></span>' +
              '<span class="badge">' + esc(a.bookCount + ' کتب') + '</span></button>';
          }).join('') + '</div></div>';
      }
      if (shaykhs.length) {
        out += '<div class="global-search-group"><h4>مشائخ و اکابر</h4><div class="global-search-list">' +
          shaykhs.map(function (s) {
            return '<button type="button" class="global-search-item" onclick="openShaykhProfile(\'' + escAttr(s.shaykhId) + '\')">' +
              '<span><strong>' + esc(s.fullName) + '</strong></span>' +
              '<span class="badge">' + esc(s.laqab || 'احوال') + '</span></button>';
          }).join('') + '</div></div>';
      }
      if (malfuzat.length) {
        out += '<div class="global-search-group"><h4>ملفوظات و تعلیمات</h4><div class="global-search-list">' +
          malfuzat.map(function (m) {
            return '<button type="button" class="global-search-item" onclick="switchTab(\'malfuzat\')">' +
              '<span><strong>' + esc(m.title) + '</strong></span>' +
              '<span class="badge">' + esc(m.kind) + '</span></button>';
          }).join('') + '</div></div>';
      }
      if (manuscripts.length) {
        out += '<div class="global-search-group"><h4>قلمی مخطوطات</h4><div class="global-search-list">' +
          manuscripts.map(function (ms) {
            return '<button type="button" class="global-search-item" onclick="switchTab(\'qalmi\')">' +
              '<span><strong>' + esc(ms.origTitle) + '</strong></span>' +
              '<span class="badge font-latin">' + esc(ms.manuscriptId) + '</span></button>';
          }).join('') + '</div></div>';
      }

      box.innerHTML = out;
      box.classList.remove('hidden');
    }

    // ---------- Phase 3: Individual Book Detail Page (Rekhta + Nadwa Catalog Style) ----------
    function openBookDetail(bookId) {
      const books = (typeof allBooks !== 'undefined' && Array.isArray(allBooks)) ? allBooks : [];
      const book = books.find(function (b) { return (b.bookId || b.id) === bookId; });
      if (!book) return;
      switchTab('library');
      const grid = document.getElementById('booksGrid');
      const view = document.getElementById('bookDetailView');
      const body = document.getElementById('bookDetailContent');
      if (grid) grid.classList.add('hidden');
      if (view) view.classList.remove('hidden');
      if (!body) return;

      const bid = book.bookId || book.id || '';
      const cat = (archiveData.catalogDetails || []).find(function (c) { return c.bookId === bid; }) || {};
      const links = (archiveData.bookPersonLinks || []).filter(function (l) { return l.bookId === bid; });
      const perMap = {};
      (archiveData.persons || []).forEach(function (p) { perMap[p.personId] = p; });
      const refsMap = buildRefsMap_((heritagePublicData && heritagePublicData.references) || []);

      const metaRows = [
        ['Book ID', bid, true],
        ['اندراج نمبر (عددِ عام)', cat.adadAam, true],
        ['عددِ خاص', cat.adadKhas, true],
        ['درجہ بندی نمبر', cat.callNumber, false],
        ['صدی ہجری', book.century, false],
        ['موضوع', cat.subject, false],
        ['ذیلی موضوع', cat.subSubject, false],
        ['زبان', cat.language, false],
        ['رسم الخط', cat.script, false],
        ['صفحات', cat.pages, true],
        ['جلدوں کی تعداد', cat.volumes, true],
        ['ناشر', cat.publisher, false],
        ['مطبع', cat.press, false],
        ['مقامِ اشاعت', cat.pubPlace, false],
        ['سنِ اشاعت', cat.pubYear, false],
        ['کتاب کی نوعیت', cat.bookKind || (book.type === 'قلمی' ? 'مخطوطہ' : 'مطبوعہ'), false],
        ['مرتب', cat.editor, false],
        ['مترجم', cat.translator, false],
        ['محقق', cat.researcher, false]
      ].filter(function (m) { return m[1] && String(m[1]).trim(); });

      const linkedPersonsHtml = links.map(function (l) {
        const p = perMap[l.personId];
        if (!p) return '';
        return '<button type="button" class="btn btn-outline btn-sm" onclick="openAuthorProfile(\'' + escAttr(p.personId) + '\')">' +
          esc(p.fullName) + ' (' + esc(l.roleType) + ')</button>';
      }).filter(Boolean).join(' ');

      const shaykhLinkHtml = cat.relatedShaykhId
        ? '<button type="button" class="btn btn-outline btn-sm" onclick="openShaykhProfile(\'' + escAttr(cat.relatedShaykhId) + '\')">متعلقہ بزرگ کا تذکرہ دیکھیں</button>'
        : '';

      const sameAuthorBooks = books.filter(function (b) {
        const obid = b.bookId || b.id;
        return obid !== bid && b.author && book.author && normUrduSearch(b.author) === normUrduSearch(book.author);
      }).slice(0, 6);

      const relatedBooks = books.filter(function (b) {
        const obid = b.bookId || b.id;
        return obid !== bid && b.century === book.century && normUrduSearch(b.author) !== normUrduSearch(book.author);
      }).slice(0, 6);

      const linkedMs = (archiveData.manuscripts || []).filter(function (ms) { return ms.bookId === bid; });
      const refsHtml = (cat.refIds || []).map(function (rid) {
        const r = refsMap[rid];
        if (!r) return '';
        return '<li>' + esc(r.title) + (r.author ? ' — ' + esc(r.author) : '') + (r.volumePage ? ' (' + esc(r.volumePage) + ')' : '') + '</li>';
      }).filter(Boolean).join('');

      body.innerHTML =
        '<div class="book-detail-header">' +
          '<div class="book-cover-plate" aria-hidden="true">' +
            '<div style="font-size:12px;opacity:0.85;">کتبِ سلسلہ حضوریہ کمالیہ</div>' +
            '<div class="book-cover-plate-title">' + esc(book.title) + '</div>' +
            '<div class="book-cover-plate-author">' + esc(book.author || '') + '</div>' +
          '</div>' +
          '<div style="flex:1;min-width:220px;">' +
            '<h2 style="margin:0 0 6px;color:var(--primary);font-size:28px;">' + esc(book.title) + '</h2>' +
            (cat.altTitle ? '<div style="color:var(--text-muted);margin-bottom:8px;">متبادل نام: ' + esc(cat.altTitle) + '</div>' : '') +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">' +
              (book.author ? '<button type="button" class="btn btn-outline btn-sm" onclick="openAuthorProfileByName(\'' + escAttr(book.author) + '\')">مصنف: ' + esc(book.author) + '</button>' : '') +
              linkedPersonsHtml + shaykhLinkHtml +
            '</div>' +
            '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
              '<button type="button" class="btn btn-primary" onclick="openBookReader(\'' + escAttr(bid) + '\')">' +
                '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>' +
                '<span>کتاب کا آن لائن مطالعہ کریں</span></button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="catalog-meta-grid">' +
          metaRows.map(function (m) {
            return '<div class="catalog-meta-item"><span class="catalog-meta-label">' + esc(m[0]) + '</span>' +
              '<span class="catalog-meta-val' + (m[2] ? ' font-latin' : '') + '">' + esc(m[1]) + '</span></div>';
          }).join('') +
        '</div>' +
        (cat.shortDesc ? '<div class="elder-profile-sec"><h4>مختصر تعارف</h4><p>' + esc(cat.shortDesc) + '</p></div>' : '') +
        (cat.fullDesc ? '<div class="elder-profile-sec"><h4>مکمل علمی تفصیل</h4><p>' + esc(cat.fullDesc) + '</p></div>' : '') +
        (linkedMs.length ? '<div class="elder-profile-sec"><h4>منسلک قلمی مخطوطات</h4><ul>' +
          linkedMs.map(function (ms) {
            return '<li><strong>' + esc(ms.origTitle) + '</strong>' + (ms.scribe ? ' — کاتب: ' + esc(ms.scribe) : '') + (ms.copyDate ? ' (' + esc(ms.copyDate) + ')' : '') + '</li>';
          }).join('') + '</ul></div>' : '') +
        (sameAuthorBooks.length ? '<div class="elder-profile-sec"><h4>اسی مصنف کی دیگر تصانیف</h4><div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          sameAuthorBooks.map(function (b) {
            const obid = b.bookId || b.id;
            return '<button type="button" class="btn btn-outline btn-sm" onclick="openBookDetail(\'' + escAttr(obid) + '\')">' + esc(b.title) + '</button>';
          }).join('') + '</div></div>' : '') +
        (relatedBooks.length ? '<div class="elder-profile-sec"><h4>متعلقہ کتب (ہم عصر ذخیرہ)</h4><div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          relatedBooks.map(function (b) {
            const obid = b.bookId || b.id;
            return '<button type="button" class="btn btn-outline btn-sm" onclick="openBookDetail(\'' + escAttr(obid) + '\')">' + esc(b.title) + '</button>';
          }).join('') + '</div></div>' : '') +
        (refsHtml ? '<div class="elder-profile-sec"><h4>مستند حوالہ جات</h4><ul>' + refsHtml + '</ul></div>' : '');
    }

    function closeBookDetail() {
      const grid = document.getElementById('booksGrid');
      const view = document.getElementById('bookDetailView');
      if (view) view.classList.add('hidden');
      if (grid) grid.classList.remove('hidden');
    }

    // ---------- Phase 4: Unified Persons & Authors Directory (Zero Duplicates) ----------
    function buildUnifiedAuthorsList_() {
      const map = {};
      const books = (typeof allBooks !== 'undefined' && Array.isArray(allBooks)) ? allBooks : [];

      // 1. Seed from Master Persons sheet (published)
      (archiveData.persons || []).forEach(function (p) {
        const nk = normUrduSearch(p.fullName);
        if (!nk) return;
        map[nk] = {
          key: p.personId,
          personId: p.personId,
          fullName: p.fullName,
          laqab: p.laqab || '',
          century: p.century || '',
          isShaykh: !!p.isShaykh,
          isAuthor: !!p.isAuthor,
          otherRoles: p.otherRoles || '',
          shaykhId: p.shaykhId || '',
          shortBio: p.shortBio || '',
          birthDate: p.birthDate || '',
          deathDate: p.deathDate || '',
          location: p.location || '',
          refIds: p.refIds || [],
          books: []
        };
      });

      // 2. Link explicit Book-Person Links
      const perById = {};
      Object.keys(map).forEach(function (k) { perById[map[k].personId] = map[k]; });
      const bookById = {};
      books.forEach(function (b) { bookById[b.bookId || b.id] = b; });

      (archiveData.bookPersonLinks || []).forEach(function (l) {
        const per = perById[l.personId];
        const bk = bookById[l.bookId];
        if (per && bk) {
          if (!per.books.some(function (x) { return (x.bookId || x.id) === (bk.bookId || bk.id); })) {
            per.books.push(bk);
          }
        }
      });

      // 3. Auto-index authors from existing 653 books without creating duplicates
      books.forEach(function (b) {
        const name = String(b.author || '').trim();
        if (!name) return;
        const nk = normUrduSearch(name);
        if (!map[nk]) {
          map[nk] = {
            key: 'AUTO:' + nk,
            personId: '',
            fullName: name,
            laqab: '',
            century: b.century || '',
            isShaykh: false,
            isAuthor: true,
            otherRoles: '',
            shaykhId: '',
            shortBio: '',
            birthDate: '',
            deathDate: '',
            location: '',
            refIds: [],
            books: []
          };
        }
        if (!map[nk].books.some(function (x) { return (x.bookId || x.id) === (b.bookId || b.id); })) {
          map[nk].books.push(b);
        }
      });

      return Object.keys(map).map(function (k) {
        const a = map[k];
        a.bookCount = a.books.length;
        return a;
      }).sort(function (a, b) { return b.bookCount - a.bookCount; });
    }

    function renderAuthorsDirectory() {
      const grid = document.getElementById('authorsCardsGrid');
      const badge = document.getElementById('authorsCountBadge');
      if (!grid) return;
      const q = normUrduSearch(((document.getElementById('authorsSearchInput') || {}).value) || '');
      const roleF = ((document.getElementById('authorsRoleFilter') || {}).value) || '';

      const list = buildUnifiedAuthorsList_().filter(function (a) {
        if (roleF === 'author' && !a.isAuthor) return false;
        if (roleF === 'shaykh' && !a.isShaykh) return false;
        if (roleF === 'other' && !a.otherRoles) return false;
        if (!q) return true;
        return normUrduSearch([a.fullName, a.laqab, a.century, a.otherRoles, a.shortBio].join(' ')).indexOf(q) !== -1;
      });

      if (badge) badge.textContent = list.length + ' مصنفین';
      if (!list.length) {
        grid.innerHTML = '<div class="card"><p style="color:var(--text-muted);">کوئی مصنف یا شخصیت نہیں ملی۔</p></div>';
        return;
      }

      grid.innerHTML = list.map(function (a) {
        const roleTags = [
          a.isAuthor ? 'مصنف' : '',
          a.isShaykh ? 'مشائخِ سلسلہ' : '',
          a.otherRoles || ''
        ].filter(Boolean).join(' | ');
        return '<article class="elder-card">' +
          '<div class="elder-card-top">' +
            '<div class="heritage-medallion" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></div>' +
            '<div><h3>' + esc(a.fullName) + '</h3>' +
            (a.laqab ? '<div class="elder-laqab">' + esc(a.laqab) + '</div>' : '') + '</div>' +
          '</div>' +
          '<div class="elder-meta-pills">' +
            (roleTags ? '<span class="badge">' + esc(roleTags) + '</span>' : '') +
            '<span class="badge">' + esc(a.bookCount + ' تصانیف') + '</span>' +
            (a.century ? '<span class="badge">' + esc(a.century) + '</span>' : '') +
          '</div>' +
          (a.shortBio ? '<p style="color:var(--text-muted);font-size:15px;margin:6px 0;">' + esc(a.shortBio) + '</p>' : '') +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;">' +
            '<button type="button" class="btn btn-primary btn-sm" onclick="openAuthorProfile(\'' + escAttr(a.key) + '\')">تعارف اور کتب دیکھیں</button>' +
            (a.shaykhId ? '<button type="button" class="btn btn-outline btn-sm" onclick="openShaykhProfile(\'' + escAttr(a.shaykhId) + '\')">احوالِ مشائخ</button>' : '') +
          '</div>' +
        '</article>';
      }).join('');
    }

    function openAuthorProfileByName(name) {
      const nk = normUrduSearch(name);
      const found = buildUnifiedAuthorsList_().find(function (a) { return normUrduSearch(a.fullName) === nk; });
      if (found) openAuthorProfile(found.key);
    }

    function openAuthorProfile(key) {
      switchTab('authors');
      const found = buildUnifiedAuthorsList_().find(function (a) { return a.key === key || a.personId === key; });
      if (!found) return;
      const dir = document.getElementById('authorsDirectoryView');
      const prof = document.getElementById('authorProfileView');
      const body = document.getElementById('authorProfileContent');
      if (dir) dir.classList.add('hidden');
      if (prof) prof.classList.remove('hidden');
      if (!body) return;

      const refsMap = buildRefsMap_((heritagePublicData && heritagePublicData.references) || []);
      const refsHtml = (found.refIds || []).map(function (rid) {
        const r = refsMap[rid];
        if (!r) return '';
        return '<li>' + esc(r.title) + (r.author ? ' — ' + esc(r.author) : '') + '</li>';
      }).filter(Boolean).join('');

      body.innerHTML =
        '<div class="elder-card-top">' +
          '<div class="heritage-medallion" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></div>' +
          '<div><h2 style="margin:0;color:var(--primary);font-size:28px;">' + esc(found.fullName) + '</h2>' +
          (found.laqab ? '<div class="elder-laqab">' + esc(found.laqab) + '</div>' : '') + '</div>' +
        '</div>' +
        '<div class="elder-meta-pills">' +
          (found.century ? '<span class="badge">' + esc(found.century) + '</span>' : '') +
          (found.birthDate ? '<span class="badge">ولادت: ' + esc(found.birthDate) + '</span>' : '') +
          (found.deathDate ? '<span class="badge">وفات: ' + esc(found.deathDate) + '</span>' : '') +
          (found.location ? '<span class="badge">مقام: ' + esc(found.location) + '</span>' : '') +
        '</div>' +
        (found.shaykhId ? '<div style="margin:12px 0;"><button type="button" class="btn btn-primary btn-sm" onclick="openShaykhProfile(\'' + escAttr(found.shaykhId) + '\')">حالاتِ زندگی اور شجرۂ طریقت دیکھیں</button></div>' : '') +
        (found.shortBio ? '<div class="elder-profile-sec"><h4>تعارف</h4><p>' + esc(found.shortBio) + '</p></div>' : '') +
        '<div class="elder-profile-sec"><h4>مکتبے میں دستیاب تصانیف (' + found.books.length + ')</h4>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          found.books.map(function (b) {
            const bid = b.bookId || b.id;
            return '<button type="button" class="btn btn-outline btn-sm" onclick="openBookDetail(\'' + escAttr(bid) + '\')">' + esc(b.title) + '</button>';
          }).join('') +
          '</div></div>' +
        (refsHtml ? '<div class="elder-profile-sec"><h4>مستند حوالہ جات</h4><ul>' + refsHtml + '</ul></div>' : '');
    }

    function closeAuthorProfile() {
      const dir = document.getElementById('authorsDirectoryView');
      const prof = document.getElementById('authorProfileView');
      if (prof) prof.classList.add('hidden');
      if (dir) dir.classList.remove('hidden');
    }

    // ---------- Phase 5: Malfuzat & Teachings View ----------
    function renderMalfuzatView() {
      const wrap = document.getElementById('malfuzatListWrap');
      const badge = document.getElementById('malfuzatCountBadge');
      if (!wrap) return;
      const q = normUrduSearch(((document.getElementById('malfuzSearchInput') || {}).value) || '');
      const kindF = ((document.getElementById('malfuzKindFilter') || {}).value) || '';
      const shaykhMap = {};
      ((heritagePublicData && heritagePublicData.shaykhs) || []).forEach(function (s) { shaykhMap[s.shaykhId] = s; });

      const list = (archiveData.malfuzat || []).filter(function (m) {
        if (kindF && m.kind !== kindF) return false;
        if (!q) return true;
        const shName = (shaykhMap[m.shaykhId] && shaykhMap[m.shaykhId].fullName) || '';
        return normUrduSearch([m.title, m.body, m.topic, m.kind, shName].join(' ')).indexOf(q) !== -1;
      });

      if (badge) badge.textContent = list.length + ' اندراجات';
      if (!list.length) {
        wrap.innerHTML = '<div class="card"><p style="color:var(--text-muted);">ابھی کوئی مستند ملفوظ یا تعلیم شائع نہیں ہوئی۔ انتظامی پینل سے مستند حوالہ جات کے ساتھ شامل کی جا سکتی ہیں۔</p></div>';
        return;
      }

      wrap.innerHTML = list.map(function (m) {
        const sh = shaykhMap[m.shaykhId];
        return '<article class="malfuz-card">' +
          '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap;">' +
            '<h3 style="margin:0;color:var(--primary);font-size:21px;">' + esc(m.title) + '</h3>' +
            '<span class="badge">' + esc(m.kind) + '</span>' +
          '</div>' +
          '<div class="malfuz-body">' + esc(m.body) + '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:6px;">' +
            (sh ? '<button type="button" class="btn btn-outline btn-sm" onclick="openShaykhProfile(\'' + escAttr(sh.shaykhId) + '\')">' + esc(sh.fullName) + '</button>' : '') +
            (m.topic ? '<span class="badge">' + esc(m.topic) + '</span>' : '') +
            (m.sourceBookId ? '<button type="button" class="btn btn-outline btn-sm" onclick="openBookDetail(\'' + escAttr(m.sourceBookId) + '\')">اصل ماخذ کتاب</button>' : '') +
            (m.pageRef ? '<span style="font-size:13px;color:var(--text-muted);">' + esc(m.pageRef) + '</span>' : '') +
          '</div>' +
        '</article>';
      }).join('');
    }

    // ---------- Phase 6: Enriched Manuscript Catalog Display ----------
    function renderQalmiCatalogCards() {
      const wrap = document.getElementById('qalmiCatalogCards');
      if (!wrap) return;
      const list = archiveData.manuscripts || [];
      if (!list.length) {
        wrap.innerHTML = '';
        return;
      }
      wrap.innerHTML = '<div class="card" style="margin-bottom:14px;"><h3 style="margin:0 0 12px;color:var(--primary);">قلمی مخطوطات کی علمی فہرست (' + list.length + ')</h3>' +
        '<div class="elders-grid">' +
        list.map(function (ms) {
          return '<article class="elder-card">' +
            '<div><h4 style="margin:0;color:var(--primary);font-size:20px;">' + esc(ms.origTitle) + '</h4>' +
            '<div class="font-latin" style="font-size:12px;color:var(--text-muted);">' + esc(ms.manuscriptId) + (ms.bookId ? ' | ' + esc(ms.bookId) : '') + '</div></div>' +
            '<div class="elder-meta-pills">' +
              (ms.scribe ? '<span class="badge">کاتب: ' + esc(ms.scribe) + '</span>' : '') +
              (ms.copyDate ? '<span class="badge">تاریخِ کتابت: ' + esc(ms.copyDate) + '</span>' : '') +
              (ms.script ? '<span class="badge">خط: ' + esc(ms.script) + '</span>' : '') +
              (ms.foliosOrPages ? '<span class="badge">اوراق: ' + esc(ms.foliosOrPages) + '</span>' : '') +
              (ms.condition ? '<span class="badge">حالت: ' + esc(ms.condition) + '</span>' : '') +
            '</div>' +
            (ms.provenance ? '<p style="font-size:14px;color:var(--text-muted);margin:4px 0;">ذخیرہ/ملکیت: ' + esc(ms.provenance) + '</p>' : '') +
            (ms.bookId ? '<button type="button" class="btn btn-outline btn-sm" onclick="openBookDetail(\'' + escAttr(ms.bookId) + '\')">کتاب کی تفصیلات دیکھیں</button>' : '') +
          '</article>';
        }).join('') + '</div></div>';
    }

    // ---------- Phase 7: Admin Archive CMS Handlers ----------
    function resetCatalogAdminForm() {
      ['edCatBookId','edCatAdadAam','edCatAdadKhas','edCatCallNo','edCatAltTitle','edCatEditor','edCatTranslator','edCatResearcher','edCatSubject','edCatLang','edCatScript','edCatPages','edCatVolumes','edCatPubYear','edCatPublisher','edCatPubPlace','edCatShaykhId','edCatRefs','edCatShortDesc','edCatFullDesc'].forEach(function (id) {
        const el = document.getElementById(id); if (el) el.value = '';
      });
    }

    function saveCatalogFromAdmin() {
      const payload = {
        bookId: (document.getElementById('edCatBookId').value || '').trim(),
        status: document.getElementById('edCatStatus').value,
        adadAam: document.getElementById('edCatAdadAam').value.trim(),
        adadKhas: document.getElementById('edCatAdadKhas').value.trim(),
        callNumber: document.getElementById('edCatCallNo').value.trim(),
        altTitle: document.getElementById('edCatAltTitle').value.trim(),
        bookKind: document.getElementById('edCatKind').value,
        editor: document.getElementById('edCatEditor').value.trim(),
        translator: document.getElementById('edCatTranslator').value.trim(),
        researcher: document.getElementById('edCatResearcher').value.trim(),
        subject: document.getElementById('edCatSubject').value.trim(),
        language: document.getElementById('edCatLang').value.trim(),
        script: document.getElementById('edCatScript').value.trim(),
        pages: document.getElementById('edCatPages').value.trim(),
        volumes: document.getElementById('edCatVolumes').value.trim(),
        pubYear: document.getElementById('edCatPubYear').value.trim(),
        publisher: document.getElementById('edCatPublisher').value.trim(),
        pubPlace: document.getElementById('edCatPubPlace').value.trim(),
        relatedShaykhId: document.getElementById('edCatShaykhId').value.trim(),
        refIds: document.getElementById('edCatRefs').value.trim(),
        shortDesc: document.getElementById('edCatShortDesc').value.trim(),
        fullDesc: document.getElementById('edCatFullDesc').value.trim()
      };
      if (!IS_GAS || !sessionToken) return;
      google.script.run
        .withSuccessHandler(function (res) {
          showToast((res && res.message) || 'کیٹلاگ تفصیل محفوظ ہو گئی۔');
          if (res && res.ok) { archiveSyncCursor = ''; ensureArchiveSynced(); }
        })
        .withFailureHandler(function (err) { showToast((err && err.message) || 'خرابی پیش آئی۔'); })
        .adminSaveCatalogDetail(sessionToken, payload);
    }

    function resetPersonAdminForm() {
      ['edPerId','edPerName','edPerLaqab','edPerCentury','edPerShaykhId','edPerOtherRoles','edPerLocation','edPerBio'].forEach(function (id) {
        const el = document.getElementById(id); if (el) el.value = '';
      });
    }

    function savePersonFromAdmin() {
      const payload = {
        personId: document.getElementById('edPerId').value.trim(),
        fullName: document.getElementById('edPerName').value.trim(),
        laqab: document.getElementById('edPerLaqab').value.trim(),
        century: document.getElementById('edPerCentury').value.trim(),
        shaykhId: document.getElementById('edPerShaykhId').value.trim(),
        status: document.getElementById('edPerStatus').value,
        isAuthor: document.getElementById('edPerIsAuthor').checked,
        isShaykh: document.getElementById('edPerIsShaykh').checked,
        otherRoles: document.getElementById('edPerOtherRoles').value.trim(),
        location: document.getElementById('edPerLocation').value.trim(),
        shortBio: document.getElementById('edPerBio').value.trim()
      };
      if (!IS_GAS || !sessionToken) return;
      google.script.run
        .withSuccessHandler(function (res) {
          showToast((res && res.message) || 'شخصیت محفوظ ہو گئی۔');
          if (res && res.ok) { resetPersonAdminForm(); archiveSyncCursor = ''; ensureArchiveSynced(); }
        })
        .withFailureHandler(function (err) { showToast((err && err.message) || 'خرابی پیش آئی۔'); })
        .adminSavePerson(sessionToken, payload);
    }

    function resetMsAdminForm() {
      ['edMsId','edMsTitle','edMsBookId','edMsScribe','edMsCopyDate','edMsScript','edMsLang','edMsFolios','edMsCondition','edMsProvenance'].forEach(function (id) {
        const el = document.getElementById(id); if (el) el.value = '';
      });
    }

    function saveManuscriptFromAdmin() {
      const payload = {
        manuscriptId: document.getElementById('edMsId').value.trim(),
        origTitle: document.getElementById('edMsTitle').value.trim(),
        bookId: document.getElementById('edMsBookId').value.trim(),
        scribe: document.getElementById('edMsScribe').value.trim(),
        copyDate: document.getElementById('edMsCopyDate').value.trim(),
        script: document.getElementById('edMsScript').value.trim(),
        language: document.getElementById('edMsLang').value.trim(),
        foliosOrPages: document.getElementById('edMsFolios').value.trim(),
        condition: document.getElementById('edMsCondition').value.trim(),
        provenance: document.getElementById('edMsProvenance').value.trim(),
        status: document.getElementById('edMsStatus').value
      };
      if (!IS_GAS || !sessionToken) return;
      google.script.run
        .withSuccessHandler(function (res) {
          showToast((res && res.message) || 'مخطوطہ محفوظ ہو گیا۔');
          if (res && res.ok) { resetMsAdminForm(); archiveSyncCursor = ''; ensureArchiveSynced(); }
        })
        .withFailureHandler(function (err) { showToast((err && err.message) || 'خرابی پیش آئی۔'); })
        .adminSaveManuscriptDetail(sessionToken, payload);
    }

    function resetMlfAdminForm() {
      ['edMlfId','edMlfTitle','edMlfShaykhId','edMlfTopic','edMlfBookId','edMlfPageRef','edMlfBody'].forEach(function (id) {
        const el = document.getElementById(id); if (el) el.value = '';
      });
    }

    function saveMalfuzFromAdmin() {
      const payload = {
        malfuzId: document.getElementById('edMlfId').value.trim(),
        title: document.getElementById('edMlfTitle').value.trim(),
        kind: document.getElementById('edMlfKind').value,
        shaykhId: document.getElementById('edMlfShaykhId').value.trim(),
        topic: document.getElementById('edMlfTopic').value.trim(),
        status: document.getElementById('edMlfStatus').value,
        sourceBookId: document.getElementById('edMlfBookId').value.trim(),
        pageRef: document.getElementById('edMlfPageRef').value.trim(),
        body: document.getElementById('edMlfBody').value.trim()
      };
      if (!IS_GAS || !sessionToken) return;
      google.script.run
        .withSuccessHandler(function (res) {
          showToast((res && res.message) || 'ملفوظ محفوظ ہو گیا۔');
          if (res && res.ok) { resetMlfAdminForm(); archiveSyncCursor = ''; ensureArchiveSynced(); }
        })
        .withFailureHandler(function (err) { showToast((err && err.message) || 'خرابی پیش آئی۔'); })
        .adminSaveMalfuz(sessionToken, payload);
    }

    window.shajraResizeBound_ = true;
    window.addEventListener('resize', function () {
      const tab = document.getElementById('tab-shajra');
      if (tab && !tab.classList.contains('hidden') && typeof renderShajraView === 'function') {
        renderShajraView(true);
      }
    });
