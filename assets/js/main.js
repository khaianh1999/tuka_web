/**
 * TuKA website — script dùng chung cho mọi trang.
 * - Link tải app (sửa 1 chỗ: STORE_LINKS)
 * - Đếm ngược Tết, menu mobile, hiệu ứng xuất hiện
 * - Sự kiện Google Analytics 4 (gtag được khai báo trong <head> từng trang)
 */
(function () {
  'use strict';

  // ====== CẤU HÌNH ======
  // Điền link khi app lên Store. Để trống = nút trỏ về #tai-app và hiện "Sắp ra mắt".
  var STORE_LINKS = {
    android: 'https://play.google.com/store/apps/details?id=vn.tuka.app',
    ios: '' // ví dụ: 'https://apps.apple.com/vn/app/tuka/id0000000000'
  };
  var TET = new Date('2027-02-06T00:00:00+07:00');      // Mùng 1 Tết Đinh Mùi
  var LAUNCH = new Date('2026-12-16T00:00:00+07:00');   // Ngày ra mắt app
  // Báo lượt truy cập về nhóm Telegram. Token nằm công khai trong JS: dùng bot riêng cho việc này,
  // lộ thì đổi token qua @BotFather. Chỉ chạy trên tuka.vn (thêm ?tg-test vào URL để thử ở máy).
  var TELEGRAM = { botToken: '7494446429:AAHTn5fYI0EyxbuUj0HNfOY0Ijy1zYSWM1Q', chatId: '-1002187943904' };

  document.documentElement.classList.add('js');
  var EN = document.documentElement.lang === 'en';
  // Chữ giao diện do JS sinh ra: [tiếng Việt, tiếng Anh]
  var t = function (vi, en) { return EN ? en : vi; };

  // Header: trong suốt ở đầu trang, có nền mờ khi đã cuộn xuống
  var header = document.querySelector('.site-header');
  if (header) {
    var onHeader = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onHeader, { passive: true });
    onHeader();
  }

  // ====== GA4 helper ======
  function track(name, params) {
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) { /* bỏ qua */ }
  }
  window.tukaTrack = track;

  // ====== Báo lượt truy cập về Telegram ======
  // Chỉ gửi thông tin lượt xem (trang, nguồn, thiết bị). Không gửi chữ người dùng gõ vào thiệp.
  (function notifyVisit() {
    var test = /[?&]tg-test\b/.test(location.search);
    if (!TELEGRAM.botToken || !window.fetch) return;
    if (!test && !/(^|\.)tuka\.vn$/.test(location.hostname)) return;
    var ua = navigator.userAgent || '';
    if (navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit|zalo.*crawler/i.test(ua)) return;

    var esc = function (t) { return String(t).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
    var device = /iPad|Tablet/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'Máy tính bảng'
      : /Mobi|Android|iPhone/i.test(ua) ? 'Điện thoại' : 'Máy tính';
    var osName = (ua.match(/Android [\d.]+/) || ua.match(/(?:iPhone|CPU) OS [\d_]+/) || ua.match(/Windows NT [\d.]+/) || ua.match(/Mac OS X [\d_]+/) || [/Linux/.test(ua) ? 'Linux' : '?'])[0].replace(/_/g, '.').replace('CPU OS', 'iPadOS').replace('iPhone OS', 'iOS');
    var browser = /Zalo/i.test(ua) ? 'Zalo' : /FBAN|FBAV|FB_IAB/.test(ua) ? 'Facebook' : /Instagram/.test(ua) ? 'Instagram' : /TikTok|musical_ly/i.test(ua) ? 'TikTok'
      : /Edg\//.test(ua) ? 'Edge' : /CocCoc|coc_coc/i.test(ua) ? 'Cốc Cốc' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /OPR\//.test(ua) ? 'Opera'
      : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Khác';

    var visits = 1;
    try { visits = (+localStorage.getItem('tuka_visits') || 0) + 1; localStorage.setItem('tuka_visits', visits); } catch (e) { /* bỏ qua */ }
    var ref = document.referrer && document.referrer.indexOf(location.origin) !== 0 ? document.referrer : '';
    var utm = location.search.replace(/^\?/, '').split('&').filter(function (p) { return /^utm_/.test(p); }).map(decodeURIComponent).join(', ');
    var now = new Date();

    var lines = [
      '👀 <b>Lượt truy cập tuka.vn</b>' + (test ? ' (thử)' : ''),
      '📄 ' + esc(document.title.replace(/\s*\|\s*TuKA$/, '')),
      '🔗 ' + esc(location.pathname + location.search),
      '↩️ Nguồn: ' + esc(ref || (document.referrer ? 'trong trang' : 'vào thẳng'))
    ];
    if (utm) lines.push('🏷 ' + esc(utm));
    lines.push(
      '📱 ' + device + ' · ' + esc(osName) + ' · ' + browser,
      '🖥 ' + screen.width + '×' + screen.height + ' · ' + esc(navigator.language || '?') + ' · ' + esc((Intl.DateTimeFormat().resolvedOptions().timeZone) || '?'),
      '🔁 Lần truy cập thứ ' + visits + ' trên máy này',
      '🕒 ' + now.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
    );

    var body = new URLSearchParams({ chat_id: TELEGRAM.chatId, text: lines.join('\n'), parse_mode: 'HTML', disable_web_page_preview: 'true' });
    fetch('https://api.telegram.org/bot' + TELEGRAM.botToken + '/sendMessage', { method: 'POST', body: body, keepalive: true }).catch(function () { /* bỏ qua */ });
  })();

  function detectOS() {
    var ua = navigator.userAgent || '';
    if (/android/i.test(ua)) return 'android';
    if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
    return 'desktop';
  }
  var os = detectOS();

  // ====== Nút tải app ======
  var launched = Date.now() >= LAUNCH.getTime();
  document.querySelectorAll('[data-store]').forEach(function (a) {
    var store = a.getAttribute('data-store');
    var url = STORE_LINKS[store];
    if (url && launched) {
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener';
      var sm = a.querySelector('small');
      if (sm) sm.textContent = t('Tải miễn phí trên', 'Free on');
    } else {
      var small = a.querySelector('small');
      if (small) small.textContent = launched ? t('Sắp có trên', 'Coming soon on') : t('Ra mắt 16/12 trên', 'Launching Dec 16 on');
    }
    if (store === os) a.classList.add('is-suggested');
    a.addEventListener('click', function () {
      track('download_click', {
        store: store,
        placement: a.getAttribute('data-placement') || 'unknown',
        available: !!(url && launched),
        device_os: os
      });
    });
  });

  // CTA chung (data-cta="ten")
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-cta]');
    if (el) track('cta_click', { cta: el.getAttribute('data-cta'), link_url: el.getAttribute('href') || '' });
  });

  // ====== Đếm ngược Tết ======
  var cd = document.querySelector('[data-countdown]');
  function tick() {
    if (!cd) return;
    var ms = TET.getTime() - Date.now();
    if (ms <= 0) { cd.innerHTML = t('Chúc mừng năm mới <b>Đinh Mùi 2027</b>!', 'Happy Lunar New Year, <b>Year of the Goat 2027</b>!'); return; }
    var d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
    cd.innerHTML = EN
      ? '<b>' + d + '</b> days <b>' + h + '</b> hrs <b>' + m + '</b> min<span class="cd-tail"> until Tết</span>'
      : 'Còn <b>' + d + '</b> ngày <b>' + h + '</b> giờ <b>' + m + '</b> phút<span class="cd-tail"> nữa là mùng 1 Tết</span>';
  }
  if (cd) { tick(); setInterval(tick, 30000); }
  document.querySelectorAll('[data-days-to-tet]').forEach(function (el) {
    el.textContent = Math.max(0, Math.ceil((TET.getTime() - Date.now()) / 864e5));
  });

  // ====== Menu mobile ======
  var btn = document.querySelector('.menu-btn');
  if (btn) {
    btn.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('menu-open');
        btn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ====== Hiệu ứng xuất hiện + đo section được xem ======
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          // Thẻ trong thanh trượt ngang: hiện cả hàng cùng lúc, tránh thẻ ngoài màn hình còn ẩn
          var row = en.target.parentElement && en.target.parentElement.matches('.videos, .gallery, .plans, .occasions')
            ? en.target.parentElement.children : [en.target];
          Array.prototype.forEach.call(row, function (el) { el.classList.add('in'); io.unobserve(el); });
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

    var seen = {};
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var id = en.target.id;
        if (en.isIntersecting && !seen[id]) { seen[id] = 1; track('section_view', { section: id }); so.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    document.querySelectorAll('main section[id]').forEach(function (s) { so.observe(s); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Đường dẫn về trang chủ, suy ra từ vị trí file main.js (chạy được cả dưới thư mục con)
  function homeBase() {
    var s = document.querySelector('script[src*="assets/js/main.js"]');
    var b = s ? s.getAttribute('src').split('assets/js/main.js')[0] : '';
    b = b || './';
    // Trang tiếng Anh: trang chủ là /en/
    return EN ? b + 'en/' : b;
  }

  // ====== Thanh tải app cố định đáy màn hình (chỉ hiện trên điện thoại qua CSS) ======
  (function () {
    var store = os === 'ios' ? 'ios' : 'android';
    var url = STORE_LINKS[store];
    var onHome = !!document.getElementById('tai-app');
    var dock = document.createElement('div');
    dock.className = 'dock';
    dock.setAttribute('role', 'complementary');
    dock.setAttribute('aria-label', t('Tải app TuKA', 'Get the TuKA app'));
    var a = document.createElement('a');
    a.className = 'btn btn-gold';
    a.setAttribute('data-placement', 'mobile_dock');
    if (url && launched) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = t('Tải app', 'Get app'); }
    else { a.href = onHome ? '#tai-ngay' : homeBase() + '#tai-ngay';a.textContent = launched ? t('Tải app', 'Get app') : t('Nhận app', 'Get app'); }
    dock.innerHTML = '<span class="d-ic" aria-hidden="true">T</span><span class="d-tx"><b>' + t('Video Tết trong 1 phút', 'A Tết video in 1 minute') + '</b><small>' +
      (launched ? t('Miễn phí trên ', 'Free on ') + (store === 'ios' ? 'App Store' : 'Google Play') : t('Ra mắt 16/12 · miễn phí', 'Launching Dec 16 · free')) + '</small></span>';
    dock.appendChild(a);
    a.addEventListener('click', function () {
      track('download_click', { store: store, placement: 'mobile_dock', available: !!(url && launched), device_os: os });
    });
    document.body.appendChild(dock);

    // Hiện sau khi lướt qua hero; ẩn khi khối tải app cuối trang đang trong khung nhìn
    var hero = document.querySelector('.hero, .post-hero, .blog-hero');
    var final = document.getElementById('tai-ngay');
    var heroOut = false, finalIn = false;
    var update = function () { dock.classList.toggle('show', heroOut && !finalIn); };
    if ('IntersectionObserver' in window) {
      if (hero) new IntersectionObserver(function (e) { heroOut = !e[0].isIntersecting; update(); }).observe(hero);
      else { heroOut = true; update(); }
      if (final) new IntersectionObserver(function (e) { finalIn = e[0].isIntersecting; update(); }, { rootMargin: '0px 0px -80px 0px' }).observe(final);
    } else { heroOut = true; update(); }
  })();

  // ====== FAQ mở câu nào ======
  document.querySelectorAll('.faq details').forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) track('faq_open', { question: (d.querySelector('summary') || {}).textContent.trim().slice(0, 90) });
    });
  });

  // ====== Bài blog: thanh tiến độ + mốc đọc 25/50/75/100% ======
  var article = document.querySelector('[data-article]');
  if (article) {
    var bar = document.querySelector('.progress');
    var marks = [25, 50, 75, 100], sent = {};
    var onScroll = function () {
      var r = article.getBoundingClientRect();
      var total = r.height - window.innerHeight;
      var pct = total > 0 ? Math.min(100, Math.max(0, (-r.top / total) * 100)) : 100;
      if (bar) bar.style.width = pct + '%';
      marks.forEach(function (m) {
        if (pct >= m && !sent[m]) { sent[m] = 1; track('article_read', { percent: m, article: location.pathname }); }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();
