(function () {
  'use strict';
  var app = document.getElementById('app'), titleEl = document.getElementById('title'), backBtn = document.getElementById('back');
  var KEY = 'hifz.v1';
  var state = load();
  var index = null, cache = {}, rec = null;

  function load() { try { return Object.assign({ mem: {}, passed: {} }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { mem: {}, passed: {} }; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[d]; }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function cnt(map, n, total) { var c = 0; for (var i = 1; i <= total; i++) if (map[n + ':' + i]) c++; return c; }

  var all = null;
  function getAll() { return all ? Promise.resolve(all) : fetch('5-quran.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { all = j; return j; }); }
  function getIndex() { return getAll().then(function (j) { return j.idx; }); }
  function getSurah(n) { return getAll().then(function (j) { return j.s[n - 1]; }); }

  function stopRec() { if (rec) { try { rec.abort(); } catch (e) {} rec = null; } }
  function route() {
    stopRec();
    var h = location.hash.replace(/^#\/?/, '').split('/');
    if (h[0] === 'surah') return viewSurah(+h[1]);
    if (h[0] === 'learn') return viewLearn(+h[1], +h[2], +h[3]);
    if (h[0] === 'exam') return viewExam(+h[1], +h[2], +h[3]);
    if (h[0] === 'progress') return viewProgress();
    return viewHome();
  }
  window.addEventListener('hashchange', route);
  backBtn.onclick = function () { history.length > 1 ? history.back() : (location.hash = ''); };
  document.getElementById('progBtn').onclick = function () { location.hash = '#/progress'; };
  function head(t, back) { titleEl.textContent = t; backBtn.hidden = !back; window.scrollTo(0, 0); }

  function viewHome() {
    head('حفظ القرآن', false);
    app.innerHTML = '<input type="search" id="q" placeholder="ابحث عن سورة (اسم أو رقم)" autocomplete="off"><div class="list" id="ls"></div>';
    getIndex().then(function (idx) {
      var ls = document.getElementById('ls'), q = document.getElementById('q');
      function draw() {
        var t = Match.normalize(q.value), raw = q.value.trim();
        ls.innerHTML = '';
        idx.forEach(function (s) {
          var nm = s[1].replace('سُورَةُ ', '').replace('سورة ', '');
          if (t && Match.normalize(nm).indexOf(t) < 0 && String(s[0]) !== raw && s[2].toLowerCase().indexOf(raw.toLowerCase()) < 0) return;
          var p = cnt(state.passed, s[0], s[3]);
          var b = el('<button class="row"><span class="num">' + ar(s[0]) + '</span><span class="nm">' + esc(nm) + '<br><small>' + ar(s[3]) + ' آية</small></span>' +
            (p ? '<span class="badge' + (p === s[3] ? ' ok' : '') + '">' + ar(p) + '/' + ar(s[3]) + ' ✓</span>' : '') + '</button>');
          b.onclick = function () { location.hash = '#/surah/' + s[0]; };
          ls.appendChild(b);
        });
        if (!ls.children.length) ls.innerHTML = '<p class="note">مفيش سورة بالاسم ده.</p>';
      }
      q.oninput = draw; draw();
    }).catch(function () { app.innerHTML = '<p class="status bad">مقدرتش أحمّل قائمة السور. تأكد من الاتصال وحدّث الصفحة.</p>'; });
  }

  function viewSurah(n) {
    if (!(n >= 1 && n <= 114)) return viewHome();
    head('اختيار الآيات', true);
    getSurah(n).then(function (s) {
      var total = s.ayahs.length, def = Math.min(total, 5);
      app.innerHTML = '<div class="card"><h2 style="margin:0 0 6px">' + esc(s.name) + '</h2><span class="note">' + ar(total) + ' آية</span>' +
        '<div class="rng" style="margin-top:12px"><label>من آية<input type="number" id="f" min="1" max="' + total + '" value="1" inputmode="numeric"></label>' +
        '<label>إلى آية<input type="number" id="t" min="1" max="' + total + '" value="' + def + '" inputmode="numeric"></label></div>' +
        '<p class="note" id="msg"></p>' +
        '<div class="btns"><button class="b pri" id="learn">احفظ</button><button class="b" id="exam">امتحان</button></div>' +
        '<p class="note">ابدأ بالحفظ، وبعدين ادخل الامتحان: الموقع هيسمعك والآية بتظهر بس لو قرأتها صح.</p></div>';
      function rng() {
        var f = Math.floor(+document.getElementById('f').value), t = Math.floor(+document.getElementById('t').value), m = document.getElementById('msg');
        if (!(f >= 1 && t >= f && t <= total)) { m.textContent = 'اكتب مدى صحيح (من ١ إلى ' + ar(total) + ').'; m.style.color = 'var(--bad)'; return null; }
        m.textContent = ''; return [f, t];
      }
      document.getElementById('learn').onclick = function () { var r = rng(); if (r) location.hash = '#/learn/' + n + '/' + r[0] + '/' + r[1]; };
      document.getElementById('exam').onclick = function () { var r = rng(); if (r) location.hash = '#/exam/' + n + '/' + r[0] + '/' + r[1]; };
    }).catch(function () { app.innerHTML = '<p class="status bad">مقدرتش أحمّل السورة. حدّث الصفحة.</p>'; });
  }

  function bismillah(n, f) { return (f === 1 && n !== 1 && n !== 9) ? '<div class="ayah" style="padding-bottom:0">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>' : ''; }

  function viewLearn(n, f, t) {
    head('وضع الحفظ', true);
    getSurah(n).then(function (s) {
      var list = s.ayahs.filter(function (a) { return a[0] >= f && a[0] <= t; });
      if (!list.length) return viewSurah(n);
      var hide = false, html = '';
      app.innerHTML = '<div class="card"><b>' + esc(s.name) + '</b> <span class="note">الآيات ' + ar(f) + '–' + ar(t) + '</span>' +
        '<div class="btns"><button class="b" id="hide">غطّي الآيات (اختبر حفظك)</button></div></div><div class="card"><div class="mush" id="txt"></div></div>' +
        '<div class="btns"><button class="b" id="done">حفظتها</button><button class="b pri" id="go">ابدأ الامتحان</button></div><p class="status info" id="st"></p>';
      var txt = document.getElementById('txt');
      txt.innerHTML = bismillah(n, f) + list.map(function (a, i) {
        return '<span class="v" data-i="' + i + '">' + esc(a[1]) + ' <span class="end">' + ar(a[0]) + '</span></span> ';
      }).join('');
      txt.onclick = function (e) { var v = e.target.closest && e.target.closest('.v'); if (v && hide) v.classList.toggle('hidden-ayah'); };
      document.getElementById('hide').onclick = function () {
        hide = !hide; this.textContent = hide ? 'اكشف الآيات' : 'غطّي الآيات (اختبر حفظك)';
        Array.prototype.forEach.call(txt.querySelectorAll('.v'), function (v) { v.classList.toggle('hidden-ayah', hide); });
        document.getElementById('st').textContent = hide ? 'دوس على أي آية متغطية عشان تكشفها وتراجع نفسك.' : '';
      };
      document.getElementById('done').onclick = function () {
        list.forEach(function (a) { state.mem[n + ':' + a[0]] = Date.now(); }); save();
        var st = document.getElementById('st'); st.className = 'status ok'; st.textContent = 'اتسجلت ✓ دلوقتي جرّب الامتحان.';
      };
      document.getElementById('go').onclick = function () { location.hash = '#/exam/' + n + '/' + f + '/' + t; };
    });
  }

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  function viewExam(n, f, t) {
    head('وضع الامتحان', true);
    getSurah(n).then(function (s) {
      var list = s.ayahs.filter(function (a) { return a[0] >= f && a[0] <= t; });
      if (!list.length) return viewSurah(n);
      var i = 0, tries = 0, results = [], busy = false, finals = '';
      app.innerHTML = '<div class="card"><b>' + esc(s.name) + '</b> <span class="note" id="pos"></span><div class="prog"><i id="pb" style="width:0"></i></div>' +
        '<div id="shown"></div><div class="ph" id="ph">﴿ ؟؟؟ ﴾</div></div>' +
        '<p class="status info" id="st"></p><div class="heard" id="heard"></div>' +
        (SR ? '<button class="mic" id="mic" aria-label="ابدأ التسجيل"><svg width="44" height="44" viewBox="0 0 24 24" fill="#fff"><path d="M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4zm6-4a6 6 0 0 1-12 0H4a8 8 0 0 0 7 7.9V22h2v-3.1A8 8 0 0 0 20 11z"/></svg></button><p class="note" style="text-align:center">دوس على المايك واقرأ الآية. هتظهر لو قرأتها صح.</p>'
            : '<p class="status bad">المتصفح ده مش بيدعم التعرف على الصوت. افتح الموقع من Chrome على الأندرويد أو الكمبيوتر، أو اكتب الآية بالأسفل.</p>') +
        '<div class="card"><label class="note">أو اكتب الآية بدل ما تقرأها</label><input type="text" id="tx" placeholder="اكتب الآية هنا" autocomplete="off"><div class="btns"><button class="b" id="chk">تحقق</button><button class="b" id="hint">تلميح (أول كلمة)</button></div></div>';
      var $ = function (id) { return document.getElementById(id); };

      function show() {
        var a = list[i];
        $('pos').textContent = 'آية ' + ar(a[0]) + ' (' + ar(i + 1) + ' من ' + ar(list.length) + ')';
        $('pb').style.width = (i / list.length * 100) + '%';
        $('ph').hidden = false; tries = 0; finals = '';
        $('heard').textContent = ''; $('tx').value = '';
        setSt('info', 'اقرأ الآية رقم ' + ar(a[0]) + ' من حفظك.');
      }
      function setSt(c, m) { $('st').className = 'status ' + c; $('st').textContent = m; }

      function accept() {
        var a = list[i];
        stopRec(); if ($('mic')) $('mic').classList.remove('on');
        state.passed[n + ':' + a[0]] = Date.now(); state.mem[n + ':' + a[0]] = state.mem[n + ':' + a[0]] || Date.now(); save();
        var d = el('<div class="ayah revealed">' + esc(a[1]) + ' <span class="end">' + ar(a[0]) + '</span></div>');
        $('shown').appendChild(d); $('ph').hidden = true;
        i++;
        if (i >= list.length) {
          $('pb').style.width = '100%';
          setSt('ok', 'ما شاء الله! قرأت كل الآيات صح.');
          $('heard').innerHTML = ''; $('tx').value = '';
          var m = $('mic'); if (m) m.hidden = true;
          var box = el('<div class="btns"><button class="b pri" id="again">أعد الامتحان</button><button class="b" id="home">السور</button></div>');
          app.appendChild(box);
          $('again').onclick = function () { route(); }; $('home').onclick = function () { location.hash = ''; };
        } else { setSt('ok', 'صح! الآية اللي بعدها.'); $('pb').style.width = (i / list.length * 100) + '%';
          var a2 = list[i]; $('pos').textContent = 'آية ' + ar(a2[0]) + ' (' + ar(i + 1) + ' من ' + ar(list.length) + ')';
          $('ph').hidden = false; tries = 0; finals = ''; $('heard').textContent = ''; $('tx').value = ''; }
      }
      function reject(spoken) {
        tries++;
        $('heard').textContent = spoken ? 'سمعت: ' + spoken : '';
        setSt('bad', 'مش مظبوطة، الآية فضلت مخفية. اقرأ تاني' + (tries >= 3 ? ' (جرّب التلميح لو نسيت)' : '') + '.');
      }
      function judge(cands, final) {
        var a = list[i];
        for (var k = 0; k < cands.length; k++) if (Match.compare(a[2], cands[k]).ok) { accept(); return true; }
        if (final) reject(cands[0]); return false;
      }

      $('chk').onclick = function () { var v = $('tx').value; if (!v.trim()) return; judge([v], true); };
      $('tx').onkeydown = function (e) { if (e.key === 'Enter') $('chk').onclick(); };
      $('hint').onclick = function () { var w = list[i][1].split(' ')[0]; setSt('info', 'أول كلمة: ' + w + ' …'); };

      if (SR) $('mic').onclick = function () {
        if (rec) { try { rec.stop(); } catch (e) {} return; }
        var r = new SR(); rec = r; r.lang = 'ar-SA'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 3;
        var done = false, got = false; finals = '';
        $('mic').classList.add('on'); setSt('info', 'بسمعك… اقرأ، ودوس على المايك تاني لما تخلص.'); $('heard').textContent = '';
        r.onresult = function (e) {
          got = true; var fin = '', interim = '', alts = [];
          for (var k = 0; k < e.results.length; k++) {
            var res = e.results[k];
            if (res.isFinal) { fin += ' ' + res[0].transcript; } else interim += ' ' + res[0].transcript;
          }
          var all = (fin + ' ' + interim).trim(); finals = all; $('heard').textContent = all;
          alts.push(all);
          // بدائل التعرّف للجزء النهائي
          if (e.results.length === 1 && e.results[0].isFinal) for (var j = 1; j < e.results[0].length; j++) alts.push(e.results[0][j].transcript);
          if (!done && judge(alts, false)) { done = true; }
        };
        r.onerror = function (e) {
          done = true;
          var m = { 'not-allowed': 'المايك مقفول. اسمح للموقع باستخدام المايك من إعدادات المتصفح وحدّث الصفحة.', 'service-not-allowed': 'المتصفح مش سامح بالتعرف على الصوت هنا.', 'no-speech': 'مسمعتش صوت. قرّب من المايك وحاول تاني.', 'audio-capture': 'مش لاقي مايك شغال.', 'network': 'التعرف على الصوت محتاج إنترنت (بيشتغل عن طريق المتصفح).' }[e.error];
          if (e.error !== 'aborted') setSt('bad', m || 'حصلت مشكلة في المايك (' + e.error + ').');
        };
        r.onend = function () {
          $('mic').classList.remove('on'); var was = rec === r; rec = null;
          if (!done && was) { done = true; if (finals.trim()) judge([finals], true); else if (!got) setSt('bad', 'مسمعتش حاجة. دوس على المايك وحاول تاني.'); }
        };
        try { r.start(); } catch (e) { rec = null; $('mic').classList.remove('on'); setSt('bad', 'مقدرتش أشغّل المايك.'); }
      };
      show();
    });
  }

  function viewProgress() {
    head('تقدمي', true);
    getIndex().then(function (idx) {
      var rows = idx.filter(function (s) { return cnt(state.mem, s[0], s[3]) || cnt(state.passed, s[0], s[3]); });
      var totP = 0, totM = 0;
      idx.forEach(function (s) { totP += cnt(state.passed, s[0], s[3]); totM += cnt(state.mem, s[0], s[3]); });
      app.innerHTML = '<div class="card"><b>الإجمالي</b><p style="margin:4px 0">حفظت: ' + ar(totM) + ' آية • عدّيت الامتحان: ' + ar(totP) + ' آية</p></div><div class="list" id="ls"></div>' +
        (rows.length ? '' : '<p class="note">لسه مفيش تقدم. اختار سورة وابدأ الحفظ.</p>') +
        '<div class="btns"><button class="b" id="reset">مسح التقدم</button></div>';
      rows.forEach(function (s) {
        var m = cnt(state.mem, s[0], s[3]), p = cnt(state.passed, s[0], s[3]);
        var b = el('<button class="row"><span class="num">' + ar(s[0]) + '</span><span class="nm">' + esc(s[1].replace('سُورَةُ ', '')) + '<div class="prog"><i style="width:' + (p / s[3] * 100) + '%"></i></div><small>حفظت ' + ar(m) + ' • عدّت الامتحان ' + ar(p) + ' من ' + ar(s[3]) + '</small></span></button>');
        b.onclick = function () { location.hash = '#/surah/' + s[0]; };
        document.getElementById('ls').appendChild(b);
      });
      document.getElementById('reset').onclick = function () { if (confirm('تمسح كل التقدم المحفوظ على الجهاز ده؟')) { state = { mem: {}, passed: {} }; save(); viewProgress(); } };
    });
  }

  window.__hifz = { state: function () { return state; } };
  route();
})();
