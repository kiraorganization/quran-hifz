import io, sys

p = '/tmp/qh/app.js'
s = io.open(p, encoding='utf-8').read()
orig = s

def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        print('ANCHOR MISS (%d != %d): %r' % (n, count, old[:70]))
        sys.exit(1)
    s = s.replace(old, new, count)

# 1) helpers after movedFlags
anchor = "  function movedFlags(g) { var o = [], m = false; for (var i = g.length - 1; i >= 0; i--) { o[i] = m; if (g[i].status === 'ok' || g[i].status === 'wrong') m = true; } return o; }\n"
helpers = anchor + r"""
  /* ===== أهداف وسلسلة أيام ===== */
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function daysLoad() { try { return JSON.parse(localStorage.getItem('hifz.days') || '{}') || {}; } catch (e) { return {}; } }
  function bump(k) { var d = daysLoad(), key = dayKey(); d[key] = (d[key] || 0) + (k || 1); try { localStorage.setItem('hifz.days', JSON.stringify(d)); } catch (e) {} }
  function goalN() { var v = parseInt(LSG('hifz.goal') || '5', 10); return v > 0 ? v : 5; }
  function streakN() {
    var d = daysLoad(), t = new Date(), s2 = 0;
    if (!(d[dayKey(t)] > 0)) t.setDate(t.getDate() - 1);
    for (var i = 0; i < 400; i++) { if (d[dayKey(t)] > 0) { s2++; t.setDate(t.getDate() - 1); } else break; }
    return s2;
  }
  function whenT(t) {
    var d = new Date(t), n = new Date(), a = dayKey(d), b = dayKey(n), y = new Date(n.getTime() - 864e5);
    var hm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    if (a === b) return 'اليوم ' + ar(hm);
    if (a === dayKey(y)) return 'أمس ' + ar(hm);
    return ar(d.getDate()) + '/' + ar(d.getMonth() + 1);
  }
  function logLoad() { try { return JSON.parse(localStorage.getItem('hifz.log') || '[]') || []; } catch (e) { return []; } }
  function logAdd(n, a, w) { var L = logLoad(); L.unshift({ t: Date.now(), n: n, a: a, w: w }); if (L.length > 200) L.length = 200; try { localStorage.setItem('hifz.log', JSON.stringify(L)); } catch (e) {} }

  /* ===== بحث بالصوت: اقرأ أي جزء من آية والموقع يلاقيها ===== */
  var ALLAY = null;
  function allAyahs() {
    if (ALLAY) return Promise.resolve(ALLAY);
    var ps = []; for (var k = 0; k <= 18; k++) ps.push(fetch('c' + k + '.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }));
    return Promise.all(ps).then(function (cs) {
      var out = [];
      cs.forEach(function (c) { Object.keys(c).forEach(function (key) { var s2 = c[key]; (s2.ayahs || []).forEach(function (a) { out.push([+key, a[0], a[2] || a[1], s2.name || ('سورة ' + key)]); }); }); });
      ALLAY = out; return out;
    });
  }
  function wordMatch(a, b) { if (a === b) return true; var L = Math.max(a.length, b.length); if (L < 4) return false; return Match.lev(a, b) <= (L <= 6 ? 1 : 2); }
  function findAyahs(q) {
    var qw = Match.normalize(q).split(' ').filter(Boolean);
    if (!qw.length) return Promise.resolve([]);
    return allAyahs().then(function (all) {
      var res = [];
      all.forEach(function (a) {
        var aw = Match.normalize(a[2]).split(' ').filter(Boolean), used = [], hit = 0;
        for (var i = 0; i < qw.length; i++) for (var j = 0; j < aw.length; j++) { if (!used[j] && wordMatch(qw[i], aw[j])) { used[j] = 1; hit++; break; } }
        if (hit) res.push({ n: a[0], a: a[1], t: a[2], nm: a[3], hit: hit, sc: hit / qw.length + 0.25 * hit / Math.max(1, aw.length) });
      });
      res.sort(function (x, y) { return y.sc - x.sc || x.n - y.n; });
      return res.slice(0, 12);
    });
  }
  function viewFind() {
    head('دوّر على آية', true);
    app.innerHTML = '<div class="card"><p class="note">اقرأ أي حتة من آية والموقع هيعرف هي فين. أو اكتبها.</p>' +
      '<textarea id="fq" rows="2" placeholder="مثال: إنا أعطيناك الكوثر" autocomplete="off"></textarea>' +
      '<div class="btns"><button class="b" id="fmic">🎤 اقرأ بالمايك</button><button class="b pri" id="fgo">دوّر</button></div><p class="status info" id="fst"></p></div><div id="fres"></div>';
    var q = $('fq'), st = $('fst'), fres = $('fres'), lis = null;
    function run() {
      var t = q.value.trim();
      if (!t) { st.className = 'status bad'; st.textContent = 'اكتب حاجة أو اقرأ بالمايك الأول.'; return; }
      st.className = 'status info'; st.textContent = 'بدوّر…';
      findAyahs(t).then(function (r) {
        if (!r.length) { st.className = 'status bad'; st.textContent = 'مفيش آية قريبة من الكلام ده. جرّب تقرا أوضح أو اكتب جزء تاني.'; fres.innerHTML = ''; return; }
        st.className = 'status ok'; st.textContent = 'لقيت ' + ar(r.length) + ' آية، أقربها:';
        fres.innerHTML = r.map(function (x) {
          return '<button class="row" data-n="' + x.n + '"><span class="num">' + ar(x.n) + ':' + ar(x.a) + '</span><span class="nm">' + esc(String(x.nm).replace('سُورَةُ ', '')) + '<div class="ayah sm">' + esc(x.t) + '</div></span></button>';
        }).join('');
        Array.prototype.forEach.call(fres.querySelectorAll('.row'), function (b) { b.onclick = function () { location.hash = '#/surah/' + b.getAttribute('data-n'); }; });
      });
    }
    $('fgo').onclick = run;
    q.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); run(); } };
    $('fmic').onclick = function () {
      if (lis) { lis.stop('user'); return; }
      if (!SR) { st.className = 'status bad'; st.textContent = 'المتصفح ده مش بيدعم المايك. اكتب الآية بدل ما تقراها.'; return; }
      st.className = 'status info'; st.textContent = 'بسمعك… اقرأ أي جزء من الآية، وبطّل لما تخلص.';
      $('fmic').textContent = '⏹ وقّف';
      lis = new Listener({
        onText: function (full) { q.value = full; },
        onDone: function (full) { lis = null; var b = $('fmic'); if (b) b.textContent = '🎤 اقرأ بالمايك'; q.value = full; run(); },
        onFatal: function (code, full, raw) { lis = null; var b = $('fmic'); if (b) b.textContent = '🎤 اقرأ بالمايك'; st.className = 'status bad'; st.textContent = micMsg(code, raw); }
      });
      lis.start();
    };
  }
"""
rep(anchor, helpers)

