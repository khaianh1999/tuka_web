/**
 * TuKA — Tạo thiệp chúc Tết online (trang /tao-thiep.html)
 * Vẽ thiệp 1080×1350 bằng <canvas> ngay trong trình duyệt; không gửi dữ liệu lên máy chủ.
 * Thêm mẫu: thêm một dòng vào TEMPLATES (nền 4:5 đặt ở assets/images/mau/).
 */
(function () {
  'use strict';

  var W = 1080, H = 1350;
  var IMG = 'assets/images/';
  var track = function (n, p) { if (window.tukaTrack) window.tukaTrack(n, p); };

  // Lời chúc mặc định theo dịp. Đổi mẫu khác dịp sẽ thay các ô người dùng chưa sửa.
  var OCCASIONS = {
    tet: { title: 'Chúc Mừng Năm Mới', wish: 'An khang thịnh vượng', tag: 'Xuân Đinh Mùi 2027', cdOn: true },
    noel: { title: 'Merry Christmas', wish: 'Giáng sinh an lành', tag: 'Noel 2026', cdOn: false }
  };

  var TEMPLATES = [
    { id: 'do-son', name: 'Đỏ son', occ: 'tet' },
    { id: 'tet-mai-vang', name: 'Mai vàng', occ: 'tet' },
    { id: 'dao-hong', name: 'Đào hồng', occ: 'tet', light: true },
    { id: 'tet-li-xi', name: 'Lì xì đỏ', occ: 'tet' },
    { id: 'phao-hoa', name: 'Pháo hoa', occ: 'tet' },
    { id: 'gs-cay-thong', name: 'Cây thông Noel', occ: 'noel' },
    { id: 'den-long', name: 'Đèn lồng đêm', vip: true, thumb: 'thiep/den-long.webp' },
    { id: 'tet-giay-do', name: 'Giấy đỏ thư pháp', vip: true, thumb: 'thiep/tet-giay-do.webp' }
  ];

  var FONT_WEIGHT = { 'Dancing Script': 700, 'Charm': 700, 'Pattaya': 400 };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var canvas = $('#card');
  var form = $('#maker-form');
  if (!canvas || !form || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');

  var f = {
    title: $('#f-title'), wish: $('#f-wish'), cdOn: $('#f-cd-on'), cdL: $('#f-cd-l'), cdR: $('#f-cd-r'),
    to: $('#f-to'), from: $('#f-from'), tag: $('#f-tag')
  };

  var state = { tpl: 'do-son', font: 'Dancing Script' };
  var bgCache = {};

  // ====== Lưu nháp trong trình duyệt (tiện khi rời trang sang Zalo rồi quay lại) ======
  var KEY = 'tuka_card_v1';
  function saveDraft() {
    try {
      var d = { tpl: state.tpl, font: state.font };
      Object.keys(f).forEach(function (k) { d[k] = f[k].type === 'checkbox' ? f[k].checked : f[k].value; });
      localStorage.setItem(KEY, JSON.stringify(d));
    } catch (e) { /* bỏ qua */ }
  }
  function loadDraft() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!d) return;
      Object.keys(f).forEach(function (k) {
        if (!(k in d)) return;
        if (f[k].type === 'checkbox') f[k].checked = !!d[k]; else f[k].value = d[k];
      });
      if (FONT_WEIGHT[d.font]) state.font = d.font;
      if (findTpl(d.tpl) && !findTpl(d.tpl).vip) state.tpl = d.tpl;
    } catch (e) { /* bỏ qua */ }
  }

  function findTpl(id) { for (var i = 0; i < TEMPLATES.length; i++) if (TEMPLATES[i].id === id) return TEMPLATES[i]; return null; }

  // ====== Dựng lưới chọn mẫu ======
  var grid = $('#tpl-grid');
  TEMPLATES.forEach(function (t) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tpl' + (t.vip ? ' is-vip' : '');
    b.setAttribute('data-tpl', t.id);
    b.setAttribute('aria-label', (t.vip ? 'Mẫu VIP trong app: ' : 'Mẫu ') + t.name);
    b.innerHTML = '<img src="' + IMG + (t.thumb || 'mau/' + t.id + '.webp') + '" alt="" width="120" height="150"' + (t.vip ? ' loading="lazy"' : '') + ' decoding="async">' +
      '<span>' + t.name + '</span>' + (t.vip ? '<i class="tag vip">VIP</i>' : '');
    b.addEventListener('click', function () {
      if (t.vip) { track('card_vip_click', { template: t.id }); openSheet('vip', t); return; }
      selectTpl(t.id, true);
    });
    grid.appendChild(b);
  });

  function selectTpl(id, byUser) {
    var prev = findTpl(state.tpl), next = findTpl(id);
    if (!next || next.vip) return;
    if (byUser && prev && prev.occ !== next.occ) {
      var a = OCCASIONS[prev.occ], z = OCCASIONS[next.occ];
      ['title', 'wish', 'tag'].forEach(function (k) {
        if (!f[k].value.trim() || f[k].value === a[k]) f[k].value = z[k];
      });
      if (f.cdOn.checked === a.cdOn) f.cdOn.checked = z.cdOn;
      syncCd();
    }
    state.tpl = id;
    $$('.tpl', grid).forEach(function (el) { el.setAttribute('aria-pressed', el.getAttribute('data-tpl') === id ? 'true' : 'false'); });
    if (byUser) track('card_template', { template: id });
    render();
  }

  // ====== Tabs ======
  var tabs = $$('.m-tabs [role="tab"]');
  function showTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
    // Mobile: nếu đã cuộn quá đầu bảng chỉnh, đưa nội dung tab mới lên ngay dưới thanh tab
    var bar = tab.parentNode, top = parseFloat(getComputedStyle(bar).top);
    if (getComputedStyle(bar).position === 'sticky' && form.getBoundingClientRect().top < top) {
      window.scrollTo({ top: window.scrollY + form.getBoundingClientRect().top + parseFloat(getComputedStyle(form).paddingTop) - top });
    }
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { showTab(t); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); showTab(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });

  // ====== Gợi ý nhanh (chip) ======
  $$('.chips').forEach(function (box) {
    var input = $('#' + box.getAttribute('data-for'));
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      input.value = b.textContent.trim();
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });
  function syncChips() {
    $$('.chips').forEach(function (box) {
      var v = $('#' + box.getAttribute('data-for')).value.trim();
      $$('button', box).forEach(function (b) { b.setAttribute('aria-pressed', b.textContent.trim() === v ? 'true' : 'false'); });
    });
    $$('#cd-list button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-l') === f.cdL.value && b.getAttribute('data-r') === f.cdR.value ? 'true' : 'false');
    });
  }

  $('#cd-list').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    f.cdL.value = b.getAttribute('data-l');
    f.cdR.value = b.getAttribute('data-r');
    f.cdOn.checked = true;
    syncCd();
    onChange();
  });
  function syncCd() { form.classList.toggle('cd-off', !f.cdOn.checked); }

  $$('input[name="font"]').forEach(function (r) {
    r.addEventListener('change', function () { if (r.checked) { state.font = r.value; onChange(); } });
  });

  form.addEventListener('input', function (e) {
    if (e.target === f.cdOn) syncCd();
    onChange();
  });
  form.addEventListener('change', function (e) { if (e.target === f.cdOn) { syncCd(); onChange(); } });

  var saveT;
  function onChange() {
    syncChips();
    render();
    clearTimeout(saveT);
    saveT = setTimeout(saveDraft, 400);
  }

  // ====== Vẽ ======
  function loadBg(id) {
    if (bgCache[id]) return bgCache[id];
    bgCache[id] = new Promise(function (res) {
      var im = new Image();
      im.decoding = 'async';
      im.onload = function () { res(im); };
      im.onerror = function () { res(null); };
      im.src = IMG + 'mau/' + id + '.webp';
    });
    return bgCache[id];
  }

  function fontSpec(fam, size) { return (FONT_WEIGHT[fam] || 600) + ' ' + size + 'px "' + fam + '"'; }

  // Đợi font có đủ glyph cho đoạn chữ (Google Fonts tách theo bảng mã tiếng Việt)
  function ensureFonts(list) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(list.map(function (x) {
      return document.fonts.check(x[0], x[1]) ? null : document.fonts.load(x[0], x[1]).catch(function () {});
    }));
  }

  function wrapLines(text, maxW) {
    var words = text.split(/\s+/).filter(Boolean), lines = [], cur = '';
    words.forEach(function (w) {
      var t = cur ? cur + ' ' + w : w;
      if (cur && ctx.measureText(t).width > maxW) { lines.push(cur); cur = w; } else cur = t;
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function fit(text, fam, maxW, maxLines, start, min) {
    for (var s = start; s >= min; s -= 3) {
      ctx.font = fontSpec(fam, s);
      var lines = wrapLines(text, maxW);
      var ok = lines.length <= maxLines && lines.every(function (l) { return ctx.measureText(l).width <= maxW; });
      if (ok) return { size: s, lines: lines };
    }
    ctx.font = fontSpec(fam, min);
    return { size: min, lines: wrapLines(text, maxW) };
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawScroll(x, y, w, h, text) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    var g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, '#9e0f26'); g.addColorStop(.5, '#b8142e'); g.addColorStop(1, '#8a0d21');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.restore();

    ctx.strokeStyle = '#e8b931'; ctx.lineWidth = 3;
    roundRect(x + 12, y + 14, w - 24, h - 28, 8); ctx.stroke();

    var rod = ctx.createLinearGradient(0, 0, 0, 16);
    rod.addColorStop(0, '#f6d77a'); rod.addColorStop(1, '#a8781c');
    [y - 10, y + h - 6].forEach(function (ry) {
      ctx.save(); ctx.translate(0, ry); ctx.fillStyle = rod;
      roundRect(x - 14, 0, w + 28, 16, 8); ctx.fill(); ctx.restore();
    });

    var words = text.split(/\s+/).filter(Boolean);
    if (!words.length) return;
    var innerW = w - 44, innerH = h - 70;
    var size = Math.min(70, innerH / (words.length * 1.16));
    ctx.font = fontSpec('Pattaya', size);
    var widest = Math.max.apply(null, words.map(function (wd) { return ctx.measureText(wd).width; }));
    if (widest > innerW) { size = size * innerW / widest; ctx.font = fontSpec('Pattaya', size); }
    var lh = size * 1.16, top = y + h / 2 - (words.length * lh) / 2 + lh / 2;
    ctx.fillStyle = '#f7cf62';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    words.forEach(function (wd, i) { ctx.fillText(wd, x + w / 2, top + i * lh); });
  }

  function values() {
    var to = f.to.value.trim();
    if (to && !/^gửi\b/i.test(to)) to = 'Gửi ' + to;
    var from = f.from.value.trim();
    return {
      title: f.title.value.trim(), wish: f.wish.value.trim(), to: to, from: from ? '— ' + from + ' —' : '',
      tag: f.tag.value.trim(), cdOn: f.cdOn.checked, cdL: f.cdL.value.trim(), cdR: f.cdR.value.trim()
    };
  }

  var pending = false;
  function render() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; draw(); });
  }

  var drawSeq = 0;
  function draw() {
    var seq = ++drawSeq;
    var v = values(), t = findTpl(state.tpl);
    var fonts = [
      [fontSpec(state.font, 100), v.title || 'A'],
      [fontSpec('Charm', 60), (v.wish + v.to + v.from) || 'A'],
      [fontSpec('Pattaya', 60), (v.cdL + v.cdR) || 'A'],
      ['700 34px "Quicksand"', (v.tag + 'tuka.vn').toUpperCase()]
    ];
    Promise.all([loadBg(t.id), ensureFonts(fonts)]).then(function (r) {
      if (seq !== drawSeq) return; // đã có lần vẽ mới hơn
      paint(r[0], t, v);
      canvas.parentNode.classList.add('ready');
    });
  }

  function paint(bg, t, v) {
    var light = !!t.light;
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (bg) ctx.drawImage(bg, 0, 0, W, H);
    else { ctx.fillStyle = '#7f0c1f'; ctx.fillRect(0, 0, W, H); }

    // Nền sáng có họa tiết chạy qua giữa: phủ một quầng sáng mờ để chữ dễ đọc
    if (light) {
      var glow = ctx.createRadialGradient(W / 2, 640, 40, W / 2, 640, 520);
      glow.addColorStop(0, 'rgba(255,250,244,.82)');
      glow.addColorStop(.6, 'rgba(255,250,244,.55)');
      glow.addColorStop(1, 'rgba(255,250,244,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
    }

    var cd = v.cdOn && (v.cdL || v.cdR);
    if (cd) {
      var sw = 196, sy = 380, sh = 600;
      if (v.cdL) drawScroll(26, sy, sw, sh, v.cdL);
      if (v.cdR) drawScroll(W - 26 - sw, sy, sw, sh, v.cdR);
    }
    var maxW = cd ? 560 : 860;

    var cTitle = light ? '#8e0e22' : '#fff3d6';
    var cWish = light ? '#b0122f' : '#f2c45a';
    var cSmall = light ? '#6d1020' : 'rgba(255,243,214,.92)';

    // Khối chữ giữa thiệp: Gửi … / Tiêu đề / Lời chúc / Ký tên
    var parts = [];
    if (v.to) { var a = fit(v.to, 'Charm', maxW, 1, 48, 30); parts.push({ fam: 'Charm', size: a.size, lines: a.lines, lh: 1.25, color: cSmall, gap: 26 }); }
    if (v.title) { var b = fit(v.title, state.font, maxW, 2, cd ? 118 : 132, 54); parts.push({ fam: state.font, size: b.size, lines: b.lines, lh: 1.14, color: cTitle, gap: 30, big: true }); }
    if (v.wish) { var c = fit(v.wish, 'Charm', maxW, 3, 62, 34); parts.push({ fam: 'Charm', size: c.size, lines: c.lines, lh: 1.3, color: cWish, gap: 30 }); }
    if (v.from) { var d = fit(v.from, 'Charm', maxW, 1, 46, 28); parts.push({ fam: 'Charm', size: d.size, lines: d.lines, lh: 1.25, color: cSmall, gap: 0 }); }

    var total = 0;
    parts.forEach(function (p, i) { total += p.lines.length * p.size * p.lh + (i < parts.length - 1 ? p.gap : 0); });
    var y = Math.max(170, 640 - total / 2);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    parts.forEach(function (p) {
      ctx.font = fontSpec(p.fam, p.size);
      ctx.fillStyle = p.color;
      ctx.save();
      if (!light) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = p.big ? 26 : 16; ctx.shadowOffsetY = 3; }
      p.lines.forEach(function (l) {
        var lh = p.size * p.lh;
        ctx.fillText(l, W / 2, y + lh / 2);
        y += lh;
      });
      ctx.restore();
      y += p.gap;
    });

    // Dòng cuối dạng viên thuốc
    if (v.tag) {
      var txt = v.tag.toUpperCase();
      ctx.font = '700 34px "Quicksand", sans-serif';
      var sp = 6, tw = 0;
      for (var i = 0; i < txt.length; i++) tw += ctx.measureText(txt[i]).width + (i < txt.length - 1 ? sp : 0);
      var pw = tw + 96, ph = 78, px = (W - pw) / 2, py = 1200 - ph / 2;
      ctx.fillStyle = light ? 'rgba(142,14,34,.9)' : 'rgba(25,6,6,.55)';
      roundRect(px, py, pw, ph, ph / 2); ctx.fill();
      ctx.fillStyle = '#fff3d6';
      ctx.textAlign = 'left';
      var x = (W - tw) / 2;
      for (var j = 0; j < txt.length; j++) { ctx.fillText(txt[j], x, 1201); x += ctx.measureText(txt[j]).width + sp; }
    }

    // Dấu nhỏ góc phải
    ctx.textAlign = 'right';
    ctx.font = '700 26px "Quicksand", sans-serif';
    ctx.fillStyle = light ? 'rgba(110,16,32,.55)' : 'rgba(255,248,231,.55)';
    ctx.fillText('tuka.vn', W - 30, H - 32);
  }

  // ====== Xuất ảnh ======
  var ua = navigator.userAgent || '';
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|Zalo|Line\/|TikTok|musical_ly/i.test(ua);
  var lastUrl = null;

  function getBlob() {
    return new Promise(function (res) {
      if (canvas.toBlob) canvas.toBlob(function (b) { res(b); }, 'image/jpeg', 0.93);
      else {
        var bin = atob(canvas.toDataURL('image/jpeg', 0.93).split(',')[1]), arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        res(new Blob([arr], { type: 'image/jpeg' }));
      }
    });
  }
  function fileName() { return 'thiep-' + state.tpl + '-tuka.jpg'; }

  var btnSave = $('#btn-save'), btnShare = $('#btn-share');

  btnSave.addEventListener('click', function () {
    btnSave.disabled = true;
    getBlob().then(function (blob) {
      btnSave.disabled = false;
      if (!blob) return;
      if (lastUrl) URL.revokeObjectURL(lastUrl);
      lastUrl = URL.createObjectURL(blob);
      var method = 'preview';
      if (!inApp) {
        var a = document.createElement('a');
        a.href = lastUrl; a.download = fileName();
        document.body.appendChild(a); a.click(); a.remove();
        method = 'download';
      }
      track('card_save', { template: state.tpl, method: method });
      openSheet(method === 'download' ? 'saved' : 'hold');
    });
  });

  // Nút "Gửi" chỉ hiện khi trình duyệt chia sẻ được file ảnh (đa số điện thoại)
  try {
    var probe = new File([new Blob(['x'], { type: 'image/jpeg' })], 'a.jpg', { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [probe] })) btnShare.hidden = false;
  } catch (e) { /* không hỗ trợ */ }

  btnShare.addEventListener('click', function () {
    getBlob().then(function (blob) {
      if (!blob) return;
      var file = new File([blob], fileName(), { type: 'image/jpeg' });
      if (lastUrl) URL.revokeObjectURL(lastUrl);
      lastUrl = URL.createObjectURL(blob);
      navigator.share({ files: [file], title: 'Thiệp chúc Tết', text: 'Thiệp chúc Tết tạo tại tuka.vn' }).then(function () {
        track('card_share', { template: state.tpl });
        openSheet('shared');
      }).catch(function () { /* người dùng hủy */ });
    });
  });

  // ====== Hộp gợi ý tải app ======
  var sheet = $('#app-sheet');
  var COPY = {
    saved: ['Đã lưu thiệp', 'Thiệp của bạn đã sẵn sàng!', 'Ảnh đã được tải về máy. Nếu chưa thấy, nhấn giữ vào ảnh để lưu.'],
    hold: ['Sắp xong rồi', 'Nhấn giữ ảnh để lưu', 'Nhấn giữ vào ảnh thiệp rồi chọn “Lưu ảnh” để lưu vào máy.'],
    shared: ['Đã gửi thiệp', 'Người nhận sẽ thích lắm!', 'Gửi thêm cho người khác? Đổi tên người nhận rồi bấm Gửi lần nữa.'],
    vip: ['Mẫu VIP', '', 'Mẫu này và nhiều mẫu thiệp cao cấp khác có trong app TuKA, miễn phí tải về.']
  };
  function openSheet(mode, tpl) {
    var c = COPY[mode];
    $('#sheet-kicker').textContent = c[0];
    $('#sheet-title').textContent = mode === 'vip' ? 'Mẫu “' + tpl.name + '” có trong app' : c[1];
    $('#sheet-hint').textContent = c[2];
    var img = $('#sheet-img');
    img.src = mode === 'vip' ? IMG + tpl.thumb : lastUrl;
    sheet.setAttribute('data-mode', mode);
    $('.sheet-later', sheet).textContent = mode === 'vip' ? 'Chọn mẫu miễn phí' : 'Để sau, tạo thiệp khác';
    document.documentElement.classList.add('sheet-open');
    if (sheet.showModal) { if (!sheet.open) sheet.showModal(); } else sheet.setAttribute('open', '');
    track('card_sheet_view', { mode: mode, template: tpl ? tpl.id : state.tpl });
  }
  function closeSheet() {
    if (sheet.close && sheet.open) sheet.close(); else sheet.removeAttribute('open');
    document.documentElement.classList.remove('sheet-open');
  }
  sheet.addEventListener('close', function () { document.documentElement.classList.remove('sheet-open'); });
  sheet.addEventListener('click', function (e) {
    // Nút Store khi app chưa lên kệ trỏ về #tai-ngay: đóng hộp để cuộn tới khối tải app
    if (e.target.closest('[data-close]') || e.target.closest('a[href^="#"]') || e.target === sheet) closeSheet();
  });

  // Thanh nút lưu đáy màn hình (mobile) chỉ hiện khi trình tạo thiệp đang trong khung nhìn
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { document.body.classList.toggle('maker-in', e[0].isIntersecting); }, { rootMargin: '-45% 0px -35% 0px' })
      .observe($('#tao-thiep'));
  } else document.body.classList.add('maker-in');

  // Mobile: thanh tab dính ngay dưới khung xem trước (cần biết chiều cao khung)
  var pv = $('.maker-preview');
  function setPv() { document.documentElement.style.setProperty('--pv-h', pv.offsetHeight + 'px'); }
  if (window.ResizeObserver) new ResizeObserver(setPv).observe(pv); else window.addEventListener('resize', setPv);
  setPv();

  // ====== Khởi động ======
  loadDraft();
  var q = (location.search.match(/[?&]mau=([\w-]+)/) || [])[1];
  $$('input[name="font"]').forEach(function (r) { r.checked = r.value === state.font; });
  syncCd();
  if (q && findTpl(q) && !findTpl(q).vip) selectTpl(q, true); // ?mau=dao-hong từ trang khác
  else selectTpl(state.tpl, false);
  syncChips();
})();
