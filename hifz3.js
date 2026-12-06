/* ===== وضع الحفظ: تقرير الجلسة، الأخطاء والمتشابهات، الإحصاء ===== */
(function () {
  var H = window.HZ;
  if (!H) return;
  var ar = H.ar, esc = H.esc;

  function LSJ(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }
  function LSJS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function ic(n, s) { return window.HZIC ? window.HZIC(n, s) : ''; }

  /* ===== تخزين الجلسات ===== */
  function sessLoad() { var a = LSJ('hifz.sess', []); return Object.prototype.toString.call(a) === '[object Array]' ? a : []; }
  function sessAdd(o) { var a = sessLoad(); a.unshift(o); if (a.length > 300) a.length = 300; LSJS('hifz.sess', a); }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* تسجيل كلمة غلط في مخزن الكلمات الضعيفة (نفس صيغة التطبيق القديم) */
  function weakBump(s, a, wi, word) {
    var w = H.weakLoad(), key = s + ':' + a + ':' + wi;
    var e = w[key] || (w[key] = { c: 0, w: word, n: s, a: a, t: 0 });
    e.c += 1; e.t = Date.now(); e.w = word;
    H.weakSave(w);
  }

  /* نهاية الجلسة: يتسجل التقرير ويفتح */
  function finish(info) {
    var words = info.words || 0, missed = info.missed || [], extra = info.extra || 0;
    var secs = info.secs || 0;
    var acc = words ? Math.max(0, Math.round((words - missed.length) * 100 / words)) : 0;
    missed.forEach(function (m) { if (m.k) weakBump(m.s, m.a, m.wi || 0, m.t); });
    var o = { t: Date.now(), secs: secs, words: words, missed: missed, extra: extra, range: info.range || '', rounds: info.rounds || 0, acc: acc };
    sessAdd(o); LSJS('hifz.last', o);
    location.hash = '#/report';
  }

  /* ===== شاشة تقرير آخر جلسة ===== */
  function viewReport() {
    H.head('تقرير الجلسة', true);
    var o = LSJ('hifz.last', null);
    if (!o) { H.app().innerHTML = '<p class="note">لسه مفيش جلسة. ابدأ من وضع الحفظ وسمّع، وبعد ما تخلص هتلاقي التقرير هنا.</p>'; return; }
    var mm = Math.floor(o.secs / 60), ss = o.secs % 60;
    var dur = mm ? (ar(mm) + ' د ' + ar(ss) + ' ث') : (ar(ss) + ' ث');
    var byAy = {}, order = [];
    (o.missed || []).forEach(function (m) {
      var k = m.s + ':' + m.a;
      if (!byAy[k]) { byAy[k] = { s: m.s, a: m.a, w: [] }; order.push(k); }
      if (byAy[k].w.indexOf(m.t) < 0) byAy[k].w.push(m.t);
    });
    var h = '<div class="rephero' + (o.acc >= 90 ? ' good' : (o.acc >= 70 ? ' mid' : ' low')) + '">' +
      '<div class="repbig">٪' + ar(o.acc) + '</div><div class="replbl">دقة التسميع</div>' +
      '<div class="repsub">' + esc(o.range || 'نطاقك') + ' • ' + ar(o.rounds) + ' جولات • ' + dur + '</div></div>' +
      '<div class="repgrid">' +
        '<div class="repcell"><b>' + ar(o.words) + '</b><small>كلمة</small></div>' +
        '<div class="repcell"><b class="bad">' + ar((o.missed || []).length) + '</b><small>كلمة غلط</small></div>' +
        '<div class="repcell"><b>' + ar(o.extra || 0) + '</b><small>كلمة زيادة</small></div>' +
      '</div>';
    if (order.length) {
      h += '<div class="sect"><span>◆</span> الكلمات اللي غلطت فيها</div><div class="saved">';
      order.forEach(function (k) {
        var x = byAy[k];
        h += '<div class="svd" data-sim="' + x.s + ':' + x.a + '"><span class="sic brain">' + ic('book', 16) + '</span><span class="stx"><b>' + esc(x.w.join(' ')) + '</b><small>' + esc(snm(x.s)) + ' • آية ' + ar(x.a) + '</small></span><button class="go" data-sim2="' + x.s + ':' + x.a + '">' + ic('sim', 16) + '</button></div>';
      });
      h += '</div>';
    } else {
      h += '<p class="status ok" style="margin-top:14px">مفيش أخطاء في الجلسة دي. ربنا يبارك فيك.</p>';
    }
    h += '<div class="repacts"><button class="b pri" id="ragain">أعد النطاق</button><button class="b" id="rmist">كل أخطائي</button><button class="b" id="rback">رجوع</button></div>';
    H.app().innerHTML = h;
    H.app().querySelectorAll('[data-sim]').forEach(function (d) { d.onclick = function () { location.hash = '#/sim/' + d.getAttribute('data-sim'); }; });
    H.$('ragain').onclick = function () { location.hash = '#/mem'; };
    H.$('rmist').onclick = function () { location.hash = '#/mistakes'; };
    H.$('rback').onclick = function () { location.hash = '#/test'; };
  }

  function snm(s) { var I = window.__HIDX; if (I && I[s - 1]) return String(I[s - 1][1]).replace('سُورَةُ ', '').replace('سورة ', ''); return 'سورة ' + s; }

  /* ===== شاشة الأخطاء والمتشابهات ===== */
  function viewMistakes() {
    H.head('أخطائي والمتشابهات', true);
    var w = H.weakLoad(), keys = Object.keys(w).filter(function (k) { return w[k] && w[k].c > 0; });
    var last = LSJ('hifz.last', null);
    var h = '';
    if (last && (last.missed || []).length) {
      var seen = {}, arr = [];
      last.missed.forEach(function (m) { var k = m.s + ':' + m.a; if (!seen[k]) { seen[k] = 1; arr.push(m); } });
      h += '<div class="sect"><span>◆</span> آخر جلسة</div><div class="saved">' + arr.map(function (m) {
        return '<div class="svd" data-sim="' + m.s + ':' + m.a + '"><span class="sic brain">' + ic('book', 16) + '</span><span class="stx"><b>' + esc(m.t) + '</b><small>' + esc(snm(m.s)) + ' • آية ' + ar(m.a) + '</small></span><button class="go" data-sim2="' + m.s + ':' + m.a + '">' + ic('sim', 16) + '</button></div>';
      }).join('') + '</div>';
    }
    if (keys.length) {
      var by = {};
      keys.forEach(function (k) { var e = w[k]; (by[e.n] = by[e.n] || []).push(e); });
      Object.keys(by).sort(function (a, b) { return a - b; }).forEach(function (n) {
        var arr = by[n].sort(function (a, b) { return b.c - a.c || a.a - b.a; });
        h += '<div class="card"><b>' + esc(snm(+n)) + '</b> <span class="note">' + ar(arr.length) + ' كلمة</span><div class="chips">' +
          arr.slice(0, 30).map(function (e) { return '<span class="chip">' + esc(e.w) + ' <small>×' + ar(e.c) + '</small></span>'; }).join('') + '</div>' +
          '<div class="btns"><button class="b" data-sim="' + n + ':' + arr[0].a + '">آيات مشابهة لأول آية</button></div></div>';
      });
    } else if (!h) {
      h = '<p class="note">لسه مفيش أخطاء مسجلة. بعد ما تسمّع، الكلمات اللي تغلط فيها بتتسجل هنا ومعاها آيات شبهها عشان تفرق بينها.</p>';
    }
    h += '<p class="note" style="margin-top:14px">«آيات مشابهة» بتلاقي الآيات اللي فيها نفس الكلمات في باقي القرآن — دي اللي بتتلخبط فيها في التسميع.</p>';
    H.app().innerHTML = h;
    H.app().querySelectorAll('[data-sim]').forEach(function (d) { d.onclick = function (e) { e.stopPropagation(); location.hash = '#/sim/' + d.getAttribute('data-sim'); }; });
  }

  /* ===== الآيات المتشابهة ===== */
  var DF = null, ALL = null;
  function norm(t) { return H.Match.normalize(t || ''); }
  function toks(t) {
    var w = norm(t).split(' '), o = [], s = {};
    for (var i = 0; i < w.length; i++) { var x = w[i]; if (x.length < 3 || s[x]) continue; s[x] = 1; o.push(x); }
    return o;
  }
  function build(all) {
    if (DF) return DF;
    DF = {};
    for (var i = 0; i < all.length; i++) {
      var tk = toks(all[i][2]);
      for (var j = 0; j < tk.length; j++) DF[tk[j]] = (DF[tk[j]] || 0) + 1;
    }
    return DF;
  }
  function similar(s, a) {
    return H.allAyahs().then(function (all) {
      ALL = all; build(all);
      var q = null;
      for (var i = 0; i < all.length; i++) { if (all[i][0] === s && all[i][1] === a) { q = all[i]; break; } }
      if (!q) return { q: null, res: [] };
      var qt = toks(q[2]), qs = {}; qt.forEach(function (t) { qs[t] = 1; });
      var scored = [];
      for (var k = 0; k < all.length; k++) {
        var c = all[k];
        if (c[0] === s && c[1] === a) continue;
        var ct = toks(c[2]), shared = [], sc = 0;
        for (var j = 0; j < ct.length; j++) {
          if (qs[ct[j]]) { shared.push(ct[j]); sc += 1 / Math.log(2 + (DF[ct[j]] || 1)); }
        }
        if (shared.length >= 2) scored.push({ s: c[0], a: c[1], t: c[2], nm: c[3], shared: shared, sc: sc });
      }
      scored.sort(function (x, y) { return y.sc - x.sc; });
      return { q: q, res: scored.slice(0, 8) };
    });
  }
  function viewSim(key) {
    H.head('آيات مشابهة', true);
    var p = String(key || '').split(':'), s = +p[0], a = +p[1];
    H.app().innerHTML = '<p class="status info">بدوّر في القرآن…</p>';
    similar(s, a).then(function (r) {
      if (!r.q) { H.app().innerHTML = '<p class="status bad">مش لاقي الآية دي.</p>'; return; }
      var h = '<div class="card"><b>' + esc(snm(s)) + ' • آية ' + ar(a) + '</b><div class="qtext">' + esc(r.q[2]) + '</div></div>';
      if (!r.res.length) h += '<p class="note">مفيش آيات قريبة منها في اللفظ.</p>';
      else {
        h += '<div class="sect"><span>◆</span> أقرب الآيات ليها</div>';
        r.res.forEach(function (x) {
          var t = esc(x.t), sh = {};
          x.shared.forEach(function (w) { sh[w] = 1; });
          t = t.split(' ').map(function (word) {
            var n2 = norm(word).replace(/[^\u0621-\u064A]/g, '');
            return sh[n2] ? '<b class="simw">' + word + '</b>' : word;
          }).join(' ');
          h += '<div class="card simc" data-page="' + (window.HZPAGE ? window.HZPAGE(window.HZORD ? window.HZORD(x.s, x.a) : 0) : 1) + '"><b>' + esc(String(x.nm).replace('سُورَةُ ', '')) + ' • آية ' + ar(x.a) + '</b><div class="qtext">' + t + '</div></div>';
        });
        h += '<p class="note">دوس على أي آية تفتحها في المصحف.</p>';
      }
      H.app().innerHTML = h;
      H.app().querySelectorAll('[data-page]').forEach(function (d) { d.onclick = function () { location.hash = '#/read/' + d.getAttribute('data-page'); }; });
    });
  }

  /* ===== الإحصاء: خريطة السنة + وقت الشهر ===== */
  function viewStats() {
    H.head('تقدمي والسجل', true);
    var d = H.daysLoad(), today = new Date();
    var cells = [], start = new Date(today.getTime()); start.setDate(start.getDate() - 364);
    while (start.getDay() !== 6) start.setDate(start.getDate() - 1); // نبدأ من السبت
    var cur = new Date(start.getTime()), totalDays = 0, totalN = 0, max = 1;
    for (var i = 0; i < 371; i++) {
      var k = dayKey(cur), n = d[k] || 0;
      if (n > 0) { totalDays++; totalN += n; }
      if (n > max) max = n;
      cells.push({ k: k, n: n, t: cur.getTime() });
      cur.setDate(cur.getDate() + 1);
    }
    function lvl(n) { if (!n) return 0; var r = n / max; return r > .66 ? 4 : (r > .33 ? 3 : (r > .12 ? 2 : 1)); }
    var h = '<div class="card"><b>خريطة السنة</b><p class="note">كل مربع يوم. الغامق أكتر تسميع.</p><div class="hm">';
    for (var w = 0; w < 53; w++) {
      h += '<div class="hmc">';
      for (var dd = 0; dd < 7; dd++) {
        var c = cells[w * 7 + dd];
        if (!c) { h += '<span class="hmd"></span>'; continue; }
        h += '<span class="hmd l' + lvl(c.n) + '" title="' + c.k + '"></span>';
      }
      h += '</div>';
    }
    h += '</div><div class="hmleg"><span class="hmd l0"></span><span class="hmd l1"></span><span class="hmd l2"></span><span class="hmd l3"></span><span class="hmd l4"></span></div>' +
      '<div class="repgrid" style="margin-top:10px"><div class="repcell"><b>' + ar(totalDays) + '</b><small>يوم فيه تسميع</small></div><div class="repcell"><b>' + ar(H.streakN()) + '</b><small>سلسلة أيام</small></div><div class="repcell"><b>' + ar(totalN) + '</b><small>جولة كاملة</small></div></div></div>';

    var ss = sessLoad(), bym = {};
    ss.forEach(function (o) {
      var dt = new Date(o.t), k = dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2);
      bym[k] = (bym[k] || 0) + (o.secs || 0);
    });
    var months = [], now = new Date();
    for (var m = 5; m >= 0; m--) {
      var dt2 = new Date(now.getFullYear(), now.getMonth() - m, 1), k2 = dt2.getFullYear() + '-' + ('0' + (dt2.getMonth() + 1)).slice(-2);
      months.push({ k: k2, lbl: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'][dt2.getMonth()], mins: Math.round((bym[k2] || 0) / 60) });
    }
    var mx = 1; months.forEach(function (x) { if (x.mins > mx) mx = x.mins; });
    h += '<div class="card"><b>وقت التسميع</b><p class="note">دقايق كل شهر (آخر ٦ شهور).</p><div class="mbars">' +
      months.map(function (x) {
        var px = Math.max(3, Math.round(x.mins * 52 / mx));
        return '<div class="mbar"><span class="mv">' + (x.mins ? ar(x.mins) : '') + '</span><i style="height:' + px + 'px"></i><small>' + x.lbl + '</small></div>';
      }).join('') + '</div>' +
      '<p class="note">إجمالي الشهر ده: ' + ar(months[months.length - 1].mins) + ' دقيقة</p></div>';
    H.app().innerHTML = h;
  }

  window.HZ3 = { finish: finish, report: viewReport, mistakes: viewMistakes, sim: viewSim, stats: viewStats, sessLoad: sessLoad };
})();