# 2) route
rep("    if (h[0] === 'chat') return viewChat();\n", "    if (h[0] === 'chat') return viewChat();\n    if (h[0] === 'find') return viewFind();\n")

# 3) home button
rep("""app.innerHTML = '<div class="btns"><button class="b" id="hrank">🏆 الترتيب العام</button><button class="b" id="hchat">💬 الشات</button><button class="b" id="hweak">🧩 كلماتي الضعيفة</button></div>""",
    """app.innerHTML = '<div class="btns"><button class="b" id="hfind">🔎 دوّر على آية (بالصوت)</button><button class="b" id="hrank">🏆 الترتيب العام</button><button class="b" id="hchat">💬 الشات</button><button class="b" id="hweak">🧩 كلماتي الضعيفة</button></div>""")
rep("""$('hrank').onclick = function () { location.hash = '#/rank'; };""",
    """$('hfind').onclick = function () { location.hash = '#/find'; }; $('hrank').onclick = function () { location.hash = '#/rank'; };""")

# 4) showResults: count newly passed
rep("""        g.forEach(function (r) { if (r.status === 'ok') { state.passed[n + ':' + r.num] = Date.now(); state.mem[n + ':' + r.num] = state.mem[n + ':' + r.num] || Date.now(); } });
        save();""",
    """        var newOk = 0;
        g.forEach(function (r) { if (r.status === 'ok') { if (!state.passed[n + ':' + r.num]) newOk++; state.passed[n + ':' + r.num] = Date.now(); state.mem[n + ':' + r.num] = state.mem[n + ':' + r.num] || Date.now(); } });
        save();
        if (newOk) bump(newOk);""")

# 5) learn done: bump newly memorized
rep("""        list.forEach(function (a) { state.mem[n + ':' + a[0]] = Date.now(); }); save();""",
    """        var nw = 0; list.forEach(function (a) { if (!state.mem[n + ':' + a[0]]) nw++; state.mem[n + ':' + a[0]] = Date.now(); }); save(); if (nw) bump(nw);""")

