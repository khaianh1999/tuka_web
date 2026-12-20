/**
 * TuKA — Tạo thiệp cưới online (trang /thiep-cuoi.html). Cần thiep-core.js.
 * Thêm mẫu: vẽ nền 1080×1350 vào assets/images/mau/{id}.svg rồi thêm một dòng vào TEMPLATES
 * (top/bottom: vùng chữ theo chiều dọc; maxW: bề ngang chữ tối đa; pal: màu chữ).
 */
(function () {
  'use strict';
  var T = window.TukaCard;
  if (!T) return;
  var $ = T.$, $$ = T.$$, W = T.W, H = T.H;
  // Gốc site suy từ đường dẫn script (chạy được ở / và /en/)
  var SC = $('script[src*="assets/js/"]');
  var IMG = (SC ? SC.getAttribute('src').split('assets/js/')[0] : '') + 'assets/images/';
  var EN = document.documentElement.lang === 'en';

  var LIGHT = function (head, names, amp, text, soft, line) { return { head: head, names: names, amp: amp, text: text, soft: soft, line: line }; };
  var TEMPLATES = [
    { id: 'cuoi-song-hy', name: 'Song hỷ đỏ', top: 340, pal: LIGHT('#f6dc92', '#fff3d6', '#f2c45a', '#fff3d6', 'rgba(255,243,214,.82)', '#e9c66b'), shadow: true },
    { id: 'cuoi-mau-don', name: 'Mẫu đơn hồng', top: 290, maxW: 720, pal: LIGHT('#b0475b', '#8d2c42', '#e07a8c', '#5a3a40', '#7a5a60', '#e7a3ae') },
    { id: 'cuoi-navy-vang', name: 'Navy ánh kim', top: 350, pal: LIGHT('#e9c66b', '#f6dc92', '#e9c66b', '#f1ece0', 'rgba(241,236,224,.78)', '#d9ac45'), shadow: true },
    { id: 'cuoi-la-xanh', name: 'Lá xanh', top: 300, maxW: 740, pal: LIGHT('#5f7d68', '#33493b', '#7f9e86', '#3d4a40', '#5a675e', '#9db5a0') },
    { id: 'cuoi-hy-kem', name: 'Hỷ kem', top: 340, pal: LIGHT('#a3122a', '#8e0e22', '#b8862b', '#4a2a20', '#6b4a3a', '#b8862b') },
    { id: 'cuoi-do-ruou', name: 'Đỏ rượu', top: 300, maxW: 740, pal: LIGHT('#e9c66b', '#f7e3c0', '#e9c66b', '#f4e6d8', 'rgba(244,230,216,.78)', '#d9ac45'), shadow: true },
    { id: 'cuoi-kem-vang', name: 'Kem ánh kim', top: 340, pal: LIGHT('#8b6a26', '#5c4317', '#b8862b', '#4a3a24', '#6b5a40', '#c8a04a') },
    { id: 'cuoi-vom-cong', name: 'Vòm cổng', top: 380, bottom: 1200, maxW: 620, pal: LIGHT('#9a7b58', '#5e4430', '#b89b78', '#4e3d30', '#7a6656', '#c8b090') },
    { id: 'cuoi-oai-huong', name: 'Oải hương', top: 300, maxW: 740, pal: LIGHT('#7a62a8', '#4d3577', '#9b7fc7', '#433a52', '#665c78', '#b9a6d6') },
    { id: 'cuoi-dem-sao', name: 'Đêm sao', top: 300, bottom: 1180, maxW: 680, pal: LIGHT('#e9c66b', '#fff3d6', '#e9c66b', '#f1ece0', 'rgba(241,236,224,.78)', '#d9ac45'), shadow: true }
  ];
  var NAMES_EN = {
    'cuoi-song-hy': 'Red double happiness', 'cuoi-mau-don': 'Pink peony', 'cuoi-navy-vang': 'Navy & gold', 'cuoi-la-xanh': 'Greenery', 'cuoi-hy-kem': 'Cream double happiness',
    'cuoi-do-ruou': 'Burgundy', 'cuoi-kem-vang': 'Cream & gold', 'cuoi-vom-cong': 'Floral arch', 'cuoi-oai-huong': 'Lavender', 'cuoi-dem-sao': 'Starry night'
  };
  if (EN) TEMPLATES.forEach(function (t) { if (NAMES_EN[t.id]) t.name = NAMES_EN[t.id]; });
  var NAME_SIZE = { 'Great Vibes': 150, 'Dancing Script': 120, 'Playfair Display': 100 };

  var canvas = $('#card'), form = $('#maker-form');
  if (!canvas || !form || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var f = {
    head: $('#f-head'), groom: $('#f-groom'), bride: $('#f-bride'), brideFirst: $('#f-bride-first'),
    date: $('#f-date'), time: $('#f-time'), lunar: $('#f-lunar'), venue: $('#f-venue'), addr: $('#f-addr'),
    guest: $('#f-guest'), msg: $('#f-msg')
  };
  var state = { tpl: TEMPLATES[0].id, font: 'Great Vibes' };
  function findTpl(id) { for (var i = 0; i < TEMPLATES.length; i++) if (TEMPLATES[i].id === id) return TEMPLATES[i]; return null; }
  function bgSrc(t) { return IMG + 'mau/' + t.id + '.svg'; }

  // ====== Âm lịch (thuật toán Hồ Ngọc Đức, múi giờ +7) ======
  var INT = Math.floor, PI = Math.PI;
  function jdFromDate(dd, mm, yy) {
    var a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
    var jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    return jd;
  }
  function newMoon(k) {
    var T1 = k / 1236.85, T2 = T1 * T1, T3 = T2 * T1, dr = PI / 180;
    var Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T1 - 0.009173 * T2) * dr);
    var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    var Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    var F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    var C1 = (0.1734 - 0.000393 * T1) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr) - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr)) - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr)) + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    var dt = T1 < -11 ? 0.001 + 0.000839 * T1 + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T1 * T3 : -0.000278 + 0.000265 * T1 + 0.000262 * T2;
    return INT(Jd1 + C1 - dt + 0.5 + 7 / 24);
  }
  function sunLong(jdn) {
    var T1 = (jdn - 2451545.5 - 7 / 24) / 36525, T2 = T1 * T1, dr = PI / 180;
    var M = 357.52910 + 35999.05030 * T1 - 0.0001559 * T2 - 0.00000048 * T1 * T2;
    var L0 = 280.46645 + 36000.76983 * T1 + 0.0003032 * T2;
    var DL = (1.914600 - 0.004817 * T1 - 0.000014 * T2) * Math.sin(dr * M) + (0.019993 - 0.000101 * T1) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    var L = (L0 + DL) * dr;
    L = L - PI * 2 * INT(L / (PI * 2));
    return INT(L / PI * 6);
  }
  function month11(yy) {
    var k = INT((jdFromDate(31, 12, yy) - 2415021) / 29.530588853), nm = newMoon(k);
    return sunLong(nm) >= 9 ? newMoon(k - 1) : nm;
  }
  function leapOffset(a11) {
    var k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5), last, i = 1, arc = sunLong(newMoon(k + i));
    do { last = arc; i++; arc = sunLong(newMoon(k + i)); } while (arc !== last && i < 14);
    return i - 1;
  }
  function solar2lunar(dd, mm, yy) {
    var day = jdFromDate(dd, mm, yy), k = INT((day - 2415021.076998695) / 29.530588853);
    var start = newMoon(k + 1);
    if (start > day) start = newMoon(k);
    var a11 = month11(yy), b11 = a11, ly;
    if (a11 >= start) { ly = yy; a11 = month11(yy - 1); } else { ly = yy + 1; b11 = month11(yy + 1); }
    var ld = day - start + 1, diff = INT((start - a11) / 29), leap = 0, lm = diff + 11;
    if (b11 - a11 > 365) { var lo = leapOffset(a11); if (diff >= lo) { lm = diff + 10; if (diff === lo) leap = 1; } }
    if (lm > 12) lm -= 12;
    if (lm >= 11 && diff < 4) ly -= 1;
    return { d: ld, m: lm, y: ly, leap: leap };
  }
  var CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  var CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  var THU = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  var CHI_EN = ['Rat', 'Ox', 'Tiger', 'Cat', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
  var DAY_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MON_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function ord(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  window.tukaLunar = solar2lunar; // tiện kiểm tra trong console

  function dateParts(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3], dt = new Date(y, mo - 1, d), l = solar2lunar(d, mo, y);
    if (EN) return {
      d: d, m: mo, y: y, thu: DAY_EN[dt.getDay()], mon: MON_EN[mo - 1],
      lunar: 'Lunar date: ' + ord(l.d) + ' day, ' + (l.leap ? 'leap ' : '') + ord(l.m) + ' month, Year of the ' + CHI_EN[(l.y + 8) % 12]
    };
    return {
      d: d, m: mo, y: y, thu: THU[dt.getDay()],
      lunar: 'Tức ngày ' + l.d + ' tháng ' + l.m + (l.leap ? ' nhuận' : '') + ' năm ' + CAN[(l.y + 6) % 10] + ' ' + CHI[(l.y + 8) % 12]
    };
  }

  // ====== Lưới mẫu ======
  var grid = $('#tpl-grid');
  TEMPLATES.forEach(function (t) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'tpl';
    b.setAttribute('data-tpl', t.id);
    b.setAttribute('aria-label', (EN ? 'Template ' : 'Mẫu ') + t.name);
    b.innerHTML = '<img src="' + bgSrc(t) + '" alt="" width="120" height="150" decoding="async"><span>' + t.name + '</span>';
    grid.appendChild(b);
  });
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('.tpl');
    if (b) selectTpl(b.getAttribute('data-tpl'), true);
  });
  function selectTpl(id, byUser) {
    if (!findTpl(id)) return;
    state.tpl = id;
    $$('.tpl', grid).forEach(function (el) { el.setAttribute('aria-pressed', el.getAttribute('data-tpl') === id ? 'true' : 'false'); });
    if (byUser) T.track('card_template', { template: id, kind: 'wedding' });
    onChange();
  }

  T.setupTabs(form);
  T.setupChips(form);
  $$('input[name="font"]', form).forEach(function (r) {
    r.addEventListener('change', function () { if (r.checked) { state.font = r.value; onChange(); } });
  });
  form.addEventListener('input', onChange);
  form.addEventListener('change', onChange);

  var store = T.draft(EN ? 'tuka_wedding_en_v1' : 'tuka_wedding_v1'), saveT;
  function onChange() {
    T.syncChips(form);
    var dp = dateParts(f.date.value);
    $('#lunar-preview').textContent = dp ? dp.lunar : '';
    render();
    clearTimeout(saveT);
    saveT = setTimeout(function () {
      var d = { tpl: state.tpl, font: state.font };
      Object.keys(f).forEach(function (k) { d[k] = f[k].type === 'checkbox' ? f[k].checked : f[k].value; });
      store.save(d);
    }, 400);
  }

  // ====== Vẽ ======
  var pending = false, drawSeq = 0;
  function render() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; draw(); });
  }
  function draw() {
    var seq = ++drawSeq, t = findTpl(state.tpl);
    var all = Object.keys(f).map(function (k) { return f[k].value || ''; }).join(' ');
    var fonts = [
      [T.fontSpec(state.font, 100, state.font === 'Playfair Display' ? 400 : null, state.font === 'Playfair Display'), (f.groom.value + f.bride.value + '&') || 'A'],
      [T.fontSpec('Playfair Display', 100), '0123456789' + f.venue.value],
      [T.fontSpec('Charm', 40), all || 'A'],
      [T.fontSpec('Quicksand', 30), (all + (EN ? 'SATURDAY SUNDAY DECEMBER' : 'THỨ BẢY CHỦ NHẬT THÁNG')).toUpperCase()],
      [T.fontSpec('Quicksand', 30, 500), all || 'A']
    ];
    Promise.all([T.loadImage(bgSrc(t)), T.ensureFonts(fonts)]).then(function (r) {
      if (seq !== drawSeq) return;
      paint(r[0], t);
      canvas.parentNode.classList.add('ready');
    });
  }

  function time12(t) { var p = t.split(':'), h = +p[0]; return ((h + 11) % 12 + 1) + ':' + p[1] + (h < 12 ? ' AM' : ' PM'); }

  function orn(y, color, w) {
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2 - w / 2, y); ctx.lineTo(W / 2 - 16, y); ctx.moveTo(W / 2 + 16, y); ctx.lineTo(W / 2 + w / 2, y); ctx.stroke();
    ctx.translate(W / 2, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
  }

  function paint(bg, t) {
    var p = t.pal, top = t.top, bottom = t.bottom || 1225, maxW = t.maxW || 800;
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (bg) ctx.drawImage(bg, 0, 0, W, H); else { ctx.fillStyle = '#fbf6ec'; ctx.fillRect(0, 0, W, H); }

    var nameFont = state.font, nameItalic = nameFont === 'Playfair Display', nameWeight = nameItalic ? 400 : null;
    var bf = f.brideFirst.checked;
    var n1 = (bf ? f.bride : f.groom).value.trim(), n2 = (bf ? f.groom : f.bride).value.trim();
    var head = f.head.value.trim().toUpperCase(), dp = dateParts(f.date.value), time = f.time.value;
    var venue = f.venue.value.trim(), addr = f.addr.value.trim(), msg = f.msg.value.trim();
    var guest = f.guest.value.trim();
    if (guest && !/^(kính mời|trân trọng kính mời|mời|dear|to)\b/i.test(guest)) guest = (EN ? 'Dear ' : 'Kính mời: ') + guest;

    // Dựng các khối với hệ số co s; giảm s tới khi vừa vùng chữ
    function build(s) {
      var items = [], a;
      var add = function (h, gap, fn) { items.push({ h: h, gap: gap * s, fn: fn }); };
      if (head) add(36 * s, 16, function (y) { ctx.font = T.fontSpec('Quicksand', Math.round(30 * s)); ctx.fillStyle = p.head; T.spacedText(ctx, head, W / 2, y + 18 * s, 8 * s); });
      add(14, 34, function (y) { orn(y + 7, p.line, 220); });
      var ns = NAME_SIZE[nameFont] * s;
      [n1, '&', n2].forEach(function (n, i) {
        if (!n) return;
        if (i === 1) {
          var as = Math.round(ns * .55);
          add(as * 1.05, 0, function (y) { ctx.font = T.fontSpec(nameFont, as, nameWeight, nameItalic); ctx.fillStyle = p.amp; ctx.fillText('&', W / 2, y + as * .55); });
          return;
        }
        a = T.fit(ctx, n, nameFont, maxW, 1, Math.round(ns), Math.round(ns * .5), nameWeight, nameItalic);
        var sz = a.size;
        add(sz * 1.12, 0, function (y) {
          ctx.font = T.fontSpec(nameFont, sz, nameWeight, nameItalic); ctx.fillStyle = p.names;
          ctx.save(); if (t.shadow) { ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 3; }
          ctx.fillText(n, W / 2, y + sz * .58); ctx.restore();
        });
      });
      items[items.length - 1].gap = 44 * s;
      if (dp) {
        var ds = Math.round(118 * s);
        add(ds * 1.05, 6, function (y) {
          var cy = y + ds * .52, colW = Math.min(230, (maxW - ds * 1.4) / 2), off = ds * .78 + colW / 2;
          ctx.font = T.fontSpec('Playfair Display', ds); ctx.fillStyle = p.names; ctx.fillText(String(dp.d), W / 2, cy + ds * .04);
          ctx.font = T.fontSpec('Quicksand', Math.round(28 * s)); ctx.fillStyle = p.text;
          T.spacedText(ctx, dp.thu.toUpperCase(), W / 2 - off, cy, 4 * s);
          T.spacedText(ctx, EN ? dp.mon.toUpperCase() : 'THÁNG ' + dp.m, W / 2 + off, cy, 4 * s);
          ctx.strokeStyle = p.line; ctx.lineWidth = 2;
          [-1, 1].forEach(function (side) {
            var x = W / 2 + side * off;
            ctx.beginPath(); ctx.moveTo(x - colW / 2, cy - 34 * s); ctx.lineTo(x + colW / 2, cy - 34 * s); ctx.moveTo(x - colW / 2, cy + 34 * s); ctx.lineTo(x + colW / 2, cy + 34 * s); ctx.stroke();
          });
        });
        add(36 * s, 22, function (y) { ctx.font = T.fontSpec('Quicksand', Math.round(30 * s)); ctx.fillStyle = p.text; T.spacedText(ctx, String(dp.y), W / 2, y + 18 * s, 12 * s); });
      }
      if (time) add(40 * s, f.lunar.checked && dp ? 4 : 30, function (y) { ctx.font = T.fontSpec('Quicksand', Math.round(32 * s), 600); ctx.fillStyle = p.text; ctx.fillText(EN ? 'At ' + time12(time) : 'Vào lúc ' + time.replace(':', ' giờ ').replace(/ giờ 00$/, ' giờ'), W / 2, y + 20 * s); });
      if (f.lunar.checked && dp) add(42 * s, 30, function (y) { ctx.font = T.fontSpec('Charm', Math.round(36 * s)); ctx.fillStyle = p.soft; ctx.fillText('(' + dp.lunar + ')', W / 2, y + 21 * s); });
      if (venue) {
        a = T.fit(ctx, venue.toUpperCase(), 'Playfair Display', maxW, 2, Math.round(38 * s), Math.round(28 * s));
        var va = a;
        add(va.lines.length * va.size * 1.25, addr ? 8 : 34, function (y) { ctx.font = T.fontSpec('Playfair Display', va.size); ctx.fillStyle = p.names; va.lines.forEach(function (l, i) { ctx.fillText(l, W / 2, y + va.size * .62 + i * va.size * 1.25); }); });
      }
      if (addr) {
        a = T.fit(ctx, addr, 'Quicksand', maxW, 2, Math.round(28 * s), Math.round(22 * s), 500);
        var aa = a;
        add(aa.lines.length * aa.size * 1.4, 34, function (y) { ctx.font = T.fontSpec('Quicksand', aa.size, 500); ctx.fillStyle = p.soft; aa.lines.forEach(function (l, i) { ctx.fillText(l, W / 2, y + aa.size * .7 + i * aa.size * 1.4); }); });
      }
      if (guest) {
        a = T.fit(ctx, guest, 'Charm', maxW, 1, Math.round(44 * s), Math.round(30 * s));
        var ga = a;
        add(ga.size * 1.3, msg ? 6 : 0, function (y) { ctx.font = T.fontSpec('Charm', ga.size); ctx.fillStyle = p.head; ctx.fillText(guest, W / 2, y + ga.size * .65); });
      }
      if (msg) {
        a = T.fit(ctx, msg, 'Quicksand', maxW, 2, Math.round(27 * s), Math.round(21 * s), 500);
        var ma = a;
        add(ma.lines.length * ma.size * 1.45, 0, function (y) { ctx.font = T.fontSpec('Quicksand', ma.size, 500); ctx.fillStyle = p.soft; ma.lines.forEach(function (l, i) { ctx.fillText(l, W / 2, y + ma.size * .72 + i * ma.size * 1.45); }); });
      }
      var total = 0;
      items.forEach(function (it, i) { total += it.h + (i < items.length - 1 ? it.gap : 0); });
      return { items: items, total: total };
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var L, s = 1;
    do { L = build(s); s -= .04; } while (L.total > bottom - top && s > .6);
    var y = top + Math.max(0, (bottom - top - L.total) / 2);
    L.items.forEach(function (it) { it.fn(y); y += it.h + it.gap; });

    ctx.textAlign = 'right';
    ctx.font = T.fontSpec('Quicksand', 29);
    ctx.fillStyle = p.soft;
    ctx.globalAlpha = .92;
    ctx.fillText('tuka.vn', W - 34, H - 30);
    ctx.globalAlpha = 1;
  }

  // ====== Lưu / gửi + hộp gợi ý ======
  var sheet = T.setupSheet($('#app-sheet'));
  var COPY = EN ? {
    saved: ['Invitation saved', 'Your wedding invitation is ready!', 'Inviting many guests? Change the name in “Guest” and tap Save again to get a personal card for each guest.'],
    hold: ['Almost done', 'Press and hold to save', 'Press and hold the card image, then choose “Save image”.'],
    shared: ['Invitation sent', 'Wishing you a lifetime of happiness!', 'Change the guest name and tap Send to invite the next person.']
  } : {
    saved: ['Đã lưu thiệp cưới', 'Thiệp cưới đã sẵn sàng!', 'Mời nhiều khách? Đổi tên ở ô “Kính mời” rồi bấm Lưu lần nữa để có thiệp riêng cho từng người.'],
    hold: ['Sắp xong rồi', 'Nhấn giữ ảnh để lưu', 'Nhấn giữ vào ảnh thiệp rồi chọn “Lưu ảnh” để lưu vào máy.'],
    shared: ['Đã gửi thiệp', 'Chúc hai bạn trăm năm hạnh phúc!', 'Đổi tên khách mời rồi bấm Gửi để mời người tiếp theo.']
  };
  function slug(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase(); }
  T.setupExport({
    canvas: canvas, save: $('#btn-save'), share: $('#btn-share'), kind: 'wedding',
    template: function () { return state.tpl; },
    fileName: function () { return (EN ? 'wedding-invitation-' : 'thiep-cuoi-') + (slug(f.groom.value + '-' + f.bride.value) || 'tuka') + (f.guest.value.trim() ? '-' + slug(f.guest.value) : '') + '.jpg'; },
    shareTitle: EN ? 'Wedding invitation' : 'Thiệp cưới', shareText: EN ? 'Wedding invitation made at tuka.vn' : 'Thiệp cưới tạo tại tuka.vn',
    done: function (mode, url) {
      var c = COPY[mode];
      sheet.open({ mode: mode, kicker: c[0], title: c[1], hint: c[2], img: url, template: state.tpl, kind: 'wedding' });
    }
  });
  T.setupLayout($('#tao-thiep'), $('.maker-preview'));

  // ====== Khởi động ======
  var d = store.load();
  if (d) {
    Object.keys(f).forEach(function (k) { if (k in d) { if (f[k].type === 'checkbox') f[k].checked = !!d[k]; else f[k].value = d[k]; } });
    if (NAME_SIZE[d.font]) state.font = d.font;
    if (findTpl(d.tpl)) state.tpl = d.tpl;
  }
  var q = (location.search.match(/[?&]mau=([\w-]+)/) || [])[1];
  if (q && findTpl(q)) state.tpl = q;
  $$('input[name="font"]', form).forEach(function (r) { r.checked = r.value === state.font; });
  selectTpl(state.tpl, false);
})();
