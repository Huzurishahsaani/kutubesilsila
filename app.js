// GitHub Pages -> Google Apps Script API Bridge
const GAS_API_URL = 'https://script.google.com/macros/s/AKfycbxiS0OflsnQqv46WHUrVdiABNg0n2b43QXOcFN8E8xeSf2Dq5B4gVbPVGk7gPcHJSRFww/exec';

(function initGasFetchBridge() {
  const hasNativeGas = (typeof window.google !== 'undefined' && window.google.script && window.google.script.run);
  if (hasNativeGas || !GAS_API_URL) return;

  function makeRunner(state) {
    const target = {
      withSuccessHandler: function (fn) { return makeRunner({ ok: fn, fail: state.fail }); },
      withFailureHandler: function (fn) { return makeRunner({ ok: state.ok, fail: fn }); }
    };
    return new Proxy(target, {
      get: function (obj, prop) {
        if (prop in obj) return obj[prop];
        return function () {
          const args = Array.prototype.slice.call(arguments);
          fetch(GAS_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: String(prop), args: args })
          })
          .then(function (res) { return res.json(); })
          .then(function (json) {
            if (json && json.ok) {
              if (typeof state.ok === 'function') state.ok(json.data);
            } else {
              const err = new Error((json && json.error) ? json.error : 'سرور کی جانب سے خرابی۔');
              if (typeof state.fail === 'function') state.fail(err);
            }
          })
          .catch(function (err) {
            if (typeof state.fail === 'function') state.fail(err);
          });
        };
      }
    });
  }

  window.google = window.google || {};
  window.google.script = window.google.script || {};
  window.google.script.run = makeRunner({ ok: null, fail: null });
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
      if (s.length < 8) return 'پاسورڈ کم از کم 8 حروف یا اعداد کا ہونا چاہیے۔';
      if (!/[A-Za-z]/.test(s) || !/\d/.test(s)) return 'مضبوط پاسورڈ کے لیے کم از کم ایک انگریزی حرف اور ایک عدد شامل کریں۔';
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

    function init() {
      const savedTheme = sGet('khk_theme', 'light') || 'light';
      applyTheme(savedTheme);

      if (!IS_GAS) {
        const banner = document.getElementById('authDemoBanner');
        const quick = document.getElementById('demoQuickBtns');
        if (banner) banner.style.display = 'block';
        if (quick) quick.classList.remove('hidden');
        return;
      }

      google.script.run
        .withSuccessHandler(onBootstrap)
        .withFailureHandler(function (e) {
          showAuthScreen();
          showAlert('loginAlert', (e && e.message) ? e.message : 'لوڈنگ میں خرابی پیش آئی۔', 'error');
        })
        .getBootstrapData(sessionToken);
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
      qalmiBooks = res.qalmiBooks || [];
      qalmiTotalCount = res.qalmiTotalCount || qalmiBooks.length;
      qalmiRequestStatus = res.qalmiRequestStatus || '';
      if (res.lastSync) document.getElementById('lastSyncText').textContent = 'آخری سنک: ' + res.lastSync;
      enterApp();
    }

    function demoLogin(role) {
      currentUser = role === 'admin'
        ? { userId: 'ADM-001', name: 'منتظمِ مکتبہ', phone: '9876543210', role: 'ایڈمن', qalmiAllowed: true }
        : { userId: 'USR-001', name: 'قاری صاحب', phone: '9000012345', role: 'قاری', qalmiAllowed: false };
      publicBooks = DEMO_BOOKS.slice();
      qalmiBooks = currentUser.qalmiAllowed ? DEMO_QALMI.slice() : [];
      qalmiTotalCount = DEMO_QALMI.length;
      adminData = {
        activeBooks: DEMO_BOOKS.concat(DEMO_QALMI),
        deletedBooks: [],
        users: [
          { userId: 'ADM-001', name: 'منتظمِ مکتبہ', phone: '9876543210', role: 'ایڈمن', status: 'فعال', qalmiAllowed: true },
          { userId: 'USR-001', name: 'قاری صاحب', phone: '9000012345', role: 'قاری', status: 'فعال', qalmiAllowed: false },
          { userId: 'USR-002', name: 'نیا طالب علم', phone: '9111122222', role: 'قاری', status: 'زیرِ غور', qalmiAllowed: false }
        ],
        qalmiReqs: [{ reqId: 'QRM-0001', name: 'قاری صاحب', phone: '9000012345', reason: 'تحقیقی مطالعہ', status: 'زیرِ غور' }],
        bookReqs: [{ reqId: 'REQ-0001', name: 'قاری صاحب', title: 'فوائد الفواد', author: 'حضرت امیر حسن سجزیؒ', status: 'زیرِ غور' }],
        auditLogs: [{ time: '2026-12-24 10:15', phone: '9876543210', action: 'ڈیمو', detail: 'لائیو پری ویو موڈ فعال' }],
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
        showAlert('loginAlert', 'براہِ کرم اپنا پاسورڈ درج کریں۔', 'error');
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
            showAlert('loginAlert', (res && res.error) ? res.error : 'موبائل نمبر یا پاسورڈ درست نہیں ہے۔', 'error');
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
        showAlert('regAlert', 'دونوں پاسورڈ ایک جیسے نہیں ہیں۔', 'error');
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
      sDel('khk_token');
      sessionToken = '';
      currentUser = null;
      publicBooks = [];
      qalmiBooks = [];
      adminData = null;
      showAuthScreen();
      showAuthView('login');
    }

    function forgotPasswordHelp() {
      if (adminWhatsapp) {
        const cleanWa = String(adminWhatsapp).replace(/[^\d]/g, '');
        window.open('https://wa.me/' + cleanWa + '?text=' + encodeURIComponent('السلام علیکم! کتب سلسلہ حضوریہ کمالیہ کا پاسورڈ ری سیٹ کروانا ہے۔'), '_blank');
      } else {
        showAlert('loginAlert', 'پاسورڈ ری سیٹ کے لیے براہِ کرم منتظمِ مکتبہ سے رابطہ فرمائیں۔ منتظم تصدیق کے بعد نیا پاسورڈ مقرر کریں گے۔', 'error');
      }
    }

    // Navigation
    function switchTab(tab) {
      ['home', 'library', 'qalmi', 'request', 'admin', 'account'].forEach(function (t) {
        const el = document.getElementById('tab-' + t);
        if (el) el.classList.toggle('hidden', t !== tab);
      });
      document.querySelectorAll('[data-tab]').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
      });
      if (tab === 'admin') loadAdminDashboard();
      if (tab === 'account') renderAccount();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Stats & Home (Phase 4)
    function renderStats() {
      const centuries = new Set(publicBooks.map(function (b) { return b.century; }));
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
      const q = document.getElementById('searchInput').value.trim().toLowerCase();
      const c = document.getElementById('centurySelect').value;
      const a = document.getElementById('authorSelect').value;

      filteredBooks = publicBooks.filter(function (b) {
        if (onlyFavs && !favs.has(b.bookId)) return false;
        if (c && b.century !== c) return false;
        if (a && b.author !== a) return false;
        if (q && (b.title + ' ' + b.author + ' ' + b.century).toLowerCase().indexOf(q) === -1) return false;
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
          '<h3 class="book-title">' + esc(b.title) + '</h3>' +
          '<div class="book-meta">' + iconSvg('user', 'ico-sm ico-gold') + '<span>' + esc(b.author) + '</span></div>' +
          ((Number(b.reads) || 0) > 0 ? '<div class="book-meta" style="font-size:14px;">مطالعہ: <span class="num">' + b.reads + '</span> مرتبہ</div>' : '') +
        '</div>' +
        '<div class="book-card-actions">' +
          '<button class="btn btn-primary btn-sm" onclick="openBookReader(\'' + escAttr(b.bookId) + '\')">' +
            iconSvg('book-open', 'ico-sm') +
            '<span>مطالعہ کریں</span>' +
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
          '<h3 class="book-title">' + esc(b.title) + '</h3>' +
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
            '<span>آن لائن مطالعہ</span>' +
          '</button>' +
          '<button class="btn btn-outline btn-icon" aria-label="پسندیدہ" onclick="toggleFav(\'' + escAttr(b.bookId) + '\')">' +
            iconSvg(isFav ? 'bookmark-fill' : 'bookmark', isFav ? 'ico-gold' : '') +
          '</button>' +
        '</div>' +
      '</article>';
    }

    function goPage(p) { currentPage = p; renderLibraryPage(); window.scrollTo({ top: 120, behavior: 'smooth' }); }
    function toggleFavFilter() { onlyFavs = !onlyFavs; document.getElementById('favFilterBtn').classList.toggle('btn-gold', onlyFavs); applyFilters(); }
    function resetFilters() { document.getElementById('searchInput').value = ''; document.getElementById('centurySelect').value = ''; populateAuthors(''); onlyFavs = false; document.getElementById('favFilterBtn').classList.remove('btn-gold'); applyFilters(); }
    function toggleFav(id) { favs.has(id) ? favs.delete(id) : favs.add(id); sSet('khk_favs', JSON.stringify(Array.from(favs))); applyFilters(); renderQalmiSection(); renderAccount(); }

    function renderRecent() {
      const sec = document.getElementById('recentSection');
      const all = publicBooks.concat(qalmiBooks);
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
            pendingEl.textContent = 'آپ کی قلمی اجازت کی درخواست منتظم کے پاس زیرِ غور ہے۔ منظوری کے بعد یہ سیکشن خودکار کھل جائے گا۔';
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
      const book = publicBooks.concat(qalmiBooks).find(function (b) { return b.bookId === bookId; });
      if (!book) return;

      recentIds = [bookId].concat(recentIds.filter(function (x) { return x !== bookId; })).slice(0, 6);
      sSet('khk_recent', JSON.stringify(recentIds));
      renderRecent();

      document.getElementById('readerBookTitle').textContent = book.title;
      const rba = document.getElementById('readerBookAuthor');
      if (rba) rba.textContent = (book.author || '') + (book.century ? (' | ' + book.century) : '');
      document.getElementById('readerWatermark').textContent = (currentUser ? currentUser.phone + ' | ' : '') + 'کتب سلسلہ حضوریہ کمالیہ';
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
        .withFailureHandler(function (e) { toast((e && e.message) || 'ایڈمن ڈیٹا لوڈ نہ ہو سکا۔'); })
        .adminGetDashboard(sessionToken);
    }

    function switchAdminSub(sub) {
      ['books', 'users', 'requests', 'settings'].forEach(function (s) {
        document.getElementById('adm-' + s).classList.toggle('hidden', s !== sub);
      });
    }

    function renderAdminAll() {
      if (!adminData) return;
      document.getElementById('recycleCount').textContent = adminData.deletedBooks.length;
      const active = adminData.activeBooks || [];
      const qalmiCnt = active.filter(function (b) { return b.type === 'قلمی'; }).length;
      const centCnt = new Set(active.map(function (b) { return b.century; })).size;
      const authCnt = new Set(active.map(function (b) { return b.author; })).size;
      const pendUsers = (adminData.users || []).filter(function (u) { return u.status === 'زیرِ غور'; }).length;
      const pendQalmi = (adminData.qalmiReqs || []).filter(function (r) { return r.status === 'زیرِ غور'; }).length;
      const setTxt = function (id, val) { const el = document.getElementById(id); if (el) el.textContent = val; };
      setTxt('akBooks', active.length);
      setTxt('akAuthors', authCnt);
      setTxt('akCenturies', centCnt);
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
            '<button class="btn btn-outline btn-sm" onclick="adminResetPasswordPrompt(\'' + escAttr(u.userId) + '\',\'' + escAttr(u.name) + '\')">' + iconSvg('key', 'ico-sm') + '<span>پاسورڈ</span></button>' +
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
      toast('اپڈیٹ ہو رہا ہے...');
      google.script.run
        .withSuccessHandler(function (res) { toast(res.message || res.error); loadAdminDashboard(); })
        .withFailureHandler(function (e) { toast((e && e.message) || 'اپڈیٹ میں خرابی'); })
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
        if (f.size > 25 * 1024 * 1024) return toast('25 MB سے بڑی فائل کے لیے Google Drive لنک استعمال کریں۔');
        const reader = new FileReader();
        reader.onload = function () {
          const base64Data = reader.result.split(',')[1];
          closeModal('addBookModal');
          toast('فائل اپلوڈ ہو رہی ہے...');
          google.script.run
            .withSuccessHandler(function (res) { toast(res.message || res.error); loadAdminDashboard(); })
            .withFailureHandler(function (e) { toast((e && e.message) || 'اپلوڈ میں خرابی'); })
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
        .withFailureHandler(function (e) { toast((e && e.message) || 'صارف اپڈیٹ نہ ہو سکا'); })
        .adminSaveUser(sessionToken, payload);
    }

    function adminResetPasswordPrompt(userId, name) {
      const nextPass = prompt('صارف "' + name + '" کے لیے نیا پاسورڈ درج کریں (کم از کم 8 حروف اور اعداد):');
      if (!nextPass) return;
      const err = validateClientPassword(nextPass);
      if (err) return toast(err);
      if (!IS_GAS) { toast('ڈیمو: پاسورڈ ری سیٹ ہو گیا۔'); return; }
      google.script.run
        .withSuccessHandler(function (res) { toast(res.message || res.error); loadAdminDashboard(); })
        .withFailureHandler(function (e) { toast((e && e.message) || 'پاسورڈ ری سیٹ نہ ہو سکا'); })
        .adminSaveUser(sessionToken, { mode: 'update', userId: userId, newPassword: nextPass });
    }

    function adminHandleReq(key, reqId, status, phone) {
      if (!IS_GAS) { toast('ڈیمو: درخواست اپڈیٹ ہو گئی۔'); return; }
      google.script.run
        .withSuccessHandler(function (res) { toast(res.message || res.error); loadAdminDashboard(); })
        .withFailureHandler(function (e) { toast((e && e.message) || 'درخواست اپڈیٹ نہ ہو سکی'); })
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
      toast('بیک اپ تیار کیا جا رہا ہے...');
      google.script.run
        .withSuccessHandler(function (res) {
          if (!res || !res.ok) return toast((res && res.error) || 'بیک اپ ناکام');
          const blob = new Blob([JSON.stringify(res.backup, null, 2)], { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'kutub_huzuriya_backup_' + new Date().toISOString().slice(0, 10) + '.json';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          toast('بیک اپ فائل ڈاؤنلوڈ ہو گئی۔');
        })
        .withFailureHandler(function (e) { toast((e && e.message) || 'بیک اپ میں خرابی'); })
        .adminExportBackup(sessionToken);
    }

    function triggerDriveSync() {
      if (!IS_GAS) { toast('ڈیمو: Drive Sync مکمل۔'); return; }
      toast('گوگل ڈرائیو سے کتب سنک ہو رہی ہیں...');
      google.script.run
        .withSuccessHandler(function (res) {
          toast(res && res.ok ? ('سنک مکمل: ' + res.count + ' کتب') : ((res && res.error) || 'سنک ناکام'));
          loadAdminDashboard();
        })
        .withFailureHandler(function (e) { toast((e && e.message) || 'Drive Sync میں خرابی'); })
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
      const labelTxt = isDark ? 'لائٹ' : 'ڈارک';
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