# 6) weakRecord: log bad words with time
rep("""            if (bad || pkd) { anyBad = true; var e = w[key] || (w[key] = { c: 0, w: x.t, n: n, a: a[0], t: 0 }); e.c += 1; e.t = now0; }""",
    """            if (bad || pkd) { anyBad = true; var e = w[key] || (w[key] = { c: 0, w: x.t, n: n, a: a[0], t: 0 }); e.c += 1; e.t = now0; if (bad) logAdd(n, a[0], x.t); }""")

# 7) viewWeak: dated mistakes log
rep("""      var h = '<p class="note">النقاط بتتحسب لما تغلط في الكلمة أو تبصّ عليها. بتنقص لما تقرا الآية كلها صح.</p>';""",
    """      var h = '<p class="note">النقاط بتتحسب لما تغلط في الكلمة أو تبصّ عليها. بتنقص لما تقرا الآية كلها صح.</p>';
      var lg = logLoad();
      if (lg.length) {
        var nmz = {}; idx.forEach(function (s2) { nmz[s2[0]] = String(s2[1]).replace('سُورَةُ ', ''); });
        h += '<div class="card"><b>آخر الأخطاء</b><p class="note">كل مرة تغلط في كلمة بتتسجل هنا بتاريخها عشان تراجعها.</p>' +
          lg.slice(0, 30).map(function (e) { return '<div class="logrow"><b>' + esc(e.w) + '</b> <small>' + esc(nmz[e.n] || ('سورة ' + e.n)) + ' • آية ' + ar(e.a) + ' • ' + whenT(e.t) + '</small></div>'; }).join('') + '</div>';
      }""")

# 8) viewProgress: goal + streak card
rep("""      app.innerHTML = '<div class="card"><b>الإجمالي</b><p style="margin:4px 0">حفظت: ' + ar(totM) + ' آية • عدّيت الامتحان: ' + ar(totP) + ' آية</p></div><div class="list" id="ls"></div>' +""",
    """      var dd = daysLoad(), today = dd[dayKey()] || 0, gl = goalN(), stk = streakN();
      var last7 = []; for (var bi = 6; bi >= 0; bi--) { var d2 = new Date(); d2.setDate(d2.getDate() - bi); var kk = dayKey(d2); last7.push({ k: kk, v: dd[kk] || 0, nm: ['أحد', 'اثنين', 'تلات', 'أربع', 'خميس', 'جمعة', 'سبت'][d2.getDay()] }); }
      var mx = Math.max(gl, 1); last7.forEach(function (x) { if (x.v > mx) mx = x.v; });
      var goalCard = '<div class="card"><b>هدف اليوم</b><p style="margin:4px 0">' + ar(today) + ' من ' + ar(gl) + ' آية' + (today >= gl ? ' ✅ خلصت هدف النهاردة' : ' — فاضل ' + ar(gl - today)) + '</p>' +
        '<div class="prog"><i style="width:' + Math.min(100, today / gl * 100) + '%"></i></div>' +
        '<p style="margin:8px 0 2px">🔥 سلسلة: ' + ar(stk) + ' يوم ورا بعض</p>' +
        '<div class="bars">' + last7.map(function (x) { return '<span class="bar" title="' + x.k + '"><i style="height:' + Math.round(x.v / mx * 100) + '%"></i><small>' + x.nm + '</small></span>'; }).join('') + '</div>' +
        '<div class="btns" style="margin-top:8px"><button class="b" id="gset">غيّر الهدف اليومي (' + ar(gl) + ')</button></div></div>';
      app.innerHTML = goalCard + '<div class="card"><b>الإجمالي</b><p style="margin:4px 0">حفظت: ' + ar(totM) + ' آية • عدّيت الامتحان: ' + ar(totP) + ' آية</p></div><div class="list" id="ls"></div>' +""")

# 9) goal setter binding in viewProgress
rep("""      $('reset').onclick = function () { if (confirm('تمسح كل التقدم المحفوظ على الجهاز ده؟')) { state = { mem: {}, passed: {} }; save(); viewProgress(); } };""",
    """      $('reset').onclick = function () { if (confirm('تمسح كل التقدم المحفوظ على الجهاز ده؟')) { state = { mem: {}, passed: {} }; save(); viewProgress(); } };
      if ($('gset')) $('gset').onclick = function () { var v = prompt('هدفك اليومي: كام آية في اليوم؟', String(goalN())); var n2 = parseInt(v, 10); if (n2 > 0 && n2 <= 300) { LSS('hifz.goal', String(n2)); viewProgress(); } };""")

io.open(p, 'w', encoding='utf-8').write(s)
print('ok, grew by', len(s) - len(orig), 'chars')
