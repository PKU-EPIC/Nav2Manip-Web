/* Nav2Manip project page: interactions. Data lives in data.js (window.N2M). */
(function () {
  'use strict';
  var D = window.N2M;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var mmss = function (t) { t = Math.round(t); return (t / 60 | 0) + ':' + ('0' + t % 60).slice(-2); };

  /* ---------- nav: solid after hero, active section ---------- */
  var nav = $('#nav');
  var hero = $('.hero');
  function onScroll() { nav.classList.toggle('solid', window.scrollY > hero.offsetHeight - 80); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if ('IntersectionObserver' in window) {
    var links = $$('.nav-links a');
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main .sec').forEach(function (s) { so.observe(s); });
  }

  /* ---------- reveal + one-shot animations ---------- */
  var onReveal = [];
  function revealAll() { $$('.reveal').forEach(function (el) { el.classList.add('in'); }); onReveal.forEach(function (f) { f.fn(); }); }
  if (!('IntersectionObserver' in window) || reduce) { setTimeout(revealAll, 0); }
  else {
    document.documentElement.classList.add('animate');
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in'); ro.unobserve(e.target);
        onReveal.forEach(function (f) { if (f.el === e.target || e.target.contains(f.el)) f.fn(); });
      });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(function (el) { ro.observe(el); });
  }
  function whenSeen(el, fn) { var done = false; onReveal.push({ el: el, fn: function () { if (!done) { done = true; fn(); } } }); }

  /* ---------- count-up stats ---------- */
  $$('[data-count]').forEach(function (el) {
    var to = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length;
    var pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    whenSeen(el.closest('.reveal'), function () {
      if (reduce) return;
      var t0 = performance.now(), dur = 1300;
      (function tick(now) {
        var k = Math.min(1, (now - t0) / dur); k = 1 - Math.pow(1 - k, 3);
        el.textContent = pre + (to * k).toFixed(dec) + suf;
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    });
  });

  /* ---------- video chapters ---------- */
  var mv = $('#main-video'), ch = $('#chapters');
  ch.innerHTML = D.chapters.map(function (c) { return '<li><button data-t="' + c[0] + '"><span>' + mmss(c[0]) + '</span>' + esc(c[1]) + '</button></li>'; }).join('');
  ch.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    mv.currentTime = parseFloat(b.dataset.t);
    var playback = mv.play();
    if (playback) playback.catch(function (error) {
      if (error.name !== 'AbortError') mv.focus();
    });
  });
  mv.addEventListener('timeupdate', function () {
    var bs = $$('button', ch), cur = 0;
    bs.forEach(function (b, i) { if (mv.currentTime + 0.3 >= parseFloat(b.dataset.t)) cur = i; });
    bs.forEach(function (b, i) { b.classList.toggle('on', i === cur && mv.currentTime > 0); });
  });

  /* ---------- ATM attention-mask demo ---------- */
  var mg = $('#mask-grid'), groups = ['History', 'Current', 'Text', 'Action'];
  var allow = function (q, k, naive) { return q === 3 ? (k !== 0 || naive) : k !== 3; };
  function drawMask(naive) {
    var h = '<div></div>' + groups.map(function (g) { return '<div class="lab top">' + g + '</div>'; }).join('');
    groups.forEach(function (gq, q) {
      h += '<div class="lab">' + gq + '</div>';
      groups.forEach(function (gk, k) {
        var on = allow(q, k, naive), flip = naive && q === 3 && k === 0;
        h += '<div class="cell' + (on ? '' : ' off') + (flip ? ' flip' : '') + '" title="' + gq + ' → ' + gk + ': ' + (on ? 'attends' : 'masked') + '"></div>';
      });
    });
    mg.innerHTML = h;
  }
  drawMask(false);
  var mt = $('#mask-toggle');
  mt.addEventListener('click', function () {
    var on = mt.getAttribute('aria-pressed') !== 'true';
    mt.setAttribute('aria-pressed', on); drawMask(on);
    mt.textContent = on ? 'Back to ATM (asymmetric)' : 'Show naïve full attention';
  });

  /* ---------- ATM time-encoding demo: paper settings N=16, Tmin=0.1 s, Tmax=30 s, L=16 ---------- */
  (function () {
    var cv = $('#time-canvas'); if (!cv) return;
    var ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
    var N = 16, L = 16, TMIN = 0.1, TMAX = 30, HZ = 20, TEP = 60;
    var P = []; for (var k = 0; k < L; k++) P.push(TMIN * Math.pow(TMAX / TMIN, k / (L - 1)));
    var css = getComputedStyle(document.documentElement);
    function col(n) { return css.getPropertyValue(n).trim(); }
    function gamma(dt) {                         // eq. (time input features): 2 + 2L = 34 dims
      var a = Math.min(dt, TMAX), f = [a / TMAX, Math.log(1 + a) / Math.log(1 + TMAX)];
      P.forEach(function (T) { f.push(Math.sin(2 * Math.PI * a / T)); });
      P.forEach(function (T) { f.push(Math.cos(2 * Math.PI * a / T)); });
      return f;
    }
    function memory(t) {                         // evenly spaced indices from the first frame to the latest earlier one
      var last = Math.floor(t * HZ) - 1; if (last < 0) return [];
      var n = Math.min(N, last + 1), out = [];
      for (var i = 0; i < n; i++) out.push((n === 1 ? 0 : Math.round(i * last / (n - 1))) / HZ);
      return out;
    }
    function mix(a, b, u) {                      // hex colors, u in [0,1]
      var pa = [1, 3, 5].map(function (i) { return parseInt(a.substr(i, 2), 16); }), pb = [1, 3, 5].map(function (i) { return parseInt(b.substr(i, 2), 16); });
      return 'rgb(' + pa.map(function (v, i) { return Math.round(v + (pb[i] - v) * u); }).join(',') + ')';
    }
    var sl = $('#time-slider'), out = $('#time-t'), t = 42, auto = true, visible = true, prev = 0;
    sl.addEventListener('input', function () { auto = false; t = +sl.value; draw(); });
    function draw() {
      var ink3 = col('--ink-3'), line = col('--line'), teal = col('--teal'), orange = col('--orange'), surf = col('--surface');
      ctx.clearRect(0, 0, W, H);
      var x0 = 70, x1 = W - 10, ty = 30;
      // timeline
      ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, ty); ctx.lineTo(x1, ty); ctx.stroke();
      function tx(s) { return x0 + (x1 - x0) * s / TEP; }
      ctx.lineWidth = 4; ctx.strokeStyle = teal; ctx.globalAlpha = 0.25;
      ctx.beginPath(); ctx.moveTo(tx(Math.max(0, t - TMAX)), ty); ctx.lineTo(tx(t), ty); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.font = '11px Inter, sans-serif'; ctx.fillStyle = ink3;
      ctx.fillText('episode', 6, ty + 4);
      for (var s = 0; s <= TEP; s += 20) { ctx.textAlign = s ? (s === TEP ? 'right' : 'center') : 'left'; ctx.fillText(s + ' s', tx(s), ty + 18); }
      ctx.textAlign = 'left';
      var mem = memory(t);
      ctx.fillStyle = teal;
      mem.forEach(function (ti) { ctx.beginPath(); ctx.arc(tx(ti), ty, 3.2, 0, 7); ctx.fill(); });
      ctx.fillStyle = orange; ctx.beginPath(); ctx.moveTo(tx(t), ty - 9); ctx.lineTo(tx(t) - 5, ty - 16); ctx.lineTo(tx(t) + 5, ty - 16); ctx.fill();
      ctx.textAlign = 'center'; ctx.fillText('now', tx(t), ty - 19); ctx.textAlign = 'left';
      // heatmap: one row per memory frame (oldest first) + the current frame (age 0)
      var rows = mem.map(function (ti) { return t - ti; }).concat([0]);
      var hy = 78, rh = Math.min(9, (H - hy - 6) / (N + 1)), cw = (x1 - x0) / 34;
      ctx.fillStyle = ink3; ctx.font = '600 11px Inter, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('age', x0 + cw, hy - 7);
      ctx.fillText('sin   (0.1 s → 30 s)', x0 + 10 * cw, hy - 7);
      ctx.fillText('cos   (0.1 s → 30 s)', x0 + 26 * cw, hy - 7);
      ctx.textAlign = 'left'; ctx.font = '11px Inter, sans-serif';
      rows.forEach(function (dt, r) {
        var y = hy + r * rh, f = gamma(dt);
        f.forEach(function (v, c) {
          ctx.fillStyle = v >= 0 ? mix(surf, teal, Math.min(1, v)) : mix(surf, orange, Math.min(1, -v));
          ctx.fillRect(x0 + c * cw, y, cw - 1, rh - 1);
        });
        if (r === 0 || r === rows.length - 1 || (r === 8 && rows.length > 12)) {
          ctx.fillStyle = dt >= TMAX ? orange : ink3;
          var lab = r === rows.length - 1 ? 'now' : (dt >= TMAX ? '≥ 30 s' : dt.toFixed(dt < 10 ? 1 : 0) + ' s');
          ctx.textAlign = 'right'; ctx.fillText(lab, x0 - 6, y + rh); ctx.textAlign = 'left';
        }
      });
      ctx.strokeStyle = surf; ctx.lineWidth = 2;
      [2, 18].forEach(function (c) { ctx.beginPath(); ctx.moveTo(x0 + c * cw - 0.5, hy); ctx.lineTo(x0 + c * cw - 0.5, hy + rows.length * rh); ctx.stroke(); });
      out.textContent = t.toFixed(1) + ' s';
      sl.value = t;
    }
    function loop(now) {
      if (auto && !reduce) { t += Math.min(0.05, (now - (prev || now)) / 1000) * 4; if (t > TEP) t = 0.5; }
      prev = now; draw();
      if (visible && auto && !reduce) requestAnimationFrame(loop);
    }
    draw();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      var was = visible; visible = es[0].isIntersecting; if (visible && !was && auto && !reduce) { prev = 0; requestAnimationFrame(loop); }
    }).observe(cv);
    if (!reduce) requestAnimationFrame(loop);
  })();

  /* ---------- CANF noise demo (canvas): stage-dependent source, illustrative values ---------- */
  (function () {
    var cv = $('#noise-canvas'); if (!cv) return;
    var ctx = cv.getContext('2d'), W = cv.width, H = cv.height, N = 240;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
    function gauss() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
    var pts = []; for (var i = 0; i < N; i++) pts.push([gauss(), gauss(), Math.random()]);
    var css = getComputedStyle(document.documentElement);
    function col(n) { return css.getPropertyValue(n).trim() || '#1f5e5a'; }
    // Per stage: mean (base, arm), std (base, arm), correlation r.  Γ = chol([[sb², r·sb·sa], [r·sb·sa, sa²]]).
    var ST = [
      { mu: [0.8, -0.05], sd: [0.32, 0.1], r: 0.0,
        cap: '<b>Navigate.</b> The base drives forward while the arm stays tucked: the noise is shifted forward along <i>base</i> and nearly frozen along <i>arm</i>.' },
      { mu: [0.45, 0.45], sd: [0.42, 0.42], r: -0.85,
        cap: '<b>Approach.</b> The target can be reached by driving closer <i>or</i> by reaching further, so base and arm trade off: a strong <b>negative</b> correlation.' },
      { mu: [0.0, 0.25], sd: [0.07, 0.2], r: 0.0,
        cap: '<b>Grasp.</b> The base holds still for precise manipulation: base noise collapses and only small arm motions remain.' },
      { mu: [-0.55, -0.5], sd: [0.38, 0.36], r: 0.85,
        cap: '<b>Retreat.</b> The arm retracts while the base backs away: both move together, a strong <b>positive</b> correlation.' }
    ];
    var cur = { mu: ST[0].mu.slice(), sd: ST[0].sd.slice(), r: ST[0].r }, tgt = 0, auto = true, last = 0, t = 0, visible = true;
    var tabs = $$('.noise-stages button'), cap = $('#noise-cap');
    function setStage(k) {
      tgt = k; last = performance.now();
      tabs.forEach(function (b, i) { b.setAttribute('aria-selected', i === k); });
      cap.innerHTML = ST[k].cap;
    }
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { auto = false; setStage(i); if (reduce) frame(); });
    });
    function axes(cx, cy, lab) {
      ctx.strokeStyle = col('--line'); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx - 105, cy); ctx.lineTo(cx + 105, cy); ctx.moveTo(cx, cy - 105); ctx.lineTo(cx, cy + 105); ctx.stroke();
      ctx.fillStyle = col('--ink-3'); ctx.font = '11px Inter, sans-serif';
      ctx.fillText('base →', cx + 62, cy + 15); ctx.fillText('arm ↑', cx + 6, cy - 96);
      ctx.font = '600 11.5px Inter, sans-serif'; ctx.fillText(lab, cx - 105, 22);
    }
    function frame() {
      var now = performance.now(); t += 0.004;
      if (auto && !reduce && now - last > 3800) setStage((tgt + 1) % ST.length);
      var g = ST[tgt], k = reduce ? 1 : 0.06;
      for (var d = 0; d < 2; d++) { cur.mu[d] += (g.mu[d] - cur.mu[d]) * k; cur.sd[d] += (g.sd[d] - cur.sd[d]) * k; }
      cur.r += (g.r - cur.r) * k;
      var G00 = cur.sd[0], G10 = cur.r * cur.sd[1], G11 = cur.sd[1] * Math.sqrt(Math.max(0, 1 - cur.r * cur.r));
      ctx.clearRect(0, 0, W, H);
      var half = W / 2, s = 62, cy = H / 2 + 8;
      ctx.strokeStyle = col('--line'); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(half, 16); ctx.lineTo(half, H - 16); ctx.stroke();
      [0, 1].forEach(function (p) {
        var cx = half * p + half / 2;
        axes(cx, cy, p ? 'CANF:  z = μ + Γε' : 'Baseline:  z = ε');
        if (p) { // 2σ ellipse of N(μ, ΓΓᵀ)
          ctx.strokeStyle = col('--teal'); ctx.globalAlpha = 0.5; ctx.setLineDash([4, 4]); ctx.beginPath();
          for (var a = 0; a <= 64; a++) {
            var th = a / 64 * 2 * Math.PI, e0 = 2 * Math.cos(th), e1 = 2 * Math.sin(th);
            var ex = cx + (cur.mu[0] + G00 * e0) * s, ey = cy - (cur.mu[1] + G10 * e0 + G11 * e1) * s;
            if (a) ctx.lineTo(ex, ey); else ctx.moveTo(ex, ey);
          }
          ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        }
        ctx.fillStyle = p ? col('--teal') : col('--ink-3');
        pts.forEach(function (q) {
          var e0 = q[0] + 0.1 * Math.sin(t * 7 + q[2] * 40), e1 = q[1] + 0.1 * Math.cos(t * 6 + q[2] * 31);
          var x = 0.5 * e0, y = 0.5 * e1;
          if (p) { x = cur.mu[0] + G00 * e0; y = cur.mu[1] + G10 * e0 + G11 * e1; }
          var px = cx + x * s, py = cy - y * s;
          if (px < half * p + 6 || px > half * (p + 1) - 6 || py < 30 || py > H - 6) return;
          ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(px, py, 2.3, 0, 7); ctx.fill();
        });
        ctx.globalAlpha = 1;
        ctx.font = '500 11.5px Inter, sans-serif';
        ctx.fillText(p ? 'ρ(base, arm) = ' + (Math.abs(cur.r) < 0.005 ? ' ' : cur.r > 0 ? '+' : '−') + Math.abs(cur.r).toFixed(2) : 'ρ = 0 (always)', cx - 105, H - 14);
      });
      if (visible && !reduce) requestAnimationFrame(frame);
    }
    setStage(0); frame();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      var was = visible; visible = es[0].isIntersecting; if (visible && !was) { last = performance.now(); frame(); }
    }).observe(cv);
  })();

  /* ---------- main results bars ---------- */
  var split = 'avg', instr = 0, tip = $('#tip'), bars = $('#main-bars');
  var SPLITN = { avg: 'Average', ss: 'Seen · Short', sl: 'Seen · Long', us: 'Unseen · Short', ul: 'Unseen · Long' };
  function buildBars() {
    bars.innerHTML = D.methods.map(function (m, i) {
      return '<div class="bar-row' + (m.ours ? ' ours' : '') + '" data-i="' + i + '"><div class="nm">' + m.html + '</div>' +
        '<div class="bar-track"><div class="bar"></div></div><div class="val"></div></div>';
    }).join('') + '<div class="axis"><div></div><div><span>0</span><span>20</span><span>40</span><span>60</span><span>80</span><span>100</span></div><div></div></div>';
  }
  function updBars() {
    $$('.bar-row', bars).forEach(function (r) {
      var m = D.methods[+r.dataset.i], v = m[split][instr];
      $('.bar', r).style.width = v + '%'; $('.val', r).textContent = v.toFixed(1);
    });
  }
  buildBars();
  whenSeen(bars.closest('.reveal'), updBars);
  setTimeout(function () { if (!$('.bar', bars).style.width) updBars(); }, 2500);
  $$('.chart-toolbar .seg').forEach(function (seg) {
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      $$('button', seg).forEach(function (x) { x.setAttribute('aria-selected', x === b); });
      if (b.dataset.split) split = b.dataset.split; else instr = b.dataset.instr === 'fine' ? 0 : 1;
      updBars();
    });
  });
  var card = bars.closest('.chart-card');
  bars.addEventListener('mousemove', function (e) {
    var r = e.target.closest('.bar-row'); if (!r) { tip.classList.remove('on'); return; }
    var m = D.methods[+r.dataset.i];
    tip.innerHTML = '<b>' + m.html + '</b><br>' + SPLITN[split] + ' · Fine ' + m[split][0].toFixed(1) + '% · Coarse ' + m[split][1].toFixed(1) + '%';
    var cr = card.getBoundingClientRect();
    var x = Math.min(e.clientX - cr.left + 14, cr.width - tip.offsetWidth - 8);
    tip.style.left = x + 'px'; tip.style.top = (e.clientY - cr.top - 52) + 'px'; tip.classList.add('on');
  });
  bars.addEventListener('mouseleave', function () { tip.classList.remove('on'); });

  // full table
  var th = '<thead><tr class="grp"><th></th>' + ['Seen Short', 'Seen Long', 'Unseen Short', 'Unseen Long', 'Average'].map(function (g) { return '<th colspan="2">' + g + '</th>'; }).join('') + '</tr>' +
    '<tr><th>Method</th>' + new Array(6).join('<th>Fine</th><th>Coarse</th>') + '</tr></thead>';
  $('#main-table').innerHTML = th + '<tbody>' + D.methods.map(function (m) {
    return '<tr' + (m.ours ? ' class="ours"' : '') + '><td>' + m.html + '</td>' + ['ss', 'sl', 'us', 'ul', 'avg'].map(function (k) {
      return '<td>' + m[k][0].toFixed(1) + '</td><td>' + m[k][1].toFixed(1) + '</td>';
    }).join('') + '</tr>';
  }).join('') + '</tbody>';

  /* ---------- ablation ---------- */
  var ab = $('#ablation');
  ab.innerHTML = D.ablation.map(function (a) {
    return '<div class="step' + (a.ours ? ' ours' : '') + (a.alt ? ' alt' : '') + '"><div><div class="lbl">' + (a.html || esc(a.label)) + '</div>' +
      '<div class="trk"><div class="fill" data-v="' + a.v + '"></div></div></div><div class="v">' + a.v.toFixed(1) + '</div></div>';
  }).join('');
  whenSeen(ab.closest('.reveal'), function () { $$('.fill', ab).forEach(function (f) { f.style.width = (f.dataset.v / 30 * 100) + '%'; }); });

  /* ---------- real-world scenes ---------- */
  var sb = $('#scene-bars');
  sb.innerHTML = D.scenes.map(function (s) {
    return '<div class="scene"><div class="sn">' + esc(s.name) + '</div><div class="sv">' + s.v + '<small>%</small></div><div class="strk"><div class="sfill" data-v="' + s.v + '"></div></div></div>';
  }).join('');
  whenSeen(sb, function () { $$('.sfill', sb).forEach(function (f) { f.style.width = f.dataset.v + '%'; }); });

  /* ---------- case gallery ---------- */
  var gal = $('#gallery'), fil = $('#filters'), CAT = {};
  D.categories.forEach(function (c) { CAT[c.id] = c.label; });
  fil.innerHTML = D.categories.map(function (c, i) {
    var n = c.id === 'all' ? D.cases.length : D.cases.filter(function (x) { return x.cat === c.id; }).length;
    return '<button role="tab" aria-selected="' + (i === 0) + '" data-cat="' + c.id + '">' + esc(c.label) + '<span class="n">' + n + '</span></button>';
  }).join('');
  gal.innerHTML = D.cases.map(function (c) {
    return '<button class="case" data-id="' + c.id + '" data-cat="' + c.cat + '" aria-label="Play: ' + esc(c.title) + '">' +
      '<div class="media"><img src="assets/videos/cases/' + c.id + '.jpg" alt="" loading="lazy">' +
      '<video muted loop playsinline preload="none" data-src="assets/videos/cases/' + c.id + '.mp4"></video>' +
      '<span class="badge">' + esc(CAT[c.cat]) + '</span>' +
      '<span class="dur" data-dur></span><span class="play"><i></i></span></div>' +
      '<div class="cap"><b>' + esc(c.title) + '</b><span>' + esc(c.instr || c.description) + '</span></div></button>';
  }).join('');
  fil.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    $$('button', fil).forEach(function (x) { x.setAttribute('aria-selected', x === b); });
    $$('.case', gal).forEach(function (c) { c.hidden = !(b.dataset.cat === 'all' || c.dataset.cat === b.dataset.cat); });
  });
  // durations (metadata only)
  $$('.case', gal).forEach(function (el) {
    var v = $('video', el);
    v.addEventListener('loadedmetadata', function () { $('[data-dur]', el).textContent = mmss(v.duration); });
  });
  if ('IntersectionObserver' in window) {
    var mo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var v = $('video', e.target); if (!v.src) { v.preload = 'metadata'; v.src = v.dataset.src; } mo.unobserve(e.target); } });
    }, { rootMargin: '200px' });
    $$('.case', gal).forEach(function (c) { mo.observe(c); });
  }
  // hover preview at 4x from ~a third in
  var canHover = window.matchMedia('(hover: hover)').matches;
  if (canHover) $$('.case', gal).forEach(function (el) {
    var v = $('video', el);
    el.addEventListener('mouseenter', function () {
      if (!v.src) v.src = v.dataset.src;
      v.playbackRate = 4; v.defaultPlaybackRate = 4;
      var p = v.play(); if (p && p.then) p.then(function () { el.classList.add('playing'); }).catch(function () {});
    });
    el.addEventListener('mouseleave', function () { v.pause(); el.classList.remove('playing'); });
  });

  /* ---------- lightbox ---------- */
  var lb = $('#lb'), lv = $('#lb-video'), rate = 2, lastFocus = null;
  function setRate(r) { rate = r; lv.defaultPlaybackRate = r; lv.playbackRate = r; $$('.speed button', lb).forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.rate === r); }); }
  function openCase(id) {
    var c = D.cases.filter(function (x) { return x.id === id; })[0]; if (!c) return;
    lastFocus = document.activeElement;
    $('#lb-cat').textContent = CAT[c.cat];
    $('#lb-title').textContent = c.title;
    $('#lb-instr').innerHTML = (c.instr ? 'Instruction: <q>' + esc(c.instr) + '</q>' : esc(c.description)) + (c.note ? '<span class="note">' + esc(c.note) + '</span>' : '') +
      '<span class="note">Uncut real-time recording; use the speed buttons to skim.</span>';
    mv.pause();
    lv.defaultPlaybackRate = rate;
    lv.poster = 'assets/videos/cases/' + c.id + '.jpg';
    lv.src = 'assets/videos/cases/' + c.id + '.mp4';
    lb.inert = false;
    lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lv.addEventListener('loadedmetadata', function f() { lv.removeEventListener('loadedmetadata', f); setRate(rate); }, false);
    var p = lv.play(); if (p && p.catch) p.catch(function () {});
    $('#lb-x').focus();
    $$('body > :is(header, section, main, footer)').forEach(function (el) { el.inert = true; });
  }
  function closeLb() {
    lv.pause(); lv.removeAttribute('src'); lv.load();
    $$('body > :is(header, section, main, footer)').forEach(function (el) { el.inert = false; });
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus({preventScroll: true});
    lb.inert = true;
    lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
  }
  gal.addEventListener('click', function (e) {
    var c = e.target.closest('.case');
    if (c) { $('video', c).pause(); c.classList.remove('playing'); openCase(c.dataset.id); }
  });
  $('#lb-x').addEventListener('click', closeLb);
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lb.classList.contains('open')) closeLb(); });
  $$('.speed button', lb).forEach(function (b) { b.addEventListener('click', function () { setRate(+b.dataset.rate); }); });
  lv.addEventListener('ratechange', function () { if (lv.playbackRate !== rate && [1, 2, 4].indexOf(lv.playbackRate) >= 0) setRate(lv.playbackRate); });

  /* ---------- bibtex copy ---------- */
  $('#copy-bib').addEventListener('click', function () {
    var t = $('#bib-text').innerText, b = this;
    var ok = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () {}); else {
      var r = document.createRange(); r.selectNodeContents($('#bib-text')); var s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand('copy'); ok();
    }
  });
})();
