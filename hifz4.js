/* ===== مدح وذكر: المنشدين والابتهالات من أرشيف الإنترنت ===== */
(function () {
  var H = window.HZ;
  if (!H) return;
  var ar = H.ar, esc = H.esc;
  function LSJ(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }
  function LSJS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function ic(n, s) { return window.HZIC ? window.HZIC(n, s) : ''; }
  var DATA = null, audio = null, curKey = null, curTitle = '';

  function load() {
    if (DATA) return Promise.resolve(DATA);
    return fetch('madh.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { DATA = j; return j; });
  }
  function srcUrl(t) { return 'https://archive.org/download/' + t.i + '/' + encodeURIComponent(t.f); }
  function fname(t) { var s = (t.i + '_' + t.f).replace(/[^A-Za-z0-9._-]/g, ''); return 'madh_' + s.slice(-60) + '.mp3'; }
  function clean(t) {
    return String(t).replace(/^\d{2,3}[\s._-]+/, '').replace(/\s+/g, ' ').replace(/\.mp3$/i, '').trim();
  }
  function dur(s) {
    if (!s) return '';
    var m = Math.floor(s / 60), r = s % 60;
    if (m >= 60) return ar(Math.floor(m / 60)) + ' س ' + ar(m % 60) + ' د';
    return ar(m) + ':' + ('0' + r).slice(-2).replace(/\d/g, function (d) { return ar(d); });
  }
  function lic(l) {
    if (!l) return { t: 'غير محدد', c: '' };
    if (l.indexOf('publicdomain') >= 0) return { t: 'ملكية عامة (كما هي معلنة في الأرشيف)', c: 'ok' };
    if (l.indexOf('by-nc-sa') >= 0) return { t: 'CC BY-NC-SA', c: '' };
    if (l.indexOf('by-nc-nd') >= 0) return { t: 'CC BY-NC-ND', c: '' };
    if (l.indexOf('by/') >= 0) return { t: 'CC BY', c: '' };
    return { t: 'رخصة معلنة', c: '' };
  }

  /* ===== المشغل ===== */
  function stopAudio() {
    if (audio) { try { audio.pause(); } catch (e) {} audio = null; }
    curKey = null; curTitle = '';
    var b = document.getElementById('mbar'); if (b) b.remove();
    var rows = document.querySelectorAll('[data-tr]');
    for (var i = 0; i < rows.length; i++) {
      var bt = rows[i].querySelector('.mplay');
      if (bt) { bt.innerHTML = ic('play', 18); bt.classList.remove('on'); }
    }
  }
  function bar(t, playing) {
    var b = document.getElementById('mbar');
    if (!b) {
      b = document.createElement('div');
      b.id = 'mbar'; b.className = 'mbar2';
      document.body.appendChild(b);
    }
    b.innerHTML = '<span class="mbtx">' + esc(t) + '</span><button class="mbico" id="mbtog">' + (playing ? ic('pause', 18) : ic('play', 18)) + '</button><button class="mbico" id="mbx">✕</button>';
    b.querySelector('#mbtog').onclick = function () {
      if (!audio) return;
      if (audio.paused) { audio.play(); bar(curTitle, true); } else { audio.pause(); bar(curTitle, false); }
    };
    b.querySelector('#mbx').onclick = stopAudio;
  }
  function play(t, key, btn) {
    if (curKey === key) {
      if (audio && audio.paused) { audio.play(); btn.innerHTML = ic('pause', 18); btn.classList.add('on'); bar(clean(t.t), true); }
      else { audio.pause(); btn.innerHTML = ic('play', 18); btn.classList.remove('on'); bar(clean(t.t), false); }
      return;
    }
    stopAudio();
    var src = srcUrl(t);
    var nm = fname(t);
    if (window.AndroidAudio && window.AndroidAudio.hasFile && window.AndroidAudio.hasFile(nm)) src = '/audio/' + nm;
    audio = new Audio(src);
    curKey = key; curTitle = clean(t.t);
    audio.play().then(function () { }).catch(function () { });
    audio.onended = function () { stopAudio(); };
    audio.onerror = function () {
      if (window.AndroidAudio && window.AndroidAudio.hasFile && window.AndroidAudio.hasFile(nm)) {
        audio = new Audio(srcUrl(t)); audio.play().catch(function () { });
      }
    };
    if (btn) { btn.innerHTML = ic('pause', 18); btn.classList.add('on'); }
    bar(curTitle, true);
  }
  function download(t, btn) {
    var nm = fname(t);
    if (window.AndroidAudio && window.AndroidAudio.downloadUrl) {
      btn.textContent = 'بنزّل…'; btn.disabled = true;
      window.__madhDl = function (ok, name) {
        window.__madhDl = null;
        var b2 = document.querySelector('[data-dl="' + nm + '"]');
        if (b2) { b2.textContent = ok ? 'محفوظ ✓' : 'فشل'; b2.disabled = false; }
      };
      window.AndroidAudio.downloadUrl(srcUrl(t), nm);
      return;
    }
    btn.textContent = 'بنزّل…'; btn.disabled = true;
    fetch(srcUrl(t)).then(function (r) { return r.blob(); }).then(function (b) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = nm;
      document.body.appendChild(a); a.click(); a.remove();
      btn.textContent = 'محفوظ ✓'; btn.disabled = false;
    }).catch(function () { btn.textContent = 'فشل'; btn.disabled = false; });
  }

  /* ===== الشاشات ===== */
  function viewMadh() {
    H.head('مدح وذكر', true);
    stopAudio();
    H.app().innerHTML = '<p class="status info">بحمّل…</p>';
    load().then(function (d) {
      var h = '<div class="card mnote"><b>ابتهالات وإنشاد</b><p class="note">التسجيلات من أرشيف الإنترنت (archive.org) والرخصة المكتوبة على كل مقطع هي اللي معلنة هناك. التشغيل بيحتاج إنترنت، والتحميل متاح للمقاطع اللي رخصتها بتسمح.</p></div>';
      d.forEach(function (m, i) {
        h += '<button class="mrow mrow-m" data-m="' + i + '"><span class="mri">' + ic('book', 18) + '</span><span class="stx"><b>' + esc(m.n) + '</b><small>' + ar(m.tr.length) + ' مقطع</small></span><span class="mgo">›</span></button>';
      });
      h += '<p class="note" style="margin-top:14px">لو عندك منشد تحبه ومش موجود، قوله وهندوّر له على مصدر مسموح.</p>';
      H.app().innerHTML = h;
      H.app().querySelectorAll('[data-m]').forEach(function (b) {
        b.onclick = function () { location.hash = '#/madh/' + b.getAttribute('data-m'); };
      });
    }).catch(function () { H.app().innerHTML = '<p class="status bad">مش لاقي قائمة المنشدين.</p>'; });
  }

  function viewMadhOne(i) {
    var idx = parseInt(i, 10) || 0;
    H.head('مدح وذكر', true);
    H.app().innerHTML = '<p class="status info">بحمّل…</p>';
    load().then(function (d) {
      var m = d[idx];
      if (!m) { location.hash = '#/madh'; return; }
      var h = '<div class="mhead"><b>' + esc(m.n) + '</b><small>' + ar(m.tr.length) + ' مقطع • من أرشيف الإنترنت</small></div>';
      m.tr.forEach(function (t, k) {
        var L = lic(t.lic), key = m.id + k, nm = fname(t);
        var has = window.AndroidAudio && window.AndroidAudio.hasFile && window.AndroidAudio.hasFile(nm);
        h += '<div class="mtr" data-tr="' + key + '">' +
          '<button class="mplay" data-p="' + k + '">' + ic('play', 18) + '</button>' +
          '<span class="mttx"><b>' + esc(clean(t.t)) + '</b><small>' + (t.d ? dur(t.d) + ' • ' : '') + esc(L.t) + '</small></span>' +
          '<button class="mdl" data-dl="' + nm + '" data-i="' + k + '">' + (has ? 'محفوظ ✓' : 'تحميل') + '</button>' +
          '</div>';
      });
      h += '<p class="note" style="margin-top:12px">«تحميل» بيحفظ المقطع جوّه التطبيق ويشتغل من غير إنترنت. المقاطع اللي مش مسموح تنزيلها بتتشغّل من المصدر بس.</p>';
      H.app().innerHTML = h;
      H.app().querySelectorAll('[data-p]').forEach(function (b) {
        b.onclick = function () { var k = +b.getAttribute('data-p'); play(m.tr[k], m.id + k, b); };
      });
      H.app().querySelectorAll('[data-dl]').forEach(function (b) {
        b.onclick = function (e) { e.stopPropagation(); download(m.tr[+b.getAttribute('data-i')], b); };
      });
    }).catch(function () { H.app().innerHTML = '<p class="status bad">مش لاقي القائمة.</p>'; });
  }

  window.HZ4 = { list: viewMadh, one: viewMadhOne, stop: stopAudio };
})();
