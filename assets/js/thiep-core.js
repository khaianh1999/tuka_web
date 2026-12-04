/**
 * TuKA — lõi dùng chung cho trình tạo thiệp (tao-thiep.js, thiep-cuoi.js).
 * Vẽ canvas 1080×1350 ngay trong trình duyệt, không gửi dữ liệu lên máy chủ.
 */
(function () {
  'use strict';

  var W = 1080, H = 1350;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var track = function (n, p) { if (window.tukaTrack) window.tukaTrack(n, p); };

  var imgCache = {};
  function loadImage(src) {
    if (imgCache[src]) return imgCache[src];
    imgCache[src] = new Promise(function (res) {
      var im = new Image();
      im.decoding = 'async';
      im.onload = function () { res(im); };
      im.onerror = function () { res(null); };
      im.src = src;
    });
    return imgCache[src];
  }

  var WEIGHT = { 'Dancing Script': 700, 'Charm': 700, 'Pattaya': 400, 'Great Vibes': 400, 'Playfair Display': 700, 'Quicksand': 700 };
  function fontSpec(fam, size, weight, italic) {
    return (italic ? 'italic ' : '') + (weight || WEIGHT[fam] || 600) + ' ' + size + 'px "' + fam + '", sans-serif';
  }

  // Đợi font có đủ glyph cho đoạn chữ (Google Fonts tách theo bảng mã tiếng Việt)
  function ensureFonts(list) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(list.map(function (x) {
      return document.fonts.check(x[0], x[1]) ? null : document.fonts.load(x[0], x[1]).catch(function () {});
    }));
  }

  function wrapLines(ctx, text, maxW) {
    var words = String(text).split(/\s+/).filter(Boolean), lines = [], cur = '';
    words.forEach(function (w) {
      var t = cur ? cur + ' ' + w : w;
      if (cur && ctx.measureText(t).width > maxW) { lines.push(cur); cur = w; } else cur = t;
    });
    if (cur) lines.push(cur);
    return lines;
  }

  // Chia lại các dòng cho đều nhau (tránh dòng cuối chỉ còn một chữ): bề ngang nhỏ nhất vẫn giữ nguyên số dòng
  function balance(ctx, text, lines, maxW) {
    if (lines.length < 2) return lines;
    var lo = maxW / lines.length, hi = maxW, best = lines;
    for (var i = 0; i < 12; i++) {
      var mid = (lo + hi) / 2, l = wrapLines(ctx, text, mid);
      if (l.length <= lines.length && l.every(function (x) { return ctx.measureText(x).width <= mid || x.indexOf(' ') < 0; })) { best = l; hi = mid; } else lo = mid;
    }
    return best;
  }

  // Tìm cỡ chữ lớn nhất để đoạn chữ vừa maxW trong tối đa maxLines dòng
  function fit(ctx, text, fam, maxW, maxLines, start, min, weight, italic) {
    for (var s = start; s >= min; s -= 2) {
      ctx.font = fontSpec(fam, s, weight, italic);
      var lines = wrapLines(ctx, text, maxW);
      if (lines.length <= maxLines && lines.every(function (l) { return ctx.measureText(l).width <= maxW; })) return { size: s, lines: balance(ctx, text, lines, maxW) };
    }
    ctx.font = fontSpec(fam, min, weight, italic);
    return { size: min, lines: wrapLines(ctx, text, maxW) };
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Chữ giãn cách (canvas.letterSpacing chưa có ở mọi trình duyệt)
  function spacedWidth(ctx, text, sp) {
    var w = 0;
    for (var i = 0; i < text.length; i++) w += ctx.measureText(text[i]).width + (i < text.length - 1 ? sp : 0);
    return w;
  }
  function spacedText(ctx, text, cx, y, sp) {
    var x = cx - spacedWidth(ctx, text, sp) / 2, align = ctx.textAlign;
    ctx.textAlign = 'left';
    for (var i = 0; i < text.length; i++) { ctx.fillText(text[i], x, y); x += ctx.measureText(text[i]).width + sp; }
    ctx.textAlign = align;
  }

  // ====== Tabs ======
  function setupTabs(form) {
    var tabs = $$('.m-tabs [role="tab"]', form);
    function show(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        $('#' + t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
      // Mobile: nếu đã cuộn quá đầu bảng chỉnh, đưa nội dung tab mới lên ngay dưới thanh tab
      var bar = tab.parentNode, cs = getComputedStyle(bar), top = parseFloat(cs.top);
      if (cs.position === 'sticky' && form.getBoundingClientRect().top < top) {
        window.scrollTo({ top: window.scrollY + form.getBoundingClientRect().top + parseFloat(getComputedStyle(form).paddingTop) - top });
      }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var vis = tabs.filter(function (x) { return !x.hidden; }), j = vis.indexOf(t);
        show(vis[(j + d + vis.length) % vis.length], true);
      });
    });
    return { show: show, tabs: tabs };
  }

  // ====== Gợi ý nhanh: <div class="chips" data-for="id-ô-nhập"> ======
  function setupChips(form) {
    form.addEventListener('click', function (e) {
      var b = e.target.closest('.chips button');
      if (!b) return;
      var input = $('#' + b.parentNode.getAttribute('data-for'));
      input.value = b.getAttribute('data-v') || b.textContent.trim();
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }
  function syncChips(form) {
    $$('.chips', form).forEach(function (box) {
      var v = $('#' + box.getAttribute('data-for')).value.trim();
      $$('button', box).forEach(function (b) { b.setAttribute('aria-pressed', (b.getAttribute('data-v') || b.textContent.trim()) === v ? 'true' : 'false'); });
    });
  }
  function fillChips(box, list) {
    box.innerHTML = '';
    list.forEach(function (t) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; box.appendChild(b); });
  }

  // ====== Nháp trong trình duyệt ======
  function draft(key) {
    return {
      load: function () { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } },
      save: function (d) { try { localStorage.setItem(key, JSON.stringify(d)); } catch (e) { /* bỏ qua */ } }
    };
  }

  // ====== Bố cục mobile: thanh lưu đáy màn hình + tab dính dưới khung xem trước ======
  function setupLayout(section, preview) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { document.body.classList.toggle('maker-in', e[0].isIntersecting); }, { rootMargin: '-45% 0px -35% 0px' }).observe(section);
    } else document.body.classList.add('maker-in');
    function setPv() { document.documentElement.style.setProperty('--pv-h', preview.offsetHeight + 'px'); }
    if (window.ResizeObserver) new ResizeObserver(setPv).observe(preview); else window.addEventListener('resize', setPv);
    setPv();
  }

  // ====== Hộp gợi ý tải app ======
  function setupSheet(sheet) {
    function close() {
      if (sheet.close && sheet.open) sheet.close(); else sheet.removeAttribute('open');
      document.documentElement.classList.remove('sheet-open');
    }
    sheet.addEventListener('close', function () { document.documentElement.classList.remove('sheet-open'); });
    sheet.addEventListener('click', function (e) {
      // Nút Store khi app chưa lên kệ trỏ về #tai-ngay: đóng hộp để cuộn tới khối tải app
      if (e.target.closest('[data-close]') || e.target.closest('a[href^="#"]') || e.target === sheet) close();
    });
    return {
      open: function (o) {
        $('#sheet-kicker').textContent = o.kicker;
        $('#sheet-title').textContent = o.title;
        $('#sheet-hint').textContent = o.hint;
        $('#sheet-img').src = o.img;
        $('.sheet-later', sheet).textContent = o.later || 'Để sau, tạo thiệp khác';
        sheet.setAttribute('data-mode', o.mode);
        document.documentElement.classList.add('sheet-open');
        if (sheet.showModal) { if (!sheet.open) sheet.showModal(); } else sheet.setAttribute('open', '');
        track('card_sheet_view', { mode: o.mode, template: o.template, kind: o.kind });
      },
      close: close
    };
  }

  // ====== Lưu / chia sẻ ảnh ======
  var ua = navigator.userAgent || '';
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|Zalo|Line\/|TikTok|musical_ly/i.test(ua);

  function setupExport(o) {
    var lastUrl = null;
    function blob() {
      return new Promise(function (res) {
        if (o.canvas.toBlob) o.canvas.toBlob(function (b) { res(b); }, 'image/jpeg', 0.93);
        else {
          var bin = atob(o.canvas.toDataURL('image/jpeg', 0.93).split(',')[1]), arr = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          res(new Blob([arr], { type: 'image/jpeg' }));
        }
      });
    }
    function keep(b) { if (lastUrl) URL.revokeObjectURL(lastUrl); lastUrl = URL.createObjectURL(b); return lastUrl; }

    o.save.addEventListener('click', function () {
      o.save.disabled = true;
      blob().then(function (b) {
        o.save.disabled = false;
        if (!b) return;
        var url = keep(b), method = 'preview';
        if (!inApp) {
          var a = document.createElement('a');
          a.href = url; a.download = o.fileName();
          document.body.appendChild(a); a.click(); a.remove();
          method = 'download';
        }
        track('card_save', { template: o.template(), method: method, kind: o.kind });
        o.done(method === 'download' ? 'saved' : 'hold', url);
      });
    });

    // Nút "Gửi" chỉ hiện khi trình duyệt chia sẻ được file ảnh (đa số điện thoại)
    try {
      var probe = new File([new Blob(['x'], { type: 'image/jpeg' })], 'a.jpg', { type: 'image/jpeg' });
      if (navigator.canShare && navigator.canShare({ files: [probe] })) o.share.hidden = false;
    } catch (e) { /* không hỗ trợ */ }

    o.share.addEventListener('click', function () {
      blob().then(function (b) {
        if (!b) return;
        var file = new File([b], o.fileName(), { type: 'image/jpeg' }), url = keep(b);
        navigator.share({ files: [file], title: o.shareTitle, text: o.shareText }).then(function () {
          track('card_share', { template: o.template(), kind: o.kind });
          o.done('shared', url);
        }).catch(function () { /* người dùng hủy */ });
      });
    });
  }

  window.TukaCard = {
    W: W, H: H, $: $, $$: $$, track: track, loadImage: loadImage, fontSpec: fontSpec, ensureFonts: ensureFonts,
    wrapLines: wrapLines, fit: fit, roundRect: roundRect, spacedWidth: spacedWidth, spacedText: spacedText,
    setupTabs: setupTabs, setupChips: setupChips, syncChips: syncChips, fillChips: fillChips, draft: draft,
    setupLayout: setupLayout, setupSheet: setupSheet, setupExport: setupExport
  };
})();
