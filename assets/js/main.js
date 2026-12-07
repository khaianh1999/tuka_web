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

  document.documentElement.classList.add('js');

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
    } else {
      var small = a.querySelector('small');
      if (small) small.textContent = launched ? 'Sắp có trên' : 'Ra mắt 16/12 trên';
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
    if (ms <= 0) { cd.innerHTML = 'Chúc mừng năm mới <b>Đinh Mùi 2027</b>!'; return; }
    var d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
    cd.innerHTML = 'Còn <b>' + d + '</b> ngày <b>' + h + '</b> giờ <b>' + m + '</b> phút<span class="cd-tail"> nữa là mùng 1 Tết</span>';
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
    return b || './';
  }

  // ====== Thanh tải app cố định đáy màn hình (chỉ hiện trên điện thoại qua CSS) ======
  (function () {
    var store = os === 'ios' ? 'ios' : 'android';
    var url = STORE_LINKS[store];
    var onHome = !!document.getElementById('tai-app');
    var dock = document.createElement('div');
    dock.className = 'dock';
    dock.setAttribute('role', 'complementary');
    dock.setAttribute('aria-label', 'Tải app TuKA');
    var a = document.createElement('a');
    a.className = 'btn btn-gold';
    a.setAttribute('data-placement', 'mobile_dock');
    if (url && launched) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Tải app'; }
    else { a.href = onHome ? '#tai-ngay' : homeBase() + '#tai-ngay';a.textContent = launched ? 'Tải app' : 'Nhận app'; }
    dock.innerHTML = '<span class="d-ic" aria-hidden="true">T</span><span class="d-tx"><b>Video Tết trong 1 phút</b><small>' +
      (launched ? 'Miễn phí trên ' + (store === 'ios' ? 'App Store' : 'Google Play') : 'Ra mắt 16/12 · miễn phí') + '</small></span>';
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
